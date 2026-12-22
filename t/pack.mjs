// Opens a pack in the packaged app with a real mouse, the way a user does, and listens to what the app sends to the speakers.
import fs from 'node:fs';
import { info, ok, finish, crash, fail, sleep, now, until, install, resetMic, wipe, start, stop, open, page, target, list, asks, answer, audio, pids, wins, move, press, release, glide, click, device, updated, settings, srv, H } from './lib.mjs';
const PROBE = fs.readFileSync(new URL('./probe.js', import.meta.url), 'utf8'), ms = v => Number.isFinite(v) ? Math.round(v) + ' ms' : '-';
const LEVEL = { tear: 5e-4, note: 1e-2, snap: 1e-2, chord: 1e-2, flip: 3e-3, after: 5e-3 }, NAMES = { tear: 'tear noise', note: 'notes', snap: 'snap', chord: 'chord', flip: 'flip' }, CHORD = { N: 2, R: 3, SR: 5, SSR: 7 };
const sum = [];
async function round(name, { how, rarity, sound = true, seed, toggle }) {
  await stop(); wipe({ fx: 'none', ...seed }); srv.rarity = rarity; start();
  // the card window waits in the background; a second start of the app opens the panel
  if (!await until(() => target('index'), 60000)) throw fail('no cat window'); const G = await page('gacha', 90000); await until(async () => (await G.engines()) !== null && await G.ev('document.fonts.status') === 'loaded', 20000); await sleep(8000);
  open(); const P = await page('panel');
  const box = q => P.ev(`(()=>{const e=document.querySelector(${JSON.stringify(q)});if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return [screenX+r.left,screenY+r.top,r.width,r.height]})()`), mid = b => { if (!b) throw fail('an element to click is not there'); return [b[0] + b[2] / 2, b[1] + b[3] / 2]; };
  const own = pids(); if (!await until(async () => { const b = await P.ev('[screenX,screenY,innerWidth,innerHeight]'); return (await wins()).some(w => own.includes(w.pid) && w.alpha > .9 && Math.abs(w.x - b[0]) < 3 && Math.abs(w.y - b[1]) < 3 && Math.abs(w.w - b[2]) < 3); }, 30000)) throw fail('the panel did not open'); await sleep(2500);
  // a click counts when the page shows it; the panel may still be moving, then aim again
  const tab = async t => { for (let i = 0; i < 4; i++) { await click(...mid(await box(`[data-t=${t}]`))); if (await until(() => P.ev(`document.querySelector('[data-t=${t}]').getAttribute('aria-selected')==='true'`), 1500, 100)) return sleep(1500); } throw fail('the tab did not open'); };
  if (toggle) { await tab('set'); await P.ev(`(()=>{const e=document.querySelector('[data-k=gachaSound]').closest('label'),m=document.querySelector('main'),r=e.getBoundingClientRect(),b=m.getBoundingClientRect();if(r.top<b.top||r.bottom>b.bottom)m.scrollTop+=r.top-b.top-b.height/2})()`); await sleep(700); await click(...mid(await box('label:has([data-k=gachaSound])'))); await sleep(1500); }
  if (!sound) ok(name + ': pack sounds are off in the settings', settings().gachaSound === false && await P.ev(`document.querySelector('[data-k=gachaSound]').checked`) === false);
  await tab('neko');
  // the waiting card window becomes visible (still fully transparent) once it is ready; opened earlier, the app would build a new one
  const t1 = now(); const ready = await until(() => G.ev('document.visibilityState').then(v => v === 'visible'), 90000); if (!ready) throw fail('the card window never got ready'); await sleep(1500); if (now() - t1 > 5000) info(name, `card window ready ${ms(now() - t1)} after the panel`);
  if (await asks()) { info(name, 'macOS already asked for the microphone before a pack was opened; ' + (answer() ? 'could not press the button' : "answered Don't Allow")); await sleep(1500); } const mic0 = await asks();
  if (await target('perm')) info(name, 'the permission guide is open');
  if (!await until(async () => await P.ev(`!document.querySelector('#drawCap').hidden&&!document.querySelector('#draw').classList.contains('off')`), 30000)) throw fail('no pack in Cat Corner');
  await G.ev(`window.__PARTS=${process.arch === 'x64' ? 8 : 1}`); if (await G.ev(PROBE) !== 'ok') throw fail('probe not in place'); await G.engines(`function(){this.forEach(c=>{try{c.state&&__K.reg(c)}catch(e){}})}`);
  const before = await G.engines();
  // from here on: which programs have the sound output running, as the system sees it
  const out = []; let watch = true; const watching = (async () => { while (watch) { const a = await audio(own); out.push([now(), a ? a.out : null, a ? a.in : null, await asks()]); await sleep(40); } })();
  await P.ev(`document.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('#draw'))window.__opened=performance.timeOrigin+e.timeStamp},true)`);
  const from = mid(await box('#draw')); for (let i = 1; i < 4; i++) { await click(...from); if (await until(() => P.ev('!!window.__opened'), 5000, 50)) break; info(name, `click ${i} on the pack did not arrive`); } const hit = () => G.ev(`(()=>{const r=document.querySelector('#hit').getBoundingClientRect();return r.width?[screenX+r.left,screenY+r.top,r.width,r.height]:null})()`);
  const size = await G.ev('[screenX,screenY,innerWidth,innerHeight]'); if (!size) throw fail('the card window closed'); await glide(...from, size[0] + size[2] / 2, size[1] + size[3] / 2 - 20, 300);
  const r = await until(hit, 60000, 30); if (!r) throw fail('the pack did not fly out'); const opened = await P.ev('window.__opened');
  let asked = 0; if (await asks() > mic0) { asked = 1; info(name, 'opening the pack made macOS ask for the microphone; answered: ' + (answer() ? 'could not press the button' : "Don't Allow")); await sleep(1500); }
  // a hand waits for the pack to follow the pointer: go there until the card window gets real mouse moves
  const reach = async (x, y) => { await G.ev(`window.__in||(window.__in=1,addEventListener('pointermove',e=>{if(e.isTrusted)window.__m=1},true)),window.__m=0`); let n = 0; if (!await until(async () => { await move(x + (++n % 2), y); return await G.ev('window.__m===1'); }, 20000, 60)) throw fail('the pack does not take the mouse'); await move(x, y); await sleep(process.arch === 'x64' ? 600 : 120);
    for (let i = 1; i < 4; i++) { await press(); if (await until(() => G.ev('!!__K.marks.down'), 5000, 20)) return; await release(); info(name, `press ${i} did not reach the pack`); await sleep(500); } throw fail('the pack cannot be pressed'); };
  if (how === 'hold' || how === 'long') { const [x, y] = mid(r); await reach(x, y); }
  else { const y = r[1] + r[3] * .14, x = r[0] + r[2] * .08; await reach(x, y); await sleep(60); if (how === 'drag') { await move(x + 24, y); await glide(x + 24, y, x + 235, y, 1100); } else await glide(x, y, x + 235, y, 2400); }
  const torn = await until(() => G.ev(`!document.querySelector('#hit').getClientRects().length`), how === 'hold' || how === 'long' ? 40000 : 15000, 50);
  if (how === 'long') { const F = `getComputedStyle(document.querySelector('#flipb')).display!=='none'`; await until(() => G.ev(F), 40000); await sleep(1000); await release(); await sleep(2500); info(name, 'button kept down until 1 s after the card is out: the card ' + (!G.gone && await G.ev(F) ? 'stays' : 'is put away at once when the button goes up')); watch = false; await watching; G.close(); P.close(); return; }
  await release();
  if (how === 'slow') { const v = await G.ev('__K.moves'); watch = false; await watching; info(name, torn ? 'the pack tore' : 'the pack did NOT tear'); info(name + ' first steps of the mouse in px', v.join(' ')); G.close(); P.close(); return; }
  if (!ok(name + ': the pack tears', torn)) { watch = false; await watching; return; }
  const F = `(()=>{const e=document.querySelector('#flipb');if(getComputedStyle(e).display==='none')return null;const r=e.getBoundingClientRect();return [screenX+r.left,screenY+r.top,r.width,r.height]})()`;
  if (!ok(name + ': the card comes out', await until(() => G.ev(F), 40000))) { watch = false; await watching; return; } await sleep(2200);
  // the card leans towards the pointer and its button with it: go there, look again, then press
  let turned = 0; for (let i = 0; i < 3 && !turned; i++) { const f = await G.ev(F); await move(...mid(f)); await sleep(700); await move(...mid(await G.ev(F))); await sleep(200); await press(); await sleep(70); await release(); turned = await until(() => G.ev(`document.querySelector('#flipb').classList.contains('turn')`), 2500); } ok(name + ': the card turns over', turned); await sleep(1500);
  const D = await G.ev('__K.read()'), eng = await G.engines(), all = []; for (const t of await list()) { const n = new URL(t.url).pathname.split('/').pop().replace('.html', ''); if (n === 'gacha') continue; const p = await page(n, 3000); all.push(...(await p.engines() || ['?'])); p.close(); }
  const kept = settings().nekoToday; const [cx, cy, cw, chh] = await hit(); await click(cx + cw / 2, cy + chh / 2); const back = await until(() => G.gone, 30000); ok(name + ': the card goes back and counts as opened', back && kept?.id === 'test' + ['N', 'R', 'SR', 'SSR'].indexOf(rarity)); watch = false; await watching; P.close();
  const first = D.sounds.filter(s => s.kind === 'tear' && s.first).sort((a, b) => a.first - b.first)[0], note = D.sounds.find(s => s.kind === 'note' && s.first), t0 = D.marks.down, on = out.filter(x => x[1]);
  const upto = sound && first ? first.heard || first.first : t0 + 1500, longest = k => D.gaps.filter(g => g[0] === k && g[2] > opened && g[1] < upto).reduce((m, g) => Math.max(m, Math.min(g[2], upto) - Math.max(g[1], opened)), 0), still = { page: longest('page'), draw: longest('draw') };
  const real = D.engines.flat().filter(x => x[1].endsWith('/device'));
  info(name, `engines before opening [${before}], at the end [${eng}], other pages [${all}], pressed ${ms(t0 - opened)} after opening, longest standstill ${sound ? 'between opening and first sound' : 'between opening and 1.5 s into the tear'}: page ${ms(still.page)}, drawing ${ms(still.draw)}`);
  if (out.some(x => x[1] === null)) throw fail('the system does not tell which program plays sound');
  if (!sound) { ok(name + ': no sound', D.sounds.length === 0, `${D.sounds.length} sounds`); ok(name + ': no sound engine was ever connected to a device', !real.length && !eng.some(e => e.endsWith('/device')) && !all.some(e => e !== '?' && e.endsWith('/device')) && !all.includes('?')); ok(name + ': the system never saw the app play', !on.length, `${out.length} looks`); ok(name + ': no question about the microphone', !asked && !out.some(x => x[3] > mic0)); sum.push({ sound, ...still }); return; }
  for (const k of Object.keys(NAMES)) { const l = D.sounds.filter(s => s.kind === k), good = l.filter(s => s.peak >= LEVEL[k] && s.real && s.runs && on.some(x => Math.abs(x[0] - s.first) < 400)), want = k === 'note' ? 12 : k === 'chord' ? CHORD[rarity] : 1; ok(`${name}: ${NAMES[k]} played`, k === 'note' ? good.length === l.length && l.length >= 9 : k === 'chord' ? good.length === want && l.length === want : good.length && good.length === l.length, `${good.length} of ${l.length}, loudest ${Math.max(0, ...l.map(s => s.peak)).toFixed(4)}${l.some(s => s.lost) ? ', the recording has a hole' : ''}`); }
  ok(name + ': first tear sound', first, first && `${ms((first.heard || first.first) - t0)} after the button goes down (handed over by the page at ${ms(first.first - t0)}), first note ${ms(note && (note.heard || note.first) - t0)}`);
  info(name, `sound device connected ${ms(real[0]?.[0] - opened)} after opening, running ${ms(real.find(x => x[1].startsWith('running'))?.[0] - opened)}, system sees output ${ms(on[0]?.[0] - opened)}, input ${out.some(x => x[2]) ? 'too' : 'never'}`);
  sum.push({ sound, delay: (first?.heard || first?.first) - t0, ...still });
}
try {
  info('sound devices', device()); info('mouse helper allowed', await H('ax')); install('new'); resetMic();
  const plan = [['hold 1', { how: 'hold', rarity: 'R' }], ['drag 1', { how: 'drag', rarity: 'SR' }], ['off 1, switched off with the mouse', { how: 'hold', rarity: 'R', sound: false, toggle: true }], ['hold 2', { how: 'hold', rarity: 'SSR' }], ['drag 2', { how: 'drag', rarity: 'N' }], ['off 2, off since the start', { how: 'drag', rarity: 'SSR', sound: false, seed: { gachaSound: false } }], ['hold 3', { how: 'hold', rarity: 'SR' }], ['drag 3', { how: 'drag', rarity: 'R' }], ['slow drag', { how: 'slow', rarity: 'R' }], ['long hold', { how: 'long', rarity: 'R' }]];
  for (const [n, o] of plan) try { await round(n, o); } catch (e) { if (!e.short) throw e; ok(`${n}: round finished`, false, e.short); }
  const on = sum.filter(s => s.sound), l = a => a.map(v => Math.round(v)).join(' '); info('first tear sound after the button goes down, ms', l(on.map(s => s.delay))); info('longest page standstill with sound, ms', l(on.map(s => s.page))); info('longest page standstill with sound off, ms', l(sum.filter(s => !s.sound).map(s => s.page)));
  ok('the app did not replace itself', !updated()); await finish();
} catch (e) { await crash(e); }
