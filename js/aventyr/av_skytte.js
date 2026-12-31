/* Åskstenen – förstapersonsmotorn för djungeln, lägret och templet.
   Banan (av_djungel.js, av_tempel.js) bygger världen och skickar in den i AV.Skytte(o):
     o.fri(p, r)       flyttar en punkt {x,z} så att den ligger i det gångbara området
     o.golv(x, z)      markhöjd
     o.stopp(x,z,dx,dz,max,h)  hur långt en kula eller blick når innan något är i vägen
     o.rutnat          [x0, z0, x1, z1, cell] för fiendernas vägval
   Spelaren är Rojas. Vänner följer efter och skjuter lite, men det är spelaren som avgör. */
(function () {
'use strict';
var AV = window.AV, T = window.THREE, F = AV.Fig, N = AV.Natur, H = window.EliteMelee._fig, C = N.C, PI = Math.PI, TAU = PI * 2, kl = AV.klamp, $ = AV.$;
var VAPEN = {
  machete: { namn: 'Machete', tid: 0.5, skada: 60, rack: 2.3, narstrid: 1 },
  revolver: { namn: 'Dubbla revolvrar', tid: 0.21, skada: 27, spr: 0.018, mag: 12, ladd: 1.5, res: Infinity, ljud: 'revolver', rek: 0.5 },
  gevar: { namn: 'Enfieldgevär', tid: 0.3, skada: 105, spr: 0.004, mag: 1, ladd: 1.75, res: 20, max: 40, ljud: 'gevar', rek: 1.1, zoom: 30 },
  bossa: { namn: 'Elefantbössa', tid: 0.42, skada: 19, hagel: 8, spr: 0.075, mag: 2, ladd: 1.45, res: 14, max: 30, ljud: 'hagel', rek: 1.6 }
};
var ORD = ['machete', 'revolver', 'gevar', 'bossa'];
var SORT = {
  jagare: { hp: 72, gang: 2.5, typ: 'skytt', skada: 10 }, sabel: { hp: 88, gang: 3.7, typ: 'hugg', rack: 1.9, vind: 0.46, efter: 0.75, skada: 15 }, kapten: { hp: 300, gang: 3.1, typ: 'bada', rack: 2, vind: 0.42, efter: 0.65, skada: 17 },
  konq: { hp: 92, gang: 1.75, typ: 'hugg', rack: 2.05, vind: 0.62, efter: 0.8, skada: 15, dod: 1 }, konqKapten: { hp: 460, gang: 2.3, typ: 'hugg', rack: 2.3, vind: 0.55, efter: 0.6, skada: 24, dod: 1, st: 1.18 },
  ava: { hp: 300, gang: 4.7, typ: 'hugg', rack: 2.1, vind: 0.36, efter: 0.9, skada: 20, st: 1.08 }
};
AV.VAPEN = VAPEN;
var CSS = '#av-punkt{position:absolute;left:0;top:0;width:0;height:0;display:none}#av-punkt::before{content:"";position:absolute;left:-7px;top:-7px;width:14px;height:14px;transform:rotate(45deg);border:2px solid #ffd66e;background:rgba(255,214,110,.25);box-shadow:0 0 6px #000}#av-punkt span{position:absolute;left:-40px;width:80px;top:13px;text-align:center;font-size:13px;color:#ffe9b8}';
var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

AV.Skytte = function (o) {
  var W = { fiender: [], vanner: [], hinder: [], tunnor: [], tag: [], trigg: [], skydd: [], blixt: 0, tid: 0, skak: 0, rod: 0, dod: false, kan: true }, L = AV.Ljud, scen = o.scen, kam = o.kam, sp;
  sp = W.sp = { x: o.start[0], z: o.start[1], y: 0, a: o.start[2] || 0, p: 0, hp: 100, vx: 0, vz: 0, bob: 0, sistSkada: -99, steg: 0, vapen: 'revolver', har: o.har || ['machete', 'revolver', 'gevar'], mag: {}, res: {}, cd: 0, ladd: 0, zoom: 0, rek: 0, byt: 1, sida: 0, spr: 0, hojd: 1.62 };
  ORD.forEach(function (v) { sp.mag[v] = VAPEN[v].mag || 0; sp.res[v] = VAPEN[v].res || 0; });
  if (o.vapen) { sp.har = o.vapen.har; sp.res = Object.assign(sp.res, o.vapen.res); }
  var P = W.P = N.partiklar(scen, AV.R.kval ? 700 : 350); P.ljus = o.partljus || 0.5;
  var blixt = new T.PointLight(C('#ffc070'), 0, 16, 2); scen.add(blixt);
  var punkt = $('av-punkt'); if (!punkt) { punkt = document.createElement('div'); punkt.id = 'av-punkt'; punkt.innerHTML = '<span></span>'; $('av-hud').appendChild(punkt); }

  // ── fläckar på marken ──
  var flTex = (function () { var c = N.duk(128, 128), g = c.getContext('2d'), r = AV.slump(8); for (var i = 0; i < 26; i++) { var a = r() * TAU, d = Math.pow(r(), 1.5) * 44, R = 4 + r() * 20 * (1 - d / 60); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, R, 0, TAU); g.fill(); } return N.tillTex(c, { linj: 1 }); })();
  var fl = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshStandardMaterial({ alphaMap: flTex, transparent: true, depthWrite: false, roughness: 0.28, metalness: 0.1, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 48), flN = 0, m4 = new T.Matrix4(), q4 = new T.Quaternion(), v3 = new T.Vector3(), s3 = new T.Vector3(), upp = new T.Vector3(0, 1, 0); fl.frustumCulled = false; for (var fi = 0; fi < 48; fi++) { fl.setMatrixAt(fi, m4.makeScale(0, 0, 0)); fl.setColorAt(fi, C('#3a0503')); } scen.add(fl);
  W.flack = function (x, z, s, farg) { m4.compose(v3.set(x, o.golv(x, z) + 0.02 + (flN % 9) * 0.0015, z), q4.setFromAxisAngle(upp, Math.random() * TAU), s3.set(s, 1, s)); fl.setMatrixAt(flN % 48, m4); fl.setColorAt(flN % 48, C(farg || '#3a0503')); flN++; fl.instanceMatrix.needsUpdate = true; fl.instanceColor.needsUpdate = true; };

  // ── kollision ──
  W.putt = function (p, r) {   // hinder: { x, z, r } eller { x, z, bx, bz, a }
    W.hinder.forEach(function (h) {
      if (h.av) return; var dx = p.x - h.x, dz = p.z - h.z, d, m;
      if (h.r) { d = Math.hypot(dx, dz); m = h.r + r; if (d < m && d > 1e-4) { p.x = h.x + dx / d * m; p.z = h.z + dz / d * m; } return; }
      var c = Math.cos(h.a || 0), s = Math.sin(h.a || 0), u = dx * c + dz * s, v = -dx * s + dz * c, ex = h.bx + r, ez = h.bz + r;
      if (Math.abs(u) < ex && Math.abs(v) < ez) { if (ex - Math.abs(u) < ez - Math.abs(v)) u = u < 0 ? -ex : ex; else v = v < 0 ? -ez : ez; p.x = h.x + u * c - v * s; p.z = h.z + u * s + v * c; }
    });
    o.fri(p, r); return p;
  };
  function strale(h, x, z, dx, dz, max) {   // avstånd till ett hinder längs en stråle, eller max
    var ox = x - h.x, oz = z - h.z;
    if (h.r) { var b = ox * dx + oz * dz, c2 = ox * ox + oz * oz - h.r * h.r, D = b * b - c2; if (D < 0) return max; var t = -b - Math.sqrt(D); return t > 0 && t < max ? t : max; }
    var c = Math.cos(h.a || 0), s = Math.sin(h.a || 0), u = ox * c + oz * s, v = -ox * s + oz * c, du = dx * c + dz * s, dv = -dx * s + dz * c, t0 = 0, t1 = max;
    var A = [[u, du, h.bx], [v, dv, h.bz]]; for (var i = 0; i < 2; i++) { var a = A[i]; if (Math.abs(a[1]) < 1e-6) { if (Math.abs(a[0]) > a[2]) return max; } else { var p = (-a[2] - a[0]) / a[1], q = (a[2] - a[0]) / a[1]; if (p > q) { var w = p; p = q; q = w; } t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) return max; } } return t0 > 0 ? t0 : max;
  }
  W.stopp = function (x, z, dx, dz, max, h) { var m = o.stopp ? o.stopp(x, z, dx, dz, max, h) : max; W.hinder.forEach(function (e) { if (!e.av && (e.h || 3) > h) m = strale(e, x, z, dx, dz, m); }); return m; };
  W.sikt = function (a, b, h) { var dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01; return W.stopp(a.x, a.z, dx / d, dz / d, d, h || 1.3) >= d - 0.01; };

  // ── vägval: avståndskarta från spelaren ──
  var rn = o.rutnat, nx = Math.ceil((rn[2] - rn[0]) / rn[4]), nz = Math.ceil((rn[3] - rn[1]) / rn[4]), sp1 = null, falt = new Int16Array(nx * nz), faltT = 0;
  W.byggRutnat = function () { sp1 = new Uint8Array(nx * nz); for (var j = 0; j < nz; j++) for (var i = 0; i < nx; i++) { var x = rn[0] + (i + 0.5) * rn[4], z = rn[1] + (j + 0.5) * rn[4], p = W.putt({ x: x, z: z }, 0.34); sp1[j * nx + i] = (o.solid && o.solid(x, z)) || Math.hypot(p.x - x, p.z - z) > 0.12 ? 1 : 0; } };
  function ruta(x, z) { var i = Math.floor((x - rn[0]) / rn[4]), j = Math.floor((z - rn[1]) / rn[4]); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; }
  var ko = new Int32Array(nx * nz);
  function rakna() { if (!sp1) W.byggRutnat(); falt.fill(32000); var s = ruta(sp.x, sp.z); if (s < 0) return; var a = 0, b = 0; falt[s] = 0; ko[b++] = s; while (a < b) { var c = ko[a++], d = falt[c] + 1, i = c % nx, j = (c / nx) | 0; if (d > 400) continue; if (i > 0 && !sp1[c - 1] && falt[c - 1] > d) { falt[c - 1] = d; ko[b++] = c - 1; } if (i < nx - 1 && !sp1[c + 1] && falt[c + 1] > d) { falt[c + 1] = d; ko[b++] = c + 1; } if (j > 0 && !sp1[c - nx] && falt[c - nx] > d) { falt[c - nx] = d; ko[b++] = c - nx; } if (j < nz - 1 && !sp1[c + nx] && falt[c + nx] > d) { falt[c + nx] = d; ko[b++] = c + nx; } } }
  function nedat(e) { var c = ruta(e.x, e.z), b = null, m = 32001; if (c < 0) return null; var i = c % nx, j = (c / nx) | 0; for (var v = -1; v <= 1; v++) for (var u = -1; u <= 1; u++) { var k = i + u, l = j + v; if (k < 0 || l < 0 || k >= nx || l >= nz) continue; if (u && v && (sp1[j * nx + k] || sp1[l * nx + i])) continue; var f = falt[l * nx + k] + (u && v ? 0.4 : 0); if (f < m) { m = f; b = [rn[0] + (k + 0.5) * rn[4], rn[1] + (l + 0.5) * rn[4]]; } } return m < 32000 ? b : null; }

  // Nästa steg på vägen från spelaren till en punkt (används av provspelaren i testerna)
  W.vagTill = function (x, z) { if (!sp1) W.byggRutnat(); var d = new Int16Array(nx * nz).fill(32000), s = ruta(x, z), a = 0, b = 0, k2 = new Int32Array(nx * nz); if (s < 0) return null; d[s] = 0; k2[b++] = s; while (a < b) { var c = k2[a++], i = c % nx, j = (c / nx) | 0, n = d[c] + 1; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { var u = i + q[0], v = j + q[1], e = v * nx + u; if (u < 0 || v < 0 || u >= nx || v >= nz || d[e] <= n || (sp1[e] && Math.hypot(rn[0] + (u + 0.5) * rn[4] - x, rn[1] + (v + 0.5) * rn[4] - z) > 2.2)) return; d[e] = n; k2[b++] = e; }); } var h = falt; falt = d; var r = nedat(sp); falt = h; return r; };
  // ── fiender ──
  W.fiende = function (sort, x, z, a, opt) {
    var d = SORT[sort], f = F.ny(sort), e = Object.assign({ sort: sort, d: d, f: f, x: x, z: z, a: a || 0, hp: d.hp, max: d.hp, l: 'sover', t: 0, cd: Math.random(), v: 0, y: 0, st: d.st || 1, vaknar: 0, pose: 'vila', ryck: 0, ljudT: Math.random() * 5 }, opt || {});
    f.rot.scale.setScalar(e.st); scen.add(f.rot); if (e.l === 'grav') f.rot.visible = false; placera(e, 0.016, { pose: e.pose }); W.fiender.push(e); return e;
  };
  function placera(e, dt, r) { e.y = o.golv(e.x, e.z); e.f.rot.position.set(e.x, e.y + (e.dy || 0), e.z); e.f.rot.rotation.y = -e.a; r.ryck = e.ryck; F.rorelse(e.f, dt, r); }
  function levande(e) { return e.hp > 0; } W.antal = function () { return W.fiender.filter(function (e) { return e.hp > 0 && e.l !== 'sover' && e.l !== 'grav' && e.l !== 'ger'; }).length; }; W.kvar = function (fn) { return W.fiender.filter(function (e) { return e.hp > 0 && e.l !== 'ger' && (!fn || fn(e)); }).length; };
  W.vack = function (e, fordr) { if (e.l === 'sover') { e.l = 'vaknar'; e.t = 0; e.vt = fordr === undefined ? 0.25 + Math.random() * 0.5 : fordr; } else if (e.l === 'grav') { e.l = 'reser'; e.t = -(fordr || 0); } };
  function ljudvid(namn, x, z, v) { var dx = x - sp.x, dz = z - sp.z, d = Math.hypot(dx, dz), pan = Math.sin(AV.vinkel(Math.atan2(dz, dx) - sp.a)); L[namn] && L[namn]((v || 1) * kl(1.2 - d / 34, 0.06, 1), pan * 0.8); }
  W.ljudvid = ljudvid;
  function rikta(e, x, z, dt, v) { var m = AV.vinkel(Math.atan2(z - e.z, x - e.x) - e.a); e.a += kl(m, -(v || 7) * dt, (v || 7) * dt); return Math.abs(m); }
  function ga(e, x, z, fart, dt) { rikta(e, x, z, dt, 6); var dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); e.v += (fart - e.v) * Math.min(1, dt * 6); if (d > 0.05) { e.x += dx / d * Math.min(d, e.v * dt); e.z += dz / d * Math.min(d, e.v * dt); } }
  function jaga(e, fart, dt) { var ser = W.sikt(e, sp, 0.6); if (ser) ga(e, sp.x, sp.z, fart, dt); else { var n = nedat(e); if (n) ga(e, n[0], n[1], fart, dt); } }
  function glesa(e, dt) { W.fiender.forEach(function (b) { if (b === e || b.hp <= 0 || b.l === 'grav') return; var dx = e.x - b.x, dz = e.z - b.z, d = Math.hypot(dx, dz); if (d < 0.85 && d > 0.001) { e.x += dx / d * (0.85 - d) * dt * 5; e.z += dz / d * (0.85 - d) * dt * 5; } }); var dx = e.x - sp.x, dz = e.z - sp.z, d = Math.hypot(dx, dz); if (d < 0.8 && d > 0.01) { e.x = sp.x + dx / d * 0.8; e.z = sp.z + dz / d * 0.8; } }
  function skottFran(e) { var x = e.x + Math.cos(e.a) * 1.15, z = e.z + Math.sin(e.a) * 1.15, y = e.y + 1.4 * e.st, d = Math.hypot(e.x - sp.x, e.z - sp.z); P.moln('rok', x, y, z, 9, Math.cos(e.a) * 1.6, 0, Math.sin(e.a) * 1.6); P.moln('gnista', x, y, z, 5, Math.cos(e.a) * 4, 0, Math.sin(e.a) * 4); W.blixtra(x, y, z, 1.6); ljudvid('gevar', e.x, e.z, 0.7); if (d < 40 && W.sikt(e, sp, sp.hojd - 0.35)) { var fart = Math.hypot(sp.vx, sp.vz), pr = kl(0.74 - d * 0.013 - fart * 0.075, 0.12, 0.8) * (AV.PEK ? 0.8 : 1); if (Math.random() < pr) W.skada(e.d.skada * (0.8 + Math.random() * 0.5), e.x, e.z); else { L.stot(); if (Math.random() < 0.5) L.sten(0.5, Math.random() - 0.5); } } }
  function fiendeSteg(e, dt) {
    var d = e.d, r = { gang: 0, pose: e.pose }, dx = sp.x - e.x, dz = sp.z - e.z, av = Math.hypot(dx, dz); e.t += dt; e.cd -= dt; e.ryck = Math.max(0, e.ryck - dt * 4);
    if (e.hp <= 0) { e.dt = (e.dt || 0) + dt; if (d.dod) { e.f.rot.scale.y = e.st * Math.max(0.05, 1 - e.dt * 2.6); if (e.dt > 0.45) e.f.rot.visible = false; } if (e.dt < 1.4) placera(e, dt, { pose: 'vila' }); return; }
    if (e.l === 'grav') return;
    if (e.l === 'reser') { if (e.t < 0) return; if (!e.f.rot.visible) { e.f.rot.visible = true; P.moln('damm', e.x, o.golv(e.x, e.z) + 0.2, e.z, 16); ljudvid('dodskalle', e.x, e.z, 1); } var u = kl(e.t / 1.5, 0, 1); rikta(e, sp.x, sp.z, dt, 3); placera(e, dt, { pose: 'res', k: AV.mjuk(0, 1, u) }); if (u >= 1) { e.l = 'strid'; e.t = 0; } return; }
    if (e.l === 'sover') { if (e.vaknar && av < e.vaknar && W.sikt(e, sp, 1.2)) W.vack(e); placera(e, dt, r); return; }
    if (e.l === 'vaknar') { placera(e, dt, r); if (e.t > e.vt) { e.l = 'strid'; e.pose = 'vila'; if (!d.dod) ljudvid('rop', e.x, e.z, 1); else ljudvid('dodskalle', e.x, e.z, 1); } return; }
    if (e.l === 'ger') { placera(e, dt, { pose: e.pose }); return; }
    if (e.l === 'flyr') { ga(e, e.mx, e.mz, 4.4, dt); placera(e, dt, { gang: 4.4 }); if (e.t > 5) { e.f.rot.visible = false; e.l = 'ger'; } return; }
    // skyttar: gå till skydd, sikta (syns), skjut, ladda
    var skytt = d.typ === 'skytt' || (d.typ === 'bada' && av > 7);
    if (skytt && e.l !== 'hugg' && av > 1.7) {
      if (e.l === 'strid') { if (!e.plats || e.nyplats) { e.plats = valjSkydd(e); e.nyplats = false; } var pd = e.plats ? Math.hypot(e.plats[0] - e.x, e.plats[1] - e.z) : 0; if (e.plats && pd > 0.35 && e.t < 6) { ga(e, e.plats[0], e.plats[1], d.gang * 1.25, dt); r.gang = e.v; r.pose = 'bar'; } else { e.v = 0; rikta(e, sp.x, sp.z, dt); r.pose = d.typ === 'bada' ? 'pistol' : 'bar'; if (e.cd <= 0) { if (!W.sikt(e, sp, 1.35)) { if (e.t > 1.6) { e.nyplats = true; e.t = 0; jaga(e, d.gang, dt); r.gang = e.v; } } else if (W.siktar < (o.maxSikt || 3)) { e.l = 'siktar'; e.t = 0; } } } }
      else if (e.l === 'siktar') { W.siktar++; rikta(e, sp.x, sp.z, dt, 4); r.pose = d.typ === 'bada' ? 'pistol' : 'sikta'; if (e.t > (d.typ === 'bada' ? 0.65 : 0.95)) { skottFran(e); e.l = 'skjutit'; e.t = 0; } }
      else if (e.l === 'skjutit') { r.pose = d.typ === 'bada' ? 'pistol' : e.t < 0.35 ? 'skjut' : 'ladda'; r.k = e.t; if (e.t > (d.typ === 'bada' ? 1.1 : 2.5)) { e.l = 'strid'; e.t = 0; e.cd = 0.2 + Math.random() * 1.1; if (Math.random() < 0.45) e.nyplats = true; } }
      placera(e, dt, r); W.putt(e, 0.34); glesa(e, dt); return;
    }
    // närstrid (även skyttar som blir trängda)
    var vind = d.vind || 0.5, rack = (d.rack || 1.9) * 1;
    if (e.l === 'hugg') { rikta(e, sp.x, sp.z, dt, e.t < vind ? 4 : 0.5); r.pose = e.sort === 'ava' ? 'klo' : 'hugg'; r.k = e.t < vind ? e.t / vind * 0.45 : 0.6 + (e.t - vind); if (e.sort === 'ava' && e.t < vind + 0.15) { e.x += Math.cos(e.a) * dt * 5; e.z += Math.sin(e.a) * dt * 5; } if (e.t >= vind && !e.slog) { e.slog = true; L.hugg(kl(1 - av / 9, 0, 1)); if (av < rack + 0.35 && Math.abs(AV.vinkel(Math.atan2(dz, dx) - e.a)) < 1.0) W.skada((d.skada || 10) * (0.85 + Math.random() * 0.3), e.x, e.z); } if (e.t > vind + (d.efter || 0.7)) { e.l = 'strid'; e.t = 0; e.cd = 0.15 + Math.random() * 0.5; } }
    else { if (e.l !== 'strid') { e.l = 'strid'; e.t = 0; } if (av < rack && e.cd <= 0) { e.l = 'hugg'; e.t = 0; e.slog = false; if (d.dod) ljudvid('dodskalle', e.x, e.z, 0.5); } else if (av > rack * 0.8) { jaga(e, d.gang * (e.arg || 1), dt); r.gang = e.v; r.pose = e.sort === 'ava' ? 'smyg' : 'vila'; } else { e.v = 0; rikta(e, sp.x, sp.z, dt); } }
    e.ljudT -= dt; if (e.ljudT < 0) { e.ljudT = 3 + Math.random() * 5; if (d.dod) ljudvid('dodskalle', e.x, e.z, 0.6); if (e.sort === 'ava') ljudvid('ryt', e.x, e.z, 0.8); }
    placera(e, dt, r); W.putt(e, 0.34); glesa(e, dt);
  }
  function valjSkydd(e) { var b = null, m = 1e9; W.skydd.forEach(function (s) { if (s.agare && s.agare !== e && s.agare.hp > 0 && s.agare.plats === s.p) return; var ds = Math.hypot(s.p[0] - sp.x, s.p[1] - sp.z), de = Math.hypot(s.p[0] - e.x, s.p[1] - e.z); if (ds < 5) return; var p = de + Math.abs(ds - 14) * 0.7 + Math.random() * 7; if (p < m) { m = p; b = s; } }); if (b) { b.agare = e; return b.p; } return null; }
  // skada på en fiende
  W.traff = function (e, dmg, x, y, z, dx, dz, vem) {
    if (e.hp <= 0 || e.l === 'ger') return; if (e.l === 'grav' || e.l === 'reser') { if (e.l === 'grav') return; dmg *= 0.6; }
    e.hp -= dmg; e.ryck = 1; if (e.l === 'sover') W.vack(e, 0.05); if (e.d.dod) { P.moln('ben', x, y, z, 5, dx, 0, dz, o.golv(e.x, e.z)); ljudvid('bentraff', x, z, 1); } else { P.moln('blod', x, y, z, 8, dx, 0, dz, o.golv(e.x, e.z)); ljudvid('kottraff', x, z, 1); e.f.u.uBlod.value = kl((1 - e.hp / e.max) * 0.4, 0, 0.36); }
    if (e.hp <= 0) dor(e, dx, dz, vem); else if (dmg > 40 && e.l === 'siktar' && e.sort !== 'kapten') { e.l = 'strid'; e.t = 0; e.cd = 0.6; }
    if (o.traffad) o.traffad(e, vem);
  };
  function dor(e, dx, dz, vem) {
    e.hp = 0; e.dt = 0; var fram = Math.cos(e.a) * dx + Math.sin(e.a) * dz; e.f.faller = fram > 0 ? -1 : 1; e.f.snurr = (Math.random() - 0.5) * 0.8;
    if (e.d.dod) { P.moln('ben', e.x, e.y + 1.1, e.z, 34, dx, 0, dz, e.y); P.moln('damm', e.x, e.y + 0.6, e.z, 12); ljudvid('bentraff', e.x, e.z, 1); ljudvid('klang', e.x, e.z, 0.6); } else { W.flack(e.x + dx * 0.4, e.z + dz * 0.4, 1.1 + Math.random() * 0.7); ljudvid('rop', e.x, e.z, 1); }
    if (Math.random() < (o.tappar || 0)) W.lagg(Math.random() < 0.55 ? 'krut' : 'mate', e.x, e.z);
    if (e.vidDod) e.vidDod(e); if (o.fiendeDod) o.fiendeDod(e, vem);
  }
  // skada på spelaren
  W.skada = function (v, x, z) { if (W.dod || !W.kan) return; sp.hp -= v * (o.svar || 1); sp.sistSkada = W.tid; W.rod = Math.min(1, W.rod + 0.35 + v * 0.015); W.skak = Math.max(W.skak, 0.4 + v * 0.02); L.ont(); if (x !== undefined) AV.pil(AV.vinkel(Math.atan2(z - sp.z, x - sp.x) - sp.a)); if (sp.hp < 35 && !W.sagtLiv) { W.sagtLiv = true; if (o.lagtLiv) o.lagtLiv(); } if (sp.hp <= 0) { sp.hp = 0; W.dod = true; W.dodT = 0; if (o.dog) o.dog(); } };
  W.blixtra = function (x, y, z, s) { blixt.position.set(x, y, z); W.blixt = Math.max(W.blixt, s); };
  // explosion: tunnor, krutvagnen
  W.small = function (x, z, R, dmg) { var y = o.golv(x, z); P.moln('eldklot', x, y + 0.8, z, Math.round(R * 3.4)); P.moln('svart', x, y + 0.6, z, 26); P.moln('gnista', x, y + 0.5, z, 60); P.moln('jord', x, y + 0.2, z, 40, 0, 0, 0, y); W.blixtra(x, y + 1.6, z, 9); W.skak = Math.max(W.skak, kl(2.2 - Math.hypot(x - sp.x, z - sp.z) * 0.07, 0.3, 2)); ljudvid('explosion', x, z, 1); W.flack(x, z, R * 0.9, '#0a0806'); W.fiender.forEach(function (e) { if (e.hp <= 0 || e.l === 'grav') return; var d = Math.hypot(e.x - x, e.z - z); if (d < R) W.traff(e, dmg * (1.15 - d / R), e.x, e.y + 1, e.z, (e.x - x) / (d || 1), (e.z - z) / (d || 1), 'small'); }); var ds = Math.hypot(sp.x - x, sp.z - z); if (ds < R * 0.85) W.skada(dmg * 0.4 * (1 - ds / R), x, z); W.tunnor.forEach(function (t) { if (!t.borta && Math.hypot(t.x - x, t.z - z) < R) t.stubin = 0.12 + Math.random() * 0.25; }); };

  // ── saker att plocka upp ──
  var tagG = {};
  function tagGeo(typ) { if (tagG[typ]) return tagG[typ]; var G = H.G, l; if (typ === 'krut') l = [{ g: G(H.cyl(0.15, 0.15, 0.34, 14)).tr(0, 0.2, 0).g, c: C('#7a5228'), ra: 0.7 }, { g: G(H.cyl(0.156, 0.156, 0.035, 14)).tr(0, 0.29, 0).g, c: C('#4a4c4e'), ra: 0.4, me: 1 }, { g: G(H.cyl(0.156, 0.156, 0.035, 14)).tr(0, 0.11, 0).g, c: C('#4a4c4e'), ra: 0.4, me: 1 }, { g: G(H.box(0.22, 0.1, 0.12)).tr(0.24, 0.05, 0.05).g, c: C('#a08860'), ra: 0.9 }]; else if (typ === 'mate') l = [{ g: G(H.lathe([[0, 0], [0.09, 0.01], [0.13, 0.09], [0.12, 0.18], [0.075, 0.23], [0.085, 0.25], [0, 0.25]], 14)).g, c: C('#6a3a18'), ra: 0.45 }, { g: G(H.cyl(0.008, 0.008, 0.3, 6)).rz(-0.4).tr(0.06, 0.28, 0).g, c: C('#d8d8d8'), ra: 0.2, me: 1 }, { g: G(H.box(0.3, 0.13, 0.2)).tr(-0.24, 0.07, 0).g, c: C('#d9d2bf'), ra: 0.9 }, { g: G(H.box(0.13, 0.012, 0.045)).tr(-0.24, 0.14, 0).g, c: C('#a01812'), ra: 0.9 }, { g: G(H.box(0.045, 0.012, 0.13)).tr(-0.24, 0.141, 0).g, c: C('#a01812'), ra: 0.9 }]; else if (typ === 'bossa') l = F.bossaDelar().map(function (d) { return Object.assign({}, d, { g: d.g.clone().rotateZ(-PI / 2 + 0.25).translate(0, 0.12, 0) }); }); else { var guld = C('#e2b040'), g2 = [{ g: G(H.cyl(0.24, 0.24, 0.05, 28)).rx(PI / 2).tr(0, 0.3, 0).g, c: guld, ra: 0.28, me: 1, lys: 0.12 }]; if (typ === 'sol') for (var i = 0; i < 12; i++) g2.push({ g: G(new T.ConeGeometry(0.045, 0.13, 4)).tr(0, 0.3, 0).rz(i / 12 * TAU).tr(0, 0.3, 0).g, c: guld, ra: 0.28, me: 1, lys: 0.12 }); else g2.push({ g: G(H.sph(0.17, 14, 10)).sc(1, 1, 0.24).tr(0.07, 0.35, 0.02).g, c: C('#3a4a6a'), ra: 0.3, me: 1 }); l = g2; } return (tagG[typ] = F.delar(l)); }
  W.lagg = function (typ, x, z, opt) { var m = F.material({ skinning: false }), e = Object.assign({ typ: typ, x: x, z: z, m: new T.Mesh(tagGeo(typ), m), t: Math.random() * 6 }, opt || {}); e.m.position.set(x, o.golv(x, z) + (e.y || 0), z); e.m.castShadow = true; scen.add(e.m); W.tag.push(e); return e; };
  function tagSteg(e, dt) { if (e.borta) return; e.t += dt; var spec = e.typ === 'sol' || e.typ === 'mane' || e.typ === 'bossa'; e.m.rotation.y += dt * (spec ? 1.4 : 0.5); e.m.position.y = o.golv(e.x, e.z) + (e.y || 0) + (spec ? 0.12 : 0.04) * Math.sin(e.t * 2) + 0.05; if (Math.random() < dt * (spec ? 9 : 1.5)) P.ny(e.x + (Math.random() - 0.5) * 0.5, e.m.position.y + 0.2, e.z + (Math.random() - 0.5) * 0.5, 0, 0.4, 0, 1, 0.05, [1, 0.8, 0.35], 0.8, { add: 1 });
    if (Math.hypot(e.x - sp.x, e.z - sp.z) > (e.nar || 1.25)) return; if (e.typ === 'mate' && sp.hp > 99) return;
    e.borta = true; scen.remove(e.m); if (e.typ === 'krut') { sp.res.gevar = Math.min(40, sp.res.gevar + 6); if (sp.har.indexOf('bossa') >= 0) sp.res.bossa = Math.min(30, sp.res.bossa + 6); L.hitta(); AV.stor('Krut och kulor', 1.1); } if (e.typ === 'mate') { sp.hp = Math.min(100, sp.hp + 40); W.sagtLiv = sp.hp < 35; L.hitta(); AV.stor('Yerba mate och förband', 1.1); } if (e.typ === 'bossa') { sp.har.push('bossa'); byt('bossa'); L.ladda(); L.hitta(); AV.stor('Elefantbössan', 1.6); } if (e.typ === 'sol' || e.typ === 'mane') L.sigill(); if (e.vid) e.vid(e); }

  // ── vapnet i handen ──
  var vs = new T.Scene(), vk = new T.PerspectiveCamera(52, 1, 0.01, 5), hs = new T.HemisphereLight(C(o.handljus ? o.handljus[0] : '#9fb2b8'), C(o.handljus ? o.handljus[1] : '#3a2c18'), 1.25), hd = new T.DirectionalLight(C(o.handljus ? o.handljus[2] : '#ffd9a8'), 1.5), hb = new T.PointLight(C('#ffb85a'), 0, 3, 2), hall = new T.Group(); hd.position.set(-0.6, 1, 0.6); hb.position.set(0.2, 0.1, -0.8); vs.add(hs, hd, hb, hall);
  if (o.miljo) { vs.environment = o.miljo; scen.environment = o.miljo; }
  var vm = F.material({ skinning: false }), bas = new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)), modell = {};
  function hand(sida) { var G = H.G, hud2 = C('#4a2c18'), arm = C('#17223c'), rod = C('#8c1d1b'), l = [{ g: G(H.sph(0.03, 14, 11)).sc(0.98, 1.05, 0.86).tr(-0.018, 0.034, sida * 0.004).g, c: hud2, ra: 0.42 }, { g: G(H.limb(0.05, 0.026, 0.022)).rz(0.75).tr(-0.026, 0.04, 0).g, c: hud2, ra: 0.42 }]; for (var i = 0; i < 4; i++) { var fy = -0.012 + i * 0.016, fx = 0.006 - i * 0.011; l.push({ g: G(H.tube([[fx - 0.008, fy + 0.012, sida * 0.024], [fx + 0.002, fy - 0.008, sida * 0.03], [fx, fy - 0.026, sida * 0.014], [fx - 0.004, fy - 0.028, sida * -0.012]], 0.0088, 10, 8)).g, c: hud2, ra: 0.42 }); } l.push({ g: G(H.tube([[-0.008, 0.026, sida * -0.024], [0.014, 0.006, sida * -0.026], [0.024, -0.02, sida * -0.02]], 0.0098, 10, 8)).g, c: hud2, ra: 0.42 }); l.push({ g: G(H.cyl(0.05, 0.04, 0.09, 14)).rz(0.75).tr(-0.062, 0.062, 0).g, c: rod, ra: 0.8 }, { g: G(H.cyl(0.075, 0.05, 0.4, 14)).rz(0.75).tr(-0.225, 0.215, 0).g, c: arm, ra: 0.88 }, { g: G(H.sph(0.009, 8, 6)).tr(-0.05, 0.098, sida * 0.03).g, c: C('#d4a548'), ra: 0.3, me: 1 }); return l; }
  function bygg(delar, sida, stod) { var l = delar.concat(hand(sida)); if (stod) l = l.concat(hand(-sida).map(function (d) { return Object.assign({}, d, { g: d.g.clone().rotateX(sida * 0.5).translate(-0.028, -0.4, sida * -0.01) }); })); var g = F.delar(l); g.applyMatrix4(bas); var m = new T.Mesh(g, vm); m.visible = false; m.frustumCulled = false; hall.add(m); return m; }
  var macheteDelar = (function () { var s = new T.Shape(); s.moveTo(0.01, 0); s.lineTo(0.016, -0.28); s.quadraticCurveTo(0.024, -0.43, 0.008, -0.47); s.quadraticCurveTo(-0.038, -0.44, -0.027, -0.28); s.lineTo(-0.014, 0); s.closePath(); return [{ g: new T.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.003, bevelSegments: 1, steps: 1 }).translate(0, -0.05, -0.002), c: C('#b9bec2'), ra: 0.34, me: 0.9 }, { g: H.G(H.box(0.028, 0.13, 0.024)).tr(-0.002, 0.015, 0).g, c: C('#4a2814'), ra: 0.6 }]; })();
  modell.machete = [bygg(macheteDelar, 1)]; modell.revolver = [bygg(F.revolverDelar(), 1), bygg(F.revolverDelar(), -1)]; modell.gevar = [bygg(F.gevarDelar(), 1, 1)]; modell.bossa = [bygg(F.bossaDelar(), 1, 1)];
  var fTex = (function () { var c = N.duk(128, 128), g = c.getContext('2d'), r = AV.slump(4); g.translate(64, 64); for (var i = 0; i < 11; i++) { g.rotate(TAU / 11 + (r() - 0.5) * 0.3); var gr = g.createLinearGradient(0, 0, 60, 0); gr.addColorStop(0, 'rgba(255,244,200,1)'); gr.addColorStop(0.4, 'rgba(255,180,70,.8)'); gr.addColorStop(1, 'rgba(255,90,10,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -7); g.lineTo(34 + r() * 28, 0); g.lineTo(0, 7); g.fill(); } var g2 = g.createRadialGradient(0, 0, 0, 0, 0, 30); g2.addColorStop(0, 'rgba(255,255,235,1)'); g2.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = g2; g.fillRect(-64, -64, 128, 128); return N.tillTex(c); })(), flamma = new T.Sprite(new T.SpriteMaterial({ map: fTex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, color: new T.Color(3, 2.4, 1.6) })); flamma.visible = false; hall.add(flamma); var flT = 0;
  function byt(v) { if (sp.har.indexOf(v) < 0 || v === sp.vapen) return; sp.vapen = v; sp.byt = 0; sp.ladd = 0; sp.cd = 0.28; L.klick(); }
  W.byt = byt;
  function ladda() { var v = VAPEN[sp.vapen]; if (v.narstrid || sp.ladd > 0 || sp.mag[sp.vapen] >= v.mag || sp.res[sp.vapen] <= 0) return; sp.ladd = v.ladd; L.ladda(); }
  function skjut() {
    var n = sp.vapen, v = VAPEN[n], cy, sy, cp, i;
    if (sp.cd > 0 || sp.byt < 0.7) return;
    if (v.narstrid) { sp.cd = v.tid; sp.sving = 0.001; L.hugg(1); setTimeoutSpel(0.13, function () { var b = null, m = v.rack; W.fiender.forEach(function (e) { if (e.hp <= 0 || e.l === 'grav') return; var dx = e.x - sp.x, dz = e.z - sp.z, d = Math.hypot(dx, dz) - 0.3; if (d < m && Math.abs(AV.vinkel(Math.atan2(dz, dx) - sp.a)) < 0.75) { m = d; b = e; } }); if (b) { W.traff(b, v.skada, b.x, b.y + 1.2, b.z, Math.cos(sp.a), Math.sin(sp.a), 'du'); W.skak = Math.max(W.skak, 0.25); } if (o.hugg) o.hugg(sp.x + Math.cos(sp.a) * 1.4, sp.z + Math.sin(sp.a) * 1.4); }); return; }
    if (sp.ladd > 0) return; if (sp.mag[n] <= 0) { if (sp.res[n] <= 0) { L.hane(); AV.stor('Slut på krut i ' + v.namn.toLowerCase(), 1); sp.cd = 0.4; byt('revolver'); } else ladda(); return; }
    sp.mag[n]--; sp.cd = v.tid; sp.rek = Math.min(1.6, sp.rek + v.rek); sp.sida = 1 - sp.sida; flT = 0.05; W.skak = Math.max(W.skak, v.rek * 0.22); L[v.ljud](1); AV.stat().skott++;
    var spr = (v.spr + sp.spr * 0.5) * (sp.zoom > 0.5 ? 0.35 : 1), ox = sp.x, oz = sp.z, oy = sp.y + sp.hojd, trf = false;
    W.blixtra(ox + Math.cos(sp.a) * 0.9, oy, oz + Math.sin(sp.a) * 0.9, 1.5 + v.rek);
    P.moln('rok', ox + Math.cos(sp.a) * 1.05 - Math.sin(sp.a) * (n === 'revolver' ? (sp.sida ? 0.2 : -0.2) : 0.12), oy - 0.12, oz + Math.sin(sp.a) * 1.05 + Math.cos(sp.a) * (n === 'revolver' ? (sp.sida ? 0.2 : -0.2) : 0.12), n === 'revolver' ? 3 : 8, Math.cos(sp.a) * 2.2, 0.2, Math.sin(sp.a) * 2.2);
    for (i = 0; i < (v.hagel || 1); i++) { var a = sp.a + (Math.random() - 0.5) * 2 * spr, p = sp.p + (Math.random() - 0.5) * 1.6 * spr; if (kula(ox, oy, oz, a, p, v.skada, i)) trf = true; }
    if (trf) { AV.stat().traffar++; W.traffT = 0.12; }
    if (sp.mag[n] <= 0 && sp.res[n] > 0) setTimeoutSpel(0.25, function () { if (sp.vapen === n) ladda(); });
    W.fiender.forEach(function (e) { if (e.l === 'sover' && !e.dov && Math.hypot(e.x - sp.x, e.z - sp.z) < (o.horsel || 16)) W.vack(e); });
  }
  // en kula: närmaste av fiender, tunnor, hinder
  function kula(x, y, z, a, p, dmg, i) {
    var cp = Math.cos(p), dx = Math.cos(a), dz = Math.sin(a), ty = Math.tan(p), max = W.stopp(x, z, dx, dz, 70, y - 0.25), b = null, bt = max, bh = 0, ass = AV.PEK ? 0.2 : 0.05;
    // höga hinder stoppar, låga stoppar bara om kulan går lågt
    W.fiender.forEach(function (e) { if (e.hp <= 0 || e.l === 'grav' || e.l === 'ger') return; var ex = e.x - x, ez = e.z - z, t = ex * dx + ez * dz; if (t < 0.2 || t > bt + 0.4) return; var s = Math.abs(ex * dz - ez * dx), h = y + ty * t - e.y, H2 = (e.f.hoj < -0.2 ? 1.35 : 1.78) * e.st; if (s < 0.3 * e.st + ass + t * (AV.PEK ? 0.006 : 0.0015) && h > -0.05 && h < H2 + 0.08) { b = e; bt = t; bh = h / e.st; } });
    W.tunnor.forEach(function (t2) { if (t2.borta) return; var ex = t2.x - x, ez = t2.z - z, t = ex * dx + ez * dz; if (t < 0.3 || t > bt + (t2.r || 0.4) + 0.5) return; if (Math.abs(ex * dz - ez * dx) < (t2.r || 0.4) + ass * 0.5 && Math.abs(y + ty * t - o.golv(t2.x, t2.z) - (t2.hm || 0.5)) < (t2.hm || 0.5) + 0.15) { b = t2; bt = t; } });
    if (b && b.f) { var huv = bh > 1.48; W.traff(b, dmg * (huv ? 1.8 : 1), x + dx * bt, y + ty * bt, z + dz * bt, dx, dz, 'du'); if (huv && b.hp <= 0 && !b.d.dod) W.skak = Math.max(W.skak, 0.2); return true; }
    if (b) { tunna(b, dmg); return true; }
    var my = y + ty * max; if (ty < -0.02) { var tg = (o.golv(x + dx * 3, z + dz * 3) - y) / ty; if (tg > 0 && tg < max) { max = tg; my = o.golv(x + dx * tg, z + dz * tg); } }
    if (max < 60 && i < 4) { P.moln('damm', x + dx * (max - 0.1), my, z + dz * (max - 0.1), 3); if (i < 2) P.moln('gnista', x + dx * (max - 0.1), my, z + dz * (max - 0.1), 2); if (i === 0) ljudvid('sten', x + dx * max, z + dz * max, 0.6); }
    return false;
  }
  function tunna(t, dmg) { t.hp = (t.hp === undefined ? 20 : t.hp) - dmg; if (t.hp <= 0 && !t.borta && !t.stubin) t.stubin = 0.05; }
  var tider = []; function setTimeoutSpel(s, f) { tider.push([s, f]); } W.om = setTimeoutSpel;

  // ── vänner ──
  W.van = function (sort, x, z, opt) { var f = F.ny(sort), e = Object.assign({ sort: sort, f: f, x: x, z: z, a: sp.a, v: 0, cd: 1 + Math.random() * 3, l: 'folj', bak: 2.4 + W.vanner.length * 1.7, sid: (W.vanner.length % 2 ? 1 : -1) * 1.2 }, opt || {}); scen.add(f.rot); W.vanner.push(e); return e; };
  var spar = []; function vanSteg(e, dt) {
    var r = { gang: 0, pose: e.f.sort === 'villalba' || e.f.sort === 'arandu' ? 'bar' : 'vila' }, mal = null; e.cd -= dt;
    if (e.l === 'mal') mal = e.mal; else if (e.l === 'folj') { var rest = e.bak; for (var i = spar.length - 1; i > 0; i--) { var d0 = Math.hypot(spar[i][0] - spar[i - 1][0], spar[i][1] - spar[i - 1][1]); rest -= d0; if (rest <= 0) { mal = [spar[i][0] - Math.sin(spar[i][2]) * e.sid * -1, spar[i][1] + Math.cos(spar[i][2]) * e.sid * -1]; break; } } }
    if (mal) { var md = Math.hypot(mal[0] - e.x, mal[1] - e.z); if (md > (e.l === 'mal' ? 0.15 : 0.6)) { ga(e, mal[0], mal[1], e.fart || Math.min(5.8, 1.6 + md * 1.4), dt); r.gang = e.v; } else { e.v *= 0.8; if (e.l === 'folj' && !W.antal()) rikta(e, sp.x, sp.z, dt, 2); if (e.framme) { var fr = e.framme; e.framme = null; fr(); } } }
    if (e.l !== 'mal' && e.cd <= 0 && !e.stilla) { var b = null, m = 26; W.fiender.forEach(function (g) { if (g.hp <= 0 || /sover|grav|ger|reser/.test(g.l)) return; var d = Math.hypot(g.x - e.x, g.z - e.z); if (d < m && W.sikt(e, g, 1.3)) { m = d; b = g; } }); if (b) { e.sikt = b; e.siktT = 0.6; } e.cd = 2.1 + Math.random() * 2.2; }
    if (e.siktT > 0 && e.sikt) { rikta(e, e.sikt.x, e.sikt.z, dt, 9); r.pose = e.f.sort === 'villalba' || e.f.sort === 'arandu' ? 'sikta' : 'pistol'; r.gang = 0; e.siktT -= dt; if (e.siktT <= 0) { var g = e.sikt; e.sikt = null; if (g.hp > 0) { var x = e.x + Math.cos(e.a), z = e.z + Math.sin(e.a); P.moln('rok', x, o.golv(x, z) + 1.4, z, 5, Math.cos(e.a) * 1.6, 0, Math.sin(e.a) * 1.6); ljudvid(e.f.sort === 'villalba' ? 'gevar' : 'revolver', e.x, e.z, 0.45); if (Math.random() < (e.sort === 'villalba' ? 0.6 : 0.38)) W.traff(g, e.sort === 'villalba' ? 38 : 22, g.x, g.y + 1.2, g.z, Math.cos(e.a), Math.sin(e.a), e.sort); } } }
    if (e.pose) r.pose = e.pose; e.y = o.golv(e.x, e.z); if (e.l !== 'mal') { W.putt(e, 0.3); var dx = e.x - sp.x, dz = e.z - sp.z, d = Math.hypot(dx, dz); if (d < 1 && d > 0.01) { e.x = sp.x + dx / d; e.z = sp.z + dz / d; } W.vanner.forEach(function (b2) { if (b2 === e) return; var ex = e.x - b2.x, ez = e.z - b2.z, q = Math.hypot(ex, ez); if (q < 0.9 && q > 0.01) { e.x += ex / q * dt * 1.5; e.z += ez / q * dt * 1.5; } }); }
    e.f.rot.position.set(e.x, e.y, e.z); e.f.rot.rotation.y = -e.a; F.rorelse(e.f, dt, r);
  }

  // ── varje ruta ──
  var I = AV.in, KANS = 0.0021;
  W.steg = function (dt, prat) {
    W.tid += dt; W.siktar = 0; var n = Math.min(1, dt * 60); N.tid.value = AV.tid;
    tider = tider.filter(function (t) { t[0] -= dt; if (t[0] <= 0) { t[1](); return false; } return true; });
    if (W.dod) { W.dodT += dt; sp.hojd += (0.35 - sp.hojd) * Math.min(1, dt * 3); if (W.dodT > 1.5 && !W.klarDod) { W.klarDod = true; AV.forlorat(o.dodText); return; } }
    if (!prat && !W.dod && W.kan) {
      var ks = KANS * (sp.zoom > 0.5 ? 0.45 : 1); sp.a += I.dx * ks; sp.p = kl(sp.p - I.dy * ks, -1.25, 1.25); if (AV.PEK && I.dx === 0) assist(dt);
      var spr = (I.ner.spring || I.ner.spurt || I.spakSpurt) && I.fram > 0.3 && sp.zoom < 0.5, fart = spr ? 5.7 : 3.7 * (sp.zoom > 0.5 ? 0.55 : 1), ca = Math.cos(sp.a), sa = Math.sin(sp.a), mx = (ca * I.fram - sa * I.sid) * fart, mz = (sa * I.fram + ca * I.sid) * fart; sp.vx += (mx - sp.vx) * Math.min(1, dt * 11); sp.vz += (mz - sp.vz) * Math.min(1, dt * 11);
      if (AV.tryckt('v1')) byt('machete'); if (AV.tryckt('v2')) byt('revolver'); if (AV.tryckt('v3')) byt('gevar'); if (AV.tryckt('v4')) byt('bossa'); if (AV.tryckt('nasta') || I.hjul > 0) byt(sp.har[(sp.har.indexOf(sp.vapen) + 1) % sp.har.length]); else if (I.hjul < 0) byt(sp.har[(sp.har.indexOf(sp.vapen) + sp.har.length - 1) % sp.har.length]);
      if (AV.tryckt('ladda')) ladda(); var nyt = I.tryck.skjut; if (nyt || (I.ner.skjut && (sp.vapen === 'revolver' || sp.vapen === 'machete'))) skjut(); sp.zoomMal = I.ner.sikta && VAPEN[sp.vapen].zoom ? 1 : I.ner.sikta ? 0.35 : 0;
    } else { sp.vx *= 0.8; sp.vz *= 0.8; sp.zoomMal = 0; }
    if (W.styr) W.styr(dt);     // banan kan ta över rörelsen (raset)
    else { var p = { x: sp.x + sp.vx * dt, z: sp.z + sp.vz * dt }; W.putt(p, 0.36); sp.x = p.x; sp.z = p.z; }
    var fx = Math.hypot(sp.vx, sp.vz); sp.bob += fx * dt * 2.05; sp.steg += fx * dt; if (sp.steg > (fx > 4.5 ? 2.2 : 1.7)) { sp.steg = 0; L.steg(0.7, o.stegljud); }
    var gy = o.golv(sp.x, sp.z); sp.y += (gy - sp.y) * Math.min(1, dt * 14); if (Math.abs(gy - sp.y) > 2) sp.y = gy;
    if (!spar.length || Math.hypot(spar[spar.length - 1][0] - sp.x, spar[spar.length - 1][1] - sp.z) > 0.6) { spar.push([sp.x, sp.z, sp.a]); if (spar.length > 60) spar.shift(); }
    sp.cd -= dt; sp.byt = Math.min(1, sp.byt + dt * 4); sp.rek *= Math.exp(-dt * 9); sp.zoom += (sp.zoomMal - sp.zoom) * Math.min(1, dt * 10); sp.spr += ((fx * 0.008 + sp.rek * 0.02) - sp.spr) * Math.min(1, dt * 8);
    if (sp.sving) { sp.sving += dt * 3.4; if (sp.sving > 1) sp.sving = 0; }
    if (sp.ladd > 0) { sp.ladd -= dt; if (sp.ladd <= 0) { var v = VAPEN[sp.vapen], t = Math.min(v.mag - sp.mag[sp.vapen], sp.res[sp.vapen]); sp.mag[sp.vapen] += t; sp.res[sp.vapen] -= t; L.klick(); } }
    if (!W.dod && W.tid - sp.sistSkada > 5 && sp.hp < 45) sp.hp = Math.min(45, sp.hp + dt * 5);
    faltT -= dt; if (faltT <= 0) { faltT = 0.45; rakna(); }
    if (!prat) W.fiender.forEach(function (e) { fiendeSteg(e, dt); }); else W.fiender.forEach(function (e) { if (e.hp > 0 && e.f.rot.visible) placera(e, dt, { pose: e.pose }); else if (e.dt < 1.4) { e.dt += dt; placera(e, dt, {}); } });
    W.vanner.forEach(function (e) { vanSteg(e, dt); }); W.tag.forEach(function (e) { tagSteg(e, dt); }); W.tag = W.tag.filter(function (e) { return !e.borta; });
    W.tunnor.forEach(function (t) { if (t.stubin && !t.borta) { t.stubin -= dt; if (Math.random() < 0.5) P.moln('gnista', t.x, o.golv(t.x, t.z) + 0.9, t.z, 1); if (t.stubin <= 0) { t.borta = true; if (t.m) scen.remove(t.m); if (t.hinder) t.hinder.av = true; W.small(t.x, t.z, t.R || 5.2, t.dmg || 150); if (t.vid) t.vid(); } } });
    W.trigg = W.trigg.filter(function (t) { if ((t.nar ? t.nar() : Math.hypot(sp.x - t.x, sp.z - t.z) < t.r) && !prat) { t.fn(); return false; } return true; });
    P.steg(dt); W.blixt *= Math.exp(-dt * 19); blixt.intensity = W.blixt * 4.4 * (o.blixtstyrka || 1); blixt.distance = 14 + W.blixt * 4; W.skak *= Math.exp(-dt * 6); W.rod = Math.max(0, W.rod - dt * 1.3); W.traffT = Math.max(0, (W.traffT || 0) - dt); flT -= dt;
    L.trum = (L.trum || 0) + ((W.antal() && !W.dod ? Math.min(1, 0.45 + W.antal() * 0.12) : 0) - (L.trum || 0)) * Math.min(1, dt * 0.9);
    // kameran och handen
    var bx = Math.cos(sp.bob) * 0.028 * Math.min(1, fx / 3), by = Math.abs(Math.sin(sp.bob)) * 0.045 * Math.min(1, fx / 3), s1 = Math.sin(AV.tid * 51) * W.skak * 0.02, s2 = Math.cos(AV.tid * 43) * W.skak * 0.02; if (!W.egenKam) { kam.position.set(sp.x - Math.sin(sp.a) * bx, sp.y + sp.hojd + by, sp.z + Math.cos(sp.a) * bx); kam.rotation.set(0, 0, 0); kam.rotation.order = 'YXZ'; kam.rotation.y = -sp.a - PI / 2; kam.rotation.x = sp.p + sp.rek * 0.022 + s1; kam.rotation.z = (W.lutning || 0) + s2 + (W.dod ? Math.min(0.9, W.dodT * 0.8) : 0) - bx * 0.12; var fov = (kam.aspect < 1 ? 84 : 70) - (VAPEN[sp.vapen].zoom || 12) * sp.zoom; if (Math.abs(kam.fov - fov) > 0.05) { kam.fov = fov; kam.updateProjectionMatrix(); } }
    handen(dt, fx, bx, by); hudSteg(dt, fx);
  };
  function assist(dt) { var b = null, m = 0.16; W.fiender.forEach(function (e) { if (e.hp <= 0 || /sover|grav|ger/.test(e.l)) return; var dx = e.x - sp.x, dz = e.z - sp.z, d = Math.hypot(dx, dz); if (d > 26) return; var v = AV.vinkel(Math.atan2(dz, dx) - sp.a); if (Math.abs(v) < m && W.sikt(sp, e, 1.3)) { m = Math.abs(v); b = [v, Math.atan2(e.y + 1.15 * e.st - sp.y - sp.hojd, d)]; } }); if (b) { sp.a += b[0] * Math.min(1, dt * 3.2); sp.p += (b[1] - sp.p) * Math.min(1, dt * 2.6); } }
  function handen(dt, fx, bx, by) {
    var v = VAPEN[sp.vapen], ned = (1 - sp.byt) * 0.3 + (sp.ladd > 0 ? Math.sin(kl(1 - sp.ladd / v.ladd, 0, 1) * PI) * 0.15 : 0) + (W.dod || W.goma ? 0.6 : 0), z = sp.zoom, sv = Math.sin(AV.tid * 1.3) * 0.003;
    for (var k in modell) modell[k].forEach(function (m) { m.visible = k === sp.vapen; });
    var by2 = -by * 0.6 + sv, bx2 = bx * 0.8, rl = sp.ladd > 0 ? Math.sin(kl(1 - sp.ladd / v.ladd, 0, 1) * PI) : 0;
    if (sp.vapen === 'revolver') modell.revolver.forEach(function (m, i) { var s = i ? -1 : 1, rk = (sp.sida === i ? sp.rek : sp.rek * 0.15); m.position.set(s * (0.155 - z * 0.05) + bx2, -0.17 + by2 - ned, -0.42 + rk * 0.07); m.rotation.set(rk * 0.45 - rl * 0.8 - (1 - sp.byt) * 0.8, s * 0.07, s * (0.06 + rl * 0.5)); });
    if (sp.vapen === 'gevar') { var m = modell.gevar[0]; m.position.set(AV.mix(0.15, 0, kl(z, 0, 1)) + bx2, AV.mix(-0.175, -0.066, kl(z, 0, 1)) + by2 - ned, AV.mix(-0.36, -0.26, z) + sp.rek * 0.1); m.rotation.set(sp.rek * 0.12 + rl * 0.75 - (1 - sp.byt) * 0.6, 0.035 * (1 - z) + rl * 0.3, -rl * 0.35); }
    if (sp.vapen === 'bossa') { m = modell.bossa[0]; m.position.set(0.14 + bx2, -0.18 + by2 - ned, -0.36 + sp.rek * 0.12); m.rotation.set(sp.rek * 0.16 - rl * 0.75 - (1 - sp.byt) * 0.6, 0.045, rl * 0.25); }
    if (sp.vapen === 'machete') { m = modell.machete[0]; var s = sp.sving || 0, u = s ? Math.sin(Math.min(1, s * 1.35) * PI) : 0; m.position.set(0.2 - u * 0.32 + bx2, -0.19 + by2 - ned + u * 0.1, -0.4 - u * 0.14); m.rotation.set(1.0 - u * 1.35, 0.25 + u * 0.9, -0.25 + u * 1.2); }
    flamma.visible = flT > 0; if (flT > 0) { var r2 = sp.vapen === 'revolver'; flamma.position.set(r2 ? (sp.sida ? -0.155 : 0.155) : 0.14 * (1 - z), r2 ? -0.125 : -0.13 + z * 0.09, r2 ? -0.74 : -1.15); var fs = r2 ? 0.34 : sp.vapen === 'bossa' ? 0.62 : 0.5; flamma.scale.set(fs, fs, 1); flamma.material.rotation = Math.random() * 6; } hb.intensity = flT > 0 ? 7 : 0;
  }
  function hudSteg(dt, fx) {
    AV.matt('hp', sp.hp / 100); var v = VAPEN[sp.vapen], t = v.narstrid ? '<b>&nbsp;</b>' + v.namn : '<b>' + (sp.ladd > 0 ? 'laddar' : sp.mag[sp.vapen]) + '</b>' + v.namn + (isFinite(sp.res[sp.vapen]) ? ', ' + sp.res[sp.vapen] + ' kvar' : ''); if (t !== W.vt) { W.vt = t; $('av-vapen').innerHTML = t; }
    var sk = $('av-sikte'); sk.style.setProperty('--s', Math.round(4 + (sp.spr + (v.spr || 0)) * 420 * (1 - sp.zoom * 0.8)) + 'px'); sk.classList.toggle('traff', W.traffT > 0);
    var m = W.malpunkt; if (!m || W.dod) { punkt.style.display = 'none'; return; } v3.set(m.x, (m.y === undefined ? o.golv(m.x, m.z) + 1.8 : m.y), m.z); var av = Math.hypot(m.x - sp.x, m.z - sp.z); if (av < (m.nar || 3)) { punkt.style.display = 'none'; return; } kam.updateMatrixWorld(); v3.applyMatrix4(kam.matrixWorldInverse.copy(kam.matrixWorld).invert()); var bak = v3.z > 0; v3.applyMatrix4(kam.projectionMatrix); var X = v3.x, Y = v3.y; if (bak) { X = -X; Y = -1; var mm = Math.max(Math.abs(X), 0.01); if (mm < 1) X = X / mm; } X = kl(X, -0.9, 0.9); Y = kl(Y, -0.62, 0.8); punkt.style.display = 'block'; punkt.style.transform = 'translate(' + ((X * 0.5 + 0.5) * AV.R.w).toFixed(0) + 'px,' + ((0.5 - Y * 0.5) * AV.R.h).toFixed(0) + 'px)'; punkt.firstChild.textContent = Math.round(av) + ' m';
  }
  W.rita = function (opt) { vk.aspect = kam.aspect; vk.fov = kam.aspect < 1 ? 86 : 52; vk.updateProjectionMatrix(); P.skala(AV.R.h * AV.R.r.getPixelRatio(), kam.fov); opt = opt || {}; opt.skada = Math.max(W.rod, sp.hp < 40 ? (40 - sp.hp) / 60 : 0); if (!W.egenKam) opt.ovan = { scen: vs, kam: vk }; if (sp.hp < 30) opt.matt = 0.5; AV.rita(scen, kam, opt); };
  W.handljus = function (a, b) { hs.intensity = a; hd.intensity = b; };
  W.start = function () { AV.matare([{ id: 'hp', namn: 'Rojas', farg: 'linear-gradient(90deg,#8c1f14,#e2573a)' }]); AV.sikte(true); AV.hud(true); AV.knappar([{ k: 'skjut', t: 'Skjut', x: 0, y: 4, d: 98, blick: true }, { k: 'nasta', t: 'Vapen', x: 112, y: 0, d: 68 }, { k: 'ladda', t: 'Ladda', x: 96, y: 84, d: 62 }]); if (!AV.PEK && !AV.TEST) { try { var p = $('av-duk').requestPointerLock(); if (p && p.catch) p.catch(function () {}); } catch (e) {} } };
  W.vapenKvar = function () { return { har: sp.har.slice(), res: { gevar: Math.max(12, sp.res.gevar), bossa: Math.max(10, sp.res.bossa) } }; };
  W.riv = function () { W.fiender.concat(W.vanner).forEach(function (e) { e.f.riv(); }); punkt.style.display = 'none'; AV.stadaScen(vs); };
  return W;
};
})();
