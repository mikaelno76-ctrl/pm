/* Fälttåget – kritan. En ritmotor som får kritteckningar att rita sig själva på en
   svart tavla: strecken fastnar i tavlans korn, damm faller från spetsen, svampen
   lämnar spår och tavlan torkar långsamt efter den. Scenerna finns i ft_krita_scener.js.

   Begrepp:
   - Penna (Kr.penna): samlar streck. Alla mått är i tavlans egna enheter.
   - Tavla (Kr.tavla): flera paneler i rad, 1600 × 1000 enheter var, en kamera, levande
     figurer (sprites), damm, svamp och ljud. Tiden stegas med steg(dt), så att allt går
     att pröva bild för bild i test. */
(function () {
'use strict';
var FT = window.FT = window.FT || {}, Kr = FT.Krita = {};
var PB = 1600, PH = 1000;                    // en panels bredd och höjd
Kr.PB = PB; Kr.PH = PH;
Kr.F = { vit: '#f4f1e7', bla: '#9ccbe6', rod: '#ec7259', gron: '#a0d29d', gul: '#f3dd86', orange: '#f7a553', gra: '#aeb3ab' };

// ═════════ Slump och korn ═════════
function rng(a) { a = a >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
Kr.rng = rng;
var KN = 512, korn = null;
function gorKorn() {
  if (korn) return korn;
  var r = rng(77), n = KN * KN, a = new Float32Array(n), b = new Float32Array(n), i, x, y;
  for (i = 0; i < n; i++) a[i] = r();
  // två storlekar på kornen: skifferns fina prickar och större ojämnheter
  function mjuk(src, dst, d) { for (y = 0; y < KN; y++) for (x = 0; x < KN; x++) { var s = 0, k = 0; for (var j = -d; j <= d; j++) for (var q = -d; q <= d; q++) { s += src[((y + j) & (KN - 1)) * KN + ((x + q) & (KN - 1))]; k++; } dst[y * KN + x] = s / k; } }
  mjuk(a, b, 1); var c = new Float32Array(n); mjuk(a, c, 4);
  korn = new Uint8Array(n);
  for (i = 0; i < n; i++) korn[i] = Math.max(0, Math.min(255, 255 * (0.5 + (a[i] - 0.5) * 0.5 + (b[i] - 0.5) * 1.5 + (c[i] - 0.5) * 2.6)));
  return korn;
}

// ═════════ Penna: samlar streck ═════════
// Ett streck: { p: [x, y, …], L: längder, len, w: bredd, c: färg, t: tryck, sida: bred kritsida }
Kr.penna = function (fro, opt) {
  opt = opt || {};
  var r = rng(fro || 1), P = { s: [] }, st = { w: 5, c: Kr.F.vit, t: 0.78, sida: false }, dx = 0, dy = 0, sk = 1, sp = 1, dalt = opt.dalt == null ? 1 : opt.dalt;
  P.rnd = r;
  P.farg = function (c) { st.c = Kr.F[c] || c; return P; };
  P.bredd = function (w) { st.w = w; return P; };
  P.tryck = function (t) { st.t = t; return P; };
  P.vid = function (x, y, s, spegel) { dx = x; dy = y; sk = s == null ? 1 : s; sp = spegel ? -1 : 1; return P; };
  function lagg(q, extra) {
    if (q.length < 4) q = [q[0], q[1], q[0] + 0.6, q[1] + 0.6];
    var p = new Array(q.length), L = [0], len = 0, i;
    // darr på handen: långsamt brus längs strecket
    var fa = r() * 9, fb = r() * 9, n = q.length / 2;
    for (i = 0; i < n; i++) {
      var x = q[2 * i] * sp * sk + dx, y = q[2 * i + 1] * sk + dy;
      if (i) len += Math.hypot(x - ox, y - oy);
      var ox = x, oy = y, a = dalt * Math.min(1.9, 0.5 + n * 0.09);
      p[2 * i] = x + a * (Math.sin(fa + len * 0.021) + 0.5 * Math.sin(fb + len * 0.063)); p[2 * i + 1] = y + a * (Math.cos(fb + len * 0.024) + 0.5 * Math.sin(fa * 2 + len * 0.057));
      L[i] = len;
    }
    for (len = 0, i = 1; i < n; i++) { len += Math.hypot(p[2 * i] - p[2 * i - 2], p[2 * i + 1] - p[2 * i - 1]); L[i] = len; }
    var s = { p: p, L: L, len: Math.max(len, 1), w: st.w * (extra && extra.fast ? 1 : Math.max(0.55, Math.min(1, sk))), c: st.c, t: st.t, sida: !!(extra && extra.sida) };
    P.s.push(s); return P;
  }
  function tata(q, steg) {                    // fler punkter på raka streck, så att handen hinner darra
    var ut = [q[0], q[1]];
    for (var i = 2; i < q.length; i += 2) { var ax = q[i - 2], ay = q[i - 1], bx = q[i], by = q[i + 1], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(d / (steg || 16))); for (var k = 1; k <= n; k++) ut.push(ax + (bx - ax) * k / n, ay + (by - ay) * k / n); }
    return ut;
  }
  P.linje = function (x1, y1, x2, y2) { return lagg(tata([x1, y1, x2, y2])); };
  P.poly = function (q, stangd) { q = q.slice(); if (stangd) q.push(q[0], q[1]); return lagg(tata(q)); };
  P.kurva = function (q, stangd) { return lagg(Kr.mjuk(q, stangd)); };
  P.ring = function (x, y, rx, ry, a0, a1) {
    ry = ry == null ? rx : ry; a0 = a0 == null ? -1.9 + r() * 0.5 : a0; a1 = a1 == null ? a0 + 6.45 : a1;
    var n = Math.max(6, Math.round(Math.abs(a1 - a0) * Math.max(rx, ry) / 9)), q = [];
    for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; q.push(x + rx * Math.cos(a), y + ry * Math.sin(a)); }
    return lagg(q);
  };
  P.prick = function (x, y, rr) { rr = rr || 3; var q = []; for (var i = 0; i < 9; i++) { var a = i * 1.9, d = rr * (i / 9); q.push(x + d * Math.cos(a), y + d * Math.sin(a)); } return lagg(q); };
  // skrafferat fält (parallella streck som klipps mot en polygon)
  function klipp(poly, vink, gap, sida) {
    var ca = Math.cos(vink), sa = Math.sin(vink), n = poly.length / 2, i, u = [], min = 1e9, max = -1e9;
    for (i = 0; i < n; i++) { var x = poly[2 * i], y = poly[2 * i + 1], a = x * ca + y * sa, b = -x * sa + y * ca; u.push([a, b]); min = Math.min(min, b); max = Math.max(max, b); }
    var vand = false;
    for (var b0 = min + gap * (0.3 + r() * 0.4); b0 < max; b0 += gap * (0.8 + r() * 0.4)) {
      var tr = [];
      for (i = 0; i < n; i++) { var A = u[i], B = u[(i + 1) % n]; if ((A[1] <= b0) !== (B[1] <= b0)) tr.push(A[0] + (B[0] - A[0]) * (b0 - A[1]) / (B[1] - A[1])); }
      tr.sort(function (p, q) { return p - q; });
      for (i = 0; i + 1 < tr.length; i += 2) {
        var a0 = tr[i] + gap * 0.15 * r(), a1 = tr[i + 1] - gap * 0.15 * r(); if (a1 - a0 < 2) continue;
        if (vand) { var t = a0; a0 = a1; a1 = t; }
        lagg(tata([a0 * ca - b0 * sa, a0 * sa + b0 * ca, a1 * ca - b0 * sa, a1 * sa + b0 * ca]), { sida: sida });
      }
      vand = !vand;
    }
    return P;
  }
  P.skugga = function (poly, vink, gap, tryck, w) { var s = { w: st.w, t: st.t }; st.w = w || 3.4; st.t = tryck == null ? 0.42 : tryck; klipp(poly, vink == null ? -0.8 : vink, gap || 13); st.w = s.w; st.t = s.t; return P; };
  P.sida = function (poly, vink, tryck, w) { var s = { w: st.w, t: st.t }; st.w = w || 26; st.t = tryck == null ? 0.3 : tryck; klipp(poly, vink == null ? -0.5 : vink, st.w * 0.8 / Math.max(0.4, sk), true); st.w = s.w; st.t = s.t; return P; };
  P.bredsida = function (q, w, tryck) { var s = { w: st.w, t: st.t }; st.w = w; st.t = tryck == null ? 0.3 : tryck; lagg(Kr.mjuk(q), { sida: true, fast: true }); st.w = s.w; st.t = s.t; return P; };
  // sudda en yta innan man ritar framför något annat
  P.rensa = function (poly) { var q = poly.map(function (v, i) { return i % 2 ? v * sk + dy : v * sp * sk + dx; }); P.s.push({ rensa: q, p: [q[0], q[1], q[0] + 1, q[1]], L: [0, 1], len: 1, w: 1, c: st.c, t: 0 }); return P; };
  // handskriven text med versaler
  P.text = function (t, x, y, h, mellan) {
    var e = h / 7, xx = x;
    t.split('').forEach(function (ch) {
      if (ch === ' ') { xx += 3.4 * e; return; }
      var g = GL[ch]; if (!g) return;
      var sn = (r() - 0.5) * 0.35, sy = (r() - 0.5) * 0.35;
      g.d.forEach(function (d) { var q = []; for (var i = 0; i < d.length; i += 2) q.push(xx + d[i] * e + (7 - d[i + 1]) * e * (0.08 + sn * 0.1), y + (d[i + 1] + sy) * e); if (g.m) lagg(Kr.mjuk(q)); else lagg(tata(q)); });
      xx += (g.b + (mellan == null ? 1.7 : mellan)) * e;
    });
    P.slutX = xx; return P;
  };
  return P;
};
Kr.textbredd = function (t, h, mellan) { var e = h / 7, x = 0; t.split('').forEach(function (ch) { x += ch === ' ' ? 3.4 * e : GL[ch] ? (GL[ch].b + (mellan == null ? 1.7 : mellan)) * e : 0; }); return x; };
// mjuk kurva genom punkterna (Catmull-Rom)
Kr.mjuk = function (q, stangd) {
  var n = q.length / 2, ut = [], i, k;
  if (n < 3 && !stangd) { return q.slice(); }
  function P(i) { if (stangd) i = (i + n) % n; else i = Math.max(0, Math.min(n - 1, i)); return [q[2 * i], q[2 * i + 1]]; }
  var m = stangd ? n : n - 1;
  for (i = 0; i < m; i++) {
    var a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), st = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 11));
    for (k = 0; k < st; k++) { var t = k / st, t2 = t * t, t3 = t2 * t; for (var j = 0; j < 2; j++) ut.push(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)); }
  }
  var e = P(stangd ? 0 : n - 1); ut.push(e[0], e[1]);
  return ut;
};
// Bokstäver på ett rutnät 5 × 7 (m = mjuka kurvor)
var GL = (function () {
  function g(b, m, s) { return { b: b, m: m, d: s.split('|').map(function (d) { return d.trim().split(/[ ,]+/).map(Number); }) }; }
  return {
    A: g(5, 0, '0,7 2.5,0 5,7|0.9,4.6 4.1,4.6'), 'Å': g(5, 0, '0,7 2.5,0 5,7|0.9,4.6 4.1,4.6|2.5,-0.4 1.8,-1 2.5,-1.7 3.2,-1 2.5,-0.4'), B: g(4.4, 1, '0,0 0,3.5 0,7|0,0.1 3.2,0.3 3.6,1.9 2.6,3.2 0,3.4|0,3.4 3.6,3.7 4.2,5.3 3.2,6.8 0,7'),
    C: g(4.6, 1, '4.6,1.1 3,0 1,0.6 0,3.5 1,6.4 3,7 4.6,5.9'), D: g(4.8, 1, '0,0 0,3.5 0,7|0,0 3,0.4 4.8,3.4 3,6.6 0,7'), E: g(4, 0, '4,0 0,0 0,7 4,7|0,3.4 3.2,3.4'),
    F: g(4, 0, '4,0 0,0 0,7|0,3.4 3.2,3.4'), G: g(4.8, 1, '4.6,1.1 3,0 1,0.6 0,3.5 1,6.4 3,7 4.7,6 4.7,4 2.9,4'), H: g(4.6, 0, '0,0 0,7|4.6,0 4.6,7|0,3.5 4.6,3.5'), I: g(0.6, 0, '0.3,0 0.3,7'),
    J: g(3, 1, '3,0 3,3 2.9,5.4 1.6,7 0,6'), K: g(4.4, 0, '0,0 0,7|4.2,0 0,3.9|1.4,2.8 4.4,7'), L: g(3.8, 0, '0,0 0,7 3.8,7'), M: g(5.6, 0, '0,7 0.4,0 2.8,4.4 5.2,0 5.6,7'), N: g(4.8, 0, '0,7 0,0 4.8,7 4.8,0'),
    O: g(5, 1, '2.6,0 0.6,1 0,3.6 0.8,6.2 2.6,7 4.4,6 5,3.4 4.3,0.9 2.4,0'), 'Ó': g(5, 1, '2.6,0 0.6,1 0,3.6 0.8,6.2 2.6,7 4.4,6 5,3.4 4.3,0.9 2.4,0|2.2,-0.8 3.4,-2'), P: g(4.2, 1, '0,0 0,3.5 0,7|0,0.1 3.4,0.3 4.2,2 3.2,3.6 0,3.9'),
    R: g(4.4, 1, '0,0 0,3.5 0,7|0,0.1 3.2,0.3 4,1.9 3,3.5 0,3.7|1.8,3.7 3.2,5.2 4.4,7'), S: g(4.2, 1, '4,1 2.4,0 0.5,0.8 0.6,2.6 3.6,4.1 4.1,5.9 2,7 0,6.1'), T: g(4.6, 0, '0,0 4.6,0|2.3,0 2.3,7'),
    U: g(4.6, 1, '0,0 0,3.4 0.4,6 2.3,7 4.2,6 4.6,3.4 4.6,0'), V: g(4.8, 0, '0,0 2.4,7 4.8,0'), Y: g(4.6, 0, '0,0 2.3,3.5 4.6,0|2.3,3.5 2.3,7'), Z: g(4.4, 0, '0,0 4.4,0 0,7 4.4,7'),
    '0': g(4.4, 1, '2.3,0 0.5,1.2 0,3.6 0.7,6.1 2.3,7 3.9,5.9 4.4,3.4 3.8,1 2.1,0'), '1': g(1.8, 0, '0,1.6 1.8,0 1.8,7'), '4': g(4.2, 0, '3,0 0,4.6 4.2,4.6|3.1,2.8 3.1,7'), '6': g(4.2, 1, '3.6,0 1,2 0,4.6 1,6.8 3,6.9 4.2,5.2 3.2,3.5 1.2,3.6 0.1,5'),
    '8': g(4.2, 1, '3.8,1 2,0 0.4,1.4 1.6,3 3.6,4.2 4.1,6 2.1,7 0.2,5.8 0.9,4.2 3.2,2.8 3.9,1.2'), ':': g(0.6, 0, '0.2,2.2 0.4,2.5|0.2,5.4 0.4,5.7')
  };
})();

// ═════════ Kritan på tavlan ═════════
// Ritar ett streck från längd d0 till d1 på ett lager. Prickarna fastnar bara där kornet är högt.
var B1 = [], B2 = [];
function stampa(c, res, s, d0, d1, r) {
  if (s.rensa) { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.97; vag(c, s.rensa, 0, 0); c.fill(); c.restore(); return; }
  var K = korn, p = s.p, L = s.L, n = L.length, i = 1, d, steg = 0.95 / res, w = s.w * res, half = w * 0.5, m = Math.max(2, Math.round(w * (s.sida ? 0.62 : 1.0)));
  B1.length = 0; B2.length = 0;
  while (i < n - 1 && L[i] < d0) i++;
  // mjuk grund så att strecket hänger ihop
  if (!s.sida) { c.globalAlpha = 0.1 * s.t; c.strokeStyle = s.c; c.lineWidth = s.w * 0.75; c.lineCap = 'round'; c.beginPath(); var forsta = true; for (d = d0; d <= d1 + 0.01; d += 5) { var q = punkt(s, Math.min(d, d1)); if (forsta) { c.moveTo(q[0], q[1]); forsta = false; } else c.lineTo(q[0], q[1]); } var e = punkt(s, d1); c.lineTo(e[0], e[1]); c.stroke(); }
  for (d = d0; d < d1; d += steg) {
    while (i < n - 1 && L[i] < d) i++;
    var l0 = L[i - 1], l1 = L[i], k = l1 > l0 ? (d - l0) / (l1 - l0) : 0, x0 = p[2 * i - 2], y0 = p[2 * i - 1], x1 = p[2 * i], y1 = p[2 * i + 1], dl = l1 - l0 || 1;
    var x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, nx = -(y1 - y0) / dl, ny = (x1 - x0) / dl;
    var u = d / s.len, kant = Math.min(1, 0.72 + u * 6, 0.62 + (1 - u) * 5), tr = 255 * s.t * kant * (0.9 + 0.14 * Math.sin(d * 0.05 + s.len)), bb = half * (0.86 + 0.16 * Math.sin(d * 0.031 + s.p[0]));
    for (var j = 0; j < m; j++) {
      var o = s.sida ? (r() * 2 - 1) : (r() + r() - 1) * 1.06, px = (x * res + nx * o * bb + (r() - 0.5) * 1.3) | 0, py = (y * res + ny * o * bb + (r() - 0.5) * 1.3) | 0;
      var g = K[(py & 511) * 512 + (px & 511)], gr = s.sida ? tr : tr * (1.05 - 0.45 * o * o);
      if (g < gr) { if (g < gr * 0.72) B1.push(px, py); else B2.push(px, py); }
    }
  }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = s.c;
  c.globalAlpha = s.sida ? 0.5 : 0.92; for (i = 0; i < B1.length; i += 2) c.fillRect(B1[i], B1[i + 1], 1, 1);
  c.globalAlpha = s.sida ? 0.26 : 0.5; for (i = 0; i < B2.length; i += 2) c.fillRect(B2[i], B2[i + 1], 1, 1);
  c.restore(); c.globalAlpha = 1;
}
Kr.stampaAllt = function (c, streck, res) { gorKorn(); var r = rng(11); streck.forEach(function (s) { stampa(c, res, s, 0, s.len, r); }); };
function vag(c, q, ox, oy) { c.beginPath(); for (var i = 0; i < q.length; i += 2) { if (i) c.lineTo(q[i] - ox, q[i + 1] - oy); else c.moveTo(q[0] - ox, q[1] - oy); } c.closePath(); }
function punkt(s, d) {
  var L = s.L, n = L.length, i = 1; while (i < n - 1 && L[i] < d) i++;
  var l0 = L[i - 1], l1 = L[i], k = l1 > l0 ? Math.max(0, Math.min(1, (d - l0) / (l1 - l0))) : 0;
  return [s.p[2 * i - 2] + (s.p[2 * i] - s.p[2 * i - 2]) * k, s.p[2 * i - 1] + (s.p[2 * i + 1] - s.p[2 * i - 1]) * k];
}
function duk(b, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(b)); c.height = Math.max(1, Math.ceil(h)); return c; }

// ═════════ Tavlans yta ═════════
var ytan = null;
function gorYta() {
  if (ytan) return ytan;
  var S = 800, cv = duk(S, S), c = cv.getContext('2d'), im = c.createImageData(S, S), D = im.data, K = gorKorn(), r = rng(5), x, y, i;
  function brus(n, fro) { var q = rng(fro), a = []; for (var i = 0; i < n * n; i++) a.push(q()); return function (x, y) { var fx = x / S * n, fy = y / S * n, ix = fx | 0, iy = fy | 0, u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); function g(i, j) { return a[((iy + j) % n) * n + (ix + i) % n]; } return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v; }; }
  var b1 = brus(5, 1), b2 = brus(17, 2), b3 = brus(61, 3);
  for (y = 0; y < S; y++) for (x = 0; x < S; x++) { i = (y * S + x) * 4; var k = (b1(x, y) - 0.5) * 11 + (b2(x, y) - 0.5) * 7 + (b3(x, y) - 0.5) * 3 + (K[(y & 511) * 512 + (x & 511)] - 128) * 0.035; D[i] = 33 + k * 0.95; D[i + 1] = 45 + k; D[i + 2] = 41 + k * 0.95; D[i + 3] = 255; }
  c.putImageData(im, 0, 0);
  // gamla svampdrag
  c.lineCap = 'round';
  for (i = 0; i < 26; i++) { x = r() * S; y = r() * S; var a = (r() - 0.5) * 0.9, l = 160 + r() * 260; for (var o = -S; o <= S; o += S) for (var q = -S; q <= S; q += S) for (var j = 0; j < 7; j++) { c.strokeStyle = 'rgba(214,220,210,' + (0.006 + r() * 0.008) + ')'; c.lineWidth = 3 + r() * 9; c.beginPath(); c.moveTo(x + o, y + q + j * 9); c.quadraticCurveTo(x + o + l / 2 * Math.cos(a), y + q + j * 9 + l / 2 * Math.sin(a) - 26, x + o + l * Math.cos(a), y + q + j * 9 + l * Math.sin(a)); c.stroke(); } }
  return ytan = cv;
}
var svampStampel = null;
function gorStampel() {
  if (svampStampel) return svampStampel;
  var N = 128, cv = duk(N, N), c = cv.getContext('2d'), im = c.createImageData(N, N), r = rng(9), rad = [], x, y;
  for (y = 0; y < N; y++) rad.push(0.62 + 0.38 * r());
  for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var dx = (x - 63.5) / 63.5, dy = (y - 63.5) / 63.5, d = Math.pow(Math.pow(Math.abs(dx), 3) + Math.pow(Math.abs(dy), 3), 1 / 3), a = d > 1 ? 0 : Math.min(1, (1 - d) * 5) * rad[y] * (0.8 + 0.2 * r()); var i = (y * N + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 255; }
  c.putImageData(im, 0, 0);
  return svampStampel = cv;
}

// ═════════ Tavlan ═════════
Kr.tavla = function (cv, opt) {
  opt = opt || {};
  gorKorn(); gorYta(); gorStampel();
  var c = cv.getContext('2d'), T = { cv: cv, tid: 0, paneler: [], jobb: [], sprites: [], damm: [], handelser: [], aktiv: 0, svampar: [], lugn: !!opt.lugn, ljud: opt.ljud || null };
  var res = opt.res || 1.4, r = rng(4242), monster = null;
  T.res = res; T.sikt = { x: 0, y: 0, b: 100, h: 100 }; T.B = 100; T.H = 100; T.dpr = 1;
  T.kam = { x: PB / 2, y: PH / 2, s: 0.5 }; T.mal = null; T.dov = 0;
  T.panel = function (i) {
    var p = T.paneler[i]; if (p) return p;
    p = T.paneler[i] = { x0: i * PB, lager: [], vat: null };
    return p;
  };
  function lager(i, k) {
    var p = T.panel(i); if (p.lager[k]) return p.lager[k];
    var d = duk(PB * res, PH * res), x = d.getContext('2d'); x.scale(res, res);
    return p.lager[k] = { cv: d, c: x };
  }
  T.lager = lager;
  function vat(i) { var p = T.panel(i); if (!p.vat) { var d = duk(PB / 4, PH / 4), x = d.getContext('2d'); x.scale(0.25, 0.25); p.vat = { cv: d, c: x, m: 0 }; } return p.vat; }
  function handelse(t, f) { T.handelser.push({ t: T.tid + t, f: f }); T.handelser.sort(function (a, b) { return a.t - b.t; }); }
  T.vid = handelse;

  // Rita en grupp streck på en panel. dur = sekunder, k = lager (0 vanligt, 1 det som svampen inte tar)
  T.rita = function (i, streck, t0, dur, k, val) {
    val = val || {};
    var tot = 0; streck = streck.s || streck; streck.forEach(function (s) { tot += s.len + 26; });
    var j = { typ: 'rita', panel: i, mal: [lager(i, k || 0).c], res: res, serier: [streck], tot: tot, t0: T.tid + t0, dur: Math.max(0.001, dur), n: [0], s: [0], ox: 0, oy: 0, tyst: val.tyst, klar: val.klar };
    if (T.lugn) { j.t0 = T.tid; j.dur = 0.001; }
    T.jobb.push(j); return j;
  };
  // Levande figur: samma teckning i tre exemplar med lite olika darr
  T.sprite = function (o) {
    var b = o.b, h = o.h, sp = { panel: o.panel, x: o.x, y: o.y, s: o.s || 1, rot: 0, a: o.a == null ? 1 : o.a, b: b, h: h, ox: o.ox == null ? b / 2 : o.ox, oy: o.oy == null ? h : o.oy, bilder: [], fart: o.fart || 6, uppd: o.uppd, sagt: o.sagt, z: o.z || 0, syns: true, fas: r() * 9, mask: o.mask, u: 0 };
    var rr = Math.min(2.4, res * (o.skarpa || 1)), serier = [], mal = [], n = o.n || 3;
    for (var i = 0; i < n; i++) { var d = duk(b * rr, h * rr), x = d.getContext('2d'); x.scale(rr, rr); sp.bilder.push(d); mal.push(x); var P = Kr.penna((o.fro || 1) * 31 + i * 7, { dalt: o.dalt == null ? 0.8 : o.dalt }); o.rita(P, i, n); serier.push(P.s); }
    var tot = 0; serier[0].forEach(function (s) { tot += s.len + 26; });
    var j = { typ: 'rita', sprite: sp, panel: o.panel, mal: mal, res: rr, serier: serier, tot: tot, t0: T.tid + (o.t0 || 0), dur: Math.max(0.001, o.dur || 0.001), n: serier.map(function () { return 0; }), s: serier.map(function () { return 0; }), tyst: o.tyst, klar: o.klar };
    if (T.lugn) { j.t0 = T.tid; j.dur = 0.001; }
    if (!o.dur) j.tyst = true;
    T.jobb.push(j); T.sprites.push(sp); T.sprites.sort(function (a, b) { return a.z - b.z; });
    return sp;
  };
  T.bort = function (sp) { var i = T.sprites.indexOf(sp); if (i >= 0) T.sprites.splice(i, 1); };
  // Fäst en levande figur på tavlan, så att svampen kan ta den
  T.fast = function (sp) {
    if (!sp || T.sprites.indexOf(sp) < 0) return; var l = lager(sp.panel, 0).c;
    l.save(); placera(l, sp); if (sp.mask) { l.globalCompositeOperation = 'destination-out'; l.globalAlpha = 0.97; sp.mask.forEach(function (q) { vag(l, q, sp.ox, sp.oy); l.fill(); }); l.globalCompositeOperation = 'source-over'; } l.globalAlpha = sp.a; l.drawImage(sp.bilder[bildNr(sp)], -sp.ox, -sp.oy, sp.b, sp.h); l.restore(); T.bort(sp);
  };
  function placera(x, sp) { x.translate(sp.x, sp.y); if (sp.rot) x.rotate(sp.rot); x.scale(sp.s * (sp.spegel ? -1 : 1), sp.s); }
  function bildNr(sp) { return sp.bild != null ? sp.bild : Math.floor((T.lugn ? 0 : T.tid + sp.fas) * sp.fart) % sp.bilder.length; }
  // Svampen följer en väg. w = bredd, kraft = hur mycket som försvinner (resten blir en skugga)
  T.svamp = function (i, q, t0, dur, w, val) {
    val = val || {}; var p = Kr.mjuk(q), L = [0], len = 0; for (var k = 2; k < p.length; k += 2) { len += Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]); L.push(len); }
    var j = { typ: 'svamp', panel: i, st: { p: p, L: L, len: len }, t0: T.tid + t0, dur: Math.max(0.001, dur), d: 0, w: w || 130, kraft: val.kraft || 0.8, syns: val.syns !== false, klar: val.klar, ut: val.ut };
    if (T.lugn) { j.t0 = T.tid; j.dur = 0.001; j.syns = false; }
    T.jobb.push(j); return j;
  };
  T.dammoln = function (i, x, y, n, bredd) { if (T.lugn) return; for (var k = 0; k < n; k++) damma(i * PB + x + (r() - 0.5) * (bredd || 60), y + (r() - 0.5) * 30, 1.6, Kr.F.vit, 0.7); };
  function damma(x, y, liv, col, fart) { if (T.damm.length > 900) return; T.damm.push({ x: x, y: y, vx: (r() - 0.5) * 26 * (fart || 1), vy: 6 + r() * 26, l: liv * (0.6 + r() * 0.8), m: liv, c: col, s: 0.8 + r() * 1.5 }); }

  function rekt(m) {                          // hur en ruta (x, y, b, h) ska fylla sikten
    var S = T.sikt, s = Math.min(S.b / m.b, S.h / m.h); return { x: m.x + m.b / 2, y: m.y + m.h / 2, s: s };
  }
  T.kamera = function (m, direkt, tid) { T.malRuta = m; T.mal = rekt(m); T.malTid = tid || 2.4; if (direkt || T.lugn) { T.kam = { x: T.mal.x, y: T.mal.y, s: T.mal.s }; T.fran = null; } else { T.fran = { x: T.kam.x, y: T.kam.y, s: T.kam.s, t: T.tid }; } };
  T.storlek = function (B, H, dpr, sikt) {
    T.B = B; T.H = H; T.dpr = dpr; cv.width = Math.round(B * dpr); cv.height = Math.round(H * dpr); T.sikt = sikt;
    if (T.malRuta) { T.mal = rekt(T.malRuta); T.kam = { x: T.mal.x, y: T.mal.y, s: T.mal.s }; T.fran = null; }
  };

  // ───────── Ett steg i tiden ─────────
  T.steg = function (dt) {
    T.tid += dt;
    while (T.handelser.length && T.handelser[0].t <= T.tid) T.handelser.shift().f(T);
    var aktiv = 0, spets = null, svamp = 0; T.svampar.length = 0;
    for (var a = 0; a < T.jobb.length; a++) {
      var j = T.jobb[a]; if (T.tid < j.t0) continue;
      var u = Math.min(1, (T.tid - j.t0) / j.dur);
      if (j.typ === 'rita') {
        var malet = u >= 1 ? j.tot + 1 : (0.5 * u + 0.5 * (u * u * (3 - 2 * u))) * j.tot;
        for (var v = 0; v < j.mal.length; v++) {
          var ser = j.serier[v], kv = v ? malet * serLen(ser) / j.tot : malet;
          while (j.n[v] < ser.length) {
            var s = ser[j.n[v]], bas = j.bas ? j.bas[v] : 0, till = Math.min(s.len, kv - bas);
            if (till <= j.s[v]) break;
            if (!v && j.s[v] === 0 && !j.tyst && T.ljud) T.ljud.tick(s.sida ? 0.4 : 1);
            stampa(j.mal[v], j.res, s, j.s[v], till, r);
            if (!v && !j.tyst && u < 1) { var q = punkt(s, till), sp = j.sprite, wx = j.panel * PB + (sp ? sp.x + (q[0] - sp.ox) * sp.s : q[0]), wy = sp ? sp.y + (q[1] - sp.oy) * sp.s : q[1]; spets = [wx, wy]; if (r() < 0.85) damma(wx, wy, 0.9, s.c, 0.5); }
            j.s[v] = till;
            if (till >= s.len) { j.n[v]++; j.s[v] = 0; if (!j.bas) j.bas = j.mal.map(function () { return 0; }); j.bas[v] = bas + s.len + 26; } else break;
          }
        }
        if (j.sprite) j.sprite.u = u;
        if (u < 1 && !j.tyst) aktiv++;
      } else {
        var dm = (u * u * (3 - 2 * u)) * j.st.len, l = lager(j.panel, 0).c, vt = vat(j.panel), stamp = svampStampel, st = j.w * 0.12, pq;
        while (j.d < dm) {
          pq = punkt(j.st, j.d); var pn = punkt(j.st, Math.min(j.st.len, j.d + 4)), vk = Math.atan2(pn[1] - pq[1], pn[0] - pq[0]);
          l.save(); l.translate(pq[0], pq[1]); l.rotate(vk);
          l.globalCompositeOperation = 'destination-out'; l.globalAlpha = Math.min(1, 0.36 * j.kraft + 0.05); l.drawImage(stamp, -j.w * 0.35, -j.w / 2, j.w * 0.7, j.w);
          l.restore();
          vt.c.globalAlpha = 0.1; vt.c.save(); vt.c.translate(pq[0], pq[1]); vt.c.rotate(vk); vt.c.drawImage(stamp, -j.w * 0.4, -j.w / 2, j.w * 0.8, j.w); vt.c.restore(); vt.m = 1;
          if (r() < 0.25) damma(j.panel * PB + pq[0] + (r() - 0.5) * j.w * 0.6, pq[1] + j.w * 0.4 * (r() - 0.2), 1.3, Kr.F.vit, 0.8);
          j.d += st;
        }
        if (u < 1) { svamp = 1; if (j.syns) { pq = punkt(j.st, dm); T.svampar.push({ x: j.panel * PB + pq[0], y: pq[1], w: j.w, r: Math.sin(T.tid * 5) * 0.06 }); } }
      }
      if (u >= 1) { T.jobb.splice(a--, 1); if (j.sprite) j.sprite.klar = true; if (j.klar) j.klar(T); }
    }
    // tavlan torkar
    T.paneler.forEach(function (p) { if (p && p.vat && p.vat.m > 0.004) { p.vat.torka = (p.vat.torka || 0) + dt; if (p.vat.torka > 0.12) { var x = p.vat.c; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.045; x.fillRect(0, 0, p.vat.cv.width, p.vat.cv.height); x.restore(); p.vat.m *= 0.955; p.vat.torka = 0; } } });
    for (a = 0; a < T.sprites.length; a++) if (T.sprites[a].uppd) T.sprites[a].uppd(T.sprites[a], T.tid, dt);
    for (a = T.damm.length - 1; a >= 0; a--) { var d = T.damm[a]; d.l -= dt; if (d.l <= 0 || d.y > 1036) { T.damm.splice(a, 1); continue; } d.vy += 60 * dt; d.vx *= 1 - 1.2 * dt; d.x += d.vx * dt; d.y += d.vy * dt; }
    if (T.fran && T.mal) { var k = Math.min(1, (T.tid - T.fran.t) / T.malTid); k = k * k * k * (k * (6 * k - 15) + 10); T.kam.s = Math.exp(Math.log(T.fran.s) + (Math.log(T.mal.s) - Math.log(T.fran.s)) * k); T.kam.x = T.fran.x + (T.mal.x - T.fran.x) * k; T.kam.y = T.fran.y + (T.mal.y - T.fran.y) * k; if (k >= 1) T.fran = null; }
    T.ritar = aktiv; T.svampar.pa = svamp;
    if (T.ljud) T.ljud.lage(aktiv, svamp, dt);
  };
  function serLen(s) { if (s.tot) return s.tot; var t = 0; s.forEach(function (x) { t += x.len + 26; }); return s.tot = t; }
  T.klart = function () { return !T.jobb.length && !T.handelser.length; };

  // ───────── Bilden ─────────
  T.bild = function () {
    var K = T.kam, S = T.sikt, d = T.dpr, s = K.s, tx = S.x + S.b / 2 - K.x * s, ty = S.y + S.h / 2 - K.y * s, i, x0 = -tx / s, x1 = (T.B - tx) / s, tot = (opt.paneler || 3) * PB, p;
    c.setTransform(d, 0, 0, d, 0, 0);
    if (!opt.bar) { var vg = c.createLinearGradient(0, 0, 0, T.H); vg.addColorStop(0, '#2a2118'); vg.addColorStop(1, '#14100b'); c.fillStyle = vg; c.fillRect(0, 0, T.B, T.H); }
    c.setTransform(d * s, 0, 0, d * s, d * tx, d * ty);
    if (!opt.bar) ram(tot);
    c.save(); c.beginPath(); c.rect(0, 0, tot, PH); c.clip();
    for (i = Math.max(0, Math.floor(x0 / 800)); i * 800 < Math.min(tot, x1); i++) { c.drawImage(ytan, i * 800, 0, 800.6, 800.6); c.drawImage(ytan, 0, 0, 800, 200, i * 800, 800, 800.6, 200.6); }
    for (i = 0; i < T.paneler.length; i++) if ((p = T.paneler[i]) && p.x0 < x1 && p.x0 + PB > x0) {
      if (p.vat && p.vat.m > 0.004) { c.globalAlpha = 0.55; c.globalCompositeOperation = 'multiply'; c.drawImage(vatMork(p.vat), p.x0, 0, PB, PH); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      for (var k = p.lager.length - 1; k >= 0; k--) if (p.lager[k]) c.drawImage(p.lager[k].cv, p.x0, 0, PB, PH);
    }
    if (!opt.bar) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (i = 1; i * PB < tot; i++) { c.beginPath(); c.moveTo(i * PB, 0); c.lineTo(i * PB, PH); c.stroke(); } }
    T.sprites.forEach(function (sp) { if (!sp.syns || sp.a <= 0.003) return; var X = sp.panel * PB + sp.x; if (X + sp.b * sp.s * 1.5 < x0 || X - sp.b * sp.s * 1.5 > x1) return; if (sp.mask) { if (!monster) monster = c.createPattern(ytan, 'repeat'); c.globalAlpha = Math.min(1, sp.u * 1.4) * Math.min(1, sp.a * 1.5); c.fillStyle = monster; sp.mask.forEach(function (q) { c.save(); c.translate(sp.panel * PB, 0); placera(c, sp); vag(c, q, sp.ox, sp.oy); c.restore(); c.fill(); }); } c.save(); c.translate(sp.panel * PB, 0); placera(c, sp); c.globalAlpha = sp.a; c.drawImage(sp.bilder[bildNr(sp)], -sp.ox, -sp.oy, sp.b, sp.h); c.restore(); if (sp.sagt) { c.save(); c.translate(sp.panel * PB, 0); sp.sagt(c, sp, T.tid); c.restore(); } });
    c.restore();
    c.globalAlpha = 1;
    T.damm.forEach(function (q) { c.globalAlpha = Math.min(0.75, q.l); c.fillStyle = q.c; c.fillRect(q.x, q.y, q.s / Math.max(0.6, s), q.s / Math.max(0.6, s)); }); c.globalAlpha = 1;
    if (T.foremal) T.foremal(c, T);
    T.svampar.forEach(svampBild);
    // ljuset från fönstret och mörkret i kanterna
    c.setTransform(d, 0, 0, d, 0, 0);
    if (!opt.bar) {
      var lx = T.B * (0.62 + 0.03 * Math.sin(T.tid * 0.13)), g = c.createRadialGradient(lx, T.H * 0.22, 0, lx, T.H * 0.22, Math.max(T.B, T.H) * 0.75);
      g.addColorStop(0, 'rgba(255,232,186,.10)'); g.addColorStop(0.5, 'rgba(255,220,160,.03)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, T.B, T.H);
      g = c.createRadialGradient(T.B / 2, T.H * 0.42, Math.min(T.B, T.H) * 0.35, T.B / 2, T.H * 0.5, Math.max(T.B, T.H) * 0.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(6,5,3,.55)'); c.fillStyle = g; c.fillRect(0, 0, T.B, T.H);
    } else { g = c.createRadialGradient(T.B / 2, T.H * 0.45, Math.min(T.B, T.H) * 0.4, T.B / 2, T.H * 0.5, Math.max(T.B, T.H) * 0.66); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(6,5,3,.42)'); c.fillStyle = g; c.fillRect(0, 0, T.B, T.H); }
    if (T.dov > 0) { c.globalAlpha = T.dov; c.fillStyle = '#0b0906'; c.fillRect(0, 0, T.B, T.H); c.globalAlpha = 1; }
  };
  function vatMork(v) { if (!v.m2) v.m2 = duk(v.cv.width, v.cv.height); var x = v.m2.getContext('2d'); x.globalCompositeOperation = 'copy'; x.fillStyle = '#fff'; x.fillRect(0, 0, v.cv.width, v.cv.height); x.globalCompositeOperation = 'source-over'; if (!v.sv) { v.sv = duk(v.cv.width, v.cv.height); } var y = v.sv.getContext('2d'); y.globalCompositeOperation = 'copy'; y.drawImage(v.cv, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#4a5a56'; y.fillRect(0, 0, v.cv.width, v.cv.height); x.drawImage(v.sv, 0, 0); return v.m2; }
  function ram(tot) {
    var g;
    function list(x, y, b, h, vag) { g = vag ? c.createLinearGradient(0, y, 0, y + h) : c.createLinearGradient(x, 0, x + b, 0); g.addColorStop(0, '#7a5432'); g.addColorStop(0.25, '#5e3f24'); g.addColorStop(0.8, '#412a17'); g.addColorStop(1, '#25170c'); c.fillStyle = g; c.fillRect(x, y, b, h); }
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-58, 20, tot + 130, PH + 92);
    list(-46, -46, tot + 92, 47, true); list(-46, -46, 47, PH + 92, false); list(tot - 1, -46, 47, PH + 92, false);
    list(-46, PH - 1, tot + 92, 30, true);
    list(-60, PH + 28, tot + 120, 26, true);     // kritlisten
    c.fillStyle = 'rgba(255,240,205,.22)'; c.fillRect(-60, PH + 28, tot + 120, 2.5); c.fillStyle = 'rgba(240,238,226,.13)'; c.fillRect(-60, PH + 23, tot + 120, 6);
    // kritbitar på listen
    for (var x = 260, i = 0; x < tot; x += 730, i++) kritbit(c, x, PH + 22, 46 - (i * 13) % 22, 0, ['#efece0', '#e9d27c', '#efece0', '#9cc6de', '#e2745c'][i % 5]);
  }
  function kritbit(c, x, y, l, rot, col) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); var g = c.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, 'rgba(70,60,48,1)');
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(l / 2 + 3, 8, l / 2 + 3, 3.4, 0, 0, 7); c.fill();
    c.fillStyle = g; c.beginPath(); c.moveTo(2, -6.4); c.lineTo(l, -6.4); c.quadraticCurveTo(l + 4, 0, l, 6.4); c.lineTo(2, 6.4); c.quadraticCurveTo(-4, 0, 2, -6.4); c.fill(); c.restore();
  }
  Kr.kritbit = kritbit;
  function svampBild(v) {
    var b = v.w * 0.62, h = v.w * 0.96, i, q = rng(3); c.save(); c.translate(v.x, v.y); c.rotate(v.r);
    c.fillStyle = 'rgba(0,0,0,.42)'; rund(c, -b / 2 + 9, -h / 2 + 13, b, h, 20); c.fill();
    var g = c.createLinearGradient(-b / 2, -h / 2, b / 2, h / 2); g.addColorStop(0, '#dcb468'); g.addColorStop(0.55, '#c0924a'); g.addColorStop(1, '#8c6630'); c.fillStyle = g; rund(c, -b / 2, -h / 2, b, h, 18); c.fill();
    for (i = 0; i < 60; i++) { c.fillStyle = 'rgba(70,46,16,' + (0.25 + q() * 0.4) + ')'; c.beginPath(); c.ellipse((q() - 0.5) * b * 0.88, (q() - 0.5) * h * 0.9, 1.2 + q() * 3.4, 1 + q() * 2.6, q() * 3, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,238,190,.35)'; c.lineWidth = 2; rund(c, -b / 2 + 2, -h / 2 + 2, b - 4, h - 4, 16); c.stroke(); c.restore();
  }
  function rund(c, x, y, b, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + b, y, x + b, y + h, r); c.arcTo(x + b, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + b, y, r); c.closePath(); }
  // allt som pågår blir färdigt på en gång
  T.fardigt = function () { var v = 0; while ((T.jobb.length || T.handelser.length) && v++ < 40) { var m = T.tid; T.jobb.forEach(function (j) { m = Math.max(m, j.t0 + j.dur); }); T.handelser.forEach(function (h) { m = Math.max(m, h.t); }); T.steg(Math.max(0.01, m - T.tid + 0.001)); } };
  return T;
};

// ═════════ Ljudet ═════════
Kr.ljud = function (pa) {
  var L = { pa: pa !== false }, ac = null, ut, bk, bg, sk, sg, mod = 0;
  function start() {
    if (ac || !L.pa) return !!ac;
    try { ac = FT.Ljud && FT.Ljud.vack ? FT.Ljud.vack() : new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } if (!ac) return false;
    var n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), r = rng(8), i, x = 0; for (i = 0; i < n; i++) { x = r() * 2 - 1; d[i] = x * (0.55 + 0.45 * Math.sin(i * 0.013 + 3 * Math.sin(i * 0.0011))); } L.brus = b;
    ut = ac.createGain(); ut.gain.value = 0.9; ut.connect(ac.destination);
    function kedja(typ, f, q, f2) { var s = ac.createBufferSource(), a = ac.createBiquadFilter(), h = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; a.type = typ; a.frequency.value = f; a.Q.value = q; h.type = 'peaking'; h.frequency.value = f2; h.gain.value = 9; h.Q.value = 2; g.gain.value = 0; s.connect(a); a.connect(h); h.connect(g); g.connect(ut); s.start(0, Math.random()); return [s, g]; }
    var k = kedja('bandpass', 3400, 0.7, 5200); bk = k[0]; bg = k[1]; k = kedja('lowpass', 900, 0.6, 420); sk = k[0]; sg = k[1];
    return true;
  }
  L.start = start;
  L.lage = function (ritar, svamp, dt) { if (!ac || !L.pa) return; mod += dt * 7; var t = ac.currentTime, v = ritar ? 0.02 + 0.03 * Math.abs(Math.sin(mod * 1.7) * Math.sin(mod * 0.63 + 1)) : 0; bg.gain.setTargetAtTime(v, t, 0.05); bk.playbackRate.setTargetAtTime(0.85 + 0.35 * Math.abs(Math.sin(mod)), t, 0.08); sg.gain.setTargetAtTime(svamp ? 0.16 + 0.08 * Math.sin(mod * 1.3) : 0, t, 0.1); };
  var sist = 0;
  L.tick = function (k) { if (!ac || !L.pa) return; var t = ac.currentTime; if (t - sist < 0.055) return; sist = t; bit(0.028, 2600 + Math.random() * 1500, 1.2, 0.09 * k); bit(0.05, 700, 1, 0.05 * k); };
  function bit(dur, f, q, vol, t0, typ) { if (!ac || !L.pa) return; var s = ac.createBufferSource(), a = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); s.buffer = L.brus; a.type = typ || 'bandpass'; a.frequency.value = f; a.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(a); a.connect(g); g.connect(ut); s.start(t, Math.random() * 1.5, dur + 0.05); }
  function ton(f0, f1, dur, typ, vol, t0, inn) { if (!ac || !L.pa) return; var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (t0 || 0); o.type = typ; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (inn || 0.008)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(ut); o.start(t); o.stop(t + dur + 0.05); }
  L.tuff = function (v) { bit(0.16, 420, 0.8, 0.14 * (v == null ? 1 : v), 0, 'lowpass'); bit(0.1, 1900, 0.7, 0.03 * (v == null ? 1 : v)); };
  L.vissla = function (v) { [[622, 0.03], [784, 0.024], [932, 0.016]].forEach(function (x) { ton(x[0], x[0] * 0.985, 1.5, 'triangle', x[1] * (v || 1), 0, 0.1); ton(x[0] * 1.01, x[0] * 0.97, 1.1, 'triangle', x[1] * 0.7 * (v || 1), 1.7, 0.08); }); };
  L.telegraf = function (v) { var t = 0; '.-..-'.split('').forEach(function (k) { bit(0.018, 3100, 5, 0.11 * (v || 1), t); bit(0.018, 2300, 5, 0.07 * (v || 1), t + (k === '.' ? 0.06 : 0.16)); t += k === '.' ? 0.13 : 0.26; }); };
  L.stad = function (v) { [[1760, 0.5, 0.035], [2637, 0.35, 0.02], [4186, 0.18, 0.012]].forEach(function (x) { ton(x[0], x[0] * 0.995, x[1], 'sine', x[2] * (v || 1)); }); bit(0.03, 2600, 1, 0.09 * (v || 1)); };
  L.klocka = function (v) { [[988, 1.6, 0.05], [1976, 0.8, 0.02], [2960, 0.4, 0.01]].forEach(function (x) { ton(x[0], x[0] * 0.998, x[1], 'sine', x[2] * (v || 1)); }); };
  L.slag = function () { ton(120, 38, 0.35, 'sine', 0.4); bit(0.2, 380, 0.7, 0.4, 0, 'lowpass'); bit(0.07, 2600, 0.7, 0.24); };
  L.klick = function (v) { bit(0.02, 1500, 3, 0.05 * (v || 1)); };
  L.fall = function () { [0, 0.16, 0.27, 0.34].forEach(function (t, i) { bit(0.03, 2300 - i * 200, 4, 0.16 / (i + 1), t); ton(1900 - i * 150, 1500, 0.05, 'triangle', 0.05 / (i + 1), t); }); };
  L.ton = ton; L.bit = bit;
  L.tyst = function (v) { L.pa = !v; if (ut) ut.gain.setTargetAtTime(v ? 0 : 0.9, ac.currentTime, 0.05); if (!v) start(); };
  L.stang = function () { if (!ac) return; try { ut.gain.setTargetAtTime(0, ac.currentTime, 0.15); var a = bk, b = sk, u = ut; setTimeout(function () { try { a.stop(); b.stop(); u.disconnect(); } catch (e) {} }, 700); } catch (e) {} ac = null; };
  return L;
};
})();
