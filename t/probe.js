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
    const an = new AnalyserNode(c, { fftSize: 16384 }); link.call(last, an); K.sounds.push({ kind, t, an, c, peak: 0, first: 0, late: 0, heard: 0, real: false, buf: new Float32Array(16384) }); }
  const LOUD = 2e-4;   // about -74 dB: the first sample that is more than the silent start value
  setInterval(() => { for (const e of K.engines) look(e); const n = at();
    for (const s of K.sounds) { if (s.end) continue; const c = s.c; if (n - s.t > (s.kind === 'tear' ? 12000 : 2500)) { s.end = 1; s.an.disconnect(); s.buf = null; continue; } if (c.state !== 'running') continue;
      s.an.getFloatTimeDomainData(s.buf); const ct = c.currentTime, t = at(), N = s.buf.length; let f = -1, p = 0; for (let i = 0; i < N; i++) { const v = Math.abs(s.buf[i]); if (v > p) p = v; if (f < 0 && v > LOUD) f = i; }
      if (p > s.peak) s.peak = p;
      if (f >= 0 && !s.first) { const when = ct - (N - 1 - f) / c.sampleRate, o = c.getOutputTimestamp(); s.first = t + (when - ct) * 1000; s.heard = o.performanceTime > 0 ? performance.timeOrigin + o.performanceTime + (when - o.contextTime) * 1000 : 0; s.real = typeof c.sinkId !== 'object'; s.o = [o.contextTime, o.performanceTime]; }
      else if (s.first && !s.runs) { const o = c.getOutputTimestamp(); s.runs = o.contextTime > s.o[0] && o.performanceTime > s.o[1]; } } }, 100);
  // standstills: a 4 ms timer and the drawing, each with the time since it last ran
  let a = at(), b = at(); const gap = (k, from, to) => { if (to - from > 25 && K.gaps.length < 4000) K.gaps.push([k, from, to]); }; setInterval(() => { const n = at(); gap('page', a, n); a = n; }, 4); requestAnimationFrame(function f() { const n = at(); gap('draw', b, n); b = n; requestAnimationFrame(f); });
  addEventListener('pointerdown', e => { if (e.isTrusted) { K.marks.down = ev(e); K.marks.downSeen = at(); K.x0 = e.clientX; } }, true); addEventListener('pointerup', e => { if (e.isTrusted) K.marks.up = ev(e); }, true);
  addEventListener('pointermove', e => { if (e.isTrusted && K.marks.down && !K.marks.pull && e.clientX - K.x0 > 14) K.marks.pull = ev(e); if (e.isTrusted && K.marks.down && K.moves.length < 12) K.moves.push(Math.round(e.clientX - K.x0)); }, true);
  K.read = () => ({ marks: K.marks, moves: K.moves, engines: K.engines.map(e => e.log), gaps: K.gaps, sounds: K.sounds.map(({ kind, t, peak, first, heard, real, runs }) => ({ kind, t, peak, first, heard, real, runs: !!runs })) });
  return 'ok'; })()
