// Does starting the app make macOS ask for the microphone? Three starts of the new package, three of the older one that is known to ask, taking turns.
// One more start of the new package with pack sounds off must stay quiet: it shows that this check can also say no, and that nothing but the pack sounds asks.
import { info, ok, finish, crash, sleep, until, install, resetMic, wipe, start, stop, target, page, asks, audio, pids, micLog, device, updated, settings } from './lib.mjs';
const WAIT = 60, AFTER = 30;
try {
  info('sound devices', device());
  for (let n = 1; n <= 3; n++) for (const which of n < 3 ? ['new', 'control'] : ['new', 'control', 'silent']) {
    const name = which === 'silent' ? 'new start with pack sounds off' : `${which} start ${n}`; await stop(); install(which === 'silent' ? 'new' : which); wipe(which === 'silent' ? { gachaSound: false } : null); if (!resetMic()) ok(name + ': permission reset', false); await sleep(3000);
    if (await asks()) ok(name + ': no question on screen before the start', false);
    const t0 = Date.now(), sec = t => t ? ((t - t0) / 1000).toFixed(0) + ' s' : 'never'; start(); let made = 0, asked = 0, out = 0, inp = 0, P = [];
    // at least WAIT seconds, and at least AFTER seconds with the hidden card window there
    for (let i = 0; Date.now() - t0 < WAIT * 1000 || (made && Date.now() - made < AFTER * 1000); i++) { if (!made && await target('gacha')) made = Date.now(); if (!asked && await asks()) asked = Date.now(); if (i % 5 === 0) P = pids(); const a = await audio(P); if (a?.out && !out) out = Date.now(); if (a?.in && !inp) inp = Date.now(); await sleep(400); }
    const took = Math.round((Date.now() - t0) / 1000); let eng = null; if (made) { const p = await page('gacha', 3000); eng = await p.engines(); p.close(); }
    const logged = micLog(took + 5), m = `waited ${took} s, card window after ${sec(made)}, question on screen ${sec(asked)}, questions in the system log ${logged}, app has output running ${sec(out)}, input ${sec(inp)}, sound engines in the card window [${eng}]`;
    if (which === 'new') { ok(name + ': the hidden card window was created and its sound prepared', made && eng?.length, m); ok(name + ': no question about the microphone', !asked && logged === 0); } else if (which === 'control') ok(name + ': asks for the microphone, as expected', made && asked && logged > 0, m);
    if (which === 'silent') ok(name + ': no question about the microphone', made && !eng?.length && !asked && logged === 0, m);
    if (await target('perm')) ok(name + ': no permission guide', false); if (updated()) ok(name + ': the app did not replace itself', false);
  }
  await finish();
} catch (e) { await crash(e); }
