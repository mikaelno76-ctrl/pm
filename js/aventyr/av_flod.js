/* Åskstenen – moment 1: floden. Grafik och regi. Reglerna finns i av_flod_logik.js. */
(function () {
'use strict';
var AV = window.AV, T = window.THREE, FL = AV.FlodLogik, F = AV.Fig, N = AV.Natur, H = window.EliteMelee._fig, C = N.C, PI = Math.PI, TAU = PI * 2;
var M = AV.MOMENT.flod = { id: 'flod', pekarlas: false, vanster: 'kniv', hoger: 'dyk' }, S, scen, kam, vat, lag, P, gomez, kniv1, kniv2, kajer, fisk, faglar, stockar, rep, himmel, sol, L, spegel, fas, ft, ks = {}, skak = 0, plask = 0, under = 0, simT = 0, rodd = 0, stenar, team, dimma, bubT = 0, skadeT = 0;
var SOL = new T.Vector3(-0.5, 0.2, -0.84).normalize(), DIMF = C('#b98a62'), DIMU = C('#2f3a1c');
var L0 = FL.L;
function botten(x, z) { var d = -z, a = AV.mjuk(-1.5, 9, d), b = AV.mjuk(-1.5, 9, L0 - d), n = H.fbm(x * 0.12 + 40, z * 0.12 + 40, 3, 3, 0); var y = -3.7 * Math.min(a, b) - n * 0.8 * Math.min(a, b) + 0.55; if (d < 0) y += Math.min(3, -d * 0.09) * (0.6 + n); if (d > L0) y += Math.min(5, (d - L0) * 0.16) * (0.6 + n); return y; }

// ═════════ Vattnet ═════════
function byggVatten() {
  var vt = N.yta('vatten', 256, 256, function (u, v) { var h = H.fbm(u * 5, v * 5, 71, 4, 5) * 0.8 + H.fbm(u * 14, v * 14, 72, 3, 14) * 0.3; return [128, 128, 128, h]; }, 5);
  var m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, extensions: { derivatives: true }, uniforms: {
    tN: { value: vt.n }, uTid: N.tid, sol: { value: SOL }, dimf: { value: DIMF }, zen: { value: C('#4a6f9c') }, hor: { value: C('#d98e58') }, skog: { value: C('#1d2413') }, tS: { value: null }, uS: { value: 0 }, mS: { value: new T.Matrix4() }, stim: { value: S.stim.map(function () { return new T.Vector4(); }) }, sten: { value: S.sten.map(function (s) { return new T.Vector3(s.x, s.z, s.r); }) }, sim: { value: new T.Vector4() } },
    vertexShader: 'varying vec3 w; varying vec4 sp; uniform mat4 mS; uniform float uTid; void main(){ vec4 p=modelMatrix*vec4(position,1.); p.y+=sin(p.x*.35-uTid*1.1+p.z*.2)*.035+sin(p.x*.9+p.z*.7-uTid*1.9)*.02; w=p.xyz; sp=mS*p; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: [
      'varying vec3 w; varying vec4 sp; uniform sampler2D tN,tS; uniform float uTid,uS; uniform vec3 sol,dimf,zen,hor,skog; uniform vec4 stim[' + S.stim.length + ']; uniform vec3 sten[' + S.sten.length + ']; uniform vec4 sim;',
      'vec3 himl(vec3 r){ float y=max(r.y,0.); vec3 c=mix(hor,zen,pow(smoothstep(0.,.7,y),.6)); float s=max(dot(r,sol),0.); c+=vec3(1.,.55,.2)*(pow(s,6.)*.35+pow(s,60.)*.7); float tr=smoothstep(.13,.05,y+.03*sin(r.x*31.)*sin(r.x*13.+1.)); return mix(c,skog,tr*.93); }',
      'void main(){ float d=-w.z; float mitt=exp(-pow((d-50.)/21.,2.)); float v=.35+1.15*mitt; vec2 p=w.xz;',
      ' vec3 a=texture2D(tN,p*.055-vec2(uTid*.03*v,0.)).xyz*2.-1.; vec3 b=texture2D(tN,p*.15+vec2(-uTid*.075*v,uTid*.012)).xyz*2.-1.; vec3 c=texture2D(tN,p.yx*.43+vec2(uTid*.02,-uTid*.19*v)).xyz*2.-1.;',
      ' vec2 n=a.xy*.5+b.xy*.42+c.xy*.22; float skum=0., kok=0.;',
      ' for(int i=0;i<' + S.stim.length + ';i++){ float q=length(p-stim[i].xy)/stim[i].z; float k=smoothstep(1.05,.35,q)*stim[i].w; vec2 z=texture2D(tN,p*.9+vec2(uTid*1.3,-uTid*1.1)).xy*2.-1.; vec2 z2=texture2D(tN,p*1.7-vec2(uTid*1.7,uTid*.9)).xy*2.-1.; n+=(z+z2)*k*2.6; kok=max(kok,k); skum+=k*(smoothstep(.10,.42,abs(z.x)+abs(z2.y))*1.2+.26); }',
      ' for(int i=0;i<' + S.sten.length + ';i++){ vec2 q=p-sten[i].xy; float r=length(q); float rk=smoothstep(sten[i].z+1.1,sten[i].z*.9,r); float sv=smoothstep(sten[i].z*1.2,.0,abs(q.y)-q.x*.06)*smoothstep(0.,1.,q.x)*smoothstep(11.,2.,q.x); float z=texture2D(tN,vec2(p.x*.35-uTid*.5,p.y*.6)).x; skum+=(rk*1.1+sv*.55)*smoothstep(.42,.72,z+rk*.2); }',
      ' vec2 q=p-sim.xy; float r=length(q); n+=normalize(q+.001)*sin(r*5.-uTid*7.)*exp(-r*.55)*.35*sim.z; skum+=smoothstep(1.5,.2,r)*sim.z*smoothstep(.5,.8,texture2D(tN,p*.8-uTid*.4).x)*.8;',
      ' vec3 N2=normalize(vec3(n.x,2.5,n.y)); vec3 V=cameraPosition-w; float av=length(V); V/=av; float dag=clamp(1.-av*.004,.2,1.); N2=normalize(mix(vec3(0.,1.,0.),N2,dag));',
      ' vec3 f; float al;',
      ' if(cameraPosition.y>w.y){ float fr=.03+.97*pow(1.-max(dot(N2,V),0.),4.2); vec3 R=reflect(-V,N2); R.y=abs(R.y); vec3 sk=himl(R); if(uS>.5){ vec2 u2=sp.xy/sp.w+N2.xz*vec2(.12,.05); vec3 rf=texture2D(tS,u2).rgb; sk=mix(sk,rf,.82); }',
      '  vec3 dj=mix(vec3(.052,.050,.020),vec3(.082,.070,.028),b.x*.5+.5); float ljusk=max(dot(N2,normalize(sol+vec3(0.,.35,0.))),0.); dj*=.6+ljusk*.8; f=mix(dj,sk,fr); float sp2=pow(max(dot(N2,normalize(V+sol)),0.),240.); f+=vec3(1.,.66,.32)*sp2*2.4; f=mix(f,vec3(.78,.68,.52),clamp(skum,0.,1.)*.75); al=mix(.86,1.,fr); al=max(al,skum); }',
      ' else { float up=max(-dot(V,vec3(0.,1.,0.)),0.); vec3 Q=refract(-V,-N2,1.33); float win=smoothstep(.0,.2,dot(Q,Q)); f=mix(vec3(.05,.065,.022),vec3(1.1,.78,.40)*(.45+.8*pow(up,2.)),win*(.35+.65*up)); f+=vec3(.9,.8,.5)*clamp(skum,0.,1.)*.12; f*=1.-kok*.5; al=.96; }',
      ' if(cameraPosition.y>w.y){ float fg=1.-exp(-pow(av*.0072,2.)); f=mix(f,dimf,fg); } else f=mix(f,vec3(' + [DIMU.r, DIMU.g, DIMU.b].map(function (v) { return v.toFixed(4); }).join(',') + '),1.-exp(-av*.1));',
      ' gl_FragColor=vec4(f,al); \n#include <tonemapping_fragment>\n#include <encodings_fragment>\n }'].join('\n') });
  vat = new T.Mesh(new T.PlaneGeometry(320, 170, 130, 70).rotateX(-PI / 2), m); vat.position.set(6, 0, -L0 / 2 - 4); vat.renderOrder = 2; scen.add(vat);
}
// Speglingen: scenen en gång till, underifrån
function ritaSpegling() {
  var sp = AV.spec().spegel && kam.position.y > 0.1; vat.material.uniforms.uS.value = sp ? 1 : 0; if (!sp) return;
  if (!spegel) { spegel = { mal: new T.WebGLRenderTarget(AV.R.kval > 2 ? 1024 : 640, AV.R.kval > 2 ? 576 : 360, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: AV.R.r.capabilities.isWebGL2 ? T.HalfFloatType : T.UnsignedByteType }), k: new T.PerspectiveCamera(), plan: new T.Plane(new T.Vector3(0, 1, 0), 0.02) }; }
  var k = spegel.k, d = new T.Vector3(); kam.updateMatrixWorld(); kam.getWorldDirection(d);
  k.position.set(kam.position.x, -kam.position.y, kam.position.z); k.up.set(0, -1, 0); k.lookAt(kam.position.x + d.x, -kam.position.y - d.y, kam.position.z + d.z); k.projectionMatrix.copy(kam.projectionMatrix); k.updateMatrixWorld(); k.matrixWorldInverse.copy(k.matrixWorld).invert();
  var m = vat.material.uniforms.mS.value; m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); m.multiply(k.projectionMatrix).multiply(k.matrixWorldInverse);
  var r = AV.R.r, sk = r.shadowMap.autoUpdate; vat.visible = false; P.dolj(true); r.shadowMap.autoUpdate = false; r.clippingPlanes = [spegel.plan]; r.toneMapping = T.NoToneMapping; r.outputEncoding = T.LinearEncoding; r.setRenderTarget(spegel.mal); r.clear(); r.render(scen, k); r.setRenderTarget(null); r.clippingPlanes = []; r.shadowMap.autoUpdate = sk; vat.visible = true; P.dolj(false);
  vat.material.uniforms.tS.value = spegel.mal.texture;
}

// ═════════ Kajmanen ═════════
var kajDel = null;
function kajmanDelar() {
  if (kajDel) return kajDel;
  var G = H.G, rygg = C('#23260f'), sida = C('#3a3b20'), buk = C('#8d8455'), mork = C('#16170d'), i;
  function kropp(pts, sy) { return G(H.lathe(pts, 14)).rz(PI / 2).sc(1, sy, 1).g; }      // längs −X … +X
  function fj(l, x0, x1, n, r) { for (var k = 0; k < n; k++) { var u = k / (n - 1), x = x0 + (x1 - x0) * u; [-1, 0, 1].forEach(function (z) { l.push({ g: G(new T.ConeGeometry(.026, .06, 4)).tr(x, r(u) * (z ? .9 : 1) + .012, z * .062).g, c: mork, ra: .5 }); }); } }
  var b = [{ g: kropp([[0, -.62], [.1, -.6], [.17, -.4], [.21, -.05], [.2, .3], [.14, .56], [0, .6]], .62), c: sida, ra: .45 }, { g: G(kropp([[0, -.6], [.15, -.4], [.185, 0], [.17, .3], [0, .55]], .5)).tr(0, .025, 0).g, c: rygg, ra: .5 }, { g: G(kropp([[0, -.55], [.15, -.35], [.18, 0], [.16, .3], [0, .5]], .5)).tr(0, -.03, 0).g, c: buk, ra: .4 }];
  fj(b, -.5, .5, 9, function (u) { return .06 + .07 * Math.sin(u * PI); });
  [[.32, 1], [.32, -1], [-.38, 1], [-.38, -1]].forEach(function (p) { b.push({ g: G(H.limb(.24, .055, .03)).rx(p[1] * -1.15).tr(p[0], -.03, p[1] * .15).g, c: sida, ra: .5 }); });
  var sv = []; for (i = 0; i < 5; i++) { var r0 = .135 * Math.pow(1 - i / 5.4, 1.1), r1 = .135 * Math.pow(1 - (i + 1) / 5.4, 1.1), l = [{ g: G(H.cyl(r1, r0, .3, 10)).rz(PI / 2).sc(1, 1.25, .62).tr(-.14, 0, 0).g, c: i % 2 ? rygg : sida, ra: .5 }]; for (var k = 0; k < 3; k++) l.push({ g: G(new T.ConeGeometry(.02, .075, 4)).sc(1.4, 1, .5).tr(-.04 - k * .1, r0 * 1.1 + .02, 0).g, c: mork, ra: .5 }); sv.push(F.delar(l)); }
  var hv = [{ g: G(kropp([[0, -.52], [.05, -.5], [.08, -.36], [.085, -.2], [.12, -.02], [.14, .12], [0, .18]], .42)).ry(PI).tr(.16, .012, 0).g, c: rygg, ra: .45 }];
  [-1, 1].forEach(function (s) { hv.push({ g: G(H.sph(.038, 10, 8)).tr(.12, .066, s * .064).g, c: rygg, ra: .5 }, { g: G(H.sph(.022, 8, 6)).tr(.14, .075, s * .084).g, c: C('#ffb52a'), ra: .2, lys: .8 }, { g: G(H.sph(.018, 8, 6)).tr(.635, .042, s * .025).g, c: mork, ra: .4 }); for (var k = 0; k < 8; k++) hv.push({ g: G(new T.ConeGeometry(.0085, .035, 4)).rx(PI).tr(.22 + k * .053, -.022, s * (.086 - Math.abs(k - 2) * .007)).g, c: C('#e6dcc0'), ra: .3 }); });
  var kf = [{ g: G(kropp([[0, -.5], [.045, -.48], [.072, -.34], [.08, -.18], [.11, 0], [0, .06]], .24)).ry(PI).tr(.16, -.03, 0).g, c: buk, ra: .4 }, { g: G(kropp([[0, -.46], [.055, -.34], [.06, -.18], [0, 0]], .12)).ry(PI).tr(.16, -.012, 0).g, c: C('#8c4a3a'), ra: .3 }];
  [-1, 1].forEach(function (s) { for (var k = 0; k < 7; k++) kf.push({ g: G(new T.ConeGeometry(.0075, .03, 4)).tr(.24 + k * .053, .004, s * (.074 - Math.abs(k - 2) * .006)).g, c: C('#e6dcc0'), ra: .3 }); });
  return (kajDel = { b: F.delar(b), sv: sv, h: F.delar(hv), k: F.delar(kf) });
}
function nyKajman(k) {
  var d = kajmanDelar(), m = F.material({ skinning: false }), g = new T.Group(), b = new T.Mesh(d.b, m), h = new T.Group(), kf = new T.Mesh(d.k, m), f = b, sv = []; m.userData.u.uVat.value = 1; m.userData.u.uLys.value = 1.2; m.metalness = .3;
  h.position.x = .52; h.add(new T.Mesh(d.h, m), kf); b.add(h);
  d.sv.forEach(function (s, i) { var e = new T.Mesh(s, m); e.position.x = i ? -.27 : -.54; f.add(e); f = e; sv.push(e); });
  g.add(b); g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.geometry._delad = true; } }); g.scale.setScalar(1.18 * k.st); scen.add(g);
  return { k: k, g: g, b: b, h: h, kf: kf, sv: sv, gap: 0, u: m.userData.u, fas: Math.random() * 6 };
}

// ═════════ Bygget ═════════
M.bygg = function () {
  var kv = AV.spec(), r = AV.slump(11), i, l;
  S = FL.ny(AV.slump((AV.TEST ? 4242 : Date.now()) + AV.stat().forsok.flod * 77)); L = AV.Ljud; M.S = S; M.dod = false;
  scen = new T.Scene(); dimma = new T.FogExp2(0xffffff, .0072); dimma.color.copy(DIMF); scen.fog = dimma; scen.background = null;
  kam = M.kam = new T.PerspectiveCamera(58, AV.R.w / AV.R.h, .08, 400);
  himmel = N.himmel({ zenit: '#436a9c', horisont: '#d98e58', glod: '#ff9d48', sol: SOL.toArray(), solfarg: '#ffd9a0', moln: .8, solrad: .0011, solstyrka: 14 }); scen.add(himmel);
  scen.add(new T.HemisphereLight(C('#b9c4c9'), C('#4a3a1c'), 1.0)); scen.add(new T.AmbientLight(C('#6d5a44'), .55));
  sol = new T.DirectionalLight(C('#ffb870'), 2.25); sol.position.copy(SOL).multiplyScalar(60); scen.add(sol, sol.target); fyll = new T.DirectionalLight(C('#ffd9b0'), 1.15); fyll.position.set(6, 9, -14); scen.add(fyll);
  if (kv.skugga) { sol.castShadow = true; sol.shadow.mapSize.set(kv.skugga / 2, kv.skugga / 2); var q = sol.shadow.camera; q.left = q.bottom = -16; q.right = q.top = 16; q.near = 1; q.far = 140; sol.shadow.bias = -.0012; sol.shadow.normalBias = .05; }
  scen.add(N.golv(-90, -L0 - 46, 100, 26, 2.2, botten, function (x, z) { var d = -z; return d > -3.5 && d < L0 + 3 ? 1 : .25; }, { vat: .8 }));
  byggVatten();
  // stränderna
  var stam = [N.stamGeo(3), N.stamGeo(9, { r: .3, h: 12 }), N.stamGeo(21, { r: .55, h: 18 })], bark = N.barkmat(), bm = N.bladmat(), t = [[], [], []], kr = [], or = [], gr = [], bu = [], st2 = [], pa = [], li = [], v = kv.vaxt;
  function strand(z0, z1, xr, n) { for (i = 0; i < n; i++) { var x = (r() - .5) * xr * 2 + 6, z = z0 + (z1 - z0) * r(), y = botten(x, z), typ = r() * 3 | 0, s = .75 + r() * .6; if (z0 > 0 && Math.abs(x) < 10 && z < 7) continue; if (z0 < 0 && Math.abs(x - FL.TRAD.x) < 4) continue; t[typ].push({ x: x, y: y - .1, z: z, s: s, r: r() * TAU }); var g = stam[typ].topp, rr = t[typ][t[typ].length - 1].r; kr.push({ x: x + (Math.cos(rr) * g[0] + Math.sin(rr) * g[2]) * s, y: y + g[1] * s * .93, z: z + (-Math.sin(rr) * g[0] + Math.cos(rr) * g[2]) * s, s: s * 1.25, r: r() * TAU, farg: new T.Color().setHSL(.25 + r() * .06, .35, .5 + r() * .3) }); if (r() < .5) li.push({ x: x + (r() - .5) * 3, y: y + 6 + r() * 5, z: z + (z0 > 0 ? -2 : 2), s: 1 + r() * .8, r: r() * TAU }); } }
  strand(6, 24, 62, 60 * v | 0); strand(-L0 - 3, -L0 - 34, 86, 150 * v | 0);
  function under2(z0, z1, xr, n) { for (i = 0; i < n; i++) { var x = (r() - .5) * xr * 2 + 6, z = z0 + (z1 - z0) * Math.pow(r(), 1.5), y = botten(x, z); if (y < .12) continue; if (z0 > 0 && Math.abs(x) < 7.5 && z < 6) { if (r() < .25) gr.push({ x: x, y: y - .05, z: z, s: .5 + r() * .5, r: r() * 6 }); continue; } if (z0 < 0 && Math.abs(x - FL.TRAD.x) < 3) continue; var o = { x: x, y: y - .06, z: z, s: .8 + r() * .9, r: r() * TAU }; var w = r(); (w < .3 ? bu : w < .52 ? or : w < .72 ? st2 : w < .95 ? gr : pa).push(o); } }
  under2(1.2, 16, 46, 420 * v | 0); under2(-L0 - .2, -L0 - 18, 70, 900 * v | 0);
  for (i = 0; i < 26; i++) { var px = (r() - .5) * 130 + 6, pz = r() < .3 ? 5 + r() * 5 : -L0 - 1.5 - r() * 7; if (pz > 0 && Math.abs(px) < 9 || pz < 0 && Math.abs(px - FL.TRAD.x) < 5) continue; pa.push({ x: px, y: botten(px, pz), z: pz, s: 1, r: r() * 6, hog: 1 }); }
  var palmst = [], palmkr = []; pa.forEach(function (p) { var h = p.hog ? 6 + r() * 4 : 3 + r() * 2; palmst.push({ x: p.x, y: p.y, z: p.z, s: .42, sy: h / 15 / .42, r: p.r }); palmkr.push({ x: p.x + (Math.cos(p.r) * stam[1].topp[0]) * .42, y: p.y + h * .78, z: p.z - Math.sin(p.r) * stam[1].topp[0] * .42, s: .85, r: p.r }); });
  lag = []; function ut(g, m, l2, o) { if (l2.length) lag = lag.concat(N.utlagg(scen, g, m, l2, o)); }
  for (i = 0; i < 3; i++) ut(stam[i], bark, t[i], { skugga: 1 }); ut(N.stamGeo(9, { r: .3, h: 15, rotter: 0 }), bark, palmst, {}); ut(N.vaxt('palm'), bm, palmkr, {}); ut(N.vaxt('krona'), bm, kr, { skugga: 0 });
  ut(N.vaxt('ormbunke'), bm, or, { bort: 75 }); ut(N.vaxt('gras'), bm, gr, { bort: 60 }); ut(N.vaxt('buske'), bm, bu, {}); ut(N.vaxt('storblad'), bm, st2, { bort: 75 }); ut(N.vaxt('lian'), bm, li, {});
  // målträdet lutar ut över vattnet, vårt träd håller repet
  var mt = new T.Mesh(N.stamGeo(31, { r: .62, h: 13 }), bark); mt.position.set(FL.TRAD.x, botten(FL.TRAD.x, -L0 - 1) - .1, -L0 - 1.2); mt.rotation.x = .42; mt.castShadow = true; scen.add(mt);
  var mk = new T.Mesh(N.vaxt('krona'), bm); mk.position.set(FL.TRAD.x + .5, 11.5, -L0 + 4); mk.scale.setScalar(1.7); scen.add(mk); for (i = 0; i < 7; i++) { var li2 = new T.Mesh(N.vaxt('lian'), bm); li2.position.set(FL.TRAD.x - 3 + i, 8 + r() * 2, -L0 + 1 + r() * 4); li2.scale.setScalar(1 + r() * .5); scen.add(li2); }
  var vt = new T.Mesh(N.stamGeo(44, { r: .5, h: 14 }), bark); vt.position.set(-2.6, botten(-2.6, 3.4) - .1, 3.4); vt.castShadow = true; scen.add(vt); var vk = new T.Mesh(N.vaxt('krona'), bm); vk.position.set(-2.4, 13.5, 3.6); vk.scale.setScalar(1.6); scen.add(vk);
  // stenar i floden
  var sg = new T.SphereGeometry(1, 34, 22), sp = sg.attributes.position, vx = new T.Vector3(); for (i = 0; i < sp.count; i++) { vx.fromBufferAttribute(sp, i); var k = .78 + H.fbm(vx.x * 1.7 + 9, vx.y * 1.7 + vx.z * 2.1 + 9, 5, 4, 0) * .5; sp.setXYZ(i, vx.x * k, vx.y * k * .8, vx.z * k); } sg.computeVertexNormals();
  var sm = new T.MeshStandardMaterial({ color: C('#6d675a'), map: N.mark().f, normalMap: N.mark().n, roughness: .55 }); stenar = S.sten.map(function (s) { var e = new T.Mesh(sg, sm); e.position.set(s.x, -.25, s.z); e.scale.set(s.r * 1.05, s.r * .95, s.r * 1.05); e.rotation.y = r() * 6; e.castShadow = e.receiveShadow = true; scen.add(e); return e; });
  // figurerna
  gomez = F.ny('gomezSim'); scen.add(gomez.rot); gomez.u.uVat.value = .3;
  var km = F.material({ skinning: false }), kg = F.delar(F.faconDelar(.92)); kniv1 = new T.Mesh(kg, km); kniv1.position.set(.115, .118, .34); kniv1.rotation.set(PI / 2, 0, 0); gomez.ben.huvud.add(kniv1); kniv2 = new T.Mesh(kg, km); kniv2.position.set(0, -.03, 0); kniv2.rotation.z = 1.3; gomez.ben.nav.add(kniv2);
  team = ['rojas', 'bloom', 'villalba', 'arandu', 'takeda'].map(function (n, j) { var f = F.ny(n), x = [-.9, .95, 2.35, -3.9, 3.7][j], z = [1.7, 2.3, 1.9, 2.5, 2.7][j]; f.rot.position.set(x, botten(x, z), z); f.rot.rotation.y = PI / 2; f.hem = [x, z]; scen.add(f.rot); return f; });
  kajer = S.kaj.map(nyKajman);
  // pirajerna
  var fv = C('#59666a'), fb = C('#b0301a'), fg = F.delar([{ g: H.G(H.sph(.1, 9, 7)).sc(.34, .78, 1.05).tr(0, .012, 0).g, c: fv }, { g: H.G(H.sph(.085, 8, 6)).sc(.36, .66, .95).tr(0, -.022, .012).g, c: fb }, { g: H.G(new T.ConeGeometry(.075, .09, 4)).sc(.16, 1, 1).rx(PI / 2).tr(0, 0, -.13).g, c: fv }, { g: H.G(new T.ConeGeometry(.04, .07, 4)).sc(.2, 1, 1).tr(0, .1, -.02).g, c: fv }, { g: H.G(H.sph(.014, 6, 5)).tr(.028, .02, .068).g, c: C('#ffd84a') }, { g: H.G(H.sph(.014, 6, 5)).tr(-.028, .02, .068).g, c: C('#ffd84a') }]);
  var fm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .5, side: T.DoubleSide, emissive: C('#3a3020'), emissiveIntensity: .5 }), an = AV.R.kval ? 56 : 30; fisk = S.stim.map(function (s) { var im = new T.InstancedMesh(fg, fm, an); im.frustumCulled = false; scen.add(im); im._f = []; for (var j = 0; j < an; j++) im._f.push([r() * TAU, .2 + r() * .8, r(), 1.4 + r() * 2.2, r() * 9, .8 + r() * .7]); return im; });
  // hägrarna som cirklar över stimmen
  var bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([.34, 0, 0, -.12, 0, .05, -.12, 0, -.05, .1, 0, .03, -.1, 0, .03, -.02, 0, .62, .1, 0, -.03, -.02, 0, -.62, -.1, 0, -.03, -.1, 0, 0, -.38, 0, .07, -.38, 0, -.07], 3)); bg.computeVertexNormals();
  var bim = new T.MeshBasicMaterial({ color: C('#efe2cc'), side: T.DoubleSide }); bim.onBeforeCompile = function (s) { s.uniforms.uTid = N.tid; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTid;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n transformed.y+=abs(position.z)*sin(uTid*6.5+float(gl_InstanceID)*1.7)*.75;\n#endif'); };
  if (!AV.R.r.capabilities.isWebGL2) bim.onBeforeCompile = function () {}; faglar = new T.InstancedMesh(bg, bim, S.stim.length * 4); faglar.frustumCulled = false; scen.add(faglar);
  stockar = []; for (i = 0; i < 4; i++) { var sk = new T.Mesh(G2stock(), bark); sk.visible = false; sk.castShadow = true; scen.add(sk); stockar.push(sk); }
  // repet
  rep = { n: 44, r: 5 }; var rg = new T.BufferGeometry(), ri = []; rg.setAttribute('position', new T.BufferAttribute(new Float32Array((rep.n + 1) * rep.r * 3), 3).setUsage(T.DynamicDrawUsage)); rg.setAttribute('normal', new T.BufferAttribute(new Float32Array((rep.n + 1) * rep.r * 3), 3).setUsage(T.DynamicDrawUsage)); for (i = 0; i < rep.n; i++) for (var j = 0; j < rep.r; j++) { var a = i * rep.r + j, b2 = i * rep.r + (j + 1) % rep.r; ri.push(a, a + rep.r, b2, b2, a + rep.r, b2 + rep.r); } rg.setIndex(ri); rep.m = new T.Mesh(rg, new T.MeshStandardMaterial({ color: C('#c9a86a'), roughness: .9 })); rep.m.frustumCulled = false; scen.add(rep.m);
  P = N.partiklar(scen, 500); P.ljus = 1.1; var pts = scen.children.filter(function (o) { return o.isPoints; }); P.dolj = function (d) { pts.forEach(function (o) { o.visible = !d; }); };
  fas = 'prat'; ft = 0; skak = plask = under = 0; ks = { x: 0, y: 3, z: 4 }; simT = 0;
  AV.matare([{ id: 'kraft', namn: Txt('Kraft'), farg: 'linear-gradient(90deg,#8c1f14,#e2573a)' }, { id: 'luft', namn: Txt('Luft'), farg: 'linear-gradient(90deg,#3b7fa8,#a9dcee)' }]);
  AV.knappar([{ k: 'dyk', t: Txt('Håll för<br>att dyka'), x: 0, y: 0, d: 128 }]);      // telefonen: en enda knapp. Den blir HUGG! när kajmanen har bitit sig fast.
  AV.knappar.dold = true; $('av-pek').style.display = 'none'; L.miljo('flod');
  AV.prat([2, 10, 11].map(function (i) { return AV.MANUS.flod[i]; }), function () { fas = 'hopp'; ft = 0; $('av-pek').style.display = ''; });
};
var fyll, $ = AV.$;
var stockG = null; function G2stock() { if (stockG) return stockG; var g = N.stamGeo(61, { r: .34, h: 5, rotter: .35 }); g.translate(-g.topp[0] * .4, -2.4, 0); g.rotateZ(PI / 2); g.rotateY(0); g._delad = true; return (stockG = g); }
M.kval = function () { if (sol) sol.castShadow = AV.spec().skugga > 0; };
M.riv = function () { if (!scen) return; AV.stadaScen(scen); [gomez].concat(team).forEach(function (f) { f.riv(); }); if (spegel) { spegel.mal.dispose(); spegel = null; } scen = null; S = null; };
M.replik = function (vem) { M.talar = vem; };

function ritaRep(p) {   // p(u) → [x, y, z]
  var A = rep.m.geometry.attributes.position, B = rep.m.geometry.attributes.normal, i, j, a = p(0), b;
  for (i = 0; i <= rep.n; i++) { b = p(Math.min(1, (i + 1) / rep.n)); var dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, sx = -dz / l, sz = dx / l; for (j = 0; j < rep.r; j++) { var v = j / rep.r * TAU, c = Math.cos(v) * .022, s = Math.sin(v) * .022, k = i * rep.r + j; A.setXYZ(k, a[0] + sx * c, a[1] + s, a[2] + sz * c); B.setXYZ(k, sx * Math.cos(v), Math.sin(v), sz * Math.cos(v)); } if (i < rep.n - 1) a = b; else a = p(1); }
  A.needsUpdate = B.needsUpdate = true;
}
var ANK = [-2.35, 2.5, 3.1];
function handelser() {
  var R = AV.MANUS.flodRop;
  S.h.splice(0).forEach(function (h) {
    var pan = h.sida ? AV.klamp(-h.sida / 6, -1, 1) : 0;
    if (h.typ === 'rop') { var l = R[h.vad]; AV.ropa(AV.MANUS.flodVem(h.vad), l[Math.random() * l.length | 0], { bradska: /^kaj|^stock|grepp/.test(h.vad) }); }
    if (h.typ === 'dyk') { L.plask(.6); L.under(true); P.moln('stank', S.x, .1, S.z, 14); } if (h.typ === 'upp') { L.kippa(); L.under(false); P.moln('stank', S.x, .1, S.z, 16); plask = 1; }
    if (h.typ === 'anfall') { L.vas(.7, pan); P.moln('stank', h.k.x, .05, h.k.z, 10); }
    if (h.typ === 'grepp') { L.kaft(1); L.plask(1); L.ont(); skak = 1; P.moln('stank', S.x, .1, S.z, 40); P.moln('blod', S.x, .1, S.z, 14); skadeT = 1; AV.stor(Txt('Hugg! Tryck fort!'), 1.6); }
    if (h.typ === 'hugg') { L.hugg(); if (S.grepp) { L.kottraff(.8); L.plask(.35); P.moln('stank', S.x, .1, S.z, 8); P.moln('blod', S.x, .1, S.z, 4); skak = Math.max(skak, .4); } else P.moln('stank', S.x + Math.cos(S.rikt), .1, S.z + Math.sin(S.rikt), 6); }
    if (h.typ === 'fri' || h.typ === 'nos') { L.ryt(.4); L.plask(1); P.moln('stank', S.x, .1, S.z, 34); AV.ropa('bloom', R.fri[Math.random() * R.fri.length | 0], { bradska: 1 }); AV.stat().hugg++; }
    if (h.typ === 'slapp') { L.plask(1); } if (h.typ === 'grepp') AV.stat().bett++;
    if (h.typ === 'kippa') { L.kippa(); AV.stor(Txt('Luften tog slut'), 1.4); skadeT = .7; } if (h.typ === 'trott') AV.stor(Txt('För trött för att hugga. Vila bakom en sten.'), 1.4);
    if (h.typ === 'stock') { L.kaft(.6); L.plask(1); skak = 1; skadeT = 1; } if (h.typ === 'pirajer') { L.kok(1); AV.stor(Txt('Pirajer!'), 1.2); }
    if (h.typ === 'dod') { fas = 'dod'; ft = 0; L.plask(1); }
    if (h.typ === 'framme') { fas = 'land'; ft = 0; L.seger(); AV.hud(false); AV.knappar(null); }
  });
}
function djurSteg(dt) {
  S && kajer.forEach(function (d, n) {
    var k = d.k; d.fas += dt * (1.6 + k.v * 2.6); d.g.visible = k.l !== 'borta'; if (!d.g.visible) return;
    var ligg = k.l === 'ligg' ? 0 : k.l === 'letar' ? .02 : .05; d.g.position.set(k.x, k.y - .155 + ligg + Math.sin(AV.tid * 1.1 + n) * .015, k.z); d.g.rotation.y = -k.a;
    d.g.rotation.x = k.l === 'biter' ? Math.sin(AV.tid * 7) * .9 : 0; d.g.rotation.z = k.l === 'biter' ? .15 : 0;
    var sv = .05 + Math.min(.26, k.v * .1); d.sv.forEach(function (e, i) { e.rotation.y = Math.sin(d.fas - i * .75) * sv * (1 + i * .25); }); d.b.rotation.y = Math.sin(d.fas + .8) * sv * .4;
    var gap = k.l === 'anfall' && Math.hypot(S.x - k.x, S.z - k.z) < 3.6 ? .75 : k.l === 'biter' ? .22 + .12 * Math.sin(AV.tid * 13) : .02; d.gap += (gap - d.gap) * Math.min(1, dt * 9); d.kf.rotation.z = -d.gap; d.h.rotation.z = d.gap * .45;
    d.u.uLys.value = k.l === 'ligg' ? 1.3 + Math.sin(AV.tid * 2 + n) * .3 : 2.2;
    if (k.l === 'anfall' && Math.random() < dt * 16) P.moln('skum', k.x, 0, k.z, 1);
  });
  var m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s1 = new T.Vector3(), U = vat.material.uniforms.stim.value;
  S.stim.forEach(function (s, i) {
    U[i].set(s.x, s.z, s.r, s.skramd > 0 ? .35 : .75 + s.jag * .35); var im = fisk[i], nara = Math.hypot(s.x - S.x, s.z - S.z) < 34; im.visible = nara; if (!nara) return;
    im._f.forEach(function (f, j) { f[0] += dt * f[3] * (s.skramd > 0 ? 2 : 1) * (.6 + .4 / f[1]); var R = s.r * f[1] * (s.skramd > 0 ? 1.35 : 1), x = s.x + Math.cos(f[0]) * R, z = s.z + Math.sin(f[0]) * R, hp = (AV.tid * .55 + f[4]) % 5, y = -.25 - f[2] * 2.1 + Math.sin(f[0] * 2 + f[4]) * .15, pit = 0; if (hp < .55) { y = .52 * Math.sin(hp / .55 * PI) - .05; pit = (hp / .55 - .5) * 2; if (hp < dt * .55 * 1.5 && im.visible) P.moln('stank', x, .02, z, 3); } p.set(x, y, z); e.set(pit, -f[0] + Math.sin(AV.tid * 9 + j) * .25, 0, 'YXZ'); q.setFromEuler(e); s1.setScalar(1.0 * f[5]); im.setMatrixAt(j, m4.compose(p, q, s1)); }); im.instanceMatrix.needsUpdate = true;
    if (Math.random() < dt * 20) P.moln('stank', s.x + (Math.random() - .5) * s.r * 1.4, .02, s.z + (Math.random() - .5) * s.r * 1.4, 3);
    if (Math.hypot(s.x - S.x, s.z - S.z) < s.r + 6 && Math.random() < dt * 6) L.kok(.5);
  });
  S.stim.forEach(function (s, i) { for (var j = 0; j < 4; j++) { var a = AV.tid * (.5 + j * .06) + j * 1.6 + i, R = 3.4 + j * .7; p.set(s.x + Math.cos(a) * R, 6.6 + j * .9 + Math.sin(AV.tid * .7 + j) * .6, s.z + Math.sin(a) * R); e.set(.35, -a - PI / 2, 0); q.setFromEuler(e); s1.setScalar(1.15); faglar.setMatrixAt(i * 4 + j, m4.compose(p, q, s1)); } }); faglar.instanceMatrix.needsUpdate = true;
  stockar.forEach(function (o, i) { var k = S.stock[i]; o.visible = !!k; if (k) { o.position.set(k.x, .02 + Math.sin(AV.tid * 1.3 + i) * .05, k.z); o.rotation.set(0, -k.a, 0); o.scale.set(k.l / 5, 1, 1); } });
}
function simmare(dt) {
  var f = gomez, g = S.grepp, nere = S.dj > .45, v = Math.hypot(S.vx, S.vz); simT += dt * (nere ? .75 : .55 + v * .23); rodd += dt;
  if (!nere && rodd > .55 / (.6 + v * .3) && v > .5) { rodd = 0; L.simtag(.5 + v * .2); P.moln('stank', S.x + Math.cos(S.rikt) * .9, .05, S.z + Math.sin(S.rikt) * .9, v > 2.6 ? 7 : 3); P.moln('skum', S.x - Math.cos(S.rikt) * .8, 0, S.z - Math.sin(S.rikt) * .8, 1); }
  var hugg = S.knivT > 0; kniv1.visible = !hugg && !g; kniv2.visible = hugg || !!g;
  F.rorelse(f, dt, { pose: hugg || g ? 'kniv' : nere ? 'dyk' : 'crawl', k: hugg ? 1 - S.knivT / .4 : g ? (AV.tid * 1.6) % 1 : simT % 1, snabb: 18 });
  f.rot.position.set(S.x, -S.dj * 1.75 - .1, S.z); f.rot.rotation.set(0, -S.rikt, 0); f.mesh.rotation.z = -PI / 2 * .94 + (S.dj - (f.fdj || 0)) * -9 * (dt > 0 ? .4 : 0); f.fdj = S.dj; f.mesh.position.set(-1.15, 0, 0); if (g) { f.mesh.rotation.x = Math.sin(AV.tid * 5) * .5; f.mesh.rotation.z += .5; } else f.mesh.rotation.x *= .9;
  if (nere) { bubT -= dt; if (bubT < 0) { bubT = .5; P.moln('bubbla', S.x + Math.cos(S.rikt) * .6, -S.dj * 1.6, S.z + Math.sin(S.rikt) * .6, 4); L.bubblor(); } }
  vat.material.uniforms.sim.value.set(S.x, S.z, Math.max(0, 1 - S.dj * 1.6) * (.4 + v * .25), 0);
  ritaRep(function (u) { var y = u < .06 ? AV.mix(ANK[1], .0, u / .06) : -.02 - Math.sin((u - .06) / .94 * PI) * .12 - (u > .9 ? (u - .9) * 10 * S.dj * 1.6 : 0), sag = Math.sin(u * PI) * Math.min(9, -S.z * .12); return [AV.mix(ANK[0], S.x - Math.cos(S.rikt) * .4, u) + sag, y, AV.mix(ANK[2], S.z - Math.sin(S.rikt) * .4, u)]; });
}
M.steg = function (dt, prat) {
  N.tid.value = AV.tid; ft += dt; skak = Math.max(0, skak - dt * 2.2); plask = Math.max(0, plask - dt * .9); skadeT = Math.max(0, skadeT - dt * 1.4);
  var I = AV.in, i;
  if (fas === 'prat') {
    var alla = team.concat([gomez]); gomez.rot.position.set(-.05, botten(0, .9) - .02, .95); gomez.rot.rotation.set(0, PI / 2, 0); gomez.mesh.rotation.set(0, 0, 0); gomez.mesh.position.set(0, 0, 0); kniv1.visible = false; kniv2.visible = AV.iPrat() ? /gomez|villalba/.test(M.talar) && gomez.visaKniv : false; if (M.talar === 'gomez') gomez.visaKniv = true;
    alla.forEach(function (f) { var tal = f.sort.indexOf(M.talar) === 0; F.rorelse(f, dt, { pose: f === gomez && kniv2.visible ? 'pistol' : f.sort === 'villalba' || f.sort === 'arandu' ? 'bar' : 'vila' }); if (tal) { f.ben.huvud.rotation.z += Math.sin(AV.tid * 8) * .02; f.ben.armB.rotation.z += Math.max(0, Math.sin(AV.tid * 2.2)) * .05; } });
    var fo = alla.filter(function (f) { return f.sort.indexOf(M.talar) === 0; })[0] || team[0], fx = fo.rot.position.x, m = Math.min(1, dt * 2.2); ks.fx = ks.fx === undefined ? 0 : ks.fx + (fx - ks.fx) * m; var bred = kam.aspect < 1 ? 1.5 : 1;
    kam.position.set(ks.fx * .72 + 1.3 + Math.sin(AV.tid * .16) * .3, 1.72, -3.1 * bred - 1.0); kam.lookAt(ks.fx * .9, 1.62, 2); ritaRep(function (u) { return [ANK[0] + u * 1.4 + Math.sin(u * PI) * .5, AV.mix(ANK[1], .72, u) - Math.sin(u * PI) * .6, AV.mix(ANK[2], 2.6, u)]; }); djurSteg(dt); P.steg(dt); return;
  }
  if (fas === 'hopp') {   // Gómez hoppar i
    var u = Math.min(1, ft / 1.5); gomez.visaKniv = false; kniv1.visible = true; kniv2.visible = false; F.rorelse(gomez, dt, { pose: 'dyk', k: .2 }); gomez.rot.rotation.set(0, PI / 2, 0); gomez.rot.position.set(0, AV.mix(.55, -.25, u * u) + Math.sin(u * PI) * 1.1, AV.mix(.9, -3.4, u)); gomez.mesh.rotation.z = -PI / 2 * AV.mjuk(0, .55, u) - Math.sin(u * PI) * .1; gomez.mesh.position.x = -1.15 * AV.mjuk(0, .6, u); team.forEach(function (f) { F.rorelse(f, dt, {}); });
    ks.x = 0; ks.y = AV.mix(2.3, 3.1, u); ks.z = AV.mix(5.2, 3.6, u); kam.position.set(1.4 * (1 - u), ks.y, ks.z); kam.lookAt(0, .3, -7); djurSteg(dt); P.steg(dt);
    if (u >= 1) { fas = 'sim'; S.x = 0; S.z = -4; S.rikt = -PI / 2; P.moln('stank', 0, .1, -3.6, 50); L.plask(1); plask = .8; AV.hud(true); AV.mal(Txt('Simma över med repet.')); AV.stor(Txt('Dra fingret åt sidan för att svänga'), 4); }
    return;
  }
  if (fas === 'sim' || fas === 'dod') {
    var bett = !!S.grepp, tryck = AV.tryckt('dyk'), sid = I.spak ? AV.klamp(I.spak.x * 1.25, -1, 1) : I.sid, kn = document.querySelector('#av-knappar button');
    if (kn && kn._bett !== bett) { kn._bett = bett; kn.innerHTML = bett ? Txt('HUGG!') : Txt('Håll för<br>att dyka'); kn.classList.toggle('bett', bett); }
    // telefonen: Gómez simmar framåt av sig själv, fingret svänger, och samma knapp dyker eller hugger
    var inp = { fram: 1 - 0.3 * Math.abs(sid), sid: sid, dyk: !!I.ner.dyk && !bett, spurt: false, kniv: bett && tryck }; if (fas === 'sim') FL.steg(S, inp, dt); handelser(); if (!S) return;
    AV.matt('kraft', S.kraft); AV.matt('luft', S.luft); AV.matt('ork', S.ork); if (S.iStim > .1) skadeT = Math.max(skadeT, .45);
    if (fas === 'sim') AV.mal(Txt('Simma över med repet, {0} meter kvar.', Math.max(0, Math.round(L0 + S.z))));
    simmare(dt); djurSteg(dt); if (S.z > -30) team.forEach(function (f, j) { F.rorelse(f, dt, { pose: j === 1 || S.grepp ? 'vink' : f.sort === 'villalba' || f.sort === 'arandu' ? 'bar' : 'vila' }); });
    if (fas === 'dod') { S.dj = Math.min(1, S.dj + dt * .3); if (ft > 1.5 && !M.dod) { M.dod = true; AV.hud(false); AV.kort(Txt('<h2>Det gick inte</h2><p>{0}</p>', AV.MANUS.flodDod[S.orsak] || AV.MANUS.flodDod.kaj), [{ t: Txt('Fortsätt härifrån'), ja: 1, f: igenHar }, { t: Txt('Alla spel'), f: function () { AV.stangNu(); } }]); } }
    // kameran
    var nere = S.dj > .5, my = nere ? -1.05 : 2.75, mz = nere ? 4.3 : 6.0, k = 1 - Math.exp(-dt * 4.2); if (kam.aspect < 1) mz *= 1.25; ks.x += (S.x - S.vx * .12 - ks.x) * k; ks.z += (S.z + mz - ks.z) * k; ks.y += (my - ks.y) * (1 - Math.exp(-dt * 6)); var gy = Math.abs(ks.y) < .28 ? (nere ? -.28 : .28) : ks.y; var sx = skak * Math.sin(AV.tid * 47) * .12, sy = skak * Math.cos(AV.tid * 41) * .1;
    kam.position.set(ks.x + sx, gy + sy, ks.z); kam.lookAt(ks.x * .35 + S.x * .65, nere ? -1.35 : .1, S.z - (nere ? 5 : 7.5)); kam.rotation.z += Math.sin(AV.tid * .8) * .006;
  }
  if (fas === 'land') { land(dt); }
  if (fas === 'over') { over(dt); }
  var ny = kam.position.y < 0 ? 1 : 0; if (ny !== under) { under = ny; if (!ny) plask = 1; } dimma.color.copy(under ? DIMU : DIMF); dimma.density = under ? .1 : .0072; himmel.visible = !under; P.steg(dt); lagT -= dt; if (lagT < 0) { lagT = .4; N.synlighet(lag, kam.position.x, kam.position.z); }
};
var lagT = 0;
// Telefonen: den som dör fortsätter på samma ställe, och det som bet henne simmar sin väg
function igenHar() {
  M.dod = false; fas = 'sim'; ft = 0; S.fas = 'sim'; S.kraft = .85; S.luft = 1; S.blod = 0; S.grepp = null; S.dj = 0; S.tvang = 0; S.vx = S.vz = 0; S.h.length = 0;
  S.kaj.forEach(function (k) { if (Math.hypot(k.x - S.x, k.z - S.z) < 13) k.l = 'borta'; });
  S.stim.forEach(function (s) { if (Math.hypot(s.x - S.x, s.z - S.z) < s.r + 7) { s.hx += s.x > S.x ? 13 : -13; s.x = s.hx; } });
  AV.hud(true);
}
// Gómez kravlar upp och knyter
function land(dt) {
  var u = Math.min(1, ft / 2.6), x0 = S.x, x = AV.mix(x0, FL.TRAD.x - .9, u), z = AV.mix(-L0 + 1.2, -L0 - .5, u); L.under(false); S.dj = 0; kniv1.visible = true; kniv2.visible = false; F.rorelse(gomez, dt, { pose: u < 1 ? 'vila' : 'upp', gang: u < 1 ? 1.6 : 0 }); gomez.mesh.rotation.set(0, 0, -.9 * (1 - AV.mjuk(0, .35, u))); gomez.mesh.position.set(0, 0, 0); gomez.rot.position.set(x, Math.max(-.7, botten(x, z)), z); gomez.rot.rotation.y = -Math.atan2(-1, (FL.TRAD.x - x0) * .4); if (Math.random() < dt * 14) P.moln('stank', x, .4, z, 2);
  ritaRep(function (q) { return [AV.mix(ANK[0], x, q) + Math.sin(q * PI) * 6 * (1 - u * .8), AV.mix(ANK[1], gomez.rot.position.y + .95, q) - Math.sin(q * PI) * 2.1 * (1 - u * .4), AV.mix(ANK[2], z, q)]; }); djurSteg(dt); kam.position.lerp(new T.Vector3(x - 3.6, 1.7, -L0 + 5.4), Math.min(1, dt * 2)); kam.lookAt(x, .9, z);
  if (ft > 4) { fas = 'over'; ft = 0; AV.prat(AV.MANUS.over, function () { AV.vunnet(); }); }
}
// Armgång: de andra hänger sig över medan floden tittar upp
var hoppK = null;
function over(dt) {
  var p = Math.min(1, ft / 15), y0 = 3.0; ritaRep(function (q) { return [AV.mix(ANK[0], FL.TRAD.x, q), y0 - Math.sin(q * PI) * .75, AV.mix(ANK[2], -L0 - .6, q)]; });
  team.forEach(function (f, i) { var q = AV.klamp(.52 - i * .05 + p * .36, 0, 1), x = AV.mix(ANK[0], FL.TRAD.x, q), y = y0 - Math.sin(q * PI) * .75, z = AV.mix(ANK[2], -L0 - .6, q); F.rorelse(f, dt, { pose: 'hang', k: (AV.tid * .75 + i * .3) % 1 }); f.rot.position.set(x, y - 2.12 + Math.sin(AV.tid * 4.7 + i) * .03, z); f.rot.rotation.y = PI / 2; if (i === 1) f.rot.rotation.x = Math.sin(AV.tid * 2) * .06; });
  F.rorelse(gomez, dt, { pose: 'vink' }); gomez.rot.rotation.y = -PI / 2; djurSteg(dt);
  var b = team[1].rot.position; if (!hoppK && ft > 3.4) { hoppK = { t: 0, d: kajer[0] }; L.plask(1); P.moln('stank', b.x, .1, b.z, 40); }
  if (hoppK && hoppK.t < 1.6) { hoppK.t += dt; var h = hoppK.t / 1.6, g = hoppK.d.g; g.visible = true; g.position.set(b.x, -.9 + Math.sin(Math.min(1, h) * PI) * 1.55, b.z); g.rotation.set(0, PI / 2, 1.25 - h * .9); hoppK.d.kf.rotation.z = h < .5 ? -.95 : -.05; hoppK.d.h.rotation.z = h < .5 ? .4 : 0; if (h > .46 && !hoppK.s) { hoppK.s = true; L.kaft(1); } if (h > .92 && !hoppK.p) { hoppK.p = true; L.plask(1); P.moln('stank', b.x, .1, b.z, 40); } team[1].ben.benV.rotation.z = team[1].ben.benH.rotation.z = 1.5; team[1].ben.knaV.rotation.z = team[1].ben.knaH.rotation.z = -1.9; } else if (hoppK) hoppK.d.g.visible = false;
  kam.position.set(b.x - 5.6, 1.25 + Math.sin(AV.tid * .3) * .1, b.z + 3.4 - p * 4); kam.lookAt(b.x + .6, 1.75, b.z - .5);
}
M.rita = function () {
  if (!scen) return; if (sol.castShadow) { var c = fas === 'prat' || fas === 'hopp' ? [0, 1] : fas === 'over' ? [team[1].rot.position.x, team[1].rot.position.z] : [S.x, S.z - 4]; sol.position.set(c[0] + SOL.x * 60, SOL.y * 60, c[1] + SOL.z * 60); sol.target.position.set(c[0], 0, c[1]); }
  P.skala(AV.R.h * AV.R.r.getPixelRatio(), kam.fov); ritaSpegling();
  AV.rita(scen, kam, { skada: Math.max(skadeT, S && fas === 'sim' ? AV.klamp(.55 - S.kraft, 0, .55) : 0), under: under, plask: plask, exp: under ? .95 : .95, bloom: .55, ton: under ? [.95, 1.05, .8] : [1.04, 1, .95] });
};
})();
