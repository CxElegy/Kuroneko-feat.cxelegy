// A bare window that keeps its place the way the real one does (same options, same sizes, same order of steps): who moves it, and what gets written down?
//   Electron . [--large]     --large = with enableLargerThanScreen
const { app, BrowserWindow, screen } = require('electron'), cp = require('child_process'), path = require('path');
const LARGE = process.argv.includes('--large'), TAG = LARGE ? 'WITH' : 'without', sleep = ms => new Promise(r => setTimeout(r, ms));
app.on('window-all-closed', () => {});
const RANGE = { water: [2, 1.5], none: [1, 1] }; let saved = {}, fx = 'none', cat = null, tick = 0, held = false, writes = [];
function helper(cmd, args) { const h = cp.spawn(cmd, args || []), wait = []; let b = ''; h.stdout.on('data', d => { b += d; for (let i; (i = b.indexOf('\n')) >= 0; b = b.slice(i + 1)) { const f = wait.shift(); if (f) f(b.slice(0, i).trim()); } }); h.on('error', () => {});
  const line = () => new Promise(r => { wait.push(r); setTimeout(() => r('TIMEOUT'), 15000); }); return { h, line, ask: c => { const p = line(); h.stdin.write(c + '\n'); return p; } }; }
const box = d => { const w = Math.round(Math.min(900, Math.max(300, d.workArea.height * .45))), h = Math.round(w * .85), wM = Math.round(w * 1.6), hM = Math.round(wM * .85), [rx, ry] = RANGE[fx];
  return { w, h, W: Math.max(Math.round(w * rx), Math.min(Math.round(wM * rx), d.bounds.width)), H: Math.max(Math.round(h * ry), Math.min(Math.round(hM * ry), d.bounds.height)) }; };
const big = (x, y, o) => ({ x: Math.round(x + o.w / 2 - o.W / 2), y: y + o.h - o.H, width: o.W, height: o.H });
const stage = b => { const o = box(screen.getDisplayMatching(b)); return { x: Math.round(b.x + b.width / 2 - o.w / 2), y: b.y + b.height - o.h }; };
function bounds() { let { x, y } = saved; const o = box(screen.getDisplayNearestPoint({ x, y })), wa = screen.getPrimaryDisplay().workArea;
  if (!screen.getAllDisplays().some(({ bounds: d }) => x + o.w > d.x + 40 && x < d.x + d.width - 40 && y + o.h > d.y + 40 && y < d.y + d.height - 40)) { x = wa.x + wa.width - o.w - 48; y = wa.y + wa.height - o.h - 24; }
  return big(x, y, box(screen.getDisplayMatching({ x, y, width: o.w, height: o.h }))); }
const write = (s, why) => { if (s.x !== saved.x || s.y !== saved.y) { writes.push(`${why} ${s.x},${s.y}`); saved = s; } };
function fit() { if (!cat || held) return; const b = cat.getBounds(), o = box(screen.getDisplayMatching(b)), e = big(saved.x, saved.y, o);
  if (Math.abs(b.x + b.width / 2 - e.x - e.width / 2) > 8 || Math.abs(b.y + b.height - e.y - e.height) > 8) write({ x: Math.round(b.x + b.width / 2 - o.w / 2), y: b.y + b.height - o.h }, 'fit');
  const n = big(saved.x, saved.y, o); if (['x', 'y', 'width', 'height'].some(k => Math.abs(n[k] - b[k]) > 4)) cat.setBounds(n); }
async function open() { writes = []; const w = cat = new BrowserWindow({ ...bounds(), transparent: true, frame: false, resizable: false, hasShadow: false, skipTaskbar: true, focusable: false, fullscreenable: false, maximizable: false, minimizable: false, show: false, ...(LARGE ? { enableLargerThanScreen: true } : {}) });
  w.setAlwaysOnTop(true, 'screen-saver'); w.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: false }); w.on('moved', () => write(stage(w.getBounds()), 'moved')); w.loadURL('data:text/html,<body style="background:rgba(0,80,200,.4)">');
  await new Promise(r => w.once('ready-to-show', r)); w.setBounds(bounds()); await sleep(150); w.showInactive(); w.setBounds(bounds()); setTimeout(fit, 30); tick = setInterval(fit, 700); await sleep(1700); }
function close() { clearInterval(tick); write(stage(cat.getBounds()), 'quit'); cat.destroy(); cat = null; return sleep(150); }
app.whenReady().then(async () => { app.dock.hide(); const M = helper(path.join(__dirname, 'machelp')); await M.line();
  const real = async () => { const l = JSON.parse(await M.ask('wins')).filter(w => w.pid === process.pid && w.cls === '1000').sort((a, b) => b.w - a.w)[0]; if (!l) return { t: 'none on screen', x: NaN, y: NaN, seen: 0 };
    const s = stage({ x: l.x, y: l.y, width: l.w, height: l.h }), o = box(screen.getDisplayMatching({ x: l.x, y: l.y, width: l.w, height: l.h })); let seen = 0; for (const { bounds: d } of screen.getAllDisplays()) seen += Math.max(0, Math.min(s.x + o.w, d.x + d.width) - Math.max(s.x, d.x)) * Math.max(0, Math.min(s.y + o.h, d.y + d.height) - Math.max(s.y, d.y)); return { ...s, t: `${s.x},${s.y}`, seen: Math.round(100 * seen / o.w / o.h) }; };
  const scr = () => screen.getAllDisplays().map(d => `${d.bounds.x},${d.bounds.y} ${d.bounds.width}x${d.bounds.height} @${d.scaleFactor}`).join(' + ');
  async function drag(to) { held = true; const a = cat.getBounds(), o = box(screen.getDisplayMatching(a)), z = big(to.x, to.y, o); for (let i = 1; i <= 12; i++) { cat.setBounds({ x: Math.round(a.x + (z.x - a.x) * i / 12), y: Math.round(a.y + (z.y - a.y) * i / 12), width: a.width, height: a.height }); await sleep(25); } held = false; write(stage(cat.getBounds()), 'put down'); await sleep(900); }
  async function places(name, D, list) { for (fx of ['none', 'water']) { const o = box(D), d = D.bounds, bx = d.x + d.width, by = d.y + d.height, mid = { x: Math.round(d.x + (d.width - o.w) / 2), y: by - o.h - 110 };
    const all = { middle: mid, corner: { x: bx - o.w - 48, y: by - o.h - 110 }, 'cut by the right edge': { x: bx - Math.round(o.w / 2), y: by - o.h - 110 }, 'cut by the left edge': { x: d.x - Math.round(o.w / 2), y: by - o.h - 110 }, 'cut by the bottom': { x: mid.x, y: by - Math.round(o.h / 2) }, 'cut by the top': { x: mid.x, y: d.y - Math.round(o.h / 4) } };
    for (const [k, to] of Object.entries(all)) { if (list && !list.includes(k)) continue; saved = { ...mid }; await open(); await drag(to); const p0 = await real(), s0 = { ...saved }, out = []; let ok = Math.abs(p0.x - to.x) < 3 && Math.abs(p0.y - to.y) < 3; await close();
      for (let n = 1; n <= 3; n++) { await open(); const p = await real(); out.push(`${n}: ${p.t} written ${saved.x},${saved.y}${n === 1 && writes.length ? ' (' + writes.join('; ') + ')' : ''}`); if (!(Math.abs(p.x - p0.x) < 3 && Math.abs(p.y - p0.y) < 3 && Math.abs(saved.x - s0.x) < 3 && Math.abs(saved.y - s0.y) < 3)) ok = false; await close(); }
      console.log(ok ? 'PASS' : 'FAIL', TAG, name, fx, k, `| dragged to ${to.x},${to.y} | on screen ${p0.t} written ${s0.x},${s0.y} | reopened`, out.join(' | ')); } } }
  async function gone(name) { for (fx of ['none', 'water']) for (const s of [{ x: 5000, y: 300 }, { x: -4000, y: 200 }, { x: 200, y: 4000 }]) { saved = { ...s }; await open(); const p = await real(); await close(); await open(); const q = await real(); console.log(p.seen > 95 && q.seen > 95 && p.t === q.t ? 'PASS' : 'FAIL', TAG, name, fx, `written on a screen that is gone ${s.x},${s.y} | on screen ${p.t}, ${p.seen}% visible | again ${q.t}, ${q.seen}% | written ${saved.x},${saved.y}`); await close(); } }
  screen.on('display-metrics-changed', () => { if (cat && !held) fit(); });
  console.log('INFO', TAG, 'screens', scr()); await places('usual screen', screen.getPrimaryDisplay()); await gone('usual screen');
  // other scalings of the same screen
  const modes = JSON.parse(await M.ask('modes')), now = modes.find(m => m.now) || {}; if (!LARGE) console.log('INFO modes', modes.map(m => `${m.w}x${m.h}@${m.s}${m.now ? '*' : ''}`).join(' '));
  const pick = [modes.filter(m => m.s === 2 && m.w >= 1000).sort((a, b) => b.w - a.w)[0], modes.filter(m => m.s === 1 && m.w >= 1200 && m.w !== now.w).sort((a, b) => a.w - b.w)[0], modes.filter(m => m.s === 1 && m.w < now.w && m.w >= 1000).sort((a, b) => a.w - b.w)[0]].filter((m, i, a) => m && !m.now && a.findIndex(z => z && z.i === m.i) === i);
  if (!pick.length) console.log('INFO', TAG, 'no other scaling to switch to');
  for (const m of pick) { const r = await M.ask('mode ' + m.i); await sleep(4000); const D = screen.getPrimaryDisplay(); console.log('INFO', TAG, 'switch to', `${m.w}x${m.h}@${m.s}`, r, '| screens', scr());
    if (D.bounds.width === m.w && D.scaleFactor === m.s) { await places(`${m.w}x${m.h}@${m.s}`, D, ['middle', 'corner', 'cut by the right edge']); await gone(`${m.w}x${m.h}@${m.s}`); } await M.ask('mode ' + now.i); await sleep(3000); }
  // the screen gets smaller while the window is open in the corner
  const small = modes.filter(m => m.w < now.w * .85 && m.w >= 640).sort((a, b) => b.w - a.w)[0];
  if (small) for (fx of ['none', 'water']) { const D = screen.getPrimaryDisplay(), o = box(D); saved = { x: D.bounds.width - o.w - 48, y: D.bounds.height - o.h - 110 }; await open(); const a = await real(); const r = await M.ask('mode ' + small.i); await sleep(5000); const b = await real(), t = scr(); await close(); await open(); const c = await real(); await close(); await M.ask('mode ' + now.i); await sleep(4000);
    console.log(b.seen > 20 && c.seen > 20 ? 'PASS' : 'FAIL', TAG, 'smaller while open', fx, r, t, `| before ${a.t} | after ${b.t}, ${b.seen}% visible | reopened ${c.t}, ${c.seen}%`); }
  // a second screen, made by the system's own virtual display
  const n0 = screen.getAllDisplays().length, V = helper(path.join(__dirname, 'vdisp'), ['1440', '900', '1']); const vr = await V.line(); await sleep(5000); console.log('INFO', TAG, 'second screen:', vr, '| screens', scr());
  if (screen.getAllDisplays().length > n0) { const two = () => screen.getAllDisplays().find(d => d.id !== screen.getPrimaryDisplay().id); await places('second screen', two()); fx = 'water';
    for (fx of ['none', 'water']) { const D = two(); if (!D) break; const o = box(D); saved = { x: D.bounds.x + 300, y: D.bounds.y + 200 }; await open(); const a = await real(); console.log('INFO', TAG, fx, 'open on the second screen', a.t, a.seen + '%'); if (fx === 'water') { V.h.kill('SIGKILL'); await sleep(6000); const b = await real(); console.log(b.seen > 20 ? 'PASS' : 'FAIL', TAG, 'second screen pulled out while open', scr(), `| after ${b.t}, ${b.seen}% visible | written ${saved.x},${saved.y}`); await close(); await open(); const c = await real(); console.log(c.seen > 20 ? 'PASS' : 'FAIL', TAG, 'and reopened', c.t, c.seen + '%'); } await close(); } }
  else console.log('INFO', TAG, 'second screen NOT TESTED, the system made none'); V.h.kill('SIGKILL'); M.h.kill(); app.exit(0);
}).catch(e => { console.log('FAIL', TAG, 'stopped:', e.stack.split('\n').slice(0, 3).join(' ')); app.exit(1); });
