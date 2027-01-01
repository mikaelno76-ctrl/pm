/* Fälttåget – kritscenerna: prologen (stationen, klassen, bygget, svampen, floderna) och
   stationen efter varje slut. Texterna ligger i ft_tal_data.js (scenen Introt och Slutet:
   stationen), så att de följer med i röstmanuset. Motorn finns i ft_krita.js.

   Tavlan har tre paneler: 0 stationen, 1 klassen (ritad ovanpå en riktig flodkarta),
   2 bygget. Floderna ligger i ett eget lager som svampen inte tar. */
(function () {
'use strict';
var FT = window.FT, Kr = FT.Krita, F = Kr.F;
function G(fro, f, opt) { var P = Kr.penna(fro, opt); f(P); return P; }
function mj(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

// ═════════ Panel 0: stationen i Asunción ═════════
function valv(P, cx, bas, r, hojd) {          // ett valv: två ben och en båge
  var q = [cx - r, bas], i; q.push(cx - r, bas - hojd);
  for (i = 1; i < 10; i++) { var a = Math.PI + Math.PI * i / 10; q.push(cx + r * Math.cos(a), bas - hojd + r * Math.sin(a)); }
  q.push(cx + r, bas - hojd, cx + r, bas); P.poly(q);
}
function flygel(P) {
  var i, cx;
  P.bredd(5.5).tryck(0.8).linje(300, 366, 622, 366).linje(296, 350, 622, 352);
  P.bredd(3).tryck(0.55).linje(300, 326, 620, 326); for (i = 0; i < 20; i++) P.linje(306 + i * 16.2, 328, 306 + i * 16.2, 349);
  P.bredd(4.6).tryck(0.76); for (i = 0; i < 4; i++) { cx = 341 + i * 80; valv(P, cx, 640, 31, 138); }
  P.bredd(3.4).tryck(0.6); for (i = 0; i < 4; i++) { cx = 341 + i * 80; valv(P, cx, 440, 13, 36); P.linje(cx, 392, cx, 440); P.linje(cx - 17, 443, cx + 17, 443); }
  P.linje(300, 458, 620, 458);
}
function torn(P) {
  P.bredd(5.5).tryck(0.82).linje(200, 640, 200, 268).linje(300, 640, 300, 268).linje(186, 268, 314, 268).linje(192, 252, 308, 252);
  P.bredd(4.6); P.poly([202, 252, 212, 214, 250, 158, 288, 214, 298, 252]); P.linje(250, 158, 250, 120); P.ring(250, 114, 5);
  P.bredd(3.6).tryck(0.68); valv(P, 250, 372, 20, 50); P.linje(250, 304, 250, 372); valv(P, 250, 512, 18, 52); P.linje(250, 444, 250, 512); valv(P, 250, 640, 24, 66);
  P.linje(200, 398, 300, 398).linje(200, 536, 300, 536);
  P.skugga([284, 272, 298, 272, 298, 636, 284, 636], -0.8, 11, 0.36, 3);
}
function mitt(P) {
  P.bredd(6).tryck(0.84).linje(622, 640, 622, 232).linje(978, 640, 978, 232).linje(604, 232, 996, 232).linje(612, 216, 988, 216);
  P.poly([632, 216, 800, 122, 968, 216]); P.bredd(4).poly([668, 208, 800, 136, 932, 208, 668, 208]);
  P.bredd(4).ring(800, 180, 21); P.bredd(3).linje(800, 180, 800, 166).linje(800, 180, 810, 185);
  P.bredd(4).linje(800, 122, 800, 62);
  P.bredd(5.5).tryck(0.84); valv(P, 800, 640, 112, 190); P.bredd(3.6).tryck(0.6); valv(P, 800, 640, 98, 190);
  P.bredd(3.6).tryck(0.66);[680, 760, 840, 920].forEach(function (x) { valv(P, x, 306, 14, 36); P.linje(x, 258, x, 306); });
  P.linje(622, 322, 690, 322).linje(910, 322, 978, 322);
}
function perrong(P) {
  P.bredd(6).tryck(0.8).linje(96, 641, 688, 641).linje(912, 641, 1504, 641); P.bredd(4).tryck(0.62).linje(100, 664, 676, 664).linje(924, 664, 1500, 664);
  P.skugga([100, 644, 676, 644, 676, 662, 100, 662], -1.0, 13, 0.4, 3); P.skugga([924, 644, 1500, 644, 1500, 662, 924, 662], -1.0, 13, 0.4, 3);
}
function vagnarInne(P, spegel) {
  P.vid(spegel ? 1600 : 0, 0, 1, spegel); P.bredd(3.4).tryck(0.56);
  for (var i = 0; i < 4; i++) { var cx = 341 + i * 80; P.poly([cx - 15, 536, cx + 15, 536, cx + 15, 566, cx - 15, 566], true); P.linje(cx - 29, 582, cx + 29, 582).linje(cx - 29, 524, cx + 29, 524).linje(cx - 29, 604, cx + 29, 604); if (i % 2) P.ring(cx - 6, 620, 13); else P.ring(cx + 8, 620, 13); }
  P.vid(0, 0, 1);
}
function lokFram(P) {
  P.bredd(5).tryck(0.82).ring(800, 520, 52).bredd(3.6).ring(800, 520, 42).ring(800, 520, 6);
  P.bredd(4.6).poly([784, 470, 787, 424, 774, 404, 826, 404, 813, 424, 816, 470]); P.linje(770, 403, 830, 403);
  P.bredd(4).poly([736, 582, 736, 438, 772, 432]).poly([864, 582, 864, 438, 828, 432]);
  P.bredd(5).poly([728, 582, 872, 582, 872, 604, 728, 604], true); P.bredd(4).ring(752, 593, 9).ring(848, 593, 9);
  P.bredd(3.6).poly([742, 606, 762, 638, 838, 638, 858, 606]);[772, 786, 800, 814, 828].forEach(function (x) { P.linje(x + (x - 800) * 0.35, 606, x, 638); });
  P.farg('gul').bredd(4).ring(800, 486, 11).bredd(3).prick(800, 486, 8); P.farg('vit');
}
// spåren ut ur valvet mot den som tittar
function halv(y) { return 29 + (y - 640) * 0.46; }
function spar(P, y0, y1, opt) {
  opt = opt || {}; var y, d, mx = function (yy) { return 800 + (opt.bojt ? opt.bojt(yy) : 0); };
  for (var sida = -1; sida <= 1; sida += 2) { var q = [], q2 = []; var slut = y1 + (opt.trasig ? (sida < 0 ? -22 : 6) : 0); for (y = y0; y <= slut; y += 12) { q.push(mx(y) + sida * halv(y), y); q2.push(mx(y) + sida * (halv(y) + 3 + (y - 640) * 0.035), y); } P.bredd(4.6 + (y1 - 640) * 0.004).tryck(0.88).poly(q); P.bredd(3.4).tryck(0.62).poly(q2); }
  P.bredd(5).tryck(0.6); for (y = Math.max(y0 + 6, 650), d = 13; y < y1 - (opt.trasig ? 24 : 0); y += d, d *= 1.13) { var h = halv(y) * 1.38; P.poly([mx(y) - h, y, mx(y) + h, y + 1.5, mx(y) + h * 1.02, y + d * 0.36, mx(y) - h * 1.02, y + d * 0.34], true); }
}
function trasigt(P) {
  P.farg('vit').bredd(4.4).tryck(0.8).kurva([711, 762, 704, 776, 690, 782]).kurva([893, 796, 899, 806, 912, 808]);
  P.bredd(4).tryck(0.6).vid(660, 842, 1).poly([0, 0, 118, 26, 113, 44, -5, 17], true).vid(905, 872, 1).poly([0, 18, 96, -20, 103, -4, 8, 34], true).vid(0, 0, 1);
  P.prick(772, 842, 3).prick(830, 868, 3).prick(812, 826, 3);
  // avtrycken efter det som har legat där
  P.tryck(0.26).bredd(4); for (var y = 806; y < 985; y += 30) { var h = halv(y); P.linje(800 - h, y, 800 - halv(y + 14), y + 14).linje(800 + h, y, 800 + halv(y + 14), y + 14); }
}
function gras(P, lista) { P.farg('gron').bredd(3).tryck(0.62); lista.forEach(function (g) { for (var i = 0; i < 6; i++) { var a = (i - 2.5) * 0.28, h = g[2] * (0.7 + P.rnd() * 0.5); P.kurva([g[0] + i * 3, g[1], g[0] + i * 3 + h * a * 0.5, g[1] - h * 0.6, g[0] + i * 3 + h * a * 1.2, g[1] - h]); } }); P.farg('vit'); }
function palm(P, x, y, s, luta) {
  P.vid(x, y, s).farg('vit').bredd(4.4).tryck(0.7); var t = luta || 20;
  P.kurva([-9, 0, -5, -120, t - 8, -250]).kurva([10, 0, 10, -120, t + 6, -250]);
  P.bredd(3).tryck(0.5); for (var i = 1; i < 11; i++) { var k = i / 11, o = t * k * k; P.kurva([-8 + o, -250 * k, o, -250 * k + 5, 8 + o, -250 * k]); }
  P.farg('gron').bredd(4).tryck(0.7);[[-2.9, 100], [-2.35, 108], [-1.85, 96], [-1.3, 96], [-0.8, 106], [-0.28, 100], [0.25, 80], [2.95, 78]].forEach(function (b) {
    var c = Math.cos(b[0]), s2 = Math.sin(b[0]), L = b[1], q = [], j; for (j = 0; j <= 5; j++) { var u = j / 5; q.push(t + c * L * u, -252 + s2 * L * u + 62 * u * u); } P.kurva(q);
    for (j = 1; j < 9; j++) { var v = j / 9, bx = t + c * L * v, by = -252 + s2 * L * v + 62 * v * v; P.bredd(2.6).linje(bx, by, bx + (c >= 0 ? 4 : -4), by + 22 - v * 7); } P.bredd(4);
  });
  P.vid(0, 0, 1).farg('vit');
}
function resvaska(P, x, y) { P.rensa([x - 5, y - 54, x + 63, y - 54, x + 63, y - 2, x - 5, y - 2]).farg('vit').bredd(4).tryck(0.8).poly([x, y - 36, x + 58, y - 36, x + 58, y, x, y], true); P.kurva([x + 20, y - 37, x + 21, y - 49, x + 37, y - 49, x + 38, y - 37]); P.bredd(3).linje(x + 13, y - 35, x + 13, y - 1).linje(x + 45, y - 35, x + 45, y - 1); }

function stationen(T, t0, D, utom) {          // själva huset, gemensamt för prologen och sluten
  utom = utom || {};
  T.rita(0, G(1, perrong), t0, D * 0.22);
  T.rita(0, G(2, mitt), t0 + D * 0.08, D * 0.42);
  T.rita(0, G(3, torn), t0 + D * 0.2, D * 0.36, 0, { tyst: true }); T.rita(0, G(4, function (P) { P.vid(1600, 0, 1, true); torn(P); }), t0 + D * 0.24, D * 0.36, 0, { tyst: true });
  T.rita(0, G(5, flygel), t0 + D * 0.28, D * 0.42); T.rita(0, G(6, function (P) { P.vid(1600, 0, 1, true); flygel(P); }), t0 + D * 0.32, D * 0.42, 0, { tyst: true });
  T.rita(0, G(7, function (P) { palm(P, 104, 640, 1.12, -22); }), t0 + D * 0.5, D * 0.3, 0, { tyst: true }); T.rita(0, G(8, function (P) { palm(P, 1506, 640, 1.2, 26); }), t0 + D * 0.54, D * 0.3, 0, { tyst: true });
  T.rita(0, G(9, function (P) { vagnarInne(P, false); }), t0 + D * 0.62, D * 0.26, 0, { tyst: true }); T.rita(0, G(10, function (P) { vagnarInne(P, true); }), t0 + D * 0.64, D * 0.26, 0, { tyst: true });
  T.rita(0, G(11, lokFram), t0 + D * 0.66, D * 0.3);
  if (!utom.vaska) T.rita(0, G(12, function (P) { resvaska(P, 1046, 640); }), t0 + D * 0.92, D * 0.08, 0, { tyst: true });
}

// ═════════ Rök, gnistor och glöd (levande krita) ═════════
var puffar = null;
function gorPuffar() { if (puffar) return puffar; puffar = [1, 2, 3, 4].map(function (f) { var d = document.createElement('canvas'); d.width = d.height = 128; var T = { x: d.getContext('2d') }; var P = G(f * 17, function (P) { P.bredd(5).tryck(0.6).kurva([20, 70, 24, 40, 50, 24, 78, 28, 104, 48, 104, 78, 82, 100, 50, 102, 26, 88, 32, 66, 52, 58, 70, 66, 64, 80]); }, { dalt: 1.6 }); Kr.stampaAllt(T.x, P.s, 1); return d; }); return puffar; }
function rok(T, panel, pos, opt) {
  opt = opt || {}; var ut = [], vila = 0, p = gorPuffar();
  return T.sprite({ panel: panel, x: 0, y: 0, b: 1, h: 1, n: 1, z: opt.z || 5, rita: function () {}, uppd: function (sp, t, dt) {
    var takt = typeof opt.takt === 'function' ? opt.takt() : opt.takt || 0.5; vila -= dt;
    if (takt > 0 && vila <= 0 && !T.lugn) { var q = pos(); if (q) ut.push({ x: q[0], y: q[1], a: 0, i: ut.length % 4 + (Math.random() * 3 | 0), v: (Math.random() - 0.5) * 6 }); vila = takt; }
    for (var i = ut.length - 1; i >= 0; i--) { var u = ut[i]; u.a += dt / (opt.liv || 3); u.y -= dt * (opt.upp || 34) * (1 - u.a * 0.5); u.x += dt * ((opt.vind == null ? 16 : opt.vind) + u.v); if (u.a >= 1) ut.splice(i, 1); }
  }, sagt: function (c) { ut.forEach(function (u) { var s = (opt.stor || 34) * (0.45 + u.a * 1.7); c.globalAlpha = 0.75 * (1 - u.a) * Math.min(1, u.a * 9); c.drawImage(p[u.i % 4], u.x - s / 2, u.y - s / 2, s, s); }); c.globalAlpha = 1; } });
}

// ═════════ Panel 1: klassen ovanpå flodkartan ═════════
function kart(lon, lat) { return [(lon + 72) * 53.3, (-19 - lat) * 58.8]; }
function linjeK(l) { var q = []; l.forEach(function (p) { var a = kart(p[0], p[1]); q.push(a[0], a[1]); }); return q; }
var ASU = kart(-57.65, -25.28);
var PARAGUAYFL = linjeK([[-57.75, -18.6], [-57.6, -20], [-57.95, -21.5], [-57.4, -23.3], [-57.3, -24.3], [-57.7, -25.2], [-57.6, -25.9], [-58.35, -26.9], [-58.6, -27.3]]);
var PARANA = linjeK([[-51, -19.6], [-51.9, -21.2], [-53, -22.5], [-54.2, -23.9], [-54.5, -25.2], [-54.65, -26.3], [-55.8, -27.35], [-57, -27.45], [-58.6, -27.3], [-59.1, -28.6], [-59.6, -30], [-60.6, -31.7], [-60.6, -32.9], [-59.4, -33.8], [-58.5, -34.15]]);
var URUGUAYFL = linjeK([[-50.6, -27.9], [-52, -27.3], [-53.6, -27.15], [-55, -27.9], [-56.2, -28.9], [-57.1, -29.8], [-57.8, -31], [-58.1, -32.4], [-58.35, -33.6], [-58.4, -34.1]]);
var PLATA = linjeK([[-58.5, -34.1], [-58.3, -34.7], [-57.3, -35.4], [-56.8, -36.2]]);
var KUST = linjeK([[-58.4, -34], [-57.6, -34.45], [-56.2, -34.9], [-54.9, -34.9], [-53.7, -34.3], [-52.3, -33], [-51.4, -31.8], [-50.3, -30.4], [-49.4, -29], [-48.6, -28], [-48.5, -26.4], [-47.6, -24.9], [-46, -23.95], [-44.4, -23.1], [-42.6, -22.9]]);
function floder(P) {
  P.farg('bla').bredd(6.5).tryck(0.86).kurva(PARAGUAYFL).kurva(PARANA).bredd(5).kurva(URUGUAYFL).bredd(5.5).kurva(PLATA);
  P.bredd(3).tryck(0.5); [PARAGUAYFL, PARANA].forEach(function (q) { P.kurva(q.map(function (v, i) { return i % 2 ? v + 2 : v + 9; })); });
}
function kusten(P) { P.farg('bla').bredd(5.5).tryck(0.8).kurva(KUST); }
function vagor(P, rutor) { P.farg('bla').bredd(3.4).tryck(0.55); rutor.forEach(function (v) { var x = v[0], y = v[1], n = v[2] || 3; for (var i = 0; i < n; i++) P.kurva([x + i * 26, y, x + i * 26 + 7, y - 8, x + i * 26 + 15, y - 7, x + i * 26 + 17, y - 1, x + i * 26 + 24, y + 1]); }); }
var HAV = [[1300, 560], [1390, 700, 4], [1210, 760, 4], [1490, 520, 2], [1100, 900, 4], [1330, 850, 4], [1460, 940, 3], [940, 968, 3], [1230, 960, 3], [1500, 800, 2]];
function fonster(P, x, y, s) {
  P.vid(x, y, s).farg('vit').bredd(5).tryck(0.8).poly([-52, -150, 52, -150, 52, 0, -52, 0], true).linje(-64, 5, 64, 5).bredd(3.6).tryck(0.64).linje(0, -148, 0, -2).linje(-50, -78, 50, -78).linje(-60, -158, 60, -158);
  P.bredd(3).tryck(0.5).kurva([-50, -148, -30, -110, -40, -60, -50, -8]).kurva([-50, -148, -40, -112, -47, -62, -51, -20]).kurva([50, -148, 30, -110, 40, -60, 50, -8]).kurva([50, -148, 40, -112, 47, -62, 51, -20]).vid(0, 0, 1);
}
var HAR = {
  kalufs: function (P) { P.bredd(4.4).tryck(0.76).kurva([-45, -126, -44, -158, -20, -174, 6, -170, 30, -168, 46, -146, 45, -124]); P.bredd(3.6).kurva([-42, -138, -26, -152, -14, -142, 0, -156, 14, -142, 28, -152, 42, -136]); P.skugga([-42, -140, -20, -170, 24, -168, 43, -140, 14, -146, -14, -146], -1.2, 8, 0.5, 3); },
  sida: function (P) { P.bredd(4.4).tryck(0.76).kurva([-46, -118, -46, -154, -14, -172, 24, -168, 46, -146, 46, -120]); P.bredd(3.6).kurva([-20, -168, 4, -150, 30, -146, 45, -136]).kurva([-20, -168, -30, -148, -45, -138]); P.skugga([-18, -168, 26, -166, 45, -140, 20, -148], -0.5, 7, 0.5, 3); },
  krull: function (P) { P.bredd(3.6).tryck(0.74); for (var i = 0; i < 13; i++) { var a = Math.PI + Math.PI * i / 12; P.ring(46 * Math.cos(a), -128 + 42 * Math.sin(a), 9, 8); } },
  rak: function (P) { P.bredd(4).tryck(0.76).kurva([-45, -120, -45, -156, -16, -172, 18, -172, 45, -156, 45, -120]); P.linje(-43, -140, 43, -140); P.skugga([-43, -141, -38, -160, 0, -171, 38, -160, 43, -141], 1.45, 6, 0.55, 3); },
  tofs: function (P) { P.bredd(4).tryck(0.76).kurva([-45, -124, -42, -154, -10, -170, 20, -168, 44, -150, 45, -124]).kurva([-6, -170, -14, -190, 2, -184]).kurva([4, -170, 6, -192, 16, -178]); P.skugga([-40, -142, -20, -166, 24, -166, 42, -142], -0.9, 9, 0.45, 3); }
};
function rundel(x, y, r) { var q = []; for (var i = 0; i < 16; i++) q.push(x + r * Math.cos(i * Math.PI / 8), y + r * Math.sin(i * Math.PI / 8)); return q; }
function barnMask(b) { return [rundel(170, 80, 50), [170 - 70 * b, 202, 170 - 60 * b, 160, 156, 134, 184, 134, 170 + 60 * b, 160, 170 + 70 * b, 202], [52, 203, 288, 203, 306, 233, 298, 234, 298, 282, 42, 282, 42, 234, 34, 233]]; }
var MASK = {
  tag: [[19, 60, 36, 60, 30, 20, 62, 20, 56, 47, 92, 46, 118, 30, 170, 30, 164, 58, 180, 58, 180, 36, 416, 36, 416, 110, 12, 118]],
  angare: [[8, 88, 64, 84, 64, 58, 110, 58, 110, 10, 138, 10, 138, 58, 206, 58, 206, 84, 262, 84, 240, 116, 190, 124, 60, 124, 22, 116]],
  far: [[110, 57, 114, 20, 166, 20, 170, 57], [82, 306, 84, 134, 124, 98, 156, 98, 198, 140, 208, 306], [116, 58, 164, 58, 160, 98, 122, 98]],
  pojke: [[42, 14, 98, 14, 98, 60, 88, 78, 106, 92, 104, 158, 90, 214, 50, 214, 36, 158, 34, 92, 52, 78, 42, 60]],
  folk: [[36, 30, 54, 30, 60, 116, 30, 116]]
};
// Ett barn bakom en skolbänk. Origo mitt på bänkens framkant.
function barn(P, o) {
  var b = o.bred || 1;
  P.vid(170, 200, 1).farg('vit').bredd(4.8).tryck(0.82).ring(0, -118, 44, 47); (HAR[o.har] || HAR.kalufs)(P);
  P.bredd(3.6).tryck(0.7).kurva([-45, -126, -54, -120, -52, -106, -44, -106]).kurva([45, -126, 54, -120, 52, -106, 44, -106]); P.bredd(3).kurva([-1, -118, -6, -107, 2, -104]);
  P.bredd(3).tryck(0.72).ring(-16, -124, 9.5, 10.5).ring(16, -124, 9.5, 10.5);
  P.bredd(4.6).tryck(0.8).linje(-12, -73, -13, -61).linje(12, -73, 13, -61);
  P.kurva([-13, -61, -42 * b, -54, -60 * b, -34, -68 * b, 0]).kurva([13, -61, 42 * b, -54, 60 * b, -34, 68 * b, 0]);
  if (o.rand) { P.farg(o.rand).bredd(4).tryck(0.66); for (var i = 0; i < 4; i++) { var y = -46 + i * 12, h = (42 + i * 6.5) * b; P.linje(-h, y + 4, h, y); } }
  if (o.skjorta) { P.farg(o.skjorta); P.skugga([-40 * b, -50, 40 * b, -50, 62 * b, -8, -62 * b, -8], -0.7, 9, 0.5, 4); }
  if (o.duk) { P.farg(o.duk).bredd(6).tryck(0.85).kurva([-24, -62, -10, -52, 10, -52, 24, -62]).poly([-6, -52, -14, -26, 2, -36, 12, -24, 8, -52]); P.skugga([-24, -64, 24, -64, 10, -52, 8, -30, -10, -30, -10, -52], 0.4, 6, 0.6, 4); }
  P.farg('vit').bredd(4.6).tryck(0.8);
  if (o.kors) P.kurva([-66 * b, -24, -46 * b, -4, 0, -10, 40 * b, -26]).kurva([66 * b, -24, 44 * b, -2, 4, -6, -36 * b, -20]);
  else P.kurva([-64 * b, -22, -58 * b, -4, -22, -4, 12, -10]).kurva([64 * b, -22, 58 * b, -2, 24, 0, -10, -2]);
  P.bredd(5).tryck(0.84).poly([-118, 4, 118, 4, 136, 32, -136, 32], true); P.bredd(4.4).tryck(0.74).poly([-128, 34, -128, 82, 128, 82, 128, 34]).linje(-114, 84, -116, 118).linje(114, 84, 116, 118);
  P.skugga([-126, 36, 126, 36, 126, 80, -126, 80], -0.75, 17, 0.3, 3);
  P.bredd(3.4).tryck(0.66).poly([-98, 24, -62, 24, -56, 11, -90, 11], true).ring(94, 15, 8, 4.5);
}
function min(P, m) {                          // ögonbryn och mun
  P.vid(60, 60, 1).farg('vit').bredd(4.4).tryck(0.86);
  if (m === 'sur') P.kurva([-28, -20, -16, -17, -7, -13]).kurva([28, -20, 16, -17, 7, -13]).kurva([-14, 27, 0, 22, 14, 27]);
  else if (m === 'arg') P.kurva([-29, -25, -17, -17, -5, -9]).kurva([29, -25, 17, -17, 5, -9]).poly([-15, 20, 15, 20, 13, 30, -13, 30], true).bredd(2.6).linje(-5, 21, -5, 29).linje(5, 21, 5, 29);
  else if (m === 'radd') P.kurva([-28, -17, -17, -24, -7, -25]).kurva([28, -17, 17, -24, 7, -25]).ring(0, 25, 6, 7);
  else if (m === 'stolt') P.kurva([-28, -23, -17, -28, -6, -23]).kurva([28, -23, 17, -28, 6, -23]).kurva([-15, 20, -6, 27, 6, 27, 16, 18]);
  else if (m === 'ledsen') P.kurva([-28, -15, -17, -21, -7, -23]).kurva([28, -15, 17, -21, 7, -23]).kurva([-11, 28, 0, 22, 11, 28]);
  else P.kurva([-27, -20, -17, -24, -7, -21]).kurva([27, -20, 17, -24, 7, -21]).kurva([-9, 23, 0, 25, 10, 22]);
}
function elev(T, o) {
  var e = { x: o.x, y: o.y, s: o.s, blick: o.blick || [0, 0], b2: [0, 0], blink: 2 + Math.random() * 3 };
  e.kropp = T.sprite({ panel: 1, x: o.x, y: o.y, s: o.s, a: o.a, b: 340, h: 330, ox: 170, oy: 200, fro: o.fro, t0: o.t0, dur: o.dur, tyst: o.tyst, fart: 4, skarpa: Math.min(1.25, o.s * 1.1), z: 1, mask: barnMask(o.bred || 1), rita: function (P) { barn(P, o); },
    uppd: function (sp, t, dt) { sp.x = e.x; sp.y = e.y; if (e.ansikte) { e.ansikte.x = e.x; e.ansikte.y = e.y - 118 * e.s; e.ansikte.s = e.s; } for (var i = 0; i < 2; i++) e.b2[i] += (e.blick[i] - e.b2[i]) * Math.min(1, dt * 7); e.blink -= dt; if (e.blink < -0.13) e.blink = 2 + Math.random() * 4; },
    sagt: function (c, sp) { if (!sp.klar) return; c.globalAlpha = 0.92 * sp.a; c.fillStyle = c.strokeStyle = F.vit; for (var k = -1; k <= 1; k += 2) { var x = e.x + (k * 16 + e.b2[0] * 4.6) * e.s, y = e.y + (-124 + e.b2[1] * 5) * e.s; c.beginPath(); if (e.blink < 0) c.ellipse(x, y, 6 * e.s, 1.2 * e.s, 0, 0, 7); else c.arc(x, y, 4.3 * e.s, 0, 7); c.fill(); } c.globalAlpha = 1; } });
  e.min = function (m) { if (e.ansikte) T.bort(e.ansikte); e.ansikte = T.sprite({ panel: 1, x: e.x, y: e.y - 118 * e.s, s: e.s, a: o.a, b: 120, h: 110, ox: 60, oy: 60, fro: (o.fro || 1) + m.length * 3, fart: 5, skarpa: Math.min(1.25, o.s * 1.1), z: 2, rita: function (P) { min(P, m); } }); };
  e.titta = function (x, y) { var dx = x - e.x, dy = y - (e.y - 124 * e.s), d = Math.hypot(dx, dy) || 1; e.blick = [dx / d, dy / d]; };
  e.res = function (h) { var y0 = e.y, t0 = T.tid; e.kropp.uppd0 = e.kropp.uppd; T.vid(0, function steg() { var u = mj((T.tid - t0) / 0.35); e.y = y0 - h * u; if (u < 1) T.vid(0.016, steg); }); };
  e.flytta = function (x, y, tid) { var x0 = e.x, y0 = e.y, t0 = T.tid; T.vid(0, function steg() { var u = mj((T.tid - t0) / tid); e.x = x0 + (x - x0) * u; e.y = y0 + (y - y0) * u; if (u < 1) T.vid(0.03, steg); }); };
  e.fast = function () { T.fast(e.kropp); if (e.ansikte) T.fast(e.ansikte); };
  T.vid((o.t0 || 0) + (o.dur || 0) * 0.92, function () { e.min(o.min || 'lugn'); });
  return e;
}
function batPapper(T, x, y, s, dx) { return T.sprite({ panel: 1, x: x, y: y, s: s || 1, b: 80, h: 60, ox: 40, oy: 50, fro: 41, fart: 4, z: 0, rita: function (P) { P.farg('vit').bredd(3.6).tryck(0.8).poly([8, 34, 20, 50, 58, 50, 72, 34, 8, 34]).poly([26, 34, 40, 8, 54, 34]); }, uppd: function (sp, t) { sp.y = y + 3 * Math.sin(t * 1.7 + x); sp.rot = 0.06 * Math.sin(t * 1.3 + x); sp.x = x + (dx || 0) * Math.sin(t * 0.21); } }); }
function small(P, x, y, r) { var q = []; for (var i = 0; i < 18; i++) { var a = i / 18 * 6.283, d = i % 2 ? r * 0.52 : r * (0.9 + P.rnd() * 0.25); q.push(x + d * Math.cos(a), y + d * Math.sin(a)); } P.farg('gul').bredd(5).tryck(0.88).poly(q, true); P.farg('rod').bredd(4).ring(x, y, r * 0.32); }
function pil(P, q, w) { P.farg('rod').bredd(w).tryck(0.92).kurva(q); var n = q.length, a = Math.atan2(q[n - 1] - q[n - 3], q[n - 2] - q[n - 4]), x = q[n - 2], y = q[n - 1]; P.poly([x - 40 * Math.cos(a - 0.5), y - 40 * Math.sin(a - 0.5), x, y, x - 40 * Math.cos(a + 0.5), y - 40 * Math.sin(a + 0.5)]); }

// Ungefär det land Paraguay gjorde anspråk på 1864 (gränserna var omstridda): norrut till Río Blanco,
// i sydväst till Bermejo och i sydost en bit av Misiones. Streckat, för hand.
var ANSPRAK = linjeK([[-58.2, -20.3], [-57.4, -21.0], [-56, -21.1], [-55.5, -22.3], [-55.2, -23.9], [-54.3, -24.1], [-54.5, -25.5], [-53.8, -26.5], [-54.2, -27.3], [-55.6, -28.3], [-56.6, -27.7], [-58.5, -27.5], [-59, -26.4], [-60.6, -25.1], [-62.1, -23.7], [-61.6, -21.8], [-60, -20.6]]);
function ansprak(P) { P.tryck(0.6); grans(P, ANSPRAK, 10); }

// ═════════ Panel 2: bygget ═════════
var RALS = [1640, 584, 1400, 622, 1180, 660, 940, 696, 720, 722, 540, 734, 452, 738], ralsK = Kr.mjuk(RALS);
function ralsY(x) { for (var i = 2; i < ralsK.length; i += 2) if (x >= ralsK[i]) { var k = (x - ralsK[i]) / (ralsK[i - 2] - ralsK[i]); return ralsK[i + 1] + (ralsK[i - 1] - ralsK[i + 1]) * Math.min(1, k); } return ralsK[ralsK.length - 1]; }
var STOLPAR = [1500, 1330, 1160, 990, 830, 680, 545];
function jarnvag(P) {
  P.farg('vit').bredd(5).tryck(0.86).kurva(RALS); P.bredd(3.6).tryck(0.66).kurva(RALS.map(function (v, i) { return i % 2 ? v + 10 : v; }));
  P.bredd(4).tryck(0.55); for (var x = 1590; x > 455; x -= 25) P.linje(x, ralsY(x) - 3, x - 5, ralsY(x) + 17);
}
function kullar(P) { P.farg('vit').bredd(4).tryck(0.42).kurva([700, 470, 790, 392, 880, 420, 990, 330, 1100, 390, 1190, 340]).kurva([1420, 320, 1500, 270, 1590, 310]); P.farg('gron'); P.sida([720, 470, 790, 402, 880, 430, 990, 342, 1100, 400, 1110, 480, 720, 510], -0.4, 0.17, 30); P.farg('vit'); }
function telegraf(P) { P.farg('vit'); STOLPAR.forEach(function (x) { var y = ralsY(x) - 12; P.bredd(4.6).tryck(0.8).linje(x, y, x, y - 118); P.bredd(4).linje(x - 20, y - 106, x + 20, y - 106).bredd(3).linje(x - 16, y - 106, x - 16, y - 114).linje(x + 16, y - 106, x + 16, y - 114); }); }
function tradPunkt(i, u, dy) { var a = STOLPAR[i], b = STOLPAR[i + 1], ya = ralsY(a) - 126, yb = ralsY(b) - 126; return [a + (b - a) * u, ya + (yb - ya) * u + Math.sin(u * Math.PI) * 15 + (dy || 0)]; }
function tradar(P) { P.farg('vit').bredd(2.8).tryck(0.6);[-16, 16].forEach(function (o) { for (var i = 0; i < STOLPAR.length - 1; i++) { var q = []; for (var u = 0; u <= 1.001; u += 0.125) { var p = tradPunkt(i, u); q.push(p[0] + o, p[1]); } P.kurva(q); } }); }
function smedja(P) {
  P.vid(0, -52, 1).rensa([1150, 560, 1172, 272, 1266, 272, 1288, 560]).rensa([1290, 560, 1290, 432, 1376, 382, 1462, 432, 1462, 560]).farg('vit').bredd(5).tryck(0.84).poly([1150, 560, 1176, 296, 1262, 296, 1288, 560]).linje(1138, 560, 1470, 560).poly([1168, 296, 1172, 272, 1266, 272, 1270, 296], true);
  P.bredd(3).tryck(0.5); for (var i = 1; i < 9; i++) { var y = 296 + i * 28, w = 43 + i * 2.7; P.linje(1219 - w, y, 1219 + w, y); for (var j = -2; j <= 2; j++) if ((i + j) % 2) P.linje(1219 + j * w * 0.4, y, 1219 + j * w * 0.4, y + 27); }
  P.bredd(5).tryck(0.86); valv(P, 1219, 560, 30, 44);
  P.bredd(4.8).tryck(0.8).poly([1290, 560, 1290, 432, 1376, 382, 1462, 432, 1462, 560]).linje(1276, 438, 1376, 380).linje(1376, 380, 1476, 438); P.bredd(4).poly([1400, 396, 1400, 330, 1426, 330, 1426, 410]);
  P.bredd(3.6).tryck(0.66).poly([1312, 470, 1344, 470, 1344, 506, 1312, 506], true).linje(1328, 470, 1328, 506).linje(1312, 488, 1344, 488); P.poly([1392, 560, 1392, 486, 1432, 486, 1432, 560]);
  P.skugga([1376, 384, 1462, 434, 1462, 468, 1376, 420], -0.6, 10, 0.4, 3); P.skugga([1254, 300, 1262, 300, 1286, 556, 1262, 556], -0.8, 10, 0.4, 3); P.vid(0, 0, 1);
}
function varvet(P) {
  P.vid(4, -104, 1).farg('vit').bredd(5).tryck(0.8).kurva([486, 650, 520, 684, 600, 694, 690, 680, 722, 628]);
  P.bredd(4).tryck(0.7); for (var i = 0; i < 8; i++) { var x = 508 + i * 27, h = 78 + 12 * Math.abs(i - 3.5) * 0.7, y = 684 - Math.abs(i - 3.5) * 3; P.kurva([x, y, x - 9, y - h * 0.5, x - 5, y - h]); P.kurva([x, y, x + 11, y - h * 0.5, x + 7, y - h]); }
  P.bredd(4.6).linje(494, 606, 722, 600);
  P.bredd(4.8).tryck(0.8).linje(462, 700, 470, 470).linje(470, 470, 590, 512).linje(470, 508, 524, 490).linje(590, 512, 590, 566); P.bredd(4).kurva([590, 566, 582, 578, 592, 586, 598, 576]); P.vid(0, 0, 1);
}
function strand(P) { P.farg('bla').bredd(5).tryck(0.72).kurva([452, 330, 418, 420, 440, 560, 432, 700, 370, 850, 330, 980]); }
function rutan(P) { P.farg('vit').bredd(5).tryck(0.86).text(Txt('SKULDER:'), 110, 88, 50); P.bredd(4).tryck(0.7).kurva([100, 160, 240, 156, 360, 162, SK0 + 50, 157]); }
var SK0 = 110 + Kr.textbredd(Txt('SKULDER:'), 50) + 18;
function nollan(P) { P.farg('gul').bredd(6.5).tryck(0.92).text('0', SK0, 83, 58); }
function grans(P, q, tat) { P.farg('gul').bredd(4.4).tryck(0.6); var k = Kr.mjuk(q, true), i; for (i = 0; i + 8 < k.length; i += tat || 12) P.poly([k[i], k[i + 1], k[i + 2], k[i + 3], k[i + 4], k[i + 5], k[i + 6], k[i + 7]]); }
var GRANS1 = [60, 210, 480, 40, 980, 60, 1500, 90, 1562, 420, 1540, 860, 1300, 968, 700, 972, 140, 960, 34, 620];
var GRANS2 = [470, 300, 740, 220, 1010, 260, 1090, 480, 1120, 700, 1080, 880, 780, 940, 520, 900, 440, 620];
// tåget: lok och två vagnar i profil, på väg åt vänster
var TAGB = 430;
function taget(P, i) {
  P.farg('vit').bredd(4.4).tryck(0.86); var v = i * 0.7;
  P.poly([32, 60, 122, 60]).poly([32, 92, 122, 92]).kurva([32, 60, 22, 66, 19, 76, 22, 87, 32, 92]).linje(46, 60, 46, 92);
  P.poly([36, 59, 38, 32, 29, 20, 63, 20, 54, 32, 56, 59]); P.kurva([78, 60, 80, 46, 92, 46, 94, 60]).poly([120, 94, 120, 32, 160, 32, 160, 94, 120, 94]).linje(112, 30, 168, 30); P.bredd(3.4).poly([130, 42, 150, 42, 150, 62, 130, 62], true);
  P.poly([30, 94, 8, 119, 34, 119, 34, 96]).linje(18, 112, 32, 98);
  hjul(P, 58, 105, 13.5, v); hjul(P, 94, 105, 13.5, v + 0.5); hjul(P, 142, 107, 11, v); P.bredd(3.4).linje(58 + 7 * Math.cos(v), 105 + 7 * Math.sin(v), 94 + 7 * Math.cos(v), 105 + 7 * Math.sin(v));
  P.farg('gul').bredd(3.4).ring(20, 58, 6); P.farg('vit');
  for (var k = 0; k < 2; k++) { var x = 180 + k * 122; P.bredd(4.2).tryck(0.82).poly([x, 46, x + 108, 46, x + 108, 96, x, 96], true); P.kurva([x - 7, 46, x + 20, 35, x + 88, 35, x + 115, 46]); P.bredd(3.2).tryck(0.68); for (var j = 0; j < 4; j++) P.poly([x + 9 + j * 24, 55, x + 25 + j * 24, 55, x + 25 + j * 24, 74, x + 9 + j * 24, 74], true); P.linje(x + 2, 82, x + 106, 82); hjul(P, x + 24, 108, 10.5, v + k); hjul(P, x + 84, 108, 10.5, v + k + 1); P.linje(x - 13, 98, x, 98); }
}
function hjul(P, x, y, r, v) { P.bredd(3.4).tryck(0.82).ring(x, y, r); P.bredd(2.4).tryck(0.6); for (var i = 0; i < 3; i++) { var a = v + i * Math.PI / 3; P.linje(x - r * 0.8 * Math.cos(a), y - r * 0.8 * Math.sin(a), x + r * 0.8 * Math.cos(a), y + r * 0.8 * Math.sin(a)); } }
// hjulångaren i profil
function angaren(P, i, farg) {
  P.farg(farg || 'vit').bredd(4.6).tryck(0.86).kurva([8, 88, 22, 116, 60, 124, 190, 124, 240, 116, 262, 84]).linje(8, 88, 262, 84); P.poly([64, 86, 64, 60, 206, 60, 206, 85]).linje(56, 59, 214, 58);
  P.bredd(3.2).tryck(0.66); for (var j = 0; j < 5; j++) P.poly([76 + j * 26, 67, 90 + j * 26, 67, 90 + j * 26, 78, 76 + j * 26, 78], true);
  P.bredd(4.4).tryck(0.84).poly([112, 58, 114, 12, 134, 12, 136, 58]).linje(108, 11, 140, 11); P.linje(40, 87, 40, 6).linje(226, 85, 226, 16); P.bredd(2.6).tryck(0.5).linje(40, 8, 8, 86).linje(40, 8, 112, 40).linje(226, 18, 260, 84).linje(226, 18, 138, 40);
  hjul(P, 160, 98, 27, i * 0.35); P.bredd(4).kurva([128, 98, 132, 74, 160, 66, 188, 74, 192, 98]);
}
function flaggan(P, i) { var a = i * 1.9; P.farg('rod').bredd(5).kurva([4, 8, 20, 8 + 4 * Math.sin(a), 40, 8 + 5 * Math.sin(a + 1.4), 56, 7 + 4 * Math.sin(a + 2.4)]); P.farg('vit').kurva([4, 17, 20, 17 + 4 * Math.sin(a), 40, 17 + 5 * Math.sin(a + 1.4), 56, 16 + 4 * Math.sin(a + 2.4)]); P.farg('bla').kurva([4, 26, 20, 26 + 4 * Math.sin(a), 40, 26 + 5 * Math.sin(a + 1.4), 56, 25 + 4 * Math.sin(a + 2.4)]); }
// fadern, bakifrån, med kritan i hand
function fadern(P) {
  P.farg('vit').bredd(5).tryck(0.84).kurva([72, 58, 70, 84, 92, 98, 114, 84, 112, 58]); P.poly([44, 56, 142, 56]).kurva([64, 55, 66, 22, 92, 16, 118, 22, 120, 55]); P.bredd(3.4).linje(66, 44, 118, 44);
  P.bredd(5).kurva([80, 98, 50, 108, 36, 134, 34, 190, 32, 250, 26, 306]).kurva([104, 98, 136, 110, 148, 140, 150, 200, 154, 260, 160, 306]).kurva([26, 306, 90, 318, 160, 306]); P.bredd(4).tryck(0.6).linje(92, 116, 92, 300);
  P.bredd(5).tryck(0.84).kurva([44, 116, 14, 96, -2, 60, -8, 22]).kurva([38, 146, 6, 122, -18, 72, -24, 28]); P.ring(-16, 14, 11, 12);
  P.kurva([146, 134, 168, 168, 170, 206, 158, 232]).ring(158, 240, 9, 11);
  P.skugga([118, 112, 142, 122, 150, 200, 156, 300, 124, 306], -0.8, 12, 0.36, 3); P.bredd(5).linje(64, 314, 62, 340).linje(118, 314, 122, 340).linje(48, 342, 66, 341).linje(118, 342, 138, 341);
}
// pojken som står upp (sonen)
function pojken(P) {
  P.farg('vit').bredd(4.8).tryck(0.84).ring(70, 46, 27, 29); P.bredd(4).kurva([42, 40, 48, 14, 70, 8, 94, 16, 98, 42]); P.skugga([46, 34, 52, 16, 72, 10, 92, 18, 95, 34], 1.4, 6, 0.55, 3); P.bredd(3).prick(60, 47, 2.4).prick(80, 47, 2.4).kurva([60, 60, 70, 65, 80, 59]);
  P.farg('rod').bredd(6).kurva([52, 76, 70, 84, 88, 76]).poly([66, 84, 62, 104, 78, 96]); P.farg('vit').bredd(4.8).kurva([56, 78, 38, 88, 34, 130, 38, 158]).kurva([84, 78, 102, 88, 106, 130, 102, 158]).linje(38, 158, 102, 158).linje(56, 158, 54, 212).linje(70, 160, 70, 212).linje(86, 158, 88, 212).linje(44, 214, 58, 213).linje(84, 213, 100, 214);
  P.kurva([38, 96, 14, 80, 4, 52]).ring(2, 44, 7, 8); P.kurva([102, 96, 118, 122, 112, 148]);
}
function marskalken(P) {                       // den röda konturen av det han vill vara
  P.farg('rod').bredd(8).tryck(0.94).kurva([-132, -366, -92, -384, -58, -436, 0, -458, 58, -436, 92, -384, 132, -366]).kurva([-132, -366, -70, -376, 0, -380, 70, -376, 132, -366]).bredd(5).ring(0, -418, 13).kurva([4, -456, 10, -486, 34, -500, 40, -480, 18, -456]);
  P.bredd(7).kurva([-44, -374, -46, -330, -24, -300, 0, -294, 24, -300, 46, -330, 44, -374]).kurva([-24, -298, -80, -282, -118, -256, -126, -170, -134, -60, -128, 0]).kurva([24, -298, 80, -282, 118, -256, 126, -170, 134, -60, 128, 0]);
  P.bredd(6); for (var s = -1; s <= 1; s += 2) { P.ring(s * 98, -266, 32, 14); for (var i = -2; i <= 2; i++) P.linje(s * 98 + i * 12, -254, s * 98 + i * 13, -230); }
  P.bredd(5).tryck(0.8).linje(0, -290, 0, -30); for (i = 0; i < 5; i++) P.prick(-26, -240 + i * 40, 5).prick(26, -240 + i * 40, 5); P.kurva([-120, -190, -20, -120, 126, -90]).kurva([-122, -170, -22, -100, 128, -68]);
}
// små människor, 90 höga, origo vid fötterna
function manniska(P, x, y, typ, s) {
  P.vid(x, y, s || 1).farg('vit').bredd(3.6).tryck(0.8);
  if (typ === 'kvinna') { P.ring(0, -76, 8, 9).kurva([-9, -80, -13, -62, -10, -52]).kurva([9, -80, 13, -62, 10, -52]).poly([-7, -66, -20, 0, 20, 0, 7, -66]).kurva([-10, -58, -20, -44, -12, -34]).kurva([10, -58, 20, -46, 14, -34]); P.bredd(3).ring(0, -94, 11, 6); }
  else if (typ === 'kanna') { P.ring(0, -74, 8, 9).poly([-7, -64, -18, 0, 18, 0, 7, -64]).kurva([8, -58, 22, -72, 12, -90]).kurva([-9, -58, -18, -42, -10, -34]); P.bredd(3).kurva([-6, -84, -12, -96, -5, -106, 5, -106, 12, -96, 6, -84]); }
  else if (typ === 'barn') { P.ring(0, -48, 8, 8.5).poly([-6, -39, -9, -16, 9, -16, 6, -39]).linje(-4, -16, -5, 0).linje(4, -16, 5, 0).linje(-7, -34, -16, -24).linje(7, -34, 17, -40); }
  else if (typ === 'smed') { P.ring(0, -76, 8, 9).poly([-10, -66, -12, -30, 12, -30, 10, -66], true).linje(-6, -30, -8, 0).linje(6, -30, 8, 0).kurva([-10, -60, -22, -48, -18, -36]).kurva([10, -60, 24, -70, 28, -88]); P.bredd(5).linje(20, -92, 38, -86); }
  else if (typ === 'gammal') { P.ring(2, -66, 8, 9).kurva([-6, -58, -16, -36, -12, -4]).kurva([8, -56, 10, -30, 8, -4]).linje(-12, -4, 8, -4).linje(8, -48, 20, -34).linje(21, -40, 22, 0); P.bredd(3).kurva([-8, -72, 2, -79, 12, -72]); }
  else { P.ring(0, -74, 8, 9).linje(-16, -81, 16, -81).kurva([-9, -82, -7, -92, 7, -92, 9, -82]).poly([-9, -64, -11, -30, 11, -30, 9, -64], true).linje(-6, -30, -7, 0).linje(6, -30, 7, 0).kurva([-9, -60, -19, -46, -14, -32]).kurva([9, -60, 19, -46, 15, -32]); }
  P.vid(0, 0, 1);
}
var FOLK = [[506, 868, 'man', 1], [566, 896, 'kvinna', 1.05], [622, 874, 'barn', 1.05], [672, 902, 'kanna', 1.05], [736, 872, 'smed', 1], [796, 904, 'gammal', 1.05], [852, 876, 'kvinna', 1], [902, 900, 'barn', 1.1], [956, 872, 'man', 1.02], [1012, 902, 'kvinna', 1.06], [1066, 876, 'kanna', 1], [1118, 898, 'barn', 1], [760, 940, 'barn', 1], [1004, 948, 'man', 1.08], [590, 942, 'gammal', 1]];
function hona(P, x, y, s) { P.vid(x, y, s || 1).farg('vit').bredd(3.4).tryck(0.8).kurva([-20, -20, -8, -6, 10, -6, 20, -18, 18, -32]).kurva([-20, -20, -27, -32, -14, -24, 4, -24, 10, -34]).ring(14, -36, 6, 6.5).linje(20, -36, 27, -34).linje(-2, -6, -3, 3).linje(6, -6, 7, 3); P.farg('rod').kurva([11, -43, 13, -49, 16, -43, 19, -48, 19, -42]); P.vid(0, 0, 1).farg('vit'); }

// ═════════ Prologen ═════════
// m = delat minne mellan replikerna. D = replikens ungefärliga längd i sekunder.
var P1 = { x: 60, y: 40, b: 1480, h: 930 };
Kr.PROLOG = function () {
  var m = {};
  function L(T) { return T.ljud || { pa: false, slag: tom, fall: tom, telegraf: tom, stad: tom, klocka: tom, vissla: tom, tuff: tom, klick: tom }; }
  function tom() {}
  var R = [
    { id: 'intro_01', kam: { x: 60, y: 30, b: 1480, h: 800 }, kamP: { x: 420, y: 60, b: 760, h: 700 }, gor: function (T, D) {
      stationen(T, 0.4, D * 0.86); T.vid(D * 0.9, function () { L(T).klocka(0.8); });
      m.flagga = T.sprite({ panel: 0, x: 802, y: 60, b: 64, h: 40, ox: 0, oy: 4, fro: 3, fart: 5, t0: D * 0.6, dur: 1, tyst: true, rita: flaggan });
    } },
    { id: 'intro_02', kam: { x: 260, y: 330, b: 1080, h: 640 }, kamP: { x: 520, y: 420, b: 560, h: 570 }, gor: function (T, D) {
      T.rita(0, G(20, function (P) { spar(P, 640, 790, { trasig: true }); }), 0.3, D * 0.34);
      T.rita(0, G(21, trasigt), D * 0.38, D * 0.26); T.rita(0, G(22, function (P) { gras(P, [[600, 850, 34], [742, 818, 26], [838, 840, 30], [990, 860, 36], [690, 930, 40], [880, 940, 38], [1080, 800, 26], [500, 780, 26], [780, 900, 30]]); }), D * 0.55, D * 0.25, 0, { tyst: true });
    } },
    { id: 'intro_03', kam: { x: 1600 + 90, y: 20, b: 1470, h: 970 }, kamP: { x: 1600 + 330, y: 70, b: 1010, h: 900 }, tid: 3.2, gor: function (T, D) {
      T.vid(0, function () { L(T).klocka(0.5); });
      T.rita(1, G(30, floder), 1.4, D * 0.3, 1); T.rita(1, G(31, kusten), 1.8, D * 0.24, 1, { tyst: true });
      m.hav = T.sprite({ panel: 1, x: 0, y: 0, b: 1600, h: 1000, ox: 0, oy: 0, fro: 5, fart: 1.6, skarpa: 0.7, z: 0, n: 2, t0: D * 0.24, dur: D * 0.2, tyst: true, rita: function (P) { vagor(P, HAV); } });
      T.rita(1, G(33, function (P) { fonster(P, 1488, 236, 0.92); fonster(P, 1408, 446, 0.92); fonster(P, 1282, 640, 0.92); fonster(P, 1090, 846, 0.92); }), D * 0.3, D * 0.24);
      m.br = elev(T, { x: 1168, y: 312, s: 1.14, fro: 51, har: 'kalufs', bred: 1.16, skjorta: 'gron', kors: true, min: 'sur', blick: [0.95, 0.2], t0: D * 0.4, dur: D * 0.27 });
      m.ar = elev(T, { x: 468, y: 700, s: 1.14, fro: 52, har: 'sida', bred: 1.16, rand: 'bla', kors: true, min: 'sur', blick: [-0.95, 0.2], t0: D * 0.46, dur: D * 0.27, tyst: true });
      m.ur = elev(T, { x: 872, y: 846, s: 0.62, fro: 53, har: 'tofs', skjorta: 'gul', min: 'lugn', blick: [0, -0.6], t0: D * 0.6, dur: D * 0.2, tyst: true });
      m.bo = elev(T, { x: 372, y: 250, s: 0.6, a: 0.5, fro: 54, har: 'rak', min: 'lugn', t0: D * 0.66, dur: D * 0.2, tyst: true }); m.ch = elev(T, { x: 150, y: 470, s: 0.6, a: 0.5, fro: 55, har: 'krull', min: 'lugn', t0: D * 0.7, dur: D * 0.2, tyst: true });
      T.vid(D * 0.66, function () { m.bat = batPapper(T, 632, 800, 0.62, 10); m.bat2 = batPapper(T, 776, 150, 0.5, 5); m.bat3 = batPapper(T, 936, 838, 0.5, 0); });
      // de tål inte varandra: en blick, och så bort igen
      T.vid(D * 0.84, function () { m.br.titta(m.ar.x, m.ar.y); m.ar.titta(m.br.x, m.br.y); m.br.min('arg'); m.ar.min('arg'); }); T.vid(D * 0.96, function () { m.br.blick = [0.95, 0.1]; m.ar.blick = [-0.95, 0.1]; m.br.min('sur'); m.ar.min('sur'); });
    } },
    { id: 'intro_04', kam: { x: 1600 + 480, y: 60, b: 760, h: 480 }, kamP: { x: 1600 + 640, y: 90, b: 420, h: 420 }, tid: 2, gor: function (T, D) {
      m.pa = elev(T, { x: 852, y: 300, s: 0.8, fro: 56, har: 'rak', duk: 'rod', min: 'lugn', blick: [0, 0.7], t0: 0.6, dur: D * 0.16 });
      m.bo.blick = [0.9, 0.1]; m.ch.blick = [0.9, 0];
      var a = D * 0.34;                                       // "Han hade byggt."
      T.vid(a - 1.0, function () { T.kamera(T.portratt ? { x: 3200 + 560, y: 120, b: 880, h: 840 } : { x: 3200 + 40, y: 20, b: 1520, h: 960 }, false, 2.8); });
      m.far = T.sprite({ panel: 2, x: 1420, y: 966, b: 260, h: 350, ox: 130, oy: 344, fro: 61, fart: 3, t0: a, dur: D * 0.1, z: 3, mask: MASK.far, rita: function (P) { P.vid(48, 0, 1); fadernVid(P); }, uppd: function (sp, t) { sp.rot = 0.012 * Math.sin(t * 1.3); } });
      T.rita(2, G(60, kullar), a + 0.2, D * 0.12, 0, { tyst: true }); T.rita(2, G(66, function (P) { grans(P, GRANS1); }), a + 0.5, D * 0.3, 0, { tyst: true });
      // En järnväg.
      T.rita(2, G(62, jarnvag), a + D * 0.06, D * 0.15);
      m.tagX = 1700; m.fart = 0; m.vand = 0; m.puls = 0;
      m.tag = T.sprite({ panel: 2, x: 1700, y: 600, b: TAGB, h: 128, ox: 0, oy: 119, fro: 63, fart: 9, z: 4, mask: MASK.tag, rita: taget, uppd: function (sp, t, dt) { korTag(T, m, sp, dt, L(T)); } });
      T.vid(a + D * 0.18, function () { m.fart = 190; L(T).vissla(0.8); });
      m.rok = rok(T, 2, function () { return m.tagX < 1600 ? [m.tagX + 46, ralsY(m.tagX + 40) - 104] : null; }, { takt: function () { return m.fart > 4 ? Math.min(1.6, 75 / m.fart) : 0; }, vind: 26, stor: 30 });
      // En tråd att skicka bud längs.
      T.rita(2, G(64, telegraf), a + D * 0.2, D * 0.12); T.rita(2, G(65, tradar), a + D * 0.28, D * 0.08, 0, { tyst: true });
      T.vid(a + D * 0.36, function () { m.gnista = gnista(T, m, L(T)); });
      // En smedja där järnet glödde.
      T.rita(2, G(67, smedja), a + D * 0.32, D * 0.17);
      T.vid(a + D * 0.46, function () { m.glod = glod(T); m.srok = rok(T, 2, function () { return m.smedjaBort ? null : [1413, 270]; }, { takt: 0.62, vind: 20, stor: 38, liv: 4 }); m.hammare = 1; hammare(T, m, L(T)); });
      // Ett varv för egna ångare.
      T.rita(2, G(68, strand), a + D * 0.46, D * 0.08, 0, { tyst: true }); T.rita(2, G(69, varvet), a + D * 0.48, D * 0.13);
      m.vagor = T.sprite({ panel: 2, x: 0, y: 420, b: 460, h: 580, ox: 0, oy: 0, fro: 6, fart: 1.7, skarpa: 0.8, n: 2, t0: a + D * 0.5, dur: D * 0.08, tyst: true, rita: function (P) { vagor(P, [[60, 330, 3], [250, 300, 4], [90, 400, 5], [40, 470, 4], [210, 480, 4], [110, 190, 2], [300, 160, 3], [60, 545, 6]]); } });
      m.angare = T.sprite({ panel: 2, x: 216, y: 690, b: 270, h: 134, ox: 135, oy: 118, fro: 70, fart: 6, z: 3, t0: a + D * 0.53, dur: D * 0.1, mask: MASK.angare, rita: function (P, i) { angaren(P, i); }, uppd: function (sp, t) { sp.y = 690 + 3.5 * Math.sin(t * 1.4); sp.rot = 0.014 * Math.sin(t * 1.1); } });
      T.vid(a + D * 0.64, function () { m.arok = rok(T, 2, function () { return m.angare ? [216 - 11, 582] : null; }, { takt: 0.8, vind: 18, stor: 32 }); });
    } },
    { id: 'intro_05', kam: { x: 3200 + 40, y: 20, b: 1520, h: 960 }, kamP: { x: 3200 + 60, y: 30, b: 760, h: 760 }, gor: function (T, D) {
      T.rita(2, G(71, rutan), 0.5, D * 0.16); T.rita(2, G(72, nollan), D * 0.27, 0.7); T.vid(D * 0.27 + 0.7, function () { L(T).klick(1.5); });
      if (T.portratt) T.vid(D * 0.45, function () { T.kamera({ x: 3200 + 440, y: 380, b: 800, h: 600 }, false, 2.6); });
      m.folk = FOLK.map(function (f, i) { return T.sprite({ panel: 2, x: f[0], y: f[1], s: f[3], b: 90, h: 124, ox: 45, oy: 116, fro: 80 + i, fart: 3.4, z: 2, t0: D * 0.5 + i * D * 0.026, dur: D * 0.07, tyst: i % 3 > 0, mask: MASK.folk, rita: function (P) { manniska(P, 45, 116, f[2], 1); }, uppd: function (sp, t) { sp.y = f[1] - Math.abs(Math.sin(t * 1.9 + i * 1.7)) * 2.2; } }); });
    } },
    { id: 'intro_06', kam: { x: 3200 + 560, y: 200, b: 1000, h: 850 }, kamP: { x: 3200 + 960, y: 330, b: 620, h: 720 }, gor: function (T, D) {
      m.krita = { x: 3200 + 1420 - 98, y: 966 - 326, r: -0.9, c: '#efece0', syns: false };
      T.foremal = function (c) { var k = m.krita; if (k && k.syns) Kr.kritbit(c, k.x, k.y, 44, k.r, k.c); };
      T.vid(D * 0.04, function () { var t0 = T.tid, sp = m.far; m.krita.syns = true; (function bort() { var u = (T.tid - t0) / (D * 0.12); sp.a = 1 - mj(u) * 0.93; if (u < 1) T.vid(0.04, bort); else { T.fast(sp); m.far = null; } })(); T.dammoln(2, 1420, 780, 60, 150); });
      T.vid(D * 0.11, function () { // kritan faller till listen och rullar
        var t0 = T.tid, x0 = m.krita.x, y0 = m.krita.y, ljud = 0; (function fall() { var t = T.tid - t0, k = m.krita, g = 1500, tid = Math.sqrt(2 * (1022 - y0) / g); if (t < tid) { k.y = y0 + g * t * t / 2; k.r = -0.9 + t * 5; } else { if (!ljud) { ljud = 1; L(T).fall(); T.dammoln(2, x0 - 3200, 1000, 14, 40); } var s = t - tid; k.y = 1022 - 26 * Math.abs(Math.sin(s * 9)) * Math.exp(-s * 5); k.r = Math.PI * 1; k.x = x0 - 70 * (1 - Math.exp(-s * 1.8)); } if (t < tid + 1.3) T.vid(0.016, fall); })();
      });
      m.son = T.sprite({ panel: 2, x: 1290, y: 966, b: 140, h: 224, ox: 70, oy: 216, fro: 90, fart: 4, z: 3, t0: D * 0.16, dur: D * 0.14, mask: MASK.pojke, rita: pojken });
      T.vid(D * 0.31, function () { var t0 = T.tid, k0 = { x: m.krita.x, y: m.krita.y }; (function upp() { var u = mj((T.tid - t0) / 0.9), k = m.krita; k.x = k0.x + (3200 + 1290 - 86 - k0.x) * u; k.y = k0.y + (966 - 156 - k0.y) * u - 60 * Math.sin(u * Math.PI); k.r = Math.PI + (-0.8 + 2 * Math.PI - Math.PI) * u; if (u > 0.95) k.c = '#e2745c'; if (u < 1) T.vid(0.016, upp); })(); });
      m.stolt = 1;
      T.rita(2, G(91, function (P) { P.vid(1290, 966, 1.02); marskalken(P); }), D * 0.52, D * 0.36);
    } },
    { id: 'intro_07', kam: { x: 1600 + 250, y: 40, b: 1130, h: 930 }, kamP: { x: 1600 + 320, y: 60, b: 1000, h: 900 }, tid: 2.4, gor: function (T, D) {
      if (m.krita) m.krita.syns = false; T.foremal = null;
      m.pa.min('lugn'); m.pa.blick = [0.3, 0.7];
      T.vid(D * 0.08, function () { m.br.titta(m.ur.x, m.ur.y); m.br.min('stolt'); });
      // den store sträcker sig efter den minstes båt
      T.rita(1, G(100, function (P) { P.farg('gron').bredd(6).tryck(0.88).kurva([1080, 400, 1060, 520, 1020, 660, 962, 786]).kurva([1124, 404, 1104, 540, 1060, 680, 992, 802]); P.farg('vit').bredd(5).kurva([962, 786, 940, 792, 932, 812, 950, 816]).kurva([950, 816, 946, 832, 964, 834, 976, 818]).kurva([976, 818, 992, 826, 1000, 810, 992, 802]); }), D * 0.1, D * 0.12);
      T.vid(D * 0.2, function () { m.ur.min('radd'); m.ur.titta(m.br.x, m.br.y); m.pa.titta(m.ur.x, m.ur.y); if (m.bat3) { var b = m.bat3, x0 = 936, y0 = 838, t0 = T.tid; b.uppd = function (sp) { var u = mj((T.tid - t0) / 1.6); sp.x = x0 + 26 * u; sp.y = y0 - 34 * u; sp.rot = -0.6 * u; }; } });
      T.vid(D * 0.3, function () { m.pa.min('arg'); m.pa.res(34); L(T).bit && L(T).bit(0.18, 260, 1, 0.24, 0, 'lowpass'); });
      T.rita(1, G(101, function (P) { pil(P, [912, 212, 960, 168, 1030, 168, 1084, 206], 11); }), D * 0.36, 0.5); T.vid(D * 0.36 + 0.5, function () { L(T).slag(); m.br.min('arg'); m.br.titta(m.pa.x, m.pa.y); skak(m.br, T); T.dammoln(1, 1120, 220, 70, 90); }); T.rita(1, G(102, function (P) { small(P, 1112, 232, 46); }), D * 0.36 + 0.5, 0.25);
      T.rita(1, G(103, function (P) { pil(P, [776, 330, 690, 400, 632, 480, 566, 560], 11); }), D * 0.47, 0.55); T.vid(D * 0.47 + 0.55, function () { L(T).slag(); m.ar.min('arg'); m.ar.titta(m.pa.x, m.pa.y); skak(m.ar, T); T.dammoln(1, 540, 590, 70, 90); }); T.rita(1, G(104, function (P) { small(P, 540, 592, 46); }), D * 0.47 + 0.55, 0.25);
      T.vid(D * 0.62, function () { m.pa.min('stolt'); m.pa.blick = [0, 0]; m.ur.min('ledsen'); m.bo.titta(m.pa.x, m.pa.y); m.ch.titta(m.pa.x, m.pa.y); });
      T.vid(D * 0.8, function () { m.br.titta(m.ar.x, m.ar.y); m.ar.titta(m.br.x, m.br.y); });
    } },
    { id: 'intro_08', kam: { x: 1600 + 330, y: 90, b: 1000, h: 860 }, kamP: { x: 1600 + 420, y: 90, b: 820, h: 860 }, gor: function (T, D) {
      T.vid(0.2, function () { m.br.min('sur'); m.ar.min('sur'); if (m.bat3) T.fast(m.bat3); m.bat3 = null; });
      T.svamp(1, [972, 822, 1040, 670, 1082, 530, 1100, 440], 0.4, 0.7, 120, { kraft: 1, syns: false });
      T.rita(1, G(110, function (P) { P.farg('vit').bredd(6.5).tryck(0.9).kurva([1050, 392, 1006, 500, 930, 566, 838, 574]).kurva([1090, 408, 1040, 530, 950, 602, 842, 604]); P.farg('vit').kurva([598, 712, 650, 640, 720, 592, 800, 576]).kurva([618, 744, 672, 672, 734, 620, 804, 606]); }), D * 0.12, D * 0.2);
      T.rita(1, G(111, function (P) { P.farg('vit').bredd(6).tryck(0.92).kurva([796, 574, 812, 558, 834, 558, 850, 572]).kurva([802, 608, 820, 620, 840, 616, 852, 602]).kurva([812, 562, 806, 590, 816, 614]).kurva([826, 558, 822, 588, 830, 618]).kurva([840, 562, 838, 590, 844, 612]); P.farg('gul').bredd(4).tryck(0.8); for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283; P.linje(825 + 58 * Math.cos(a), 589 + 52 * Math.sin(a), 825 + (78 + (i % 2) * 14) * Math.cos(a), 589 + (70 + (i % 2) * 12) * Math.sin(a)); } }), D * 0.32, D * 0.1);
      T.vid(D * 0.34, function () { L(T).klick(3); });
      T.vid(D * 0.46, function () { m.pa.min('radd'); [m.br, m.ar].forEach(function (e) { e.titta(m.pa.x, m.pa.y); e.min('arg'); }); m.pa.blick = [0.6, 0.6]; });
      T.vid(D * 0.52, function () { m.pa.flytta(m.pa.x, 300, 0.7); });
      T.vid(D * 0.68, function () { m.ur.titta(m.pa.x, m.pa.y); m.ur.flytta(866, 770, 1.8); m.ar.flytta(520, 640, 2.4); m.br.flytta(1130, 312, 2.4); });
      T.rita(1, G(112, function (P) { P.farg('vit').bredd(4.4).tryck(0.8).kurva([858, 690, 846, 660, 832, 628]).kurva([874, 688, 862, 654, 846, 622]); }), D * 0.76, D * 0.08);
      T.vid(D * 0.8, function () { m.pa.blick = [-0.7, 0.6]; }); T.vid(D * 0.9, function () { m.pa.blick = [0.1, 0.8]; });
    } },
    { id: 'intro_09', kam: { x: 3200 + 40, y: 20, b: 1520, h: 960 }, kamP: { x: 3200 + 600, y: 180, b: 860, h: 800 }, tid: 2.2, lang: 1.32, gor: function (T, D) {
      // smedjan
      T.svamp(2, [1500, 200, 1130, 255, 1510, 315, 1110, 380, 1510, 435, 1110, 490, 1500, 520], D * 0.13, D * 0.17, 150, { kraft: 0.86 });
      T.vid(D * 0.13, function () { if (m.gnista) m.gnista.slut = 1; });
      T.vid(D * 0.17, function () { m.hammare = 0; m.smedjaBort = 1; if (m.glod) { m.glod.slocknar = 1; } });
      // varvet
      if (T.portratt) T.vid(D * 0.24, function () { T.kamera({ x: 3200 + 60, y: 260, b: 760, h: 760 }, false, 1.5); });
      T.vid(D * 0.31, function () { T.fast(m.angare); m.angare = null; T.fast(m.vagor); });
      T.svamp(2, [700, 380, 440, 420, 730, 490, 440, 560, 730, 610, 60, 610, 400, 700, 30, 770, 380, 850, 50, 930], D * 0.32, D * 0.16, 170, { kraft: 0.86 });
      // golvet
      T.svamp(2, [1560, 90, 1000, 70, 420, 60, 80, 210], D * 0.5, D * 0.08, 150, { kraft: 0.8 }); T.svamp(2, [60, 940, 330, 970, 470, 975], D * 0.57, D * 0.03, 120, { kraft: 0.8, syns: false }); T.svamp(2, [1540, 180, 1530, 420, 1535, 700, 1500, 960], D * 0.575, D * 0.06, 170, { kraft: 0.84 });
      T.rita(2, G(121, function (P) { grans(P, GRANS2); }), D * 0.6, D * 0.09, 0, { tyst: true });
      // människorna, en i taget
      if (T.portratt) T.vid(D * 0.62, function () { T.kamera({ x: 3200 + 440, y: 420, b: 760, h: 580 }, false, 1.8); });
      var ord = [4, 0, 8, 13, 6, 2, 10, 14, 3, 11, 7, 1, 12];
      ord.forEach(function (n, k) { var f = FOLK[n], t = D * (0.68 + 0.3 * k / ord.length); T.vid(t, function () { T.fast(m.folk[n]); m.folk[n] = null; }); T.svamp(2, [f[0] - 26, f[1] - 96 * f[3], f[0] + 22, f[1] - 60, f[0] - 18, f[1] - 30, f[0] + 20, f[1] + 2], t + 0.02, D * 0.03, 78, { kraft: 0.9, syns: k < 5 }); });
    } },
    { id: 'intro_10', kam: { x: 3200 + 300, y: 230, b: 1200, h: 760 }, kamP: { x: 3200 + 480, y: 380, b: 640, h: 560 }, gor: function (T, D) {
      // marskalken och pojken försvinner utan ett ord
      T.vid(0.1, function () { if (m.son) { T.fast(m.son); m.son = null; } });
      T.svamp(2, [1180, 500, 1420, 520, 1170, 600, 1430, 690, 1160, 760, 1430, 830, 1160, 900, 1420, 960], 0.2, D * 0.16, 170, { kraft: 0.88 });
      T.rita(2, G(130, function (P) { jarnvagBit(P, 1130, 1470); }), D * 0.17, D * 0.05, 0, { tyst: true });
      m.stanna = 1;                                          // tåget kommer in och går allt långsammare
      T.sprite({ panel: 2, x: 0, y: 0, b: 1, h: 1, n: 1, rita: function () {}, uppd: function (sp) { m.lapp && (m.lapp.x = m.tagX + 236, m.lapp.y = ralsY(m.tagX + 236) - 92); } });
      T.vid(D * 0.2, function () { m.lapp = T.sprite({ panel: 2, x: m.tagX + 236, y: 560, b: 170, h: 96, ox: 20, oy: 92, fro: 131, fart: 3, z: 6, dur: 1.2, rita: function (P) { P.farg('gul').bredd(4.4).tryck(0.88).poly([20, 90, 24, 58]).poly([10, 14, 150, 8, 154, 54, 14, 60], true); P.bredd(5).text(Txt('SÅLD'), 28, 24, 26); } }); });
      T.rita(2, G(132, function (P) { P.farg('vit').bredd(5).tryck(0.86).text(Txt('SKULDER:'), 500, 262, 34); }), D * 0.26, D * 0.08);
      T.rita(2, G(133, function (P) { var x = 500 + Kr.textbredd(Txt('SKULDER:'), 34) + 12; P.farg('gul').bredd(5.5).tryck(0.92).text('1', x, 260, 38); var s = ''; for (var i = 0; i < 27; i++) s += '0'; P.text(s, x + 20, 260, 38, 1.2); }), D * 0.34, D * 0.3);
      // sedan tas spåren upp
      for (var i = 0; i < 9; i++) (function (i) { var x = 1560 - i * 62; T.svamp(2, [x, ralsY(x) - 4, x - 54, ralsY(x - 54) + 12], D * (0.72 + i * 0.022), D * 0.02, 74, { kraft: 0.94, syns: false }); T.vid(D * (0.72 + i * 0.022), function () { L(T).klick(1.4); }); })(i);
      for (i = 0; i < 4; i++) (function (i) { var x = 460 + i * 50; T.svamp(2, [x, ralsY(x) - 4, x + 44, ralsY(x + 44) + 12], D * (0.76 + i * 0.03), D * 0.02, 74, { kraft: 0.94, syns: false }); })(i);
      T.vid(D * 0.98, function () { L(T).klocka(0.7); });
    } },
    { id: 'intro_11', kam: { x: 1600 + 90, y: 20, b: 1470, h: 970 }, kamP: { x: 1600 + 330, y: 70, b: 900, h: 900 }, tid: 2.4, gor: function (T, D) {
      m.stilla = 1; if (m.gnista) m.gnista.slut = 1;
      T.vid(D * 0.2, function () { [m.br, m.ar, m.ur, m.pa, m.bo, m.ch].forEach(function (e) { e.fast(); });[m.bat, m.bat2, m.bat3].forEach(function (b) { b && T.fast(b); }); });
      T.svamp(1, [70, 90, 800, 110, 1530, 95, 1540, 280, 800, 290, 70, 270, 60, 470, 800, 480, 1540, 470, 1540, 670, 800, 670, 60, 660, 70, 860, 800, 880, 1520, 860], D * 0.2, D * 0.58, 235, { kraft: 1.25 });
      T.rita(1, G(140, floder), D * 0.8, D * 0.2, 1); T.rita(1, G(141, kusten), D * 0.8, D * 0.18, 1, { tyst: true });
    } },
    { id: 'krig_prolog_1', kam: { x: 1600 + 330, y: 20, b: 1010, h: 700 }, kamP: { x: 1600 + 385, y: 30, b: 680, h: 660 }, tid: 3, gor: function (T, D) {
      T.rita(1, G(150, function (P) { P.farg('gul').bredd(5.5).tryck(0.9).text(Txt('NOVEMBER'), 400, 40, 34).text('1864', 400, 92, 34); }), 0.3, D * 0.13);
      T.rita(1, G(153, function (P) { ansprak(P); }), D * 0.3, D * 0.22, 0, { tyst: true });
      T.rita(1, G(151, function (P) { P.farg('rod').bredd(6).prick(ASU[0], ASU[1], 9).ring(ASU[0], ASU[1], 17); P.bredd(4.6).text('ASUNCIÓN', ASU[0] - 34 - Kr.textbredd('ASUNCIÓN', 24), ASU[1] - 12, 24); P.farg('vit').bredd(4.6).tryck(0.76).text('PARAGUAY', 788, 216, 21).text(Txt('BRASILIEN'), 1030, 296, 34).text('ARGENTINA', 420, 590, 34).text('URUGUAY', 818, 800, 26).tryck(0.6).text('BOLIVIA', 372, 176, 26); }), D * 0.08, D * 0.24, 0, { tyst: true });
      var led = Kr.mjuk(PARAGUAYFL.slice()).slice(), n = led.length / 2; function pa(u) { u = Math.max(0, Math.min(1, u)); var i = Math.min(n - 1, Math.round((1 - u) * (n - 1))); return [led[2 * i], led[2 * i + 1]]; }     // 0 = Corrientes, 1 = norrut
      var t0 = T.tid + D * 0.14, uA = 0.32, mote = 0.7;
      function bat(farg, z) { return T.sprite({ panel: 1, x: 0, y: 0, s: farg === 'rod' ? 0.34 : 0.4, b: 270, h: 134, ox: 135, oy: 112, fro: 160 + z, fart: 6, z: 5 + z, skarpa: 0.6, rita: function (P, i) { P.bredd(9); angaren(P, i, farg); } }); }
      m.ol = bat('vit', 0); m.ta = bat('rod', 1); m.ta.a = 0; m.ol.a = 0;
      m.ol.uppd = function (sp) { var t = (T.tid - t0) / D, u; if (t < 0.42) u = 0.02 + (mote - 0.02) * mj(t / 0.42); else if (t < 0.52) u = mote; else u = mote + (uA - mote) * mj((t - 0.52) / 0.28); var p = pa(u); sp.x = p[0] - 6; sp.y = p[1]; sp.a = Math.min(1, Math.max(0, t * 9)); sp.spegel = t > 0.5; };
      m.ta.uppd = function (sp) { var t = (T.tid - t0) / D, u; if (t < 0.24) u = uA; else if (t < 0.48) u = uA + (mote - 0.075 - uA) * mj((t - 0.24) / 0.24); else if (t < 0.54) u = mote - 0.075; else u = mote - 0.075 + (uA - 0.06 - mote + 0.075) * mj((t - 0.54) / 0.28); var p = pa(u); sp.x = p[0] + 8; sp.y = p[1] + 6; sp.a = Math.min(1, Math.max(0, (t - 0.18) * 9)); sp.spegel = t > 0.52; };
      T.vid(D * 0.16, function () { L(T).vissla(0.5); }); T.vid(D * 0.64, function () { L(T).slag(); T.dammoln(1, pa(mote)[0], pa(mote)[1], 40, 40); });
      T.rita(1, G(152, function (P) { P.farg('rod').bredd(5).tryck(0.86); var a = pa(mote); P.ring(a[0], a[1] - 6, 46, 36); }), D * 0.62, 0.6);
      T.vid(D * 0.99, function () { L(T).klocka(1); });
    } }
  ];
  return R;
};
function fadernVid(P) { fadern(P); }
function skak(e, T) { var x0 = e.x, t0 = T.tid; T.vid(0, function s() { var t = T.tid - t0; e.x = x0 + 13 * Math.sin(t * 46) * Math.exp(-t * 6); if (t < 0.7) T.vid(0.016, s); else e.x = x0; }); }
function jarnvagBit(P, a, b) { P.farg('vit').bredd(5).tryck(0.84); var q = [], q2 = [], x; for (x = b; x >= a; x -= 16) { q.push(x, ralsY(x)); q2.push(x, ralsY(x) + 10); } P.poly(q).bredd(3.6).tryck(0.66).poly(q2).bredd(4).tryck(0.55); for (x = b; x > a; x -= 25) P.linje(x, ralsY(x) - 3, x - 5, ralsY(x) + 17); }
function korTag(T, m, sp, dt, L) {
  // fram och tillbaka mellan stationen vid varvet och kullarna; i slutet rullar det ut
  if (m.stanna) {
    var mal = 700; if (!m.stannar) { m.stannar = 1; if (m.tagX > 1250 || m.tagX < mal + 40) m.tagX = Math.max(m.tagX, 1330); m.fart = 120; }
    m.fart = Math.max(0, Math.min(120, (m.tagX - mal) * 0.32)); if (m.tagX - mal < 3) m.fart = 0; m.tagX -= m.fart * dt;
  } else if (m.vila > 0) { m.vila -= dt; if (m.vila <= 0) m.bak = !m.bak; }
  else { m.tagX += (m.bak ? 1 : -1) * m.fart * dt; if (!m.bak && m.tagX < 470 && m.fart) { m.vila = 1.4; } if (m.bak && m.tagX > 1660) { m.vila = 1.2; } }
  var x = m.tagX, ya = ralsY(x + 60), yb = ralsY(x + 380); sp.x = x; sp.rot = Math.atan2(yb - ya, 320); sp.y = ralsY(x + 10) + 1; sp.syns = x < 1640; sp.fart = m.stanna ? Math.max(0.6, m.fart / 14) : m.vila > 0 ? 0.8 : 9;
  m.puls += dt * m.fart / 62; if (m.puls > 1 && x < 1600 && !(m.vila > 0)) { m.puls = 0; L.tuff(m.stanna ? 0.7 : 0.5); }
}
function gnista(T, m, L) {
  var u = 0, vila = 0.3; return T.sprite({ panel: 2, x: 0, y: 0, b: 1, h: 1, n: 1, z: 6, rita: function () {}, uppd: function (sp, t, dt) { if (sp.slut) return; if (vila > 0) { vila -= dt; if (vila <= 0) { u = 0; if (!m.stanna) L.telegraf(0.55); } return; } u += dt * 3.4; if (u >= STOLPAR.length - 1) { vila = m.stanna ? 1e9 : 3.6; } }, sagt: function (c, sp) { if (vila > 0 || sp.slut) return; var i = Math.min(STOLPAR.length - 2, u | 0), p = tradPunkt(i, u - i); c.strokeStyle = F.gul; c.lineCap = 'round'; for (var k = 0; k < 7; k++) { var a = k / 7 * 6.283 + u * 5, r = 6 + (k % 2) * 7; c.globalAlpha = 0.9; c.lineWidth = 2.2; c.beginPath(); c.moveTo(p[0] - 16 + 4 * Math.cos(a), p[1] + 4 * Math.sin(a)); c.lineTo(p[0] - 16 + r * Math.cos(a), p[1] + r * Math.sin(a)); c.stroke(); } c.globalAlpha = 1; } });
}
function glod(T) {
  var g = T.sprite({ panel: 2, x: 1219, y: 514, b: 180, h: 130, ox: 90, oy: 124, fro: 77, fart: 8, z: 1, rita: function (P) { P.farg('orange').sida([62, 122, 62, 72, 78, 52, 102, 52, 118, 72, 118, 122], -0.7, 0.62, 14); P.farg('gul').sida([74, 122, 74, 88, 90, 74, 106, 88, 106, 122], 0.6, 0.6, 10); P.farg('orange').bredd(4).tryck(0.6).kurva([50, 124, 30, 116, 8, 120]).kurva([126, 124, 150, 118, 170, 122]); }, uppd: function (sp, t, dt) { if (sp.slocknar) { sp.a = Math.max(0, sp.a - dt * 0.9); return; } sp.a = 0.82 + 0.18 * Math.sin(t * 9) * Math.sin(t * 5.3); },
    sagt: function (c, sp) { var gr = c.createRadialGradient(1219, 478, 4, 1219, 478, 170); gr.addColorStop(0, 'rgba(255,160,70,' + 0.26 * sp.a + ')'); gr.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = gr; c.fillRect(1040, 308, 360, 330); } });
  return g;
}
function hammare(T, m, L) { T.vid(1.15, function h() { if (!m.hammare) return; L.stad(0.42); T.vid(1.15, h); }); }

// ═════════ Stationen efter kriget: en bild på slutskärmen ═════════
function perrongFolk(P) { [[960, 'man'], [1024, 'kvinna'], [1078, 'barn'], [1138, 'kanna'], [1204, 'gammal'], [1270, 'man'], [1340, 'kvinna'], [622, 'kvinna'], [562, 'barn'], [498, 'man'], [430, 'kanna'], [366, 'barn'], [306, 'smed'], [238, 'kvinna']].forEach(function (f, i) { var x = f[0], y = 662 + (i % 3) * 7, h = f[1] === 'barn' ? 92 : 158; P.rensa([x - 17, y - h, x + 17, y - h, x + 27, y - 2, x - 27, y - 2]); manniska(P, x, y, f[1], 1.58); }); }
function skylt(P, x, y, t, h, vanster) { var b = Kr.textbredd(t, h) / 2, k = vanster ? -1 : 1, u = y - 96 - h - 22, n = y - 96, q = [x - k * (b + 14), u, x + k * (b + 12), u - 1, x + k * (b + 38), (u + n) / 2, x + k * (b + 12), n - 1, x - k * (b + 14), n]; P.rensa(q).farg('vit').bredd(4.6).tryck(0.84).linje(x, y, x, n).poly(q, true); P.farg('gul').bredd(4.4).tryck(0.92).text(t, x - b, u + 11, h).farg('vit'); }
function sparBojt(P, q, w0, w1) { var k = Kr.mjuk(q), n = k.length / 2, a = [], b = [], i; P.farg('vit'); for (i = 0; i < n; i++) { var j = Math.min(n - 1, i + 1), v = i < n - 1 ? Math.atan2(k[2 * j + 1] - k[2 * i + 1], k[2 * j] - k[2 * i]) : v0, w = w0 + (w1 - w0) * i / n, v0 = v; a.push(k[2 * i] - Math.sin(v) * w, k[2 * i + 1] + Math.cos(v) * w * 0.75); b.push(k[2 * i] + Math.sin(v) * w, k[2 * i + 1] - Math.cos(v) * w * 0.75); if (i % 3 === 1) { P.bredd(4.6).tryck(0.55).linje(k[2 * i] - Math.sin(v) * w * 1.4, k[2 * i + 1] + Math.cos(v) * w * 1.05, k[2 * i] + Math.sin(v) * w * 1.4, k[2 * i + 1] - Math.cos(v) * w * 1.05); } } P.bredd(5).tryck(0.88).poly(a).poly(b); }
// Flickan från sjukhuset i Piribebuy, på perrongen i det mildare slutet (om sjukhuset tömdes)
function flickan(P) {
  var x = 566, y = 662; P.rensa([x - 25, y - 120, x + 25, y - 120, x + 34, y - 2, x - 34, y - 2]); P.vid(x, y, 1.95).farg('vit').bredd(3.8).tryck(0.93);
  P.ring(0, -52, 8, 8.5).poly([-6, -43, -13, -13, 13, -13, 6, -43]).linje(-4, -13, -5, 0).linje(4, -13, 5, 0).linje(-7, -38, -14, -25).linje(7, -38, 14, -25);
  P.bredd(3).kurva([-7, -51, -13, -41, -11, -30]).kurva([7, -51, 13, -41, 11, -30]); P.vid(0, 0, 1);
}
// Efter genombrottet vid Cerro Corá: inget eget slut, bara klassrummet med en tom bänk och dörren på glänt
function tomtRum(P) {
  P.bredd(6).tryck(0.8).linje(90, 772, 1150, 772).linje(1392, 772, 1520, 772);            // golvet
  P.bredd(3).tryck(0.4).linje(90, 752, 1150, 752);
  P.bredd(5).tryck(0.72).poly([210, 250, 470, 250, 470, 520, 210, 520], true);           // fönstret
  P.bredd(3.2).tryck(0.55).linje(340, 250, 340, 520).linje(210, 385, 470, 385).linje(196, 534, 484, 534);
}
function bank(P) {                                                                          // skolbänken från sidan: sits till vänster, pulpet till höger
  P.bredd(6).tryck(0.88).linje(694, 556, 884, 538);                                         // den lutande skivan
  P.bredd(5).tryck(0.8).linje(880, 540, 880, 772).linje(716, 554, 716, 772).linje(716, 640, 880, 640);
  P.bredd(3.4).tryck(0.55).linje(716, 600, 880, 596);
  P.bredd(5.5).tryck(0.85).linje(528, 652, 696, 652);                                       // sitsen
  P.bredd(5).tryck(0.8).linje(548, 652, 532, 530).linje(556, 652, 556, 772).linje(676, 652, 676, 772);
  P.bredd(4).tryck(0.65).linje(556, 742, 880, 742).linje(520, 536, 546, 532);
  P.skugga([500, 790, 930, 790, 910, 806, 520, 806], 0.02, 7, 0.4, 3.4);
}
function dorr(P) {
  P.bredd(6).tryck(0.85).poly([1150, 772, 1150, 250, 1392, 250, 1392, 772]);              // karmen
  P.bredd(5).tryck(0.8).poly([1392, 258, 1296, 292, 1296, 806, 1392, 772], true);         // dörrbladet, på glänt
  P.bredd(3.4).tryck(0.55).poly([1376, 300, 1312, 320, 1312, 500, 1376, 486], true).poly([1376, 530, 1312, 544, 1312, 760, 1376, 734], true);
  P.ring(1310, 548, 6);
}
function ljusstrimma(P) {
  P.farg('gul').bredd(4).tryck(0.5);
  var i; for (i = 0; i < 10; i++) P.linje(1160 + i * 14.4, 782, 900 + i * 37.8, 944);
  P.bredd(5).tryck(0.6).linje(1156, 780, 1290, 780);
  P.farg('vit');
}
Kr.STATION = {
  exil: function (T) {
    T.rita(0, G(40, tomtRum), 0.3, 2.2); T.rita(0, G(41, dorr), 2.2, 2.2); T.rita(0, G(42, bank), 4.2, 2.8); T.rita(0, G(43, ljusstrimma), 7.2, 1.8, 0, { tyst: true });
  },
  svard: function (T) { T.rita(0, G(20, function (P) { spar(P, 640, 990); }), 3, 2.6); T.vid(5.4, function () { rok(T, 0, function () { return [800, 400]; }, { takt: 0.42, vind: 12, stor: 60, upp: 60, liv: 3.4 }); }); T.vid(5.6, function () { lampa(T); }); T.rita(0, G(23, function (P) { gras(P, [[420, 790, 24], [1190, 800, 26]]); }), 5, 0.6, 0, { tyst: true }); },
  bordet: function (T) {
    T.rita(0, G(20, function (P) { spar(P, 640, 716); sparBojt(P, [770, 722, 700, 772, 520, 806, 300, 806, 60, 790], 34, 30); sparBojt(P, [788, 728, 740, 820, 600, 920, 470, 996], 40, 62); sparBojt(P, [812, 728, 860, 820, 1000, 920, 1130, 996], 40, 62); sparBojt(P, [830, 722, 900, 772, 1080, 806, 1300, 806, 1540, 790], 34, 30); }), 3, 3);
    T.rita(0, G(24, function (P) { skylt(P, 214, 990, 'LA PAZ', 28, true); skylt(P, 728, 994, 'LIMA', 26, true); skylt(P, 872, 994, 'RIO', 26); skylt(P, 1366, 990, 'BUENOS AIRES', 28); }), 5.6, 2.2); T.vid(5.4, function () { rok(T, 0, function () { return [800, 400]; }, { takt: 0.5, vind: 14, stor: 56, upp: 56 }); lampa(T); });
  },
  folket: function (T) { T.rita(0, G(20, function (P) { spar(P, 640, 990); }), 3, 2.4); T.rita(0, G(25, perrongFolk), 4.6, 2.6); T.rita(0, G(26, function (P) { hona(P, 1120, 762, 1.5); hona(P, 1216, 812, 1.75); hona(P, 460, 780, 1.6); hona(P, 556, 836, 1.8); hona(P, 366, 822, 1.5); }), 6.6, 1.4); T.rita(0, G(27, function (P) { gras(P, [[330, 850, 28], [1290, 850, 30], [1000, 900, 26]]); }), 7, 0.6, 0, { tyst: true }); T.vid(6, function () { rok(T, 0, function () { return [800, 400]; }, { takt: 0.8, vind: 10, stor: 50, upp: 44 }); }); },
  mildare: function (T, opt) {
    if (opt && opt.flicka) T.rita(0, G(29, flickan), 8.2, 1.5);
    T.rita(0, G(20, function (P) { spar(P, 640, 790, { trasig: true }); }), 3, 1.6); T.rita(0, G(21, trasigt), 4.4, 1.4); T.rita(0, G(22, function (P) { gras(P, [[560, 850, 34], [990, 890, 34], [470, 790, 26], [1100, 800, 28]]); }), 5, 0.9, 0, { tyst: true });
    T.rita(0, G(28, function (P) { P.farg('gul').bredd(7).tryck(0.95).poly([640, 812, 960, 816, 966, 842, 634, 838], true); P.skugga([640, 814, 960, 818, 964, 840, 636, 836], 0.02, 6, 0.7, 4.4); P.farg('vit').bredd(5.5).tryck(0.9).linje(1010, 846, 1090, 792).poly([1078, 772, 1108, 812, 1086, 828, 1056, 788], true); }), 6.4, 1.8);
  },
  historia: function (T) {
    T.rita(0, G(20, function (P) { spar(P, 640, 790, { trasig: true }); }), 3, 1.6); T.rita(0, G(21, trasigt), 4.4, 1.6); T.rita(0, G(22, function (P) { gras(P, [[600, 850, 34], [742, 818, 26], [838, 840, 30], [990, 860, 36], [690, 930, 40], [880, 940, 38], [1080, 800, 26], [500, 780, 26], [780, 900, 30], [420, 880, 30], [1190, 880, 34], [930, 800, 24]]); }), 5.4, 1.4);
  }
};
function lampa(T) { T.sprite({ panel: 0, x: 0, y: 0, b: 1, h: 1, n: 1, z: 2, rita: function () {}, sagt: function (c, sp, t) { var a = 0.4 + 0.05 * Math.sin(t * 7), g = c.createRadialGradient(800, 486, 3, 800, 486, 150); g.addColorStop(0, 'rgba(255,226,140,' + a + ')'); g.addColorStop(0.3, 'rgba(255,214,120,' + a * 0.3 + ')'); g.addColorStop(1, 'rgba(255,210,110,0)'); c.fillStyle = g; c.fillRect(640, 330, 320, 320); } }); }
Kr.stationen = stationen;
})();
