// Runs inside the card window. Listens to every sound just before it goes to the speakers, and notes when the page stands still. Changes nothing the app does.
(() => { if (window.__K) return 'again';
  const at = () => performance.timeOrigin + performance.now(), ev = e => performance.timeOrigin + e.timeStamp, r1 = v => Math.round(v * 10) / 10;
  const K = window.__K = { engines: [], sounds: [], gaps: [], marks: {}, moves: [] }, AC = window.__AC = window.AudioContext, seen = new WeakMap();
  const reg = K.reg = c => { let e = seen.get(c); if (!e) { e = { c, log: [] }; seen.set(c, e); K.engines.push(e); look(e); } return e; };
  const look = e => { const s = e.c.state + '/' + (typeof e.c.sinkId === 'object' ? 'no device' : 'device'), l = e.log.at(-1); if (!l || l[1] !== s) e.log.push([at(), s]); };
  window.AudioContext = class extends AC { constructor(...a) { super(...a); reg(this); } };
  const set = AudioParam.prototype.setValueAtTime; AudioParam.prototype.setValueAtTime = function (v, t) { if (this.__v === undefined) this.__v = v; return set.call(this, v, t); };
  const link = AudioNode.prototype.connect, up = new WeakMap();
  AudioNode.prototype.connect = function (d, ...r) {
    if (d instanceof AudioNode) { if (d === this.context.destination && this.context instanceof AC) tap(this); else up.set(d, this); }
    return link.call(this, d, ...r); };
  let snap = 0;
  function tap(last) { const c = last.context; reg(c); let s = last; while (up.get(s)) s = up.get(s); const t = at(); let kind = 'other';
    if (s instanceof AudioBufferSourceNode) kind = s.loop ? 'tear' : snap ? 'flip' : (snap = t, 'snap'); else if (s instanceof OscillatorNode) kind = !snap ? 'note' : t - snap < 40 ? 'chord' : 'after';
    // the last 0.7 s of this sound, and behind delay lines the seconds before that: nothing is missed while the page stands still
    const tape = []; for (let k = 0; k < PARTS; k++) { const an = new AnalyserNode(c, { fftSize: N }); if (k) { const d = new DelayNode(c, { maxDelayTime: PARTS * N / c.sampleRate, delayTime: k * N / c.sampleRate }); link.call(last, d); link.call(d, an); } else link.call(last, an); tape.push(an); }
    K.sounds.push({ kind, t, c, tape, c0: c.currentTime, done: c.currentTime, peak: 0, first: 0, heard: 0, real: false }); }
  const LOUD = 2e-4, N = 32768, PARTS = window.__PARTS || 1, buf = new Float32Array(N);   // LOUD: about -74 dB, the first sample that is more than the silent start value
  setInterval(() => { for (const e of K.engines) look(e);
    for (const s of K.sounds) { if (s.end) continue; const c = s.c; if (c.state !== 'running') continue; const ct = c.currentTime, t = at(), sr = c.sampleRate, from = s.done; let when = -1; if (ct - from > PARTS * N / sr) s.lost = (s.lost || 0) + ct - from - PARTS * N / sr;
      for (let k = PARTS - 1; k >= 0; k--) { const end = ct - k * N / sr, i0 = Math.max(0, Math.floor(N - (end - from) * sr) - 512); if (i0 >= N) continue; s.tape[k].getFloatTimeDomainData(buf); for (let i = i0; i < N; i++) { const v = Math.abs(buf[i]); if (v > s.peak) s.peak = v; if (when < 0 && v > LOUD) when = end - (N - 1 - i) / sr; } }
      s.done = ct;
      if (when >= 0 && !s.first) { const o = c.getOutputTimestamp(); s.first = t + (when - ct) * 1000; s.heard = o.performanceTime > 0 ? performance.timeOrigin + o.performanceTime + (when - o.contextTime) * 1000 : 0; s.real = typeof c.sinkId !== 'object'; s.o = [o.contextTime, o.performanceTime]; }
      else if (s.first && !s.runs) { const o = c.getOutputTimestamp(); s.runs = o.contextTime > s.o[0] && o.performanceTime > s.o[1]; }
      if (ct - s.c0 > (s.kind === 'tear' ? 20 : 2.5)) { s.end = 1; s.tape.forEach(a => a.disconnect()); s.tape = null; } } }, 100);
  // standstills: a 4 ms timer and the drawing, each with the time since it last ran
  let a = at(), b = at(); const gap = (k, from, to) => { if (to - from > 25 && K.gaps.length < 4000) K.gaps.push([k, from, to]); }; setInterval(() => { const n = at(); gap('page', a, n); a = n; }, 4); requestAnimationFrame(function f() { const n = at(); gap('draw', b, n); b = n; requestAnimationFrame(f); });
  addEventListener('pointerdown', e => { if (e.isTrusted && !K.marks.down) { K.marks.down = ev(e); K.x0 = e.clientX; } }, true); addEventListener('pointerup', e => { if (e.isTrusted) K.marks.up = ev(e); }, true);
  addEventListener('pointermove', e => { if (e.isTrusted && K.marks.down && !K.marks.pull && e.clientX - K.x0 > 14) K.marks.pull = ev(e); if (e.isTrusted && K.marks.down && K.moves.length < 12) K.moves.push(Math.round(e.clientX - K.x0)); }, true);
  K.read = () => ({ marks: K.marks, moves: K.moves, engines: K.engines.map(e => e.log), gaps: K.gaps, sounds: K.sounds.map(({ kind, t, peak, first, heard, real, runs, lost }) => ({ kind, t, peak, first, heard, real, runs: !!runs, lost: lost || 0 })) });
  return 'ok'; })()
