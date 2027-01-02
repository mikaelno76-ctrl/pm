/* Bokens ljud: bakgrund, små ljud och musik. Allt räknas fram här, utom rösten.
   Grunden (floden, syrsorna, elden, kanonen …) är ljudbas.js, samma fil som spelen använder.
     Ljud.start()            efter första trycket, annars är telefonen tyst
     Ljud.scen('flod:.3 natt:.2')   bakgrund med styrka, tonar över från den förra
     Ljud.en('tuff', .5)     ett enskilt ljud
     Ljud.musik('tema'|'fest'|null, antal)   antal = hur många av festens sex musiker som spelar
   Melodierna är skrivna för boken. */
(function () {
'use strict';
var SR = 22050, ac = null, ut = null, mus = null, vavar = {}, vill = '', cache = {}, PI2 = Math.PI * 2;
function slump(n) { var s = n >>> 0; return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function buf(namn, f) { if (!cache[namn]) { var d = f(), b = ac.createBuffer(1, d.length, SR); b.getChannelData(0).set(d); cache[namn] = b; } return cache[namn]; }
function topp(d, v) { var m = 1e-6, i; for (i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); for (i = 0; i < d.length; i++) d[i] *= v / m; return d; }
// Brus genom ett bandpass som får glida: f(t) ger frekvensen, e(t) styrkan
function brus(sek, f, q, e, fro) {
  var n = Math.floor(sek * SR), d = new Float32Array(n), r = slump(fro || 1), l = 0, b = 0, i;
  for (i = 0; i < n; i++) { var t = i / SR, k = 2 * Math.sin(Math.PI * Math.min(.22, f(t) / SR)); l += k * b; var h = (r() * 2 - 1) - l - q * b; b += k * h; d[i] = b * e(t); }
  return topp(d, .9);
}
var SMA = {
  blad: function () { return brus(.42, function (t) { return 900 + 2600 * Math.sin(Math.min(1, t / .36) * Math.PI); }, .9, function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / .42)), 1.6) * (1 + .5 * Math.sin(t * 95)); }, 3); },
  tuff: function () { return brus(.34, function (t) { return 420 + 900 * Math.exp(-t / .05); }, .7, function (t) { return Math.min(1, t / .008) * Math.exp(-t / .085); }, 5); },
  pys: function () { return brus(.7, function () { return 3300; }, .5, function (t) { return Math.min(1, t / .05) * Math.min(1, (.7 - t) / .2); }, 7); },
  gnissel: function () { var n = Math.floor(.46 * SR), d = new Float32Array(n), p = 0, i; for (i = 0; i < n; i++) { var t = i / SR, f = 1250 + 420 * Math.sin(t * 9) + 60 * Math.sin(t * 410); p += PI2 * f / SR; d[i] = (Math.sin(p) + .45 * Math.sin(2 * p + 1) + .2 * Math.sin(3 * p)) * Math.pow(Math.sin(Math.PI * t / .46), .8); } return topp(d, .7); },
  vissla: function () { var n = Math.floor(1.5 * SR), d = new Float32Array(n), r = slump(9), i, p = [0, 0, 0], F = [587, 740, 988]; for (i = 0; i < n; i++) { var t = i / SR, e = Math.min(1, t / .07) * Math.min(1, (1.5 - t) / .5), s = 0; for (var k = 0; k < 3; k++) { p[k] += PI2 * F[k] * (.94 + .06 * Math.min(1, t / .12)) / SR; s += Math.sin(p[k]) + .25 * Math.sin(2 * p[k]); } d[i] = (s * .3 + (r() * 2 - 1) * .1) * e; } return topp(d, .8); },
  pombero: function () { var n = Math.floor(1.7 * SR), d = new Float32Array(n), p = 0, i; for (i = 0; i < n; i++) { var t = i / SR, f = t < .55 ? 1500 + 900 * Math.pow(t / .55, 1.5) : t < .75 ? 0 : 2350 - 900 * Math.pow((t - .75) / .95, .7), e = t < .55 ? Math.sin(Math.PI * t / .55) : t < .75 ? 0 : Math.sin(Math.PI * Math.min(1, (t - .75) / .95)); p += PI2 * (f + 25 * Math.sin(t * 38)) / SR; d[i] = Math.sin(p) * e * .8; } return topp(d, .6); },
  sliper: function () { var n = Math.floor(.13 * SR), d = new Float32Array(n), r = slump(21), i; for (i = 0; i < n; i++) { var t = i / SR; d[i] = (Math.sin(PI2 * 310 * t) * Math.exp(-t / .018) + .6 * Math.sin(PI2 * 860 * t) * Math.exp(-t / .009) + (r() * 2 - 1) * .5 * Math.exp(-t / .003)); } return topp(d, .8); },
  knarr: function () { return brus(.3, function (t) { return 300 + 500 * t; }, .25, function (t) { return Math.sin(Math.PI * t / .3) * (.5 + .5 * Math.sign(Math.sin(t * 260))); }, 31); },
  gnid: function () { return brus(.24, function () { return 2100; }, .9, function (t) { return Math.pow(Math.sin(Math.PI * t / .24), .7); }, 41); }
};
// ── musiken: knäppta strängar (Karplus och Strong) ──
function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
function strang(m, slag) {      // slag: harpa, gitarr, bas
  var f = hz(m), sek = slag === 'harpa' ? 2.6 : slag === 'bas' ? 1.5 : 1.3, n = Math.floor(sek * SR), P = SR / f - .5, N = Math.floor(P), fr = P - N, d = new Float32Array(n), r = slump(m * 31 + slag.length), i, x = 0, a = slag === 'harpa' ? .62 : slag === 'gitarr' ? .42 : .25, dk = Math.pow(.001, 1 / (f * sek * (slag === 'harpa' ? .9 : .7)));
  var z = new Float32Array(N + 2), j = 0, pl = Math.max(1, Math.floor(N * (slag === 'harpa' ? .22 : .14)));
  for (i = 0; i <= N; i++) { x += a * ((r() * 2 - 1) - x); z[i] = x; }
  for (i = N; i >= pl; i--) z[i] -= z[i - pl] * .8;
  var L = N + 1, fo = 0, s = slag === 'harpa' ? .5 : .42;
  for (i = 0; i < n; i++) { var c = z[j], e = z[(j + 1) % L], y = e * (1 - fr) + c * fr; d[i] = c * Math.min(1, (n - i) / 1500); var g = (y * s + fo * (1 - s)) * dk; fo = y; z[j] = g; j = (j + 1) % L; }
  return topp(d, .8);
}
function horn(m, sek) { var n = Math.floor((sek + .12) * SR), d = new Float32Array(n), p = 0, l = 0, l2 = 0, f = hz(m), i; for (i = 0; i < n; i++) { var t = i / SR, e = Math.min(1, t / .035) * Math.min(1, Math.max(0, (sek + .12 - t) / .12)); p += f * (1 + .005 * Math.sin(t * 33) * Math.min(1, t * 3)) / SR; p -= p | 0; var s = p * 2 - 1, k = .10 + .16 * e; l += k * (s - l); l2 += k * (l - l2); d[i] = l2 * e; } return topp(d, .7); }
function flojt(m, sek) { var n = Math.floor((sek + .08) * SR), d = new Float32Array(n), p = 0, f = hz(m), r = slump(m), i; for (i = 0; i < n; i++) { var t = i / SR, e = Math.min(1, t / .04) * Math.min(1, Math.max(0, (sek + .08 - t) / .09)); p += PI2 * f * (1 + .006 * Math.sin(t * 34) * Math.min(1, t * 3)) / SR; d[i] = (Math.sin(p) + .18 * Math.sin(2 * p) + .06 * Math.sin(3 * p) + (r() * 2 - 1) * .05) * e; } return topp(d, .6); }
function spela(typ, m, t, v, sek) {
  var b = typ === 'horn' ? buf('horn' + m + sek, function () { return horn(m, sek); }) : typ === 'flojt' ? buf('flojt' + m + sek, function () { return flojt(m, sek); }) : buf(typ + m, function () { return strang(m, typ); });
  var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.connect(g); g.connect(mus); s.start(Math.max(ac.currentTime, t));
}
function trum(t, v, hog) { if (window.LJUD) try { LJUD.slag(ac, 'trumma', v, { t0: Math.max(0, t - ac.currentTime), takt: hog ? 1.35 : .8, dit: mus }); } catch (e) {} }
// Ackord: [bas, tre toner i mitten]
var A = { Dm: [38, 57, 62, 65], Gm: [43, 58, 62, 67], A7: [45, 57, 61, 67], Bb: [46, 58, 62, 65], F: [41, 57, 60, 65], C: [48, 55, 60, 64], D: [38, 57, 62, 66], G: [43, 59, 62, 67], Em: [40, 55, 59, 64], Hm: [47, 59, 62, 66] };
// Bokens visa, långsam sex åttondelar. Ton:längd i åttondelar, 0 = paus. Sexton takter.
var TEMA = { takt: .31, ack: ['D', 'D', 'G', 'D', 'Hm', 'Em', 'A7', 'A7', 'D', 'D', 'G', 'G', 'D', 'A7', 'D', 'D'],
  mel: [[66, 2], [69, 1], [74, 3], [73, 2], [71, 1], [69, 3], [71, 2], [74, 1], [71, 1], [69, 1], [67, 1], [69, 4], [0, 2], [66, 2], [71, 1], [74, 3], [71, 2], [67, 1], [64, 3], [69, 2], [67, 1], [64, 1], [66, 1], [67, 1], [69, 4], [0, 2],
        [66, 2], [69, 1], [74, 3], [78, 2], [76, 1], [74, 3], [79, 2], [78, 1], [74, 1], [71, 1], [74, 1], [71, 4], [0, 2], [69, 2], [66, 1], [69, 2], [74, 1], [73, 2], [71, 1], [69, 1], [67, 1], [64, 1], [62, 5], [0, 1], [0, 6]] };
// Festen i Humaitá: snabbare, moll, åtta takter. Musikerna i ordning: trumma, gitarr, bas, horn, flöjt, harpa.
var FEST = { takt: .165, ack: ['Dm', 'Dm', 'Gm', 'A7', 'Dm', 'Bb', 'A7', 'Dm'],
  mel: [[74, 1], [77, 1], [74, 1], [69, 2], [65, 1], [74, 1], [77, 1], [81, 1], [77, 2], [74, 1], [79, 1], [77, 1], [74, 1], [70, 2], [74, 1], [73, 1], [76, 1], [79, 1], [76, 3], [81, 1], [77, 1], [74, 1], [69, 2], [74, 1], [77, 1], [74, 1], [70, 1], [65, 2], [70, 1], [69, 1], [73, 1], [76, 1], [79, 1], [76, 1], [73, 1], [74, 5], [0, 1]] };
function lagg(S) { var u = [], t = 0; S.mel.forEach(function (x) { u[t] = x; t += x[1]; }); S.not = u; S.langd = S.ack.length * 6; }
lagg(TEMA); lagg(FEST);
var spelar = null, steg = 0, nasta = 0, klocka = 0, antal = 6;
function tick() {
  if (!ac || !spelar || ac.state !== 'running') { nasta = 0; return; }
  if (!nasta || nasta < ac.currentTime - .5) nasta = ac.currentTime + .08;
  while (nasta < ac.currentTime + .35) {
    var S = spelar, i = steg % S.langd, a = A[S.ack[Math.floor(i / 6)]], k = i % 6, n = S.not[i], t = nasta + (Math.random() - .5) * .012;
    if (S === TEMA) {
      if (k === 0) spela('bas', a[0], t, .34); if (k === 3) spela('bas', a[0] + 7, t, .18);
      spela('gitarr', a[1 + [0, 1, 2, 1, 2, 1][k]], t, .10 + (k === 0 ? .04 : 0));
      if (n && n[0]) { spela('harpa', n[0], t, .34); if (n[1] >= 3) spela('harpa', n[0] - 12, t + .03, .13); }
    } else {
      var d = antal;
      if (d >= 1) { if (k === 0) trum(t, .34); else if (k === 3) trum(t, .22); else if (k === 2 || k === 5) trum(t, .10, true); }
      if (d >= 2 && k % 2 === 0) { spela('gitarr', a[1], t, .15); spela('gitarr', a[2], t + .012, .15); spela('gitarr', a[3], t + .024, .15); }
      if (d >= 3 && (k === 0 || k === 2 || k === 4)) spela('bas', a[0] + (k === 2 ? 7 : k === 4 ? 12 : 0), t, .26);
      if (d >= 4 && n && n[0]) spela('horn', n[0] - 12, t, .16, Math.round(n[1] * S.takt * 90) / 100);
      if (d >= 5 && n && n[0]) spela('flojt', n[0], t, .13, Math.round(n[1] * S.takt * 90) / 100);
      if (d >= 6) spela('harpa', a[1 + k % 3] + (k > 2 ? 12 : 0), t, .11);
      if (d === 1 && n && n[0]) spela('harpa', n[0] - 12, t, .001);
    }
    steg++; nasta += S.takt;
  }
}
window.Ljud = {
  start: function () {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    if (!window.LJUD) return; ac = LJUD.ctx(); if (!ac) return;
    ut = ac.createGain(); ut.gain.value = 1; ut.connect(LJUD.ut(ac)); mus = ac.createGain(); mus.gain.value = 0; mus.connect(LJUD.ut(ac));
    if (ac.state !== 'running') ac.resume(); clearInterval(klocka); klocka = setInterval(tick, 90); if (vill) { var v = vill; vill = ''; Ljud.scen(v); }
  },
  ctx: function () { return ac; },
  paus: function (p) { if (ac) { if (p) ac.suspend(); else ac.resume(); } },
  // De vävar som nästa sida behöver räknas fram i lugn och ro medan den här läses
  varm: function (s) { if (ac && s) LJUD.varm(ac, s.split(' ').map(function (x) { return x.split(':')[0]; })); },
  scen: function (s) {
    s = s || ''; if (s === vill) return; vill = s; if (!ac) return;
    var nya = {}; s.split(' ').forEach(function (x) { x = x.split(':'); if (x[0]) nya[x[0]] = +x[1]; });
    Object.keys(vavar).forEach(function (k) { if (nya[k] === undefined) { var v = vavar[k]; delete vavar[k]; v.g.gain.setTargetAtTime(0, ac.currentTime, .45); setTimeout(function () { try { v.s.stop(); } catch (e) {} }, 2600); } });
    Object.keys(nya).forEach(function (k, i) { setTimeout(function () { if (vill !== s) return; try { if (!vavar[k]) vavar[k] = LJUD.vav(ac, k, ut, 5200); vavar[k].g.gain.setTargetAtTime(nya[k] * .32, ac.currentTime, .6); } catch (e) {} }, 260 + i * 160); });
  },
  en: function (n, v, o) {
    if (!ac) return; o = o || {}; v = v === undefined ? .5 : v;
    try {
      if (!SMA[n]) { LJUD.slag(ac, LJUD.en(n), v, o); return; }
      var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf('en_' + n, SMA[n]); s.playbackRate.value = o.takt || .95 + Math.random() * .1; g.gain.value = v; s.connect(g); g.connect(ut); s.start(ac.currentTime + (o.t0 || 0));
    } catch (e) {}
  },
  musik: function (n, a, v) { if (a) antal = a; var S = n === 'tema' ? TEMA : n === 'fest' ? FEST : null; if (S && S !== spelar) { spelar = S; steg = 0; nasta = 0; } if (mus && ac) mus.gain.setTargetAtTime(S ? (v === undefined ? .8 : v) : 0, ac.currentTime, S ? .25 : .7); if (!S) { var g = spelar; setTimeout(function () { if (spelar === g && mus && mus.gain.value < .05) spelar = null; }, 3200); } },
  antal: function (a) { antal = a; },
  tyst: function () { Ljud.scen(''); Ljud.musik(null); }
};
})();
