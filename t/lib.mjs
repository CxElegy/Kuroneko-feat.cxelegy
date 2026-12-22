// Shared by the two checks: the fake server, the Mac helper, starting and stopping the app, reading its pages.
import cp from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import os from 'node:os'; import zlib from 'node:zlib';
export const TMP = process.env.RUNNER_TEMP, APP = '/Applications/Kuroneko.app', DATA = path.join(os.homedir(), 'Library/Application Support/Kuroneko');
export const sleep = ms => new Promise(r => setTimeout(r, ms)), now = () => performance.timeOrigin + performance.now();
const T0 = Date.now(), res = []; const text = (n, m) => `${n}${m === undefined || m === '' ? '' : ': ' + m}`;
export const info = (n, m) => console.log('INFO', text(n, m)), ok = (n, v, m) => { res.push(!!v); console.log(v ? 'PASS' : 'FAIL', text(n, m)); return !!v; };
export const finish = async () => { await stop().catch(() => {}); console.log(`SUMMARY ${res.filter(x => x).length} passed, ${res.filter(x => !x).length} failed, ${Math.round((Date.now() - T0) / 1000)} s`); process.exit(res.length && res.every(Boolean) ? 0 : 1); };
export const crash = async e => { ok('the check itself ran to the end', false, e && e.short || (e && e.name) || 'error'); fs.writeFileSync(path.join(TMP, 'log', 'crash.txt'), String(e && e.stack)); const at = String(e && e.stack).match(/t\/(\w+\.mjs:\d+)/g); if (at) info('stopped at', at.slice(0, 3).join(' < ')); await finish(); };
export const fail = short => Object.assign(new Error(short), { short });
export const until = async (f, ms, every = 250) => { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) return null; await sleep(every); } };
const sh = (c, ms = 60000) => { const r = cp.spawnSync('bash', ['-c', c], { timeout: ms }); return { code: r.status, out: String(r.stdout || '') }; };

// ---- helper: windows, mouse, which programs have the sound device running
const hp = cp.spawn(path.join(TMP, 'machelp')), wait = []; let hb = ''; hp.stdout.on('data', d => { hb += d; for (let i; (i = hb.indexOf('\n')) >= 0; hb = hb.slice(i + 1)) wait.shift()?.(hb.slice(0, i).trim()); });
const line = () => new Promise(r => wait.push(r)); await line(); export const H = c => { const p = line(); hp.stdin.write(c + '\n'); return p; };
export const wins = async () => JSON.parse(await H('wins')), asks = async () => (await wins()).filter(w => w.owner === 'UserNotificationCenter' && w.w > 50 && w.h > 50).length;
export const pids = () => sh(`ps -Axo pid,command | grep '${APP}/Contents/' | grep -v grep | awk '{print $1}'`).out.trim().split('\n').filter(Boolean).map(Number);
export const audio = async P => { const l = JSON.parse(await H('audio')); return l && { out: l.some(x => x.out && P.includes(x.pid)), in: l.some(x => x.in && P.includes(x.pid)) }; };
export const move = (x, y) => H(`move ${Math.round(x)} ${Math.round(y)}`), press = () => H('btn 2'), release = () => H('btn 4');
export const glide = async (x0, y0, x1, y1, ms) => { const n = Math.max(1, Math.round(ms / 16)); for (let i = 1; i <= n; i++) { await move(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await sleep(14); } };
export const click = async (x, y) => { await glide(x - 40, y - 30, x, y, 160); await sleep(150); await press(); await sleep(70); await release(); };

// ---- fake server: four invented cats, drawn here
const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } return ~c >>> 0; };
const png = (w, h, f) => { const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f(x / w, y / h).forEach((v, i) => { raw[y * (w * 3 + 1) + 1 + x * 3 + i] = v; });
  const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); }, H = Buffer.alloc(13); H.writeUInt32BE(w, 0); H.writeUInt32BE(h, 4); H[8] = 8; H[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', H), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))]); };
const pic = n => png(900, 1200, (x, y) => { const e = (cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1, s = Math.round(18 * Math.sin(x * 40 + y * 23)); if (e(.42, .42, .03, .03) || e(.58, .42, .03, .03)) return [200, 220, 80]; if (e(.5, .45, .2, .16) || e(.5, .75, .28, .24)) return [40 + n * 40 + s, 40 + n * 30 + s, 50 + n * 20 + s]; return [Math.round(150 + 60 * y) + s, 160 + s, Math.round(200 - 60 * x) + s]; });
export const srv = { rarity: 'R', hits: 0 }; const RAR = ['N', 'R', 'SR', 'SSR'], pics = RAR.map((_, i) => pic(i));
const server = http.createServer((q, s) => { srv.hits++; const u = new URL(q.url, 'http://x'), p = u.pathname.replace(/^\/neko/, ''), J = o => { s.setHeader('Content-Type', 'application/json'); s.end(JSON.stringify(o)); };
  const cat = i => ({ id: 'test' + i, name: 'Test ' + 'ABCD'[i], title: '', gender: i % 2 ? 'boy' : 'girl', age: 2 + i, breed: 'test', note: 'made for a test', tint: 'rgb(150,160,180)', no: i + 1, rarity: RAR[i], likes: 3, photo: `http://127.0.0.1:${server.address().port}/neko/p/testpicture${i}.png` });
  if (p === '/health') return J({ ok: true, cats: 4, max_per_device: 3 }); if (p === '/mine') return J({ cats: [], bonus: 0, max: 3 }); if (p === '/dex') return J({ total: 4, cats: [] }); if (p === '/draw') return J({ cat: cat(RAR.indexOf(srv.rarity)) });
  const m = p.match(/^\/p\/testpicture(\d)\.png$/); if (m) { s.setHeader('Content-Type', 'image/png'); return s.end(pics[+m[1]]); } s.statusCode = 404; J({ error: 'no' }); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); server.unref();

// ---- the app
export const stop = async () => { sh('pkill -x Kuroneko'); if (!await until(() => !pids().length, 8000)) { sh(`pkill -9 -f '${APP}/Contents/'`); await until(() => !pids().length, 8000); } };
// Accessibility and Input Monitoring are given beforehand, as for a user who has finished the first start: otherwise a guide and the system settings cover the screen
export const base = () => `http://127.0.0.1:${server.address().port}/neko`;
export const install = (which, grants = true) => { const r = sh(`set -e; rm -rf ${APP}; ditto "${TMP}/${which}/Kuroneko.app" ${APP}; cd "${TMP}"; codesign -d -r- ${APP} 2>&1 | sed -n 's/^#* *designated => //p' > req.txt; csreq -r req.txt -b req.bin; hex=$(xxd -p req.bin | tr -d '\\n'); DB="/Library/Application Support/com.apple.TCC/TCC.db"
  for s in kTCCServiceAccessibility kTCCServiceListenEvent; do sudo sqlite3 "$DB" "DELETE FROM access WHERE service='$s' AND client='com.cxelegy.kuroneko'; ${grants ? '' : '--'} INSERT INTO access (service,client,client_type,auth_value,auth_reason,auth_version,csreq,flags,last_modified) VALUES ('$s','com.cxelegy.kuroneko',0,2,4,1,X'$hex',0,CAST(strftime('%s','now') AS INTEGER));"; done; sudo killall tccd || true; sleep 2`, 120000); if (r.code) throw fail('install exit ' + r.code); };
export const resetMic = () => { sh('pkill UserNotificationCenter'); const r = sh('tccutil reset Microphone'); return r.code === 0; };
export const wipe = settings => { fs.rmSync(DATA, { recursive: true, force: true }); if (settings) { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(path.join(DATA, 'settings.json'), JSON.stringify(settings)); } };
export const settings = () => { try { return JSON.parse(fs.readFileSync(path.join(DATA, 'settings.json'), 'utf8')); } catch { return {}; } };
export const updated = () => fs.existsSync(path.join(DATA, 'content')) && fs.readdirSync(path.join(DATA, 'content'), { withFileTypes: true }).some(d => d.isDirectory());
export const open = (...a) => cp.spawnSync('/usr/bin/open', ['-n', APP, ...(a.length ? ['--args', ...a] : [])], { stdio: 'ignore' }).status;
export const start = () => { const c = open('--remote-debugging-port=9333', '--neko-base=' + base()); if (c) throw fail('open exit ' + c); };
export const list = async () => { try { return (await (await fetch('http://127.0.0.1:9333/json', { signal: AbortSignal.timeout(4000) })).json()).filter(x => x.type === 'page'); } catch { return []; } };
export const target = async n => (await list()).find(x => new URL(x.url).pathname.endsWith('/' + n + '.html'));
export const page = async (n, ms = 30000) => { const t = await until(() => target(n), ms); if (!t) throw fail('no page ' + n); const ws = new WebSocket(t.webSocketDebuggerUrl), pend = new Map(); let id = 0; await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(fail('no answer from page ' + n)); setTimeout(() => j(fail('page ' + n + ' silent')), 15000).unref(); });
  const P = { gone: false, id: t.id, close: () => ws.close() }; ws.onclose = () => { P.gone = true; for (const f of pend.values()) f({ gone: 1 }); }; ws.onmessage = e => { const m = JSON.parse(e.data); pend.get(m.id)?.(m); pend.delete(m.id); };
  P.send = (method, params = {}) => P.gone ? Promise.resolve({ gone: 1 }) : new Promise(r => { const k = ++id; pend.set(k, r); ws.send(JSON.stringify({ id: k, method, params })); setTimeout(() => { if (pend.delete(k)) r({ late: 1 }); }, 60000).unref(); });
  P.ev = async x => { const m = await P.send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (m.gone) return undefined; if (m.late) throw fail('page ' + n + ' did not answer for 60 s'); if (m.result?.exceptionDetails || m.error) throw fail('reading page ' + n + ' failed'); return m.result?.result?.value; };
  // every sound engine that exists in the page, also those made before we looked
  P.engines = async fn => { const a = await P.send('Runtime.evaluate', { expression: '(window.__AC||AudioContext).prototype', objectGroup: 'q' }), o = a.result?.result?.objectId; if (!o) return null; const q = await P.send('Runtime.queryObjects', { prototypeObjectId: o, objectGroup: 'q' }), l = q.result?.objects?.objectId; if (!l) return null;
    const r = await P.send('Runtime.callFunctionOn', { objectId: l, functionDeclaration: fn || `function(){return this.filter(c=>{try{return !!c.state}catch(e){return false}}).map(c=>c.state+'/'+(typeof c.sinkId==='object'?'no device':'device'))}`, returnByValue: true }); await P.send('Runtime.releaseObjectGroup', { objectGroup: 'q' }); return r.result?.result?.value; };
  return P; };
export const micLog = s => { const r = sh(`sudo log show --last ${s}s --style compact --predicate 'subsystem == "com.apple.TCC" AND eventMessage CONTAINS "AUTHREQ_PROMPTING" AND eventMessage CONTAINS "kTCCServiceMicrophone"' 2>/dev/null | grep -c 'AUTHREQ_PROMPTING.*kuroneko'`, 90000); return Number(r.out.trim() || NaN); };
export const answer = () => sh(`osascript -e 'tell application "System Events" to tell process "UserNotificationCenter" to click (first button of window 1 whose name starts with "Don")'`, 20000).code;
export const device = () => sh(`system_profiler SPAudioDataType | awk '/^        [A-Za-z]/{n=$0} /Default Output Device: Yes/{o=n} /Default Input Device: Yes/{i=n} END{gsub(/^ +|:$/,"",o);gsub(/^ +|:$/,"",i);print "output " o ", input " i}'`).out.trim();
