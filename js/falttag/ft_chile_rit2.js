/* Fälttåget – resan till Chile, bilderna till den utfyllda övningen (ft_chile_rit2.js). Bara på grenen utfylld-tutorial.
   Tre nya platser till FT.ChileRit: lägret vid Cerro León (där elitstyrkan presenterar sig), rådgivarnas rum
   i La Moneda och salen på sjukhuset San Juan de Dios.

   Presentationen: var och en i styrkan står som en mörk gestalt mot gryningen och gör det som är hennes eller hans,
   med det målade porträttet i ram bredvid. Gestalten är ledad (höft, knä, axel, armbåge) och ritas i profil. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U, R = FT.ChileRit, P = R.PLATS, h = R.h, TAU = Math.PI * 2;
var grad = h.grad, poly = h.poly, rekt = h.rekt, cirkel = h.cirkel, ell = h.ell, linje = h.linje, person = h.person;
R.FOLK.lagos = { rock: '#3a4a3a', byx: '#2a2a26', hud: '#c49a72', har: '#1c1410', bred: 0.92, vast: '#8a6a2c' };
R.FOLK.machuca = { rock: '#5a4632', byx: '#2c2620', hud: '#d2a680', har: '#6a5a4a', mage: 8, bred: 1.14, glas: true, knappar: '#c9b070' };
R.FOLK.recabarren = { rock: '#2a2430', byx: '#2a2430', hud: '#c9a07c', har: '#2a2220', knut: true, bred: 0.86, lang: 0.96, vast: '#e6dfd0' };
R.FOLK.fuenzalida = { rock: '#1f2228', byx: '#1f2228', hud: '#d6ac88', har: '#dcd8d0', skagg: '#dcd8d0', bred: 0.98, glas: true, vaska: '#3a2a1c' };

// ═════════ porträtten ═════════
var BILD = { lopez: 'portraits/commanders/lopez.jpg', rojas: 'portraits/elite/rojas.jpg', bloom: 'portraits/elite/bloom.jpg', gomez: 'portraits/elite/gomez.jpg', villalba: 'portraits/elite/villalba.jpg', arandu: 'portraits/elite/arandu.jpg' }, bilder = {};
function bild(k) { if (!bilder[k]) { var i = new Image(); i.src = BILD[k]; bilder[k] = i; } var b = bilder[k]; return b.complete && b.naturalWidth ? b : null; }
R.laddaPortratt = function () { Object.keys(BILD).forEach(bild); };
function tavla(c, k, x, y, b, hh, a) {
  if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a);
  c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(x + 4, y + 6, b, hh);
  c.fillStyle = '#7a5a26'; c.fillRect(x - 6, y - 6, b + 12, hh + 12); c.fillStyle = '#d2a85a'; c.fillRect(x - 4, y - 4, b + 8, hh + 8); c.fillStyle = '#5a4018'; c.fillRect(x - 1.5, y - 1.5, b + 3, hh + 3);
  var im = bild(k); if (im) { var q = Math.max(b / im.naturalWidth, hh / im.naturalHeight), sb = b / q, sh = hh / q; c.drawImage(im, (im.naturalWidth - sb) / 2, (im.naturalHeight - sh) * 0.12, sb, sh, x, y, b, hh); } else { c.fillStyle = '#2a2018'; c.fillRect(x, y, b, hh); }
  var g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, 'rgba(255,220,160,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); c.fillStyle = g; c.fillRect(x, y, b, hh);
  c.restore();
}

// ═════════ den ledade gestalten ═════════
// Vinklar i radianer: 0 är rakt ner, plus är framåt (åt det håll gestalten ser). p = { lut, fram, bF: [lår, knä], bB, aF: [överarm, armbåge], aB, huv }.
// o = { hatt, bred, rock (skörtets längd), skagg, flata, byst, balte, har, fram(c, lederna) för det som bärs i händerna }.
var MORK = '#120d0a', KANT = 'rgba(255,196,128,0.55)';
var STA = { bF: [0.13, 0.04], bB: [-0.12, 0], aF: [0.1, 0.16], aB: [-0.12, 0.14] };
function gestalt(c, x, y, s, p, o) {
  o = o || {}; var v = o.vand === -1 ? -1 : 1, b = o.bred || 1, L1 = 23 * s, L2 = 23 * s, TB = 30 * s, A1 = 15.5 * s, A2 = 14.5 * s, lut = p.lut || 0, F = o.farg || MORK;
  function led(x0, y0, a, l) { return [x0 + Math.sin(a) * l, y0 + Math.cos(a) * l]; }
  var hy = -(L1 + L2), hx = (p.fram || 0) * s, ax = hx + Math.sin(lut) * TB, ay = hy - Math.cos(lut) * TB, ha = lut + (p.huv || 0), kx = ax + Math.sin(lut) * 4 * s + Math.sin(ha) * 9.5 * s, ky = ay - Math.cos(lut) * 4 * s - Math.cos(ha) * 9.5 * s;
  function ben(a) { var k = led(hx, hy, a[0], L1), f = led(k[0], k[1], a[0] - a[1], L2); return [k, f, a[0] - a[1]]; }
  function arm(a) { var e = led(ax, ay + 3 * s, a[0], A1), hh = led(e[0], e[1], a[0] + a[1], A2); return [e, hh]; }
  var bF = ben(p.bF || STA.bF), bB = ben(p.bB || STA.bB), aF = arm(p.aF || STA.aF), aB = arm(p.aB || STA.aB);
  // fötterna ska stå på marken: hela gestalten sänks så att den lägsta foten hamnar på y
  var dy = -Math.max(bF[1][1], bB[1][1]) - 2.2 * s;
  c.save(); c.translate(x, y + dy); c.scale(v, 1); c.lineCap = 'round'; c.lineJoin = 'round'; c.fillStyle = F; c.strokeStyle = F;
  // en lem som smalnar av: fyrhörning med runda ändar
  function lem(p0, p1, w0, w1) { var dx = p1[0] - p0[0], dz = p1[1] - p0[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; c.beginPath(); c.moveTo(p0[0] + nx * w0, p0[1] + nz * w0); c.lineTo(p1[0] + nx * w1, p1[1] + nz * w1); c.lineTo(p1[0] - nx * w1, p1[1] - nz * w1); c.lineTo(p0[0] - nx * w0, p0[1] - nz * w0); c.closePath(); c.fill(); c.beginPath(); c.arc(p0[0], p0[1], w0, 0, TAU); c.fill(); c.beginPath(); c.arc(p1[0], p1[1], w1, 0, TAU); c.fill(); }
  function benet(B, bak) { var k = bak ? 0.94 : 1; lem([hx, hy], B[0], 5.6 * s * b * k, 4.3 * s * b * k); lem(B[0], B[1], 4.2 * s * b * k, 3.1 * s * k); c.save(); c.translate(B[1][0], B[1][1]); c.rotate(-B[2] * 0.55); c.beginPath(); c.moveTo(-3.4 * s, -2.6 * s); c.lineTo(3 * s, -2.8 * s); c.quadraticCurveTo(9.5 * s, -1.6 * s, 10.2 * s, 1.4 * s); c.lineTo(10.2 * s, 2.3 * s); c.lineTo(-3.6 * s, 2.3 * s); c.closePath(); c.fill(); c.restore(); }
  function armen(A, bak) { var k = bak ? 0.92 : 1; lem([ax, ay + 3 * s], A[0], 4 * s * b * k, 3.2 * s * b * k); lem(A[0], A[1], 3.1 * s * b * k, 2.3 * s * k); c.beginPath(); c.arc(A[1][0], A[1][1], 2.9 * s, 0, TAU); c.fill(); }
  armen(aB, true); benet(bB, true);
  // bålen, sedd från sidan: rygg, bröst och rockens skört. Ritas upprätt och vrids med lutningen.
  c.save(); c.translate(hx, hy); c.rotate(lut); var T = TB / s, q = s, w = b, rk = o.rock || 0, sx = o.sol === 1 ? 1 : -1;
  c.beginPath(); c.moveTo(-6.4 * w * q, 2 * q); c.quadraticCurveTo(-7.6 * w * q, -T * 0.55 * q, -6.2 * w * q, (-T + 1) * q); c.quadraticCurveTo(-2 * q, (-T - 3.4) * q, 4.6 * w * q, (-T + 1.6) * q);
  c.quadraticCurveTo((7.6 * w + (o.byst || 0)) * q, -T * 0.62 * q, 6 * w * q, -T * 0.3 * q); c.lineTo(6.2 * w * q, 2 * q);
  if (rk) { c.lineTo((6.6 * w + rk * 0.5) * q, (2 + rk * 2.6) * q); c.lineTo((-7.4 * w - rk * 0.9) * q, (2 + rk * 2.8) * q); }
  c.closePath(); c.fill();
  if (o.balte) { c.strokeStyle = o.balte; c.lineWidth = 1.5 * q; c.beginPath(); c.moveTo(-6.6 * w * q, -3 * q); c.lineTo(6.2 * w * q, -3.6 * q); c.stroke(); }
  // ljuset från gryningen ligger på den sida som vetter mot solen
  c.strokeStyle = KANT; c.lineWidth = 1.2 * q; c.beginPath(); if (sx < 0) { c.moveTo(-6.6 * w * q, 0); c.quadraticCurveTo(-7.8 * w * q, -T * 0.55 * q, -6.2 * w * q, (-T + 1.4) * q); } else { c.moveTo(6.2 * w * q, 0); c.quadraticCurveTo(7.8 * w * q, -T * 0.6 * q, 4.6 * w * q, (-T + 2) * q); } c.stroke();
  c.restore();
  c.fillStyle = F; benet(bF, false);
  // halsen och huvudet, i profil
  lem([ax + Math.sin(lut) * 1 * s, ay - Math.cos(lut) * 1 * s], [kx - Math.sin(ha) * 4 * s, ky + Math.cos(ha) * 4 * s], 3.3 * s, 2.9 * s);
  c.save(); c.translate(kx, ky); c.rotate(ha);
  c.beginPath(); c.ellipse(0, 0, 6.3 * s, 7.3 * s, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(5 * s, -2.6 * s); c.lineTo(8.2 * s, 1.2 * s); c.lineTo(5.6 * s, 2 * s); c.lineTo(5.9 * s, 4 * s); c.lineTo(4 * s, 6.6 * s); c.lineTo(1 * s, 6 * s); c.closePath(); c.fill();      // näsa, mun och haka
  if (o.skagg) { c.beginPath(); c.moveTo(5.6 * s, 2.4 * s); c.quadraticCurveTo(6 * s, 10.5 * s, 0.5 * s, 9 * s); c.lineTo(-2 * s, 5 * s); c.closePath(); c.fill(); }
  if (o.hatt === 'kepi') { c.beginPath(); c.moveTo(-6.9 * s, -3 * s); c.lineTo(-6 * s, -10.6 * s); c.lineTo(4.6 * s, -9.2 * s); c.lineTo(6.6 * s, -3.4 * s); c.closePath(); c.fill(); c.lineWidth = 2 * s; c.strokeStyle = F; c.beginPath(); c.moveTo(6 * s, -3.4 * s); c.lineTo(12.6 * s, -1.6 * s); c.stroke(); if (o.har) { c.beginPath(); c.moveTo(-6.6 * s, -3 * s); c.quadraticCurveTo(-9 * s, 3 * s, -5 * s, 6.4 * s); c.lineTo(-2 * s, 2 * s); c.closePath(); c.fill(); } }
  else if (o.hatt === 'stra') { c.beginPath(); c.ellipse(0.5 * s, -4.8 * s, 14.5 * s, 2.5 * s, -0.05, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -6.6 * s, 6.8 * s, 5.4 * s, 0, Math.PI, TAU); c.fill(); }
  else if (o.hatt === 'fjadrar') { c.beginPath(); c.moveTo(4 * s, -6 * s); c.quadraticCurveTo(-4 * s, -10 * s, -7.4 * s, -3 * s); c.quadraticCurveTo(-11 * s, 8 * s, -8.6 * s, 21 * s); c.lineTo(-3.4 * s, 19 * s); c.quadraticCurveTo(-5.4 * s, 8 * s, -3 * s, 2 * s); c.closePath(); c.fill(); [[-0.95, 21], [-0.62, 25], [-0.3, 22]].forEach(function (f) { c.save(); c.translate(-4.6 * s, -4.4 * s); c.rotate(f[0]); c.fillStyle = F; c.beginPath(); c.ellipse(0, -f[1] * s * 0.5, 2.5 * s, f[1] * s * 0.5, 0, 0, TAU); c.fill(); c.strokeStyle = KANT; c.lineWidth = 0.8 * s; c.beginPath(); c.moveTo(0, -2 * s); c.lineTo(0, -f[1] * s + 2 * s); c.stroke(); c.restore(); }); c.strokeStyle = '#8a2a22'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(-6.8 * s, -3 * s); c.lineTo(5.8 * s, -4.6 * s); c.stroke(); }
  else { c.beginPath(); c.arc(-1 * s, -1.4 * s, 7.2 * s, Math.PI * 0.9, Math.PI * 2.05); c.fill(); }
  c.strokeStyle = KANT; c.lineWidth = 1.1 * s; c.beginPath(); c.arc(0, 0, 6.3 * s, sx < 0 ? 2.5 : -0.4, sx < 0 ? 3.9 : 0.9); c.stroke();
  c.restore();
  if (o.flata) { c.fillStyle = F; var fl = o.flata * s; c.save(); c.translate(kx - 5.5 * s, ky + 1 * s); c.rotate((lut - 0.1) * 0.6); c.beginPath(); c.moveTo(-1.6 * s, 0); c.quadraticCurveTo(-6 * s, fl * 0.5, -2.6 * s, fl); c.lineTo(0.6 * s, fl - 1 * s); c.quadraticCurveTo(-2 * s, fl * 0.5, 1.6 * s, 0); c.closePath(); c.fill(); c.restore(); }
  c.fillStyle = F; armen(aF, false);
  if (o.fram) o.fram(c, { hF: aF[1], hB: aB[1], aF: aF, aB: aB, ax: ax, ay: ay, kx: kx, ky: ky, hx: hx, hy: hy, s: s, bF: bF, bB: bB });
  c.restore();
  return { hF: [x + v * aF[1][0], y + dy + aF[1][1]], hB: [x + v * aB[1][0], y + dy + aB[1][1]], huvud: [x + v * kx, y + dy + ky], v: v, s: s };
}
R.gestalt = gestalt;
function mix(a, b, k) { return a + (b - a) * k; }
function mjuk(k) { k = U.klam(k, 0, 1); return k * k * (3 - 2 * k); }
// Rörelsen: lista av [tid, hållning]. Hållningarna blandas led för led.
function hallning(lista, t) {
  var n = lista.length, tot = lista[n - 1][0]; t = t % tot; for (var i = 0; i < n - 1; i++) if (t <= lista[i + 1][0]) { var k = mjuk((t - lista[i][0]) / (lista[i + 1][0] - lista[i][0])), A = lista[i][1], B = lista[i + 1][1], ut = {}; ['lut', 'huv', 'fram'].forEach(function (q) { ut[q] = mix(A[q] || 0, B[q] || 0, k); }); ['bF', 'bB', 'aF', 'aB'].forEach(function (q) { var a = A[q] || STA[q], b = B[q] || STA[q]; ut[q] = [mix(a[0], b[0], k), mix(a[1], b[1], k)]; }); ut.k = k; ut.i = i; return ut; }
  return lista[0][1];
}
// Vad var och en gör. t räknas från det att hon eller han steg fram.
var GOR = {
  // Rojas: honnör, värjan ur skidan i en båge, utfall, och tillbaka
  rojas: function (c, x, y, s, t) {
    var UTF = { aF: [1.45, 0.1], bF: [0.75, 0.55], bB: [-0.55, 0], lut: 0.28, fram: 6 }, H = hallning([[0, {}], [0.7, { aF: [2.3, 1.6], huv: -0.05 }], [1.6, { aF: [2.3, 1.6] }], [2.2, { aF: [-0.5, 1.2], lut: -0.05 }], [2.9, { aF: [2.6, 0.2], lut: -0.06 }], [3.5, UTF], [4.5, UTF], [5.3, { aF: [0.5, 0.3] }], [6.4, {}]], t);
    var draget = H.i >= 3 && H.i <= 6;
    gestalt(c, x, y, s, H, { hatt: 'kepi', rock: 3, skagg: true, balte: 'rgba(201,165,90,0.8)', fram: function (c, J) {
      if (draget) { var a = H.i === 3 ? mix(-2.2, -0.25, H.k) : H.i === 6 ? mix(-0.05, -1.6, H.k) : -0.05, l = 44 * J.s; c.strokeStyle = '#e8eef4'; c.lineWidth = 1.7 * J.s; c.beginPath(); c.moveTo(J.hF[0], J.hF[1]); c.lineTo(J.hF[0] + Math.cos(a) * l, J.hF[1] + Math.sin(a) * l); c.stroke(); c.strokeStyle = '#c9a55a'; c.lineWidth = 3 * J.s; c.beginPath(); c.moveTo(J.hF[0] - 3 * J.s, J.hF[1]); c.lineTo(J.hF[0] + 3 * J.s, J.hF[1]); c.stroke();
        if (H.i === 3) { c.strokeStyle = 'rgba(232,238,244,' + 0.5 * (1 - H.k) + ')'; c.lineWidth = 1.2 * J.s; c.beginPath(); c.arc(J.hF[0], J.hF[1], l, -2.2, a); c.stroke(); } }
      else { c.strokeStyle = MORK; c.lineWidth = 2.6 * J.s; c.beginPath(); c.moveTo(J.hx - 6 * J.s, J.hy - 2 * J.s); c.lineTo(J.hx - 24 * J.s, J.hy + 30 * J.s); c.stroke(); }
    } });
  },
  // Bloom: ett kanonrör från marken, upp på bröstet, över huvudet
  bloom: function (c, x, y, s, t) {
    var NER = { lut: 0.75, bF: [1.2, 1.9], bB: [0.9, 1.7], aF: [-0.35, 0.2], aB: [-0.5, 0.2] }, BROST = { lut: 0.05, bF: [0.12, 0], bB: [-0.12, 0], aF: [0.5, 2.2], aB: [0.3, 2.2] }, UPP = { lut: -0.04, bF: [0.14, 0], bB: [-0.14, 0], aF: [2.85, 0.15], aB: [2.6, 0.15] };
    var H = hallning([[0, {}], [0.9, NER], [1.5, NER], [2.5, BROST], [3.0, BROST], [3.8, UPP], [5.4, UPP], [6.2, BROST], [7.0, NER], [7.6, NER], [8.4, {}]], t), bar = H.i >= 2 && H.i <= 8, skak = H.i === 5 ? Math.sin(t * 17) * 0.6 * s : 0;
    function ror(c, cx, cy, sk) { c.save(); c.translate(cx, cy); c.fillStyle = '#1a1512'; c.beginPath(); c.moveTo(-38 * sk, -5.5 * sk); c.lineTo(34 * sk, -4 * sk); c.lineTo(38 * sk, -5.6 * sk); c.lineTo(38 * sk, 5.6 * sk); c.lineTo(34 * sk, 4 * sk); c.lineTo(-38 * sk, 5.5 * sk); c.closePath(); c.fill(); c.beginPath(); c.arc(-40 * sk, 0, 4 * sk, 0, TAU); c.fill(); c.fillRect(-12 * sk, -7 * sk, 5 * sk, 14 * sk); c.strokeStyle = KANT; c.lineWidth = 1.2 * sk; c.beginPath(); c.moveTo(-36 * sk, -5.2 * sk); c.lineTo(34 * sk, -3.8 * sk); c.stroke(); c.restore(); }
    if (!bar) ror(c, x + 20 * s, y - 6 * s, s);
    gestalt(c, x, y + skak, s * 1.08, H, { hatt: 'kepi', bred: 1.34, rock: 2, skagg: true, fram: function (c, J) { if (bar) ror(c, (J.hF[0] + J.hB[0]) / 2 + 2 * J.s, (J.hF[1] + J.hB[1]) / 2, J.s); } });
  },
  // Gómez: på knä vid en som ligger, lindar armen och tar pulsen med klockan i handen
  gomez: function (c, x, y, s, t) {
    var u = t % 7, lindar = u < 4, v = lindar ? Math.sin(t * 5) : 0, KNA = { lut: 0.42, bF: [1.5, 1.6], bB: [0.2, 1.75], aF: [0.95 + v * 0.18, 0.5 + v * 0.3], aB: [0.7 - v * 0.15, 0.7 - v * 0.2], huv: 0.25 }, PULS = { lut: 0.38, bF: [1.5, 1.6], bB: [0.2, 1.75], aF: [0.9, 0.45], aB: [0.25, 2.2], huv: -0.1 }, H = lindar ? KNA : hallning([[0, KNA], [0.6, PULS], [2.6, PULS], [3, KNA]], u - 4);
    // den som ligger: en soldat på en bår, med armen upp mot henne
    c.fillStyle = MORK; var lx = x + 42 * s; c.fillRect(lx - 36 * s, y - 5 * s, 96 * s, 3 * s); c.beginPath(); c.ellipse(lx + 16 * s, y - 11 * s, 34 * s, 7 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(lx + 54 * s, y - 13 * s, 6.5 * s, 0, TAU); c.fill(); c.fillRect(lx + 46 * s, y - 9 * s, 16 * s, 5 * s);
    c.strokeStyle = MORK; c.lineWidth = 5 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx + 2 * s, y - 14 * s); c.lineTo(lx - 12 * s, y - 27 * s); c.stroke();
    c.strokeStyle = 'rgba(236,228,204,0.9)'; c.lineWidth = 5.6 * s; c.beginPath(); c.moveTo(lx - 3 * s, y - 19 * s); c.lineTo(lx - 9 * s, y - 24.5 * s); c.stroke();
    // väskan
    c.fillStyle = MORK; U.rund(c, x - 44 * s, y - 15 * s, 22 * s, 15 * s, 3 * s); c.fill(); c.strokeStyle = MORK; c.lineWidth = 2 * s; c.beginPath(); c.arc(x - 33 * s, y - 15 * s, 6 * s, Math.PI, TAU); c.stroke();
    gestalt(c, x, y, s, H, { hatt: 'stra', bred: 0.88, rock: 5, flata: 25, byst: 1.4, fram: function (c, J) {
      if (lindar) { c.strokeStyle = 'rgba(236,228,204,0.85)'; c.lineWidth = 1.6 * J.s; c.beginPath(); c.moveTo(J.hF[0], J.hF[1]); c.quadraticCurveTo(J.hF[0] + 6 * J.s, J.hF[1] + 5 * J.s + v * 3 * J.s, J.hF[0] + 12 * J.s, J.hF[1] + 2 * J.s); c.stroke(); }
      else if (u > 4.5) { c.fillStyle = '#e8cf7a'; c.beginPath(); c.arc(J.hB[0], J.hB[1] - 2 * J.s, 3.4 * J.s, 0, TAU); c.fill(); c.strokeStyle = '#e8cf7a'; c.lineWidth = 0.8 * J.s; c.beginPath(); c.moveTo(J.hB[0], J.hB[1] + 1 * J.s); c.quadraticCurveTo(J.hB[0] - 6 * J.s, J.hB[1] + 12 * J.s, J.ax, J.ay + 16 * J.s); c.stroke(); }
    } });
  },
  // Villalba: på knä med den långa bössan. Tre flaskor på en stock långt bort, en för varje skott.
  villalba: function (c, x, y, s, t, G) {
    var varv = 7.2, u = t % varv, n = Math.min(3, Math.floor(u / 1.9)), sedan = u - n * 1.9, skott = n > 0 && sedan < 0.16 && u < 5.8, rek = n > 0 && sedan < 0.5 && u < 6 ? (1 - sedan / 0.5) : 0;
    var H = { lut: 0.2 - rek * 0.07, bF: [1.55, 1.6], bB: [0.15, 1.75], aF: [1.25, 0.25], aB: [0.9, 1.0], huv: 0.12 };
    // stocken med flaskorna, långt bort uppe vid horisonten
    var fs = s * 0.5, fx = Math.min(x + 230 * s, G.B - 30 * s), fy = G.gy + 30 * G.s; c.fillStyle = MORK; c.fillRect(fx - 22 * fs, fy, 44 * fs, 3 * fs); c.fillRect(fx - 18 * fs, fy, 2.4 * fs, 16 * fs); c.fillRect(fx + 16 * fs, fy, 2.4 * fs, 16 * fs);
    for (var i = 0; i < 3; i++) { var bx = fx - 14 * fs + i * 14 * fs; if (i < n && u < 6.4) { if (i === n - 1 && sedan < 0.45) { c.fillStyle = 'rgba(210,235,220,' + (1 - sedan / 0.45) + ')'; for (var q = 0; q < 6; q++) { var a = q * 1.05 + i; c.fillRect(bx + Math.cos(a) * sedan * 46 * fs, fy - 6 * fs + Math.sin(a) * sedan * 40 * fs + sedan * sedan * 60 * fs, 1.8 * fs, 1.8 * fs); } } } else { c.fillStyle = '#243a30'; c.fillRect(bx - 2 * fs, fy - 9 * fs, 4 * fs, 9 * fs); c.fillRect(bx - 0.9 * fs, fy - 13 * fs, 1.8 * fs, 4.5 * fs); c.fillStyle = 'rgba(255,200,130,0.6)'; c.fillRect(bx - 2 * fs, fy - 9 * fs, 0.9 * fs, 9 * fs); } }
    gestalt(c, x - rek * 2 * s, y, s * 0.9, H, { hatt: 'kepi', bred: 0.84, rock: 2, har: true, byst: 1, fram: function (c, J) {
      var gx = J.ax + 2 * J.s, gy = J.ay + 1 * J.s; c.strokeStyle = '#1a120c'; c.lineWidth = 3 * J.s; c.beginPath(); c.moveTo(gx - 12 * J.s, gy + 3 * J.s); c.lineTo(gx + 30 * J.s, gy - 1 * J.s); c.stroke(); c.strokeStyle = '#3a3a3e'; c.lineWidth = 1.6 * J.s; c.beginPath(); c.moveTo(gx + 26 * J.s, gy - 1.4 * J.s); c.lineTo(gx + 66 * J.s, gy - 3.4 * J.s); c.stroke();
      if (skott) { c.fillStyle = 'rgba(255,230,160,0.95)'; c.beginPath(); c.moveTo(gx + 66 * J.s, gy - 3.4 * J.s); c.lineTo(gx + 86 * J.s, gy - 9 * J.s); c.lineTo(gx + 96 * J.s, gy - 3.6 * J.s); c.lineTo(gx + 86 * J.s, gy + 2 * J.s); c.closePath(); c.fill(); }
      if (n > 0 && sedan < 1.5 && u < 6.6) { for (var k = 0; k < 4; k++) { var f = sedan / 1.5; c.fillStyle = 'rgba(226,222,214,' + 0.3 * (1 - f) + ')'; c.beginPath(); c.arc(gx + (70 + f * 30 + k * 7) * J.s, gy - (4 + f * 16 + k * 3) * J.s, (4 + f * 9 + k) * J.s, 0, TAU); c.fill(); } }
    } });
  },
  // Arandú: sitter på en stock med pipan. Röken stiger, och skallran går i den andra handen.
  arandu: function (c, x, y, s, t) {
    var sk = Math.sin(t * 6.5) * (Math.sin(t * 0.9) > -0.2 ? 1 : 0.1), drar = (t % 5.2) < 1.4, H = { lut: -0.03, bF: [1.42, 1.5], bB: [1.24, 1.2], aF: drar ? [0.85, 2.0] : [0.7, 1.35], aB: [1.5 + sk * 0.12, 1.1 + sk * 0.25], huv: drar ? 0.05 : -0.08 };
    c.fillStyle = MORK; U.rund(c, x - 22 * s, y - 20 * s, 34 * s, 20 * s, 6 * s); c.fill(); c.strokeStyle = KANT; c.lineWidth = 1.1 * s; c.beginPath(); c.moveTo(x - 20 * s, y - 14 * s); c.lineTo(x - 20 * s, y - 4 * s); c.stroke();
    var ut = gestalt(c, x, y, s, H, { hatt: 'fjadrar', bred: 1.02, fram: function (c, J) {
      c.strokeStyle = MORK; c.lineWidth = 1.8 * J.s; c.beginPath(); c.moveTo(J.hF[0], J.hF[1]); c.lineTo(J.hF[0] + 13 * J.s, J.hF[1] - 3 * J.s); c.stroke(); c.fillStyle = MORK; c.fillRect(J.hF[0] + 11 * J.s, J.hF[1] - 7 * J.s, 4.4 * J.s, 5 * J.s); c.fillStyle = 'rgba(255,150,70,' + (drar ? 0.9 : 0.35) + ')'; c.fillRect(J.hF[0] + 11.6 * J.s, J.hF[1] - 7.6 * J.s, 3.2 * J.s, 1.4 * J.s);
      // skallran: en kalebass på ett skaft, med fjädrar
      var rx = J.hB[0], ry = J.hB[1]; c.strokeStyle = MORK; c.lineWidth = 2 * J.s; c.beginPath(); c.moveTo(rx, ry + 4 * J.s); c.lineTo(rx + 2 * J.s, ry - 9 * J.s); c.stroke(); c.fillStyle = MORK; c.beginPath(); c.ellipse(rx + 3 * J.s, ry - 15 * J.s, 6 * J.s, 7.5 * J.s, 0.15, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,196,128,0.55)'; c.lineWidth = 1.1 * J.s; c.beginPath(); c.arc(rx + 3 * J.s, ry - 15 * J.s, 6 * J.s, 2.6, 4.4); c.stroke(); c.strokeStyle = '#7a2a22'; c.lineWidth = 1.4 * J.s; c.beginPath(); c.moveTo(rx + 3 * J.s, ry - 22 * J.s); c.lineTo(rx + 6 * J.s, ry - 31 * J.s); c.moveTo(rx + 3 * J.s, ry - 22 * J.s); c.lineTo(rx - 1 * J.s, ry - 30 * J.s); c.stroke();
    } });
    // röken: långsamma ringlar som driver med vinden
    var px = ut.hF[0] + 13 * s, py = ut.hF[1] - 9 * s; for (var i = 0; i < 22; i++) { var f = ((t * 0.13 + i / 22) % 1), a = 0.34 * Math.sin(f * Math.PI) * (0.6 + 0.4 * Math.sin(i * 2.4)); U.glod(c, px + Math.sin(f * 6 + i * 1.3) * (4 + f * 24) * s + f * 40 * s, py - f * 165 * s, (5 + f * 22) * s, '236,230,218', a); }
  }
};
R.GOR = GOR;
var STILLA = { rojas: 3.9, bloom: 4.6, gomez: 1.2, villalba: 2.0, arandu: 0.8 };

// ═════════ Cerro León i gryningen ═════════
P.cerroleon = {
  bak: function (c, G) {
    var s = G.s, gy = G.gy, r = U.rng(41), i;
    c.fillStyle = grad(c, 0, gy, [[0, '#1c2440'], [0.45, '#5a4a66'], [0.78, '#c9785a'], [1, '#f2c07a']]); c.fillRect(0, 0, G.B, gy + 2);
    U.glod(c, G.cx - G.B * 0.3, gy, 300 * s, '255,214,150', 0.75); cirkel(c, G.cx - G.B * 0.3, gy + 6 * s, 26 * s, '#ffe6b0');
    for (i = 0; i < 7; i++) { c.fillStyle = 'rgba(40,30,50,' + (0.16 + r() * 0.12) + ')'; c.beginPath(); c.ellipse(r() * G.B, gy * (0.2 + r() * 0.5), (80 + r() * 140) * s, (5 + r() * 8) * s, 0, 0, TAU); c.fill(); }
    // berget som gav lägret dess namn, och kullarna
    c.fillStyle = '#3a2f44'; c.beginPath(); c.moveTo(0, gy); for (i = 0; i <= 40; i++) { var x = i / 40 * G.B, k = Math.exp(-Math.pow((x - G.cx - G.B * 0.22) / (150 * s), 2)); c.lineTo(x, gy - (14 + 62 * k + 9 * Math.sin(i * 0.9) + 6 * Math.sin(i * 2.3)) * s); } c.lineTo(G.B, gy); c.closePath(); c.fill();
    // marken: röd jord, med dammet som ligger över slätten
    c.fillStyle = grad(c, gy, G.H, [[0, '#7a4a30'], [0.3, '#4a2c1e'], [1, '#170e0a']]); c.fillRect(0, gy, G.B, G.H - gy);
    for (i = 0; i < 90; i++) { c.fillStyle = 'rgba(' + (i % 2 ? '20,12,8' : '160,100,60') + ',' + (0.05 + r() * 0.08) + ')'; c.beginPath(); c.ellipse(r() * G.B, gy + r() * r() * (G.H - gy), (20 + r() * 60) * s, (2 + r() * 4) * s, 0, 0, TAU); c.fill(); }
    // tältraderna och de som övar, långt bort
    for (var rad = 0; rad < 3; rad++) { var ty = gy + (4 + rad * 9) * s, ts = (0.5 + rad * 0.22) * s; for (i = 0; i < 30; i++) { var tx = ((i * 47 + rad * 19) % 1400) / 1400 * (G.B + 80 * s) - 40 * s; c.fillStyle = rad === 2 ? '#2a1c16' : '#3a2a24'; poly(c, [tx - 13 * ts, ty, tx, ty - 15 * ts, tx + 13 * ts, ty]); c.fill(); c.fillStyle = 'rgba(255,200,140,0.28)'; poly(c, [tx - 13 * ts, ty, tx, ty - 15 * ts, tx - 3 * ts, ty]); c.fill(); } }
    for (i = 0; i < 46; i++) { var mx = G.cx + G.B * 0.1 + (i % 23) * 9 * s, my = gy + (30 + Math.floor(i / 23) * 7) * s; c.fillStyle = '#1c1210'; c.fillRect(mx, my - 9 * s, 2.6 * s, 9 * s); c.fillRect(mx - 0.3 * s, my - 12 * s, 3.2 * s, 3 * s); linje(c, mx + 3 * s, my - 6 * s, mx + 4.5 * s, my - 17 * s, '#1c1210', 0.8 * s); }
    U.glod(c, G.cx, gy + 10 * s, G.B * 0.7, '236,170,110', 0.16);
  },
  fram: function (c, G, t, S) {
    var s = G.s, gy = G.gy, fs = (G.sta ? 1.75 : 1.2) * s, fy = gy + (G.sta ? 172 : 66) * s, vem = S.vem, still = t === 0, tv = still ? 0.9 + (STILLA[vem] || 2) : S.tVem == null ? t : t - S.tVem, i;      // utan rörelse: ett ögonblick mitt i det hon eller han gör
    // flaggan: rött, vitt och blått
    var fx = G.sta ? G.cx - 30 * s : G.cx + 250 * s, fb = gy - 96 * s; linje(c, fx, gy + 14 * s, fx, fb, '#1c1210', 2.2 * s);
    ['#b3261e', '#ece6d6', '#24408a'].forEach(function (f, n) { c.fillStyle = f; c.beginPath(); c.moveTo(fx, fb + n * 8 * s); for (i = 0; i <= 8; i++) c.lineTo(fx + i * 6 * s, fb + n * 8 * s + Math.sin(t * 2.6 + i * 0.8) * 2.2 * s * (i / 8)); for (i = 8; i >= 0; i--) c.lineTo(fx + i * 6 * s, fb + (n + 1) * 8 * s + Math.sin(t * 2.6 + i * 0.8) * 2.2 * s * (i / 8)); c.closePath(); c.fill(); });
    // dammet driver
    for (i = 0; i < 5; i++) U.glod(c, ((t * 9 + i * 260) % (G.B + 300 * s)) - 150 * s, gy + (16 + i * 9) * s, (120 + i * 20) * s, '214,150,100', 0.07);
    var bb = Math.min((G.sta ? 128 : 84) * s, G.B * 0.3), bh = bb * 1.25, bx0 = Math.max(12, G.cx - (G.sta ? 228 : 300) * s), by0 = G.sta ? 62 : 54, a = Math.min(1, tv / 0.6);
    if (GOR[vem]) {
      var cx = G.sta ? G.cx + 58 * s : G.cx + 20 * s, ut = 1 - mjuk(tv / 0.9);
      GOR[vem](c, cx + ut * 150 * s, fy, fs, Math.max(0, tv - 0.9), G);
      tavla(c, vem, bx0, by0, bb, bh, a);
      if (S.rubrik) { c.globalAlpha = Math.max(0, a); c.textAlign = 'left'; c.textBaseline = 'top'; c.font = (G.sta ? 15 : 14) + 'px Georgia, serif'; c.fillStyle = 'rgba(12,8,6,0.55)'; var tb = Math.max(c.measureText(S.rubrik[0]).width, bb) + 16; c.fillRect(bx0 - 6, by0 + bh + 10, tb, 24); c.fillStyle = '#f0d48a'; c.fillText(S.rubrik[0], bx0 + 2, by0 + bh + 15); c.globalAlpha = 1; }
    } else {
      // uppställningen: alla fem i led, och López porträtt
      var X0 = G.sta ? G.cx - 96 * s : G.cx - 110 * s, steg = (G.sta ? 62 : 76) * s, ls = fs * 0.62;
      [['rojas', { hatt: 'kepi', rock: 3, skagg: true }], ['bloom', { hatt: 'kepi', bred: 1.34, rock: 2, skagg: true }], ['gomez', { hatt: 'stra', bred: 0.88, rock: 5, flata: 25, byst: 1.4 }], ['villalba', { hatt: 'kepi', bred: 0.84, rock: 2, har: true }], ['arandu', { hatt: 'fjadrar' }]].forEach(function (q, n) {
        var and = Math.sin(t * 1.1 + n * 1.7) * 0.012, sk = n === 1 ? 1.16 : n === 3 ? 0.86 : n === 2 ? 0.95 : 1;
        gestalt(c, X0 + n * steg, fy - (G.sta ? 30 : 10) * s, ls * sk, { lut: and, aF: [0.06, 0.1], aB: [-0.06, 0.1] }, q[1]);
      });
      tavla(c, 'lopez', bx0, by0, bb, bh, vem === 'alla' ? a : 1);
    }
  }
};

// ═════════ Rådgivarnas rum i La Moneda ═════════
P.radrum = {
  bak: function (c, G) {
    var s = G.s, gy = G.gy + 54 * s, r = U.rng(9), i;
    c.fillStyle = grad(c, 0, gy, [[0, '#33261c'], [1, '#5a4330']]); c.fillRect(0, 0, G.B, gy);
    for (i = 0; i < 40; i++) rekt(c, G.cx - 700 * s + i * 36 * s, 0, 2, gy, 'rgba(0,0,0,0.16)');
    rekt(c, 0, 0, G.B, 10 * s, '#1f150e'); rekt(c, 0, gy - 66 * s, G.B, 66 * s, '#2e2016'); rekt(c, 0, gy - 68 * s, G.B, 3 * s, '#7a5c38');
    // fönstret: det har regnat, och glaset är strimmigt
    var wx = G.cx + 150 * s, wy = gy - 226 * s; rekt(c, wx - 6 * s, wy - 6 * s, 112 * s, 142 * s, '#1f150e'); c.fillStyle = grad(c, wy, wy + 130 * s, [[0, '#7c8a96'], [1, '#a7a79c']]); c.fillRect(wx, wy, 100 * s, 130 * s);
    for (i = 0; i < 26; i++) { var rx = wx + r() * 100 * s, ry = wy + r() * 110 * s; linje(c, rx, ry, rx - 2 * s, ry + (8 + r() * 16) * s, 'rgba(236,240,244,0.35)', 1); }
    rekt(c, wx + 48 * s, wy, 4 * s, 130 * s, '#1f150e'); rekt(c, wx, wy + 62 * s, 100 * s, 4 * s, '#1f150e');
    // ett skåp med lås
    var kx = G.cx - 250 * s; rekt(c, kx, gy - 204 * s, 86 * s, 136 * s, '#261a12'); rekt(c, kx + 4 * s, gy - 200 * s, 37 * s, 128 * s, '#3a281a'); rekt(c, kx + 45 * s, gy - 200 * s, 37 * s, 128 * s, '#3a281a'); cirkel(c, kx + 43 * s, gy - 136 * s, 3 * s, '#c9a55a');
    c.fillStyle = grad(c, gy, G.H, [[0, '#2c1e15'], [1, '#150e09']]); c.fillRect(0, gy, G.B, G.H - gy);
  },
  fram: function (c, G, t, S) {
    var s = G.s, gy = G.gy + 54 * s, by = gy + 40 * s, tal = S.talar, fo = G.sta ? 36 * s : 0, X = { X: G.cx - 104 * s + fo, Y: G.cx + 4 * s + fo, Z: G.cx + 112 * s + fo }, i;
    function mun(k) { return tal === k ? 0.5 + 0.5 * Math.abs(Math.sin(t * 9)) : 0; }
    // de tre vid bordet. Machuca kan inte sitta still, och Lagos rör sig inte alls.
    person(c, 'lagos', X.X, by + 6 * s, s * 1.08, { fast: true, sitter: true, mun: mun('X'), arm: tal === 'X' ? 0.35 : 0 });
    person(c, 'machuca', X.Y, by + 6 * s, s * 1.08, { fast: true, sitter: true, mun: mun('Y'), gung: Math.sin(t * 7.3) * 1.1 * s + Math.sin(t * 3.1) * 0.8 * s, arm: (tal === 'Y' || S.varv === 0) && Math.sin(t * 1.3) > 0.55 ? 1 : 0 });
    person(c, 'recabarren', X.Z, by + 6 * s, s * 1.08, { fast: true, sitter: true, mun: mun('Z'), vand: -1 });
    if (tal && X[tal]) U.glod(c, X[tal], by - 96 * s, 70 * s, '255,214,150', 0.16);
    // bordet, kortleken och till sist dosan
    rekt(c, G.cx - 176 * s, by - 34 * s, 352 * s, 9 * s, '#5a3e24'); rekt(c, G.cx - 176 * s, by - 25 * s, 352 * s, 4 * s, '#2e1f12'); rekt(c, G.cx - 164 * s, by - 21 * s, 9 * s, 44 * s, '#3a2816'); rekt(c, G.cx + 155 * s, by - 21 * s, 9 * s, 44 * s, '#3a2816');
    for (i = 0; i < 5; i++) { c.save(); c.translate(G.cx - 40 * s + i * 9 * s, by - 36 * s); c.rotate(-0.2 + i * 0.1); rekt(c, -6 * s, -2 * s, 12 * s, 3 * s, i % 2 ? '#e9e2d0' : '#b23a2e'); c.restore(); }
    if (S.dosa) { rekt(c, G.cx + 44 * s, by - 41 * s, 20 * s, 7 * s, '#d9b45a'); rekt(c, G.cx + 44 * s, by - 41 * s, 20 * s, 2 * s, '#f2dc96'); U.glod(c, G.cx + 54 * s, by - 38 * s, 30 * s, '255,220,140', 0.35); }
    // presidenten vid dörren
    person(c, 'perez', G.sta ? G.cx - 176 * s : G.cx - 236 * s, by + 34 * s, s * 1.12, { fast: true, mun: tal === 'P' ? 0.5 + 0.5 * Math.abs(Math.sin(t * 8)) : 0, arm: tal === 'P' ? 0.5 : 0 });
    c.fillStyle = 'rgba(8,5,3,0.1)'; c.fillRect(0, 0, G.B, G.H);
  }
};

// ═════════ Salen på San Juan de Dios ═════════
P.sjukhus = {
  bak: function (c, G) {
    var s = G.s, gy = G.gy + 46 * s, i;
    c.fillStyle = grad(c, 0, gy, [[0, '#2a2a30'], [1, '#4c4a46']]); c.fillRect(0, 0, G.B, gy);
    // valvfönster mot kvällen
    for (i = -2; i <= 2; i++) { var wx = G.cx + i * 150 * s; c.fillStyle = '#1a1a20'; c.beginPath(); c.moveTo(wx - 34 * s, gy - 60 * s); c.lineTo(wx - 34 * s, gy - 170 * s); c.arc(wx, gy - 170 * s, 34 * s, Math.PI, 0); c.lineTo(wx + 34 * s, gy - 60 * s); c.closePath(); c.fill(); c.fillStyle = grad(c, gy - 204 * s, gy - 60 * s, [[0, '#2c3860'], [1, '#a8684c']]); c.beginPath(); c.moveTo(wx - 29 * s, gy - 64 * s); c.lineTo(wx - 29 * s, gy - 170 * s); c.arc(wx, gy - 170 * s, 29 * s, Math.PI, 0); c.lineTo(wx + 29 * s, gy - 64 * s); c.closePath(); c.fill(); rekt(c, wx - 1.5 * s, gy - 200 * s, 3 * s, 138 * s, '#1a1a20'); rekt(c, wx - 29 * s, gy - 130 * s, 58 * s, 3 * s, '#1a1a20'); }
    rekt(c, 0, gy - 44 * s, G.B, 44 * s, '#3a3836'); rekt(c, 0, gy - 46 * s, G.B, 3 * s, '#6a665e');
    c.fillStyle = grad(c, gy, G.H, [[0, '#4a443c'], [1, '#17140f']]); c.fillRect(0, gy, G.B, G.H - gy);
    for (i = 0; i < 14; i++) linje(c, G.cx + (i - 7) * 70 * s, gy, G.cx + (i - 7) * 190 * s, G.H, 'rgba(0,0,0,0.25)', 1.2);
    // sängarna längs väggen
    for (i = -3; i <= 3; i++) { if (i === 0) continue; var bx = G.cx + i * 104 * s, by = gy + 16 * s; rekt(c, bx - 34 * s, by - 30 * s, 3 * s, 34 * s, '#17140f'); rekt(c, bx + 31 * s, by - 20 * s, 3 * s, 24 * s, '#17140f'); rekt(c, bx - 34 * s, by - 12 * s, 68 * s, 5 * s, '#17140f'); c.fillStyle = '#d6d0c2'; U.rund(c, bx - 31 * s, by - 22 * s, 62 * s, 11 * s, 4 * s); c.fill(); ell(c, bx - 4 * s, by - 24 * s, 22 * s, 7 * s, '#c2bcae'); cirkel(c, bx - 24 * s, by - 26 * s, 5.5 * s, '#b98b62'); rekt(c, bx - 31 * s, by - 24 * s, 14 * s, 5 * s, '#ece6d8'); }
  },
  fram: function (c, G, t, S) {
    var s = G.s, gy = G.gy + 46 * s, fl = 0.9 + 0.1 * Math.sin(t * 8) * Math.sin(t * 3.1), lx = G.cx - 6 * s, ly = gy - 150 * s;
    person(c, 'fuenzalida', G.cx - 60 * s, gy + 40 * s, s * 1.12, { mun: S.talar === 'D' ? 0.5 + 0.5 * Math.abs(Math.sin(t * 8)) : 0, arm: S.talar === 'D' ? 0.45 : 0 });
    person(c, 'gomez', G.cx + 52 * s, gy + 42 * s, s * 1.1, { vand: -1, mun: S.talar === 'G' ? 0.5 + 0.5 * Math.abs(Math.sin(t * 8)) : 0 });
    linje(c, lx, 0, lx, ly - 8 * s, '#0c0a08', 2 * s); rekt(c, lx - 8 * s, ly - 8 * s, 16 * s, 18 * s, '#2a2420'); rekt(c, lx - 5 * s, ly - 5 * s, 10 * s, 12 * s, '#ffe0a0'); U.glod(c, lx, ly, 300 * s * fl, '255,206,140', 0.36);
    c.fillStyle = 'rgba(6,6,10,0.16)'; c.fillRect(0, 0, G.B, G.H);
  }
};
R.PLATSER = Object.keys(P);
})();
