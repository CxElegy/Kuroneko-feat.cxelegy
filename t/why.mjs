// Which condition makes the question appear? One start each. Results are for reading, nothing is decided here.
import cp from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
import { info, ok, finish, crash, sleep, install, resetMic, wipe, start, stop, target, page, asks, APP, TMP, base } from './lib.mjs';
const ids = s => { const r = cp.spawnSync('bash', ['-c', `sudo log show --last ${s}s --style compact --predicate 'subsystem == "com.apple.TCC" AND (eventMessage CONTAINS "AUTHREQ_PROMPTING" OR eventMessage CONTAINS "AUTHREQ_ATTRIBUTION" OR eventMessage CONTAINS "AUTHREQ_CTX")' 2>/dev/null | grep -A3 kTCCServiceMicrophone`], { timeout: 90000 }); const l = String(r.stdout).split('\n'); const pick = k => [...new Set(l.filter(x => x.includes(k)).flatMap(x => x.match(/(com|org|net)\.[A-Za-z0-9.-]+/g) || []))].filter(x => x !== 'com.apple.TCC'); return `asked for [${pick('PROMPTING')}] attribution [${pick('ATTRIBUTION')}]`; };
const one = async (name, { seed, go = start, grants = true, look, wait = 40 } = {}) => { await stop(); install('new', grants); wipe(seed); resetMic(); await sleep(3000); const t0 = Date.now(), s = t => t ? ((t - t0) / 1000).toFixed(1) + ' s' : 'never'; go(); let made = 0, asked = 0, p = null, last = '', tl = [];
  while (Date.now() - t0 < wait * 1000) { if (!made && await target('gacha')) { made = Date.now(); if (look) p = await page('gacha', 3000); } if (!asked && await asks()) asked = Date.now(); if (p) { const e = String(await p.engines()); if (e !== last) tl.push(s(Date.now()) + ' ' + (last = e)); } await sleep(300); }
  if (!p && made) { p = await page('gacha', 3000); tl.push(String(await p.engines())); } p?.close(); info(name, `card window ${s(made)}, question ${s(asked)}, engines ${tl.join(' | ')}; ${ids(wait + 5)}`); };
try {
  await one('as in the check, engines watched', { look: true });
  await one('pack sounds off', { seed: { gachaSound: false } });
  await one('Cat Corner off', { seed: { nekoOn: false } });
  await one('without the fake server', { go: () => cp.spawnSync('/usr/bin/open', ['-n', APP, '--args', '--remote-debugging-port=9333']) });
  await one('permissions not given', { grants: false });
  await one('started from the shell', { go: () => cp.spawn(APP + '/Contents/MacOS/Kuroneko', ['--remote-debugging-port=9333', '--neko-base=' + base()], { stdio: 'ignore', detached: true }).unref() });
  const src = path.join(TMP, 'src-new'); await one('from the source folder, not packaged', { go: () => cp.spawn('npx', ['electron', '.', '--remote-debugging-port=9333'], { cwd: src, stdio: 'ignore', detached: true }).unref() }); cp.spawnSync('pkill', ['-f', 'Electron.app']);
  ok('done', true); await finish();
} catch (e) { await crash(e); }
