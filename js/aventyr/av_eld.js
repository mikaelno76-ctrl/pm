/* Åskstenen – lägerelden (av_eld.js). Bilden bakom närstridens ramberättelse.

   Skaparens idé: närstriden vid altaret händer inte framför ögonen på spelaren. Den är det som elitstyrkan
   berättar samma natt, runt en eld, och elitsoldater skryter. Här målas elden och de sex som sitter runt den.
   Gången (vem som berättar, när striden börjar) ligger i av_final.js, och orden i av_manus.js.

   AV.Eld.ny(duk) ger en bild som målas på duken: { talare, berattare, rita(t), storlek(), stopp() }.
   Den som talar lyses upp och rör på handen. Allt målas i kod. Det som står stilla (himlen, skogen, marken)
   målas en gång till en egen duk. Vid t = 0 är bilden en vettig stillbild, för den som har bett om mindre rörelse. */
(function () {
'use strict';
var AV = window.AV, E = AV.Eld = {}, TAU = Math.PI * 2;
function slump(f) { return function () { f |= 0; f = f + 0x6D2B79F5 | 0; var t = Math.imul(f ^ f >>> 15, 1 | f); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function duk(b, h) { var d = document.createElement('canvas'); d.width = Math.max(1, Math.ceil(b)); d.height = Math.max(1, Math.ceil(h)); return d; }
function rund(c, x, y, b, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + b - r, y); c.quadraticCurveTo(x + b, y, x + b, y + r); c.lineTo(x + b, y + h - r); c.quadraticCurveTo(x + b, y + h, x + b - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
function lem(c, f, t, p) { c.strokeStyle = f; c.lineWidth = t; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
function oval(c, f, x, y, a, b, v) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b == null ? a : b, v || 0, 0, TAU); c.fill(); }

// De sex. plats: -3 … 3 runt elden (minus är till vänster). Alla ritas vända åt höger och speglas vid behov.
// Måtten är i enheter där en sittande vuxen är ungefär 100 hög, med marken på y = 0.
var FOLK = {
  bloom:    { plats: -3, s: 1.24, hud: '#6a4630', rock: '#27304a', byx: '#2c2620', har: '#15100c', bred: 1.22 },
  gomez:    { plats: -2, s: 0.98, hud: '#b98a66', rock: '#263457', byx: '#3a2f26', har: '#120d0a', bred: 0.94 },
  rojas:    { plats: -1, s: 1.03, hud: '#c49a76', rock: '#22305a', byx: '#8a2a22', har: '#1d140e', bred: 1 },
  villalba: { plats: 1, s: 0.9, hud: '#bd8f6c', rock: '#2a3350', byx: '#35302a', har: '#1a120d', bred: 0.9 },
  arandu:   { plats: 2, s: 1, hud: '#a9744e', rock: '#5b2f24', byx: '#3b2c1f', har: '#0f0b09', bred: 1 },
  takeda:   { plats: 3, s: 1, hud: '#d2ab86', rock: '#1b1c22', byx: '#22232a', har: '#0c0b0c', bred: 1.02 }
};
E.FOLK = FOLK;

// En som sitter på marken med knäna uppdragna, sedd från sidan. g: 0–1, hur högt handen är lyft (den som berättar).
function sitter(c, vem, g, andas) {
  var F = FOLK[vem], b = F.bred, luta = vem === 'takeda' ? 0.02 : vem === 'bloom' ? 0.1 : 0.16;
  var hx = 0, hy = -9, ax = hx + 50 * luta + 4, ay = hy - 50 + andas, kx = 36, ky = -30, fx = 47, fy = -3;      // höft, axel, knä, fot
  // det som ligger eller står bakom kroppen
  if (vem === 'rojas') { lem(c, '#8f8f96', 2.2, [-8, -16, 30, -74]); lem(c, '#c9a44e', 4, [-8, -16, -3, -25]); }                       // sabeln, lutad mot axeln
  if (vem === 'villalba') { lem(c, '#3a2a1c', 4.2, [22, -6, 30, -70]); lem(c, '#7d7f86', 2.4, [30, -70, 34, -104]); lem(c, '#d8dce6', 1.2, [34, -104, 35.5, -116]); }   // geväret med bajonett
  if (vem === 'takeda') { lem(c, '#0d0d10', 3.4, [-14, -22, 30, -12]); lem(c, '#0d0d10', 2.8, [-10, -27, 22, -19]); lem(c, '#c9a44e', 2.2, [-3, -20.5, -1, -17.5]); }   // de två svärden i bältet
  if (vem === 'gomez') { c.fillStyle = F.har; c.beginPath(); c.moveTo(ax - 4, ay - 26); c.quadraticCurveTo(ax - 22, ay - 6, ax - 17, ay + 24); c.lineTo(ax - 6, ay + 20); c.quadraticCurveTo(ax - 8, ay - 4, ax + 2, ay - 18); c.fill(); }   // håret nerför ryggen
  if (vem === 'arandu') { c.fillStyle = F.har; c.beginPath(); c.moveTo(ax - 3, ay - 27); c.quadraticCurveTo(ax - 19, ay - 8, ax - 14, ay + 16); c.lineTo(ax - 5, ay + 13); c.quadraticCurveTo(ax - 7, ay - 6, ax + 3, ay - 18); c.fill(); }
  // bortre benet och bortre armen, mörkare
  lem(c, skugga(F.byx), 13 * b, [hx + 3, hy, kx + 3, ky + 2, fx + 5, fy]);
  lem(c, skugga(F.rock), 9 * b, [ax + 2, ay + 5, ax + 17, ay + 22, kx + 1, ky - 3]);
  // bålen
  c.fillStyle = F.rock; c.beginPath(); c.moveTo(hx - 12 * b, hy + 3); c.quadraticCurveTo(hx - 17 * b, hy - 26, ax - 13 * b, ay + 2); c.quadraticCurveTo(ax - 2, ay - 9, ax + 11 * b, ay + 1);
  c.quadraticCurveTo(hx + 17 * b, hy - 24, hx + 13 * b, hy + 3); c.closePath(); c.fill();
  if (vem === 'gomez') { c.fillStyle = '#8f2b26'; c.beginPath(); c.moveTo(ax + 2, ay - 4); c.lineTo(ax + 10, ay); c.lineTo(ax + 7, ay + 15); c.lineTo(ax + 1, ay + 6); c.fill(); }             // den röda skjortan i halsen
  if (vem === 'takeda') { lem(c, '#8d8a80', 2.2, [ax + 1, ay - 4, ax + 7, ay + 20]); lem(c, '#3a3a44', 5, [hx - 11, hy - 14, hx + 14, hy - 13]); }                                      // kragen och bältet
  if (vem === 'rojas') { lem(c, '#c9a44e', 2, [ax - 8, ay + 3, ax + 8, ay + 2]); lem(c, '#8a2a22', 4, [hx - 11, hy - 15, hx + 13, hy - 14]); }                                         // axelklaff och skärp
  if (vem === 'bloom') { lem(c, '#8a2a22', 2.2, [ax + 9, ay + 1, hx + 13, hy - 10]); }
  if (vem === 'arandu') { c.strokeStyle = '#d8c9a0'; c.lineWidth = 1.6; c.beginPath(); c.arc(ax + 3, ay + 4, 8, 0.3, 2.6); c.stroke(); oval(c, '#3aa38f', ax + 3, ay + 12, 2.2); }             // halsbandet
  // närmaste benet
  lem(c, F.byx, 14 * b, [hx, hy, kx, ky, fx, fy]);
  lem(c, '#17120e', 8, [fx - 1, fy, fx + 11, fy + 1]);
  // huvudet
  var ux = ax + 5, uy = ay - 20 + andas * 0.5, r = 11.5;
  lem(c, F.hud, 7, [ax + 2, ay - 4, ux - 1, uy + 6]);
  oval(c, F.hud, ux, uy, r, r * 1.08);
  c.fillStyle = F.hud; c.beginPath(); c.moveTo(ux + r - 2, uy - 3); c.lineTo(ux + r + 3.5, uy + 2); c.lineTo(ux + r - 2, uy + 4); c.fill();           // näsan
  oval(c, '#1a1210', ux + 5.5, uy - 1.5, 1.2, 1.5);                                                                                                // ögat
  c.fillStyle = F.har;
  if (vem === 'bloom') { c.beginPath(); c.arc(ux - 1, uy - 2, r + 0.5, Math.PI * 0.95, TAU * 0.98); c.fill(); }
  else if (vem === 'gomez' || vem === 'arandu') { c.beginPath(); c.arc(ux - 1.5, uy - 1.5, r + 1.2, Math.PI * 0.72, TAU * 0.96); c.fill(); }
  else if (vem === 'villalba') { c.beginPath(); c.arc(ux - 1, uy - 2.5, r + 1, Math.PI * 0.86, TAU * 0.99); c.fill(); c.beginPath(); c.moveTo(ux + 3, uy - 12); c.lineTo(ux + 11, uy - 7); c.lineTo(ux + 5, uy - 6); c.fill(); }
  else if (vem === 'takeda') { c.beginPath(); c.arc(ux - 1, uy - 2, r + 0.6, Math.PI * 0.9, TAU * 0.97); c.fill(); oval(c, F.har, ux - 6, uy - 14, 4.2, 3.2); }                 // knuten
  else { c.beginPath(); c.arc(ux - 1, uy - 2, r + 0.8, Math.PI * 0.88, TAU * 0.96); c.fill(); }
  if (vem === 'rojas') {            // skägget och officersmössan
    c.fillStyle = F.har; c.beginPath(); c.moveTo(ux - 2, uy + 4); c.quadraticCurveTo(ux + 4, uy + 16, ux + 11, uy + 6); c.lineTo(ux + 8, uy + 3); c.fill();
    c.fillStyle = '#1c2646'; rund(c, ux - 11, uy - 17, 21, 9, 3); c.fill(); c.fillStyle = '#8a2a22'; c.fillRect(ux - 11, uy - 10.5, 21, 2.6); lem(c, '#111522', 2.6, [ux + 8, uy - 8.5, ux + 16, uy - 7]);
  }
  if (vem === 'bloom') { c.fillStyle = '#1c2646'; rund(c, ux - 12, uy - 16.5, 22, 8.5, 3); c.fill(); lem(c, '#111522', 2.6, [ux + 8, uy - 8.5, ux + 16.5, uy - 7.5]); }
  if (vem === 'arandu') {           // pannbandet och två fjädrar
    lem(c, '#9c2e24', 2.6, [ux - 11, uy - 6, ux + 10, uy - 8]);
    [[-9, -0.5, '#e8e2d0'], [-4, -0.15, '#c9a44e']].forEach(function (f) { c.save(); c.translate(ux + f[0], uy - 9); c.rotate(f[1]); oval(c, f[2], 0, -12, 3.2, 12); lem(c, '#3a2a1c', 1, [0, 0, 0, -23]); oval(c, '#16110d', 0, -22, 2.4, 3.4); c.restore(); });
  }
  // närmaste armen: vilar på knät, eller lyfts när man berättar
  var ex = ax + 15 - g * 2, ey = ay + 23 - g * 16, px = kx + 1 + g * 13, py = ky - 4 - g * 36;
  lem(c, F.rock, 10 * b, [ax + 4, ay + 5, ex, ey, px, py]);
  oval(c, F.hud, px + 1.5, py - 1, 5, 5.4);
  if (vem === 'arandu') { lem(c, '#3a2a1c', 2.4, [px + 2, py - 2, px + 17, py - 7]); oval(c, '#2a1c12', px + 18, py - 8, 3.4, 3); return [px + 18, py - 11]; }                          // pipan, och var röken börjar
  return null;
}
function skugga(f) { var n = parseInt(f.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return 'rgb(' + Math.round(r * 0.62) + ',' + Math.round(g * 0.62) + ',' + Math.round(b * 0.66) + ')'; }

E.ny = function (malduk) {
  var B = { talare: null, berattare: null, dpr: 1 }, c = malduk.getContext('2d'), bak = null, W = 0, H = 0, s = 1, cx = 0, gy = 0, figDuk = duk(10, 10), fc = figDuk.getContext('2d'), R = slump(1864), gnistor = [], flugor = [], i;
  for (i = 0; i < 26; i++) gnistor.push({ f: R(), x: R() - 0.5, v: 0.5 + R() * 0.8, liv: 1.6 + R() * 2.2, sv: R() * TAU });
  for (i = 0; i < 14; i++) flugor.push({ x: R(), y: R(), f: R() * TAU, v: 0.4 + R() * 0.8 });
  B.storlek = function () {
    var r = malduk.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); B.dpr = dpr;
    W = Math.max(200, r.width || window.innerWidth); H = Math.max(160, r.height || window.innerHeight);
    malduk.width = Math.round(W * dpr); malduk.height = Math.round(H * dpr);
    var liggande = W > H; s = liggande ? Math.max(0.5, Math.min(W / 700, H / 330, 1.7)) : Math.max(0.5, Math.min(W / 470, H / 560, 1.5)); cx = W / 2; gy = liggande ? H * 0.3 : H * 0.36;      // samtalet ligger över nederkanten, så elden står högt i bilden
    bak = duk(W * dpr, H * dpr); malaBak(bak.getContext('2d'), dpr);
  };
  // himlen, skogen och marken: målas en gång
  function malaBak(b, dpr) {
    var r = slump(77), g, k;
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    g = b.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#05070f'); g.addColorStop(0.55, '#0c1424'); g.addColorStop(1, '#16283a'); b.fillStyle = g; b.fillRect(0, 0, W, gy + 2);
    for (k = 0; k < 150; k++) { var sy = r() * gy * 0.82, a = (0.25 + r() * 0.7) * (1 - sy / gy * 0.7); b.fillStyle = 'rgba(232,236,255,' + a.toFixed(2) + ')'; b.fillRect(r() * W, sy, r() < 0.1 ? 1.8 : 1, r() < 0.1 ? 1.8 : 1); }
    // månskäran
    var mx = W * 0.8, my = gy * 0.2, mr = 15 * s; g = b.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 5); g.addColorStop(0, 'rgba(200,214,255,.2)'); g.addColorStop(1, 'rgba(200,214,255,0)'); b.fillStyle = g; b.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
    oval(b, '#e9ecf4', mx, my, mr); oval(b, '#0a1120', mx + mr * 0.42, my - mr * 0.14, mr * 0.94);
    // skogen i tre led, med palmer som sticker upp
    [[0.5, '#0b1722', 46, 0.9], [0.72, '#081019', 70, 1.2], [1, '#04080c', 104, 1.7]].forEach(function (L, n) {
      b.fillStyle = L[1]; b.beginPath(); b.moveTo(0, gy + 2);
      for (var x = 0; x <= W + 12; x += 12) b.lineTo(x, gy - (L[2] * s * (0.62 + 0.38 * Math.sin(x * 0.011 * L[3] + n * 2.1)) + 15 * s * Math.sin(x * 0.047 + n) + r() * 9 * s) * L[0]);
      b.lineTo(W, gy + 2); b.fill();
      for (var p = 0; p < 4 + n; p++) { var px = r() * W, ph = (L[2] * 1.55 + r() * 34) * s * L[0], py = gy - ph; if (Math.abs(px - cx) < 70 * s && n === 2) continue;
        b.strokeStyle = L[1]; b.lineWidth = 3.2 * s * L[0]; b.beginPath(); b.moveTo(px, gy); b.quadraticCurveTo(px + 8 * s, gy - ph * 0.5, px + 3 * s, py); b.stroke();
        for (var q = 0; q < 7; q++) { var v = -2.7 + q * 0.42 + r() * 0.15, l = (30 + r() * 12) * s * L[0]; b.lineWidth = 2.4 * s * L[0]; b.beginPath(); b.moveTo(px + 3 * s, py); b.quadraticCurveTo(px + 3 * s + Math.cos(v) * l * 0.6, py + Math.sin(v) * l * 0.6 - 7 * s, px + 3 * s + Math.cos(v) * l, py + Math.sin(v) * l * 0.5 + 9 * s * L[0]); b.stroke(); } }
    });
    // marken: mörk jord, med gräs i kanterna
    g = b.createLinearGradient(0, gy, 0, H); g.addColorStop(0, '#0d0f0c'); g.addColorStop(0.3, '#14120d'); g.addColorStop(1, '#0a0806'); b.fillStyle = g; b.fillRect(0, gy, W, H - gy);
    for (k = 0; k < 260; k++) { var gx = r() * W, gyy = gy + r() * r() * (H - gy), gl = (4 + r() * 9) * s * (0.5 + (gyy - gy) / (H - gy)); b.strokeStyle = 'rgba(' + (30 + r() * 26 | 0) + ',' + (40 + r() * 30 | 0) + ',' + (22 + r() * 14 | 0) + ',.75)'; b.lineWidth = 1; b.beginPath(); b.moveTo(gx, gyy); b.lineTo(gx + (r() - 0.5) * 4, gyy - gl); b.stroke(); }
  }
  function eldX() { return cx; } function eldY() { return gy + 78 * s; }
  function plats(vem) {          // var en sitter: en båge runt elden, de yttersta närmast oss
    var p = FOLK[vem].plats, a = Math.abs(p), sm = W < H;
    return { x: cx + (p < 0 ? -1 : 1) * (sm ? [0, 64, 118, 168] : [0, 96, 180, 262])[a] * s, y: eldY() + [0, -16, 0, 20][a] * s, vand: p < 0 ? 1 : -1, sk: s * FOLK[vem].s * [1, 0.9, 1, 1.1][a] * (sm ? 0.8 : 1) };
  }
  B.rita = function (t) {
    if (!bak) B.storlek();
    var dpr = B.dpr, ex = eldX(), ey = eldY(), fl = 0.86 + 0.09 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 15.7 + 1) + 0.04 * Math.sin(t * 23.3), g, k;
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bak, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // eldflugor i skogsbrynet
    flugor.forEach(function (f) { var a = 0.5 + 0.5 * Math.sin(t * f.v * 1.7 + f.f); if (a < 0.55) return; var x = (f.x * W + Math.sin(t * 0.21 * f.v + f.f) * 26 * s), y = gy - 20 * s - f.y * 64 * s + Math.cos(t * 0.33 * f.v + f.f) * 8 * s; oval(c, 'rgba(196,232,120,' + ((a - 0.55) * 1.7).toFixed(2) + ')', x, y, 1.5 * s); });
    // eldskenet på marken
    c.save(); c.translate(ex, ey + 6 * s); c.scale(1, 0.3); g = c.createRadialGradient(0, 0, 8 * s, 0, 0, 400 * s); g.addColorStop(0, 'rgba(255,176,86,' + (0.62 * fl).toFixed(3) + ')'); g.addColorStop(0.4, 'rgba(214,112,46,' + (0.26 * fl).toFixed(3) + ')'); g.addColorStop(1, 'rgba(120,50,20,0)');
    c.fillStyle = g; c.fillRect(-400 * s, -400 * s, 800 * s, 800 * s); c.restore();
    // de som sitter bakom elden ritas först, sedan elden, sedan de som sitter närmast
    var ordning = Object.keys(FOLK).sort(function (a, b) { return plats(a).y - plats(b).y; });
    ordning.filter(function (v) { return plats(v).y <= ey; }).forEach(function (v) { figur(v, t, fl); });
    elden(t, ex, ey, fl);
    ordning.filter(function (v) { return plats(v).y > ey; }).forEach(function (v) { figur(v, t, fl); });
    // åskstenen i ponchon, bredvid Rojas: den mullrar i sömnen
    var rp = plats('rojas'), bx = rp.x - 44 * rp.sk, by = rp.y + 3 * rp.sk, puls = 0.5 + 0.5 * Math.sin(t * 1.3);
    g = c.createRadialGradient(bx, by - 8 * s, 0, bx, by - 8 * s, 44 * s); g.addColorStop(0, 'rgba(150,200,255,' + (0.16 + 0.2 * puls).toFixed(3) + ')'); g.addColorStop(1, 'rgba(150,200,255,0)'); c.fillStyle = g; c.fillRect(bx - 46 * s, by - 54 * s, 92 * s, 92 * s);
    c.fillStyle = '#5a2c22'; c.beginPath(); c.ellipse(bx, by - 7 * s, 17 * s, 10 * s, -0.1, 0, TAU); c.fill();
    c.strokeStyle = '#c9a44e'; c.lineWidth = 1.4 * s; [-7, 0, 7].forEach(function (d) { c.beginPath(); c.moveTo(bx + d * s - 2 * s, by - 16 * s); c.quadraticCurveTo(bx + d * s + 3 * s, by - 7 * s, bx + d * s - 1 * s, by + 2 * s); c.stroke(); });
    oval(c, 'rgba(190,225,255,' + (0.35 + 0.45 * puls).toFixed(2) + ')', bx + 9 * s, by - 13 * s, 2.6 * s);
    // lätt mörker i hörnen
    g = c.createRadialGradient(ex, ey - 30 * s, Math.min(W, H) * 0.3, ex, ey - 30 * s, Math.max(W, H) * 0.78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  };
  function elden(t, ex, ey, fl) {
    var g, k;
    // stenarna och veden
    for (k = 0; k < 9; k++) { var a = k / 9 * TAU + 0.3; oval(c, k % 2 ? '#2c2824' : '#38322c', ex + Math.cos(a) * 30 * s, ey + 5 * s + Math.sin(a) * 9 * s, 7.5 * s, 5 * s); }
    lem(c, '#2b1b10', 8 * s, [ex - 26 * s, ey + 3 * s, ex + 20 * s, ey - 9 * s]); lem(c, '#3a2414', 8 * s, [ex + 26 * s, ey + 3 * s, ex - 18 * s, ey - 9 * s]); lem(c, '#24160d', 7 * s, [ex - 6 * s, ey + 6 * s, ex + 6 * s, ey - 16 * s]);
    lem(c, 'rgba(255,140,50,' + (0.75 * fl).toFixed(2) + ')', 2.2 * s, [ex - 16 * s, ey - 2 * s, ex + 12 * s, ey - 8 * s]);
    // skenet
    c.globalCompositeOperation = 'lighter';
    g = c.createRadialGradient(ex, ey - 26 * s, 0, ex, ey - 26 * s, 230 * s); g.addColorStop(0, 'rgba(255,176,78,' + (0.5 * fl).toFixed(3) + ')'); g.addColorStop(0.35, 'rgba(232,108,34,' + (0.17 * fl).toFixed(3) + ')'); g.addColorStop(1, 'rgba(200,70,20,0)'); c.fillStyle = g; c.fillRect(ex - 230 * s, ey - 256 * s, 460 * s, 460 * s);
    c.globalCompositeOperation = 'source-over';
    // lågorna: tre lager, yttre röda, mellersta orange, innersta gula
    [['rgba(206,62,22,.9)', 1, 0], ['rgba(244,138,32,.95)', 0.74, 1.7], ['rgba(255,226,140,.98)', 0.44, 3.1]].forEach(function (L) {
      c.fillStyle = L[0];
      for (k = -2; k <= 2; k++) {
        var h = (74 - Math.abs(k) * 15) * s * L[1] * (0.82 + 0.2 * Math.sin(t * (6.3 + k) + k * 1.9 + L[2]) + 0.1 * Math.sin(t * 13.1 + k * 3.3)), b = (14 - Math.abs(k) * 2) * s * L[1], x = ex + k * 11 * s * L[1] + Math.sin(t * 3.1 + k) * 1.6 * s, sv = Math.sin(t * 4.7 + k * 2.2 + L[2]) * 5 * s;
        c.beginPath(); c.moveTo(x - b, ey - 4 * s); c.quadraticCurveTo(x - b * 1.1, ey - h * 0.45, x + sv, ey - 6 * s - h); c.quadraticCurveTo(x + b * 1.1, ey - h * 0.45, x + b, ey - 4 * s); c.closePath(); c.fill();
      }
    });
    // gnistor
    gnistor.forEach(function (p) { var l = ((t * p.v / p.liv + p.f) % 1 + 1) % 1, y = ey - 40 * s - l * 170 * s, x = ex + p.x * 30 * s + Math.sin(l * 7 + p.sv) * 13 * s * l; oval(c, 'rgba(255,' + (190 - l * 90 | 0) + ',' + (90 - l * 60 | 0) + ',' + ((1 - l) * 0.9).toFixed(2) + ')', x, y, (1.6 - l) * s); });
    // röken
    for (k = 0; k < 5; k++) { var rl = ((t * 0.09 + k / 5) % 1), ry = ey - 92 * s - rl * 190 * s; oval(c, 'rgba(120,112,104,' + (0.1 * (1 - rl)).toFixed(3) + ')', ex + Math.sin(rl * 5 + k) * 22 * s * rl + 10 * s * rl, ry, (12 + rl * 30) * s, (9 + rl * 20) * s); }
  }
  // En av de sex: ritas först i färg på en egen duk, och sedan läggs natten över den sida som vetter från elden
  function figur(vem, t, fl) {
    var P = plats(vem), k = P.sk, bb = 190 * k, hh = 170 * k, dpr = B.dpr, talar = B.talare === vem, ber = B.berattare === vem;
    var g = talar ? 0.55 + 0.4 * Math.sin(t * 3.1) : 0, andas = Math.sin(t * 1.1 + FOLK[vem].plats) * 0.9, pipa;
    if (figDuk.width !== Math.ceil(bb * dpr) || figDuk.height !== Math.ceil(hh * dpr)) { figDuk.width = Math.ceil(bb * dpr); figDuk.height = Math.ceil(hh * dpr); }
    fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, figDuk.width, figDuk.height); fc.globalCompositeOperation = 'source-over';
    fc.setTransform(dpr * k * P.vand, 0, 0, dpr * k, dpr * bb / 2, dpr * (hh - 12 * k));
    pipa = sitter(fc, vem, Math.max(0, g), andas);
    // ljuset: varmt mot elden, natt på andra sidan. Den som talar får mer ljus.
    fc.globalCompositeOperation = 'source-atop'; fc.setTransform(dpr, 0, 0, dpr, 0, 0);
    var mot = P.vand > 0 ? bb * 0.78 : bb * 0.22, fran = P.vand > 0 ? bb * 0.2 : bb * 0.8, lg = fc.createLinearGradient(mot, 0, fran, 0), morker = talar ? 0.3 : ber ? 0.44 : 0.58;
    lg.addColorStop(0, 'rgba(255,158,64,' + (0.36 * fl).toFixed(3) + ')'); lg.addColorStop(0.34, 'rgba(190,92,40,.14)'); lg.addColorStop(0.7, 'rgba(10,10,22,' + (morker * 0.8).toFixed(2) + ')'); lg.addColorStop(1, 'rgba(5,6,16,' + morker + ')');
    fc.fillStyle = lg; fc.fillRect(0, 0, bb, hh);
    fc.globalCompositeOperation = 'source-over';
    // skuggan på marken, bort från elden
    c.save(); c.translate(P.x - P.vand * 16 * k, P.y + 3 * k); c.scale(1, 0.26); oval(c, 'rgba(0,0,0,.5)', 0, 0, 52 * k); c.restore();
    c.drawImage(figDuk, 0, 0, figDuk.width, figDuk.height, P.x - bb / 2, P.y - (hh - 12 * k), bb, hh);
    if (vem === 'takeda') { var jx = P.x + P.vand * 44 * k, jy = P.y - 2 * k; oval(c, '#3b2c20', jx, jy - 9 * k, 7.5 * k, 9.5 * k); c.fillStyle = '#3b2c20'; c.fillRect(jx - 3 * k, jy - 24 * k, 6 * k, 8 * k); oval(c, 'rgba(255,170,90,' + (0.3 * fl).toFixed(2) + ')', jx - P.vand * 3 * k, jy - 11 * k, 2.4 * k, 5 * k); }   // sakekruset
    if (vem === 'gomez') { var vx = P.x - P.vand * 40 * k, vy = P.y; c.fillStyle = '#2a1c14'; rund(c, vx - 13 * k, vy - 17 * k, 26 * k, 17 * k, 3 * k); c.fill(); c.strokeStyle = '#2a1c14'; c.lineWidth = 2.2 * k; c.beginPath(); c.arc(vx, vy - 17 * k, 7 * k, Math.PI, TAU); c.stroke(); oval(c, 'rgba(201,164,78,.8)', vx, vy - 9 * k, 1.8 * k); }   // läkarväskan
    if (pipa) { var qx = P.x + P.vand * pipa[0] * k, qy = P.y - 12 * k + pipa[1] * k; oval(c, 'rgba(255,120,40,' + (0.6 + 0.3 * Math.sin(t * 2.3)).toFixed(2) + ')', qx, qy + 2 * k, 1.5 * k); for (var n = 0; n < 3; n++) { var l = ((t * 0.22 + n / 3) % 1); oval(c, 'rgba(190,190,200,' + (0.16 * (1 - l)).toFixed(3) + ')', qx + Math.sin(l * 4 + n) * 6 * k, qy - l * 40 * k, (3 + l * 7) * k); } }
  }
  B.stopp = function () { bak = null; };
  return B;
};
})();
