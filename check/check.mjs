// Tests a packaged no-install edition the way a person would use it, on a clean machine that cannot reach the live server.
//   node check/check.mjs <file.exe | app folder> <installer.exe | installed app to copy>
import cp from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import net from 'node:net';
const [FILE, FORMAL] = process.argv.slice(2).map(f => path.resolve(f)), WIN = process.platform === 'win32', T0 = Date.now(), ROUNDS = WIN ? 12 : 40;
const sleep = ms => new Promise(r => setTimeout(r, ms)), res = [], info = (...a) => console.log('INFO', `${((Date.now() - T0) / 1000).toFixed(0)}s`, ...a), ok = (n, v, m = '') => { res.push(!!v); console.log(v ? 'PASS' : 'FAIL', n, m); return !!v; };
fs.mkdirSync('out', { recursive: true });
const DATA = WIN ? process.env.APPDATA : path.join(os.homedir(), 'Library/Application Support'), OURS = path.join(DATA, 'Kuroneko-no-install'), THEIRS = path.join(DATA, 'Kuroneko');
const settings = () => { try { return JSON.parse(fs.readFileSync(path.join(OURS, 'settings.json'), 'utf8')); } catch { return {}; } };
// 1. every connection to the blocked names lands here and is counted
// (on a Mac other programs of the test machine use these ports too: note who it was and which name was asked for)
const hits = [], who = {}; const seen = (p, c) => { let name = ''; if (!WIN) { const l = cp.spawnSync('lsof', ['-nP', '-F', 'pcn', `-iTCP:${c.remotePort}`]).stdout?.toString() || ''; let pid = 0, cmd = ''; for (const x of l.split('\n')) { if (x[0] === 'p') pid = +x.slice(1); else if (x[0] === 'c') cmd = x.slice(1); else if (x[0] === 'n' && x.includes(`:${c.remotePort}->`)) name = cmd + (pid === process.pid ? ' (this test)' : ''); } }
  let buf = Buffer.alloc(0), done = false; const end = () => { if (done) return; done = true; const t = buf.toString('latin1'), host = (t.match(/kuroneko\.cxelegy\.com|elegy\.tailc8cfff\.ts\.net/) || t.match(/Host: *([^\r\n]+)/i) || t.match(/[a-z0-9-]+(\.[a-z0-9-]+)+/i) || ['no name'])[0]; const h = { p, name: name || '?', host, at: Date.now() - T0 }; hits.push(h); const k = `port ${p} from ${h.name} for ${host}`; who[k] = (who[k] || 0) + 1; c.destroy(); };
  c.on('error', end); c.on('close', end); c.on('data', d => { buf = Buffer.concat([buf, d]); end(); }); setTimeout(end, 1500); };
for (const p of [443, 8443, 80]) for (const h of WIN ? ['127.0.0.1', '::1'] : ['::']) await new Promise(r => { const s = net.createServer(c => seen(p, c)); s.on('error', e => { info('listener', h, p, e.code); r(); }); s.listen(p, h, r); s.unref(); });
// 2. the helper
const hp = WIN ? cp.spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'check/win.ps1']) : cp.spawn('./machelp'), wait = []; let hb = '';
hp.stderr.on('data', d => info('helper', String(d).trim().slice(0, 300))); hp.stdout.on('data', d => { hb += d; for (let i; (i = hb.indexOf('\n')) >= 0; hb = hb.slice(i + 1)) wait.shift()?.(hb.slice(0, i).trim()); });
const line = () => new Promise(r => wait.push(r)); await line(); const H = c => { const p = line(); hp.stdin.write(c + '\n'); return p; };
const shot = async n => { if (WIN) return H('shot ' + path.resolve('out', n + '.png')); for (let i = 0; i < 3; i++) { const r = cp.spawnSync('screencapture', ['-x', `out/${n}.png`], { timeout: 20000 }); if (r.status === 0) return; info('no screenshot', n, String(r.stderr || r.error || '').trim().slice(0, 200)); await sleep(2000); } };
async function procs() { if (WIN) { const r = JSON.parse(await H('procs') || '[]'); return (Array.isArray(r) ? r : [r]).filter(p => p && p.exe).map(p => ({ ...p, outer: p.exe.toLowerCase() === FILE.toLowerCase() })); }
  return cp.execSync('ps -Axo pid,ppid,command').toString().split('\n').map(l => l.match(/^\s*(\d+)\s+(\d+)\s+(.*)$/)).filter(m => m && /Kuroneko[^/]*\.app\/Contents\//.test(m[3])).map(m => ({ pid: +m[1], ppid: +m[2], exe: m[3].split(' --')[0], child: /--type=/.test(m[3]) || !/MacOS\/Kuroneko( |$)/.test(m[3]), outer: false })); }
const mains = async () => (await procs()).filter(p => !p.child && !p.outer);
// (on a Mac the cat sits on the screen saver level, 1000; the permission guide is a bigger window on level 3)
async function cats() { const w = JSON.parse(await H('wins')), m = await mains(); return m.map(p => ({ ...p, win: w.filter(x => x.pid === p.pid && x.w > 100 && x.h > 100 && !/#32768/.test(x.cls) && (WIN || x.cls === '1000')).sort((a, b) => b.w * b.h - a.w * a.h)[0] })); }
const until = async (f, s, every = 400) => { const t = Date.now(); for (;;) { const v = await f(); if (v) return { v, s: (Date.now() - t) / 1000 }; if (Date.now() - t > s * 1000) return null; await sleep(every); } };
const launch = (...a) => { const c = WIN ? cp.spawn(FILE, a, { detached: true, stdio: 'ignore' }) : cp.spawn('/usr/bin/open', ['-n', FILE, '--args', ...a], { stdio: 'ignore' }); c.on('error', e => info('launch', e.message)); c.unref(); return c; };
const killAll = async () => { WIN ? cp.spawnSync('taskkill', ['/F', '/T', '/IM', 'Kuroneko.exe']) : cp.spawnSync('pkill', ['-9', '-f', 'Kuroneko[^/]*.app/Contents']); if (WIN) cp.spawnSync('taskkill', ['/F', '/T', '/IM', path.basename(FILE)]); await until(async () => !(await procs()).length, 20); };
// 3. the page, for reading only
async function page(ports = [9333]) { const w = await until(async () => { for (const n of ports) try { const f = (await (await fetch(`http://127.0.0.1:${n}/json`)).json()).find(x => x.type === 'page' && /index\.html/.test(x.url)); if (f) return f; } catch {} return null; }, 90); if (!w) return null;
  const ws = new WebSocket(w.v.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); let id = 0; const pend = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); pend.get(m.id)?.(m); pend.delete(m.id); };
  return { s: w.s, ev: x => Promise.race([sleep(20000).then(() => 'TIMEOUT'), new Promise(r => { pend.set(++id, r); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, returnByValue: true } })); }).then(m => m.result?.exceptionDetails ? 'ERR' : m.result?.result?.value)]) }; }
const open = async name => { const t = Date.now(); launch('--remote-debugging-port=9333'); const p = await page(); const c = await until(async () => (await cats()).find(x => x.win), 90); const s = ((Date.now() - t) / 1000).toFixed(1); info(name, 'window on screen after', s + 's'); await sleep(6000); return { p, s, cat: c?.v }; };
const body = async (p, c) => { const r = JSON.parse(await p.ev(`JSON.stringify((r=>[r.left,r.top,r.width,r.height])(document.getElementById('stage').getBoundingClientRect()))`)); return [Math.round(c.win.x + r[0] + r[2] * .5), Math.round(c.win.y + r[1] + r[3] * .66)]; };
// go to a point the way a hand does, then wait until the cat takes the mouse there: Windows tells by the window, on a Mac the page has to receive real mouse moves
const reach = async (p, x, y, why) => { await p.ev(`window.__k||(window.__k=1,['pointermove','mousemove'].forEach(n=>addEventListener(n,e=>{if(e.isTrusted)window.__m=1},true))),window.__m=0`); await H(`move ${x - 60} ${y - 200}`); await sleep(300); for (let i = 10; i >= 0; i--) { await H(`move ${x - i * 5} ${y - i * 5}`); await sleep(40); }
  let n = 0; const r = await until(async () => { if (WIN) return (await cats()).some(c => c.win && !c.win.thru); await H(`move ${x + (++n % 2)} ${y}`); return await p.ev('window.__m') === 1; }, 20, 100); info(why + ': the cat takes the mouse', r ? 'after ' + r.s.toFixed(1) + 's' : 'NEVER', ...(WIN ? ['pointer', await H('pos'), 'asked', x + ',' + y] : [])); await H(`move ${x} ${y}`); return r; };
// the first start on a Mac also opens a guide for the two permissions: put it away with its own button, Later
const guide = async () => { if (WIN) return; const at = async () => { const m = (await mains()).map(p => p.pid); return JSON.parse(await H('wins')).find(w => m.includes(w.pid) && w.cls === '3' && w.w > 400); }; const g = await until(at, 8); if (!g) return info('no permission guide'); const w = g.v; await H(`move ${w.x + w.w - 59} ${w.y + w.h - 49}`); await sleep(200); await H('btn 2'); await sleep(60); await H('btn 4'); const gone = await until(async () => !await at(), 5); info('permission guide', `${w.w}x${w.h}`, gone ? 'closed with Later' : 'still there'); };
// the menu is worked with the mouse: the cat never takes the keyboard focus, so arrow keys go to whatever window is in front
const own = async () => { const m = (await procs()).filter(p => !p.outer).map(p => p.pid); return JSON.parse(await H('wins')).filter(w => m.includes(w.pid) && (WIN || w.cls === '101')).map(w => JSON.stringify(w)); };
const click = async (x, y) => { await H(`move ${x - 6} ${y}`); await sleep(120); await H(`move ${x} ${y}`); await sleep(250); await H('btn 2'); await sleep(60); await H('btn 4'); };
const M = WIN ? { first: 39, row: 28, card: 45, last: 62 } : { first: 16, row: 22, card: 33, last: 16 };   // distances inside a menu, measured on screenshots; on Windows the window includes its shadow
const menu = async (p, name, what) => { for (let n = 1; n <= 4; n++) { const c = (await cats()).find(x => x.win), [x, y] = await body(p, c), had = await own(); await reach(p, x, y, name); await H('btn 8'); await sleep(60); await H('btn 16');
  const fresh = old => until(async () => (await own()).filter(w => !old.includes(w)).map(w => JSON.parse(w))[0], 4, 200), up = (await fresh(had))?.v; await sleep(400); await shot(name); info(name, 'try', n, up ? `menu is up ${up.x},${up.y} ${up.w}x${up.h}` : 'no menu'); if (!up) continue;
  if (what === 'quit') { await click(up.x + 60, up.y + up.h - M.last); return true; }
  const extra = await p.ev(`!!document.getElementById('knFault')`) === true; if (extra) info(name, 'a warning card adds a first item to the menu'); const now = await own(); await click(up.x + 60, up.y + M.first + (extra ? M.card : 0)); const sub = (await fresh(now))?.v; await sleep(400); await shot(name + '-sub'); info(name, sub ? `submenu is up ${sub.x},${sub.y} ${sub.w}x${sub.h}` : 'no submenu'); if (!sub) return false;
  await click(sub.x + 60, sub.y + M.first + M.row); return true; } return false; };
// the warning card covers the belly on machines without a graphics card: read it, then click its x
// (each kind of warning is its own card: the next one may show up after the first is closed)
const card = async p => { for (let n = 0; n < 4; n++) { const read = () => p.ev(`(()=>{const k=document.getElementById('knFault');if(!k)return '';const r=k.querySelector('.kf-x').getBoundingClientRect();return JSON.stringify([r.left+r.width/2,r.top+r.height/2,k.innerText.replace(/\\s+/g,' ')])})()`); const v = n ? await read() : (await until(read, 20))?.v; if (!v) { if (!n) info('no warning card'); return; } const [x, y, t] = JSON.parse(v); info('warning card:', t); ok('the card does not send people to a settings page', !/Settings ›|设置→|設定→|설정→/.test(t));
  const c = (await cats()).find(x => x.win); await reach(p, Math.round(c.win.x + x), Math.round(c.win.y + y), 'card'); await H('btn 2'); await sleep(60); await H('btn 4'); if (!ok('the card closes with its x', await until(async () => { const w = await read(); return !w || JSON.parse(w)[2] !== t; }, 6))) return; await sleep(1500); } };

// 4. temp folders
const TMP = os.tmpdir(), temps = () => WIN ? fs.readdirSync(TMP).filter(n => /^ns\w+\.tmp$/i.test(n) && fs.existsSync(path.join(TMP, n, 'app'))) : [];
const size = d => { let n = 0; for (const f of fs.readdirSync(d, { recursive: true, withFileTypes: true })) if (f.isFile()) try { n += fs.statSync(path.join(f.parentPath || f.path, f.name)).size; } catch {} return Math.round(n / 1048576); };

try {
info(WIN ? path.basename(FILE) + ' ' + Math.round(fs.statSync(FILE).size / 1048576) + ' MB' : FILE, os.release(), os.arch()); const before = temps();
// A. first double-click
let a = await open('first open:'); ok('double-click shows a cat', a.p && a.cat, a.s + 's'); await shot('first');
ok('only one cat window', (await cats()).filter(c => c.win).length === 1); ok('the page answers', await a.p?.ev('!!window.Cat') === true); const pic = await a.p.ev(`document.querySelector('canvas')?.width||0`); ok('something is drawn', pic > 0, String(pic));
if (WIN) info('unpacked to', a.cat.exe, size(path.dirname(a.cat.exe)) + ' MB');
// B. change the effect in the menu, drag the cat
await guide(); await card(a.p); await menu(a.p, 'menu', 'sea'); ok('right-click menu switches to the deep sea', await until(() => settings().fx === 'water', 8), String(settings().fx)); await sleep(6000); await shot('sea');
{ const c = (await cats()).find(x => x.win), [x, y] = await body(a.p, c); await reach(a.p, x, y, 'drag'); await H('btn 2'); await sleep(200); for (let i = 1; i <= 20; i++) { await H(`move ${x - i * 12} ${y - i * 5}`); await sleep(30); } await sleep(200); await H('btn 4'); await sleep(2500); const d = (await cats()).find(x => x.win); ok('the cat can be dragged', Math.abs(d.win.x - c.win.x + 240) < 30, `${c.win.x},${c.win.y} -> ${d.win.x},${d.win.y}`); a.at = [d.win.x, d.win.y]; }
// C. quit from the menu
await menu(a.p, 'menu-quit', 'quit'); ok('quit from the menu: every process is gone', await until(async () => !(await procs()).length, 25)); if (WIN) { await sleep(3000); ok('quit: temp folder is gone', temps().length === before.length, temps().join(' ')); } await killAll();
const kept = settings(); ok('no device number, Cat Corner off', !kept.nekoDevice && !kept.nekoOn); ok('nothing written to the installed version\'s folder', !fs.existsSync(THEIRS));
// D. open again
a.sea = await open('second open:'); { const c = a.sea.cat, s = settings(); ok('settings are still there', s.fx === 'water' && await a.sea.p.ev(`window.Cat&&(Cat.fx||'')+''`) !== 'ERR', s.fx); ok('same place as before', c && Math.abs(c.win.x - a.at[0]) <= 3 && Math.abs(c.win.y - a.at[1]) <= 3, `${a.at} / ${c?.win.x},${c?.win.y}`); await shot('again'); }
info('connections:', JSON.stringify(who)); console.log('SUMMARY quick, failed=' + res.filter(x => !x).length); await killAll(); process.exit(0); // quick try stops here
// E. double-click while it is open
const pid = a.sea.cat.pid; launch(); await sleep(20000); { const c = await cats(); ok('opened again while open: still one cat, the same one', c.filter(x => x.win).length === 1 && c.find(x => x.win).pid === pid); ok('opened again while open: nothing extra left running', c.length === 1, String(c.length)); }
// F. killed hard (power cut): the next start cleans up
if (WIN) { await until(async () => (await procs()).filter(p => p.outer).length <= 1, 60); await killAll(); await sleep(2000); launch(); await until(async () => (await cats()).some(c => c.win), 90); await killAll(); await sleep(2000); const left = temps(); info('left behind after a hard kill:', left.length); const b = await open('open after the kill:'); await sleep(45000); const now = temps(); ok('leftovers from the kill are cleaned up', left.length > 0 && left.every(d => !now.includes(d)), `${left} -> ${now}`); ok('that cat is still fine', b.p && await b.p.ev('1') === 1); await killAll(); }
await killAll(); await sleep(1500);
// G. two double-clicks in the same instant (each with its own port: with one port, the cat that stays may be the one that did not get it)
let shared = 0, bad = []; const base = new Set(temps());
for (let i = 1; i <= ROUNDS; i++) { launch('--remote-debugging-port=9333'); launch('--remote-debugging-port=9334'); await until(async () => (await cats()).some(c => c.win), 90); await sleep(WIN ? 12000 : 7000);
  const c = await cats(), shown = c.filter(x => x.win), dir = shown[0] && path.dirname(shown[0].exe), whole = !dir || !WIN || fs.existsSync(path.join(dir, 'resources', 'app.asar')); if (WIN && c.length > 1) shared++;
  let alive = false; try { const p = await page([9333, 9334]); alive = p && await p.ev('!!window.Cat') === true; } catch {}
  if (shown.length !== 1 || !whole || !alive) { bad.push(i); info('round', i, 'cats', shown.length, 'copies', c.length, 'files whole', whole, 'answers', alive); await shot('round' + i); }
  if (WIN && c.length > 1) { cp.spawnSync('taskkill', ['/F', '/T', '/PID', String(shown[0]?.pid)]); if (!await until(async () => !(await mains()).length, 15)) { bad.push(i); info('round', i, 'the waiting copy did not leave'); } }
  await killAll(); await sleep(1500); }
ok(`two at the same instant, ${ROUNDS} rounds: always one working cat`, !bad.length, bad.length ? 'bad rounds ' + bad : `the two shared one folder ${shared} times`);
if (WIN) { const left = temps(); await open('open after the rounds:'); await sleep(50000); const now = temps(); ok('leftovers from the rounds are cleaned up', !left.some(d => now.includes(d)), `${left.length} -> ${now.length}: ${left.filter(d => now.includes(d)).map(d => d + (fs.existsSync(path.join(TMP, d, 'app', 'Kuroneko.exe')) ? '' : ' (killed while unpacking)'))}`); await killAll(); await sleep(1500); }
// H. the installed version
let there = '', n0 = [];
if (WIN) { const dir = path.join(process.env.LOCALAPPDATA, 'Programs', 'Kuroneko'); await open('open before installing:'); n0 = hits.slice(); fs.mkdirSync(dir, { recursive: true }); cp.spawnSync(FORMAL, [], { env: { ...process.env, KURONEKO_AUTOINSTALL: dir }, timeout: 240000 }); there = path.join(dir, 'Kuroneko.exe'); }
else { there = '/Applications/Kuroneko.app/Contents/MacOS/Kuroneko'; await open('open before installing:'); n0 = hits.slice(); cp.execFileSync('ditto', [FORMAL, '/Applications/Kuroneko.app']); cp.spawn('/usr/bin/open', ['-n', '/Applications/Kuroneko.app']); await sleep(8000); }
ok('the installed version is there', fs.existsSync(there), there); const isTheirs = p => p.exe.toLowerCase() === there.toLowerCase();
const reg = () => WIN ? String(cp.spawnSync('reg', ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Kuroneko', '/v', 'InstallLocation']).stdout).trim().split(/\s{4,}/).pop() : '';
info('written down as installed:', reg() || '-'); { const g = await until(async () => !(await mains()).some(p => !isTheirs(p)), 60); ok('gets installed meanwhile: ours steps aside', g, g ? g.s.toFixed(1) + 's' : JSON.stringify(await mains())); } info('written down as installed:', reg() || '-'); await killAll(); await sleep(1500);
launch(); const t = await until(async () => (await cats()).find(c => c.win && isTheirs(c)), 90); ok('with it installed: ours opens the installed one', t, t ? t.s.toFixed(1) + 's' : ''); await sleep(5000); await shot('installed');
{ const m = await mains(); ok('and only that one runs', m.length === 1 && isTheirs(m[0]), m.map(x => x.exe).join(' ; ')); } info('connections:', JSON.stringify(who)); { const live = /cxelegy|tailc8cfff/, ours = n0.filter(h => /Kuroneko/i.test(h.name) || live.test(h.host) || (WIN || h.name === '?') && h.host === 'no name'); ok('our edition never tried to reach the server', !ours.length, `${ours.length} tries; other programs ${n0.length - ours.length}; after installing ${hits.length - n0.length} (counted, blocked)`); }
await killAll(); if (WIN) { await sleep(3000); info('temp folders at the end', temps().length, temps().map(d => d + ' ' + size(path.join(TMP, d)) + 'MB').join(' ')); }
} catch (e) { ok('test script finished', false, e.stack.slice(0, 500)); await shot('error'); }
console.log('SUMMARY failed=' + res.filter(x => !x).length, 'of', res.length); await killAll(); process.exit(res.every(Boolean) ? 0 : 1);
