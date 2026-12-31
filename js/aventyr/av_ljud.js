/* Åskstenen – ljud. Allt syntetiseras med WebAudio: miljöer, vapen, vatten, djur och trummor. */
(function () {
'use strict';
var AV = window.AV, L = AV.Ljud = { pa: true }, ac = null, ut = null, torr = null, vat = null, brus = null, brun = null, miljo = [], timrar = [];
try { L.pa = localStorage.getItem('falttag_askstenen_ljud') !== 'av'; } catch (e) {}
function ctx() {
  if (AV.TEST && !AV._ljudTest) return null;
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    var n = ac.sampleRate, i, b = ac.createBuffer(1, n * 2, n), d = b.getChannelData(0); for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; brus = b;
    b = ac.createBuffer(1, n * 4, n); d = b.getChannelData(0); var l = 0; for (i = 0; i < d.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } for (i = 0; i < n * 0.2; i++) { var k = i / (n * 0.2); d[i] = d[i] * k + d[d.length - Math.floor(n * 0.2) + i] * (1 - k); } brun = b;
    var ko = ac.createDynamicsCompressor(); ko.threshold.value = -16; ko.ratio.value = 5; ko.connect(ac.destination);
    ut = ac.createGain(); ut.gain.value = L.pa ? 0.85 : 0; ut.connect(ko);
    torr = ac.createGain(); torr.connect(ut);
    var eko = ac.createConvolver(), ir = ac.createBuffer(2, n * 2.4, n); for (var c = 0; c < 2; c++) { d = ir.getChannelData(c); for (i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
    eko.buffer = ir; vat = ac.createGain(); vat.gain.value = 0.1; torr.connect(vat); vat.connect(eko); eko.connect(ut);
  }
  if (ac.state === 'suspended') ac.resume().catch(function () {});
  return ac;
}
L.vack = ctx;
L.rum = function (v) { if (ctx()) vat.gain.setTargetAtTime(v, ac.currentTime, 0.4); };
L.vaxla = function () { L.pa = !L.pa; try { localStorage.setItem('falttag_askstenen_ljud', L.pa ? 'pa' : 'av'); } catch (e) {} if (ac) ut.gain.setTargetAtTime(L.pa ? 0.85 : 0, ac.currentTime, 0.05); };
L.dampa = function (pa) { if (ac && L.pa) ut.gain.setTargetAtTime(pa ? 0.12 : 0.85, ac.currentTime, 0.15); };
function panna(g, pan) { if (pan && ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(torr); } else g.connect(torr); }
function ton(f0, f1, dur, typ, vol, t0, pan) {
  var a = ctx(); if (!a || !L.pa || vol < 0.002) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (t0 || 0);
  o.type = typ || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(18, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); panna(g, pan); o.start(t); o.stop(t + dur + 0.05);
}
function sus(dur, f0, f1, Q, vol, t0, typ, pan, att) {
  var a = ctx(); if (!a || !L.pa || vol < 0.002) return; var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + (t0 || 0);
  s.buffer = brus; s.loop = true; f.type = typ || 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); f.Q.value = Q;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (att || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); panna(g, pan); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
L.ton = ton; L.sus = sus;
function r(a, b) { return a + Math.random() * (b - a); }
// v = styrka 0–1 (avstånd), p = sida −1..1
L.blad = function () { sus(0.12, 2600, 1200, 0.8, 0.05); };
L.klick = function () { ton(700, 500, 0.05, 'triangle', 0.07); };
L.steg = function (v, typ) { v = v || 1; if (typ === 'sten') { sus(0.06, 900, 400, 1, 0.12 * v); ton(140, 70, 0.06, 'sine', 0.12 * v); } else if (typ === 'lera') { sus(0.14, 380, 160, 1.4, 0.16 * v); sus(0.08, 1500, 500, 1, 0.04 * v, 0.05); } else { sus(0.1, 1400, 500, 0.7, 0.08 * v); sus(0.08, 260, 140, 1, 0.12 * v); } };
L.revolver = function (v, p) { v = v || 1; sus(0.05, 5200, 2200, 0.5, 0.5 * v, 0, 'highpass', p, 0.001); sus(0.24, 1500, 260, 0.6, 0.55 * v, 0, 'bandpass', p, 0.001); ton(210, 48, 0.17, 'triangle', 0.5 * v, 0, p); sus(0.7, 500, 140, 0.4, 0.09 * v, 0.05, 'lowpass', p); };
L.gevar = function (v, p) { v = v || 1; sus(0.05, 4200, 1500, 0.5, 0.6 * v, 0, 'highpass', p, 0.001); sus(0.4, 1100, 160, 0.5, 0.75 * v, 0, 'bandpass', p, 0.001); ton(150, 34, 0.32, 'triangle', 0.7 * v, 0, p); sus(1.3, 420, 90, 0.4, 0.16 * v, 0.06, 'lowpass', p); };
L.hagel = function (v, p) { v = v || 1; sus(0.06, 3400, 900, 0.4, 0.7 * v, 0, 'highpass', p, 0.001); sus(0.55, 800, 110, 0.4, 0.95 * v, 0, 'bandpass', p, 0.001); ton(120, 28, 0.45, 'triangle', 0.85 * v, 0, p); };
L.explosion = function (v, p) { v = v || 1; ton(90, 20, 1.5, 'sine', 0.9 * v, 0, p); sus(1.7, 700, 50, 0.35, 0.95 * v, 0, 'lowpass', p, 0.002); sus(0.3, 3000, 500, 0.5, 0.5 * v, 0, 'bandpass', p, 0.001); for (var i = 0; i < 12; i++) sus(0.06, r(1200, 3500), 700, 2, 0.12 * v, 0.35 + Math.random() * 1.5, 'bandpass', r(-1, 1)); };
L.hane = function () { ton(1500, 900, 0.03, 'square', 0.05); sus(0.03, 3200, 2000, 3, 0.1); ton(900, 600, 0.03, 'square', 0.04, 0.07); };
L.ladda = function () { sus(0.05, 2400, 1800, 4, 0.12); sus(0.05, 1800, 1200, 4, 0.12, 0.28); ton(1200, 800, 0.03, 'square', 0.04, 0.55); };
L.stot = function () { sus(0.22, 900, 1800, 2.5, 0.08); };
L.hugg = function (v) { sus(0.18, 900, 3200, 1.2, 0.2 * (v || 1)); };
L.kottraff = function (v, p) { v = v || 1; sus(0.12, 700, 180, 1.2, 0.36 * v, 0, 'bandpass', p, 0.002); ton(120, 60, 0.1, 'sine', 0.28 * v, 0, p); };
L.bentraff = function (v, p) { v = v || 1; for (var i = 0; i < 4; i++) { ton(r(900, 2300), r(500, 900), 0.045, 'square', 0.05 * v, i * 0.03, p); sus(0.04, r(1800, 3600), 900, 3, 0.16 * v, i * 0.03, 'bandpass', p); } };
L.klang = function (v, p) { v = v || 1; [2100, 3150, 4720].forEach(function (f, i) { ton(f, f * 0.98, 0.35 - i * 0.08, 'sine', 0.09 * v, 0, p); }); sus(0.05, 5000, 3000, 1, 0.2 * v, 0, 'bandpass', p); };
L.sten = function (v, p) { sus(0.12, 1800, 500, 1, 0.16 * (v || 1), 0, 'bandpass', p); };
L.ont = function () { ton(190, 110, 0.2, 'sawtooth', 0.09); sus(0.16, 700, 350, 1.6, 0.16); };
L.rop = function (v, p) { v = v || 1; var f = r(170, 260); ton(f * 1.3, f * 0.7, 0.28, 'sawtooth', 0.07 * v, 0, p); sus(0.25, f * 5, f * 3, 3, 0.09 * v, 0, 'bandpass', p); };
L.dodskalle = function (v, p) { v = v || 1; ton(82, 58, 0.9, 'sawtooth', 0.09 * v, 0, p); ton(86, 55, 0.9, 'square', 0.045 * v, 0, p); sus(0.9, 420, 220, 4, 0.13 * v, 0, 'bandpass', p, 0.15); };
L.ryt = function (v, p) { v = v || 1; ton(130, 62, 1.0, 'sawtooth', 0.2 * v, 0, p); ton(97, 45, 1.1, 'square', 0.09 * v, 0, p); sus(1.0, 500, 200, 1.4, 0.26 * v, 0, 'bandpass', p, 0.05); };
L.plask = function (v, p) { v = v || 1; sus(0.38, 1700, 420, 0.7, 0.3 * v, 0, 'bandpass', p, 0.01); sus(0.6, 3400, 1300, 0.7, 0.1 * v, 0.06, 'bandpass', p, 0.05); };
L.simtag = function (v) { sus(0.42, 620, 1500, 0.8, 0.11 * v, 0, 'bandpass', r(-0.3, 0.3), 0.12); };
L.bubblor = function () { for (var i = 0; i < 5; i++) ton(r(260, 520), r(700, 1250), 0.07, 'sine', 0.05, i * r(0.05, 0.09)); };
L.kippa = function () { sus(0.5, 1100, 2400, 1.4, 0.24, 0, 'bandpass', 0, 0.2); };
L.kaft = function (v, p) { v = v || 1; ton(170, 60, 0.12, 'square', 0.22 * v, 0, p); sus(0.1, 1500, 400, 0.9, 0.5 * v, 0, 'bandpass', p, 0.002); };
L.vas = function (v, p) { sus(0.9, 3200, 2200, 0.8, 0.13 * (v || 1), 0, 'bandpass', p, 0.18); };
L.kok = function (v, p) { for (var i = 0; i < 3; i++) sus(0.09, r(1400, 3000), 800, 1.4, 0.1 * (v || 1), Math.random() * 0.12, 'bandpass', p); };
L.port = function () { sus(1.4, 180, 90, 1.5, 0.6, 0, 'lowpass', 0, 0.2); ton(60, 34, 1.5, 'triangle', 0.4); ton(70, 24, 0.6, 'sine', 0.8, 1.35); sus(0.5, 600, 120, 0.6, 0.6, 1.35, 'lowpass'); };
L.lucka = function () { ton(70, 26, 0.5, 'sine', 0.7); sus(0.35, 900, 200, 0.7, 0.4); };
L.spjut = function (v, p) { sus(0.09, 2600, 5200, 2.5, 0.26 * (v || 1), 0, 'bandpass', p); ton(1700, 2400, 0.06, 'square', 0.03 * (v || 1), 0, p); };
L.hitta = function () { [587, 740, 880].forEach(function (f, i) { ton(f, f, 0.2, 'triangle', 0.11, i * 0.08); }); };
L.sigill = function () { [294, 392, 523, 659].forEach(function (f, i) { ton(f, f, 1.2, 'sine', 0.11, i * 0.16); ton(f * 2.01, f * 2, 0.9, 'sine', 0.03, i * 0.16); }); };
L.forlust = function () { [294, 262, 220, 175].forEach(function (f, i) { ton(f, f * 0.98, 0.6, 'triangle', 0.13, i * 0.3); }); };
L.seger = function () { [392, 523, 659, 784].forEach(function (f, i) { ton(f, f, i === 3 ? 0.8 : 0.22, 'triangle', 0.13, i * 0.15); }); };
L.aska = function (v) { v = v || 1; sus(3.4, 260, 45, 0.4, 0.75 * v, 0, 'lowpass', r(-0.6, 0.6), 0.12); sus(0.5, 1800, 300, 0.5, 0.25 * v, 0.02); };

// ── Miljöer: slingor och små slumpljud ──
function slinga(buf, typ, f, Q, vol, lfo, djup) {
  var a = ctx(); if (!a) return; var s = a.createBufferSource(), fi = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; s.loop = true; fi.type = typ; fi.frequency.value = f; fi.Q.value = Q; g.gain.value = 0; g.gain.setTargetAtTime(vol, a.currentTime, 1.2);
  s.connect(fi); fi.connect(g); g.connect(torr); s.start(0, Math.random()); var d = { g: g, s: [s], vol: vol, f: fi };
  if (lfo) { var o = a.createOscillator(), og = a.createGain(); o.frequency.value = lfo; og.gain.value = vol * djup; o.connect(og); og.connect(g.gain); o.start(); d.s.push(o); }
  miljo.push(d); return d;
}
function tim(f, a, b) { var h = { on: true }; (function g() { h.id = setTimeout(function () { if (!h.on) return; if (L.pa && !AV.pausad) f(); g(); }, r(a, b) * 1000); })(); timrar.push(h); }
function syrsor(v) { tim(function () { var f = r(3800, 5200), p = r(-0.9, 0.9), n = 3 + (Math.random() * 6 | 0); for (var i = 0; i < n; i++) ton(f, f * 0.99, 0.035, 'sine', 0.02 * v, i * 0.06, p); }, 0.3, 1.1); }
function grodor(v) { tim(function () { var f = r(150, 420), p = r(-0.9, 0.9), n = 1 + (Math.random() * 3 | 0); for (var i = 0; i < n; i++) ton(f, f * 1.25, 0.12, 'square', 0.02 * v, i * 0.19, p); }, 0.7, 2.6); }
function faglar(v) { tim(function () { var f = r(1500, 2900), p = r(-0.9, 0.9), n = 2 + (Math.random() * 4 | 0); for (var i = 0; i < n; i++) ton(f * r(0.9, 1.2), f * r(0.7, 1.4), 0.13, 'sine', 0.035 * v, i * 0.17, p); }, 1.6, 5); }
L.tyst = function () { timrar.forEach(function (h) { h.on = false; clearTimeout(h.id); }); timrar = []; if (ac) miljo.forEach(function (d) { d.g.gain.cancelScheduledValues(ac.currentTime); d.g.gain.setTargetAtTime(0, ac.currentTime, 0.3); d.s.forEach(function (s) { try { s.stop(ac.currentTime + 1.6); } catch (e) {} }); }); miljo = []; L.trum = 0; };
L.stopp = L.tyst;
L.miljo = function (typ) {
  L.tyst(); if (!ctx()) return;
  if (typ === 'flod') { L.rum(0.05); L.vatten = slinga(brun, 'lowpass', 900, 0.4, 0.34, 0.13, 0.3); slinga(brus, 'bandpass', 2600, 0.6, 0.022, 0.21, 0.5); faglar(1); syrsor(0.7); }
  if (typ === 'djungel') { L.rum(0.09); slinga(brun, 'lowpass', 300, 0.4, 0.14); slinga(brus, 'highpass', 5200, 0.4, 0.012, 0.3, 0.5); syrsor(1.2); grodor(1); tim(function () { L.aska(0.3); }, 14, 30); }
  if (typ === 'lager') { L.rum(0.07); slinga(brun, 'lowpass', 320, 0.4, 0.13); syrsor(0.8); tim(function () { sus(0.03, r(900, 3000), 700, 2, r(0.03, 0.1), 0, 'bandpass', r(-0.6, 0.6)); }, 0.05, 0.3); trummor(108); }
  if (typ === 'tempel') { L.rum(0.42); slinga(brun, 'lowpass', 120, 1.4, 0.5, 0.07, 0.4); slinga(brun, 'bandpass', 210, 6, 0.12, 0.05, 0.6); tim(function () { ton(r(1400, 2300), r(700, 900), 0.09, 'sine', 0.05, 0, r(-0.8, 0.8)); }, 1, 4); tim(function () { ton(r(52, 70), r(48, 66), 3.4, 'sine', 0.09); }, 6, 12); trummor(84); }
};
// Trummorna vaknar när det är strid: L.trum = 0..1
function trummor(bpm) { var i = 0, h = { on: true }; (function g() { h.id = setTimeout(function () { if (!h.on) return; if (L.trum > 0.05 && L.pa && !AV.pausad) { var v = L.trum, k = i % 16; if (k === 0 || k === 6 || k === 10) { ton(92, 42, 0.3, 'sine', 0.36 * v); sus(0.05, 300, 120, 1, 0.16 * v); } if (k === 3 || k === 8 || k === 13 || k === 14) ton(170, 95, 0.16, 'sine', 0.17 * v, 0, -0.35); if (k % 4 === 2) sus(0.03, 4200, 3000, 1.5, 0.045 * v, 0, 'bandpass', 0.4); i++; } g(); }, 60000 / bpm / 4); })(); timrar.push(h); }
L.under = function (pa) { if (L.vatten) L.vatten.f.frequency.setTargetAtTime(pa ? 190 : 900, ac.currentTime, 0.08); };
})();
