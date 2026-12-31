/* Åskstenen – natur: målade texturer, blad, träd, mark, himmel, eld, regn och partiklar.
   Allt görs i webbläsaren när momentet byggs. Inga bildfiler. */
(function () {
'use strict';
var AV = window.AV, N = AV.Natur = {}, T = window.THREE, H = window.EliteMelee._fig, PI = Math.PI, TAU = PI * 2;
var C = N.C = function (h) { return new T.Color(h).convertSRGBToLinear(); };
var tex = {};
function duk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tillTex(c, o) { o = o || {}; var t = new T.CanvasTexture(c); if (!o.linj) t.encoding = T.sRGBEncoding; if (o.upprepa) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = AV.R.kval >= 2 ? 8 : 2; t._delad = true; return t; }
// Måla per pixel: fn(u, v) → [r, g, b, höjd]. Ger färg och normalkarta.
function yta(namn, w, h, fn, styrka) {
  if (tex[namn]) return tex[namn];
  var c = duk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, ho = new Float32Array(w * h), x, y, i;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var p = fn(x / w, y / h, x, y); i = y * w + x; d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255; ho[i] = p[3]; }
  g.putImageData(im, 0, 0);
  var c2 = duk(w, h), g2 = c2.getContext('2d'), i2 = g2.createImageData(w, h), d2 = i2.data;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var hx = ho[y * w + (x + 1) % w] - ho[y * w + (x + w - 1) % w], hy = ho[((y + 1) % h) * w + x] - ho[((y + h - 1) % h) * w + x], nx = -hx * styrka, ny = hy * styrka, l = 1 / Math.sqrt(nx * nx + ny * ny + 1); i = (y * w + x) * 4; d2[i] = (nx * l * .5 + .5) * 255; d2[i + 1] = (ny * l * .5 + .5) * 255; d2[i + 2] = (l * .5 + .5) * 255; d2[i + 3] = 255; }
  g2.putImageData(i2, 0, 0);
  return (tex[namn] = { f: tillTex(c, { upprepa: 1 }), n: tillTex(c2, { upprepa: 1, linj: 1 }) });
}
var fbm = H.fbm, vn = H.vnoise;
function bl(a, b, t) { return a + (b - a) * t; }
N.bark = function () { return yta('bark', 256, 512, function (u, v) { var r = fbm(u * 10, v * 3 + fbm(u * 4, v * 4, 2, 2, 4) * 1.4, 11, 4, 0), sp = Math.pow(1 - Math.abs(vn(u * 14 + fbm(u * 3, v * 5, 4, 3, 0) * 3, v * 2.2, 7) - .5) * 2, 3), m = Math.max(0, fbm(u * 4, v * 6, 21, 4, 4) - .5) * 2.4, k = .55 + r * .7 - sp * .45; return [bl(96 * k, 60, m * .7), bl(78 * k, 82, m * .7), bl(60 * k, 34, m * .7), r - sp * .8 + m * .2]; }, 3.2); };
N.mark = function () { return yta('mark', 512, 512, function (u, v) { var n = fbm(u * 6, v * 6, 31, 5, 6), k = fbm(u * 22, v * 22, 32, 3, 22), s = vn(u * 40, v * 40, 33, 40); return [66 * (.5 + n * .7) + k * 26, 52 * (.5 + n * .7) + k * 20, 34 * (.5 + n * .6) + k * 12, n * .5 + k * .5 + s * .15]; }, 2.4); };
// Förna: riktiga blad ovanpå marken
N.forna = function () {
  if (tex.forna) return tex.forna;
  var bas = N.mark(), S = 1024, c = duk(S, S), g = c.getContext('2d'), h = duk(S, S), gh = h.getContext('2d'), r = AV.slump(77);
  g.drawImage(bas.f.image, 0, 0, S, S); gh.fillStyle = '#555'; gh.fillRect(0, 0, S, S);
  var F = [[104, 74, 38], [128, 88, 42], [84, 58, 30], [142, 104, 54], [70, 66, 34], [96, 50, 28], [60, 76, 36], [150, 120, 70]];
  for (var i = 0; i < 1500; i++) {
    var x = r() * S, y = r() * S, a = r() * TAU, l = 14 + r() * 26, w = l * (.28 + r() * .2), f = F[r() * F.length | 0], q = .45 + r() * .65;
    for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) { var X = x + ox * S, Y = y + oy * S; if (X < -40 || X > S + 40 || Y < -40 || Y > S + 40) continue;
      [g, gh].forEach(function (k, j) { k.save(); k.translate(X, Y); k.rotate(a); if (!j) { k.fillStyle = 'rgba(0,0,0,.4)'; blad(k, 1.5, 2.5, l, w); k.fill(); } k.fillStyle = j ? 'rgba(' + (120 + q * 110 | 0) + ',' + (120 + q * 110 | 0) + ',' + (120 + q * 110 | 0) + ',1)' : 'rgb(' + (f[0] * q | 0) + ',' + (f[1] * q | 0) + ',' + (f[2] * q | 0) + ')'; blad(k, 0, 0, l, w); k.fill(); k.strokeStyle = j ? 'rgba(60,60,60,.9)' : 'rgba(30,18,8,.55)'; k.lineWidth = 1; k.beginPath(); k.moveTo(-l / 2, 0); k.lineTo(l / 2, 0); k.stroke(); k.restore(); }); }
  }
  tex.forna = { f: tillTex(c, { upprepa: 1 }), n: normalUr(h, 2.2) }; return tex.forna;
};
function blad(g, x, y, l, w) { g.beginPath(); g.moveTo(x - l / 2, y); g.quadraticCurveTo(x - l * .1, y - w, x + l / 2, y); g.quadraticCurveTo(x - l * .1, y + w, x - l / 2, y); }
function normalUr(c, st) { var w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data, o = duk(w, h), g = o.getContext('2d'), im = g.createImageData(w, h), d = im.data; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var hx = s[(y * w + (x + 1) % w) * 4] - s[(y * w + (x + w - 1) % w) * 4], hy = s[(((y + 1) % h) * w + x) * 4] - s[(((y + h - 1) % h) * w + x) * 4], nx = -hx / 255 * st, ny = hy / 255 * st, l = 1 / Math.sqrt(nx * nx + ny * ny + 1), i = (y * w + x) * 4; d[i] = (nx * l * .5 + .5) * 255; d[i + 1] = (ny * l * .5 + .5) * 255; d[i + 2] = (l * .5 + .5) * 255; d[i + 3] = 255; } g.putImageData(im, 0, 0); return tillTex(o, { upprepa: 1, linj: 1 }); }
N.normalUr = normalUr; N.tillTex = tillTex; N.duk = duk; N.yta = yta;
N.lera = function () { return yta('lera', 512, 512, function (u, v) { var n = fbm(u * 5, v * 5, 41, 5, 5), p = AV.mjuk(.52, .4, fbm(u * 3, v * 3, 44, 3, 3)), k = fbm(u * 18, v * 18, 42, 3, 18), q = .6 + n * .6; return [bl(92 * q + k * 14, 44, p * .6), bl(62 * q + k * 10, 33, p * .6), bl(38 * q + k * 6, 24, p * .6), (n * .8 + k * .35) * (1 - p * .8)]; }, 2.6); };
N.tyg = function () { return yta('tyg', 256, 256, function (u, v, x, y) { var n = fbm(u * 4, v * 4, 51, 4, 4), s = Math.max(0, fbm(u * 2, v * 3, 53, 3, 0) - .52) * 2, t = ((x % 3 === 0) ? -8 : 0) + ((y % 3 === 0) ? -8 : 0); return [186 * (.7 + n * .45) + t - s * 50, 174 * (.7 + n * .45) + t - s * 52, 140 * (.7 + n * .45) + t - s * 50, n + t * .01]; }, 1.2); };
N.tra = function () { return yta('tra', 256, 256, function (u, v) { var r = fbm(u * 2, v * 22, 61, 4, 0), n = fbm(u * 5, v * 5, 62, 3, 5), pl = Math.abs((v * 4) % 1 - .5) > .47 ? .35 : 1, k = (.5 + r * .7) * pl; return [116 * k + n * 14, 82 * k + n * 10, 50 * k + n * 6, r * .5 + (pl - 1)]; }, 2.6); };

// Tempelsten: huggna block i förband, med mossa i fogarna. variant: 0 vägg, 1 golvplattor
N.sten = function (golv) {
  return yta(golv ? 'stengolv' : 'sten', 512, 512, function (u, v) {
    var rader = golv ? 4 : 4, r = Math.floor(v * rader), kol = golv ? 4 : (r % 2 ? 3 : 2), fx = u * kol + (golv ? 0 : (r % 2) * .5 + r * .13), k = Math.floor(fx), a = fx - k, b = v * rader - r, id = H.hash2(((k % kol) + kol) % kol, r, golv ? 91 : 92);
    var kant = Math.min(a * (golv ? 1 : 1.6), (1 - a) * (golv ? 1 : 1.6), b, 1 - b) + (fbm(u * 24, v * 24, 93, 3, 24) - .5) * .05, f = AV.mjuk(.015, .075, kant), n = fbm(u * 8, v * 8, 94, 5, 8), g = fbm(u * 40, v * 40, 95, 2, 40), sp = Math.pow(1 - Math.abs(vn(u * 9 + n * 2, v * 9, 96, 0) - .5) * 2, 14), mo = Math.max(0, fbm(u * 5, v * 5, 97, 4, 5) - .46 + (1 - f) * .22) * 2.2;
    var l = (.52 + id * .3 + n * .42 + g * .12) * (.38 + f * .62) - sp * .22; mo = Math.min(1, mo) * (golv ? .45 : .7);
    return [bl(118 * l, 52 * l * 1.2, mo), bl(110 * l, 72 * l * 1.2, mo), bl(94 * l, 34 * l * 1.2, mo), f * .75 + n * .3 + g * .1 - sp * .5 + id * .12];
  }, 3.4);
};
// Friser med ristade mönster: sol, orm, trappsteg (påhittade, ingen kopia av någon verklig byggnad)
N.fris = function () {
  if (tex.fris) return tex.fris; var S = 512, h = duk(S, S / 2), g = h.getContext('2d'), bas = N.sten(), f = duk(S, S / 2), k = f.getContext('2d'), i, a; g.fillStyle = '#b0b0b0'; g.fillRect(0, 0, S, S / 2); g.strokeStyle = '#303030'; g.lineWidth = 9; g.lineJoin = 'miter';
  g.strokeRect(-20, 10, S + 40, S / 2 - 20); for (i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 34); g.lineTo(i * 32 + 16, 34); g.lineTo(i * 32 + 16, 18); g.stroke(); g.beginPath(); g.moveTo(i * 32, 222); g.lineTo(i * 32 + 16, 222); g.lineTo(i * 32 + 16, 238); g.stroke(); }
  [128, 384].forEach(function (x, j) { g.lineWidth = 10; g.beginPath(); g.arc(x, 128, 34, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, 128, 14, 0, TAU); g.stroke(); for (i = 0; i < 12; i++) { a = i / 12 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 46, 128 + Math.sin(a) * 46); g.lineTo(x + Math.cos(a) * 66, 128 + Math.sin(a) * 66); g.stroke(); } });
  g.lineWidth = 11; [0, 256, 512].forEach(function (x) { g.beginPath(); for (i = 0; i <= 40; i++) { a = i / 40; g[i ? 'lineTo' : 'moveTo'](x + Math.sin(a * TAU * 1.5) * 26, 56 + a * 144); } g.stroke(); });
  k.drawImage(bas.f.image, 0, 0, S, S / 2); k.globalCompositeOperation = 'multiply'; k.filter = 'blur(2px)'; k.drawImage(h, 0, 0); k.filter = 'none'; k.globalCompositeOperation = 'source-over'; var h2 = duk(S, S / 2), g2 = h2.getContext('2d'); g2.filter = 'blur(2px)'; g2.drawImage(h, 0, 0);
  return (tex.fris = { f: tillTex(f, { upprepa: 1 }), n: normalUr(h2, 2.4) });
};
// ═════════ Bladkartan: 4 × 2 rutor. 0 ormbunksblad 1 storblad 2 gräs 3 palmblad / 4 lövklase 5 lian 6 buske 7 blommor ═════════
N.bladkarta = function () {
  if (tex.karta) return tex.karta;
  var R = AV.R.kval >= 2 ? 512 : 256, c = duk(R * 4, R * 2), g = c.getContext('2d'), r = AV.slump(5);
  function ruta(i, fn) { g.save(); g.beginPath(); g.rect((i % 4) * R + 1, (i >> 2) * R + 1, R - 2, R - 2); g.clip(); g.translate((i % 4) * R, (i >> 2) * R); g.scale(R / 100, R / 100); fn(); g.restore(); }
  function gron(l, h) { h = h === undefined ? 95 + r() * 28 : h; return 'hsl(' + h + ',' + (38 + r() * 22) + '%,' + l + '%)'; }
  function ett(x, y, a, l, w, lj, h, nerv) { g.save(); g.translate(x, y); g.rotate(a); var gr = g.createLinearGradient(0, -w, 0, w); gr.addColorStop(0, gron(lj * 1.25, h)); gr.addColorStop(.5, gron(lj * .8, h)); gr.addColorStop(.51, gron(lj, h)); gr.addColorStop(1, gron(lj * .72, h)); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .25, -w, l * .7, -w * .8, l, 0); g.bezierCurveTo(l * .7, w * .8, l * .25, w, 0, 0); g.fill(); if (nerv) { g.strokeStyle = 'rgba(205,225,150,.4)'; g.lineWidth = .35; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .97, 0); for (var i = 1; i < 9; i++) { var t = i / 9.5; g.moveTo(l * t, 0); g.lineTo(l * t + l * .1, -w * .62 * Math.sin(t * PI)); g.moveTo(l * t, 0); g.lineTo(l * t + l * .1, w * .62 * Math.sin(t * PI)); } g.stroke(); } g.restore(); }
  ruta(0, function () { g.strokeStyle = '#4c5a24'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(50, 100); g.lineTo(50, 3); g.stroke(); for (var i = 0; i < 30; i++) { var t = i / 30, y = 94 - t * 91, l = 45 * Math.sin(Math.pow(1 - t, .72) * PI * .93 + .12) * (t < .08 ? .55 : 1); [-1, 1].forEach(function (s) { ett(50, y, s > 0 ? -.34 - t * .35 : PI + .34 + t * .35, l, 2.5, 27 + r() * 12, 88 + r() * 20); }); } });
  ruta(1, function () { var gr = g.createLinearGradient(8, 0, 92, 0); gr.addColorStop(0, '#3f7a2e'); gr.addColorStop(.49, '#2c5c22'); gr.addColorStop(.51, '#48852f'); gr.addColorStop(1, '#2b5a21'); g.fillStyle = gr; g.beginPath(); g.moveTo(50, 99); g.bezierCurveTo(16, 88, 0, 52, 14, 28); g.bezierCurveTo(24, 10, 42, 6, 50, 1); g.bezierCurveTo(58, 6, 76, 10, 86, 28); g.bezierCurveTo(100, 52, 84, 88, 50, 99); g.fill(); g.strokeStyle = 'rgba(196,220,140,.55)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(50, 100); g.lineTo(50, 3); g.stroke(); g.lineWidth = .6; for (var i = 0; i < 9; i++) [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(50, 90 - i * 9); g.quadraticCurveTo(50 + s * 20, 82 - i * 9, 50 + s * 37, 66 - i * 8.4); g.stroke(); });
    g.globalCompositeOperation = 'destination-out'; for (i = 0; i < 5; i++) [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(50 + s * 47, 78 - i * 13); g.quadraticCurveTo(50 + s * 32, 80 - i * 13, 50 + s * 20, 84 - i * 13); g.quadraticCurveTo(50 + s * 32, 74 - i * 13, 50 + s * 50, 70 - i * 13); g.fill(); }); g.globalCompositeOperation = 'source-over'; });
  ruta(2, function () { for (var i = 0; i < 74; i++) { var x = 50 + (r() - .5) * 44, l = 40 + r() * 58, b = (r() - .5) * 52, w = 1 + r() * 1.4; g.fillStyle = gron(18 + r() * 22, 70 + r() * 38); g.beginPath(); g.moveTo(x - w, 100); g.quadraticCurveTo(x + b * .2, 100 - l * .6, x + b, 100 - l); g.quadraticCurveTo(x + b * .25 + w, 100 - l * .55, x + w, 100); g.fill(); } });
  ruta(3, function () { g.strokeStyle = '#6a6a34'; g.lineWidth = 2; g.beginPath(); g.moveTo(50, 100); g.lineTo(50, 2); g.stroke(); for (var i = 0; i < 44; i++) { var t = i / 44, y = 90 - t * 88, l = 47 * Math.pow(Math.sin(t * PI * .86 + .34), .6); [-1, 1].forEach(function (s) { var a = .5 + t * .75 + (r() - .5) * .14; ett(50, y, s > 0 ? -a : PI + a, l, 1.5, 24 + r() * 14, 78 + r() * 24); }); } });
  ruta(4, function () { for (var i = 0; i < 230; i++) { var a = r() * TAU, d = Math.sqrt(r()) * 45, x = 50 + Math.cos(a) * d, y = 50 + Math.sin(a) * d * .92, lj = 13 + (i / 230) * 22 + (50 - y) * .1; ett(x, y, r() * TAU, 8 + r() * 9, 2.6 + r() * 2, lj, 88 + r() * 30); } });
  ruta(5, function () { g.strokeStyle = '#3d331c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(50, 0); g.bezierCurveTo(44, 30, 57, 65, 50, 100); g.stroke(); for (var i = 0; i < 34; i++) { var y = i * 3; ett(50 + (r() - .5) * 5, y, r() < .5 ? r() * .9 + .2 : PI - r() * .9 - .2, 13 + r() * 20, 4 + r() * 3, 20 + r() * 16); } });
  ruta(6, function () { for (var i = 0; i < 170; i++) { var t = i / 170, x = 50 + (r() - .5) * 86 * (1 - Math.pow(r(), 3) * .4), y = 98 - r() * 84 * (1 - Math.abs(x - 50) / 62); ett(x, y, -PI / 2 + (x - 50) * .02 + (r() - .5) * 1.7, 13 + r() * 13, 3.4 + r() * 2.8, 11 + t * 24, 92 + r() * 30, i > 130); } });
  ruta(7, function () { for (var i = 0; i < 9; i++) ett(50 + (r() - .5) * 8, 100, -PI / 2 + (i - 4) * .2, 60 + r() * 30, 8, 22 + r() * 10, 100, 1); for (i = 0; i < 3; i++) { var x = 32 + i * 18, y = 24 + (i % 2) * 12; g.strokeStyle = '#4c6a2a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(50, 98); g.quadraticCurveTo(50, 60, x, y + 26); g.stroke(); for (var k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#d8391e' : '#ea6a1c'; g.beginPath(); g.moveTo(x, y + k * 6); g.lineTo(x + (k % 2 ? 15 : -15), y - 5 + k * 6); g.lineTo(x, y + 7 + k * 6); g.fill(); } } });
  // Fyll genomskinliga pixlar med grönt, så att kanterna inte blir svarta
  var im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (var i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 34; d[i + 1] = 56; d[i + 2] = 22; d[i + 3] = 1; }
  var t = new T.DataTexture(new Uint8Array(d.buffer), c.width, c.height, T.RGBAFormat); t.flipY = true; t.encoding = T.sRGBEncoding; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = AV.R.kval >= 2 ? 8 : 2; t.needsUpdate = true; t._delad = true;
  return (tex.karta = t);
};
// Remsa med en bladruta, böjd utåt och nedåt. rot = roten, riktning a, lutning upp (0 = vågrät), langd, bredd, hang
function remsa(ut, cell, a, upp, langd, bredd, hang, seg, x0, y0, z0, skal) {
  var ca = Math.cos(a), sa = Math.sin(a), px = x0 || 0, py = y0 || 0, pz = z0 || 0, v = upp, u0 = (cell % 4) / 4, v0 = cell < 4 ? .5 : 0, e = .004, rad = [];
  for (var i = 0; i <= seg; i++) { var t = i / seg, b = bredd * .5 * (skal ? 1 : 1), nx = -Math.sin(v) * ca, ny = Math.cos(v), nz = -Math.sin(v) * sa; rad.push([[px + sa * b, py, pz - ca * b, u0 + e, v0 + e + t * (.5 - 2 * e)], [px - sa * b, py, pz + ca * b, u0 + .25 - e, v0 + e + t * (.5 - 2 * e)], [nx, ny, nz], t]); var L = langd / seg; px += Math.cos(v) * ca * L; py += Math.sin(v) * L; pz += Math.cos(v) * sa * L; v -= hang / seg; }
  for (i = 0; i < seg; i++) [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q) { var p = rad[i + q[0]][q[1]], n = rad[i + q[0]][2]; ut.p.push(p[0], p[1], p[2]); ut.u.push(p[3], p[4]); ut.n.push(n[0] * .5, Math.abs(n[1]) * .5 + .6, n[2] * .5); ut.s.push(rad[i + q[0]][3]); });
}
function geo(ut) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ut.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(ut.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(ut.u, 2)); g.setAttribute('svaj', new T.Float32BufferAttribute(ut.s, 1)); g.computeBoundingSphere(); return g; }
function ny() { return { p: [], n: [], u: [], s: [] }; }
var gc = {};
N.vaxt = function (sort) {
  if (gc[sort]) return gc[sort]; var u = ny(), r = AV.slump(sort.length * 91 + sort.charCodeAt(0)), i;
  if (sort === 'ormbunke') for (i = 0; i < 9; i++) remsa(u, 0, i / 9 * TAU + r() * .5, 1.15 - r() * .35, 1.25 + r() * .35, .52, 1.7 + r() * .4, 4);
  if (sort === 'storblad') for (i = 0; i < 8; i++) { var a = i / 8 * TAU + r() * .6, h = .35 + r() * .65; remsa(u, 1, a, .75 - r() * .45, .85 + r() * .35, .72, 1.4, 3, Math.cos(a) * .18, h, Math.sin(a) * .18); }
  if (sort === 'gras') for (i = 0; i < 3; i++) kors(u, 2, i / 3 * PI, 1.1, .9);
  if (sort === 'buske') for (i = 0; i < 4; i++) kors(u, 6, i / 4 * PI + .2, 1.9, 1.7, (r() - .5) * .4, (r() - .5) * .4);
  if (sort === 'blomma') for (i = 0; i < 2; i++) kors(u, 7, i / 2 * PI + .3, 1.2, 1.5);
  if (sort === 'krona') for (i = 0; i < 24; i++) { var b = r() * TAU, w = Math.acos(r() * 1.3 - .5), R = 3.1, x = Math.cos(b) * Math.sin(w) * R * 1.25, y = Math.cos(w) * R * .62, z = Math.sin(b) * Math.sin(w) * R * 1.25; kort(u, 4, x, y, z, 3.6 + r() * 1.4, r() * TAU, (r() - .3) * 1.1, x, y + 1.5, z); }
  if (sort === 'palm') for (i = 0; i < 13; i++) remsa(u, 3, i / 13 * TAU + r() * .3, .95 - r() * .8, 3.6 + r() * .8, 1.5, 1.9, 5);
  if (sort === 'lian') for (i = 0; i < 2; i++) { hang(u, 5, i * PI / 2, .8, 4); }
  if (sort === 'ridå') for (i = 0; i < 7; i++) hang(u, 5, (r() - .5) * .8, .7 + r() * .3, 3.4 + r() * .8, (i - 3) * .42, (r() - .5) * .25);
  function kors(u2, cell, a2, br, ho, ox, oz) { remsa(u2, cell, a2 + PI / 2, PI / 2 - .06, ho, br, .25, 2, ox, 0, oz); }
  function hang(u2, cell, a2, br, l, ox, oz) { var fore = u2.p.length; remsa(u2, cell, a2 + PI / 2, PI / 2, l, br, .02, 4, ox, 0, oz); for (var q = fore; q < u2.p.length; q += 3) u2.p[q + 1] -= l; }
  function kort(u2, cell, cx, cy, cz, st, a2, lut, nx, ny2, nz) { var ca = Math.cos(a2), sa = Math.sin(a2), cl = Math.cos(lut), sl = Math.sin(lut), nl = Math.hypot(nx, ny2, nz) || 1, u0 = (cell % 4) / 4, v0 = cell < 4 ? .5 : 0; [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]].forEach(function (q) { var X = q[0] * st / 2, Y = q[1] * st / 2; u2.p.push(cx + X * ca - Y * sl * sa, cy + Y * cl, cz + X * sa + Y * sl * ca); u2.n.push(nx / nl, ny2 / nl, nz / nl); u2.u.push(u0 + (q[0] + 1) / 2 * .25, v0 + (q[1] + 1) / 2 * .5); u2.s.push(.6); }); }
  var g = geo(u); g._delad = true; return (gc[sort] = g);
};
var tid = { value: 0 }; N.tid = tid;
N.bladmat = function (o) {
  o = o || {};
  var m = new T.MeshLambertMaterial({ map: N.bladkarta(), alphaTest: .42, side: T.DoubleSide, color: o.farg || 0xffffff });
  m.onBeforeCompile = function (s) {
    s.uniforms.uTid = tid; s.uniforms.uGlans = { value: o.glans === undefined ? .3 : o.glans };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float svaj; uniform float uTid; varying float vS;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=svaj;\n#ifdef USE_INSTANCING\n vec3 ip=instanceMatrix[3].xyz; float f=uTid*1.35+ip.x*.7+ip.z*.5; transformed.xz+=vec2(sin(f+position.y),cos(f*.83+position.x*2.0))*.055*svaj*svaj*(1.0+.3*position.y);\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vS; uniform float uGlans;')
      .replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=mix(.42,1.12,vS);');
  };
  m.customProgramCacheKey = function () { return 'avblad'; };
  return m;
};
// Lägg ut instanser i block, så att det som är utanför bild inte ritas. lista: [{x,y,z,s,r,sy?,farg?}]
N.utlagg = function (scen, g, mat, lista, o) {
  o = o || {}; var cell = o.cell || 22, rutor = {}, m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3(), ut = [];
  lista.forEach(function (i) { var k = Math.floor(i.x / cell) + ',' + Math.floor(i.z / cell); (rutor[k] = rutor[k] || []).push(i); });
  if (!g.boundingSphere) g.computeBoundingSphere();
  Object.keys(rutor).forEach(function (k) {
    var l = rutor[k], g2 = new T.BufferGeometry(); for (var a in g.attributes) g2.setAttribute(a, g.attributes[a]); if (g.index) g2.setIndex(g.index);
    var im = new T.InstancedMesh(g2, mat, l.length), bo = new T.Box3(), sm = 0;
    l.forEach(function (i, n) { p.set(i.x, i.y || 0, i.z); e.set(i.lx || 0, i.r || 0, i.lz || 0); q.setFromEuler(e); var sk = i.s || 1; s.set(sk, sk * (i.sy || 1), sk); sm = Math.max(sm, sk * Math.max(1, i.sy || 1)); im.setMatrixAt(n, m4.compose(p, q, s)); bo.expandByPoint(p); if (i.farg) im.setColorAt(n, i.farg); });
    var bs = new T.Sphere(); bo.getBoundingSphere(bs); bs.radius += (g.boundingSphere.radius + g.boundingSphere.center.length()) * sm; g2.boundingSphere = bs;
    im.castShadow = !!o.skugga; im.receiveShadow = o.tarSkugga !== false; im.matrixAutoUpdate = false; im._bort = (o.bort || 0) * (AV.R.kval < 2 ? 0.72 : 1); im._mitt = bs.center; im._rad = bs.radius; g2._delad = false;
    scen.add(im); ut.push(im);
  });
  return ut;
};
N.synlighet = function (lista, x, z) { lista.forEach(function (m) { if (m._bort) m.visible = Math.hypot(m._mitt.x - x, m._mitt.z - z) - m._rad < m._bort; }); };

// ═════════ Stammar ═════════
N.stamGeo = function (fro, o) {
  o = o || {}; var r = AV.slump(fro), RA = o.r || .42, H2 = o.h || 15, seg = 14, hog = 12, p = [], u = [], ix = [], f = [], i, j, rot = o.rotter === undefined ? 1 : o.rotter, lut = (r() - .5) * 1.2, br = 3 + (r() * 3 | 0), fa = r() * TAU;
  for (i = 0; i <= hog; i++) { var t = i / hog, y = Math.pow(t, 1.7) * H2 - .3; for (j = 0; j <= seg; j++) { var a = j / seg * TAU, R = RA * (1 - t * .5) * (1 + .08 * Math.sin(a * 3 + y)) + rot * RA * 2.4 * Math.exp(-Math.max(0, y) * 1.9) * Math.pow(Math.max(0, Math.cos((a + fa) * br * .5) * Math.cos((a + fa) * br * .5)), 2.2); p.push(Math.cos(a) * R + lut * t * t, y, Math.sin(a) * R + lut * .6 * Math.sin(t * 3)); u.push(j / seg * 2, y * .28); var m = AV.klamp(1 - y / 5, 0, 1) * .8; f.push(1 - m * .35, 1 - m * .1, 1 - m * .5); } }
  for (i = 0; i < hog; i++) for (j = 0; j < seg; j++) { var q = i * (seg + 1) + j; ix.push(q, q + seg + 1, q + 1, q + 1, q + seg + 1, q + seg + 2); }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(f, 3)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere(); g.topp = [lut, H2, lut * .6 * Math.sin(3)]; return g;
};
N.barkmat = function () { var b = N.bark(); return new T.MeshStandardMaterial({ map: b.f, normalMap: b.n, normalScale: new T.Vector2(1.4, 1.4), roughness: .92, metalness: 0, vertexColors: true, color: 0xcfc4b0 }); };
// ═════════ Mark: höjdfält med två ytor. bland(x,z) 0 = förna, 1 = lera ═════════
N.golv = function (x0, z0, x1, z1, steg, hojd, bland, o) {
  o = o || {}; var nx = Math.ceil((x1 - x0) / steg), nz = Math.ceil((z1 - z0) / steg), p = [], b = [], ix = [], i, j;
  for (j = 0; j <= nz; j++) for (i = 0; i <= nx; i++) { var x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; p.push(x, hojd(x, z), z); b.push(bland(x, z)); }
  for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var q = j * (nx + 1) + i; ix.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('bland', new T.Float32BufferAttribute(b, 1)); g.setIndex(ix); g.computeVertexNormals();
  var A = N.forna(), B = N.lera(), m = new T.MeshStandardMaterial({ color: o.farg || 0xffffff, roughness: .95, metalness: 0 });
  m.onBeforeCompile = function (s) {
    s.uniforms.tA = { value: A.f }; s.uniforms.tB = { value: B.f }; s.uniforms.nA = { value: A.n }; s.uniforms.nB = { value: B.n }; s.uniforms.uVat = { value: o.vat || 0 };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float bland; varying float vB; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bland; vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tA,tB,nA,nB; uniform float uVat; varying float vB; varying vec3 vP; float gBl; vec3 gN; vec3 srgb(vec3 c){ return c*(c*(c*.305306+.682171)+.012523); }')
      .replace('#include <map_fragment>', 'vec2 p1=vP.xz*.3; vec2 p2=vP.zx*.22+.37; vec3 a1=srgb(texture2D(tA,p1).rgb), a2=srgb(texture2D(tA,vP.xz*.071).rgb); vec3 b1=srgb(texture2D(tB,p2).rgb); float nk=texture2D(tB,vP.xz*.11).r; gBl=smoothstep(.35,.65,vB+(nk-.35)*.8); vec3 gf=mix(a1*(.55+a2.g*3.2),b1,gBl); diffuseColor.rgb*=gf*1.25; gN=mix(texture2D(nA,p1).xyz,texture2D(nB,p2).xyz,gBl)*2.0-1.0;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(gN.x*1.15,0.0,-gN.y*1.15,0.0)).xyz);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.95,.95-uVat*.5*smoothstep(.45,.2,b1.r*3.0),gBl);');
  };
  var me = new T.Mesh(g, m); me.receiveShadow = true; return me;
};

// ═════════ Himmel ═════════
N.himmel = function (o) {
  var m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C(o.zenit) }, b: { value: C(o.horisont) }, c: { value: C(o.glod || o.horisont) }, sol: { value: new T.Vector3().fromArray(o.sol).normalize() }, sf: { value: C(o.solfarg || '#fff') }, st: { value: o.stjarnor || 0 }, mo: { value: o.moln === undefined ? .6 : o.moln }, uTid: tid, sr: { value: o.solrad || .0006 }, ss: { value: o.solstyrka || 9 } },
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.0); gl_Position=p.xyww; }',
    fragmentShader: 'varying vec3 d; uniform vec3 a,b,c,sol,sf; uniform float st,mo,uTid,sr,ss; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*n(p);p*=2.03;k*=.5;}return s;} void main(){ vec3 v=normalize(d); float y=max(v.y,0.); float s=max(dot(v,sol),0.); vec3 k=mix(b,a,pow(smoothstep(0.,.75,y),.6)); k=mix(k,c,pow(s,5.)*(1.-smoothstep(0.,.55,y))); float q=fb(v.xz/(v.y+.16)*1.6+uTid*.004); float m=smoothstep(.45,.8,q)*mo*smoothstep(.0,.14,v.y); k=mix(k,mix(b*.55,c*1.25,pow(s,3.)*.8+.12),m); k+=sf*(smoothstep(1.-sr,1.-sr*.4,s)*ss+pow(s,220.)*.9+pow(s,22.)*.16)*(1.-m*.75); vec2 g=floor(v.xz/(v.y+.35)*150.); k+=st*step(.9965,h(g))*h(g+3.)*(1.-m)*smoothstep(.02,.3,v.y); gl_FragColor=vec4(k,1.); \n#include <tonemapping_fragment>\n#include <encodings_fragment>\n }' });
  var me = new T.Mesh(new T.SphereGeometry(50, 32, 20), m); me.frustumCulled = false; me.renderOrder = -10; return me;
};

// Omgivningskarta: ger metall något att spegla och mjukt ljus från rätt håll
N.omgivning = function (topp, mitt, botten, glod, styrka) {
  var pg = new T.PMREMGenerator(AV.R.r), s = new T.Scene(), k = styrka || 1, m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: C(topp).multiplyScalar(k) }, b: { value: C(mitt).multiplyScalar(k) }, c: { value: C(botten).multiplyScalar(k) } }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; uniform vec3 a,b,c; void main(){ float y=normalize(d).y; gl_FragColor=vec4(y>0.?mix(b,a,smoothstep(0.,.7,y)):mix(b,c,smoothstep(0.,.35,-y)),1.); \n#include <encodings_fragment>\n }' });
  s.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), m)); if (glod) [[4, 1.5, 5], [-5, 1, -3], [2, 5, -4]].forEach(function (p, i) { var e = new T.Mesh(new T.BoxGeometry(1.6, 1.1, 1.6), new T.MeshBasicMaterial({ color: C(glod).multiplyScalar(k * (i === 2 ? 4 : 8)), toneMapped: false })); e.position.set(p[0], p[1], p[2]); s.add(e); });
  var r = AV.R.r, tm = r.toneMapping, oe = r.outputEncoding; r.toneMapping = T.NoToneMapping; r.outputEncoding = T.LinearEncoding; var rt = pg.fromScene(s, 0.02); r.toneMapping = tm; r.outputEncoding = oe; pg.dispose(); AV.stadaScen(s); return rt;
};
// ═════════ Eld ═════════
N.eld = function (st, o) {
  o = o || {}; var m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uTid: tid, f: { value: Math.random() * 50 }, k: { value: o.styrka || 1.7 } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.); float sx=length(modelMatrix[0].xyz), sy=length(modelMatrix[1].xyz); vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; p.xyz+=vec3(1.,0.,0.)*position.x*sx+up*position.y*sy; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec2 u; uniform float uTid,f,k; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);} void main(){ vec2 p=u; float t=uTid*1.9+f; float w=n(vec2(p.x*3.5+f,p.y*2.6-t*1.4))*.6+n(vec2(p.x*8.+f,p.y*6.-t*2.7))*.4; p.x+=(w-.5)*.5*p.y; float b=1.-smoothstep(.0,.42*(1.-p.y*.85),abs(p.x-.5)); float a=b*smoothstep(1.,.15,p.y+(w-.35)*.75)*smoothstep(0.,.06,p.y); vec3 c=mix(vec3(1.,.16,.015),vec3(1.,.62,.16),smoothstep(.2,.75,a)); c=mix(c,vec3(1.,.93,.62),smoothstep(.72,1.,a)); gl_FragColor=vec4(c*a*k,a); }' });
  var me = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, .5, 0), m); me.scale.set(st, st * (o.hog || 1.5), st); me.renderOrder = 5; return me;
};
// Ljuspoolen: få riktiga lampor som följer de närmaste eldarna
N.lampor = function (scen, antal, farg, styrka, rackvidd) {
  var l = [], kall = []; for (var i = 0; i < antal; i++) { var p = new T.PointLight(farg, 0, rackvidd, 2); p._f = i * 7.3; scen.add(p); l.push(p); }
  return { kallor: kall, blixt: null, steg: function (dt, x, z) {
    var n = kall.map(function (k) { return [Math.hypot(k.x - x, k.z - z) - (k.bonus || 0), k]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, antal).map(function (a) { return a[1]; });
    l.forEach(function (p) { if (p._k && n.indexOf(p._k) < 0) { p.intensity -= dt * styrka * 4; if (p.intensity <= 0) { p.intensity = 0; p._k = null; } } });
    n.forEach(function (k) { if (l.some(function (p) { return p._k === k; })) return; var fri = l.filter(function (p) { return !p._k; })[0]; if (fri) { fri._k = k; fri.position.set(k.x, k.y, k.z); } });
    l.forEach(function (p) { if (!p._k || n.indexOf(p._k) < 0) return; var t = AV.tid * 9 + p._f, fl = .84 + .1 * Math.sin(t) + .08 * Math.sin(t * 2.37 + 1) + .05 * Math.sin(t * 5.1); p.intensity += ((p._k.av ? 0 : styrka * (p._k.k || 1) * fl) - p.intensity) * Math.min(1, dt * 9); });
  } };
};

// ═════════ Partiklar ═════════
// typ: rok, blod, gnista, stank, damm, skum, ben
N.partiklar = function (scen, max) {
  max = max || 700; function ny2(add) {
    var g = new T.BufferGeometry(), P = new Float32Array(max * 3), K = new Float32Array(max * 4), S = new Float32Array(max); g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('farg', new T.BufferAttribute(K, 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('st', new T.BufferAttribute(S, 1).setUsage(T.DynamicDrawUsage));
    var m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, uniforms: { h: { value: 600 } }, vertexShader: 'attribute vec4 farg; attribute float st; varying vec4 c; uniform float h; void main(){ c=farg; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(farg.a<0.?46.:260.,st*h/max(.15,-p.z)); }', fragmentShader: 'varying vec4 c; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; if(c.a<0.) d*=1.12+.3*sin(atan(q.y,q.x)*3.+c.r*90.)*sin(atan(q.y,q.x)*2.+c.g*70.); if(d>1.) discard; ' + (add ? 'float a=pow(1.-d,1.7);' : 'float a=c.a<0.?1.:smoothstep(1.,.25,d);') + ' gl_FragColor=vec4(c.rgb,a*abs(c.a)); }' });
    var o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; scen.add(o); return { g: g, m: m, P: P, K: K, S: S, l: [], o: o };
  }
  var A = ny2(false), B = ny2(true), r = Math.random;
  var sys = { ljus: 1, ny: function (x, y, z, vx, vy, vz, liv, st, f, a, o) { var L = o && o.add ? B : A; if (L.l.length >= max) L.l.shift(); L.l.push({ x: x, y: y, z: z, vx: vx, vy: vy, vz: vz, t: 0, liv: liv, st: st, f: f, a: a, vax: (o && o.vax) || 0, g: o && o.g !== undefined ? o.g : 0, br: (o && o.br) || 0, golv: o && o.golv, hard: o && o.hard }); },
    moln: function (typ, x, y, z, n, dx, dy, dz, golv) {
      for (var i = 0; i < n; i++) { var a = r() - .5, b = r() - .5, c = r() - .5;
        if (typ === 'rok') sys.ny(x + a * .1, y + b * .1, z + c * .1, (dx || 0) * (1 + r() * 2.2) + a * .7, (dy || 0) + .25 + b * .5, (dz || 0) * (1 + r() * 2.2) + c * .7, 1.1 + r() * 1.3, .16 + r() * .1, [.42, .42, .4], .34, { vax: .75, br: 1.8 });
        else if (typ === 'svart') sys.ny(x + a, y + b, z + c, a * 3, 1.5 + r() * 2.5, c * 3, 2 + r() * 2.4, .9 + r(), [.05, .045, .04], .7, { vax: 1.6, br: .8 });
        else if (typ === 'eldklot') sys.ny(x + a * 1.6, y + b * 1.2, z + c * 1.6, a * 9, 1.5 + r() * 4, c * 9, .35 + r() * .45, .9 + r() * 1.3, r() < .5 ? [1.6, .62, .12] : [1.8, 1.15, .4], .85, { add: 1, vax: 3.4, br: 3 });
        else if (typ === 'blod') { var l = .5 + r(); sys.ny(x, y, z, (dx || 0) * l * 2 + a * 2.2, 1 + b * 2.4, (dz || 0) * l * 2 + c * 2.2, .7 + r() * .5, .035 + r() * .05, [.2, .006, .004], -.95, { g: 9, golv: golv }); }
        else if (typ === 'gnista') sys.ny(x, y, z, a * 5 + (dx || 0), r() * 4, c * 5 + (dz || 0), .3 + r() * .5, .035 + r() * .035, [1, .62, .2], 1, { add: 1, g: 7 });
        else if (typ === 'glod') sys.ny(x + a * .5, y, z + c * .5, a * .5, .7 + r() * 1.1, c * .5, 1.4 + r() * 1.6, .03 + r() * .03, [1, .42, .1], .9, { add: 1, g: -.15 });
        else if (typ === 'stank') sys.ny(x + a * .5, y, z + c * .5, a * 2.6 + (dx || 0), 1.5 + r() * 3, c * 2.6 + (dz || 0), .5 + r() * .5, .05 + r() * .09, [.72, .78, .74], .7, { g: 9.5 });
        else if (typ === 'skum') sys.ny(x + a * 1.4, y + .14, z + c * 1.4, a * .8, .1, c * .8, .5 + r() * .5, .12 + r() * .12, [.7, .76, .72], .22, { vax: .25 });
        else if (typ === 'damm') sys.ny(x + a * .2, y, z + c * .2, a * 1.6, .3 + r() * .9, c * 1.6, .7 + r() * .8, .12 + r() * .14, [.34, .29, .22], .42, { vax: .5, br: 2 });
        else if (typ === 'ben') sys.ny(x + a * .3, y + b * .5, z + c * .3, (dx || 0) + a * 3.4, 1.6 + r() * 2.6, (dz || 0) + c * 3.4, 1.4 + r(), .05 + r() * .06, [.55, .48, .35], -1, { g: 9, golv: golv });
        else if (typ === 'jord') sys.ny(x + a, y, z + c, a * 7, 3 + r() * 6, c * 7, 1 + r(), .08 + r() * .14, [.09, .06, .035], -.95, { g: 10, golv: golv });
        else if (typ === 'bubbla') sys.ny(x + a * .2, y + b * .2, z + c * .2, a * .3, .8 + r() * .6, c * .3, .8 + r() * .8, .03 + r() * .05, [.6, .75, .7], .5, {});
      }
    },
    steg: function (dt) { [A, B].forEach(function (L) { var n = 0; L.l = L.l.filter(function (p) { p.t += dt; return p.t < p.liv; }); L.l.forEach(function (p) { p.vy -= p.g * dt; if (p.br) { var k = Math.exp(-p.br * dt); p.vx *= k; p.vy *= k; p.vz *= k; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.golv !== undefined && p.y < p.golv) { p.y = p.golv + .01; p.vx = p.vz = 0; p.vy = 0; p.g = 0; } var u = p.t / p.liv, al = p.a < 0 ? -(-p.a) * 1 : p.a * (u < .1 ? u * 10 : 1 - (u - .1) / .9); if (p.a < 0 && u > .8) al = p.a * (1 - u) * 5; L.P[n * 3] = p.x; L.P[n * 3 + 1] = p.y; L.P[n * 3 + 2] = p.z; var lj = L === A ? sys.ljus : 1; L.K[n * 4] = p.f[0] * lj; L.K[n * 4 + 1] = p.f[1] * lj; L.K[n * 4 + 2] = p.f[2] * lj; L.K[n * 4 + 3] = al; L.S[n] = p.st + p.vax * p.t; n++; }); L.g.setDrawRange(0, n); L.g.attributes.position.needsUpdate = L.g.attributes.farg.needsUpdate = L.g.attributes.st.needsUpdate = true; }); },
    skala: function (h, fov) { var v = h / (2 * Math.tan(fov * PI / 360)); A.m.uniforms.h.value = B.m.uniforms.h.value = v; }, mork: function (k) { A.m.opacity = k; } };
  return sys;
};
// Regn runt kameran
N.regn = function (scen, n, farg) {
  var p = new Float32Array(n * 6), g = new T.BufferGeometry(), d = [], i; for (i = 0; i < n; i++) d.push([(Math.random() - .5) * 26, Math.random() * 13, (Math.random() - .5) * 26, 11 + Math.random() * 5]);
  g.setAttribute('position', new T.BufferAttribute(p, 3).setUsage(T.DynamicDrawUsage)); var m = new T.LineBasicMaterial({ color: farg || 0x9fb4c0, transparent: true, opacity: .2, depthWrite: false }), l = new T.LineSegments(g, m); l.frustumCulled = false; scen.add(l);
  return { o: l, m: m, steg: function (dt, x, y, z) { for (i = 0; i < n; i++) { var q = d[i]; q[1] -= q[3] * dt; if (q[1] < -3) { q[1] += 13; } var X = x + ((q[0] - x) % 26 + 39) % 26 - 13, Z = z + ((q[2] - z) % 26 + 39) % 26 - 13, Y = y + q[1] - 1; p[i * 6] = X; p[i * 6 + 1] = Y; p[i * 6 + 2] = Z; p[i * 6 + 3] = X + .03; p[i * 6 + 4] = Y + .42; p[i * 6 + 5] = Z; } g.attributes.position.needsUpdate = true; } };
};
})();
