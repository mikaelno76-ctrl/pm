/* Fälttåget – resan till Chile, bilderna (ft_chile_rit.js).

   Nio platser, målade direkt på duken: passet över Anderna, presidentens rum i La Moneda, tåget på viadukten,
   hamnen i Valparaíso, stranden, krogen i gränden, slätten på Playa Ancha, bukten med fartygen och kajen om kvällen.
   Det som står stilla målas en gång till en egen duk (bak), det som rör sig ritas varje bildruta (fram).
   FT.ChileRit.rita(M, c, S) ritar den plats som står i S.plats. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U, R = FT.ChileRit = {};
var TAU = Math.PI * 2;

// ═════════ Små verktyg ═════════
function grad(c, y0, y1, stopp) { var g = c.createLinearGradient(0, y0, 0, y1); stopp.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
function poly(c, p, farg) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); if (farg) { c.fillStyle = farg; c.fill(); } }
function rekt(c, x, y, b, h, farg) { c.fillStyle = farg; c.fillRect(x, y, b, h); }
function cirkel(c, x, y, r, farg) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = farg; c.fill(); }
function ell(c, x, y, rx, ry, farg, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = farg; c.fill(); }
function linje(c, x0, y0, x1, y1, farg, b) { c.strokeStyle = farg; c.lineWidth = b || 1; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
// en taggig bergskam från vänster till höger: [x, y] i världen, med små hack emellan
function kam(c, G, y, hojd, n, fro, farg, sno) {
  var r = U.rng(fro), p = [0, G.H], i, top = [];
  for (i = 0; i <= n; i++) { var x = G.B * i / n, yy = y - hojd * (0.35 + 0.65 * r()) * (i % 2 ? 1 : 0.55); p.push(x, yy); top.push(x, yy); }
  p.push(G.B, G.H); poly(c, p, farg);
  if (sno) for (i = 1; i < n; i += 2) { var tx = top[2 * i], ty = top[2 * i + 1], d = hojd * 0.3; poly(c, [tx, ty, tx - d * 0.55, ty + d * 0.9, tx - d * 0.15, ty + d * 0.6, tx + d * 0.1, ty + d, tx + d * 0.5, ty + d * 0.75], sno); }
}

// ═════════ Folk ═════════
// En stående eller sittande figur med fötterna i (x, y). o: { rock, byx, hud, hatt, hattf, bred, lang, skagg, glas, har, band, sitter, vand, mage, svard, gevar, vaska }
function figur(c, x, y, s, o) {
  o = o || {};
  var b = (o.bred || 1) * s, l = (o.lang || 1) * s, v = o.vand === -1 ? -1 : 1, ben = o.sitter ? 16 * l : 40 * l, kr = 46 * l, hy = y - ben - kr - 9 * l, gung = o.gung || 0;
  var rock = o.rock || '#3a3f52', byx = o.byx || '#2a2622', hud = o.hud || '#b98b62', SK = 'rgba(0,0,0,0.2)';
  // när scenen ger figuren mörk hy är den en siluett i motljus: då får den inga ljusa detaljer och inget ansikte
  var hn = parseInt(hud.slice(1), 16), sil = /^#[0-9a-f]{6}$/i.test(hud) && ((hn >> 16) * 0.3 + ((hn >> 8) & 255) * 0.59 + (hn & 255) * 0.11) < 64, LJ = sil ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.13)', VIT = sil ? 'rgba(255,255,255,0.05)' : 'rgba(238,232,216,0.92)';
  c.save(); c.translate(x, y); c.scale(v, 1); c.translate(-x, -y); c.lineJoin = 'round';
  // skuggan på marken
  ell(c, x + 2 * b, y + 1.2 * l, (o.sitter ? 21 : 15) * b, 2.6 * l, 'rgba(0,0,0,0.2)');
  // ben: byxor som smalnar, och skor med tå
  function sko(x0, x1) { c.fillStyle = '#17120e'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0, y - 4.4 * l); c.lineTo(x0 + (x1 - x0) * 0.55, y - 4.4 * l); c.quadraticCurveTo(x1, y - 3.6 * l, x1, y - 1 * l); c.lineTo(x1, y); c.closePath(); c.fill(); if (!sil) { c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x0 + (x1 - x0) * 0.5, y - 3.6 * l, (x1 - x0) * 0.3, 1 * l); } }
  function byxben(xa, xb, topp, bak) { c.fillStyle = byx; c.beginPath(); c.moveTo(xa - 0.6 * b, topp); c.lineTo(xb + 0.6 * b, topp); c.lineTo(xb - 0.4 * b, y - 3.6 * l); c.lineTo(xa + 0.6 * b, y - 3.6 * l); c.closePath(); c.fill(); c.fillStyle = bak ? SK : LJ; c.beginPath(); c.moveTo(bak ? xa - 0.6 * b : xb - 2.6 * b, topp); c.lineTo(bak ? xb + 0.6 * b : xb + 0.6 * b, topp); c.lineTo(xb - 0.4 * b, y - 3.6 * l); c.lineTo(bak ? xa + 0.6 * b : xb - 2.6 * b, y - 3.6 * l); c.closePath(); c.fill(); }
  if (o.sitter) {
    byxben(x - 1 * b, x + 7 * b, y - ben - 2 * l, true); sko(x - 2 * b, x + 11 * b);
    c.fillStyle = byx; U.rund(c, x - 10 * b, y - ben - 7 * l, 28 * b, 10 * l, 4 * l); c.fill(); c.fillStyle = SK; c.fillRect(x - 9 * b, y - ben - 0.4 * l, 26 * b, 2.6 * l);
    byxben(x + 9 * b, x + 17 * b, y - ben - 2 * l, false); sko(x + 8 * b, x + 21 * b);
  } else { byxben(x - 9 * b, x - 1 * b, y - ben - 2 * l, true); sko(x - 10 * b, x + 2 * b); byxben(x + 1 * b, x + 9 * b, y - ben - 2 * l, false); sko(x + 0.4 * b, x + 13 * b); }
  // rock
  var ty = y - ben + gung, by = ty - kr, m = (o.mage || 0) * b, hyg = hy + gung, ah = o.arm == null ? 0 : o.arm;
  // armen på bortre sidan, bakom kroppen
  // (hx, hyy) är handens mitt, på samma ställe som förut, så att det figuren håller i hamnar rätt
  function arm(ax, ay, ex, ey, hx, hyy, mork) {
    var dx = hx - ex, dy = hyy - ey, d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; var mx = hx - dx * 4 * l, my = hyy - dy * 4 * l;
    c.lineCap = 'round'; c.strokeStyle = rock; c.lineWidth = 7.4 * b; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ex, ey); c.lineTo(mx, my); c.stroke(); if (mork) { c.strokeStyle = SK; c.stroke(); } else { c.strokeStyle = LJ; c.lineWidth = 2.2 * b; c.beginPath(); c.moveTo(ax + 1.6 * b, ay); c.lineTo(ex + 1.6 * b, ey); c.stroke(); }
    c.lineCap = 'butt'; c.strokeStyle = o.manschett || VIT; c.lineWidth = 6.4 * b; c.beginPath(); c.moveTo(mx - dx * 0.4 * l, my - dy * 0.4 * l); c.lineTo(mx + dx * 1.6 * l, my + dy * 1.6 * l); c.stroke();
    ell(c, hx, hyy, 3.3 * s, 3.9 * s, hud, Math.atan2(dy, dx) + Math.PI / 2); cirkel(c, hx - dx * 0.6 * l + dy * 2.8 * s, hyy - dy * 0.6 * l - dx * 2.8 * s, 1.4 * s, hud); }
  arm(x - 11.4 * b, by + 7 * l, x - 14.8 * b, by + 19 * l, x - 14 * b, by + 32 * l, true);
  c.fillStyle = rock; c.beginPath(); c.moveTo(x - 13 * b, by + 6 * l); c.quadraticCurveTo(x - 14 * b, by, x - 7 * b, by - 1 * l); c.lineTo(x + 7 * b, by - 1 * l); c.quadraticCurveTo(x + 14 * b, by, x + 13 * b, by + 6 * l);
  c.quadraticCurveTo(x + 15 * b + m, ty - 14 * l, x + 12 * b + m * 0.4, ty + 3 * l); c.lineTo(x - 12 * b, ty + 3 * l); c.closePath(); c.fill();
  c.save(); c.clip();
  c.fillStyle = SK; c.fillRect(x - 16 * b, by - 2 * l, 8.6 * b, kr + 8 * l); c.fillStyle = 'rgba(0,0,0,0.1)'; c.fillRect(x - 7.4 * b, by - 2 * l, 3 * b, kr + 8 * l);
  c.fillStyle = LJ; c.fillRect(x + 7 * b + m * 0.4, by + 4 * l, 3 * b, kr);
  // skjortbröst och kragar
  if (!o.vast) { c.fillStyle = o.skjorta || VIT; poly(c, [x - 3.4 * b, by - 1 * l, x + 4.4 * b, by - 1 * l, x + 1 * b, by + 9 * l]); c.fill(); c.fillStyle = 'rgba(0,0,0,0.24)'; poly(c, [x - 7 * b, by - 1 * l, x - 3.4 * b, by - 1 * l, x + 1 * b, by + 9 * l, x - 1.6 * b, by + 13 * l]); c.fill(); poly(c, [x + 7.4 * b, by - 1 * l, x + 4.4 * b, by - 1 * l, x + 1 * b, by + 9 * l, x + 3.6 * b, by + 13 * l]); c.fill(); }
  else { c.fillStyle = VIT; poly(c, [x - 4.6 * b, by - 1 * l, x + 5.4 * b, by - 1 * l, x + 0.6 * b, by + 7 * l]); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = Math.max(0.6, 0.9 * s); c.beginPath(); c.moveTo(x + 1 * b, by + (o.vast ? 7 : 9) * l); c.lineTo(x + 1.6 * b + m * 0.5, ty + 3 * l); c.stroke();
  c.restore();
  if (o.band) { c.fillStyle = o.band; c.fillRect(x - 12.5 * b, ty - 10 * l, 25 * b + m * 0.6, 4 * l); if (!sil) { c.fillStyle = '#c9a55a'; c.fillRect(x + 0.4 * b, ty - 10.6 * l, 4.6 * b, 5.2 * l); c.fillStyle = o.band; c.fillRect(x + 1.6 * b, ty - 9.4 * l, 2.2 * b, 2.8 * l); } }
  if (o.vast) { c.fillStyle = o.vast; poly(c, [x - 4 * b, by + 2 * l, x + 4 * b, by + 2 * l, x + 6 * b + m * 0.5, ty - 6 * l, x - 3 * b, ty - 6 * l]); c.fill(); c.fillStyle = SK; poly(c, [x - 4 * b, by + 2 * l, x - 1.4 * b, by + 2 * l, x - 0.6 * b, ty - 6 * l, x - 3 * b, ty - 6 * l]); c.fill(); }
  if (o.knappar) { for (var k = 0; k < 4; k++) { cirkel(c, x + 1 * b, by + (9 + k * 9) * l, 1.5 * s, o.knappar); cirkel(c, x + 0.6 * b, by + (8.6 + k * 9) * l, 0.6 * s, 'rgba(255,255,255,0.5)'); } }
  // armen på hitsidan: den kan lyftas (o.arm)
  arm(x + 11.4 * b, by + 7 * l, x + (15.6 + 1 * ah) * b, by + (19 - 1 * ah) * l, x + (15 + 6 * ah) * b, by + (32 - 26 * ah) * l, false);
  // hals och huvud: ansiktet är vänt en aning åt det håll figuren ser
  c.fillStyle = hud; c.fillRect(x - 3.2 * s, hyg + 6 * s, 7.4 * s, by - hyg - 5 * s); c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x - 3.2 * s, hyg + 8.6 * s, 7.4 * s, 2.4 * s);
  ell(c, x - 8.6 * s, hyg + 0.6 * s, 2 * s, 3 * s, hud); ell(c, x - 8.6 * s, hyg + 0.6 * s, 1 * s, 1.7 * s, 'rgba(0,0,0,0.18)');
  c.fillStyle = hud; c.beginPath(); c.moveTo(x - 8.8 * s, hyg - 2 * s); c.bezierCurveTo(x - 9 * s, hyg - 11.6 * s, x + 9.2 * s, hyg - 11.6 * s, x + 9.2 * s, hyg - 2 * s); c.bezierCurveTo(x + 9.4 * s, hyg + 4 * s, x + 7 * s, hyg + 9.4 * s, x + 1.6 * s, hyg + 10 * s); c.bezierCurveTo(x - 4.6 * s, hyg + 10 * s, x - 8.6 * s, hyg + 5 * s, x - 8.8 * s, hyg - 2 * s); c.closePath(); c.fill();
  c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(x - 10 * s, hyg - 12 * s, 6.4 * s, 24 * s); if (!sil) { c.fillStyle = 'rgba(190,80,60,0.16)'; c.beginPath(); c.arc(x + 6 * s, hyg + 3.6 * s, 2.6 * s, 0, TAU); c.fill(); } c.restore();
  if (o.har) { c.fillStyle = o.har; c.beginPath(); c.moveTo(x - 9.4 * s, hyg + 2 * s); c.bezierCurveTo(x - 11 * s, hyg - 13 * s, x + 10.4 * s, hyg - 13.6 * s, x + 9.6 * s, hyg - 3.4 * s); c.bezierCurveTo(x + 6 * s, hyg - 8 * s, x - 2 * s, hyg - 8.6 * s, x - 6 * s, hyg - 5 * s); c.quadraticCurveTo(x - 7 * s, hyg - 1 * s, x - 7.4 * s, hyg + 2 * s); c.closePath(); c.fill(); }
  if (o.polisonger) { c.fillStyle = o.polisonger; c.beginPath(); c.moveTo(x - 9.4 * s, hyg - 3 * s); c.lineTo(x - 5.6 * s, hyg - 3 * s); c.quadraticCurveTo(x - 4.6 * s, hyg + 4 * s, x - 2.6 * s, hyg + 8 * s); c.lineTo(x - 6.6 * s, hyg + 7 * s); c.quadraticCurveTo(x - 9.6 * s, hyg + 3 * s, x - 9.4 * s, hyg - 3 * s); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x + 9.4 * s, hyg - 3 * s); c.lineTo(x + 7.4 * s, hyg - 3 * s); c.quadraticCurveTo(x + 7.6 * s, hyg + 4 * s, x + 5.6 * s, hyg + 8.6 * s); c.lineTo(x + 7.6 * s, hyg + 7 * s); c.quadraticCurveTo(x + 9.8 * s, hyg + 3 * s, x + 9.4 * s, hyg - 3 * s); c.closePath(); c.fill(); }
  if (o.skagg) { c.fillStyle = o.skagg; c.beginPath(); c.moveTo(x - 8.8 * s, hyg + 0.6 * s); c.quadraticCurveTo(x - 5.6 * s, hyg + 3 * s, x - 1 * s, hyg + 3.4 * s); c.lineTo(x + 6 * s, hyg + 3.4 * s); c.quadraticCurveTo(x + 8.6 * s, hyg + 2.6 * s, x + 9.2 * s, hyg + 0.6 * s); c.bezierCurveTo(x + 9.6 * s, hyg + 6 * s, x + 7 * s, hyg + 12.4 * s, x + 1.6 * s, hyg + 13 * s); c.bezierCurveTo(x - 5 * s, hyg + 12.6 * s, x - 9 * s, hyg + 6 * s, x - 8.8 * s, hyg + 0.6 * s); c.closePath(); c.fill(); }
  if (!sil) {
  // ögon, ögonbryn, näsa och mun
  var og = o.har && /^#[ef]/.test(o.har) ? '#8a8478' : '#1c140e';
  if (!o.glas) { ell(c, x + 0.8 * s, hyg - 0.6 * s, 1.15 * s, 1.5 * s, '#1c140e'); ell(c, x + 6.2 * s, hyg - 0.6 * s, 1.05 * s, 1.5 * s, '#1c140e'); }
  else { cirkel(c, x + 1.5 * s, hyg, 1 * s, '#1c140e'); cirkel(c, x + 7 * s, hyg, 0.9 * s, '#1c140e'); }
  c.strokeStyle = o.har && !/^#[ef]/.test(o.har) ? o.har : og; c.lineWidth = Math.max(0.7, 1.1 * s); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 1 * s, hyg - 3.4 * s); c.lineTo(x + 2.4 * s, hyg - 3.8 * s); c.moveTo(x + 4.8 * s, hyg - 3.8 * s); c.lineTo(x + 7.8 * s, hyg - 3.4 * s); c.stroke();
  c.strokeStyle = 'rgba(70,36,20,0.5)'; c.lineWidth = Math.max(0.7, 1 * s); c.beginPath(); c.moveTo(x + 4 * s, hyg - 0.4 * s); c.quadraticCurveTo(x + 5.6 * s, hyg + 2 * s, x + 5.2 * s, hyg + 3 * s); c.lineTo(x + 3.4 * s, hyg + 3.2 * s); c.stroke();
  if (o.glas) { c.strokeStyle = '#d9c890'; c.lineWidth = 1.2 * s; c.beginPath(); c.arc(x + 1.5 * s, hyg, 3 * s, 0, TAU); c.stroke(); c.beginPath(); c.arc(x + 7 * s, hyg, 2.4 * s, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(x + 4.5 * s, hyg - 0.4 * s); c.lineTo(x + 4.7 * s, hyg - 0.4 * s); c.moveTo(x - 1.5 * s, hyg - 0.4 * s); c.lineTo(x - 8 * s, hyg - 1.4 * s); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.arc(x + 1.5 * s, hyg, 2.6 * s, 0, TAU); c.arc(x + 7 * s, hyg, 2 * s, 0, TAU); c.fill(); }
  if (o.mun) { c.fillStyle = '#3a1612'; c.beginPath(); c.ellipse(x + 3.5 * s, hyg + 5.6 * s, 3.2 * s, 2.4 * s * o.mun, 0, 0, TAU); c.fill(); }
  else { c.strokeStyle = o.skagg ? 'rgba(0,0,0,0.5)' : 'rgba(90,34,24,0.7)'; c.lineWidth = Math.max(0.7, 1 * s); c.beginPath(); c.moveTo(x + 1 * s, hyg + 5.8 * s); c.quadraticCurveTo(x + 3.6 * s, hyg + 6.5 * s, x + 6 * s, hyg + 5.6 * s); c.stroke(); }
  }
  if (o.knut) { cirkel(c, x - 1 * s, hyg - 11.6 * s, 3.6 * s, o.har || '#15110e'); c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.arc(x, hyg - 12.4 * s, 1.4 * s, 0, TAU); c.fill(); }
  // hatt
  var hf = o.hattf || '#1c1a18';
  if (o.hatt === 'kepi') {
    c.fillStyle = hf; c.beginPath(); c.moveTo(x - 9.6 * s, hyg - 5 * s); c.lineTo(x - 8.6 * s, hyg - 13.6 * s); c.quadraticCurveTo(x + 1 * s, hyg - 15.6 * s, x + 9.4 * s, hyg - 12.6 * s); c.lineTo(x + 9.8 * s, hyg - 5 * s); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.1)'; c.beginPath(); c.ellipse(x + 0.6 * s, hyg - 13.6 * s, 8.8 * s, 1.5 * s, 0.06, 0, TAU); c.fill();
    if (o.hattband) { c.fillStyle = o.hattband; c.fillRect(x - 9.4 * s, hyg - 8.6 * s, 19 * s, 2.6 * s); }
    c.fillStyle = '#0e0c0b'; c.beginPath(); c.moveTo(x + 1 * s, hyg - 5.4 * s); c.lineTo(x + 9.8 * s, hyg - 5.4 * s); c.quadraticCurveTo(x + 15.6 * s, hyg - 4.6 * s, x + 16 * s, hyg - 2.6 * s); c.quadraticCurveTo(x + 8 * s, hyg - 4 * s, x + 1 * s, hyg - 3.4 * s); c.closePath(); c.fill(); c.fillStyle = hf; c.fillRect(x - 9.6 * s, hyg - 6 * s, 19.4 * s, 1.6 * s);
  } else if (o.hatt === 'hog') {
    c.fillStyle = hf; c.beginPath(); c.moveTo(x - 7.6 * s, hyg - 7 * s); c.lineTo(x - 8.6 * s, hyg - 24 * s); c.quadraticCurveTo(x, hyg - 25.6 * s, x + 8.6 * s, hyg - 24 * s); c.lineTo(x + 7.6 * s, hyg - 7 * s); c.closePath(); c.fill();
    if (!sil) { c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(x + 3 * s, hyg - 23 * s, 2.4 * s, 14 * s); c.fillStyle = 'rgba(120,40,40,0.7)'; c.fillRect(x - 7.8 * s, hyg - 10.6 * s, 15.6 * s, 2.6 * s); }
    ell(c, x, hyg - 7 * s, 13.6 * s, 2.6 * s, hf);
  } else if (o.hatt === 'stra') {
    ell(c, x, hyg - 7 * s, 17 * s, 4 * s, hf); c.fillStyle = 'rgba(0,0,0,0.16)'; c.beginPath(); c.ellipse(x, hyg - 6.2 * s, 17 * s, 3.2 * s, 0, 0, Math.PI); c.fill();
    c.beginPath(); c.ellipse(x, hyg - 9 * s, 9 * s, 7 * s, 0, Math.PI, TAU); c.fillStyle = hf; c.fill(); c.fillStyle = 'rgba(90,50,30,0.75)'; c.fillRect(x - 8.8 * s, hyg - 10.4 * s, 17.6 * s, 2 * s);
  } else if (o.hatt === 'mossa') {
    c.fillStyle = hf; c.beginPath(); c.arc(x, hyg - 3 * s, 10 * s, Math.PI, TAU); c.fill(); c.beginPath(); c.moveTo(x + 2 * s, hyg - 4 * s); c.lineTo(x + 10 * s, hyg - 4 * s); c.quadraticCurveTo(x + 14 * s, hyg - 3.4 * s, x + 14.4 * s, hyg - 1.6 * s); c.lineTo(x + 2 * s, hyg - 1.8 * s); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.1)'; c.beginPath(); c.arc(x + 3 * s, hyg - 6 * s, 4 * s, Math.PI * 1.1, Math.PI * 1.9); c.fill();
  }
  // det han bär
  if (o.svard) { linje(c, x - 12 * b, ty - 6 * l, x - 30 * b, ty + 14 * l, '#20181a', 3 * s); linje(c, x - 11 * b, ty - 10 * l, x - 22 * b, ty + 6 * l, '#20181a', 2.4 * s); linje(c, x - 10 * b, ty - 9 * l, x - 6 * b, ty - 13 * l, '#c9a55a', 2.4 * s); linje(c, x - 28.6 * b, ty + 12.4 * l, x - 30 * b, ty + 14 * l, '#c9a55a', 3 * s); }
  if (o.gevar) { linje(c, x + 13 * b, y - 2 * l, x + 19 * b, hy - 22 * s, '#1c140e', 3.6 * s); linje(c, x + 13 * b, y - 2 * l, x + 19 * b, hy - 22 * s, '#5a3e24', 2.4 * s); linje(c, x + 16.4 * b, (y - 2 * l + hy - 22 * s) / 2, x + 19 * b, hy - 22 * s, '#6a6e74', 1.6 * s); linje(c, x + 19 * b, hy - 22 * s, x + 20 * b, hy - 32 * s, '#cfcfcf', 1.2 * s); }
  if (o.vaska) { linje(c, x - 14 * b, ty - 16 * l, x + 8 * b, by + 2 * l, o.vaska, 2 * s); c.fillStyle = o.vaska; U.rund(c, x - 20 * b, ty - 16 * l, 12 * b, 14 * l, 2 * s); c.fill(); c.fillStyle = SK; c.fillRect(x - 20 * b, ty - 16 * l, 12 * b, 4.6 * l); c.fillStyle = '#c9a55a'; c.fillRect(x - 15 * b, ty - 12.6 * l, 2 * b, 2.4 * l); }
  if (o.pack) { c.fillStyle = o.pack; U.rund(c, x - 22 * b, by - 6 * l, 15 * b, 34 * l, 4 * s); c.fill(); U.rund(c, x - 26 * b, by + 2 * l, 12 * b, 26 * l, 4 * s); c.fill(); c.fillStyle = SK; U.rund(c, x - 26 * b, by + 2 * l, 5 * b, 26 * l, 3 * s); c.fill(); }
  c.restore();
}
var FOLK = {
  perez: { rock: '#22222a', byx: '#2b2b33', hud: '#d9ab86', har: '#e9e6de', polisonger: '#e9e6de', glas: true, mage: 7, bred: 1.18, vast: '#7a2f2a', knappar: '#d9c890' },
  tomas: { rock: '#6b5a3c', byx: '#3a3226', hud: '#c9966c', har: '#2a1c12', bred: 0.9, lang: 1.02 },
  rojas: { rock: '#8a2a26', byx: '#e4dcc8', hud: '#a8754e', hatt: 'kepi', hattf: '#1c1a18', hattband: '#c9a55a', band: '#1c1a18' },
  bloom: { rock: '#7a2622', byx: '#d9d1bd', hud: '#8a5a3a', hatt: 'kepi', hattf: '#1c1a18', bred: 1.42, lang: 1.2, band: '#1c1a18', skagg: '#1c1410' },
  villalba: { rock: '#8a2a26', byx: '#e4dcc8', hud: '#b3805a', hatt: 'kepi', hattf: '#1c1a18', bred: 0.82, lang: 0.9, har: '#15100c', band: '#1c1a18', gevar: true },
  gomez: { rock: '#3d4a5c', byx: '#2c3038', hud: '#b98b62', har: '#1c1410', bred: 0.88, lang: 0.98, vaska: '#6a4a2c', hatt: 'stra', hattf: '#cdb98a' },
  takeda: { rock: '#1d2630', byx: '#3a3f46', hud: '#d2aa84', har: '#15110e', knut: true, band: '#6a6f76', svard: true, bred: 1.02 },
  du: { rock: '#2a2c36', byx: '#22242c', hud: '#9a7252', har: '#17120e' }
};
// På en stående skärm ryms inte hela bredden: folket dras in mot mitten (fx), utom den som hör ihop med något i bilden (fast).
var KX = 1, CX = 0;
function fx(x) { return CX + (x - CX) * KX; }
function person(c, vem, x, y, s, extra) { var o = {}, b = FOLK[vem], k; for (k in b) o[k] = b[k]; for (k in extra || {}) o[k] = extra[k]; figur(c, o.fast ? x : fx(x), y, s * 1.24, o); }
function masar(c, G, t, n, y0) { for (var i = 0; i < n; i++) { var x = ((t * (14 + i * 5) + i * 310) % (G.B + 120 * G.s)) - 60 * G.s, y = y0 + Math.sin(t * 0.7 + i * 2.3) * 16 * G.s - i * 22 * G.s, v = Math.sin(t * 7 + i) * 4 * G.s, s = G.s * (0.8 + 0.25 * (i % 3)); c.strokeStyle = 'rgba(250,250,246,0.9)'; c.lineWidth = 1.7 * s; c.beginPath(); c.moveTo(x - 9 * s, y - v); c.quadraticCurveTo(x - 4 * s, y - 3 * s, x, y); c.quadraticCurveTo(x + 4 * s, y - 3 * s, x + 9 * s, y - v); c.stroke(); } }
R.person = person;

// ═════════ Fartyg och annat som återkommer ═════════
function korvett(c, x, y, s, natt, rok, t) {      // Esmeralda: tre master, skorsten, vit rand med kanonportar
  var sk = natt ? '#14161c' : '#23201c';
  poly(c, [x - 96 * s, y - 14 * s, x + 86 * s, y - 14 * s, x + 104 * s, y - 20 * s, x + 80 * s, y, x - 86 * s, y], sk);
  if (!natt) { rekt(c, x - 90 * s, y - 11 * s, 172 * s, 3.4 * s, '#e9e2cf'); for (var i = 0; i < 10; i++) rekt(c, x - 80 * s + i * 16 * s, y - 10.6 * s, 5 * s, 2.6 * s, '#17140f'); }
  [[-58, 92], [-4, 106], [50, 88]].forEach(function (m) { linje(c, x + m[0] * s, y - 14 * s, x + m[0] * s, y - m[1] * s, sk, 2.6 * s); linje(c, x + (m[0] - 20) * s, y - m[1] * 0.62 * s, x + (m[0] + 20) * s, y - m[1] * 0.62 * s, sk, 1.8 * s); linje(c, x + (m[0] - 14) * s, y - m[1] * 0.86 * s, x + (m[0] + 14) * s, y - m[1] * 0.86 * s, sk, 1.4 * s); });
  c.strokeStyle = natt ? 'rgba(20,22,28,0.8)' : 'rgba(35,32,28,0.55)'; c.lineWidth = 0.8 * s; c.beginPath(); c.moveTo(x - 96 * s, y - 14 * s); c.lineTo(x - 58 * s, y - 92 * s); c.lineTo(x - 4 * s, y - 106 * s); c.lineTo(x + 50 * s, y - 88 * s); c.lineTo(x + 104 * s, y - 20 * s); c.stroke();
  rekt(c, x + 18 * s, y - 40 * s, 9 * s, 27 * s, natt ? '#101216' : '#2f2a24');
  if (!natt) { rekt(c, x - 100 * s, y - 34 * s, 1.5 * s, 20 * s, sk); c.fillStyle = '#fff'; c.fillRect(x - 118 * s, y - 34 * s, 18 * s, 6 * s); c.fillStyle = '#d52b1e'; c.fillRect(x - 118 * s, y - 28 * s, 18 * s, 6 * s); c.fillStyle = '#0039a6'; c.fillRect(x - 106 * s, y - 34 * s, 6 * s, 6 * s); }
  if (rok) rokpelare(c, x + 22 * s, y - 42 * s, s, t, natt ? '70,74,86' : '90,88,84');
}
function angare(c, x, y, s, t) {      // Maipú: hjulångare med två master
  poly(c, [x - 62 * s, y - 11 * s, x + 56 * s, y - 11 * s, x + 70 * s, y - 16 * s, x + 52 * s, y, x - 56 * s, y], '#2a231c'); rekt(c, x - 58 * s, y - 9 * s, 112 * s, 2.6 * s, '#b9a57a');
  ell(c, x + 2 * s, y - 9 * s, 17 * s, 13 * s, '#3a3026'); ell(c, x + 2 * s, y - 9 * s, 12 * s, 9 * s, '#4c4034');
  linje(c, x - 34 * s, y - 11 * s, x - 34 * s, y - 62 * s, '#2a231c', 2.2 * s); linje(c, x + 36 * s, y - 11 * s, x + 36 * s, y - 56 * s, '#2a231c', 2.2 * s);
  rekt(c, x - 6 * s, y - 38 * s, 8 * s, 26 * s, '#1f1a16'); rokpelare(c, x - 2 * s, y - 40 * s, s, t, '80,78,74');
}
function rokpelare(c, x, y, s, t, farg) { for (var i = 0; i < 7; i++) { var u = ((t * 0.22 + i / 7) % 1), r = (5 + 16 * u) * s; ell(c, x + u * 60 * s + Math.sin(i * 2.1 + t) * 3 * s, y - u * 46 * s, r, r * 0.8, 'rgba(' + farg + ',' + (0.34 * (1 - u)) + ')'); } }
// hus som klättrar uppför en kulle
function kullstad(c, G, r, x0, x1, yTop, yBot, n, natt) {
  var farger = natt ? ['#262a36', '#2c2f3c', '#22252f'] : ['#ead9b8', '#d8c49c', '#e6cfa8', '#c9a882', '#efe4cc', '#b9c2c4', '#d9a98a'];
  for (var i = 0; i < n; i++) {
    var u = r(), x = x0 + (x1 - x0) * r(), y = yTop + (yBot - yTop) * u, st = (0.55 + 0.75 * u) * G.s, b = (9 + r() * 9) * st, h = (7 + r() * 7) * st;
    rekt(c, x, y - h, b, h, farger[Math.floor(r() * farger.length)]);
    rekt(c, x - 1 * st, y - h - 2.4 * st, b + 2 * st, 3.6 * st, natt ? '#1a1c24' : (r() < 0.7 ? '#9a4a34' : '#6f6a62'));
    if (natt) { if (r() < 0.45) rekt(c, x + b * 0.3, y - h * 0.62, 2.2 * st, 2.6 * st, 'rgba(255,208,120,' + (0.5 + r() * 0.5) + ')'); }
    else if (r() < 0.6) rekt(c, x + b * 0.3, y - h * 0.62, 2 * st, 2.6 * st, 'rgba(40,40,50,0.55)');
  }
}
function vatten(c, G, y0, y1, a, b) { c.fillStyle = grad(c, y0, y1, [[0, a], [1, b]]); c.fillRect(0, y0, G.B, y1 - y0); }
function glitter(c, G, y0, y1, t, farg, n) { var r = U.rng(77); for (var i = 0; i < (n || 46); i++) { var x = r() * G.B, y = y0 + (y1 - y0) * r() * r(), l = (6 + r() * 16) * G.s * (0.4 + (y - y0) / (y1 - y0)), a = 0.5 + 0.5 * Math.sin(t * (0.9 + r() * 1.6) + i); if (a > 0.2) rekt(c, x, y, l, 1.2 * G.s, 'rgba(' + farg + ',' + (0.3 * a) + ')'); } }
function flagga(c, x, y, s, t, farg, farg2) { linje(c, x, y, x, y - 44 * s, '#2a231c', 2 * s); c.beginPath(); c.moveTo(x, y - 44 * s); for (var i = 0; i <= 6; i++) c.lineTo(x + i * 5 * s, y - 44 * s + Math.sin(t * 4 + i * 0.9) * 2 * s * (i / 6)); for (i = 6; i >= 0; i--) c.lineTo(x + i * 5 * s, y - 28 * s + Math.sin(t * 4 + i * 0.9) * 2 * s * (i / 6)); c.closePath(); c.fillStyle = farg; c.fill(); if (farg2) { c.fillStyle = farg2; c.fillRect(x + 9 * s, y - 41 * s, 10 * s, 10 * s); } }

// ═════════ Platserna ═════════
var PLATS = {};

// ── Passet vid Uspallata ──
PLATS.anderna = {
  bak: function (c, G) {
    c.fillStyle = grad(c, 0, G.gy, [[0, '#1a2140'], [0.45, '#4b5384'], [0.8, '#d9907a'], [1, '#f6d7a4']]); c.fillRect(0, 0, G.B, G.H);
    cirkel(c, G.B * 0.72, G.gy - 20 * G.s, 26 * G.s, 'rgba(255,236,190,0.9)'); U.glod(c, G.B * 0.72, G.gy - 20 * G.s, 190 * G.s, '255,214,150', 0.5);
    kam(c, G, G.gy - 30 * G.s, 190 * G.s, 9, 11, '#8d8fb2', 'rgba(250,244,236,0.95)');
    kam(c, G, G.gy + 10 * G.s, 150 * G.s, 7, 23, '#5d638c', 'rgba(236,232,236,0.9)');
    kam(c, G, G.gy + 60 * G.s, 110 * G.s, 6, 37, '#3c4162', 'rgba(210,212,226,0.7)');
    // sluttningen i förgrunden och stigen
    poly(c, [0, G.gy + 96 * G.s, G.B * 0.3, G.gy + 62 * G.s, G.B * 0.62, G.gy + 30 * G.s, G.B, G.gy - 16 * G.s, G.B, G.H, 0, G.H], '#23232c');
    var r = U.rng(5); for (var i = 0; i < 60; i++) { var x = r() * G.B, y = G.gy + 40 * G.s + r() * (G.H - G.gy); ell(c, x, y, (8 + r() * 26) * G.s, (3 + r() * 6) * G.s, 'rgba(' + (40 + r() * 26 | 0) + ',' + (40 + r() * 22 | 0) + ',' + (52 + r() * 20 | 0) + ',0.5)'); }
    c.strokeStyle = 'rgba(196,176,150,0.5)'; c.lineWidth = 5 * G.s; c.beginPath(); c.moveTo(0, G.gy + 98 * G.s); c.lineTo(G.B * 0.3, G.gy + 64 * G.s); c.lineTo(G.B * 0.62, G.gy + 32 * G.s); c.lineTo(G.B, G.gy - 14 * G.s); c.stroke();
  },
  fram: function (c, G, t, S) {
    // kondoren
    var kx = G.B * 0.3 + Math.cos(t * 0.25) * 90 * G.s, ky = G.gy - 150 * G.s + Math.sin(t * 0.5) * 16 * G.s, v = Math.sin(t * 0.25) * 0.3;
    c.strokeStyle = '#14121a'; c.lineWidth = 2.2 * G.s; c.beginPath(); c.moveTo(kx - 17 * G.s, ky - 4 * G.s + v * 10); c.quadraticCurveTo(kx - 6 * G.s, ky - 1 * G.s, kx, ky + 2 * G.s); c.quadraticCurveTo(kx + 6 * G.s, ky - 1 * G.s, kx + 17 * G.s, ky - 4 * G.s - v * 10); c.stroke();
    // mulorna i rad längs stigen
    var hem = !!S.hem, n = hem ? 7 : 6, farger = ['#2a2c36', '#8a2a26', '#7a2622', '#8a2a26', '#3d4a5c', '#3a3026', '#1d2630'];
    function stig(u) { var x = u * G.B, y = u < 0.3 ? G.gy + 98 * G.s - (u / 0.3) * 34 * G.s : u < 0.62 ? G.gy + 64 * G.s - ((u - 0.3) / 0.32) * 32 * G.s : G.gy + 32 * G.s - ((u - 0.62) / 0.38) * 46 * G.s; return [x, y]; }
    for (var i = 0; i < n; i++) {
      var u = hem ? 0.9 - i * 0.11 - ((t * 0.004) % 0.03) : 0.12 + i * 0.11 + ((t * 0.004) % 0.03), p = stig(u), s = G.s * 0.9, gg = Math.sin(t * 3 + i * 1.7) * 1.2 * s, d = hem ? -1 : 1;
      c.save(); c.translate(p[0], p[1] + gg); c.scale(d, 1);
      ell(c, 0, -13 * s, 17 * s, 8 * s, '#3a2c20'); rekt(c, -13 * s, -8 * s, 3.4 * s, 12 * s, '#2a2018'); rekt(c, 9 * s, -8 * s, 3.4 * s, 12 * s, '#2a2018'); rekt(c, -6 * s, -8 * s, 3 * s, 12 * s, '#241a14'); rekt(c, 4 * s, -8 * s, 3 * s, 12 * s, '#241a14');
      poly(c, [12 * s, -18 * s, 22 * s, -30 * s, 27 * s, -27 * s, 19 * s, -12 * s], '#3a2c20'); ell(c, 26 * s, -29 * s, 6 * s, 3.2 * s, '#3a2c20'); linje(c, 21 * s, -31 * s, 22 * s, -37 * s, '#3a2c20', 1.6 * s);
      if (i === n - 1 && !hem || (hem && i === 0 && false)) { rekt(c, -10 * s, -26 * s, 20 * s, 12 * s, '#6a5638'); }      // packmulan sist
      else { rekt(c, -5 * s, -36 * s, 10 * s, 20 * s, farger[i % farger.length]); cirkel(c, 0, -41 * s, 5 * s, '#a8754e'); rekt(c, -5.5 * s, -47 * s, 11 * s, 4 * s, '#17140f'); }
      c.restore();
    }
  }
};

// ── Presidentens rum i La Moneda ──
PLATS.moneda = {
  bak: function (c, G) {
    var s = G.s, gy = G.gy + 40 * s;
    c.fillStyle = grad(c, 0, gy, [[0, '#4a3524'], [1, '#6e5238']]); c.fillRect(0, 0, G.B, gy);
    var r = U.rng(3), i; for (i = 0; i < 26; i++) rekt(c, r() * G.B, r() * gy, (30 + r() * 70) * s, 1, 'rgba(255,230,180,0.035)');
    for (i = 0; i < 60; i++) rekt(c, G.cx - 700 * s + i * 24 * s, 0, 9 * s, gy, 'rgba(255,220,160,0.035)');
    rekt(c, 0, 0, G.B, 12 * s, '#2a1c12'); rekt(c, 0, 12 * s, G.B, 3 * s, '#8a6a40');
    // tavlan: en ryttare i bergen, i guldram
    var tvx = G.cx - 96 * s, tvy = gy - 232 * s; rekt(c, tvx - 6 * s, tvy - 6 * s, 124 * s, 92 * s, '#b08a4a'); rekt(c, tvx - 2 * s, tvy - 2 * s, 116 * s, 84 * s, '#6a5026'); c.fillStyle = grad(c, tvy, tvy + 80 * s, [[0, '#7f9ab8'], [1, '#c9b48a']]); c.fillRect(tvx, tvy, 112 * s, 80 * s);
    poly(c, [tvx, tvy + 52 * s, tvx + 30 * s, tvy + 22 * s, tvx + 52 * s, tvy + 40 * s, tvx + 80 * s, tvy + 16 * s, tvx + 112 * s, tvy + 46 * s, tvx + 112 * s, tvy + 80 * s, tvx, tvy + 80 * s], '#5d6a7c'); poly(c, [tvx, tvy + 64 * s, tvx + 112 * s, tvy + 58 * s, tvx + 112 * s, tvy + 80 * s, tvx, tvy + 80 * s], '#6f6340'); ell(c, tvx + 56 * s, tvy + 58 * s, 12 * s, 5 * s, '#2a2018'); rekt(c, tvx + 53 * s, tvy + 42 * s, 6 * s, 14 * s, '#22346a'); cirkel(c, tvx + 56 * s, tvy + 40 * s, 3 * s, '#c49a74');
    rekt(c, 0, gy - 70 * s, G.B, 70 * s, '#3b2a1c'); rekt(c, 0, gy - 72 * s, G.B, 3 * s, '#8a6a40');
    for (i = 0; i < 12; i++) { var px = G.cx - 480 * s + i * 86 * s; c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 1; c.strokeRect(px, gy - 62 * s, 74 * s, 52 * s); }
    c.fillStyle = grad(c, gy, G.H, [[0, '#33241a'], [1, '#1c130c']]); c.fillRect(0, gy, G.B, G.H - gy);
    for (i = 0; i < 9; i++) linje(c, G.cx + (i - 4) * 120 * s, gy, G.cx + (i - 4) * 260 * s, G.H, 'rgba(0,0,0,0.3)', 1.4);
    // mattan
    poly(c, [G.cx - 210 * s, gy + 16 * s, G.cx + 250 * s, gy + 16 * s, G.cx + 330 * s, gy + 80 * s, G.cx - 290 * s, gy + 80 * s], '#5a2622'); c.strokeStyle = '#b08a4a'; c.lineWidth = 2 * s; c.stroke();
    // fönstret mot bergen
    var fx = G.cx - 262 * s, fy = gy - 250 * s, fb = 120 * s, fh = 172 * s;
    rekt(c, fx - 8 * s, fy - 8 * s, fb + 16 * s, fh + 16 * s, '#2a1c12');
    c.save(); c.beginPath(); c.rect(fx, fy, fb, fh); c.clip();
    c.fillStyle = grad(c, fy, fy + fh, [[0, '#8fb4d9'], [0.7, '#d9e6ee'], [1, '#e9e2cc']]); c.fillRect(fx, fy, fb, fh);
    poly(c, [fx, fy + fh * 0.62, fx + fb * 0.2, fy + fh * 0.34, fx + fb * 0.38, fy + fh * 0.52, fx + fb * 0.62, fy + fh * 0.24, fx + fb * 0.84, fy + fh * 0.5, fx + fb, fy + fh * 0.4, fx + fb, fy + fh, fx, fy + fh], '#7d88a8');
    poly(c, [fx + fb * 0.62, fy + fh * 0.24, fx + fb * 0.52, fy + fh * 0.4, fx + fb * 0.62, fy + fh * 0.36, fx + fb * 0.72, fy + fh * 0.42], '#f4f1ea'); poly(c, [fx + fb * 0.2, fy + fh * 0.34, fx + fb * 0.12, fy + fh * 0.48, fx + fb * 0.22, fy + fh * 0.43, fx + fb * 0.28, fy + fh * 0.45], '#f4f1ea');
    rekt(c, fx, fy + fh * 0.72, fb, fh * 0.28, '#b9a47c'); for (i = 0; i < 8; i++) rekt(c, fx + r() * fb, fy + fh * (0.7 + r() * 0.12), (8 + r() * 10) * s, (6 + r() * 6) * s, i % 2 ? '#e2d3b2' : '#9a4a34');
    c.restore();
    rekt(c, fx + fb / 2 - 2 * s, fy, 4 * s, fh, '#2a1c12'); rekt(c, fx, fy + fh * 0.45, fb, 3.4 * s, '#2a1c12');
    poly(c, [fx - 22 * s, fy - 16 * s, fx + 8 * s, fy - 16 * s, fx + 2 * s, fy + fh * 0.7, fx - 20 * s, fy + fh + 12 * s], '#6a2a28'); poly(c, [fx + fb - 8 * s, fy - 16 * s, fx + fb + 22 * s, fy - 16 * s, fx + fb + 20 * s, fy + fh + 12 * s, fx + fb - 2 * s, fy + fh * 0.7], '#6a2a28');
    U.glod(c, fx + fb / 2, fy + fh / 2, 300 * s, '255,240,210', 0.16);
    // bokhyllan och flaggan
    var bx = G.cx + 176 * s; rekt(c, bx, gy - 236 * s, 132 * s, 166 * s, '#2a1c12');
    for (var hy = 0; hy < 4; hy++) { rekt(c, bx + 6 * s, gy - 228 * s + hy * 40 * s, 120 * s, 33 * s, '#1c130c'); var x = bx + 8 * s; while (x < bx + 120 * s) { var bw = (4 + r() * 6) * s, bh = (20 + r() * 11) * s; rekt(c, x, gy - 196 * s + hy * 40 * s - bh, bw, bh, ['#6a2a28', '#2f4a3a', '#3a3f5c', '#7a6238', '#4a2a3a'][Math.floor(r() * 5)]); x += bw + 1 * s; } }
    // klockan på väggen
    cirkel(c, G.cx + 100 * s, gy - 214 * s, 19 * s, '#2a1c12'); cirkel(c, G.cx + 100 * s, gy - 214 * s, 15 * s, '#e9e2cc'); linje(c, G.cx + 100 * s, gy - 214 * s, G.cx + 100 * s, gy - 225 * s, '#1c130c', 1.6 * s); linje(c, G.cx + 100 * s, gy - 214 * s, G.cx + 107 * s, gy - 211 * s, '#1c130c', 1.6 * s);
    // skrivbordet
    rekt(c, G.cx - 50 * s, gy - 62 * s, 240 * s, 12 * s, '#4a3020'); rekt(c, G.cx - 44 * s, gy - 50 * s, 228 * s, 62 * s, '#332014');
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1; c.strokeRect(G.cx - 36 * s, gy - 42 * s, 100 * s, 44 * s); c.strokeRect(G.cx + 76 * s, gy - 42 * s, 100 * s, 44 * s); cirkel(c, G.cx + 14 * s, gy - 20 * s, 2.4 * s, '#c9a55a'); cirkel(c, G.cx + 126 * s, gy - 20 * s, 2.4 * s, '#c9a55a');
    // papper, bläckhorn och tekannan
    c.save(); c.translate(G.cx + 104 * s, gy - 66 * s); c.rotate(-0.08); rekt(c, 0, 0, 44 * s, 5 * s, '#efe6d0'); c.restore(); rekt(c, G.cx + 150 * s, gy - 72 * s, 9 * s, 10 * s, '#17140f'); linje(c, G.cx + 155 * s, gy - 72 * s, G.cx + 166 * s, gy - 96 * s, '#e9e2cc', 1.4 * s);
    ell(c, G.cx - 14 * s, gy - 72 * s, 13 * s, 10 * s, '#d9d2c0'); rekt(c, G.cx - 20 * s, gy - 84 * s, 12 * s, 4 * s, '#d9d2c0'); linje(c, G.cx - 2 * s, gy - 74 * s, G.cx + 8 * s, gy - 80 * s, '#d9d2c0', 3 * s);
    rekt(c, G.cx + 22 * s, gy - 69 * s, 11 * s, 7 * s, '#efe9da'); rekt(c, G.cx + 46 * s, gy - 69 * s, 11 * s, 7 * s, '#efe9da');
    // besöksstolen, bakifrån
    rekt(c, G.cx - 170 * s, gy - 64 * s, 62 * s, 74 * s, '#2a1c12'); rekt(c, G.cx - 164 * s, gy - 58 * s, 50 * s, 56 * s, '#5a2622');
  },
  fram: function (c, G, t, S) {
    var s = G.s, gy = G.gy + 40 * s, skratt = S.min === 'skratt', allvar = S.min === 'allvar', gung = skratt ? Math.sin(t * 13) * 2.2 * s : Math.sin(t * 1.4) * 0.6 * s;
    // flaggan i hörnet: vitt över rött med blå ruta
    var fx = G.cx + 326 * s, fy = gy - 70 * s, i; linje(c, fx, gy, fx, fy - 96 * s, '#2a231c', 3 * s);
    c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(fx, fy - 92.4 * s); for (i = 0; i <= 6; i++) c.lineTo(fx + i * 10.5 * s, fy - 92.4 * s + Math.sin(t + i * 0.9) * 1.6 * s * (i / 6)); for (i = 6; i >= 0; i--) c.lineTo(fx + i * 10.5 * s, fy - 75 * s + Math.sin(t + i * 0.9) * 1.6 * s * (i / 6)); c.closePath(); c.fill();
    c.fillStyle = '#d52b1e'; c.beginPath(); c.moveTo(fx, fy - 76 * s); for (i = 0; i <= 6; i++) c.lineTo(fx + i * 10.5 * s, fy - 76 * s + Math.sin(t + i * 0.9) * 1.6 * s * (i / 6)); for (i = 6; i >= 0; i--) c.lineTo(fx + i * 10.5 * s, fy - 59 * s + Math.sin(t + i * 0.9) * 1.6 * s * (i / 6)); c.closePath(); c.fill(); rekt(c, fx, fy - 92.4 * s, 21 * s, 16.4 * s, '#0039a6'); cirkel(c, fx + 10.5 * s, fy - 84 * s, 3 * s, '#fff');
    // ångan ur tekopparna
    for (i = 0; i < 2; i++) for (var k = 0; k < 3; k++) { var u = (t * 0.35 + k / 3 + i * 0.17) % 1; ell(c, G.cx + (27 + i * 24) * s + Math.sin(t * 2 + k) * 2 * s, gy - 72 * s - u * 22 * s, (2 + u * 3) * s, (2 + u * 4) * s, 'rgba(240,236,226,' + (0.26 * (1 - u)) + ')'); }
    // presidenten bakom skrivbordet
    c.save(); c.beginPath(); c.rect(0, 0, G.B, gy - 62 * s); c.clip();
    person(c, 'perez', G.cx + 86 * s, gy + 40 * s, s * 1.62, { gung: gung, mun: skratt ? 1 + 0.4 * Math.sin(t * 13) : allvar ? 0.25 : 0.55, arm: skratt ? 0.5 : S.min === 'glad' ? 0.18 : 0 });
    c.restore();
    // du, i stolen, bakifrån
    cirkel(c, G.cx - 139 * s, gy - 78 * s, 15 * s, '#17120e'); rekt(c, G.cx - 162 * s, gy - 66 * s, 46 * s, 10 * s, '#22242c');
  }
};

// ── Tåget på viadukten ──
PLATS.tag = {
  bak: function (c, G) {
    var s = G.s, gy = G.gy;
    c.fillStyle = grad(c, 0, G.H, [[0, '#7fa8cf'], [0.5, '#d6e2e2'], [1, '#e8dcc0']]); c.fillRect(0, 0, G.B, G.H);
    kam(c, G, gy - 70 * s, 150 * s, 9, 31, '#b9c3d6', 'rgba(250,248,244,0.9)'); kam(c, G, gy - 40 * s, 120 * s, 7, 41, '#a9a487'); kam(c, G, gy + 30 * s, 110 * s, 5, 53, '#8a7f58');
    poly(c, [0, gy + 10 * s, G.B * 0.3, gy + 20 * s, G.B * 0.42, gy + 150 * s, G.B * 0.58, gy + 150 * s, G.B * 0.7, gy + 20 * s, G.B, gy + 10 * s, G.B, G.H, 0, G.H], '#6f6340');
    var r = U.rng(9); for (var i = 0; i < 70; i++) { var x = r() * G.B, y = gy + 20 * s + r() * (G.H - gy); ell(c, x, y, (5 + r() * 12) * s, (3 + r() * 6) * s, 'rgba(' + (60 + r() * 30 | 0) + ',' + (72 + r() * 30 | 0) + ',' + (38 + r() * 16 | 0) + ',0.55)'); }
    // viadukten
    var y0 = gy + 6 * s;
    for (i = 0; i <= 6; i++) { var px = G.B * (0.2 + i * 0.1), ph = (40 + 110 * Math.sin(Math.PI * i / 6)) * s; poly(c, [px - 7 * s, y0, px + 7 * s, y0, px + 11 * s, y0 + ph, px - 11 * s, y0 + ph], '#8f8674'); linje(c, px - 7 * s, y0, px - 11 * s, y0 + ph, 'rgba(0,0,0,0.25)', 1.4); }
    rekt(c, 0, y0 - 7 * s, G.B, 8 * s, '#3a322a'); c.strokeStyle = '#4a4036'; c.lineWidth = 1.6 * s; for (i = 0; i < 60; i++) { var tx = G.B * 0.2 + i * G.B * 0.6 / 60; c.beginPath(); c.moveTo(tx, y0 + 1 * s); c.lineTo(tx + G.B * 0.005, y0 + 12 * s); c.lineTo(tx + G.B * 0.01, y0 + 1 * s); c.stroke(); } rekt(c, G.B * 0.2, y0 + 12 * s, G.B * 0.6, 2.4 * s, '#4a4036');
  },
  fram: function (c, G, t) {
    var s = G.s * 1.5, y = G.gy - 1 * G.s, u = ((t + 4) * 0.075) % 1.25, x = -300 * s + u * (G.B + 620 * s) / 1.25, i;
    for (i = 0; i < 4; i++) { var vx = x - (i + 1) * 66 * s; rekt(c, vx, y - 26 * s, 60 * s, 22 * s, i === 3 ? '#4a3a26' : '#6a2a22'); rekt(c, vx, y - 28 * s, 60 * s, 3 * s, '#2a1c12'); for (var f = 0; f < 4; f++) rekt(c, vx + 6 * s + f * 13 * s, y - 21 * s, 8 * s, 8 * s, i === 3 ? '#4a3a26' : '#e9dcb4'); cirkel(c, vx + 12 * s, y - 3 * s, 4.4 * s, '#17140f'); cirkel(c, vx + 48 * s, y - 3 * s, 4.4 * s, '#17140f'); }
    rekt(c, x, y - 22 * s, 54 * s, 18 * s, '#1c1a18'); rekt(c, x, y - 34 * s, 20 * s, 14 * s, '#1c1a18'); rekt(c, x + 3 * s, y - 31 * s, 9 * s, 7 * s, '#e9c46a'); rekt(c, x + 40 * s, y - 38 * s, 7 * s, 18 * s, '#17140f'); poly(c, [x + 37 * s, y - 38 * s, x + 50 * s, y - 38 * s, x + 53 * s, y - 45 * s, x + 34 * s, y - 45 * s], '#17140f'); cirkel(c, x + 28 * s, y - 25 * s, 4 * s, '#c9a55a');
    cirkel(c, x + 10 * s, y - 4 * s, 6.4 * s, '#17140f'); cirkel(c, x + 28 * s, y - 4 * s, 6.4 * s, '#17140f'); cirkel(c, x + 46 * s, y - 3 * s, 4.4 * s, '#17140f'); poly(c, [x + 54 * s, y - 6 * s, x + 66 * s, y, x + 54 * s, y], '#3a322a');
    for (i = 0; i < 9; i++) { var a = ((t * 0.6 + i / 9) % 1); ell(c, x + 43 * s - a * 150 * s, y - 50 * s - a * 34 * s + Math.sin(i * 3 + t) * 4 * s, (7 + a * 22) * s, (6 + a * 14) * s, 'rgba(236,234,228,' + (0.6 * (1 - a)) + ')'); }
  }
};

// ── Valparaíso: gemensam bakgrund för hamnen, bukten och kajen ──
function valparaiso(c, G, natt) {
  var s = G.s, gy = G.gy, hy = gy - 66 * s, r = U.rng(21);
  c.fillStyle = natt ? grad(c, 0, hy, [[0, '#1a1c3a'], [0.5, '#6a3f66'], [0.85, '#e0825a'], [1, '#f6c27a']]) : grad(c, 0, hy, [[0, '#6fa2d2'], [0.7, '#cfe0ea'], [1, '#eae6d6']]); c.fillRect(0, 0, G.B, G.H);
  if (natt) { cirkel(c, G.B * 0.24, hy - 6 * s, 22 * s, 'rgba(255,214,150,0.95)'); U.glod(c, G.B * 0.24, hy - 6 * s, 200 * s, '255,170,110', 0.5); }
  else { var m = U.rng(4); for (var i = 0; i < 5; i++) { var mx = m() * G.B, my = hy - (90 + m() * 110) * s; for (var k = 0; k < 4; k++) ell(c, mx + k * 26 * s, my + Math.sin(k) * 6 * s, (30 + m() * 22) * s, (10 + m() * 7) * s, 'rgba(255,255,255,0.5)'); } }
  // kullarna som en amfiteater
  var kf = natt ? ['#2a2440', '#221d34', '#1a1628'] : ['#a99b74', '#93865e', '#7d7350'];
  poly(c, [0, hy - 70 * s, G.B * 0.16, hy - 118 * s, G.B * 0.34, hy - 84 * s, G.B * 0.5, hy - 128 * s, G.B * 0.7, hy - 92 * s, G.B * 0.86, hy - 132 * s, G.B, hy - 96 * s, G.B, hy + 8 * s, 0, hy + 8 * s], kf[0]);
  kullstad(c, G, r, 0, G.B, hy - 96 * s, hy - 40 * s, Math.round(G.B / (9 * s)), natt);
  poly(c, [0, hy - 30 * s, G.B * 0.2, hy - 56 * s, G.B * 0.42, hy - 34 * s, G.B * 0.64, hy - 60 * s, G.B * 0.84, hy - 38 * s, G.B, hy - 52 * s, G.B, hy + 8 * s, 0, hy + 8 * s], kf[1]);
  kullstad(c, G, r, 0, G.B, hy - 42 * s, hy + 2 * s, Math.round(G.B / (7 * s)), natt);
  rekt(c, 0, hy, G.B, 6 * s, natt ? '#17131f' : '#8f8063');
  // bukten
  if (natt) vatten(c, G, hy + 5 * s, G.H, '#b0664e', '#241a36'); else vatten(c, G, hy + 5 * s, G.H, '#7fb0c0', '#2f6a84');
  if (natt) { c.fillStyle = grad(c, hy, G.H, [[0, 'rgba(255,190,120,0.5)'], [0.5, 'rgba(255,170,110,0)']]); c.fillRect(G.B * 0.24 - 46 * s, hy + 5 * s, 92 * s, G.H); }
  return hy;
}
function kajen(c, G, natt) {
  var s = G.s, y = G.gy + 54 * s;
  c.fillStyle = natt ? '#17131c' : '#7c7460'; c.fillRect(0, y, G.B, G.H - y); rekt(c, 0, y, G.B, 5 * s, natt ? '#262030' : '#a59c84');
  for (var i = 0; i < 14; i++) linje(c, i * G.B / 13, y + 5 * s, i * G.B / 13 + 30 * s, G.H, 'rgba(0,0,0,0.22)', 1.2);
  for (i = 0; i < 6; i++) linje(c, 0, y + (18 + i * i * 6) * s, G.B, y + (18 + i * i * 6) * s, 'rgba(0,0,0,0.18)', 1.2);
  return y;
}
PLATS.hamn = {
  bak: function (c, G) {
    var s = G.s, hy = valparaiso(c, G, false), y = kajen(c, G, false);
    korvett(c, G.cx + 150 * s, hy + 34 * s, s * 0.62, false, false, 0);
    // bryggan ut till slupen
    rekt(c, G.cx - 40 * s, y - 16 * s, 200 * s, 8 * s, '#5e4a30'); for (var i = 0; i < 6; i++) rekt(c, G.cx - 34 * s + i * 38 * s, y - 10 * s, 5 * s, 24 * s, '#3f3020');
    // tullhuset i kanten
    rekt(c, 0, y - 86 * s, 74 * s, 86 * s, '#d9c8a4'); rekt(c, 0, y - 92 * s, 80 * s, 9 * s, '#8a3a2a'); for (i = 0; i < 2; i++) rekt(c, 14 * s + i * 30 * s, y - 66 * s, 14 * s, 22 * s, '#4a4036');
  },
  fram: function (c, G, t, S) {
    var s = G.s, hy = G.gy - 66 * s, y = G.gy + 54 * s, gg = Math.sin(t * 1.3) * 1.6 * s;
    glitter(c, G, hy + 10 * s, y - 14 * s, t, '255,255,255'); masar(c, G, t, 3, hy - 70 * s);
    // slupen Copihue vid bryggan
    var sx = G.cx + 80 * s, sy = y - 24 * s + gg;
    poly(c, [sx - 62 * s, sy - 12 * s, sx + 62 * s, sy - 12 * s, sx + 76 * s, sy - 17 * s, sx + 56 * s, sy + 5 * s, sx - 54 * s, sy + 5 * s], '#2f5a4a'); rekt(c, sx - 60 * s, sy - 11 * s, 124 * s, 2.6 * s, '#d9c070');
    rekt(c, sx - 22 * s, sy - 27 * s, 46 * s, 16 * s, '#6a4a2c'); rekt(c, sx - 24 * s, sy - 29 * s, 50 * s, 3 * s, '#3f2c1a'); rekt(c, sx + 2 * s, sy - 52 * s, 9 * s, 24 * s, '#1c1a18'); rekt(c, sx + 1 * s, sy - 54 * s, 11 * s, 3 * s, '#c9a55a');
    if (!S.kall) rokpelare(c, sx + 6 * s, sy - 54 * s, s * 0.8, t, '96,94,90');
    c.fillStyle = '#d9c070'; c.font = 'italic ' + Math.round(9 * s) + 'px Georgia, serif'; c.textAlign = 'left'; c.fillText('Copihue', sx - 52 * s, sy - 1 * s);
    // folket på kajen
    rekt(c, fx(G.cx - 180 * s) - 16 * s, y - 20 * s, 30 * s, 20 * s, '#5e4a30');
    person(c, 'perez', G.cx - 180 * s, y - 2 * s, s * 0.92, { sitter: true, hatt: 'hog', arm: S.plask ? 0.5 + 0.2 * Math.sin(t * 9) : 0 });
    person(c, 'bloom', G.cx - 104 * s, y + 10 * s, s * 0.9); person(c, 'rojas', G.cx - 262 * s, y + 12 * s, s * 0.9); person(c, 'gomez', G.cx - 310 * s, y + 6 * s, s * 0.9); person(c, 'villalba', G.cx - 352 * s, y + 14 * s, s * 0.9);
    if (S.plask) { person(c, 'tomas', G.cx - 52 * s, y + 8 * s, s * 0.9, { rock: '#4a4436', byx: '#2a261e' }); for (var i = 0; i < 6; i++) { var u = (t * 1.1 + i / 6) % 1; ell(c, fx(G.cx - 52 * s) - 14 * s + i * 6 * s, y - 70 * s + u * 74 * s, 1.4 * s, 3 * s, 'rgba(160,200,230,' + (0.8 * (1 - u)) + ')'); } ell(c, fx(G.cx - 52 * s), y + 9 * s, 30 * s, 5 * s, 'rgba(40,70,90,0.4)'); }
    else person(c, 'tomas', sx - 10 * s, sy - 26 * s, s * 0.72, { arm: 0.3, fast: true });
  }
};
PLATS.bukt = {
  bak: function (c, G) { var s = G.s; valparaiso(c, G, false); kajen(c, G, false); var y = G.gy + 54 * s, r = U.rng(8); for (var i = 0; i < 9; i++) { var x = G.cx + 150 * s + (i % 4) * 30 * s + r() * 8 * s, yy = y + 6 * s - Math.floor(i / 4) * 15 * s; c.fillStyle = '#e9e2cf'; U.rund(c, x, yy - 16 * s, 28 * s, 16 * s, 6 * s); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1; c.stroke(); } },
  fram: function (c, G, t, S) {
    var s = G.s, hy = G.gy - 66 * s, y = G.gy + 54 * s;
    glitter(c, G, hy + 10 * s, y - 6 * s, t, '255,255,255'); masar(c, G, t, 4, hy - 60 * s);
    korvett(c, G.cx - 70 * s, hy + 62 * s + Math.sin(t * 0.9) * 1.4 * s, s * 0.95, false, true, t);
    angare(c, G.cx + 190 * s, hy + 86 * s + Math.sin(t * 1.1 + 1) * 1.6 * s, s * 0.9, t);
    person(c, 'perez', G.cx - 250 * s, y + 10 * s, s * 0.92, { hatt: 'hog' }); person(c, 'rojas', G.cx - 190 * s, y + 12 * s, s * 0.9); rekt(c, fx(G.cx - 190 * s) + 20 * s, y - 6 * s, 26 * s, 16 * s, '#b08a52');
    person(c, 'bloom', G.cx + 40 * s, y + 12 * s, s * 0.9); person(c, 'gomez', G.cx - 320 * s, y + 8 * s, s * 0.9); person(c, 'villalba', G.cx + 96 * s, y + 14 * s, s * 0.9);
  }
};
PLATS.kaj = {
  bak: function (c, G) { valparaiso(c, G, true); kajen(c, G, true); },
  fram: function (c, G, t) {
    var s = G.s, hy = G.gy - 66 * s, y = G.gy + 54 * s;
    glitter(c, G, hy + 10 * s, y - 6 * s, t, '255,200,140', 60);
    korvett(c, G.cx + 90 * s, hy + 56 * s, s * 0.9, true, false, t);
    [[-58, 30], [-4, 40], [50, 30], [96, 12], [-90, 12]].forEach(function (l, i) { var lx = G.cx + 90 * s + l[0] * 0.9 * s, ly = hy + 56 * s - l[1] * 0.9 * s, fl = 0.8 + 0.2 * Math.sin(t * 5 + i * 2); U.glod(c, lx, ly, 22 * s * fl, '255,206,120', 0.7); cirkel(c, lx, ly, 1.8 * s, '#ffe9b0'); rekt(c, lx - 1 * s, hy + 60 * s, 2 * s, 34 * s, 'rgba(255,206,120,' + (0.16 * fl) + ')'); });
    // presidenten och du, bakifrån
    person(c, 'perez', G.cx - 110 * s, y + 14 * s, s * 1.05, { rock: '#15131a', byx: '#15131a', hud: '#3a2c2a', har: '#4a4650', polisonger: null, glas: false, vast: null, knappar: null, hatt: 'hog', hattf: '#0e0c12' });
    person(c, 'du', G.cx - 176 * s, y + 16 * s, s * 1.05, { rock: '#15131a', byx: '#15131a', hud: '#2a2020', har: '#0e0c12' });
  }
};

// ── Stranden ──
PLATS.strand = {
  bak: function (c, G) {
    var s = G.s, gy = G.gy, r = U.rng(13), i;
    c.fillStyle = grad(c, 0, gy, [[0, '#6c9fd0'], [1, '#e3e6da']]); c.fillRect(0, 0, G.B, G.H);
    poly(c, [G.B * 0.56, gy - 20 * s, G.B * 0.7, gy - 70 * s, G.B * 0.86, gy - 50 * s, G.B, gy - 84 * s, G.B, gy, G.B * 0.56, gy], '#93865e'); kullstad(c, G, r, G.B * 0.62, G.B, gy - 60 * s, gy - 8 * s, 34, false);
    vatten(c, G, gy - 4 * s, gy + 60 * s, '#86b6c4', '#3b7f98');
    c.fillStyle = grad(c, gy + 40 * s, G.H, [[0, '#d9c79c'], [1, '#b39a6c']]); c.beginPath(); c.moveTo(0, gy + 60 * s); c.quadraticCurveTo(G.B * 0.4, gy + 30 * s, G.B, gy + 56 * s); c.lineTo(G.B, G.H); c.lineTo(0, G.H); c.closePath(); c.fill();
    for (i = 0; i < 90; i++) ell(c, r() * G.B, gy + 62 * s + r() * (G.H - gy), (2 + r() * 5) * s, (1 + r() * 2) * s, 'rgba(120,100,70,0.35)');
    // drivved
    for (i = 0; i < 9; i++) { var x = G.B * (0.06 + r() * 0.88), y = gy + 70 * s + r() * 90 * s, l = (40 + r() * 70) * s, a = (r() - 0.5) * 0.7; c.save(); c.translate(x, y); c.rotate(a); rekt(c, 0, 0, l, (5 + r() * 4) * s, i % 3 ? '#b9aa8c' : '#8a7858'); rekt(c, l * 0.6, -6 * s, 3 * s, 8 * s, '#9a8a6c'); c.restore(); }
  },
  fram: function (c, G, t, S) {
    var s = G.s, gy = G.gy, i;
    glitter(c, G, gy, gy + 44 * s, t, '255,255,255', 30); masar(c, G, t, 4, gy - 80 * s);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.4 * s; c.beginPath(); for (i = 0; i <= 40; i++) { var x = i * G.B / 40, u = i / 40, y = gy + 60 * s - Math.sin(u * Math.PI) * 30 * s * 0 + (u < 0.4 ? -30 * s * (u / 0.4) * (2 - u / 0.4) : -30 * s + 26 * s * ((u - 0.4) / 0.6) * ((u - 0.4) / 0.6)) + Math.sin(t * 1.2 + i * 0.7) * 2.2 * s + Math.sin(t * 0.6) * 5 * s; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    var by = gy + 150 * s;
    person(c, 'gomez', G.cx - 150 * s, by, s * 1.05, { arm: 0.1 }); person(c, 'bloom', G.cx + 190 * s, by + 8 * s, s * 1.05); person(c, 'perez', G.cx - 250 * s, by + 4 * s, s * 1.0, { hatt: 'hog' });
    person(c, 'tomas', G.cx - 70 * s, by + 4 * s, s * 1.02, { rock: '#e4dcc8', gung: Math.sin(t * 18) * 0.9 * s });
    if (S.rack === true) {      // ställningen står, med rocken på
      var rx = fx(G.cx + 60 * s) + (KX < 1 ? 14 * s : 0); linje(c, rx - 46 * s, by + 6 * s, rx - 46 * s, by - 84 * s, '#7a5634', 5 * s); linje(c, rx + 46 * s, by + 6 * s, rx + 46 * s, by - 84 * s, '#7a5634', 5 * s); linje(c, rx - 52 * s, by - 80 * s, rx + 52 * s, by - 80 * s, '#a7a24e', 4.4 * s);
      var f = Math.sin(t * 2.2) * 5 * s; poly(c, [rx - 18 * s, by - 78 * s, rx + 18 * s, by - 78 * s, rx + 22 * s + f, by - 24 * s, rx - 14 * s + f, by - 22 * s], '#6b5a3c'); poly(c, [rx - 18 * s, by - 78 * s, rx - 34 * s + f * 0.6, by - 44 * s, rx - 24 * s + f * 0.6, by - 42 * s, rx - 12 * s, by - 64 * s], '#5e4e34');
      for (i = 0; i < 3; i++) { var d = (t * 0.9 + i / 3) % 1; ell(c, rx - 8 * s + i * 9 * s + f * 0.8, by - 22 * s + d * 26 * s, 1.3 * s, 2.6 * s, 'rgba(150,190,220,' + (0.8 * (1 - d)) + ')'); }
    } else if (S.rack === false) { poly(c, [G.cx + 30 * s, by + 10 * s, G.cx + 90 * s, by + 4 * s, G.cx + 100 * s, by + 16 * s, G.cx + 40 * s, by + 20 * s], '#5e4e34'); linje(c, G.cx + 20 * s, by + 22 * s, G.cx + 120 * s, by + 12 * s, '#7a5634', 5 * s); }
  }
};

// ── Krogen i gränden ──
PLATS.krog = {
  bak: function (c, G) {
    var s = G.s, gy = G.gy + 70 * s, r = U.rng(17), i;
    rekt(c, 0, 0, G.B, G.H, '#17100a'); c.fillStyle = grad(c, 0, gy, [[0, '#2c1d11'], [1, '#4a3322']]); c.fillRect(0, 0, G.B, gy);
    for (i = 0; i < 30; i++) linje(c, i * G.B / 29, 0, i * G.B / 29, gy, 'rgba(0,0,0,0.3)', 1.6);
    rekt(c, 0, 26 * s, G.B, 14 * s, '#120c07'); for (i = 0; i < 6; i++) rekt(c, G.B * (0.08 + i * 0.17), 0, 12 * s, gy, 'rgba(0,0,0,0.25)');
    // fönster mot natten
    var fx = G.cx - 200 * s; rekt(c, fx, gy - 190 * s, 80 * s, 70 * s, '#120c07'); rekt(c, fx + 5 * s, gy - 185 * s, 70 * s, 60 * s, '#1b2440'); rekt(c, fx + 38 * s, gy - 185 * s, 4 * s, 60 * s, '#120c07'); rekt(c, fx + 5 * s, gy - 157 * s, 70 * s, 4 * s, '#120c07'); cirkel(c, fx + 58 * s, gy - 170 * s, 5 * s, 'rgba(236,232,210,0.9)');
    // hyllan med flaskor
    rekt(c, G.cx + 190 * s, gy - 180 * s, 170 * s, 5 * s, '#120c07'); for (i = 0; i < 11; i++) { var bx = G.cx + 198 * s + i * 15 * s, bh = (20 + r() * 12) * s; rekt(c, bx, gy - 180 * s - bh, 8 * s, bh, ['#2f4a3a', '#5a3a22', '#3a3f5c', '#6a5a2c'][Math.floor(r() * 4)]); rekt(c, bx + 2.5 * s, gy - 186 * s - bh, 3 * s, 7 * s, '#17140f'); }
    // golvet
    c.fillStyle = grad(c, gy, G.H, [[0, '#3a281a'], [1, '#150e08']]); c.fillRect(0, gy, G.B, G.H - gy); for (i = 0; i < 10; i++) linje(c, G.cx + (i - 5) * 90 * s, gy, G.cx + (i - 5) * 220 * s, G.H, 'rgba(0,0,0,0.35)', 1.4);
    // engelsmannen som sover över sitt bord
    var ex = G.cx - 320 * s; rekt(c, ex - 46 * s, gy - 34 * s, 92 * s, 7 * s, '#3a2816'); rekt(c, ex - 38 * s, gy - 28 * s, 6 * s, 34 * s, '#2a1c10'); rekt(c, ex + 32 * s, gy - 28 * s, 6 * s, 34 * s, '#2a1c10');
    ell(c, ex - 4 * s, gy - 44 * s, 30 * s, 12 * s, '#3a4a3a'); cirkel(c, ex + 22 * s, gy - 42 * s, 9 * s, '#d9ab86'); ell(c, ex + 24 * s, gy - 47 * s, 10 * s, 5 * s, '#b9763a'); rekt(c, ex - 40 * s, gy - 46 * s, 8 * s, 12 * s, '#5a3a22');
    // Takedas bord vid väggen
    var tx = G.cx + 120 * s; rekt(c, tx - 70 * s, gy - 36 * s, 150 * s, 8 * s, '#5a3e22'); rekt(c, tx - 60 * s, gy - 29 * s, 7 * s, 36 * s, '#3a2816'); rekt(c, tx + 64 * s, gy - 29 * s, 7 * s, 36 * s, '#3a2816');
  },
  fram: function (c, G, t, S) {
    var s = G.s, gy = G.gy + 70 * s, fl = 0.9 + 0.1 * Math.sin(t * 9) * Math.sin(t * 3.7), lx = G.cx + 70 * s, ly = gy - 196 * s, tx = G.cx + 120 * s;
    // Takeda, rak i ryggen
    person(c, 'takeda', tx + 46 * s, gy + 2 * s, s * 1.2, { fast: true, sitter: true, vand: -1, gung: S.bugar ? 5 * s * Math.max(0, Math.sin((t - S.bugar) * 3)) * (t - S.bugar < 1.05 ? 1 : 0) : 0 });
    rekt(c, tx - 70 * s, gy - 36 * s, 150 * s, 8 * s, '#5a3e22');
    // kruset och de två kopparna
    poly(c, [tx - 16 * s, gy - 36 * s, tx - 18 * s, gy - 52 * s, tx - 13 * s, gy - 60 * s, tx - 7 * s, gy - 60 * s, tx - 2 * s, gy - 52 * s, tx - 4 * s, gy - 36 * s], '#c9c0aa'); rekt(c, tx - 13 * s, gy - 64 * s, 6 * s, 5 * s, '#b0a78f');
    rekt(c, tx + 8 * s, gy - 41 * s, 7 * s, 5 * s, '#d9d2c0'); rekt(c, tx - 38 * s, gy - 41 * s, 7 * s, 5 * s, S.fylld ? '#efe9da' : '#8f8878');
    // ni andra, i kanten av ljuset
    person(c, 'bloom', G.cx - 110 * s, gy + 34 * s, s * 1.0, { vand: 1 }); person(c, 'rojas', G.cx - 180 * s, gy + 30 * s, s * 0.94); person(c, 'villalba', G.cx - 44 * s, gy + 38 * s, s * 0.94, { gevar: false }); person(c, 'tomas', G.cx - 236 * s, gy + 36 * s, s * 0.92, { rock: '#4a3a52' });
    // lyktan
    linje(c, lx, 26 * s, lx, ly - 10 * s, '#0c0805', 2 * s); rekt(c, lx - 8 * s, ly - 10 * s, 16 * s, 20 * s, '#2a1c10'); rekt(c, lx - 5 * s, ly - 7 * s, 10 * s, 14 * s, '#ffd68a'); U.glod(c, lx, ly, 330 * s * fl, '255,190,110', 0.42);
    c.fillStyle = 'rgba(8,5,3,0.12)'; c.fillRect(0, 0, G.B, G.H); U.glod(c, lx, ly + 90 * s, 460 * s * fl, '255,176,96', 0.2);
  }
};

// ── Slätten på Playa Ancha ──
PLATS.falt = {
  bak: function (c, G) {
    var s = G.s, gy = G.gy, r = U.rng(29), i;
    c.fillStyle = grad(c, 0, gy, [[0, '#8fb2d2'], [0.7, '#dfe6e2'], [1, '#efe9d6']]); c.fillRect(0, 0, G.B, G.H);
    rekt(c, 0, gy - 26 * s, G.B, 14 * s, '#7fa6b8'); rekt(c, 0, gy - 14 * s, G.B, 2 * s, 'rgba(255,255,255,0.5)');
    // kullen med röda flaggan
    c.fillStyle = '#7d8a50'; c.beginPath(); c.moveTo(G.B * 0.5, gy + 6 * s); c.quadraticCurveTo(G.B * 0.76, gy - 110 * s, G.B * 1.02, gy + 6 * s); c.closePath(); c.fill();
    c.fillStyle = grad(c, gy - 12 * s, G.H, [[0, '#8f9a58'], [1, '#56602e']]); c.fillRect(0, gy - 12 * s, G.B, G.H); c.fillStyle = '#7d8a50'; c.beginPath(); c.moveTo(G.B * 0.5, gy - 10 * s); c.quadraticCurveTo(G.B * 0.76, gy - 110 * s, G.B * 1.02, gy - 10 * s); c.closePath(); c.fill();
    for (i = 0; i < 120; i++) { var x = r() * G.B, y = gy - 6 * s + r() * (G.H - gy); ell(c, x, y, (6 + r() * 22) * s, (2 + r() * 4) * s, 'rgba(' + (88 + r() * 40 | 0) + ',' + (104 + r() * 40 | 0) + ',' + (50 + r() * 20 | 0) + ',0.4)'); }
    // de röda på kullen och de blå på slätten, som små led
    function led(x0, y0, n, band, dx, dy) { for (var k = 0; k < n; k++) { var x = x0 + k * dx * s, y = y0 + k * dy * s, st = s * 0.5; rekt(c, x - 2.4 * st, y - 14 * st, 4.8 * st, 9 * st, '#22346a'); rekt(c, x - 2.4 * st, y - 5 * st, 4.8 * st, 6 * st, band === 'r' ? '#b3372f' : '#e9e3d0'); cirkel(c, x, y - 17 * st, 2.4 * st, '#c49a74'); rekt(c, x - 2.6 * st, y - 21 * st, 5.2 * st, 2.6 * st, band === 'r' ? '#b3372f' : '#22346a'); rekt(c, x - 3.4 * st, y - 12 * st, 1.6 * st, 3 * st, band === 'r' ? '#d52b1e' : '#6fb3e6'); linje(c, x + 3 * st, y - 6 * st, x + 5 * st, y - 26 * st, '#33241a', 1); } }
    led(G.B * 0.64, gy - 52 * s, 12, 'r', 9, -1.2); led(G.B * 0.66, gy - 40 * s, 10, 'r', 9, -0.6);
    led(G.cx - 250 * s, gy + 30 * s, 16, 'b', 11, -0.4); led(G.cx - 240 * s, gy + 48 * s, 16, 'b', 11, -0.4);
    // två kanoner
    for (i = 0; i < 2; i++) { var kx = G.cx - 70 * s + i * 52 * s, ky = gy + 66 * s; cirkel(c, kx, ky, 9 * s, '#3a2a1c'); cirkel(c, kx, ky, 6 * s, '#56602e'); linje(c, kx - 6 * s, ky - 6 * s, kx + 24 * s, ky - 14 * s, '#1c1a18', 5 * s); linje(c, kx - 4 * s, ky, kx - 24 * s, ky + 8 * s, '#3a2a1c', 3 * s); }
  },
  fram: function (c, G, t, S) {
    var s = G.s, gy = G.gy, i;
    flagga(c, G.B * 0.76, gy - 62 * s, s * 1.1, t, '#b3261e', '#fff');
    for (i = 0; i < 3; i++) { var x = ((t * 9 + i * 340) % (G.B + 500 * s)) - 250 * s; c.fillStyle = 'rgba(240,240,232,0.2)'; c.beginPath(); c.ellipse(x, gy + 4 * s + i * 22 * s, 250 * s, 15 * s, 0, 0, TAU); c.fill(); }
    // presidenten på sin fällstol, med filt och korg
    var px = fx(G.cx - 300 * s), py = gy + 150 * s;
    linje(c, px - 16 * s, py, px + 16 * s, py - 26 * s, '#5e4a30', 3 * s); linje(c, px + 16 * s, py, px - 16 * s, py - 26 * s, '#5e4a30', 3 * s);
    person(c, 'perez', px, py - 2 * s, s * 1.1, { fast: true, sitter: true, hatt: 'hog' }); poly(c, [px - 16 * s, py - 30 * s, px + 30 * s, py - 30 * s, px + 34 * s, py - 4 * s, px - 14 * s, py - 4 * s], '#7a2f2a'); for (i = 0; i < 4; i++) linje(c, px - 12 * s + i * 12 * s, py - 30 * s, px - 10 * s + i * 12 * s, py - 4 * s, 'rgba(240,220,160,0.5)', 1.4);
    poly(c, [px + 52 * s, py - 16 * s, px + 86 * s, py - 16 * s, px + 82 * s, py, px + 56 * s, py], '#b08a52'); c.strokeStyle = '#8a6a3a'; c.lineWidth = 2 * s; c.beginPath(); c.arc(px + 69 * s, py - 16 * s, 14 * s, Math.PI, TAU); c.stroke();
    person(c, 'bloom', G.cx - 170 * s, py + 6 * s, s * 1.08); person(c, 'rojas', G.cx - 110 * s, py + 2 * s, s * 1.0); person(c, 'gomez', G.cx - 400 * s, py + 2 * s, s * 0.98); person(c, 'villalba', G.cx - 58 * s, py + 8 * s, s * 0.98); person(c, 'takeda', G.cx - 4 * s, py + 4 * s, s * 1.0);
  }
};

// ═════════ Huvudfunktionen ═════════
var bakDuk = null, bakNyckel = '';
// Skalan: på bredden ryms ungefär 640 enheter i liggande bild och 500 i stående. Marklinjen gy ligger högt, eftersom texten täcker nedre halvan.
R.geo = function (M) { var sta = M.H > M.B, s = sta ? Math.max(0.6, Math.min(M.B / 500, M.H / 900)) : Math.max(0.5, Math.min(M.B / 640, M.H / 640)); return { B: M.B, H: M.H, s: s, sta: sta, cx: M.B / 2, gy: Math.round(M.H * (sta ? 0.3 : M.H < 520 ? 0.36 : 0.4)) }; };
R.rita = function (M, c, S) {
  var P = PLATS[S.plats] || PLATS.anderna, G = R.geo(M); KX = G.sta ? 0.6 : 1; CX = G.cx;
  var nyckel = S.plats + '|' + M.B + '|' + M.H + '|' + M.dpr;
  if (nyckel !== bakNyckel) { bakNyckel = nyckel; bakDuk = U.duk(M.B * M.dpr, M.H * M.dpr); var g = bakDuk.getContext('2d'); g.setTransform(M.dpr, 0, 0, M.dpr, 0, 0); P.bak(g, G); }
  c.drawImage(bakDuk, 0, 0, M.B, M.H);
  P.fram(c, G, M.lugn ? 0 : M.t, S);
  // övergången mellan platser, och skuggan under texten
  var a = S.tPlats == null ? 0 : 1 - Math.min(1, (M.t - S.tPlats) / 0.7); if (a > 0) { c.fillStyle = 'rgba(8,6,4,' + a + ')'; c.fillRect(0, 0, M.B, M.H); }
  c.fillStyle = grad(c, M.H * 0.5, M.H, [[0, 'rgba(8,6,4,0)'], [1, 'rgba(8,6,4,0.55)']]); c.fillRect(0, M.H * 0.5, M.B, M.H * 0.5);
};
R.PLATSER = Object.keys(PLATS);
// för de platser som läggs till i andra filer (ft_chile_rit2.js)
R.PLATS = PLATS; R.FOLK = FOLK; R.h = { grad: grad, poly: poly, rekt: rekt, cirkel: cirkel, ell: ell, linje: linje, figur: figur, person: person };
})();
