/* Fälttåget – ljud. Allt syntetiseras med WebAudio, inga ljudfiler. Smällarna räknas fram i js/ljudbas.js. */
(function () {
'use strict';
var FT = window.FT, L = FT.Ljud = { pa: true }, ac = null, brus = null;
function ctx() {
  if (!ac) {
    ac = window.LJUD.ctx(); if (!ac) return null;
    var n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    brus = b; setTimeout(function () { window.LJUD.varm(ac, window.LJUD.SMALLAR); }, 400);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
L.vack = ctx;
function ton(f0, f1, dur, typ, vol, t0) {
  var a = L.pa && ctx(); if (!a) return;
  var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (t0 || 0);
  o.type = typ || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(window.LJUD.ut(a)); o.start(t); o.stop(t + dur + 0.05);
}
function sus(dur, frek, q, vol, t0, typ) {
  var a = L.pa && ctx(); if (!a) return;
  var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + (t0 || 0);
  s.buffer = brus; f.type = typ || 'bandpass'; f.frequency.value = frek; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(window.LJUD.ut(a)); s.start(t, Math.random() * 0.4, dur + 0.05);
}
function slag(namn, vol, opt) { var a = L.pa && ctx(); if (a) window.LJUD.slag(a, window.LJUD.en(namn), vol, opt); }
L.klick = function () { ton(660, 520, 0.05, 'triangle', 0.08); };
L.steg = function () { sus(0.07, 300, 1, 0.1); };
L.hovar = function () { [0, 0.09, 0.21, 0.3].forEach(function (t, i) { slag('hov', 0.26 - 0.05 * (i % 2), { t0: t + Math.random() * 0.015, takt: [1, 1.14, 0.92, 1.06][i] }); }); };
L.salva = function () { slag('salva', 0.3); };
L.kanon = function () { slag('kanon', 0.34); };
L.small = function () { slag('kreve', 0.32); };
L.raket = function () { ton(500, 1500, 0.5, 'sawtooth', 0.045); sus(0.55, 2600, 1.5, 0.18); };
L.klang = function () { slag('klang', 0.2); if (Math.random() < 0.5) slag('klang', 0.1, { t0: 0.09 + Math.random() * 0.08 }); };
L.flagga = function () { [523, 659, 784].forEach(function (f, i) { ton(f, f, 0.16, 'triangle', 0.14, i * 0.11); }); };
L.trumma = function () { [0, 0.11, 0.22, 0.33, 0.44].forEach(function (t, i) { slag('trumma', i === 0 || i === 4 ? 0.34 : 0.22, { t0: t, takt: 0.97 + 0.02 * (i % 3) }); }); };
L.signal = function () { [392, 523, 659, 523, 784].forEach(function (f, i) { ton(f, f, 0.2, 'square', 0.055, i * 0.17); }); };
L.fanfar = function () { [392, 523, 659, 784, 659, 784, 1047].forEach(function (f, i) { ton(f, f, i === 6 ? 0.7 : 0.2, 'square', 0.06, i * 0.19); ton(f / 2, f / 2, 0.2, 'triangle', 0.08, i * 0.19); }); };
L.sorg = function () { [392, 370, 330, 294, 262].forEach(function (f, i) { ton(f, f * 0.98, 0.5, 'triangle', 0.12, i * 0.42); }); };
L.fel = function () { ton(180, 120, 0.15, 'square', 0.05); };
})();
