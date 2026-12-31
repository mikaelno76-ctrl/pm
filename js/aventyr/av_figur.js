/* Åskstenen – figurer. Tar de detaljerade figurerna från närstriden (elite_melee_3d_figurer.js)
   och bakar var och en till ett enda skelettanimerat objekt, så att många kan vara i bild samtidigt.
   AV.Fig.ny(sort) → { rot, ben, ... }  Figuren tittar längs +X, är i meter och har fötterna på y = 0. */
(function () {
'use strict';
var AV = window.AV, F = AV.Fig = {}, T = window.THREE, EM = window.EliteMelee, H = EM._fig;
H.setThree(T);
var SK = 0.515, LYFT = 2.05, bakat = {}, brusTex = null;
var PI = Math.PI;

function brus() {
  if (brusTex) return brusTex;
  var n = 128, d = new Uint8Array(n * n * 4);
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var a = H.fbm(x / n * 6, y / n * 6, 5, 4, 6), b = H.fbm(x / n * 24, y / n * 24, 9, 2, 24), i = (y * n + x) * 4; d[i] = a * 255; d[i + 1] = b * 255; d[i + 2] = ((x % 4 < 2) !== (y % 4 < 2) ? 170 : 85); d[i + 3] = 255; }
  brusTex = new T.DataTexture(d, n, n, T.RGBAFormat); brusTex.wrapS = brusTex.wrapT = T.RepeatWrapping; brusTex.magFilter = T.LinearFilter; brusTex.minFilter = T.LinearMipmapLinearFilter; brusTex.generateMipmaps = true; brusTex.anisotropy = 4; brusTex.needsUpdate = true; brusTex._delad = true;
  return brusTex;
}
F.brus = brus;
var medel = new Map();
function snitt(tex) {   // en texturs medelfärg i linjär rymd
  if (!tex || !tex.image) return [1, 1, 1]; if (medel.has(tex)) return medel.get(tex);
  var c = document.createElement('canvas'); c.width = c.height = 8; var g = c.getContext('2d'), r = [1, 1, 1];
  try { g.drawImage(tex.image, 0, 0, 8, 8); var d = g.getImageData(0, 0, 8, 8).data, s = [0, 0, 0]; for (var i = 0; i < 256; i += 4) for (var k = 0; k < 3; k++) { var v = d[i + k] / 255; s[k] += tex.encoding === T.sRGBEncoding ? Math.pow(v, 2.2) : v; } r = [s[0] / 64, s[1] / 64, s[2] / 64]; } catch (e) {}
  medel.set(tex, r); return r;
}
// Leder i den ordning benen byggs: [namn, förälder]
function leder(rig, konq) {
  var u = rig.userData, h = function (g) { return g && g.children.filter(function (c) { return c.type === 'Group' && c.children.length; })[0]; };
  var l = [['rot', null, rig]];
  if (konq) l.push(['benV', 'rot', u.cLegs[0]], ['benH', 'rot', u.cLegs[1]], ['knaV', 'benV', u.cKnees[0]], ['knaH', 'benH', u.cKnees[1]], ['bal', 'rot', u.torsoGroup], ['huvud', 'bal', u.headGroup], ['kake', 'huvud', u.jawGroup], ['armF', 'bal', u.leftArmGroup], ['armB', 'bal', u.rightArmGroup]);
  else {
    l.push(['benV', 'rot', u.legs[0]], ['benH', 'rot', u.legs[1]], ['knaV', 'benV', u.knees[0]], ['knaH', 'benH', u.knees[1]], ['rygg', 'rot', u.spineGroup], ['bal', 'rygg', u.torsoGroup], ['huvud', 'bal', u.headGroup], ['armF', 'bal', u.frontArmGroup], ['bagF', 'armF', u.frontElbow], ['armB', 'bal', u.backArmGroup], ['bagB', 'armB', u.backElbow]);
    var wf = h(u.frontElbow), wb = h(u.backElbow); if (wf) l.push(['nav', 'bagF', wf]); if (wb) l.push(['navB', 'bagB', wb]);
  }
  return l;
}
function baka(rig, o) {
  o = o || {};
  var L = leder(rig, o.konq), vilken = new Map(), i;
  L.forEach(function (l, n) { l[2].rotation.set(0, 0, 0); vilken.set(l[2], n); });
  rig.position.set(0, 0, 0); rig.rotation.set(0, o.vand ? PI : 0, 0); rig.scale.set(1, 1, 1); rig.updateMatrixWorld(true);
  var delar = [], tot = 0, m4 = new T.Matrix4(), v = new T.Vector3(), nm = new T.Matrix3();
  rig.traverse(function (m) {
    if (!m.isMesh) return; var led = -1, a = m, dold = false;
    while (a) { if (!a.visible) dold = true; if (led < 0 && vilken.has(a)) led = vilken.get(a); a = a.parent; }
    if (dold || led < 0) return;
    if (o.utan && o.utan(m, rig)) return;
    var mat = Array.isArray(m.material) ? m.material[0] : m.material; if (!mat || mat.visible === false) return;
    var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, n = g.attributes.position.count, ant = m.isInstancedMesh ? m.count : 1;
    var c = mat.color ? mat.color.clone() : new T.Color(1, 1, 1), sn = snitt(mat.map); c.r *= sn[0]; c.g *= sn[1]; c.b *= sn[2];
    var lys = mat.isMeshBasicMaterial ? 1 : 0;
    delar.push({ m: m, g: g, n: n, ant: ant, led: led, c: c, ra: lys ? 1 : (mat.roughness === undefined ? 0.85 : mat.roughness), me: mat.metalness || 0, lys: lys, sten: m.isInstancedMesh });
    tot += n * ant;
  });
  (o.extra || []).forEach(function (x) { var g = x.g.index ? x.g.toNonIndexed() : x.g; delar.push({ x: x, g: g, n: g.attributes.position.count, ant: 1, led: L.findIndex(function (l) { return l[0] === x.led; }), c: x.c, ra: x.ra === undefined ? 0.6 : x.ra, me: x.me || 0, lys: 0 }); tot += g.attributes.position.count; });
  var P = new Float32Array(tot * 3), N = new Float32Array(tot * 3), C = new Float32Array(tot * 3), Y = new Float32Array(tot * 3), SI = new Uint16Array(tot * 4), SW = new Float32Array(tot * 4), p = 0;
  var bpos = L.map(function (l) { return new T.Vector3().setFromMatrixPosition(l[2].matrixWorld).add(new T.Vector3(0, LYFT, 0)).multiplyScalar(SK); });
  bpos[0].set(0, 0, 0);
  var ic = new T.Color(), im = new T.Matrix4();
  delar.forEach(function (d) {
    var pa = d.g.attributes.position, na = d.g.attributes.normal;
    for (var k = 0; k < d.ant; k++) {
      var cr = d.c.r, cg = d.c.g, cb = d.c.b;
      if (!d.x) { m4.copy(d.m.matrixWorld); if (d.m.isInstancedMesh) { d.m.getMatrixAt(k, im); m4.multiply(im); if (d.m.instanceColor) { d.m.getColorAt(k, ic); cr *= ic.r; cg *= ic.g; cb *= ic.b; } } nm.getNormalMatrix(m4); }
      for (var j = 0; j < d.n; j++, p++) {
        v.fromBufferAttribute(pa, j); if (!d.x) { v.applyMatrix4(m4); v.y += LYFT; v.multiplyScalar(SK); } else v.add(bpos[d.led]);
        P[p * 3] = v.x; P[p * 3 + 1] = v.y; P[p * 3 + 2] = v.z; var fx = v.x, fy = v.y, fz = v.z;
        if (na) v.fromBufferAttribute(na, j); else v.set(0, 1, 0); if (!d.x) v.applyMatrix3(nm); v.normalize();
        N[p * 3] = v.x; N[p * 3 + 1] = v.y; N[p * 3 + 2] = v.z;
        var f = o.farg ? o.farg([cr, cg, cb], fx, fy, fz, d) : null;
        C[p * 3] = f ? f[0] : cr; C[p * 3 + 1] = f ? f[1] : cg; C[p * 3 + 2] = f ? f[2] : cb;
        Y[p * 3] = d.ra; Y[p * 3 + 1] = d.me; Y[p * 3 + 2] = d.lys;
        SI[p * 4] = d.led; SW[p * 4] = 1;
      }
    }
  });
  var g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('yta', new T.BufferAttribute(Y, 3));
  g.setAttribute('skinIndex', new T.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(SW, 4));
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 2.2); g._delad = true;
  return { g: g, leder: L.map(function (l) { return [l[0], l[1]]; }), bpos: bpos, tri: tot / 3, konq: !!o.konq };
}
// Ett material med vertexfärger, vävbrus, blod och ögonglöd
F.material = function (o) {
  o = o || {};
  var m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, skinning: o.skinning !== false, envMapIntensity: 0.6 });
  var u = m.userData.u = { tBrus: { value: brus() }, uBlod: { value: 0 }, uLys: { value: 1 }, uVat: { value: 0 }, uTon: { value: new T.Color(1, 1, 1) } };
  m.onBeforeCompile = function (s) {
    for (var k in u) s.uniforms[k] = u[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 yta; varying vec3 vYta; varying vec3 vBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYta=yta; vBind=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tBrus; uniform float uBlod,uLys,uVat; uniform vec3 uTon; varying vec3 vYta; varying vec3 vBind;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec4 b1=texture2D(tBrus,vBind.xy*1.9), b2=texture2D(tBrus,vBind.zy*1.9), b3=texture2D(tBrus,vBind.xy*9.0+vBind.z*4.0); float br=(b1.r+b2.r)*.5; diffuseColor.rgb*=uTon*(.62+.55*br+.3*b3.g*(1.0-vYta.y)); if(vYta.z<.5){ float bl=smoothstep(.6,.66,b1.r*.6+b2.g*.4+uBlod*.24-abs(vBind.y-1.2)*.3)*step(.01,uBlod); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.004,.003),bl*.9); }')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vYta.x-uVat*.45+(br-.5)*.25,.12,1.0);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vYta.y*.8;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vYta.z*diffuseColor.rgb*3.4*uLys;');
  };
  m.customProgramCacheKey = function () { return 'avfig' + (o.skinning !== false); };
  return m;
};

// ═════════ Vapen som sitter i handen (byggda längs −Y, mynningen nedåt i viloläge) ═════════
var C = function (h) { return new T.Color(h).convertSRGBToLinear(); };
var cyl = H.cyl, box = H.box, G = H.G;
F.gevarDelar = function () {
  var tra = C('#5a3418'), stal = C('#6d7278'), mass = C('#b08a3c');
  return [
    { g: G(cyl(0.011, 0.014, 0.92, 9)).tr(0.03, -0.46, 0).g, c: stal, ra: 0.35, me: 1 },
    { g: G(box(0.034, 0.78, 0.036)).tr(0.008, -0.33, 0).g, c: tra, ra: 0.55 },
    { g: G(box(0.05, 0.16, 0.034)).rz(-0.2).tr(-0.005, 0.1, 0).g, c: tra, ra: 0.55 },
    { g: G(box(0.1, 0.3, 0.036)).rz(-0.12).tr(-0.035, 0.29, 0).g, c: tra, ra: 0.55 },
    { g: G(box(0.012, 0.09, 0.05)).tr(-0.09, 0.42, 0).g, c: mass, ra: 0.4, me: 1 },
    { g: G(box(0.022, 0.1, 0.008)).tr(0.018, 0.02, 0.021).g, c: stal, ra: 0.4, me: 1 },
    { g: G(box(0.026, 0.011, 0.008)).rz(0.6).tr(0.042, 0.04, 0.02).g, c: stal, ra: 0.4, me: 1 },
    { g: G(new T.TorusGeometry(0.03, 0.004, 5, 10, PI)).rz(PI / 2).tr(-0.012, 0.03, 0).g, c: mass, ra: 0.4, me: 1 },
    { g: G(cyl(0.017, 0.017, 0.014, 8)).tr(0.028, -0.36, 0).g, c: mass, ra: 0.4, me: 1 }, { g: G(cyl(0.017, 0.017, 0.014, 8)).tr(0.028, -0.66, 0).g, c: mass, ra: 0.4, me: 1 }
  ];
};
F.bajonett = function () { return [{ g: G(new T.ConeGeometry(0.012, 0.42, 4)).rx(PI).tr(0.052, -1.12, 0).g, c: C('#b8bec4'), ra: 0.25, me: 1 }]; };
F.revolverDelar = function () {
  var stal = C('#4c5157'), tra = C('#4a2814'), mass = C('#c39a45');
  return [
    { g: G(cyl(0.0085, 0.0095, 0.17, 10)).tr(0.032, -0.155, 0).g, c: stal, ra: 0.3, me: 1 }, { g: G(box(0.012, 0.15, 0.012)).tr(0.018, -0.14, 0).g, c: stal, ra: 0.35, me: 1 },
    { g: G(cyl(0.021, 0.021, 0.05, 12)).tr(0.022, -0.045, 0).g, c: stal, ra: 0.32, me: 1 }, { g: G(box(0.052, 0.012, 0.02)).tr(0.016, -0.074, 0).g, c: mass, ra: 0.35, me: 1 },
    { g: G(box(0.05, 0.03, 0.02)).tr(0.014, -0.008, 0).g, c: mass, ra: 0.35, me: 1 }, { g: G(box(0.016, 0.022, 0.008)).rz(0.5).tr(0.05, 0.012, 0).g, c: stal, ra: 0.35, me: 1 },
    { g: G(new T.TorusGeometry(0.017, 0.003, 5, 10)).tr(-0.014, -0.03, 0).g, c: mass, ra: 0.35, me: 1 },
    { g: G(box(0.036, 0.04, 0.024)).rz(0.35).tr(-0.012, 0.012, 0).g, c: tra, ra: 0.5 }, { g: G(box(0.034, 0.05, 0.027)).rz(0.9).tr(-0.042, 0.03, 0).g, c: tra, ra: 0.5 }, { g: G(box(0.006, 0.01, 0.004)).tr(0.043, -0.235, 0).g, c: mass, ra: 0.4, me: 1 }
  ];
};
F.bossaDelar = function () {
  var tra = C('#3d2010'), stal = C('#50555b'), mass = C('#a8833a'), l = [];
  [-1, 1].forEach(function (s) { l.push({ g: G(cyl(0.017, 0.02, 0.66, 12)).tr(0.03, -0.36, s * 0.0185).g, c: stal, ra: 0.33, me: 1 }, { g: G(cyl(0.0125, 0.0125, 0.01, 10)).tr(0.03, -0.692, s * 0.0185).g, c: C('#050505'), ra: 1 }, { g: G(box(0.026, 0.011, 0.008)).rz(0.6).tr(0.056, 0.03, s * 0.018).g, c: stal, ra: 0.35, me: 1 }); });
  l.push({ g: G(box(0.012, 0.6, 0.012)).tr(0.05, -0.36, 0).g, c: stal, ra: 0.35, me: 1 }, { g: G(box(0.05, 0.3, 0.06)).tr(-0.002, -0.2, 0).g, c: tra, ra: 0.5 }, { g: G(box(0.05, 0.085, 0.052)).tr(0.018, -0.01, 0).g, c: mass, ra: 0.38, me: 1 },
    { g: G(box(0.055, 0.17, 0.045)).rz(-0.25).tr(-0.012, 0.11, 0).g, c: tra, ra: 0.5 }, { g: G(box(0.12, 0.24, 0.048)).rz(-0.14).tr(-0.055, 0.28, 0).g, c: tra, ra: 0.5 }, { g: G(new T.TorusGeometry(0.03, 0.004, 5, 10, PI)).rz(PI / 2).tr(-0.028, 0.02, 0).g, c: mass, ra: 0.4, me: 1 });
  return l;
};
// Gómez "kniv": en facón i överstorlek
F.faconDelar = function (L) {
  L = L || 0.86; var s = new T.Shape(); s.moveTo(0.02, 0); s.lineTo(0.042, -0.1); s.lineTo(0.046, -L * 0.72); s.quadraticCurveTo(0.04, -L * 0.94, 0.0, -L); s.quadraticCurveTo(-0.022, -L * 0.85, -0.026, -L * 0.6); s.lineTo(-0.026, 0); s.closePath();
  var g = new T.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.004, bevelSegments: 1, steps: 1 }).translate(0, -0.07, -0.003);
  return [{ g: g, c: C('#d5dbe0'), ra: 0.18, me: 1 }, { g: G(box(0.15, 0.018, 0.03)).tr(0.005, -0.065, 0).g, c: C('#d8d2c0'), ra: 0.3, me: 1 }, { g: G(cyl(0.015, 0.018, 0.15, 10)).tr(0, 0.02, 0).g, c: C('#d8d2c0'), ra: 0.35, me: 1 }, { g: G(H.sph(0.024, 10, 8)).tr(0, 0.1, 0).g, c: C('#c9a24a'), ra: 0.3, me: 1 }];
};
F.sabelDelar = function (L) { L = L || 0.82; var s = new T.Shape(), i, n = 12; for (i = 0; i <= n; i++) { var u = i / n; s[i ? 'lineTo' : 'moveTo'](0.012 + 0.09 * u * u, -u * L); } for (i = n; i >= 0; i--) { u = i / n; s.lineTo(-0.016 * (1 - u * u * u) + 0.09 * u * u, -u * L); } s.closePath();
  return [{ g: new T.ExtrudeGeometry(s, { depth: 0.005, bevelEnabled: false, steps: 1 }).translate(0, -0.07, -0.0025), c: C('#c9ced3'), ra: 0.22, me: 1 }, { g: G(box(0.09, 0.014, 0.04)).tr(0, -0.06, 0).g, c: C('#c39a45'), ra: 0.35, me: 1 }, { g: G(new T.TorusGeometry(0.055, 0.005, 5, 12, PI)).rz(-PI / 2).sc(0.7, 1, 1).tr(0.01, 0, 0).g, c: C('#c39a45'), ra: 0.35, me: 1 }, { g: G(cyl(0.013, 0.015, 0.12, 8)).g, c: C('#241409'), ra: 0.7 }]; };
function pa(led, l) { return l.map(function (x) { return Object.assign({ led: led }, x); }); }
F.delar = function (l) {   // slå ihop vapendelar till en fristående mesh (för vapnet i förstaperson)
  var tot = 0; l = l.map(function (x) { var g = x.g.index ? x.g.toNonIndexed() : x.g; tot += g.attributes.position.count; return Object.assign({}, x, { g: g }); });
  var P = new Float32Array(tot * 3), N = new Float32Array(tot * 3), K = new Float32Array(tot * 3), Y = new Float32Array(tot * 3), p = 0;
  l.forEach(function (d) { var n = d.g.attributes.position.count; P.set(d.g.attributes.position.array, p * 3); N.set(d.g.attributes.normal.array, p * 3); for (var i = 0; i < n; i++) { K[(p + i) * 3] = d.c.r; K[(p + i) * 3 + 1] = d.c.g; K[(p + i) * 3 + 2] = d.c.b; Y[(p + i) * 3] = d.ra === undefined ? 0.6 : d.ra; Y[(p + i) * 3 + 1] = d.me || 0; Y[(p + i) * 3 + 2] = d.lys || 0; } p += n; });
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); g.setAttribute('yta', new T.BufferAttribute(Y, 3));
  return g;
};

// ═════════ Sorterna ═════════
function rigg(roll, hjalte, nation) { var e = EM.enemy; EM.enemy = { nation: nation || 'bra' }; var r = EM.createSculptedHumanoid3D(T, roll, hjalte); EM.enemy = e; return r; }
function utanVapen(m, rig) { var a = m; while (a) { if (a === rig.userData.weaponGroup) return true; a = a.parent; } return false; }
var SORT = {
  jagare: function () { return baka(rigg('soldier', true, 'bra'), { utan: utanVapen, extra: pa('nav', F.gevarDelar().concat(F.bajonett())) }); },
  sabel: function () { return baka(rigg('soldier', true, 'bra'), { utan: utanVapen, extra: pa('nav', F.sabelDelar()) }); },
  kapten: function () { return baka(rigg('rojas', true), { utan: utanVapen, extra: pa('nav', F.sabelDelar(0.9)).concat(pa('navB', F.revolverDelar())), farg: function (c, x, y) { return c[2] > c[0] * 1.15 && y > 0.75 ? [0.030, 0.062, 0.022] : (c[2] > c[0] * 1.05 && y <= 0.9 ? [0.55, 0.5, 0.4] : c); } }); },
  konq: function () { return baka(EM.createUndeadConquistador3D(T), { konq: true, vand: true }); },
  konqKapten: function () { return baka(EM.createUndeadConquistador3D(T), { konq: true, vand: true, farg: function (c, x, y, z, d) { return d.me > 0.3 ? [c[0] * 0.6 + 0.35, c[1] * 0.6 + 0.2, c[2] * 0.4 + 0.03] : [c[0] * 0.8, c[1] * 0.78, c[2] * 0.75]; } }); },
  ava: function () {
    var p = C('#c07a2c'), m = C('#120a06'), v = C('#d8c3a0');
    return baka(rigg('lobizon', true), { farg: function (c, x, y, z, d) { if (d.lys || d.ra < 0.4) return c; var a = Math.atan2(z, x), n = H.vnoise(a * 3.1 + 20, y * 9, 3), k = H.vnoise(a * 7 + 9, y * 21, 8), r = n > 0.62 && n < 0.8 ? m : p, l = 0.55 + k * 0.7; if (x > 0.1 && y > 0.8 && y < 1.35 && Math.abs(z) < 0.12) r = v; return [r.r * l, r.g * l, r.b * l]; } });
  }
};
['rojas', 'bloom', 'gomez', 'villalba', 'arandu', 'takeda'].forEach(function (k) { SORT[k] = function () { return baka(rigg(k, true), { utan: utanVapen, extra: k === 'villalba' ? pa('nav', F.gevarDelar()) : k === 'arandu' ? pa('nav', F.bossaDelar()) : k === 'takeda' ? pa('nav', F.sabelDelar(0.95)) : [] }); }; });
SORT.gomezSim = function () { return baka(rigg('gomez', true), { utan: utanVapen }); };
var gm = null; function glodmat() { if (!gm) { var c = document.createElement('canvas'); c.width = c.height = 32; var g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,190,120,1)'); q.addColorStop(.25, 'rgba(255,60,20,.75)'); q.addColorStop(1, 'rgba(255,20,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); var t = new T.CanvasTexture(c); t._delad = true; gm = new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: new T.Color(1.1, 0.9, 0.8) }); gm._delad = true; } return gm; }
var rg = null; function rund() { if (!rg) { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); var t = new T.CanvasTexture(c); t._delad = true; var ge = new T.PlaneGeometry(1.25, 1.25).rotateX(-PI / 2); ge._delad = true; var ma = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); ma._delad = true; rg = [ge, ma]; } var e = new T.Mesh(rg[0], rg[1]); e.position.y = 0.04; return e; }
F.baka = function (sort) { return bakat[sort] || (bakat[sort] = SORT[sort]()); };
F.ny = function (sort) {
  var b = F.baka(sort), ben = {}, alla = [];
  b.leder.forEach(function (l, i) { var k = new T.Bone(); k.name = l[0]; if (l[1]) { ben[l[1]].add(k); k.position.copy(b.bpos[i]).sub(b.bpos[b.leder.findIndex(function (x) { return x[0] === l[1]; })]); } ben[l[0]] = k; alla.push(k); });
  var mat = F.material(), m = new T.SkinnedMesh(b.g, mat), yttre = new T.Group();
  m.add(ben.rot); m.updateMatrixWorld(true); m.bind(new T.Skeleton(alla)); m.castShadow = AV.R.kval >= 2; m.receiveShadow = true;
  yttre.add(m); if (AV.R.kval < 2) yttre.add(rund());   // telefoner får en enkel rund skugga i stället
  if (b.konq) [-1, 1].forEach(function (s) { var g = new T.Sprite(glodmat()); g.position.set(0.078, 0.066, s * 0.026); g.scale.setScalar(0.055); ben.huvud.add(g); });
  var hoft = ben.benV.position.y;
  return { sort: sort, rot: yttre, mesh: m, ben: ben, u: mat.userData.u, konq: b.konq, tid: Math.random() * 10, fas: 0, fall: 0, hoft: hoft, riv: function () { m.skeleton.dispose(); mat.dispose(); if (yttre.parent) yttre.parent.remove(yttre); } };
};

// ═════════ Rörelser ═════════
// Varje ruta: F.rorelse(fig, dt, { gang (m/s), pose, k (0–1 inom posen), sikte (höjdvinkel) })
var TAU = PI * 2;
function mot(b, k, z, x, y) { if (!b) return; var r = b.rotation; r.z += (z - r.z) * k; r.x += ((x || 0) - r.x) * k; r.y += ((y || 0) - r.y) * k; }
F.rorelse = function (f, dt, o) {
  o = o || {}; var b = f.ben, k = 1 - Math.exp(-dt * (o.snabb || 13)), g = o.gang || 0, t = (f.tid += dt), p = o.pose || 'vila', s = Math.sin;
  f.fas += dt * (2.6 + Math.abs(g) * 1.75) * (g < 0 ? -1 : 1) * (Math.abs(g) > 0.05 ? 1 : 0);
  var a = Math.min(1, Math.abs(g) / 2.2), sv = a * (0.42 + Math.min(0.32, Math.abs(g) * 0.06)), f1 = s(f.fas), f2 = Math.cos(f.fas), hoj = 0, ky = 0;
  var bv = f1 * sv, bh = -f1 * sv, kv = -Math.max(0, f2) * sv * 1.7 - 0.06, kh = -Math.max(0, -f2) * sv * 1.7 - 0.06;
  var lut = -Math.min(0.24, Math.abs(g) * 0.045);
  if (f.konq) {
    var steg = p === 'hugg' ? o.k : 0;
    mot(b.benV, k, bv, 0); mot(b.benH, k, bh, 0); mot(b.knaV, k, kv); mot(b.knaH, k, kh);
    mot(b.bal, k, lut * 1.4 + s(t * 1.3) * 0.03 + (p === 'hugg' ? (o.k < 0.55 ? 0.18 : -0.42) : 0), f1 * 0.05 * a + s(t * 0.9) * 0.03);
    mot(b.huvud, k, 0.1 + s(t * 1.7) * 0.05, s(t * 0.8) * 0.12); b.kake.rotation.z = -Math.max(0, s(t * 3)) * 0.22 - (p === 'hugg' ? 0.3 : 0);
    if (p === 'hugg') mot(b.armF, o.k < 0.55 ? k : 1 - Math.exp(-dt * 26), o.k < 0.55 ? 2.1 : -0.35); else if (p === 'skjut') mot(b.armF, k, 0.62); else mot(b.armF, k, 0.15 + s(t * 1.4) * 0.05);
    mot(b.armB, k, p === 'grip' ? 0.9 : 0.35 + f1 * 0.2 * a);
    if (p === 'res') { hoj = -1.75 * (1 - o.k); mot(b.armF, 1, 2.0 - o.k * 1.8); mot(b.armB, 1, 1.6 - o.k * 1.2); mot(b.bal, 1, -0.7 * (1 - o.k)); }
  } else {
    var fa = -f1 * sv * 0.8, ba = f1 * sv * 0.8, fe = 0.35 + a * 0.5, be = 0.35 + a * 0.5, ry = 0, hu = 0, fx = 0.06, bx = -0.06, by = 0;
    if (p === 'bar') { fa = 0.5; fe = 1.05; ba = 0.75; be = 0.75; bx = 0.34; fx = -0.12; }                                    // gevär i händerna
    if (p === 'sikta' || p === 'skjut') { var rk = p === 'skjut' ? Math.max(0, 1 - o.k * 4) : 0; fa = 1.02 + rk * 0.16; fe = 0.58 + (o.sikte || 0); ba = 1.32 + rk * 0.12; be = 0.16 + (o.sikte || 0); bx = 0.42; fx = -0.05; ry = 0.1 + rk * 0.1; hu = -0.12; by = 0; }
    if (p === 'ladda') { fa = 0.42; fe = 1.65; ba = 0.8 + s(t * 7) * 0.35; be = 1.45 + s(t * 7) * 0.3; bx = 0.25; hu = -0.32; }
    if (p === 'pistol') { fa = 0.25; fe = 0.5; ba = 1.5; be = 0.08 + (o.sikte || 0); bx = 0.1; }
    if (p === 'hugg') { if (o.k < 0.45) { fa = 2.7; fe = 0.7; ry = 0.24; } else { fa = 0.45; fe = 0.12; ry = -0.38; } ba = 0.5; be = 0.8; }
    if (p === 'sitt') { bv = 1.45; bh = 1.35; kv = -1.5; kh = -1.35; hoj = -0.4; fa = 0.65; ba = 0.7; fe = be = 0.7; ry = -0.18; bv += s(t * 0.7) * 0.02; }
    if (p === 'huk') { bv = 1.35; bh = 0.25; kv = -1.6; kh = -1.75; hoj = -0.4; }
    if (p === 'knuffa') { fa = ba = 1.45; fe = be = 0.12; ry = -0.55; hu = 0.35; }
    if (p === 'klo') { var h = o.k; fa = h < 0.5 ? 2.5 : 0.5; ba = h < 0.5 ? 1.1 : 1.9; fe = be = 0.35; ry = h < 0.5 ? 0.15 : -0.4; }
    if (p === 'smyg') { ry = -0.55; hu = 0.4; fa = ba = 0.75; fe = be = 0.6; bv += 0.35; bh += 0.35; kv -= 0.6; kh -= 0.6; hoj = -0.12; }
    if (p === 'upp') { fa = ba = 2.75; fe = be = 0.3; }
    if (p === 'vink') { fa = 2.6 + s(t * 9) * 0.25; fe = 0.4; }
    if (p === 'hang') { var hp = o.k * TAU; fa = 2.95 + s(hp) * 0.32; ba = 2.95 - s(hp) * 0.32; fe = 0.12 + Math.max(0, Math.cos(hp)) * 0.5; be = 0.12 + Math.max(0, -Math.cos(hp)) * 0.5; bv = 0.25 + s(hp) * 0.25; bh = 0.25 - s(hp) * 0.25; kv = kh = -0.6; hu = 0.25; ry = s(hp) * 0.05; }
    if (p === 'crawl') { var c = o.k * TAU; b.armF.rotation.set(0.16, 0, -c); b.armB.rotation.set(-0.16, 0, -c - PI); fe = 0.1 + Math.max(0, s(c)) * 0.75; be = 0.1 + Math.max(0, -s(c)) * 0.75; bv = s(t * 11) * 0.2; bh = -bv; kv = -0.15 - Math.max(0, s(t * 11)) * 0.2; kh = -0.15 - Math.max(0, -s(t * 11)) * 0.2; ry = 0.16; hu = 0.55; mot(b.rygg, k, ry, 0, 0); b.rygg.rotation.y = s(c) * 0.22; mot(b.huvud, k, hu, 0, s(c) * 0.3); }
    if (p === 'dyk') { var d = o.k * TAU, u = s(d); fa = ba = u > 0 ? 2.95 : 1.2; fx = u > 0 ? 0.05 : 0.75; bx = -fx; fe = be = u > 0 ? 0.05 : 0.4; bv = bh = 0.12 - u * 0.25; kv = kh = -0.4 + u * 0.35; ry = 0.06; hu = 0.5; mot(b.rygg, k, ry); mot(b.huvud, k, hu); }
    if (p === 'kniv') { fa = o.k < 0.4 ? 2.9 : 1.1; fe = 0.2; ba = 1.6; be = 0.3; ry = 0.1; hu = 0.4; }
    mot(b.benV, k, bv, -0.03); mot(b.benH, k, bh, 0.03); mot(b.knaV, k, kv); mot(b.knaH, k, kh);
    if (p !== 'crawl') { mot(b.armF, k, fa + s(t * 1.6) * 0.015, fx, 0); mot(b.armB, k, ba - s(t * 1.6) * 0.015, bx, by); }
    mot(b.bagF, k, fe); mot(b.bagB, k, be);
    if (p !== 'crawl' && p !== 'dyk') { mot(b.rygg, k, lut + ry + s(t * 1.6) * 0.012, f1 * 0.03 * a, f1 * 0.1 * a * (p === 'vila' ? 1 : 0.3)); mot(b.huvud, k, hu - lut * 0.6, 0, s(t * 0.45 + f.fas * 0.1) * 0.18 * (p === 'vila' ? 1 : 0)); }
  }
  if (o.ryck) { b.bal.rotation.z += o.ryck * 0.5; }
  hoj += Math.abs(f2) * 0.035 * a - 0.02 * a;
  f.hoj = (f.hoj || 0) + (hoj - (f.hoj || 0)) * (p === 'res' ? 1 : k); b.rot.position.y = f.hoj;
  // fall: 0 stående, 1 liggande. riktning +1 bakåt, −1 framåt
  if (f.faller) { f.fall = Math.min(1, f.fall + dt * 2.1); var e = f.fall * f.fall; b.rot.rotation.z = f.faller * e * (PI / 2) * 0.97; b.rot.position.y = f.hoj + 0.17 * e; b.rot.rotation.x = e * (f.snurr || 0); mot(b.armF, k, 1.2 * f.faller, 0.5); mot(b.armB, k, 0.9 * f.faller, -0.6); mot(b.benV, k, 0.3); mot(b.knaV, k, -0.5); }
};
})();
