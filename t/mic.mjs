// Why does macOS ask for the microphone? Measurements only: every line is one start, nothing is decided here.
import cp from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { info, ok, finish, crash, sleep, until, install, wipe, start, stop, open, target, list, page, asks, answer, audio, wins, pids, device, updated, APP, TMP, DATA } from './lib.mjs';
const sh = (c, ms = 90000) => String(cp.spawnSync('bash', ['-c', c], { timeout: ms }).stdout || '').trim();
const DB = '"$HOME/Library/Application Support/com.apple.TCC/TCC.db"', SYS = '"/Library/Application Support/com.apple.TCC/TCC.db"';
// decisions macOS has stored for the microphone: program=value, 0 is "no", 2 is "yes"
const stored = () => [DB, SYS].map(d => sh(`sudo sqlite3 ${d} "select client,auth_value from access where service='kTCCServiceMicrophone'" 2>/dev/null`).split('\n').filter(Boolean).map(l => l.replace(/^.*\//, '').replace('|', '='))).flat().join(' ') || 'none';
const logged = s => { const l = sh(`sudo log show --last ${s}s --style compact --predicate 'subsystem == "com.apple.TCC" AND eventMessage CONTAINS "AUTHREQ_PROMPTING" AND eventMessage CONTAINS "kTCCServiceMicrophone"' 2>/dev/null | grep AUTHREQ_PROMPTING`).split('\n').filter(Boolean); return l.length + (l.length ? ' for ' + [...new Set(l.map(x => (x.match(/com\.cxelegy\.[a-z.]+|hosted-compute-agent|com\.github\.Electron/) || ['another program'])[0]))].join(',') : ''); };
const srcPids = () => sh(`pgrep -f 'Electron.app/Contents/'`).split('\n').filter(Boolean).map(Number);
const closeAll = async () => { await stop(); sh('pkill -f Electron.app'); await until(() => !srcPids().length, 8000); };
const RIGHT = async () => { await closeAll(); sh('pkill UserNotificationCenter'); await sleep(2000); sh('tccutil reset Microphone'); await sleep(3000); };   // close the question first, then forget every answer
const OLD = async () => { await closeAll(); sh('tccutil reset Microphone; pkill UserNotificationCenter'); await sleep(5000); };                            // the order of the earlier test
const seen = [];
async function one(name, go, { own = pids, look = 'no', wait = 60 } = {}) {
  const st = stored(), q0 = await asks(), t0 = Date.now(), s = t => t ? ((t - t0) / 1000).toFixed(0) + ' s' : 'never'; go(); let asked = 0, card = 0, made = '', did = false;
  while (Date.now() - t0 < wait * 1000) { if (!asked && await asks() > q0) asked = Date.now(); if (!card) { const P = own(); if ((await wins()).some(w => P.includes(w.pid) && w.w >= 1000 && w.h >= 600)) card = Date.now(); }
    if (look === 'once' && !did && Date.now() - t0 > 25000) { did = true; made = (await list()).map(x => new URL(x.url).pathname.split('/').pop()).sort().join(' '); }
    if (look === 'all') { if (!did && await target('gacha')) { did = true; made = 'gacha.html after ' + s(Date.now()); } await audio(own()); }
    await sleep(400); }
  let eng = ''; if (look === 'all' && did) { const p = await page('gacha', 3000); eng = `, sound engines [${await p.engines()}]`; p.close(); }
  const l = logged(Math.round((Date.now() - t0) / 1000) + 3); info(name, `question on screen ${s(asked)}, in the system log ${l}; screen-size window of the app ${s(card)}${made ? ', pages ' + made : ''}${eng}; answers stored before the start: ${st}`);
  seen.push([name.replace(/ \d+$/, ''), asked || !l.startsWith('0') ? 1 : 0]); if (updated()) info(name, 'the app replaced itself'); }
const table = () => { for (const k of [...new Set(seen.map(x => x[0]))]) { const v = seen.filter(x => x[0] === k); info('asked, ' + k, `${v.filter(x => x[1]).length} of ${v.length}`); } };

const parts = {
  async pkg() { for (let n = 1; n <= 3; n++) for (const [name, how] of [['packaged, nothing attached', 'a'], ['packaged, nothing attached, pack sounds off', 'off'], ['packaged, with instruments', 'b']]) {
    await RIGHT(); install('new'); wipe(how === 'off' ? { gachaSound: false } : null); await one(`${name} ${n}`, how === 'b' ? start : () => open(), { look: how === 'b' ? 'all' : 'no' }); } },
  async src() { const go = d => () => cp.spawn('bash', ['-c', `cd "${TMP}/raw-${d}" && npx electron . --remote-debugging-port=9333 > "${TMP}/log/run-${d}.txt" 2>&1`], { stdio: 'ignore', detached: true }).unref();
    const O = { own: srcPids, look: 'once', wait: 57 }; await OLD();
    // as before: older, newer, older, newer ... ; the question is closed after the answers are forgotten
    for (let n = 1; n <= 3; n++) for (const d of ['before', 'after']) { await one(`source as in the earlier test, ${d} ${n}`, go(d), O); await OLD(); }
    // the same with the newer one going first
    await RIGHT(); for (let n = 1; n <= 2; n++) for (const d of ['after', 'before']) { await one(`source, newer one first, ${d} ${n}`, go(d), O); await OLD(); }
    for (let n = 1; n <= 3; n++) for (const look of ['once', 'all']) { await RIGHT(); fs.rmSync(DATA, { recursive: true, force: true }); await one(`source after, everything forgotten properly, ${look === 'all' ? 'with instruments' : 'nothing attached'} ${n}`, go('after'), { ...O, look }); } },
  async rel() { for (let n = 1; n <= 3; n++) { await RIGHT(); if (n === 1) { install('rel'); wipe(); info('version', sh(`defaults read ${APP}/Contents/Info CFBundleShortVersionString`)); } await one(`released package, nothing attached, ${n === 1 ? 'new' : 'used'} profile ${n}`, () => open()); }
    await closeAll(); sh('pkill UserNotificationCenter'); await sleep(3000); for (let n = 1; n <= 2; n++) { await one(`released package, after the question was closed without an answer ${n}`, () => open()); await closeAll(); sh('pkill UserNotificationCenter'); await sleep(3000); } },
  async cand() {
    const NOISE = `const noise=c=>{const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);let x=0,y=0,z=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;x=.997*x+w*.029;y=.985*y+w*.032;z=.95*z+w*.048;d[i]=(w*.55+(x+y+z)*.45)*.65}return b}`;
    const PRE = { 1: `W.c=new AudioContext({sinkId:{type:'none'}});W.c.suspend();W.b=noise(W.c)`, 2: `W.c=new AudioContext({sinkId:{type:'none'},sampleRate:48000});W.c.suspend();W.b=noise(W.c)`, 3: `W.c=new AudioContext({sinkId:{type:'none'}});W.b=noise(W.c)`, 4: `W.b=noise(new OfflineAudioContext(1,1,48000))`, 5: `` };
    const NAME = { 1: '1 no-device engine, suspended', 2: '2 the same, 48000 given', 3: '3 the same, not suspended', 4: '4+6 noise built offline, engine at opening', 5: '5 nothing in advance, engine at opening' };
    const sum = {};
    for (let n = 1; n <= 3; n++) for (const k of [1, 2, 3, 4, 5]) { const name = `${NAME[k]}, round ${n}`; await RIGHT(); install('new'); wipe({ gachaSound: false }); start(); const G = await page('gacha', 60000);
      if (!await until(async () => await G.ev('document.visibilityState') === 'visible', 60000)) { ok(name + ': card window ready', false); continue; } await sleep(4000);
      const had = String(await G.engines()), q0 = await asks(); await G.ev(`window.__W={max:0,last:performance.now()};setInterval(()=>{const n=performance.now();__W.max=Math.max(__W.max,n-__W.last);__W.last=n},4);0`);
      const still = async () => Math.round(await G.ev('__W.max')), zero = () => G.ev('__W.max=0;__W.last=performance.now();0'); await sleep(3000); const idle = await still(); await zero();
      const w1 = Date.now(), call = await G.ev(`(()=>{const W=__W;${NOISE};const t=performance.now();${PRE[k]};return Math.round(performance.now()-t)})()`); await sleep(1500); const s1 = await still();
      const q1 = await until(async () => await asks() > q0 ? Date.now() - w1 : 0, k === 5 ? 1000 : 25000, 200); const state = await G.ev(`__W.c?__W.c.state+'/'+(typeof __W.c.sinkId==='object'?'no device':'device')+'/'+__W.c.sampleRate:'no engine'`); if (q1) { answer(); await sleep(2500); }
      // the pack is opened: connect or create, and start a noise at once
      const q2_0 = await asks(); await zero(); const t2 = Date.now(), P = pids();
      const call2 = await G.ev(`(()=>{const W=__W;${NOISE};const t=W.t=performance.now();if(!W.c)W.c=new AudioContext();if(!W.b)W.b=noise(W.c);const c=W.c;if(typeof c.sinkId==='object')c.setSinkId('').then(()=>c.resume()).catch(e=>{W.err=e.name});else if(c.state==='suspended')c.resume();
        const s=c.createBufferSource(),g=c.createGain(),a=c.createAnalyser(),f=new Float32Array(256);a.fftSize=256;s.buffer=W.b;s.loop=true;g.gain.value=.02;s.connect(g).connect(a).connect(c.destination);s.start();const i=setInterval(()=>{a.getFloatTimeDomainData(f);if(c.state==='running'&&typeof c.sinkId!=='object'&&f.some(v=>Math.abs(v)>1e-5)){W.first=performance.now()-t;clearInterval(i)}},2);return Math.round(performance.now()-t)})()`);
      let q2 = 0, os = 0, s2 = 0, still2 = 0; const F = () => G.ev('__W.first||0'); while (Date.now() - t2 < 12000) { if (!q2 && await asks() > q2_0) q2 = Date.now() - t2; if (!os && (await audio(P))?.out) os = Date.now() - t2; if (!still2 && Date.now() - t2 > 2500) still2 = await still(); await sleep(100); }
      s2 = await F(); let late = ''; if (!s2) { if (q2) answer(); await sleep(8000); const x = await F(); late = `, after the question was answered: ${x ? Math.round(x) + ' ms' : 'still none'}`; }
      const l = logged(Math.round((Date.now() - w1) / 1000) + 2), v = (x, u = ' ms') => x ? Math.round(x) + u : 'never', err = await G.ev('__W.err||""');
      info(name, `engines before [${had}], idle standstill ${idle} ms | IN ADVANCE call ${call} ms, standstill ${s1} ms, question ${v(q1)}, ${state} | AT OPENING call ${call2} ms, standstill ${still2} ms, first sound ${v(s2)}${late}, system sees output ${v(os)}, question ${v(q2)}${err ? ', error ' + err : ''} | log ${l}`);
      (sum[k] ||= []).push([q1 ? 1 : 0, s1, q2 ? 1 : 0, still2, Math.round(s2)]); G.close(); }
    for (const k in sum) { const c = i => sum[k].map(x => x[i]).join(' '); info('TABLE ' + NAME[k], `asked in advance ${c(0)} | standstill in advance ${c(1)} | asked at opening ${c(2)} | standstill at opening ${c(3)} | first sound ${c(4)}`); } },
};
try { info('sound devices', device()); await parts[process.argv[2]](); table(); ok('the measurements ran to the end', true); await closeAll(); await finish(); } catch (e) { await crash(e); }
