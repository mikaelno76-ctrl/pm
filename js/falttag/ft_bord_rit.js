/* Fälttåget – bilderna till äntringen (ft_bord_rit.js): siktet, repstegen, knivmötet, slutscenen
   och männens ansikten. Allt målas på duken, utan bildfiler. Reglerna finns i ft_bord_logik.js
   och skedena i ft_bord.js. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U, R = FT.BordRit = {};
function rgb(f, a) { return 'rgba(' + f + ',' + a + ')'; }
function lin(c, x0, y0, x1, y1) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }

// ── en människa från sidan ──
// Fötterna står i (x, y) och s = 1 ger en man på omkring 62 bildpunkter. Han ser åt o.r (±1).
// o: farg (kläder), hud, kant ('r,g,b' för ljuset som faller på honom) och ka (hur starkt, 0–1), boj (0 upprätt till 1 hukad),
//    steg (gångfas eller null), lut (lutning framåt), hF och hB (främre och bakre handen räknat från axeln, i hans egna mått),
//    hatt ('kepi', 'matros', 'hatt', 'band' eller 'bar'), vrid (huvudet vänt bakåt, 0–1), kniv, lykta, gevar ('axel' eller 'fram'),
//    ligg (0–1: hur långt han har fallit mot däcket)
R.figur = function (c, x, y, s, o) {
  var r = o.r || 1, boj = o.boj || 0, tj = o.tjock || 1, ben = 27 * s * (1 - 0.32 * boj), bal = 21 * s, lut = (o.lut || 0) + 0.45 * boj, sv = o.steg == null ? 0 : Math.sin(o.steg) * 8 * s, ligg = o.ligg || 0;
  var hx = 0, hy = -ben, ax = hx + Math.sin(lut) * bal, ay = hy - Math.cos(lut) * bal, kx = ax + Math.sin(lut) * 8 * s + 1.5 * s, ky = ay - Math.cos(lut) * 8.5 * s;
  var hF = o.hF || [3, 20], hB = o.hB || [-3, 20], fx = ax + hF[0] * s, fy = ay + hF[1] * s, bx = ax + hB[0] * s, by = ay + hB[1] * s, rot = ligg * 1.5, lyft = -ligg * 4 * s;
  c.save(); c.translate(x, y + lyft * 0); c.scale(r, 1); c.rotate(rot); c.lineCap = 'round'; c.lineJoin = 'round';
  function lem(bredd, pts, farg) { c.strokeStyle = farg; c.lineWidth = bredd; c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); }
  function allt(farg, dx, dy, k) {
    c.save(); c.translate(dx, dy);
    if (o.gevar === 'axel') { lem(2.2 * s * k, [-5 * s, hy + 6 * s, -10 * s, ay - 26 * s], farg); }
    var bf = k === 1 && o.byxa ? o.byxa : farg;
    lem(4.6 * s * k * tj, [bx, by, (ax + bx) / 2 - 2 * s, (ay + by) / 2 + 3 * s, ax, ay], farg);      // bakre armen
    lem(5.8 * s * k * tj, [-sv, 0, -sv * 0.5 + 5 * s * boj, -ben * 0.5, hx, hy], bf);                 // bakre benet
    lem(5.8 * s * k * tj, [sv, 0, sv * 0.5 + 6 * s * boj, -ben * 0.5, hx, hy], bf);                   // främre benet
    lem(10 * s * k * tj, [hx, hy - (o.byxa && k === 1 ? 3 * s : 0), ax, ay], farg);                   // bålen
    lem(4.6 * s * k * tj, [fx, fy, (ax + fx) / 2 + 1 * s, (ay + fy) / 2 + 3.5 * s, ax, ay], farg);      // främre armen
    if (k === 1 && o.byxa) { c.fillStyle = o.hud; [bx, fx].forEach(function (hx2, n) { c.beginPath(); c.arc(hx2, n ? fy : by, 2.3 * s * Math.sqrt(tj), 0, 7); c.fill(); }); c.beginPath(); c.ellipse(sv + 2 * s, -0.6 * s, 3.8 * s * Math.sqrt(tj), 1.7 * s, 0, 0, 7); c.ellipse(-sv + 2 * s, -0.6 * s, 3.8 * s * Math.sqrt(tj), 1.7 * s, 0, 0, 7); c.fill(); }
    c.restore();
  }
  allt(o.farg || '#1a2030', 0, 0, 1);
  if (o.kant && o.ka > 0.02) { c.globalAlpha = Math.min(1, o.ka) * 0.6; allt(rgb(o.kant, 0.9), (o.kx == null ? 1.9 : o.kx) * s, -0.7 * s, 0.26); c.globalAlpha = 1; }
  // huvudet
  var vr = o.vrid || 0;
  c.fillStyle = o.hud || '#3a2a20'; c.beginPath(); c.arc(kx, ky, 5.4 * s * Math.sqrt(tj), 0, 7); c.fill();
  if (o.kant && o.ka > 0.02) { c.fillStyle = rgb(o.kant, 0.55 * Math.min(1, o.ka)); c.beginPath(); c.arc(kx + (1.6 - 3.2 * vr) * s, ky - 0.4 * s, 3.9 * s, 0, 7); c.fill(); }
  var hf = o.hattfarg || o.farg || '#1a2030';
  if (o.hatt === 'kepi') { c.fillStyle = hf; c.fillRect(kx - 5.4 * s, ky - 8.2 * s, 10.4 * s, 4.6 * s); c.fillRect(kx + (2 - 8 * vr) * s, ky - 4.4 * s, 6.5 * s, 1.5 * s); }
  else if (o.hatt === 'matros') { c.fillStyle = o.hattfarg || '#c9cbd0'; c.beginPath(); c.ellipse(kx - 0.4 * s, ky - 5.2 * s, 6.6 * s, 2.6 * s, 0, 0, 7); c.fill(); c.fillStyle = '#10141c'; c.fillRect(kx - 5.2 * s, ky - 4 * s, 10.4 * s, 1.4 * s); }
  else if (o.hatt === 'hatt') { c.fillStyle = o.hattfarg || '#5a4a2a'; c.beginPath(); c.ellipse(kx, ky - 4.2 * s, 10 * s, 2.2 * s, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(kx, ky - 6.2 * s, 5 * s, 3.6 * s, 0, 0, 7); c.fill(); }
  else if (o.hatt === 'band') { c.strokeStyle = o.hattfarg || '#7a2a22'; c.lineWidth = 1.8 * s; lin(c, kx - 5.2 * s, ky - 2.6 * s, kx + 5.2 * s, ky - 3 * s); c.fillStyle = '#0c0a08'; c.beginPath(); c.arc(kx - 0.5 * s, ky - 1.4 * s, 5.5 * s, 3.3, 6.2); c.fill(); }
  else { c.fillStyle = '#0c0a08'; c.beginPath(); c.arc(kx - 0.6 * s, ky - 1.2 * s, 5.5 * s, 3.2, 6.25); c.fill(); }
  if (o.gevar === 'fram') { c.strokeStyle = '#2a2018'; c.lineWidth = 2.4 * s; lin(c, bx - 4 * s, by + 1 * s, fx + 15 * s, fy - 3 * s); c.strokeStyle = '#c9d2de'; c.lineWidth = 1.3 * s; lin(c, fx + 15 * s, fy - 3 * s, fx + 26 * s, fy - 5 * s); }
  if (o.gevar === 'axel') { c.strokeStyle = '#aab4c2'; c.lineWidth = 1 * s; lin(c, -10 * s, ay - 26 * s, -11.5 * s, ay - 35 * s); }
  if (o.kniv) { c.strokeStyle = o.kniv === true ? '#d5dde8' : o.kniv; c.lineWidth = 1.7 * s; lin(c, fx, fy, fx + 7.5 * s, fy + 2.4 * s); }
  if (o.lykta) { c.fillStyle = '#17120c'; c.fillRect(fx - 2.4 * s, fy + 1 * s, 4.8 * s, 7 * s); c.fillStyle = o.slackt ? '#3a3020' : '#ffe2a0'; c.fillRect(fx - 1.5 * s, fy + 2.4 * s, 3 * s, 4 * s); }
  if (o.flaska) { c.fillStyle = '#2f4a34'; c.fillRect(fx - 1.6 * s, fy - 7 * s, 3.2 * s, 8 * s); c.fillRect(fx - 0.7 * s, fy - 10.5 * s, 1.4 * s, 4 * s); }
  c.restore();
  var co = Math.cos(rot), si = Math.sin(rot);
  function ut(px, py) { return { x: x + r * (px * co - py * si), y: y + px * si + py * co }; }
  return { hand: ut(fx, fy + (o.lykta ? 4 * s : 0)), huvud: ut(kx, ky), axel: ut(ax, ay), bak: ut(bx, by) };
};

// ── ansikten ──
// hud, skugga, har, hatt, skagg ('must', 'stor', 'kort', 'polis' eller ingen), grå (0–1), bred (1 = vanlig), ar (ärr)
R.FOLK = {
  du: { hud: '#9a6c4a', skugga: '#6a452e', har: '#18110c', hatt: 'kepi', skagg: 'must', bred: 1, troja: '#7a2c24' },
  silvestre: { hud: '#8a5c3e', skugga: '#5a3a26', har: '#15100c', hatt: 'kepi', skagg: 'kort', gra: 0.35, bred: 1.02, ar: true, troja: '#6e2a22', alder: 0.7 },
  ramon: { hud: '#a67650', skugga: '#74502f', har: '#2a1c12', hatt: 'hatt', skagg: 'must', gra: 0.25, bred: 0.98, troja: '#7e3026', alder: 0.5 },
  kai: { hud: '#b28058', skugga: '#80583a', har: '#120c08', hatt: 'band', skagg: '', bred: 0.9, troja: '#84342a', alder: 0 },
  toro: { hud: '#96643f', skugga: '#644028', har: '#140e0a', hatt: 'bar', skagg: 'stor', bred: 1.22, troja: '#742a22', alder: 0.35 },
  practico: { hud: '#a06e48', skugga: '#6e482c', har: '#3a3028', hatt: 'mossa', skagg: 'polis', gra: 0.6, bred: 1, troja: '#4a4a52', alder: 0.85 },
  soldat: { hud: '#9c6c48', skugga: '#6a462c', har: '#18110c', hatt: 'kepi', skagg: 'must', bred: 1, troja: '#7a2c24', alder: 0.3 }
};
// u: bryn (−1 sorgsna till 1 arga), kisar (0–1), mun (−1 neddragen till 1 leende), tand (0–1 öppet leende), blick [dx, dy] (−1…1),
//    vat (0–1 blanka ögon), avsky (0–1), ner (0–1 huvudet böjt, ögonlocken sänkta), cigarr, ljus ('r,g,b' från vänster), vrid (−1…1)
R.ansikte = function (c, cx, cy, r, id, u) {
  var P = R.FOLK[id] || R.FOLK.soldat; u = u || {};
  var b = r * 0.8 * (P.bred || 1), vr = (u.vrid || 0) * r * 0.16, ner = u.ner || 0, oy = cy + ner * r * 0.08, lj = u.ljus || '255,214,170', la = u.la == null ? 0.22 : u.la;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  // öronen, huvudet och käken
  c.fillStyle = P.skugga; c.beginPath(); c.ellipse(cx - b * 0.98, oy + r * 0.05, r * 0.13, r * 0.2, 0, 0, 7); c.ellipse(cx + b * 0.98, oy + r * 0.05, r * 0.13, r * 0.2, 0, 0, 7); c.fill();
  c.fillStyle = P.hud; c.beginPath(); c.moveTo(cx - b, oy - r * 0.25); c.quadraticCurveTo(cx - b * 1.02, oy - r * 1.02, cx, oy - r * 1.02); c.quadraticCurveTo(cx + b * 1.02, oy - r * 1.02, cx + b, oy - r * 0.25);
  c.quadraticCurveTo(cx + b * 1.0, oy + r * 0.55, cx + b * 0.5, oy + r * 0.92); c.quadraticCurveTo(cx, oy + r * 1.12, cx - b * 0.5, oy + r * 0.92); c.quadraticCurveTo(cx - b * 1.0, oy + r * 0.55, cx - b, oy - r * 0.25); c.closePath(); c.fill();
  // skuggsidan och ljuset
  c.save(); c.clip(); var sg0 = c.createLinearGradient(cx - b, 0, cx + b, 0); sg0.addColorStop(0, rgb(lj, la * 1.5)); sg0.addColorStop(0.38, rgb(lj, 0)); sg0.addColorStop(0.56, rgb('20,12,8', 0)); sg0.addColorStop(1, rgb('20,12,8', 0.5)); c.fillStyle = sg0; c.fillRect(cx - b * 1.1, oy - r * 1.1, b * 2.2, r * 2.3);
  var sg1 = c.createLinearGradient(0, oy + r * 0.5, 0, oy + r * 1.1); sg1.addColorStop(0, rgb('20,12,8', 0)); sg1.addColorStop(1, rgb('20,12,8', 0.3)); c.fillStyle = sg1; c.fillRect(cx - b * 1.1, oy + r * 0.5, b * 2.2, r * 0.7);
  if (P.alder > 0.4) { c.strokeStyle = rgb('40,24,14', 0.28 * P.alder); c.lineWidth = r * 0.025; [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(cx + k * b * 0.3 + vr, oy + r * 0.2); c.quadraticCurveTo(cx + k * b * 0.52 + vr, oy + r * 0.42, cx + k * b * 0.46 + vr, oy + r * 0.66); c.stroke(); }); lin(c, cx - b * 0.36 + vr, oy - r * 0.6, cx + b * 0.36 + vr, oy - r * 0.6); }
  c.restore();
  var ox = b * 0.42, ey = oy - r * 0.12 + ner * r * 0.05, bryn = u.bryn || 0, kis = U.klam((u.kisar || 0) + ner * 0.55, 0, 0.92), bl = u.blick || [0, 0];
  // ögonen
  [-1, 1].forEach(function (k) {
    var ex = cx + k * ox + vr, eb = r * 0.2, eh = r * 0.105 * (1 - kis * 0.8);
    c.fillStyle = '#e9e0d0'; c.beginPath(); c.ellipse(ex, ey, eb, Math.max(r * 0.012, eh), 0, 0, 7); c.fill();
    c.save(); c.clip(); c.fillStyle = '#2a1a10'; c.beginPath(); c.arc(ex + bl[0] * eb * 0.42, ey + bl[1] * eh * 0.6 + ner * eh * 0.5, r * 0.095, 0, 7); c.fill(); c.fillStyle = '#0a0604'; c.beginPath(); c.arc(ex + bl[0] * eb * 0.42, ey + bl[1] * eh * 0.6 + ner * eh * 0.5, r * 0.045, 0, 7); c.fill();
    c.fillStyle = rgb('255,255,255', 0.75); c.beginPath(); c.arc(ex + bl[0] * eb * 0.42 - r * 0.03, ey - eh * 0.35, r * 0.018 + (u.vat || 0) * r * 0.014, 0, 7); c.fill(); c.restore();
    c.strokeStyle = P.skugga; c.lineWidth = r * 0.035; c.beginPath(); c.moveTo(ex - eb, ey); c.quadraticCurveTo(ex, ey - eh * 1.7 - r * 0.01, ex + eb, ey); c.stroke();
    if (u.vat) { c.strokeStyle = rgb('255,255,255', 0.5 * u.vat); c.lineWidth = r * 0.02; c.beginPath(); c.moveTo(ex - eb * 0.7, ey + eh * 0.9); c.quadraticCurveTo(ex, ey + eh * 1.5 + r * 0.01, ex + eb * 0.7, ey + eh * 0.9); c.stroke(); }
    // ögonbrynet: argt drar den inre änden ner mot näsroten, sorgset lyfter den
    var inn = ex - k * eb * 0.95, utt = ex + k * eb * 1.1, by0 = ey - r * 0.24 - kis * r * -0.04;
    c.strokeStyle = P.har; c.lineWidth = r * 0.075; c.beginPath(); c.moveTo(inn, by0 + bryn * r * 0.1 + (u.avsky && k < 0 ? -u.avsky * r * 0.02 : 0)); c.quadraticCurveTo(ex, by0 - r * 0.05 - Math.abs(bryn) * r * 0.01, utt, by0 - bryn * r * 0.03 + (bryn < 0 ? -bryn * r * 0.06 : 0)); c.stroke();
  });
  if (bryn > 0.3) { c.strokeStyle = rgb('40,24,14', 0.5 * bryn); c.lineWidth = r * 0.028; lin(c, cx - r * 0.05 + vr, ey - r * 0.3, cx - r * 0.03 + vr, ey - r * 0.16); lin(c, cx + r * 0.06 + vr, ey - r * 0.3, cx + r * 0.04 + vr, ey - r * 0.17); }
  // näsan
  var ny = oy + r * 0.3;
  c.strokeStyle = P.skugga; c.lineWidth = r * 0.045; c.beginPath(); c.moveTo(cx + r * 0.05 + vr * 1.3, ey + r * 0.02); c.quadraticCurveTo(cx + r * 0.13 + vr * 1.5, ny - r * 0.08, cx + r * 0.1 + vr * 1.5, ny); c.quadraticCurveTo(cx + vr * 1.5, ny + r * 0.06, cx - r * 0.1 + vr * 1.5, ny - (u.avsky || 0) * r * 0.035); c.stroke();
  if (u.avsky) { c.lineWidth = r * 0.03; c.beginPath(); c.moveTo(cx - r * 0.16 + vr, ny - r * 0.02); c.quadraticCurveTo(cx - r * 0.3 + vr, ny + r * 0.08, cx - r * 0.34 + vr, ny + r * 0.24); c.stroke(); }
  // munnen
  var my = oy + r * 0.6, mb = r * 0.3 * (1 + 0.25 * Math.max(0, u.mun || 0)), mun = u.mun || 0, tand = u.tand || 0;
  if (tand > 0.05) { c.fillStyle = '#2a0f0c'; c.beginPath(); c.moveTo(cx - mb + vr, my - r * 0.03); c.quadraticCurveTo(cx + vr, my - r * 0.04 + tand * r * 0.04, cx + mb + vr, my - r * 0.03); c.quadraticCurveTo(cx + vr, my + tand * r * 0.26, cx - mb + vr, my - r * 0.03); c.fill();
    c.fillStyle = '#e4dcc8'; c.beginPath(); c.moveTo(cx - mb * 0.82 + vr, my - r * 0.02); c.quadraticCurveTo(cx + vr, my + tand * r * 0.03, cx + mb * 0.82 + vr, my - r * 0.02); c.quadraticCurveTo(cx + vr, my + tand * r * 0.12, cx - mb * 0.82 + vr, my - r * 0.02); c.fill(); }
  else { c.strokeStyle = '#3a1c14'; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(cx - mb + vr, my - mun * r * 0.07 + (u.avsky || 0) * r * -0.03); c.quadraticCurveTo(cx + vr, my + mun * r * 0.09, cx + mb + vr, my - mun * r * 0.07); c.stroke(); }
  if (u.kak) { c.strokeStyle = rgb('40,24,14', 0.4 * u.kak); c.lineWidth = r * 0.03; [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(cx + k * b * 0.86, oy + r * 0.28); c.quadraticCurveTo(cx + k * b * 0.74, oy + r * 0.48, cx + k * b * 0.8, oy + r * 0.64); c.stroke(); }); }
  // skägget
  var sg = P.gra ? 'rgb(' + Math.round(24 + 120 * P.gra) + ',' + Math.round(17 + 112 * P.gra) + ',' + Math.round(12 + 104 * P.gra) + ')' : P.har;
  if (P.skagg === 'must' || P.skagg === 'stor' || P.skagg === 'kort') { var mt = P.skagg === 'stor' ? 1.5 : 1; c.strokeStyle = sg; c.lineWidth = r * 0.09 * mt; c.beginPath(); c.moveTo(cx - mb * 0.95 * mt + vr, my - r * 0.06 + (P.skagg === 'stor' ? r * 0.06 : 0)); c.quadraticCurveTo(cx + vr, my - r * 0.2, cx + mb * 0.95 * mt + vr, my - r * 0.06 + (P.skagg === 'stor' ? r * 0.06 : 0)); c.stroke(); }
  if (P.skagg === 'kort') { c.fillStyle = rgb('20,14,10', 0.5); c.beginPath(); c.moveTo(cx - b * 0.86, oy + r * 0.3); c.quadraticCurveTo(cx - b * 0.6, oy + r * 0.95, cx, oy + r * 1.08); c.quadraticCurveTo(cx + b * 0.6, oy + r * 0.95, cx + b * 0.86, oy + r * 0.3); c.quadraticCurveTo(cx + b * 0.4, oy + r * 0.8, cx, oy + r * 0.84); c.quadraticCurveTo(cx - b * 0.4, oy + r * 0.8, cx - b * 0.86, oy + r * 0.3); c.fill(); }
  if (P.skagg === 'polis') { c.fillStyle = sg; [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(cx + k * b * 0.86, oy + r * 0.3, r * 0.12, r * 0.36, k * 0.15, 0, 7); c.fill(); }); }
  if (P.ar) { c.strokeStyle = rgb('230,200,180', 0.55); c.lineWidth = r * 0.025; lin(c, cx - b * 0.62, oy - r * 0.02, cx - b * 0.4, oy + r * 0.4); }
  if (u.cigarr) { c.strokeStyle = '#4a3020'; c.lineWidth = r * 0.085; lin(c, cx + mb * 0.6 + vr, my + r * 0.02, cx + mb * 0.6 + r * 0.46 + vr, my + r * 0.1); c.fillStyle = '#ff9a4a'; c.beginPath(); c.arc(cx + mb * 0.6 + r * 0.47 + vr, my + r * 0.1, r * 0.04 + 0.02 * r * (u.glod || 0), 0, 7); c.fill(); }
  // håret och huvudbonaden
  c.fillStyle = P.gra ? sg : P.har;
  if (P.hatt === 'kepi') { c.fillStyle = '#1c1612'; c.beginPath(); c.moveTo(cx - b * 1.02, oy - r * 0.52); c.lineTo(cx - b * 0.94, oy - r * 1.3); c.lineTo(cx + b * 0.94, oy - r * 1.3); c.lineTo(cx + b * 1.02, oy - r * 0.52); c.closePath(); c.fill(); c.fillStyle = '#0c0a08'; c.beginPath(); c.ellipse(cx + vr, oy - r * 0.5, b * 1.1, r * 0.12, 0, 0, 7); c.fill(); c.fillStyle = '#7a2a22'; c.fillRect(cx - b * 0.98, oy - r * 0.72, b * 1.96, r * 0.1); }
  else if (P.hatt === 'hatt') { c.fillStyle = '#8a7446'; c.beginPath(); c.ellipse(cx, oy - r * 0.66, b * 1.75, r * 0.2, 0, 0, 7); c.fill(); c.fillStyle = '#9a8452'; c.beginPath(); c.ellipse(cx, oy - r * 0.98, b * 0.92, r * 0.42, 0, 3.14, 6.29); c.fill(); c.fillRect(cx - b * 0.92, oy - r * 0.99, b * 1.84, r * 0.3); c.strokeStyle = rgb('60,46,24', 0.5); c.lineWidth = r * 0.02; for (var i = -3; i <= 3; i++) lin(c, cx + i * b * 0.24, oy - r * 1.32, cx + i * b * 0.26, oy - r * 0.72); }
  else if (P.hatt === 'mossa') { c.fillStyle = '#20242c'; c.beginPath(); c.moveTo(cx - b * 1.02, oy - r * 0.5); c.quadraticCurveTo(cx - b * 1.2, oy - r * 1.25, cx, oy - r * 1.28); c.quadraticCurveTo(cx + b * 1.2, oy - r * 1.25, cx + b * 1.02, oy - r * 0.5); c.closePath(); c.fill(); c.fillStyle = '#0c0e12'; c.beginPath(); c.ellipse(cx + vr, oy - r * 0.5, b * 1.08, r * 0.1, 0, 0, 7); c.fill(); }
  else { c.beginPath(); c.moveTo(cx - b * 1.03, oy - r * 0.2); c.quadraticCurveTo(cx - b * 1.12, oy - r * 1.14, cx, oy - r * 1.12); c.quadraticCurveTo(cx + b * 1.12, oy - r * 1.14, cx + b * 1.03, oy - r * 0.2); c.quadraticCurveTo(cx + b * 0.86, oy - r * 0.7, cx, oy - r * 0.76); c.quadraticCurveTo(cx - b * 0.86, oy - r * 0.7, cx - b * 1.03, oy - r * 0.2); c.fill();
    if (P.hatt === 'band') { c.strokeStyle = '#8a2c24'; c.lineWidth = r * 0.13; c.beginPath(); c.moveTo(cx - b * 1.0, oy - r * 0.5); c.quadraticCurveTo(cx, oy - r * 0.74, cx + b * 1.0, oy - r * 0.5); c.stroke(); } }
  c.restore();
};
// Överkroppen under ett ansikte: hals, axlar och en öppen skjorta
R.byst = function (c, cx, cy, r, id, o) {
  var P = R.FOLK[id] || R.FOLK.soldat, b = r * (P.bred || 1); o = o || {};
  c.fillStyle = P.skugga; c.fillRect(cx - b * 0.36, cy + r * 0.8, b * 0.72, r * 0.7);
  c.fillStyle = o.troja || P.troja; c.beginPath(); c.moveTo(cx - b * 2.0, cy + r * 3.6); c.quadraticCurveTo(cx - b * 1.9, cy + r * 1.5, cx - b * 0.5, cy + r * 1.28); c.lineTo(cx, cy + r * 1.9); c.lineTo(cx + b * 0.5, cy + r * 1.28); c.quadraticCurveTo(cx + b * 1.9, cy + r * 1.5, cx + b * 2.0, cy + r * 3.6); c.closePath(); c.fill();
  c.fillStyle = rgb('0,0,0', 0.22); c.beginPath(); c.moveTo(cx + b * 0.3, cy + r * 1.5); c.quadraticCurveTo(cx + b * 1.9, cy + r * 1.6, cx + b * 2.0, cy + r * 3.6); c.lineTo(cx + b * 0.5, cy + r * 3.6); c.closePath(); c.fill();
  c.fillStyle = P.hud; c.beginPath(); c.moveTo(cx - b * 0.42, cy + r * 1.3); c.lineTo(cx, cy + r * 1.95); c.lineTo(cx + b * 0.42, cy + r * 1.3); c.closePath(); c.fill();
};
// Ett litet porträtt till brickorna i panelen
var portr = {};
R.portratt = function (id, px) {
  var k = id + '|' + px; if (portr[k]) return portr[k];
  var d = U.duk(px * 2, px * 2), c = d.getContext('2d'); c.scale(2, 2);
  c.fillStyle = '#1a2030'; c.beginPath(); c.arc(px / 2, px / 2, px / 2, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(px / 2, px / 2, px / 2 - 0.5, 0, 7); c.clip();
  R.byst(c, px / 2, px * 0.5, px * 0.3, id); R.ansikte(c, px / 2, px * 0.5, px * 0.3, id, { mun: id === 'toro' ? 0.5 : id === 'kai' ? 0.3 : -0.1, bryn: id === 'silvestre' ? 0.4 : 0, la: 0.18 }); c.restore();
  try { portr[k] = d.toDataURL(); } catch (e) { portr[k] = ''; } return portr[k];
};

// ── gemensamt för nattbilderna ──
function natthimmel(c, B, H, hor) {
  var g = c.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, '#04060c'); g.addColorStop(1, '#0c1422'); c.fillStyle = g; c.fillRect(0, 0, B, hor + 2);
  var r = U.rng(77); c.fillStyle = 'rgba(210,220,240,.5)'; for (var i = 0; i < 46; i++) { var x = r() * B, y = r() * hor * 0.8, q = r(); c.globalAlpha = 0.25 + 0.5 * q; c.fillRect(x, y, q > 0.8 ? 1.6 : 1, q > 0.8 ? 1.6 : 1); } c.globalAlpha = 1;
}
function flod(c, B, y0, y1, t, ljus) {
  var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#0d1626'); g.addColorStop(1, '#070c16'); c.fillStyle = g; c.fillRect(0, y0, B, y1 - y0);
  c.lineWidth = 1; for (var i = 0; i < 40; i++) { var x = (i * 97 + t * (6 + i % 5)) % (B + 80) - 40, y = y0 + 4 + ((i * 53) % Math.max(8, y1 - y0 - 8)), l = 14 + (i % 4) * 9; c.strokeStyle = 'rgba(150,176,214,' + (0.04 + 0.05 * Math.sin(t * 0.7 + i)) + ')'; lin(c, x, y, x + l, y); }
  (ljus || []).forEach(function (q) { var gg = c.createLinearGradient(0, y0, 0, y1); gg.addColorStop(0, rgb('255,214,140', 0.22 * (q.a || 1))); gg.addColorStop(1, rgb('255,214,140', 0)); c.fillStyle = gg; for (var j = 0; j < 7; j++) { var w = (q.b || 10) * (1 - j / 9), yy = y0 + 3 + j * (y1 - y0) / 8; c.fillRect(q.x - w / 2 + Math.sin(t * 2 + j * 1.3 + q.x) * 2.5, yy, w, 1.6); } });
}
function nitar(c, x0, y0, b, h, steg, farg) { c.fillStyle = farg; for (var x = x0 + steg / 2; x < x0 + b; x += steg) { c.fillRect(x, y0 + 3, 1.6, 1.6); c.fillRect(x, y0 + h - 5, 1.6, 1.6); } }

// ── siktet: pansarskeppet från kanoten ──
// Världens mått: x längs skeppet (u × SX), y = 0 vid däckskanten och växer neråt, vattnet vid y = VATTEN
var SX = 3.2, VATTEN = 58;
R.SX = SX;
R.vaktFarg = { farg: '#18203a', hud: '#5a4230', hatt: 'matros', kant: '176,150,112' };
R.siktSkala = function (G) { return G.B > G.H ? G.H / 250 : G.B / 225; };
function skeppSida(c, t, o) {
  var L = 300 * SX;
  // skrovet
  c.fillStyle = '#141a28'; c.beginPath(); c.moveTo(-46, 6); c.quadraticCurveTo(-30, VATTEN - 6, -8, VATTEN + 8); c.lineTo(L + 20, VATTEN + 8); c.quadraticCurveTo(L + 46, VATTEN - 10, L + 40, 2); c.lineTo(L + 10, 0); c.lineTo(0, 0); c.closePath(); c.fill();
  c.strokeStyle = '#242e42'; c.lineWidth = 1; for (var x = 30; x < L; x += 62) lin(c, x, 3, x, VATTEN + 4); lin(c, -30, 22, L + 36, 22); nitar(c, -20, 0, L + 40, 24, 15.5, '#2c3850');
  var sk2 = c.createLinearGradient(0, 22, 0, VATTEN + 8); sk2.addColorStop(0, 'rgba(4,6,10,0)'); sk2.addColorStop(1, 'rgba(4,6,10,.55)'); c.fillStyle = sk2; c.fillRect(-46, 22, L + 96, VATTEN - 12);
  c.fillStyle = '#26304a'; c.fillRect(-40, -2, L + 78, 3.4);      // däckskanten, blank av dagg
  // ankarkättingen ur klyset
  c.strokeStyle = '#2a3446'; c.lineWidth = 2.5; c.setLineDash([5, 3]); c.beginPath(); c.moveTo(-34, 14); c.quadraticCurveTo(-70, 50, -120, VATTEN + 30); c.stroke(); c.setLineDash([]);
}
function kasematt(c, t) {
  var x0 = 92 * SX, x1 = 178 * SX;
  c.fillStyle = '#161d2b'; c.beginPath(); c.moveTo(x0 - 6, 0); c.lineTo(x0 + 14, -62); c.lineTo(x1 - 14, -62); c.lineTo(x1 + 6, 0); c.closePath(); c.fill(); c.strokeStyle = '#2a3548'; c.lineWidth = 1; c.stroke();
  for (var i = 1; i < 6; i++) lin(c, x0 + 14 + i * (x1 - x0 - 28) / 6, -62, x0 - 6 + i * (x1 - x0 + 12) / 6, 0); lin(c, x0 + 4, -30, x1 - 4, -30);
  c.fillStyle = '#04060a'; [0.2, 0.5, 0.8].forEach(function (k) { c.fillRect(x0 + (x1 - x0) * k - 11, -44, 22, 15); });
  c.fillStyle = '#121826'; c.fillRect((x0 + x1) / 2 - 13, -150, 26, 90); c.fillStyle = '#1e2738'; c.fillRect((x0 + x1) / 2 - 15, -154, 30, 6); c.fillRect((x0 + x1) / 2 - 15, -112, 30, 4);      // skorstenen
  c.strokeStyle = '#141b29'; c.lineWidth = 4; lin(c, 62 * SX, 0, 62 * SX, -196); c.lineWidth = 2; lin(c, 62 * SX - 46, -150, 62 * SX + 46, -150); c.lineWidth = 1; lin(c, 62 * SX, -196, 0, -4); lin(c, 62 * SX, -196, x0 + 14, -62);      // masten
  U.glod(c, 62 * SX, -176, 26, '220,230,255', 0.28); c.fillStyle = '#dfe8ff'; c.fillRect(62 * SX - 1.5, -178, 3, 3);      // ankarlanternan
}
function reling(c) { var L = 300 * SX; c.strokeStyle = '#2a3446'; c.lineWidth = 1.6; for (var x = -30; x <= L + 30; x += 40) { lin(c, x, 0, x, -17); } c.lineWidth = 1; for (x = -30; x < L + 30; x += 40) { c.beginPath(); c.moveTo(x, -16); c.quadraticCurveTo(x + 20, -12.5, x + 40, -16); c.moveTo(x, -9); c.quadraticCurveTo(x + 20, -6, x + 40, -9); c.stroke(); } }
// st: { t, ax, ay (dit siktet pekar, i världens mått), drag (0–1 hur långt bågen är spänd), darr, vakter: [{ x, bort (på bortre sidan), r, steg, faller (0–1), nere, vaken, lykta }], pilar: [{ x, y, k }], tyg: { x, y, k }, sida }
R.sikte = function (c, G, st) {
  var B = G.B, H = G.H, sk = R.siktSkala(G), cx = B / 2, cy = H * (B > H ? 0.52 : 0.44), t = st.t;
  c.fillStyle = '#05080e'; c.fillRect(0, 0, B, H);
  c.save(); c.translate(cx, cy); c.scale(sk, sk); c.translate(-st.ax, -st.ay);
  var vx0 = st.ax - cx / sk - 20, vx1 = st.ax + (B - cx) / sk + 20, vy0 = st.ay - cy / sk - 20, vy1 = st.ay + (H - cy) / sk + 20;
  // himlen, den bortre stranden och floden
  var g = c.createLinearGradient(0, vy0, 0, 30); g.addColorStop(0, '#04060c'); g.addColorStop(1, '#0d1626'); c.fillStyle = g; c.fillRect(vx0, vy0, vx1 - vx0, 40 - vy0);
  var rr = U.rng(5); c.fillStyle = '#c9d4ea'; for (var i = 0; i < 90; i++) { var sx2 = -300 + rr() * 1700, sy2 = -330 + rr() * 300; c.globalAlpha = 0.2 + rr() * 0.5; c.fillRect(sx2, sy2, 1.2, 1.2); } c.globalAlpha = 1;
  c.fillStyle = '#060b10'; for (i = 0; i < 60; i++) { c.beginPath(); c.arc(-320 + i * 30, 26 - ((i * 37) % 13), 22 + (i * 29) % 15, 0, 7); c.fill(); } c.fillRect(vx0, 26, vx1 - vx0, 14);
  c.fillStyle = '#0b1320'; c.fillRect(vx0, 36, vx1 - vx0, vy1 - 36);
  c.lineWidth = 1; for (i = 0; i < 70; i++) { var wx = -400 + ((i * 131 + t * (5 + i % 4)) % 1900), wy = 40 + ((i * 47) % 150); c.strokeStyle = 'rgba(150,176,214,' + (0.05 + 0.05 * Math.sin(t * 0.8 + i)) + ')'; lin(c, wx, wy, wx + 16 + (i % 3) * 10, wy); }
  // vakterna på bortre sidan, sedan kasematten, sedan skrovet och relingen, sedan de närmaste
  function vakt(v) {
    var fall = v.faller || 0, a = v.bort ? 0.62 : 0.74, lj = v.slackt ? 0 : 1;
    var q = R.figur(c, v.x, v.bort ? -3 : 0, a, { r: v.r, farg: R.vaktFarg.farg, hud: R.vaktFarg.hud, hatt: 'matros', hattfarg: v.bort ? '#8d9098' : '#c9cbd0', kant: R.vaktFarg.kant, ka: 0.75 * lj, steg: v.nere || fall ? null : v.steg, boj: Math.min(1, fall * 2.2), ligg: U.klam((fall - 0.4) / 0.6, 0, 1) * (v.r > 0 ? -1 : 1), lut: v.vaken && !fall ? 0.12 : 0, hF: fall ? [1, 6] : [9, 9], hB: fall ? [-2, 9] : [-3, 20], lykta: !v.nere, slackt: v.slackt, gevar: fall ? null : 'axel' });
    if (!v.slackt && !v.nere) { U.glod(c, q.hand.x, q.hand.y, v.bort ? 30 : 42, '255,206,130', 0.5); }
    return q;
  }
  var ljus = [];
  st.vakter.forEach(function (v) { if (v.bort && !v.nere) { vakt(v); if (!v.slackt) ljus.push({ x: v.x, a: 0.5, b: 8 }); } });
  kasematt(c, t); skeppSida(c, t); reling(c);
  st.vakter.forEach(function (v) { if (!v.bort && !v.nere) { vakt(v); if (!v.slackt) ljus.push({ x: v.x, a: 1, b: 12 }); } });
  st.vakter.forEach(function (v) { if (v.nere && !v.ibord) { c.fillStyle = '#0c1018'; c.beginPath(); c.ellipse(v.x, v.bort ? -5 : -3, 15, 3.4, 0, 0, 7); c.fill(); } });
  // lyktornas speglingar i vattnet under skrovet
  ljus.forEach(function (q) { for (var j = 0; j < 6; j++) { c.fillStyle = rgb('255,206,130', 0.13 * q.a * (1 - j / 7)); var w = q.b * (1 - j / 9); c.fillRect(q.x - w / 2 + Math.sin(t * 2.2 + j * 1.4 + q.x) * 2, VATTEN + 12 + j * 7, w, 1.6); } });
  // det som faller: en liten ljus tygbit
  if (st.tyg) { var tk = st.tyg.k; c.save(); c.translate(st.tyg.x + Math.sin(tk * 9) * 5, st.tyg.y + tk * 26); c.rotate(Math.sin(tk * 7) * 0.8); c.fillStyle = rgb('226,216,196', 0.9 * (1 - tk * 0.5)); c.fillRect(-2.6, -2, 5.2, 4); c.restore(); }
  // pilar i luften, och de som sitter kvar i plåten
  (st.pilar || []).forEach(function (p) { c.strokeStyle = rgb('226,216,190', p.k < 1 ? 0.9 : 0.5); c.lineWidth = 1.2; var l = p.k < 1 ? 16 * (1.4 - p.k) : 7; lin(c, p.x, p.y, p.x - p.dx * l, p.y - p.dy * l); });
  c.restore();
  // ── siktet: mörkret runt, kornet, pilen och bågen ──
  var Rv = Math.min(B, H) * (B > H ? 0.47 : 0.45), dr = st.drag || 0, sv = st.sv || [0, 0];
  var m = c.createRadialGradient(cx, cy, Rv * 0.8, cx, cy, Rv * 1.28); m.addColorStop(0, 'rgba(3,5,9,0)'); m.addColorStop(0.55, 'rgba(3,5,9,.86)'); m.addColorStop(1, 'rgba(3,5,9,.98)'); c.fillStyle = m; c.fillRect(0, 0, B, H);
  // löven som kanoten är klädd med
  var lr = U.rng(21); c.fillStyle = '#0a160e'; for (i = 0; i < 26; i++) { var lx = lr() * B, ly = H - lr() * H * 0.12 + Math.sin(t * 0.8 + i) * 2, ls = 16 + lr() * 26; c.beginPath(); c.ellipse(lx, ly, ls, ls * 0.34, lr() * 3 - 1.5, 0, 7); c.fill(); }
  // bågen till vänster och strängen till höger
  c.strokeStyle = '#120e0a'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - Rv * 0.98, -20); c.quadraticCurveTo(cx - Rv * (0.78 + 0.05 * dr), cy, cx - Rv * 0.98, H + 20); c.stroke();
  c.strokeStyle = rgb('200,190,160', 0.28 + 0.3 * dr); c.lineWidth = 1.2; lin(c, cx + Rv * (0.96 - 0.1 * dr), 0, cx + Rv * (0.96 - 0.1 * dr), H);
  // pilen: skaftet löper från handen upp mot kornet
  var px = cx + sv[0], py = cy + sv[1];
  var py0 = py + 46 + 34 * (1 - dr), pg = c.createLinearGradient(0, py0, 0, py0 + Rv * 0.62); pg.addColorStop(0, 'rgba(120,102,66,.95)'); pg.addColorStop(1, 'rgba(120,102,66,0)'); c.strokeStyle = pg; c.lineWidth = 4.5; lin(c, px - 5, py0, px - 5 - Rv * 0.1, py0 + Rv * 0.62); c.strokeStyle = '#c9d2de'; c.lineWidth = 2.6; lin(c, px - 5, py0, px - 2.5, py0 - 15);
  // kornet
  c.strokeStyle = rgb(st.ser ? '255,150,120' : '240,224,170', 0.35 + 0.55 * dr); c.lineWidth = 1.6; c.beginPath(); c.arc(px, py, 11 - 3 * dr, 0, 7); c.stroke(); c.fillStyle = rgb('255,240,200', 0.5 + 0.5 * dr); c.beginPath(); c.arc(px, py, 1.8, 0, 7); c.fill();
  lin(c, px, py + 11 - 3 * dr, px, py + 22);
};
// Var en vakt står i siktets värld. p: { v, u } på däcket, sida: vilken sida kanoten ligger på
R.vaktISikte = function (p, sida) { return { x: p.u * SX, bort: p.v * sida < -4, bakom: p.v * sida < -4 && p.u > 96 && p.u < 174 }; };

// ── repstegen ──
// st: { t, h (0–1 hur högt du har kommit), kl (klätterfas), ljus (−1…1 var lyktan står över relingen, eller null), lyst (0–1), man (antal bakom dig), larm }
R.stege = function (c, G, st) {
  var B = G.B, H = G.H, s = Math.max(Math.min(B / 400, H / 640) * 1.05, H / 470), cx = B / 2, topp = H * (B > H ? 0.24 : 0.2), bott = H * 0.88, t = st.t, i;
  natthimmel(c, B, H, topp + 10);
  // skrovet: plåtar med nitar som går upp i mörkret
  var g = c.createLinearGradient(0, topp, 0, bott); g.addColorStop(0, '#0e131d'); g.addColorStop(1, '#080b12'); c.fillStyle = g; c.fillRect(0, topp, B, bott - topp);
  c.strokeStyle = '#19202e'; c.lineWidth = 1.2; for (i = 0; i < 6; i++) { var py = topp + 18 + i * (bott - topp) / 5.4; lin(c, 0, py, B, py); nitar(c, (i % 2) * 20, py - 4, B, 12, 26 * s, '#202a3a'); } for (i = -4; i <= 4; i++) lin(c, cx + i * 112 * s + 40 * s, topp, cx + i * 112 * s + 40 * s, bott);
  // ljuset från lyktan uppe vid relingen
  if (st.ljus != null) { var lx = cx + st.ljus * B * 0.42, ly = topp - 16 * s; U.glod(c, lx, ly, 150 * s, '255,206,130', 0.55); var kg = c.createLinearGradient(0, topp, 0, topp + (bott - topp) * 0.9); kg.addColorStop(0, rgb('255,206,130', 0.26)); kg.addColorStop(1, rgb('255,206,130', 0)); c.fillStyle = kg; c.beginPath(); c.moveTo(lx - 30 * s, topp); c.lineTo(lx + 30 * s, topp); c.lineTo(lx + 120 * s, bott); c.lineTo(lx - 120 * s, bott); c.closePath(); c.fill();
    R.figur(c, lx - 12 * s, topp - 2, s * 0.9, { r: 1, farg: '#0c1018', hud: '#3a2a1e', hatt: 'matros', hattfarg: '#aeb0b6', kant: '255,206,130', ka: 0.8, lut: 0.3, hF: [12, 6], lykta: true, gevar: 'axel' }); }
  // relingen
  c.fillStyle = '#0a0e16'; c.fillRect(0, topp - 4, B, 6); c.strokeStyle = '#1a2230'; c.lineWidth = 2 * s; for (i = -5; i <= 5; i++) lin(c, cx + i * 56 * s, topp - 2, cx + i * 56 * s, topp - 24 * s); c.lineWidth = 1.2; for (i = -6; i < 6; i++) { c.beginPath(); c.moveTo(cx + i * 56 * s, topp - 22 * s); c.quadraticCurveTo(cx + (i + 0.5) * 56 * s, topp - 17 * s, cx + (i + 1) * 56 * s, topp - 22 * s); c.stroke(); }
  // vattnet och kanoten
  flod(c, B, bott, H, t, st.ljus != null ? [{ x: cx + st.ljus * B * 0.42, a: 0.7, b: 26 * s }] : []);
  c.fillStyle = '#17110b'; c.beginPath(); c.ellipse(cx + 6 * s, bott + 12 * s, 120 * s, 11 * s, 0, 0, 7); c.fill(); c.fillStyle = '#0c1a10'; for (i = 0; i < 9; i++) { c.beginPath(); c.ellipse(cx - 100 * s + i * 26 * s, bott + 5 * s + (i % 2) * 5 * s, 20 * s, 6 * s, (i % 3) * 0.4 - 0.4, 0, 7); c.fill(); }
  // repstegen: två rep och pinnar av trä, änterhaken lindad med tyg
  var sb = 15 * s, gung = Math.sin(t * 1.3) * 2 * s * (1 - st.h * 0.6);
  c.strokeStyle = '#8a7650'; c.lineWidth = 2.2 * s; lin(c, cx - sb, topp - 20 * s, cx - sb + gung, bott + 4 * s); lin(c, cx + sb, topp - 20 * s, cx + sb + gung, bott + 4 * s);
  c.strokeStyle = '#6a583a'; c.lineWidth = 3 * s; for (i = 0; i < 17; i++) { var ry = topp + 6 * s + i * (bott - topp - 4 * s) / 16.5, gx2 = gung * (i / 16); lin(c, cx - sb + gx2, ry, cx + sb + gx2, ry); }
  c.strokeStyle = '#b8a888'; c.lineWidth = 4 * s; c.beginPath(); c.arc(cx - sb, topp - 22 * s, 5 * s, 3.4, 6.6); c.stroke(); c.beginPath(); c.arc(cx + sb, topp - 22 * s, 5 * s, 3.4, 6.6); c.stroke();
  // de som klättrar, sedda bakifrån: du överst
  function klattrare(y, fas, jag, lyst) {
    var k = Math.sin(fas), a = s * (jag ? 1.15 : 1), gx3 = gung * U.klam((y - topp) / (bott - topp), 0, 1), x = cx + gx3;
    c.lineCap = 'round'; c.strokeStyle = '#141a26'; c.lineWidth = 6 * a; lin(c, x - 6 * a, y - 6 * a, x - 11 * a, y + 20 * a + k * 5 * a); lin(c, x + 6 * a, y - 6 * a, x + 11 * a, y + 20 * a - k * 5 * a);      // benen
    c.lineWidth = 5 * a; lin(c, x - 9 * a, y - 30 * a, x - sb, y - 44 * a - k * 6 * a); lin(c, x + 9 * a, y - 30 * a, x + sb, y - 44 * a + k * 6 * a);      // armarna
    c.fillStyle = '#1a2130'; U.rund(c, x - 11 * a, y - 34 * a, 22 * a, 30 * a, 7 * a); c.fill();
    c.fillStyle = '#2a1c14'; c.beginPath(); c.arc(x, y - 41 * a, 7 * a, 0, 7); c.fill(); c.fillStyle = '#10141c'; c.fillRect(x - 7.5 * a, y - 49 * a, 15 * a, 6 * a);
    if (jag) { c.strokeStyle = '#c9d2de'; c.lineWidth = 1.6 * a; lin(c, x - 6 * a, y - 8 * a, x + 5 * a, y - 5 * a); }      // kniven i bältet
    if (lyst > 0.02) { c.fillStyle = rgb('255,206,130', 0.4 * lyst); U.rund(c, x - 11 * a, y - 34 * a, 22 * a, 30 * a, 7 * a); c.fill(); c.beginPath(); c.arc(x, y - 41 * a, 7 * a, 0, 7); c.fill(); }
  }
  var yd = U.lerp(bott - 26 * s, topp + 36 * s, st.h);
  for (i = Math.min(2, st.man || 0); i >= 1; i--) { var yy = yd + i * 86 * s; if (yy < bott - 10 * s) klattrare(yy, st.kl - i * 1.1, false, st.lyst * 0.6); }
  klattrare(yd, st.kl, true, st.lyst);
  var v = c.createRadialGradient(cx, H * 0.5, Math.min(B, H) * 0.35, cx, H * 0.5, Math.max(B, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = v; c.fillRect(0, 0, B, H);
};

// ── knivmötet på däck ──
// st: { t, d (0–1 hur nära du har kommit), gang, fas ('smyg', 'hugg', 'dod', 'kamp', 'fall'), ft (tid i skedet), vrid (0–1 vaktens huvud bakåt), tell (0–1),
//       ring (0–1 eller null), band [lo, hi], hot (0–1 hur långt stöten har kommit), glimt (0–1), parad (0–1), blod (0–1), tyg, sar, knarr (0–1), hjalp (0–1 eller null), jagFall (0–1) }
R.kniv = function (c, G, st) {
  var B = G.B, H = G.H, por = H > B, s = por ? Math.min(B / 380 * 1.95, H / 420) : Math.min(B / 620, H / 380) * 1.5, gy = H * (por ? 0.7 : 0.74), t = st.t, i;
  var hor = gy - 46 * s, gx = B * (por ? 0.7 : 0.66), x0 = B * (por ? 0.1 : 0.14), jx = U.lerp(x0, gx - 21 * s, st.d), fas = st.fas;
  natthimmel(c, B, H, hor);
  c.fillStyle = '#060a0e'; for (i = 0; i < 30; i++) { c.beginPath(); c.arc(i * B / 26 - 10, hor - 2 - ((i * 37) % 9), 12 + (i * 29) % 9, 0, 7); c.fill(); }
  var lykta = { x: gx + 16 * s, y: gy - 30 * s }, dod = fas === 'dod' ? U.klam(st.ft / 1.5, 0, 1) : 0, slackt = dod > 0.7;
  flod(c, B, hor, gy - 26 * s, t, [{ x: B * 0.2, a: 0.35, b: 9 }, { x: B * 0.86, a: 0.3, b: 8 }]);
  // däcket: plankor som löper bort mot relingen, och ljuset från vaktens lykta
  var dg = c.createLinearGradient(0, gy - 30 * s, 0, H); dg.addColorStop(0, '#0b0e14'); dg.addColorStop(1, '#10131a'); c.fillStyle = dg; c.fillRect(0, gy - 30 * s, B, H - gy + 30 * s);
  if (!slackt) { c.save(); c.beginPath(); c.rect(0, gy - 30 * s, B, H); c.clip(); c.translate(lykta.x, gy + 8 * s); c.scale(1, 0.34); var lg = c.createRadialGradient(0, 0, 4, 0, 0, 210 * s); lg.addColorStop(0, rgb('255,196,120', 0.34)); lg.addColorStop(0.45, rgb('255,196,120', 0.12)); lg.addColorStop(1, rgb('255,196,120', 0)); c.fillStyle = lg; c.beginPath(); c.arc(0, 0, 210 * s, 0, 7); c.fill(); c.restore(); }
  c.strokeStyle = 'rgba(40,48,62,.7)'; c.lineWidth = 1; for (i = 0; i < 9; i++) { var yy = gy - 30 * s + Math.pow(i / 8, 1.7) * (H - gy + 30 * s); lin(c, 0, yy, B, yy); } for (i = -8; i < 16; i++) lin(c, B / 2 + i * 40 * s, gy - 30 * s, B / 2 + i * 110 * s, H);
  // relingen bakom
  c.strokeStyle = '#18202e'; c.lineWidth = 2 * s; for (i = 0; i < 14; i++) lin(c, i * 62 * s - 20, gy - 30 * s, i * 62 * s - 20, gy - 56 * s); c.lineWidth = 1.2; for (i = -1; i < 14; i++) { c.beginPath(); c.moveTo(i * 62 * s - 20, gy - 54 * s); c.quadraticCurveTo(i * 62 * s + 11, gy - 49 * s, i * 62 * s + 42, gy - 54 * s); c.moveTo(i * 62 * s - 20, gy - 42 * s); c.quadraticCurveTo(i * 62 * s + 11, gy - 38 * s, i * 62 * s + 42, gy - 42 * s); c.stroke(); }
  // kasemattens järnvägg till höger
  var kx = B * (por ? 0.86 : 0.83); c.fillStyle = '#0b0f17'; c.beginPath(); c.moveTo(kx, gy - 30 * s); c.lineTo(kx + 26 * s, 0); c.lineTo(B, 0); c.lineTo(B, H); c.lineTo(kx - 16 * s, H); c.closePath(); c.fill(); c.strokeStyle = '#1b2333'; c.lineWidth = 1.2; c.stroke();
  for (i = 0; i < 7; i++) { var ny = gy - 30 * s - i * 46 * s; lin(c, kx + (gy - 30 * s - ny) * 0.07, ny, B, ny); } nitar(c, kx, gy - 76 * s, B - kx, 46 * s, 14 * s, '#222c3e');
  // en pollare och en ringlad tross
  c.fillStyle = '#0c1018'; U.rund(c, B * 0.33, gy - 9 * s, 12 * s, 16 * s, 3 * s); c.fill(); c.strokeStyle = '#3a3222'; c.lineWidth = 3 * s; for (i = 0; i < 3; i++) { c.beginPath(); c.ellipse(B * 0.47, gy + 16 * s - i * 2.5 * s, (16 - i * 3) * s, (5 - i) * s, 0, 0, 7); c.stroke(); }
  // blodet på plankorna
  if (st.blod > 0) { var bx = gx - 6 * s, bk = st.blod; c.fillStyle = rgb('44,6,8', 0.92); c.beginPath(); c.ellipse(bx, gy + 5 * s, 30 * s * bk, 6.5 * s * bk, 0, 0, 7); c.fill(); c.fillStyle = rgb('120,20,20', 0.5); c.beginPath(); c.ellipse(bx - 4 * s * bk, gy + 4.5 * s, 17 * s * bk, 3 * s * bk, 0, 0, 7); c.fill();
    if (!slackt || true) { c.strokeStyle = rgb('255,190,130', 0.22 * bk); c.lineWidth = 1; c.beginPath(); c.ellipse(bx, gy + 5 * s, 30 * s * bk, 6.5 * s * bk, 0, 3.5, 5.6); c.stroke(); }
    var br = U.rng(9); c.fillStyle = rgb('60,8,10', 0.9); for (i = 0; i < 9; i++) { var ang = -0.5 - br() * 1.4, dist = (18 + br() * 44) * s * Math.min(1, bk * 2.5); c.beginPath(); c.ellipse(bx + Math.cos(ang) * dist * 1.3, gy + 4 * s + Math.sin(ang) * dist * 0.22 + br() * 6 * s, (1.2 + br() * 2) * s, (0.6 + br()) * s, 0, 0, 7); c.fill(); } }
  // vakten
  var kant = '170,142,104', kamp = fas === 'kamp' || fas === 'fall', hot = st.hot || 0, vr = kamp ? -1 : 1;
  var vo = { r: vr, farg: '#18203a', hud: '#5a4230', hatt: 'matros', kant: kant, ka: slackt ? 0.12 : 0.85, kx: vr > 0 ? 1.6 : -1.6, vrid: kamp ? 0 : st.vrid || 0, lut: kamp ? 0.18 + 0.2 * hot : 0.04 + 0.05 * (st.tell || 0) };
  if (fas === 'dod') { vo.boj = Math.min(1, dod * 2.4); vo.ligg = -U.klam((dod - 0.35) / 0.65, 0, 1); vo.hF = [2, 8]; vo.hB = [-2, 10]; vo.lykta = false; }
  else if (kamp) { vo.gevar = 'fram'; vo.hF = [8 + 12 * hot, 8 - 2 * hot]; vo.hB = [-6 + 10 * hot, 12]; vo.steg = 0.9; if (st.vaktNere) { vo.boj = Math.min(1, st.vaktNere * 2.4); vo.ligg = U.klam((st.vaktNere - 0.35) / 0.65, 0, 1); vo.gevar = null; vo.hF = [2, 8]; } }
  else { vo.lykta = true; vo.hF = [10, 10 + 3 * (st.tell || 0)]; vo.gevar = 'axel'; vo.steg = Math.sin(t * 0.7) * 0.25; }
  var vq = R.figur(c, gx + (kamp ? -hot * 6 * s : 0), gy, s, vo);
  if (vo.lykta) U.glod(c, vq.hand.x, vq.hand.y, 60 * s, '255,206,130', 0.6);
  if (fas === 'dod' || (kamp && !vo.lykta)) {      // lyktan har fallit och rullar; lågan slocknar
    var rx = gx + 26 * s + Math.min(1, dod * 2) * 16 * s + (kamp ? 14 * s : 0); c.save(); c.translate(rx, gy - 3 * s); c.rotate(Math.min(1.5, (kamp ? 1.5 : dod * 4))); c.fillStyle = '#17120c'; c.fillRect(-2.6 * s, -4 * s, 5.2 * s, 8 * s); c.fillStyle = slackt ? '#3a3020' : '#ffe2a0'; c.fillRect(-1.6 * s, -2.6 * s, 3.2 * s, 4.6 * s); c.restore(); if (!slackt) U.glod(c, rx, gy - 3 * s, 46 * s, '255,206,130', kamp ? 0.5 : 0.5 * (1 - dod)); }
  if (st.tyg && fas === 'dod' && dod > 0.55) { var tk = U.klam((dod - 0.55) / 0.3, 0, 1); c.save(); c.translate(gx - 15 * s, gy - 2.5 * s); c.rotate(-0.25); c.fillStyle = rgb('228,218,198', 0.9 * tk); c.fillRect(-4 * s, -2.6 * s, 8 * s, 5.2 * s); c.strokeStyle = rgb('150,60,50', 0.7 * tk); c.lineWidth = 0.7 * s; lin(c, -2.4 * s, -0.6 * s, 2.4 * s, -0.6 * s); c.restore(); }
  if (kamp && st.glimt > 0.02 && !st.vaktNere) { var bq = { x: vq.hand.x - 26 * s, y: vq.hand.y - 5 * s }; U.glod(c, bq.x, bq.y, 26 * s * st.glimt, '235,245,255', 0.9 * st.glimt); c.strokeStyle = rgb('255,255,255', st.glimt); c.lineWidth = 1.5; lin(c, bq.x - 12 * s * st.glimt, bq.y, bq.x + 12 * s * st.glimt, bq.y); lin(c, bq.x, bq.y - 12 * s * st.glimt, bq.x, bq.y + 12 * s * st.glimt); }
  // hjälparen som kommer bakifrån
  if (st.hjalp != null) R.figur(c, U.lerp(B * 1.05, gx + 20 * s, st.hjalp), gy, s, { r: -1, farg: '#101622', hud: '#33241a', hatt: 'kepi', kant: kant, ka: 0.4, kx: -1.6, boj: 0.4, steg: t * 9, hF: [8, 6], kniv: true });
  // du själv
  var jf = st.jagFall || 0, par = st.parad || 0, hugg = fas === 'dod' ? U.klam(st.ft / 0.3, 0, 1) * (1 - U.klam((st.ft - 0.5) / 0.6, 0, 1)) : 0, ljusJag = U.klam(1 - Math.abs(gx - jx) / (170 * s), 0, 1) * (slackt ? 0.15 : 1);
  var jo = { r: 1, farg: '#0e131d', hud: '#33241a', hatt: 'kepi', kant: kant, ka: 0.75 * ljusJag, boj: fas === 'smyg' ? 0.55 : fas === 'hugg' ? 0.35 : kamp ? 0.3 - 0.2 * par : 0.12, steg: st.gang, lut: hugg * 0.3, hF: [8 + 12 * hugg + par * 8, 10 - 12 * hugg - par * 6], hB: [-4, 14], kniv: true };
  if (jf) { jo.boj = Math.min(1, jf * 2.2); jo.ligg = U.klam((jf - 0.4) / 0.6, 0, 1); jo.kniv = false; }
  R.figur(c, jx + (kamp ? -par * 9 * s : 0) + hugg * 7 * s, gy, s, jo);
  if (st.knarr > 0.02) { c.strokeStyle = rgb('230,220,190', 0.5 * st.knarr); c.lineWidth = 1.2; for (i = 1; i <= 2; i++) { c.beginPath(); c.ellipse(jx, gy + 3 * s, (10 + 16 * i * (1 - st.knarr)) * s, (3 + 4 * i * (1 - st.knarr)) * s, 0, 0, 7); c.stroke(); } }
  // ringen kring ögonblicket för hugget
  if (st.ring != null) { var rc = { x: gx - 4 * s, y: gy - 40 * s }, r0 = 60 * s; c.strokeStyle = rgb('240,224,170', 0.3); c.lineWidth = (st.band[1] - st.band[0]) * r0; c.beginPath(); c.arc(rc.x, rc.y, (st.band[0] + st.band[1]) / 2 * r0, 0, 7); c.stroke(); var inne = st.ring >= st.band[0] && st.ring <= st.band[1]; c.strokeStyle = inne ? '#fff0b8' : '#d8dce6'; c.lineWidth = 2.6; c.beginPath(); c.arc(rc.x, rc.y, st.ring * r0, 0, 7); c.stroke(); }
  // mörkret runt om, och rodnaden när du har blivit sårad
  var v = c.createRadialGradient(B / 2, gy - 30 * s, Math.min(B, H) * 0.3, B / 2, gy - 30 * s, Math.max(B, H) * 0.78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.72)'); c.fillStyle = v; c.fillRect(0, 0, B, H);
  if (st.skada > 0.01) { var sk = c.createRadialGradient(B / 2, H / 2, Math.min(B, H) * 0.25, B / 2, H / 2, Math.max(B, H) * 0.7); sk.addColorStop(0, 'rgba(90,8,8,0)'); sk.addColorStop(1, rgb('110,10,10', 0.7 * st.skada)); c.fillStyle = sk; c.fillRect(0, 0, B, H); }
  if (jf > 0.5) { c.fillStyle = rgb('0,0,0', (jf - 0.5) * 1.8); c.fillRect(0, 0, B, H); }
  return { gx: gx, gy: gy, s: s, jx: jx };
};

// ── slutscenen: tygbiten ──
function gryning(c, B, H, hor, k) {
  var g = c.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, '#26303f'); g.addColorStop(0.55, '#6d6a72'); g.addColorStop(0.86, '#c79a82'); g.addColorStop(1, '#e6c8a2'); c.fillStyle = g; c.fillRect(0, 0, B, hor + 1);
  U.glod(c, B * 0.2, hor, H * 0.5, '255,226,180', 0.35 * (k == null ? 1 : k));
  c.fillStyle = 'rgba(60,62,76,.5)'; [[0.62, 0.3, 0.3], [0.2, 0.2, 0.22], [0.85, 0.48, 0.2]].forEach(function (q) { c.beginPath(); c.ellipse(B * q[0], hor * q[1], B * q[2], hor * 0.05, 0, 0, 7); c.fill(); });
}
function gryFlod(c, B, y0, y1, t) {
  var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#d2b497'); g.addColorStop(0.3, '#8f8a8c'); g.addColorStop(1, '#4c5460'); c.fillStyle = g; c.fillRect(0, y0, B, y1 - y0);
  c.lineWidth = 1; for (var i = 0; i < 46; i++) { var x = (i * 89 + t * (4 + i % 5)) % (B + 90) - 45, y = y0 + 3 + ((i * 41) % Math.max(6, y1 - y0 - 6)); c.strokeStyle = 'rgba(255,236,206,' + (0.12 + 0.1 * Math.sin(t * 0.6 + i)) + ')'; lin(c, x, y, x + 18 + (i % 4) * 10, y); }
  var m = c.createLinearGradient(0, y0 - 8, 0, y0 + 26); m.addColorStop(0, 'rgba(232,220,206,0)'); m.addColorStop(0.5, 'rgba(232,220,206,.5)'); m.addColorStop(1, 'rgba(232,220,206,0)'); c.fillStyle = m; c.fillRect(0, y0 - 8, B, 34);
}
// Näsduken: grovt bomullstyg med korsstygn, sytt av ett barn. PARA O PAPAI, och en båt med rök.
var BOKST = { P: ['1110', '1001', '1001', '1110', '1000', '1000', '1000'], A: ['0110', '1001', '1001', '1111', '1001', '1001', '1001'], R: ['1110', '1001', '1001', '1110', '1010', '1001', '1001'], O: ['0110', '1001', '1001', '1001', '1001', '1001', '0110'], I: ['111', '010', '010', '010', '010', '010', '111'] };
var tygDuk = null;
function tygbit() {
  if (tygDuk) return tygDuk; var n = 520, d = U.duk(n, n), c = d.getContext('2d'), r = U.rng(1868), i, j;
  // tyget: oblekt bomull, lite snett klippt, med väven synlig och fransiga kanter
  c.fillStyle = '#d9cdb4'; c.beginPath(); c.moveTo(34, 44); c.lineTo(478, 30); c.lineTo(492, 470); c.lineTo(46, 488); c.closePath(); c.fill(); c.save(); c.clip();
  for (i = 0; i < n; i += 4) { c.strokeStyle = 'rgba(120,100,70,' + (0.07 + 0.05 * r()) + ')'; c.lineWidth = 1; lin(c, i, 0, i + 6, n); lin(c, 0, i, n, i - 5); }
  for (i = 0; i < 260; i++) { c.fillStyle = 'rgba(150,126,90,' + 0.05 * r() + ')'; c.beginPath(); c.arc(r() * n, r() * n, 6 + r() * 26, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(96,70,44,.16)'; c.beginPath(); c.ellipse(410, 428, 70, 44, 0.4, 0, 7); c.fill();      // en fuktfläck i ena hörnet
  c.strokeStyle = 'rgba(110,92,64,.3)'; c.lineWidth = 2; lin(c, 262, 20, 256, 500); lin(c, 20, 262, 500, 250);      // vecken efter att ha legat hopvikt
  c.restore();
  c.strokeStyle = 'rgba(200,188,160,.9)'; c.lineWidth = 1.3; for (i = 0; i < 150; i++) { var k = r(), x, y, dx, dy; if (i % 4 === 0) { x = 34 + k * 444; y = 44 - k * 14; dx = (r() - 0.5) * 4; dy = -4 - r() * 6; } else if (i % 4 === 1) { x = 46 + k * 446; y = 488 - k * 18; dx = (r() - 0.5) * 4; dy = 4 + r() * 6; } else if (i % 4 === 2) { x = 34 + k * 12; y = 44 + k * 444; dx = -4 - r() * 6; dy = (r() - 0.5) * 4; } else { x = 478 + k * 14; y = 30 + k * 440; dx = 4 + r() * 6; dy = (r() - 0.5) * 4; } lin(c, x, y, x + dx, y + dy); }
  // ett korsstygn: två korta trådar i kors, aldrig riktigt lika
  function stygn(x, y, st, farg) { var a = (r() - 0.5) * 1.6, b = (r() - 0.5) * 1.6; c.strokeStyle = farg; c.lineWidth = 2.3; c.lineCap = 'round'; lin(c, x - st / 2 + a, y - st / 2 + b, x + st / 2 + b, y + st / 2 + a); lin(c, x + st / 2 + a, y - st / 2 - b, x - st / 2 - b, y + st / 2 + a); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 0.8; lin(c, x - st / 2 + a, y - st / 2 + b, x + b, y + a); }
  function ord(text, x0, y0, st, farger) {
    var x = x0; text.split('').forEach(function (b, n) {
      if (b === ' ') { x += st * 2.6; return; } var m = BOKST[b], vag = (r() - 0.5) * st * 1.1, stor = 1 + (r() - 0.5) * 0.14, f = farger[n] || farger[farger.length - 1];
      for (j = 0; j < m.length; j++) for (i = 0; i < m[j].length; i++) if (m[j][i] === '1') stygn(x + i * st * stor, y0 + vag + j * st * stor, st * 0.82, f);
      x += (m[0].length + 1.1 + r() * 0.5) * st * stor;
    });
  }
  var ROD = '#a8322c', BLA = '#2f4f8a', GRA = '#6a6e78';
  ord('PARA O', 96, 96, 12.5, [ROD]);
  ord('PAPAI', 104, 214, 13.5, [ROD, ROD, ROD, BLA, BLA]);      // den röda tråden tog slut
  // båten: skrov, skorsten och rök som ringlar
  var bx = 150, by = 392, st = 12; for (i = 0; i < 16; i++) stygn(bx + i * st, by, st * 0.8, BLA); for (i = 1; i < 15; i++) stygn(bx + i * st, by + st, st * 0.8, BLA); for (i = 3; i < 13; i++) stygn(bx + i * st, by + 2 * st, st * 0.8, BLA);
  for (j = 1; j <= 4; j++) { stygn(bx + 7 * st, by - j * st, st * 0.8, ROD); stygn(bx + 8 * st, by - j * st, st * 0.8, ROD); }
  [[9, -5.4], [10, -6.2], [11.2, -6.4], [12, -7.3], [13.2, -7.6], [14.3, -8.6]].forEach(function (q) { stygn(bx + q[0] * st, by + q[1] * st, st * 0.8, GRA); });
  for (i = -1; i < 18; i += 2) stygn(bx + i * st, by + 3.6 * st + (i % 4 ? 4 : -3), st * 0.7, 'rgba(47,79,138,.55)');
  tygDuk = d; return d;
}
R.tygbit = tygbit;
// Ett däck i gryningen sett snett uppifrån bogen, med stranden intill
function gryDack(c, B, H, hor, t, s) {
  gryFlod(c, B, hor, H * 0.66, t);
  // den egna stranden till höger: sand och skog
  var i; c.fillStyle = '#2c3528'; for (i = 0; i < 22; i++) { var tx0 = B * 0.52 + i * B * 0.025, th = (16 + i * 2.6 + ((i * 37) % 13)) * s; c.beginPath(); c.arc(tx0, hor + 4 * s - th * 0.55, th * 0.62, 0, 7); c.fill(); } c.fillRect(B * 0.52, hor - 6 * s, B * 0.5, 30 * s);
  c.fillStyle = 'rgba(232,220,206,.16)'; c.fillRect(B * 0.48, hor - 14 * s, B * 0.6, 22 * s);
  c.fillStyle = '#b39a74'; c.beginPath(); c.moveTo(B * 0.6, hor + 4 * s); c.quadraticCurveTo(B * 0.8, hor + 8 * s, B, hor + 30 * s); c.lineTo(B, hor + 54 * s); c.quadraticCurveTo(B * 0.8, hor + 20 * s, B * 0.6, hor + 9 * s); c.closePath(); c.fill();
  // däcket
  var dy = H * 0.6, g = c.createLinearGradient(0, dy, 0, H); g.addColorStop(0, '#4a4f5a'); g.addColorStop(1, '#2c3038'); c.fillStyle = g; c.beginPath(); c.moveTo(0, dy + 10 * s); c.lineTo(B, dy - 4 * s); c.lineTo(B, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,22,28,.45)'; c.lineWidth = 1; for (i = 0; i < 8; i++) { var yy = dy + 4 * s + Math.pow(i / 7, 1.8) * (H - dy); lin(c, 0, yy + 8 * s, B, yy - 4 * s); } for (i = -6; i < 14; i++) lin(c, B * 0.5 + i * 46 * s, dy, B * 0.5 + i * 130 * s, H);
  c.fillStyle = 'rgba(255,214,170,.08)'; c.beginPath(); c.moveTo(0, dy + 10 * s); c.lineTo(B * 0.5, dy + 3 * s); c.lineTo(B * 0.2, H); c.lineTo(0, H); c.closePath(); c.fill();
  // kasematten och skorstenen längre akterut
  var kx = B * 0.6, ky = dy - 2 * s; c.fillStyle = '#353a44'; c.beginPath(); c.moveTo(kx, ky + 6 * s); c.lineTo(kx + 16 * s, ky - 62 * s); c.lineTo(kx + 190 * s, ky - 66 * s); c.lineTo(kx + 214 * s, ky); c.closePath(); c.fill(); c.fillStyle = '#2a2e36'; c.beginPath(); c.moveTo(kx + 190 * s, ky - 66 * s); c.lineTo(kx + 214 * s, ky); c.lineTo(kx + 240 * s, ky - 2 * s); c.lineTo(kx + 214 * s, ky - 66 * s); c.closePath(); c.fill();
  c.fillStyle = '#14161c'; [0.25, 0.6].forEach(function (k) { c.fillRect(kx + 190 * s * k, ky - 44 * s, 20 * s, 14 * s); }); c.fillStyle = '#2e323a'; c.fillRect(kx + 92 * s, ky - 150 * s, 24 * s, 88 * s); c.fillStyle = '#3c414c'; c.fillRect(kx + 90 * s, ky - 154 * s, 28 * s, 6 * s);
  // relingen längs den vänstra kanten
  c.strokeStyle = '#23262e'; c.lineWidth = 2.4 * s; for (i = 0; i < 9; i++) { var rx = i * B * 0.075, ry = dy + 10 * s - i * 1 * s; lin(c, rx, ry, rx, ry - 30 * s); } c.lineWidth = 1.4; for (i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * B * 0.075, dy - 19 * s - i * s); c.quadraticCurveTo((i + 0.5) * B * 0.075, dy - 13 * s - i * s, (i + 1) * B * 0.075, dy - 20 * s - i * s); c.stroke(); }
}
// De som firar vid kasematten: små gestalter kring en lykta
function firande(c, x, y, s, t) {
  U.glod(c, x + 30 * s, y - 14 * s, 60 * s, '255,196,120', 0.35);
  var F = [[0, 0, 1, 0.5, '#7a2c24', 'kepi'], [22, 3, -1, 0.1, '#6e2a22', 'bar'], [44, -1, -1, 0.6, '#84342a', 'band'], [62, 2, -1, 0, '#742a22', 'kepi'], [-20, 2, 1, 0, '#7e3026', 'hatt']];
  F.forEach(function (f, n) { var k = Math.sin(t * 2.3 + n * 1.7), upp = n === 1 || n === 3; R.figur(c, x + f[0] * s, y + f[1] * s, s * 0.62, { r: f[2], farg: f[4], byxa: '#b8ad94', tjock: 1.3, hud: '#7a5236', hatt: f[5], hattfarg: '#2a2620', boj: f[3], hF: upp ? [9, -16 + k * 3] : [8, 4 + k * 2], hB: upp ? [-7, -14 - k * 3] : [-3, 16], steg: upp ? Math.sin(t * 4.6 + n) * 0.5 : null, flaska: n === 3 }); });
  c.fillStyle = '#3a2c1c'; U.rund(c, x + 26 * s, y - 9 * s, 9 * s, 9 * s, 2); c.fill(); c.fillStyle = '#ffd890'; c.fillRect(x + 28.5 * s, y - 15 * s, 4 * s, 6 * s);
}
// st: { t, bild ('vid', 'tva' eller 'hand'), k (0–1 inom bilden), rom, tyst, pil, gang (0–1 hur långt mannen med rommen har gått), blick (0–1), gar (0–1 den tyste går ur bild), svart (0–1), tumme }
R.tyg = function (c, G, st) {
  var B = G.B, H = G.H, por = H > B, t = st.t, i;
  if (st.bild === 'vid') {
    var s = Math.min(B / (por ? 400 : 700), H / (por ? 640 : 400)) * 1.2, hor = H * 0.4, dy = H * 0.6;
    gryning(c, B, H, hor); gryDack(c, B, H, hor, t, s);
    firande(c, B * (por ? 0.6 : 0.62), dy + 26 * s, s * 1.15, t);
    // den som ligger under presenningen, med stövlarna utanför, och en avbruten pil
    var tx = B * (por ? 0.12 : 0.17), ty = H * (por ? 0.86 : 0.9); c.fillStyle = '#3a3c38'; c.beginPath(); c.moveTo(tx - 6 * s, ty); c.quadraticCurveTo(tx + 20 * s, ty - 26 * s, tx + 70 * s, ty - 18 * s); c.quadraticCurveTo(tx + 108 * s, ty - 12 * s, tx + 122 * s, ty + 2 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(20,20,20,.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(tx + 18 * s, ty - 16 * s); c.quadraticCurveTo(tx + 50 * s, ty - 8 * s, tx + 96 * s, ty - 12 * s); c.stroke();
    c.fillStyle = '#16161a'; U.rund(c, tx + 118 * s, ty - 12 * s, 9 * s, 14 * s, 3 * s); c.fill(); U.rund(c, tx + 129 * s, ty - 10 * s, 9 * s, 13 * s, 3 * s); c.fill();
    if (st.pil) { c.strokeStyle = '#8a7650'; c.lineWidth = 2 * s; lin(c, tx + 30 * s, ty + 12 * s, tx + 58 * s, ty + 8 * s); c.strokeStyle = '#d8d2c0'; c.lineWidth = 3 * s; lin(c, tx + 28 * s, ty + 12.4 * s, tx + 34 * s, ty + 11.6 * s); }
    // den tyste vid relingen, med ryggen åt de andra och huvudet böjt
    var qx = B * (por ? 0.3 : 0.3), qy = H * (por ? 0.9 : 0.93), fs = s * (por ? 2.7 : 2.5), Pt = R.FOLK[st.tyst] || R.FOLK.soldat, gar = st.gar || 0;
    R.figur(c, qx - gar * B * 0.34, qy - gar * 46 * s, fs * (1 - 0.3 * gar), { r: -1, farg: Pt.troja, byxa: '#cbbfa4', tjock: 1.4, hud: Pt.hud, hatt: Pt.hatt === 'mossa' ? 'kepi' : Pt.hatt, hattfarg: '#8a7446', lut: gar ? 0.16 : 0.13, steg: gar ? t * 7.5 : null, hF: gar ? [6, 15] : [7, 11], hB: gar ? [-7, 15] : [5, 12] });
    // mannen med rommen kommer gående från de andra
    var gk = st.gang || 0, Pr = R.FOLK[st.rom] || R.FOLK.soldat, rx = U.lerp(B * (por ? 0.62 : 0.6), qx + 40 * fs, gk), ry = U.lerp(dy + 30 * s, qy, gk), rs = U.lerp(s * 0.8, fs * (Pr.bred > 1.1 ? 1.06 : 1), gk);
    R.figur(c, rx, ry, rs, { r: -1, farg: Pr.troja, byxa: '#cbbfa4', tjock: 1.4 * (Pr.bred > 1.1 ? 1.14 : 1), hud: Pr.hud, hatt: Pr.hatt === 'mossa' ? 'kepi' : Pr.hatt, hattfarg: '#2a2620', steg: gk < 1 ? t * 5.5 : null, hF: [9, gk < 1 ? 6 : gar ? 14 : -2], hB: [-4, 16], flaska: true });
  } else if (st.bild === 'hand') {
    c.fillStyle = '#2a2d34'; c.fillRect(0, 0, B, H); var hg = c.createRadialGradient(B * 0.4, H * 0.38, 10, B * 0.4, H * 0.38, Math.max(B, H) * 0.8); hg.addColorStop(0, 'rgba(255,214,170,.2)'); hg.addColorStop(1, 'rgba(10,12,16,.65)'); c.fillStyle = hg; c.fillRect(0, 0, B, H);
    var ts = Math.min(B, H) * (por ? 0.86 : 0.74), cx = B / 2, cy = H * (por ? 0.46 : 0.47), Ph = R.FOLK[st.tyst] || R.FOLK.soldat, dar = Math.sin(t * 5.3) * 0.004 + Math.sin(t * 3.1) * 0.003;
    c.save(); c.translate(cx, cy); c.rotate(-0.05 + dar);
    // händerna under tyget
    c.fillStyle = Ph.skugga; U.rund(c, -ts * 0.62, ts * 0.12, ts * 0.5, ts * 0.62, ts * 0.12); c.fill(); U.rund(c, ts * 0.12, ts * 0.14, ts * 0.5, ts * 0.62, ts * 0.12); c.fill();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-ts * 0.5 + 8, -ts * 0.5 + 10, ts, ts);
    c.drawImage(tygbit(), -ts * 0.5, -ts * 0.5, ts, ts);
    // tummarna som håller i kanten; den ena stryker över båten
    var tu = (st.tumme || 0);
    [[-0.36, 0.36, 0.5, 0], [0.2 + tu * 0.05, 0.3 - tu * 0.03, -0.45, 1]].forEach(function (q) { c.save(); c.translate(ts * q[0], ts * q[1]); c.rotate(q[2]); c.fillStyle = Ph.hud; U.rund(c, -ts * 0.055, -ts * 0.14, ts * 0.11, ts * 0.3, ts * 0.055); c.fill(); c.fillStyle = 'rgba(40,24,14,.3)'; U.rund(c, -ts * 0.055, -ts * 0.14, ts * 0.045, ts * 0.3, ts * 0.03); c.fill(); c.fillStyle = 'rgba(230,210,190,.55)'; U.rund(c, -ts * 0.036, -ts * 0.125, ts * 0.072, ts * 0.07, ts * 0.03); c.fill(); c.strokeStyle = 'rgba(30,18,12,.55)'; c.lineWidth = 1.2; lin(c, -ts * 0.04, ts * 0.0, ts * 0.04, ts * 0.0); lin(c, -ts * 0.04, ts * 0.02, ts * 0.04, ts * 0.02); c.restore(); });
    c.restore();
  } else {
    // två män i halvfigur mot floden i gryningen
    var hor2 = H * 0.5; gryning(c, B, H, hor2, 0.8); gryFlod(c, B, hor2, H, t);
    c.fillStyle = 'rgba(34,38,46,.9)'; c.fillRect(0, H * 0.78, B, H * 0.22); c.strokeStyle = '#23262e'; c.lineWidth = 5; lin(c, 0, H * 0.74, B, H * 0.71); c.lineWidth = 3; for (i = 0; i < 5; i++) lin(c, B * (0.06 + i * 0.24), H * 0.71, B * (0.06 + i * 0.24), H);
    // suddiga gestalter långt bak
    c.globalAlpha = 0.5; firande(c, B * 0.74, H * 0.7, Math.min(B, H) / 420, t); c.globalAlpha = 1;
    var r2 = Math.min(B * (por ? 0.17 : 0.1), H * (por ? 0.11 : 0.19)), bl = st.blick || 0, gar2 = st.gar || 0, lx = B * (por ? 0.29 : 0.34) - gar2 * B * 0.75, ly = H * (por ? 0.47 : 0.44), hx = B * (por ? 0.73 : 0.66), hy = H * (por ? 0.4 : 0.38);
    // mannen med rommen: stort leende som stelnar när den andre ser upp
    var le = 1 - 0.75 * U.klam(bl * 1.4, 0, 1) - 0.25 * U.klam(gar2 * 3, 0, 1), Pr2 = R.FOLK[st.rom] || R.FOLK.soldat;
    R.byst(c, hx, hy, r2 * 1.08, st.rom);
    // armen med flaskan, och handen på den andres axel
    if (gar2 < 0.15) { c.strokeStyle = Pr2.troja; c.lineWidth = r2 * 0.62; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx - r2 * 1.5, hy + r2 * 2.0); c.quadraticCurveTo(hx - r2 * 2.6, hy + r2 * 2.4, lx + r2 * 1.5, ly + r2 * 1.7 + Math.max(0, Math.sin(t * 3.2)) * (st.klapp || 0) * r2 * 0.14); c.stroke(); c.fillStyle = Pr2.hud; c.beginPath(); c.ellipse(lx + r2 * 1.35, ly + r2 * 1.62 + Math.max(0, Math.sin(t * 3.2)) * (st.klapp || 0) * r2 * 0.14, r2 * 0.4, r2 * 0.26, -0.3, 0, 7); c.fill(); }
    var fy = hy + r2 * (2.5 + 0.5 * (1 - le)); c.strokeStyle = Pr2.troja; c.lineWidth = r2 * 0.62; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + r2 * 1.6, hy + r2 * 2.1); c.quadraticCurveTo(hx + r2 * 2.5, hy + r2 * 3.0, hx + r2 * 1.9, fy); c.stroke();
    c.fillStyle = '#31503a'; U.rund(c, hx + r2 * 1.62, fy - r2 * 1.5, r2 * 0.56, r2 * 1.5, r2 * 0.12); c.fill(); c.fillRect(hx + r2 * 1.79, fy - r2 * 2.1, r2 * 0.22, r2 * 0.7); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(hx + r2 * 1.68, fy - r2 * 1.4, r2 * 0.1, r2 * 1.1); c.fillStyle = Pr2.hud; c.beginPath(); c.ellipse(hx + r2 * 1.9, fy - r2 * 0.4, r2 * 0.42, r2 * 0.3, 0, 0, 7); c.fill();
    R.ansikte(c, hx, hy, r2 * 1.08, st.rom, { mun: 0.2 + 0.8 * le, tand: Math.max(0, le - 0.25) * (0.7 + 0.3 * Math.abs(Math.sin(t * 6)) * (st.talar || 0)), bryn: -0.25 * (1 - le), kisar: 0.3 * le, blick: [-0.6, 0.1], vrid: -0.5, cigarr: true, glod: 0.5 + 0.5 * Math.sin(t * 2.1) });
    // rök från cigarren
    c.strokeStyle = 'rgba(236,226,214,.22)'; c.lineWidth = 2; for (i = 0; i < 3; i++) { c.beginPath(); var sx = hx + r2 * 0.74, sy = hy + r2 * 0.7; c.moveTo(sx, sy); c.bezierCurveTo(sx + Math.sin(t + i) * r2 * 0.5, sy - r2 * 0.7, sx - Math.sin(t * 0.7 + i * 2) * r2 * 0.6, sy - r2 * 1.4, sx + Math.sin(t * 0.5 + i) * r2 * 0.7, sy - r2 * (2.2 + i * 0.3)); c.stroke(); }
    // den tyste: huvudet böjt över händerna, tills han ser upp
    R.byst(c, lx, ly, r2, st.tyst);
    R.ansikte(c, lx, ly, r2, st.tyst, { ner: 1 - bl, bryn: 0.25 + 0.6 * bl, kisar: 0.1 + 0.25 * bl, mun: -0.35 - 0.4 * bl, vat: 0.4 + 0.6 * bl, avsky: 0.7 * bl, kak: bl, blick: [0.75 * bl, 0.9 * (1 - bl)], vrid: 0.15 + 0.3 * bl, la: 0.3 });
    // händerna med tygbiten, nere i bildens kant
    if (gar2 < 0.05 && bl < 0.6) { var Pt2 = R.FOLK[st.tyst] || R.FOLK.soldat; c.fillStyle = Pt2.skugga; c.beginPath(); c.ellipse(lx + r2 * 0.2, ly + r2 * 3.35, r2 * 0.9, r2 * 0.42, 0, 0, 7); c.fill(); c.save(); c.translate(lx + r2 * 0.25, ly + r2 * 3.1); c.rotate(-0.12); c.fillStyle = '#d9cdb4'; c.fillRect(-r2 * 0.6, -r2 * 0.42, r2 * 1.2, r2 * 0.84); c.fillStyle = '#a8322c'; for (i = 0; i < 9; i++) c.fillRect(-r2 * 0.44 + i * r2 * 0.1, -r2 * 0.22 + (i % 3) * 1.2, r2 * 0.05, r2 * 0.11); c.fillStyle = '#2f4f8a'; c.fillRect(-r2 * 0.3, r2 * 0.14, r2 * 0.6, r2 * 0.07); c.restore(); }
  }
  // mörkret i kanterna, och svart när det är slut
  var v = c.createRadialGradient(B / 2, H / 2, Math.min(B, H) * 0.4, B / 2, H / 2, Math.max(B, H) * 0.8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = v; c.fillRect(0, 0, B, H);
  if (st.in > 0.01) { c.fillStyle = rgb('0,0,0', st.in); c.fillRect(0, 0, B, H); }
};
})();
