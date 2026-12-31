/* Resan till Chile – myntvalven under La Moneda (av_kallare.js). Bara på grenen utfylld-tutorial.

   Skaparens idé: elitstyrkan ska göra uppdrag på ställen som inte liknar hembyn, och måste kunna gå in någonstans
   i mörker och hitta ut igen. Presidenten ber om en flaska ur vinkistan längst in. På vägen in brinner facklorna.
   När flaskan är tagen går ett drag genom valven och de slocknar, och då är det lyktan och det man lade märke
   till på vägen in som gäller: myntpressen, brunnen och helgonet utan huvud står vid var sitt vägskäl.
   Spelaren har sex kritstreck. Ingen fiende finns här, och det går inte att misslyckas: den som irrar länge får
   Villalbas röst att gå mot.

   Samma förstapersonsmotor som i templet (AV.Skytte), utan vapen. Kartan är rutor på 3 × 3 meter:
   # vägg, S trappan, M myntpressen, B brunnen, H helgonet, T tunnorna, V vinvalvet. */
(function () {
'use strict';
var AV = window.AV, T = window.THREE, F = AV.Fig, N = AV.Natur, H = window.EliteMelee._fig, C = N.C, G = H.G, PI = Math.PI, kl = AV.klamp, $ = AV.$;
var KARTA = [
  '#################',
  '#######M#########',
  '#S.............##',
  '#######.######.##',
  '#######.####.#.##',
  '#######.####.####',
  '##...........H###',
  '##.####B####.####',
  '##.#########.####',
  '##.#########.####',
  '##T######.......#',
  '#########.#######',
  '########VVV######',
  '########VVV######',
  '#################'
];
var R = 3, NX = 17, NZ = KARTA.length, M = AV.MOMENT.kallare = { id: 'kallare', pekarlas: true }, W, scen, kam, L, TX, ljusU, facklor, lykta, flaska, fas, ft, st, avst, vagen, sett, ute, kritor, hjalpT, hjalp;
AV.NAMN.kallare = 'Källaren';
var STD = { start: [], mal: { in: 'Hitta vinkistan längst in.', ut: 'Hitta tillbaka till trappan.', hjalp: 'Gå mot rösten.' }, marke: { press: 'Myntpressen', brunn: 'Brunnen', helgon: 'Helgonet utan huvud', tunnor: 'Tunnorna' }, flaskan: 'En flaska', draget: 'Facklorna slocknar.', krita: ['Ett kritstreck.', 'Kritan är slut.'], ropHjalp: ['villalba', 'Här uppe!'], slut: [] };
function tecken(i, j) { return j < 0 || j >= NZ || i < 0 || i >= NX ? '#' : KARTA[j][i]; }
function solid(i, j) { return tecken(i, j) === '#'; }
function mitt(i, j) { return [i * R + R / 2, j * R + R / 2]; }
function hojd(i, j) { return tecken(i, j) === 'V' ? 4.3 : i <= 2 && j === 2 ? 4 : 3.1; }
function fri(p, r) { for (var n = 0; n < 2; n++) { var ci = Math.floor(p.x / R), cj = Math.floor(p.z / R); for (var j = cj - 1; j <= cj + 1; j++) for (var i = ci - 1; i <= ci + 1; i++) { if (!solid(i, j)) continue; var x0 = i * R, z0 = j * R, qx = kl(p.x, x0, x0 + R), qz = kl(p.z, z0, z0 + R), dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz); if (d >= r) continue; if (d > 1e-4) { p.x = qx + dx / d * r; p.z = qz + dz / d * r; } else { var a = [p.x - x0, x0 + R - p.x, p.z - z0, z0 + R - p.z], b = a.indexOf(Math.min.apply(0, a)); if (b === 0) p.x = x0 - r; if (b === 1) p.x = x0 + R + r; if (b === 2) p.z = z0 - r; if (b === 3) p.z = z0 + R + r; } } } return p; }
function stopp(x, z, dx, dz, max) { var i = Math.floor(x / R), j = Math.floor(z / R), sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, tx = dx ? ((dx > 0 ? (i + 1) * R : i * R) - x) / dx : 1e9, tz = dz ? ((dz > 0 ? (j + 1) * R : j * R) - z) / dz : 1e9, ddx = Math.abs(R / (dx || 1e-9)), ddz = Math.abs(R / (dz || 1e-9)), t = 0; for (var n = 0; n < 60; n++) { if (tx < tz) { t = tx; tx += ddx; i += sx; } else { t = tz; tz += ddz; j += sz; } if (t > max) return max; if (solid(i, j)) return t; } return max; }
function golv() { return 0; }
var RIKT = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// Facklor: [ruta, ruta, riktning in i rummet, styrka]. De står glest: det ska vara skumt också på vägen in.
var FACK = [[1, 2, 1, 1.1], [5, 2, 3, .9], [7, 2, 1, 1], [11, 2, 1, .7], [7, 4, 0, .8], [7, 6, 3, 1], [4, 6, 3, .7], [2, 8, 0, .7], [10, 6, 1, .8], [12, 6, 2, 1], [12, 8, 0, .8], [12, 10, 3, 1], [10, 10, 1, .8], [9, 12, 0, 1.1], [14, 10, 3, .6]];
// Avståndet till trappan, ruta för ruta
function falt() { var d = new Int16Array(NX * NZ).fill(-1), ko = [[1, 2]], a = 0; d[2 * NX + 1] = 0; while (a < ko.length) { var c = ko[a++]; RIKT.forEach(function (r) { var i = c[0] + r[0], j = c[1] + r[1]; if (solid(i, j) || /[MBH]/.test(tecken(i, j)) || d[j * NX + i] >= 0) return; d[j * NX + i] = d[c[1] * NX + c[0]] + 1; ko.push([i, j]); }); } return d; }
// Vägen från trappan till vinvalvet: alla rutor som ligger på den. Med den går det att se när spelaren går åt fel håll.
function ratta(d) { var s = {}, c = [9, 12]; while (d[c[1] * NX + c[0]] > 0) { s[c[0] + ',' + c[1]] = 1; for (var k = 0; k < 4; k++) { var i = c[0] + RIKT[k][0], j = c[1] + RIKT[k][1]; if (!solid(i, j) && d[j * NX + i] === d[c[1] * NX + c[0]] - 1) { c = [i, j]; break; } } } s['1,2'] = 1; KARTA.forEach(function (r, j) { for (var i = 0; i < NX; i++) if (r[i] === 'V') s[i + ',' + j] = 1; }); return s; }

function bakljus(P, NO) {   // fast ljus från facklorna, räknat en gång per hörn
  var n = P.length / 3, ut = new Float32Array(n * 3), i, k, l = facklor.map(function (f) { return [f.x, f.y, f.z, 1.0 * f.k, .5 * f.k, .2 * f.k, 13]; });
  for (i = 0; i < n; i++) { var x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = NO[i * 3], ny = NO[i * 3 + 1], nz = NO[i * 3 + 2], r = .006, g = .007, b = .009; for (k = 0; k < l.length; k++) { var L2 = l[k], dx = L2[0] - x, dy = L2[1] - y, dz = L2[2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > L2[6] * L2[6]) continue; var d = Math.sqrt(d2) || .01, nl = (dx * nx + dy * ny + dz * nz) / d; if (nl < -.15) continue; nl = Math.max(.06, nl * .85 + .15); var h = Math.hypot(dx, dz), px = x + nx * .12, pz = z + nz * .12; if (h > .3 && stopp(px, pz, dx / h, dz / h, h) < h - .2) continue; var s = nl * 4.2 / (1.4 + d2) * Math.pow(1 - d / L2[6], .6); r += L2[3] * s; g += L2[4] * s; b += L2[5] * s; }
    ut[i * 3] = r; ut[i * 3 + 1] = g; ut[i * 3 + 2] = b; }
  return ut;
}
function ljusmat(t, farg, st2) { var m = new T.MeshStandardMaterial({ map: t.f, normalMap: t.n, normalScale: new T.Vector2(st2 || 1.3, st2 || 1.3), roughness: .86, color: farg || 0xffffff, envMapIntensity: .15 }); m.onBeforeCompile = function (s) { s.uniforms.uFl = ljusU; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ljus; varying vec3 vLj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLj=ljus;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLj; uniform float uFl;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n float nk=.55+.45*max(0.,dot(normal,geometryNormal)*1.6-.6); reflectedLight.indirectDiffuse+=vLj*uFl*diffuseColor.rgb*nk;'); }; return m; }
function Bygge() { this.p = []; this.n = []; this.u = []; this.i = []; }
Bygge.prototype.yta = function (o, a, b, nx, ny, nn) { var s = this.p.length / 3, i, j; for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) { var x = o[0] + a[0] * i / nx + b[0] * j / ny, y = o[1] + a[1] * i / nx + b[1] * j / ny, z = o[2] + a[2] * i / nx + b[2] * j / ny; this.p.push(x, y, z); this.n.push(nn[0], nn[1], nn[2]); var q = Math.abs(nn[1]) > .5 ? [x * .3, z * .3] : [(Math.abs(nn[0]) > .5 ? z : x) * .3, y * .3]; this.u.push(q[0], q[1]); } for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var q2 = s + j * (nx + 1) + i; this.i.push(q2, q2 + 1, q2 + nx + 1, q2 + 1, q2 + nx + 2, q2 + nx + 1); } };
Bygge.prototype.mesh = function (mat) { var g = new T.BufferGeometry(), P = new Float32Array(this.p), NO = new Float32Array(this.n); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(NO, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('ljus', new T.BufferAttribute(bakljus(P, NO), 3)); g.setIndex(this.i); var m = new T.Mesh(g, mat); m.receiveShadow = true; scen.add(m); return m; };

M.bygg = function () {
  var r = AV.slump(41), i, j, k; L = AV.Ljud; TX = Object.assign({}, STD, AV.lage().kallare || {}); AV.nu.dod = false; ljusU = { value: 1 };
  st = AV.stat().kallare = { fel: 0, hjalp: false, tid: 0, krita: 0 };
  scen = new T.Scene(); scen.fog = new T.FogExp2(0xffffff, .075); scen.fog.color.copy(C('#070504')); scen.background = C('#030202');
  kam = this.kam = new T.PerspectiveCamera(70, AV.R.w / AV.R.h, .05, 90); scen.add(new T.HemisphereLight(C('#4a4438'), C('#1a120a'), .1));
  M.omg = N.omgivning('#120e0a', '#1a130c', '#060403', '#ff9040', .5);
  var s0 = mitt(1, 2);
  W = M.W = AV.Skytte({ miljo: M.omg.texture, scen: scen, kam: kam, start: [s0[0] + .4, s0[1], 0], fri: fri, golv: golv, solid: function (x, z) { return solid(Math.floor(x / R), Math.floor(z / R)); }, stopp: stopp, rutnat: [0, 0, NX * R, NZ * R, 1], stegljud: 'sten', partljus: .4, horsel: 0, dodText: '', har: ['gevar'] });
  W.sp.vapen = 'gevar';
  // lyktan i handen: det enda ljus som följer med
  lykta = new T.PointLight(C('#ffb468'), .8, 12, 2); scen.add(lykta);
  // ── facklorna ──
  facklor = FACK.map(function (f) { var m = mitt(f[0], f[1]), d = RIKT[f[2]], x = m[0] - d[0] * (R / 2 - .28), z = m[1] - d[1] * (R / 2 - .28); return { x: x, y: 2.0, z: z, k: f[3], d: d, pa: 1 }; });
  var fg = F.delar([{ g: G(H.cyl(.03, .02, .55, 8)).tr(0, -.25, 0).g, c: C('#3a2413'), ra: .8 }, { g: G(H.cyl(.075, .045, .16, 10)).tr(0, .04, 0).g, c: C('#33302c'), ra: .5, me: 1 }, { g: G(H.box(.05, .05, .24)).tr(0, -.12, -.13).g, c: C('#33302c'), ra: .5, me: 1 }]), fm = F.material({ skinning: false });
  var halo = (function () { var c = N.duk(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,170,90,.34)'); q.addColorStop(.2, 'rgba(255,160,85,.13)'); q.addColorStop(.5, 'rgba(255,150,80,.03)'); q.addColorStop(1, 'rgba(255,140,70,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return N.tillTex(c); })();
  facklor.forEach(function (f) { var m = new T.Mesh(fg, fm); m.position.set(f.x, f.y - .15, f.z); m.rotation.y = Math.atan2(f.d[0], f.d[1]); scen.add(m); f.e = N.eld(.3, { hog: 1.8, styrka: 2 }); f.e.position.set(f.x, f.y - .08, f.z); scen.add(f.e); f.s = new T.Sprite(new T.SpriteMaterial({ map: halo, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); f.s.position.set(f.x, f.y + .15, f.z); f.s.scale.setScalar(2.2); scen.add(f.s); });
  // ── väggar, golv och valv ──
  var va = new Bygge(), go = new Bygge(), ta = new Bygge();
  for (j = 0; j < NZ; j++) for (i = 0; i < NX; i++) {
    if (solid(i, j)) continue; var x0 = i * R, z0 = j * R, h = hojd(i, j); go.yta([x0, 0, z0 + R], [R, 0, 0], [0, 0, -R], 3, 3, [0, 1, 0]); ta.yta([x0, h, z0], [R, 0, 0], [0, 0, R], 2, 2, [0, -1, 0]);
    RIKT.forEach(function (d) { var g = solid(i + d[0], j + d[1]), h2 = g ? 0 : hojd(i + d[0], j + d[1]); if (!g && h2 >= h) return; var o = d[0] === 1 ? [x0 + R, h2, z0] : d[0] === -1 ? [x0, h2, z0 + R] : d[1] === 1 ? [x0 + R, h2, z0 + R] : [x0, h2, z0], a = d[0] ? [0, 0, d[0] * R] : [-d[1] * R, 0, 0]; va.yta(o, a, [0, h - h2, 0], 3, Math.max(2, Math.round((h - h2) * 1.4)), [-d[0], 0, -d[1]]); });
  }
  va.mesh(ljusmat(N.sten(), 0x8a8880)); go.mesh(ljusmat(N.sten(true), 0x6e6a62, 1.1)); ta.mesh(ljusmat(N.sten(), 0x5c5a56));
  // ── det som står i valven ──
  var jm = new T.MeshStandardMaterial({ color: 0x35322e, roughness: .55, metalness: .85 }), tm = new T.MeshStandardMaterial({ map: N.tra().f, normalMap: N.tra().n, roughness: .8, color: 0x8a6a44 }), sm = new T.MeshStandardMaterial({ map: N.sten().f, normalMap: N.sten().n, roughness: .9, color: 0xc8c0ae }), rm = new T.MeshStandardMaterial({ color: 0x8a1c14, roughness: .7 }), gm = new T.MeshStandardMaterial({ color: 0x1c3a26, roughness: .25, metalness: .1 });
  function del(geo, mat, x, y, z, ry) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; m.castShadow = true; scen.add(m); return m; }
  function tunna(x, z, s, kors) { var g = H.lathe([[0, 0], [.3, 0], [.38, .25], [.4, .5], [.38, .75], [.3, 1], [0, 1]], 14); del(g, tm, x, 0, z).scale.setScalar(s); [.18, .5, .82].forEach(function (y) { del(new T.TorusGeometry(.39 * s * (y === .5 ? 1.03 : .96), .014, 5, 18).rotateX(PI / 2), jm, x, y * s, z); }); W.hinder.push({ x: x, z: z, r: .42 * s, h: 1 }); if (kors) { var kx = x + kors[0] * .41 * s, kz = z + kors[1] * .41 * s, ry = Math.atan2(kors[0], kors[1]); del(H.box(.34 * s, .08 * s, .02), rm, kx, .55 * s, kz, ry); del(H.box(.08 * s, .34 * s, .02), rm, kx, .55 * s, kz, ry); } }
  // myntpressen: en skruvpress med svängarm och två järnkulor
  var pm = mitt(7, 1); del(H.box(1.5, .5, 1.1), sm, pm[0], .25, pm[1] - .2); del(H.box(.16, 1.9, .16), jm, pm[0] - .5, 1.45, pm[1] - .2); del(H.box(.16, 1.9, .16), jm, pm[0] + .5, 1.45, pm[1] - .2); del(H.box(1.3, .2, .3), jm, pm[0], 2.3, pm[1] - .2); del(H.cyl(.07, .07, 1.5, 10), jm, pm[0], 1.55, pm[1] - .2); del(H.box(.34, .3, .34), jm, pm[0], .65, pm[1] - .2);
  del(H.cyl(.035, .035, 2.3, 8).rotateZ(PI / 2), jm, pm[0], 2.5, pm[1] - .2, .5); [-1.15, 1.15].forEach(function (o) { del(H.sph(.17, 12, 10), jm, pm[0] + Math.cos(.5) * o, 2.5, pm[1] - .2 - Math.sin(.5) * o); }); W.hinder.push({ x: pm[0], z: pm[1] - .2, bx: .8, bz: .6, a: 0, h: 2.6 });
  var silver = new T.MeshStandardMaterial({ color: 0xb9b4a8, roughness: .35, metalness: .9 }); for (k = 0; k < 14; k++) del(H.cyl(.045, .045, .012, 10), silver, pm[0] - .5 + r() * 1.0, .51 + (k % 3) * .012, pm[1] - .55 + r() * .5, r() * 3);
  // brunnen: en stenring med halvt lock och en hink
  var bm = mitt(7, 7); del(H.lathe([[.62, 0], [.86, 0], [.86, .72], [.62, .72], [.62, 0]], 20), sm, bm[0], 0, bm[1] + .2); del(new T.CircleGeometry(.62, 20).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x020304 }), bm[0], .3, bm[1] + .2); del(H.box(.95, .06, 1.6), tm, bm[0] - .42, .76, bm[1] + .2); del(H.cyl(.17, .13, .3, 10), tm, bm[0] + 1.0, .15, bm[1] - .5); W.hinder.push({ x: bm[0], z: bm[1] + .2, r: .92, h: .8 });
  // helgonet utan huvud: det står i sin nisch, och huvudet ligger på golvet
  var hm = mitt(13, 6); del(H.box(.8, .55, .8), sm, hm[0] + .3, .275, hm[1]); del(H.lathe([[0, 0], [.34, 0], [.3, .5], [.24, 1.0], [.27, 1.25], [.2, 1.38], [.1, 1.42], [0, 1.42]], 14), sm, hm[0] + .3, .55, hm[1]); del(H.cyl(.06, .05, .5, 8).rotateZ(1.1), sm, hm[0] + .08, 1.5, hm[1] + .16); del(H.cyl(.06, .05, .5, 8).rotateZ(1.1), sm, hm[0] + .08, 1.5, hm[1] - .16); del(H.sph(.15, 12, 10), sm, hm[0] - .85, .15, hm[1] + .7); W.hinder.push({ x: hm[0] + .3, z: hm[1], r: .55, h: 2 });
  // tunnorna med röda kors, längst in i den blinda gången
  var tn = mitt(2, 10); tunna(tn[0] - .5, tn[1] + .6, 1.1, [0, -1]); tunna(tn[0] + .5, tn[1] + .7, 1.1, [0, -1]); tunna(tn[0], tn[1] - .15, 1.0, [0, -1]);
  // bråte i de andra blinda gångarna
  [[14, 4], [12, 4], [15, 10]].forEach(function (p, n) { var m = mitt(p[0], p[1]); for (k = 0; k < 5; k++) del(H.box(.3 + r() * .5, .2 + r() * .3, .3 + r() * .4), n === 2 ? tm : sm, m[0] + (r() - .5) * 1.8, .12 + r() * .1, m[1] + (r() - .5) * 1.6, r() * 3); });
  // vinvalvet: fat längs väggen, hyllor med flaskor och kistan
  var v0 = mitt(8, 12), v1 = mitt(10, 13); tunna(v0[0] - .7, v0[1] - .6, 1.5); tunna(v0[0] - .7, v0[1] + 1.1, 1.5); tunna(v0[0] - .7, v0[1] + 2.9, 1.5);
  for (k = 0; k < 3; k++) del(H.box(.4, .05, 5.2), tm, v1[0] + 1.2, .5 + k * .6, (v0[1] + v1[1]) / 2);
  var fg2 = F.delar([{ g: G(H.cyl(.045, .045, .22, 8)).tr(0, .11, 0).g, c: C('#1c3a26'), ra: .25 }, { g: G(H.cyl(.016, .03, .1, 6)).tr(0, .27, 0).g, c: C('#1c3a26'), ra: .25 }]), fl = [];
  for (k = 0; k < 66; k++) fl.push({ x: v1[0] + 1.14 + (r() - .5) * .12, z: v0[1] - 1.2 + (k % 22) * .23, y: .525 + Math.floor(k / 22) * .6, r: r() * 6, s: 1 });
  N.utlagg(scen, fg2, F.material({ skinning: false }), fl, { cell: 12, bort: 22 });
  var km = mitt(9, 13); del(H.box(1.1, .55, .6), tm, km[0], .275, km[1] + .9); del(H.box(1.16, .08, .66), jm, km[0], .59, km[1] + .9); W.hinder.push({ x: km[0], z: km[1] + .9, bx: .6, bz: .36, a: 0, h: .7 });
  flaska = new T.Group(); flaska.add(new T.Mesh(H.cyl(.05, .05, .24, 10), gm)); var hals = new T.Mesh(H.cyl(.018, .034, .12, 8), gm); hals.position.y = .18; flaska.add(hals); flaska.position.set(km[0], .75, km[1] + .9); scen.add(flaska); M.flaskPos = [km[0], km[1] + .9];
  // trappan upp, och dagern som faller ner genom dörren
  for (k = 0; k < 6; k++) del(H.box(1.0, .25, 2.2), sm, s0[0] - .55 - k * .2, .125 + k * .25, s0[1]);
  var dg = new T.Sprite(new T.SpriteMaterial({ map: halo, color: C('#9fc4e8'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); dg.position.set(s0[0] - 1.2, 2.5, s0[1]); dg.scale.setScalar(4.5); scen.add(dg); var dl = new T.PointLight(C('#9fc4e8'), .5, 8, 2); dl.position.set(s0[0] - .6, 2.6, s0[1]); scen.add(dl);
  // ── gången ──
  avst = falt(); vagen = ratta(avst); sett = {}; ute = false; kritor = 6; hjalp = false; hjalpT = 0; fas = 'in'; ft = 0; M.forsta = false;
  AV.Ljud.miljo('tempel'); W.start(); W.byggRutnat();
  AV.matare([]); AV.sikte(false); $('av-vapen').style.display = 'none'; AV.knappar([{ k: 'skjut', t: 'Krita', x: 0, y: 4, d: 98, blick: true }]);
  var borja = function () { AV.hud(true); malet(); }, prata = function () { if (TX.start && TX.start.length) AV.prat(TX.start, borja); else borja(); };
  // ett kort om hur man går, innan det börjar (inte i provläget)
  if (AV.TEST || !TX.styrning) prata(); else setTimeout(function () { if (AV.nu !== M) return; AV.hud(false); AV.kort('<h2>' + (AV.lage().titel || 'Källaren') + '</h2><p>' + (AV.PEK ? TX.styrning.pek : TX.styrning.tang) + '</p><p>' + TX.mal.in + '</p>', [{ t: 'Gå ner ›', ja: 1, f: function () { AV.helskarm(); if (!AV.PEK) { try { var q = $('av-duk').requestPointerLock(); if (q && q.catch) q.catch(function () {}); } catch (e) {} } prata(); } }]); }, 150);
};
function malet() { AV.mal((hjalp ? TX.mal.hjalp : fas === 'in' ? TX.mal.in : TX.mal.ut) + (kritor ? ' Krita: ' + kritor + '.' : '')); }
// Facklorna slocknar i tur och ordning, de närmaste först. Tiderna läggs upp på en gång: motorns klocka tappar det som läggs till inifrån en annan väntan.
function slack(fran) { var ord = facklor.slice().sort(function (a, b) { return Math.hypot(a.x - W.sp.x, a.z - W.sp.z) - Math.hypot(b.x - W.sp.x, b.z - W.sp.z); }); ord.forEach(function (f, n) { W.om(fran + .5 + n * .22, function () { f.pa = 0; f.e.visible = false; if (n % 3 === 0) L.steg(1.4, 'sten'); }); }); }
function tog() {
  fas = 'ut'; ft = 0; scen.remove(flaska); if (L.hitta) L.hitta(); AV.stor(TX.flaskan, 2.2);
  W.om(2.6, function () { AV.stor(TX.draget, 3.2); AV.sag(TX.draget); if (L.port) L.port(); W.skak = .5; }); slack(2.6);
  W.om(4.4, function () { malet(); });
}
M.steg = function (dt, prat) {
  ft += dt; var sp = W.sp, krita = !prat && AV.tryckt('skjut'); sp.cd = 1; sp.hp = 100;
  W.steg(dt, prat); if (!scen) return;
  lykta.position.set(sp.x + Math.cos(sp.a) * .35, 1.45 + Math.sin(AV.tid * 2.1) * .03, sp.z + Math.sin(sp.a) * .35); lykta.intensity = .8 + .05 * Math.sin(AV.tid * 9.1) + .04 * Math.sin(AV.tid * 15.3);
  // facklorna flämtar, och när de har slocknat tonar deras ljus bort
  var kvar = 0; facklor.forEach(function (f, i) { f.s.material.opacity = f.pa ? .75 + .2 * Math.sin(AV.tid * 9 + i * 2.1) : Math.max(0, f.s.material.opacity - dt * 2); kvar += f.pa; });
  var mal = (kvar / facklor.length) * (.93 + .05 * Math.sin(AV.tid * 7.3) + .04 * Math.sin(AV.tid * 13.1 + 1)); ljusU.value += (mal - ljusU.value) * Math.min(1, dt * 2.5);
  if (prat) return; st.tid += dt;
  var ci = Math.floor(sp.x / R), cj = Math.floor(sp.z / R), nyckel = ci + ',' + cj;
  // kritan: ett streck på golvet framför fötterna
  if (krita) { if (kritor > 0) { kritor--; st.krita++; W.flack(sp.x + Math.cos(sp.a) * .7, sp.z + Math.sin(sp.a) * .7, .5, '#f4f1e8'); L.klick(); AV.stor(TX.krita[0], 1); } else AV.stor(TX.krita[1], 1.2); malet(); }
  // märkena: namnet står på skärmen första gången man kommer nära
  [['press', 7, 1], ['brunn', 7, 7], ['helgon', 13, 6], ['tunnor', 2, 10]].forEach(function (m) { if (sett[m[0]]) return; var p = mitt(m[1], m[2]); if (Math.hypot(p[0] - sp.x, p[1] - sp.z) < 5.2) { sett[m[0]] = true; AV.stor(TX.marke[m[0]], 2.2); } });
  // fel håll: den som lämnar vägen räknas en gång per avstickare
  if (!vagen[nyckel] && !ute) { ute = true; if (fas === 'ut') st.fel++; } else if (vagen[nyckel]) ute = false;
  if (fas === 'in' && Math.hypot(M.flaskPos[0] - sp.x, M.flaskPos[1] - sp.z) < 1.9) tog();
  if (fas === 'ut') {
    hjalpT += dt; if (!hjalp && hjalpT > 150) { hjalp = true; st.hjalp = true; AV.ropa(TX.ropHjalp[0], TX.ropHjalp[1], { bradska: 1 }); var s0 = mitt(1, 2); W.malpunkt = { x: s0[0], z: s0[1], y: 1.8, nar: 2.5 }; malet(); }
    if (ci <= 1 && cj === 2 && ft > 5) { fas = 'klar'; W.malpunkt = null; AV.mal(''); var klart = function () { AV.vunnet(); }; if (TX.slut && TX.slut.length) AV.prat(TX.slut, klart); else klart(); }
  }
};
M.rita = function () { if (!scen) return; W.P.skala(AV.R.h * AV.R.r.getPixelRatio(), kam.fov); AV.rita(scen, kam, { exp: 1.0, bloom: .9, vin: 1.25, ton: [1.04, 1, .94] }); };
M.riv = function () { if (!scen) return; W.riv(); M.omg.dispose(); AV.stadaScen(scen); scen = null; M.forsta = false; var v = $('av-vapen'); if (v) v.style.display = ''; };
// för provspelaren: var saker står, och hur spelaren ställs någonstans
M._prov = function () { return { W: W, st: st, fas: function () { return fas; }, mitt: mitt, flaskPos: M.flaskPos, vagen: vagen, avst: avst, NX: NX, facklor: facklor, stall: function (i, j, a) { var m = mitt(i, j); W.sp.x = m[0]; W.sp.z = m[1]; if (a != null) W.sp.a = a; W.sp.vx = W.sp.vz = 0; }, hjalpNu: function () { hjalpT = 999; } }; };
})();
