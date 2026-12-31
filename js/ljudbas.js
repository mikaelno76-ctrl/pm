/* Ljudverkstaden: gemensam grund för spelets ljud. Inga ljudfiler, allt räknas fram här.
   LJUD.ut(ac)          en gemensam utgång per ljudmotor: mjukare diskant, spärr mot överstyrning, och sänkning medan en röst talar
   LJUD.vag(namn)       en färdig våg (Float32Array, 24 kHz): väv som går runt (regn, back, vind …) eller en enskild smäll
   LJUD.buf(ac, namn)   samma våg som AudioBuffer
   LJUD.vav(ac, namn, dit)   startar en väv; ger { s, f, g } (källa, filter, volym)
   LJUD.slag(ac, namn, vol, opt)   spelar en enskild smäll
   Varför vävar: rått brus i slinga låter som sprak och radiostörning i en telefonhögtalare. Regn är droppar, en bäck är bubblor
   och krita är korta drag med paus emellan. */
(function (rot) {
'use strict';
var SR = 24000, PI2 = Math.PI * 2, L = rot.LJUD = { SR: SR }, VAGOR = {}, klara = {};
function rng(n) { var s = n >>> 0 || 1; return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function tom(sek) { return new Float32Array(Math.round(sek * SR)); }
function vitt(n, r) { var d = new Float32Array(n); for (var i = 0; i < n; i++) d[i] = r() * 2 - 1; return d; }
// Filter (RBJ). runt = vågen går i slinga, så filtret får svänga in på slutet av den först
function filt(x, typ, f, q, runt) {
  var w = PI2 * Math.min(0.49, f / SR), c = Math.cos(w), a = Math.sin(w) / (2 * (q || 0.7)), b0, b1, b2, a0 = 1 + a, a1 = -2 * c, a2 = 1 - a, n = x.length, i, y, x1 = 0, x2 = 0, y1 = 0, y2 = 0, u = new Float32Array(n);
  if (typ === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; } else if (typ === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; } else { b0 = a; b1 = 0; b2 = -a; }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  if (runt) for (i = Math.max(0, n - 12000); i < n; i++) { y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; }
  for (i = 0; i < n; i++) { y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; u[i] = y; }
  return u;
}
function jamn(x) { var s = 0, i; for (i = 0; i < x.length; i++) s += x[i] * x[i]; s = Math.sqrt(s / x.length) || 1; for (i = 0; i < x.length; i++) x[i] /= s; return x; }     // medelstyrka 1
function lagg(ut, x, v) { for (var i = 0; i < x.length && i < ut.length; i++) ut[i] += x[i] * v; }
// En långsam våg som går jämnt upp i slingan: summa av några hela varv, 0–1
function dyning(r, varv) { var d = varv.map(function (k) { return [k, r() * PI2, 0.6 + r() * 0.4]; }), s = d.reduce(function (a, q) { return a + q[2]; }, 0); return function (u) { var v = 0; for (var i = 0; i < d.length; i++) v += Math.sin(PI2 * d[i][0] * u + d[i][1]) * d[i][2]; return 0.5 + 0.5 * v / s; }; }
// En ton som dör ut, lagd runt i slingan (droppe, bubbla, syrsa, länk). stig = hur mycket tonen stiger under sin tid
function korn(ut, t0, f, tau, v, stig, fas) { var n = ut.length, i0 = Math.floor(t0 * SR) % n, m = Math.min(n, Math.floor(tau * 6 * SR)), p = fas || 0, a = Math.min(m, 10); for (var i = 0; i < m; i++) { var t = i / SR; p += PI2 * f * (1 + (stig || 0) * Math.min(3, t / tau)) / SR; ut[(i0 + i) % n] += Math.sin(p) * Math.exp(-t / tau) * v * (i < a ? i / a : 1); } }
function knapp(ut, t0, r, tau, v) { var n = ut.length, i0 = Math.floor(t0 * SR) % n, m = Math.floor(tau * 6 * SR); for (var i = 0; i < m; i++) ut[(i0 + i) % n] += (r() * 2 - 1) * Math.exp(-i / SR / tau) * v; }
// En låda färdiga korn som strös ut: tusen bubblor kostar inte mer än tusen additioner
function lada(r, antal, f) { var u = []; for (var i = 0; i < antal; i++) { var k = f(i / antal, r), d = tom(k[1] * 6); korn(d, 0, k[0], k[1], 1, k[2] || 0, k[3] || 0); u.push(d); } return u; }
function stro(ut, x, t0, v) { var n = ut.length, i0 = Math.floor(t0 * SR) % n, m = x.length; for (var i = 0; i < m; i++) ut[(i0 + i) % n] += x[i] * v; }
function mjuk(x, k) { for (var i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k); return x; }
function topp(x, v) { var m = 0, i; for (i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); m = v / (m || 1); for (i = 0; i < x.length; i++) x[i] *= m; return x; }

// ═════════ Vävarna (går runt utan skarv, medelstyrka ungefär som det gamla bruset) ═════════
VAGOR.regn = function () {
  var r = rng(11), S = 8, u = tom(S), i, d = dyning(r, [1, 2, 5]), a = tom(S), b = tom(S), c = tom(S), dr = []; for (i = 0; i < 160; i++) { var x = tom(0.0039); knapp(x, 0, r, 0.00043 * (0.6 + r() * 0.9), 1); dr.push(x); }
  for (i = 0; i < S * 1770; i++) stro(a, dr[Math.floor(r() * 160)], r() * S, 0.12 + Math.pow(r(), 7.3) * 2);      // tak, löv och mark
  for (i = 0; i < S * 23; i++) knapp(b, r() * S, r, 0.002 + r() * 0.003, 0.2 + Math.pow(r(), 3) * 1.2);                     // tyngre droppar
  for (i = 0; i < S * 5; i++) korn(c, r() * S, 700 + r() * 1500, 0.004 + r() * 0.006, 0.3 + r() * 0.7, 0.2);                // dropp i en pöl
  lagg(u, jamn(filt(filt(a, 'hp', 383, 0.6, true), 'lp', 5600, 0.6, true)), 1); lagg(u, jamn(filt(b, 'bp', 2285, 0.7, true)), 0.48); lagg(u, jamn(c), 0.18);
  lagg(u, jamn(filt(filt(vitt(u.length, r), 'bp', 1274, 0.35, true), 'lp', 3700, 0.6, true)), 1.1);
  for (i = 0; i < u.length; i++) u[i] *= 0.88 + 0.24 * d(i / u.length); return jamn(u);
};
VAGOR.regnbas = function () { var r = rng(12), u = jamn(filt(filt(vitt(SR * 7, r), 'lp', 380, 0.6, true), 'lp', 700, 0.6, true)), d = dyning(r, [1, 3, 4]); for (var i = 0; i < u.length; i++) u[i] *= 0.7 + 0.5 * d(i / u.length); return u; };
VAGOR.back = function () {
  var r = rng(21), S = 9, u = tom(S), i, d = dyning(r, [2, 5, 9]), a = tom(S), b = tom(S), l1 = lada(r, 90, function (q) { return [528 * Math.pow(2, q * 1.87), 0.009 * (0.5 + r() * 1.2), 0.3 * r(), r() * 6]; }), l2 = lada(r, 24, function () { return [318 * (1 + r() * 1.4), 0.02 * (0.6 + r()), 0.1 + r() * 0.4]; });
  for (i = 0; i < S * 385; i++) stro(a, l1[Math.floor(r() * 90)], r() * S, 0.12 + Math.pow(r(), 4) * 1.6);
  for (i = 0; i < S * 36; i++) stro(b, l2[Math.floor(r() * 24)], r() * S, 0.3 + r() * 0.7);
  lagg(u, jamn(filt(a, 'lp', 3600, 0.6, true)), 1); lagg(u, jamn(b), 0.1); lagg(u, jamn(filt(filt(vitt(u.length, r), 'lp', 2300, 0.5, true), 'hp', 180, 0.6, true)), 1.25);
  for (i = 0; i < u.length; i++) u[i] *= 1 - 0.22 * d(i / u.length); return jamn(u);
};
VAGOR.flod = function () {
  var r = rng(31), S = 11, n = S * SR, u = tom(S), i, k, b = tom(S), e = tom(S), t, l1 = lada(r, 40, function () { return [658 * (1 + r() * 1.5), 0.0119 * (0.5 + r()), 0.1 + r() * 0.3]; });
  for (t = 0; t < S - 0.6; t += 1.21 * (0.6 + r() * 0.8)) {      // små vågor som slår mot bordläggningen
    var v = 0.35 + r() * 0.65, l = 1.65 * (0.6 + r() * 0.7), i0 = Math.floor(t * SR), m = Math.floor(l * SR); for (i = 0; i < m; i++) e[(i0 + i) % n] += v * Math.pow(Math.sin(Math.PI * Math.pow(i / m, 0.55)), 2.1);
    for (k = 0; k < 5 + r() * 8; k++) stro(b, l1[Math.floor(r() * 40)], t + l * (0.2 + r() * 0.8), v * (0.2 + r() * 0.7));
  }
  var x = vitt(n, r), a = jamn(filt(filt(x, 'bp', 415, 0.36, true), 'lp', 3400, 0.6, true)), g = jamn(filt(filt(x, 'lp', 350, 0.6, true), 'lp', 600, 0.6, true)); jamn(b);
  for (i = 0; i < n; i++) u[i] = a[i] * (0.42 + 0.85 * e[i]) + g[i] * 0.27 * (0.4 + 0.5 * e[i]) + b[i] * 0.34; return jamn(u);
};
VAGOR.vind = function () {
  var r = rng(41), S = 13, n = Math.round(S * SR), x = vitt(n, r), u = new Float32Array(n), a = dyning(r, [1, 2, 3, 5]), l = 0, bp = 0, varv, i;
  for (varv = 0; varv < 2; varv++) for (i = varv ? 0 : n - 9000; i < n; i++) { var w = a(i / n), k = 2 * Math.sin(Math.PI * 170 * Math.pow(2, w * 1.1) / SR), h; l += k * bp; h = x[i] - l - 1.1 * bp; bp += k * h; if (varv) u[i] = l * (0.45 + 0.75 * w); }
  return jamn(u);
};
VAGOR.hav = function () {      // bränningar: sjön reser sig, bryter och drar sig tillbaka
  var r = rng(51), S = 14, n = Math.round(S * SR), x = vitt(n, r), a = jamn(filt(filt(x, 'bp', 250, 0.9, true), 'lp', 5000, 0.6, true)), b = jamn(filt(filt(x, 'lp', 350, 0.6, true), 'lp', 600, 0.6, true)), c = jamn(filt(filt(vitt(n, r), 'bp', 2100, 0.6, true), 'lp', 3800, 0.6, true)), u = new Float32Array(n), v = [[0, 3.2, 1], [2.7, 2.9, 0.7], [5.3, 3.6, 0.95], [8.4, 2.8, 0.65], [10.9, 3.5, 0.9]], i, k;
  for (i = 0; i < n; i++) { var t = i / SR, g = 0.19, h = 0; for (k = 0; k < 5; k++) { var q = ((t - v[k][0] + S) % S) / v[k][1]; if (q < 1) { var e = q < 0.27 ? Math.pow(q / 0.27, 2.1) : Math.pow(1 - (q - 0.27) / 0.73, 1.5); g += e * 0.6 * v[k][2]; h += e * e * 0.7 * v[k][2]; } } u[i] = a[i] * g + b[i] * 0.55 * g + c[i] * h * 0.3; }
  return jamn(u);
};
VAGOR.eld = function () {      // glöd som andas, och ved som knäpper
  var r = rng(61), S = 9, n = S * SR, u = tom(S), i, k, d = dyning(r, [5, 11, 17, 29]), b = jamn(filt(filt(vitt(n, r), 'lp', 2200, 0.5, true), 'hp', 80, 0.6, true)), c = tom(S);
  for (i = 0; i < S * 12.7; i++) { var t = r() * S, m = 1 + Math.floor(r() * r() * 11), v = 0.15 + Math.pow(r(), 1.2); for (k = 0; k < m; k++) knapp(c, t + k * (0.008 + r() * 0.06), r, 0.0019 * (0.5 + r()), v * (0.4 + r() * 0.6)); }
  for (i = 0; i < n; i++) u[i] = b[i] * 0.2 * (1 - 0.3 * d(i / n)); lagg(u, topp(filt(filt(c, 'hp', 900, 0.6, true), 'lp', 7000, 0.6, true), 1), 5.6); return jamn(u);
};
function syrsa(u, r, f, per, pulser, av, v, S) { var n = Math.round(S / per), m = Math.floor(0.0095 * SR); for (var k = 0; k < n; k++) { if (r() < 0.08) continue; var t = k * S / n + r() * 0.03; for (var p = 0; p < pulser; p++) { var i0 = Math.floor((t + p * av) * SR); for (var i = 0; i < m; i++) u[(i0 + i) % u.length] += (Math.sin(PI2 * f * i / SR) + (r() * 2 - 1) * 0.07) * Math.pow(Math.sin(Math.PI * i / m), 1.4) * v * (0.6 + 0.4 * p / pulser); } } }
VAGOR.syrsor = function () { var r = rng(71), S = 11, u = tom(S); [[3830, 0.49, 6, 0.033, 1], [4210, 0.61, 6, 0.031, 0.5], [3420, 0.55, 5, 0.035, 0.4], [4390, 0.44, 6, 0.029, 0.28], [3650, 0.7, 7, 0.034, 0.24], [3260, 0.52, 5, 0.036, 0.2]].forEach(function (q) { syrsa(u, r, q[0], q[1], q[2], q[3], q[4], S); }); jamn(u); lagg(u, jamn(filt(vitt(u.length, r), 'lp', 400, 0.6, true)), 0.15); return u; };
VAGOR.natt = function () { var r = rng(81), S = 12, n = S * SR, u = jamn(filt(filt(vitt(n, r), 'lp', 230, 0.6, true), 'lp', 420, 0.6, true)), d = dyning(r, [1, 2, 3]), s = tom(S), i; [[3710, 0.75, 5, 0.034, 1], [3480, 1, 6, 0.036, 0.6], [3950, 1.5, 5, 0.032, 0.5]].forEach(function (q) { syrsa(s, r, q[0], q[1], q[2], q[3], q[4], S); }); jamn(s); for (i = 0; i < n; i++) u[i] = u[i] * (0.6 + 0.6 * d(i / n)) + s[i] * 0.32; return u; };
VAGOR.rum = function () { var r = rng(91), u = jamn(filt(filt(vitt(SR * 6, r), 'lp', 170, 0.6, true), 'lp', 300, 0.6, true)); return u; };
VAGOR.bin = function () {      // ett bisamhälle: vingar som svajar var för sig
  var r = rng(95), S = 7, n = S * SR, u = tom(S), k, i; for (k = 0; k < 9; k++) { var hz = Math.round(237 * (1 + (r() - 0.5) * 0.15) * S), ff = Math.round(11 * (0.6 + r()) * S), v = 0.4 + r() * 0.6, fa = r() * 6, p = r(), d = dyning(r, [1, 2, 3 + k % 4]), v2 = 0, s1 = 0; for (i = 0; i < n; i += 16) { v2 = 1 + 0.05 * Math.sin(PI2 * ff * i / n + fa) + 0.12 * (d(i / n) - 0.5); for (var j = 0; j < 16 && i + j < n; j++) { p += hz * v2 / n; p -= p | 0; s1 = p * Math.sqrt(p); u[i + j] += (s1 - 0.4 + (r() - 0.5) * 0.037 * p) * v; } } }
  for (i = 0; i < 600; i++) { var w = i / 600; u[n - 600 + i] = u[n - 600 + i] * (1 - w) + u[i] * w * 0; } for (i = 0; i < 600; i++) u[i] *= i / 600;
  return jamn(filt(filt(u, 'lp', 3000, 0.7, true), 'hp', 113, 0.7, true));
};
VAGOR.kedja = function () {    // järnlänkar som skrapar mot ett skrov
  var r = rng(97), S = 6, u = tom(S), c = tom(S), i, g, k; for (i = 0; i < S * 1.6; i++) { var t = r() * S; for (g = 0; g < 3; g++) { var tt = t + g * (0.02 + r() * 0.07), v = 0.3 + r() * r(), f = 1500 * (0.6 + r() * 0.9); [1, 1.537, 2.53, 4].forEach(function (q, j) { korn(c, tt, f * q, 0.06 / (1 + j * 0.5), v / (1 + j * 0.5), 0, r() * 6); }); knapp(c, tt, r, 0.0009, v); } }
  lagg(u, jamn(filt(c, 'lp', 4200, 0.6, true)), 0.7); var b = jamn(filt(vitt(u.length, r), 'bp', 110, 1.4, true)), d = dyning(r, [3, 7, 11]); for (k = 0; k < u.length; k++) u[k] += b[k] * (0.3 + 0.8 * d(k / u.length)); return u;
};

// ═════════ Kritan: drag för drag ═════════
// En vändning = ett litet tock när kritan sätts an, sedan tre, fyra skrap fram och tillbaka utan att lyfta, i handens takt
function kritskrap(u, r, t0, tid, tock, v) {
  var n = Math.round((tid + 0.1) * SR), m = Math.round(tid * SR), x = vitt(n, r), sk = jamn(filt(filt(x, 'bp', 1963, 0.41), 'lp', 6200, 0.6)), sl = new Float32Array(n), i, c = 0, g = 0, mal = 0.5, j = 0, i0 = Math.floor(t0 * SR);
  for (i = 0; i < m; i++) if (--c <= 0) { c = Math.floor(SR / (373 * (0.5 + r()))); sl[i] = (r() < 0.5 ? -1 : 1) * (0.4 + r() * 0.6); }      // kornen släpper mot skiffern
  var kr = jamn(filt(sl, 'bp', 1145, 6.8)), k2 = jamn(filt(sl, 'bp', 2175, 6.8));                                                            // tavlan svarar
  for (i = 0; i < m && i0 + i < u.length; i++) { if (--j <= 0) { j = 200 + r() * 1000; mal = 0.4 + r() * 0.6; } g += (mal - g) * 0.004; var q = i / m, e = 0.12 * Math.min(1, Math.min(q, 1 - q) * 8) + 0.88 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + q * 0.95)), 2.2); u[i0 + i] += (sk[i] * 0.55 + (kr[i] + k2[i] * 0.5) * 0.64) * e * g * v; }
  if (tock) { korn(u, t0, 314 * (0.9 + r() * 0.2), 0.011, 1.9 * tock * v, -0.05); korn(u, t0, 848, 0.006, 1.3 * tock * v, 0); korn(u, t0, 2000 + r() * 500, 0.0022, 0.8 * tock * v, 0); }
}
// [antal drag, dragets längd, tock]
var KRITA = [[4, 0.14, 1.7], [3, 0.16, 1.4], [5, 0.12, 1.6], [2, 0.24, 1.2], [4, 0.17, 1.5], [1, 0.34, 1.3], [3, 0.12, 1.7], [6, 0.13, 1.4], [2, 0.18, 1.6]];
L.KRITOR = KRITA.length;
KRITA.forEach(function (d, k) { VAGOR['krita' + k] = function () { var r = rng(200 + k * 7), u = tom(d[0] * d[1] * 1.25 + 0.12), t = 0, i; for (i = 0; i < d[0]; i++) { var tid = d[1] * (0.75 + r() * 0.5); kritskrap(u, r, t, tid, i ? 0 : d[2], 0.75 + r() * 0.25); t += tid * 0.97; } var n = Math.min(u.length, Math.round((t + 0.1) * SR)); return topp(u.slice(0, n), 0.9); }; });
for (var sd = 0; sd < 4; sd++) (function (k) {      // våt svamp: ett långt mjukt svep
  VAGOR['svamp' + k] = function () { var r = rng(300 + k), n = Math.round((0.42 + k * 0.07) * SR), u = new Float32Array(n), a = jamn(filt(filt(vitt(n, r), 'lp', 520 + k * 60, 0.7), 'hp', 160, 0.7)), b = jamn(filt(vitt(n, r), 'bp', 1150, 1.1)); for (var i = 0; i < n; i++) { var e = Math.pow(Math.sin(Math.PI * i / n), 1.4); u[i] = (a[i] + b[i] * 0.32 * e) * e; } return topp(u, 0.9); };
})(sd);

// ═════════ Enskilda smällar ═════════
function svans(ut, r, t0, dur, f, v) { var n = Math.min(ut.length - Math.floor(t0 * SR), Math.floor(dur * SR)), i0 = Math.floor(t0 * SR), a = 0, b = 0; for (var i = 0; i < n; i++) { var u = i / n, k = 1 - Math.exp(-PI2 * f * (1 - 0.82 * u) / SR); a += k * ((r() * 2 - 1) - a); b += k * (a - b); ut[i0 + i] += b * v * Math.min(1, i / 500) * Math.pow(1 - u, 2.4) * 6; } }
function small(ut, r, t0, v, p) {      // ett gevärsskott: knall, kropp, inget väs. p = [knall, knallens tid, ljushet, kropp, kroppens tid, grundton, duns]
  var i0 = Math.floor(t0 * SR), n = Math.min(ut.length - i0, Math.floor(0.3 * SR)), kk = 1 - Math.exp(-PI2 * p[2] / SR), x = 0, y = 0, q = 0, f0 = p[5] * (0.8 + r() * 0.4);
  for (var i = 0; i < n; i++) { var t = i / SR, w = r() * 2 - 1, k = kk * (0.15 + 0.85 * Math.exp(-t / 0.025)); x += k * (w - x); y += k * (x - y); q += PI2 * (60 + f0 * Math.exp(-t / 0.02)) / SR; ut[i0 + i] += (y * 2.2 * p[3] * Math.exp(-t / p[4]) + Math.sin(q) * p[6] * 0.7 * Math.exp(-t / (p[4] * 1.5)) + w * p[0] * Math.exp(-t / p[1])) * v * Math.min(1, i / 4); }
}
VAGOR.skott = function () { var r = rng(401), u = tom(1.1); small(u, r, 0, 1, [0.54, 0.0015, 4870, 1.78, 0.066, 94, 0.81]); svans(u, r, 0.01, 1, 540, 1.92); return topp(mjuk(u, 3), 0.95); };
[0, 1, 2].forEach(function (k) { VAGOR['salva' + k] = function () { var r = rng(410 + k * 3), u = tom(2.3), i; for (i = 0; i < 29; i++) small(u, r, 0.01 + Math.pow(r(), 2.2) * 0.9, 0.3 + r() * 0.5, [0.3, 0.001, 5000, 1.98, 0.056, 129, 0]); svans(u, r, 0.05, 2.1, 403, 1.49); return topp(mjuk(u, 1.97), 0.95); }; });
VAGOR.kanon = function () { var r = rng(421), u = tom(2.3), p = 0, i, n = u.length; for (i = 0; i < n; i++) { var t = i / SR; p += PI2 * (36 + 107 * Math.exp(-t / 0.045)) / SR; u[i] = Math.sin(p) * 0.85 * Math.exp(-t / 0.17) * Math.min(1, i / 20); } small(u, r, 0, 1, [0.87, 0.0019, 4356, 0.66, 0.06, 107, 0.68]); svans(u, r, 0.004, 0.7, 2323, 0.51); svans(u, r, 0.05, 2.2, 471, 2); return topp(mjuk(u, 4), 0.95); };
VAGOR.fjarran = function () { var r = rng(431), u = tom(3), p = 0, i; for (i = 0; i < u.length; i++) { var t = i / SR; p += PI2 * (36 + 60 * Math.exp(-t / 0.1)) / SR; u[i] = Math.sin(p) * Math.exp(-t / 0.4) * Math.min(1, i / 400); } svans(u, r, 0.01, 1.2, 420, 1.5); svans(u, r, 0.35, 2.6, 260, 1.7); return topp(mjuk(u, 1.6), 0.9); };
VAGOR.kreve = function () { var r = rng(441), u = tom(1.9), i, p = 0; for (i = 0; i < u.length; i++) { var t = i / SR; p += PI2 * (42 + 190 * Math.exp(-t / 0.03)) / SR; u[i] = Math.sin(p) * 1.2 * Math.exp(-t / 0.16) * Math.min(1, i / 12); } small(u, r, 0, 1.2, [0.7, 0.0016, 4200, 1.2, 0.05, 120, 0.7]); svans(u, r, 0.004, 0.6, 1900, 1.2); svans(u, r, 0.05, 1.7, 520, 0.9); for (i = 0; i < 16; i++) korn(u, 0.18 + Math.pow(r(), 1.4) * 0.8, 260 + r() * 700, 0.006 + r() * 0.01, 0.1 + r() * 0.16, 0); return topp(mjuk(u, 1.7), 0.95); };
[0, 1].forEach(function (k) { VAGOR['klang' + k] = function () { var r = rng(451 + k), u = tom(0.9), f = 1180 + k * 210; [[1, 0.2, 1], [1.506, 0.16, 0.7], [2.21, 0.11, 0.5], [2.97, 0.07, 0.32], [4.12, 0.035, 0.2]].forEach(function (q) { korn(u, 0, f * q[0], q[1], q[2], -0.004, r() * 6); korn(u, 0.03 + k * 0.02, f * q[0] * 1.11, q[1] * 0.5, q[2] * 0.35, 0, r() * 6); }); knapp(u, 0, r, 0.0016, 0.8); return topp(filt(u, 'lp', 5200, 0.6), 0.9); }; });
[0, 1].forEach(function (k) { VAGOR['plask' + k] = function () { var r = rng(461 + k), S = 1.5, u = tom(S), i, b = tom(S), n = u.length, a = jamn(filt(filt(vitt(n, r), 'bp', 1232 * (1 + k * 0.12), 0.2), 'lp', 6500, 0.6)); for (i = 0; i < n; i++) { var t = i / SR; u[i] = a[i] * Math.min(1, t / 0.003) * (Math.exp(-t / 0.067) + 0.5 * Math.exp(-t / 0.4) * Math.min(1, (n - i) / 9000)); } for (i = 0; i < 16; i++) korn(b, 0.03 + Math.pow(r(), 1.7) * 0.9, 655 * Math.pow(2, r() * 1.5), 0.0117 * (0.5 + r()), 0.2 + r() * 0.6, 0.15 + r() * 0.4); korn(b, 0.04, 190 + k * 30, 0.05, 0.84, 0.4); topp(u, 1); lagg(u, topp(b, 1), 0.7); return topp(u, 0.9); }; });
VAGOR.hov = function () { var r = rng(471), u = tom(0.16); korn(u, 0, 135, 0.02, 1.1, -0.1); korn(u, 0, 720, 0.011, 0.75, -0.05); korn(u, 0, 1130, 0.006, 0.3, -0.05); knapp(u, 0.003, r, 0.014, 0.2); return topp(filt(u, 'lp', 1700, 0.6), 0.9); };
VAGOR.trumma = function () { var r = rng(481), u = tom(0.4), i, s = filt(filt(vitt(u.length, r), 'hp', 900, 0.7), 'lp', 3400, 0.6); korn(u, 0, 185, 0.06, 1, -0.05); korn(u, 0, 322, 0.035, 0.5, -0.03); for (i = 0; i < u.length; i++) u[i] += s[i] * 0.55 * Math.exp(-i / SR / 0.045); return topp(u, 0.9); };

// ═════════ Uppspelningen ═════════
var utar = [], talar = false;
L.ctx = function () { var AC = rot.AudioContext || rot.webkitAudioContext; if (!AC) return null; try { return new AC({ latencyHint: 'balanced' }); } catch (e) { try { return new AC(); } catch (e2) { return null; } } };      // större buffert än standard: hackar inte på en svag telefon
L.ut = function (ac) {
  for (var i = 0; i < utar.length; i++) if (utar[i].ac === ac) return utar[i].inn;
  var inn = ac.createGain(), d = ac.createBiquadFilter(), k = ac.createDynamicsCompressor(), e = ac.createGain();
  d.type = 'highshelf'; d.frequency.value = 5200; d.gain.value = -5; k.threshold.value = -9; k.knee.value = 8; k.ratio.value = 12; k.attack.value = 0.003; k.release.value = 0.18; e.gain.value = 0.62;      // kompressorn höjer själv, e tar tillbaka det
  inn.gain.value = talar ? L.UNDER : 1; inn.connect(d); d.connect(k); k.connect(e); e.connect(ac.destination); utar.push({ ac: ac, inn: inn }); return inn;
};
L.UNDER = 0.55;      // så mycket av ljuden som är kvar medan en röst talar
L.rost = function (pa) { talar = !!pa; utar.forEach(function (u) { if (u.ac.state !== 'closed') u.inn.gain.setTargetAtTime(talar ? L.UNDER : 1, u.ac.currentTime, talar ? 0.08 : 0.35); }); };
var buffrar = {};
L.buf = function (ac, n) { var k = n + '|' + ac.sampleRate; if (buffrar[k]) return buffrar[k]; var v = L.vag(n), b = ac.createBuffer(1, v.length, SR); if (b.copyToChannel) b.copyToChannel(v, 0); else b.getChannelData(0).set(v); return buffrar[k] = b; };
// Räknar fram ljud i förväg, ett i taget med andrum emellan, så att den första salvan inte får bilden att hacka
L.varm = function (ac, lista) { var i = 0; (function nasta() { while (i < lista.length && buffrar[lista[i] + '|' + ac.sampleRate]) i++; if (i >= lista.length || ac.state === 'closed') return; try { L.buf(ac, lista[i++]); } catch (e) {} setTimeout(nasta, 45); })(); };
L.SMALLAR = ['kanon', 'salva0', 'salva1', 'salva2', 'hov', 'klang0', 'klang1', 'trumma', 'kreve', 'plask0', 'plask1', 'fjarran'];
L.vav = function (ac, n, dit, tak) { var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = L.buf(ac, n); s.loop = true; f.type = 'lowpass'; f.frequency.value = tak || 9000; f.Q.value = 0.5; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(dit); s.start(0, Math.random() * s.buffer.duration); return { s: s, f: f, g: g }; };
// opt: { t0, takt (1 = som den är), pan, dit, tak }
L.slag = function (ac, n, vol, opt) {
  opt = opt || {}; var s = ac.createBufferSource(), g = ac.createGain(), x = s, t = ac.currentTime + (opt.t0 || 0); s.buffer = L.buf(ac, n); s.playbackRate.value = opt.takt || 0.94 + Math.random() * 0.12; g.gain.value = vol;
  if (opt.tak) { var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opt.tak; s.connect(f); x = f; } x.connect(g); x = g;
  if (opt.pan && ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, opt.pan)); g.connect(p); x = p; } x.connect(opt.dit || L.ut(ac)); s.start(t); return s;
};
L.en = function (n) { var k = 0; while (VAGOR[n + k]) k++; return k ? n + Math.floor(Math.random() * k) : n; };      // en av flera likadana: salva0, salva1 …
// Den ritande handen: ett varv skrap i taget så länge något ritas, med paus emellan. Anropas varje bildruta.
L.hand = function (ac, dit) {
  L.varm(ac, KRITA.map(function (x, k) { return 'krita' + k; }).concat(['svamp0', 'svamp1', 'svamp2', 'svamp3']));
  var nasta = 0, sist = -1, varv = 0, nu = null, h = { vol: 0.2, svampvol: 0.2 };
  h.lage = function (ritar, svamp) {
    var t = ac.currentTime; if (!ritar && !svamp) { if (nu && t < nu.slut - 0.05) { nu.g.gain.setTargetAtTime(0, t, 0.03); nu = null; } nasta = Math.min(nasta, t + 0.12); return; }
    if (t < nasta) return; var k; do { k = Math.floor(Math.random() * (svamp ? 4 : L.KRITOR)); } while (k === sist); sist = k;
    var s = ac.createBufferSource(), g = ac.createGain(), takt = 0.93 + Math.random() * 0.14; s.buffer = L.buf(ac, (svamp ? 'svamp' : 'krita') + k); s.playbackRate.value = takt; g.gain.value = (svamp ? h.svampvol : h.vol) * (0.55 + 0.45 * Math.random()); s.connect(g); g.connect(dit); s.start(t);
    var d = s.buffer.duration / takt; nu = { g: g, slut: t + d }; nasta = t + (svamp ? d * 0.8 : d + 0.03 + Math.random() * 0.16 + (++varv % 4 ? 0 : 0.35));
  };
  return h;
};

L.namn = function () { return Object.keys(VAGOR); };
L.finns = function (n) { return !!VAGOR[n]; };
L.vag = function (n) { return klara[n] || (klara[n] = VAGOR[n]()); };
if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
