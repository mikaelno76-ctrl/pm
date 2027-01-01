/* === ÅSKSTENEN (js/aventyr/) – grunden ===
   Elituppdraget som Tamói ger: floden, djungeln, lägret, templet och närstriden, i en följd.
   Körs på två sätt med samma kod:
     1. Inne i kriget (falttag.html): AV.starta({ klar: function (res) { … } })
     2. Fristående: askstenen.html
   res = { lyckat: true/false, stat: {…} }

   Den här filen: laddning, renderare med efterbehandling, tangentbord/mus/pekskärm, mätare,
   repliker, sparpunkt och ordningen mellan momenten. Varje moment är ett objekt i AV.MOMENT:
     { id, namn, bygg(start) , steg(dt), rita(), riv() }  och anropar AV.vunnet() / AV.forlorat(text).

   Testlägen i adressen: ?test=1 (ingen egen klocka, stegas med AV._test.steg), ?kval=0..3 */
(function () {
'use strict';
var AV = window.AV = window.AV || {};
var BAS = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');   // …/js/aventyr/
var ROT = BAS.replace(/js\/aventyr\/$/, '');
AV.ROT = ROT;
var q = location.search;
AV.TEST = /[?&]test=1/.test(q);
AV.PEK = !/[?&]pek=0/.test(q) && (/[?&]pek=1/.test(q) || (window.matchMedia && matchMedia('(pointer: coarse)').matches));
AV.MOMENT = {};
AV.ORDNING = ['flod', 'djungel', 'lager', 'tempel', 'final'];
AV.NAMN = { flod: Txt('Floden'), djungel: Txt('Djungeln'), lager: Txt('Lägret'), tempel: Txt('Templet'), final: Txt('Närstriden') };
var NYCKEL = 'falttag_askstenen_v1', KRIG = NYCKEL;   // fritt spel sparar för sig, så att det inte blandas med kriget
function $(id) { return document.getElementById(id); }
AV.klamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
AV.mix = function (a, b, t) { return a + (b - a) * t; };
AV.mjuk = function (a, b, x) { x = AV.klamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
AV.vinkel = function (d) { while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
AV.slump = function (fro) { var s = (fro >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ═════════ Laddning (sker först när uppdraget startar) ═════════
var laddat = null, fore = null;
function skript(src) {
  return new Promise(function (ok, fel) {
    var s = document.createElement('script'); s.src = src; s.async = false;
    s.onload = ok; s.onerror = function () { fel(new Error('Kunde inte ladda ' + src)); };
    document.head.appendChild(s);
  });
}
function iFoljd(lista, vid) { var i = 0; return lista.reduce(function (p, src) { return p.then(function () { return skript(src).then(function () { i++; if (vid) vid(i, lista.length); }); }); }, Promise.resolve()); }
AV.ladda = function (vid) {
  if (laddat) return laddat;
  fore = Array.prototype.slice.call(document.body.children).filter(function (e) { return e.id !== 'av-rot' && e.id !== 'pm-vrid' && e.tagName !== 'SCRIPT' && e.tagName !== 'STYLE'; });
  window.NARSTRID_LAT = true;
  laddat = skript(ROT + 'js/narstrid/ladda_narstrid.js').then(function () {
    var l = [];
    if (!window.THREE) l.push(ROT + 'js/lib/three.min.js');
    l = l.concat(window.EliteMelee && window.EliteMelee.advanceGauntlet ? [] : window.NARSTRID_FILER);
    if (!window.ArkadRoster) l.push(ROT + 'js/narstrid/arkad_roster.js');
    if (!window.Arkad) l.push(ROT + 'js/narstrid/arkad_lage.js');
    if (!window.ArkadOvning) l.push(ROT + 'js/narstrid/arkad_ovning.js');      // vänskapsmatchen på resan till Chile
    ['av_ljud', 'av_manus', 'av_figur', 'av_natur', 'av_flod_logik', 'av_flod', 'av_skytte', 'av_djungel', 'av_tempel', 'av_kallare', 'av_eld', 'av_final'].forEach(function (f) { l.push(BAS + f + '.js'); });
    return iFoljd(l, vid);
  });
  laddat.catch(function () { laddat = null; });
  return laddat;
};

// ═════════ Stil och element ═════════
var CSS = [
  '#av-rot{position:fixed;inset:0;z-index:9000;background:#060806;color:#f3ead2;font-family:Georgia,"Times New Roman",serif;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}',
  '#av-rot *{box-sizing:border-box}',
  '#av-duk{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none}',
  '#av-hud{position:absolute;inset:0;pointer-events:none;padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.7)}',
  '#av-hud.dold{opacity:0}',
  '#av-mal{position:absolute;left:max(16px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));max-width:min(46vw,460px);font-size:clamp(14px,1.5vw,20px);line-height:1.35}',
  '#av-mal b{display:block;color:#f0cf84;font-size:clamp(12px,1.1vw,15px);font-weight:700;margin-bottom:2px}',
  '#av-matare{position:absolute;left:max(16px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));width:clamp(150px,20vw,290px)}',
  '#av-rot.pek #av-matare{bottom:auto;top:calc(max(12px,env(safe-area-inset-top)) + 62px);width:clamp(120px,19vw,200px)}',
  '.av-m{margin-top:7px}.av-m span{display:flex;justify-content:space-between;font-size:clamp(12px,1vw,15px);margin-bottom:2px}',
  '.av-m i{display:block;height:clamp(7px,.8vw,11px);background:rgba(0,0,0,.55);border:1px solid rgba(255,235,190,.35);border-radius:6px;overflow:hidden}',
  '.av-m i u{display:block;height:100%;width:100%;transform-origin:0 50%;border-radius:5px}',
  '#av-vapen{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));text-align:right;font-size:clamp(14px,1.3vw,18px)}',
  '#av-vapen b{display:block;font-size:clamp(26px,3.2vw,46px);line-height:1;font-weight:700;color:#ffe9b8}',
  '#av-rot.pek #av-vapen{bottom:auto;top:max(58px,calc(env(safe-area-inset-top) + 50px));right:max(16px,env(safe-area-inset-right))}#av-rot.pek #av-vapen b{font-size:26px}',
  '#av-sikte{position:absolute;left:50%;top:50%;width:0;height:0;display:none}#av-sikte u{position:absolute;background:rgba(255,244,214,.92);box-shadow:0 0 2px #000}',
  '#av-sikte u:nth-child(1){width:2px;height:9px;left:-1px;top:calc(-13px - var(--s,0px))}#av-sikte u:nth-child(2){width:2px;height:9px;left:-1px;top:calc(4px + var(--s,0px))}#av-sikte u:nth-child(3){width:9px;height:2px;top:-1px;left:calc(-13px - var(--s,0px))}#av-sikte u:nth-child(4){width:9px;height:2px;top:-1px;left:calc(4px + var(--s,0px))}',
  '#av-sikte.traff u{background:#ff6a4a}',
  '#av-hot{position:absolute;inset:0}',
  '.av-pil{position:absolute;left:50%;top:50%;width:0;height:0;opacity:0}.av-pil::before{content:"";position:absolute;left:-46px;top:calc(-1*min(30vh,30vw));width:92px;height:22px;background:radial-gradient(ellipse at 50% 100%,rgba(255,60,30,.85),transparent 70%)}',
  '#av-replik{position:absolute;left:50%;transform:translateX(-50%);bottom:max(20px,calc(env(safe-area-inset-bottom) + 14px));width:min(620px,64vw);display:flex;gap:12px;align-items:center;background:rgba(18,13,7,.82);border:1px solid rgba(216,181,106,.5);border-radius:10px;padding:8px 14px 8px 8px;font-size:clamp(15px,1.45vw,20px);line-height:1.35;text-shadow:none;opacity:0;transition:opacity .2s}',
  '#av-replik.syns{opacity:1}#av-replik img{width:clamp(44px,5vw,70px);height:clamp(52px,6vw,84px);object-fit:cover;object-position:50% 20%;border-radius:6px;flex:none}#av-replik b{display:block;font-size:.8em;color:#f0cf84}',
  '#av-rot.pek #av-replik{bottom:max(8px,env(safe-area-inset-bottom));width:min(430px,46vw);font-size:14px;padding:6px 10px 6px 6px}',
  '#av-stor{position:absolute;left:0;right:0;top:24%;text-align:center;font-size:clamp(20px,3vw,40px);font-weight:700;color:#ffe9b8;opacity:0;transition:opacity .25s;padding:0 12%}#av-stor.syns{opacity:1}',
  '#av-svart{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .5s}',
  '#av-kort{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(6,6,4,.62);padding:max(14px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));overflow:auto}',
  '#av-kort.syns{display:flex}',
  '#av-kort>div{width:min(640px,100%);max-height:100%;overflow:auto;background:#1d160d;border:1px solid #b8955a;border-radius:12px;padding:clamp(16px,2.4vw,30px);font-size:clamp(15px,1.35vw,19px);line-height:1.5}',
  '#av-kort h2{margin:0 0 8px;font-size:clamp(22px,2.8vw,36px);line-height:1.1;color:#f3dca0}#av-kort p{margin:0 0 12px}',
  '#av-kort .val{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:14px}',
  '#av-rot button{font:700 16px Georgia,serif;color:#fdf4dc;background:#3a2c18;border:1px solid #8a6f44;border-radius:9px;padding:12px 16px;min-height:46px;cursor:pointer}',
  '#av-rot button.ja{background:#4a6a2e;border-color:#93b45d}#av-rot button:hover{filter:brightness(1.15)}#av-rot button:focus-visible{outline:3px solid #ffe08a;outline-offset:2px}',
  '#av-kort .kamp{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:12px 0}#av-kort .kamp button{display:flex;gap:10px;align-items:center;text-align:left;padding:7px;font-size:15px;line-height:1.2}#av-kort .kamp img{width:46px;height:56px;object-fit:cover;object-position:50% 20%;border-radius:6px}#av-kort .kamp small{display:block;font-weight:400;color:#cdbb94;font-size:13px}',
  '#av-kort table{border-collapse:collapse;width:100%;margin:6px 0 10px}#av-kort td{padding:4px 10px 4px 0;vertical-align:top}#av-kort td:first-child{white-space:nowrap;color:#f0cf84}',
  '#av-prat{position:absolute;left:0;right:0;bottom:0;display:none;justify-content:center;padding:0 max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));cursor:pointer;background:linear-gradient(transparent,rgba(0,0,0,.72) 45%)}',
  '#av-prat.syns{display:flex}#av-prat>div{display:flex;gap:18px;align-items:flex-end;width:min(980px,100%);padding-top:60px}',
  '#av-prat img{width:clamp(76px,11vw,168px);height:clamp(94px,14vw,212px);object-fit:cover;object-position:50% 18%;border-radius:10px;border:1px solid #b8955a;flex:none;background:#2a1f12}',
  '#av-prat .t{flex:1;padding-bottom:6px}#av-prat b{color:#f0cf84;font-size:clamp(15px,1.4vw,20px)}#av-prat p{margin:4px 0 8px;font-size:clamp(17px,2vw,29px);line-height:1.35;text-shadow:0 1px 4px #000}#av-prat small{color:#cdbb94;font-size:14px}',
  '#av-prat .hoppa{position:absolute;right:max(16px,env(safe-area-inset-right));top:0;font-size:14px;padding:8px 12px;min-height:40px;background:rgba(40,30,18,.8)}',
  '#av-paus{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));width:44px;padding:0!important;background:rgba(30,22,12,.6)!important;pointer-events:auto;z-index:3}',
  // Pekskärm
  '#av-pek{position:absolute;inset:0;display:none}#av-rot.pek #av-pek.pa{display:block}',
  '#av-spak{position:absolute;left:0;top:32%;bottom:0;width:44%}#av-spak i{position:absolute;width:118px;height:118px;margin:-59px 0 0 -59px;border-radius:50%;border:2px solid rgba(255,240,205,.4);background:rgba(20,16,8,.22);left:calc(max(14px,env(safe-area-inset-left)) + 76px);bottom:34px;top:auto;margin-top:0}#av-spak u{position:absolute;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(255,236,190,.5);left:59px;top:59px}',
  '#av-titta{position:absolute;right:0;top:0;bottom:0;width:56%}',
  '#av-knappar{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));width:236px;height:216px;pointer-events:none}',
  '#av-knappar button{position:absolute;pointer-events:auto;border-radius:50%!important;padding:0!important;min-height:0!important;font-size:13px!important;line-height:1.1;background:rgba(58,38,18,.55)!important;border:2px solid rgba(255,236,190,.5)!important;touch-action:none}#av-knappar button.pa{background:rgba(230,170,80,.65)!important}',
  '#av-tips{position:absolute;left:50%;top:max(60px,env(safe-area-inset-top));transform:translateX(-50%);background:rgba(14,10,5,.9);border:1px solid #b8955a;border-radius:10px;padding:10px 14px;font-size:15px;display:none;pointer-events:none;text-align:center;max-width:86vw}',
  '@media (orientation:portrait){#av-rot.pek #av-tips.vand{display:block;top:30%;animation:avut 6s forwards}@keyframes avut{0%,80%{opacity:1}100%{opacity:0;visibility:hidden}}#av-mal{max-width:70vw}#av-rot.pek #av-replik{width:92vw;bottom:44%}#av-stor{top:18%}}',
  'body.av-pa{overflow:hidden}body.av-pa #melee-ui{position:fixed;inset:0;z-index:9500}#av-rot:not(.pek)~#ark-pad button:not(#ark-skip):not(#ark-again):not(#ark-back){display:none}'
].join('\n');
var rot = null;
function bygg() {
  if (rot) return;
  var st = document.createElement('style'); st.id = 'av-css'; st.textContent = CSS; document.head.appendChild(st);
  rot = document.createElement('div'); rot.id = 'av-rot'; if (AV.PEK) rot.className = 'pek';
  rot.innerHTML = Txt('<canvas id="av-duk" tabindex="0" aria-label="Åskstenen, spelbild"></canvas><div id="av-hud" class="dold"><div id="av-hot"></div><div id="av-mal" aria-live="polite"></div><div id="av-matare"></div><div id="av-vapen"></div><div id="av-sikte"><u></u><u></u><u></u><u></u></div><div id="av-stor"></div><div id="av-replik" aria-live="polite"><img alt=""><div><b></b><span></span></div></div></div><div id="av-pek"><div id="av-titta"></div><div id="av-spak"><i><u></u></i></div><div id="av-knappar"></div></div><button id="av-paus" aria-label="Paus" style="display:none">II</button><div id="av-tips" class="vand">Vänd telefonen på sidan, så blir bilden mycket större.</div><div id="av-prat" role="dialog" aria-label="Samtal"><button class="hoppa">Hoppa över samtalet</button><div><img alt=""><div class="t"><b></b><p></p><small></small></div></div></div><div id="av-svart"></div><div id="av-kort" role="dialog" aria-modal="true"><div></div></div>');
  document.body.appendChild(rot);
  $('av-paus').addEventListener('click', function () { AV.paus(); });
  kopplaInmatning();
}
AV.$ = $;

// ═════════ Renderaren ═════════
// Kvalitet: 0 låg (rakt på skärmen), 1 telefon, 2 dator, 3 högsta
var R = AV.R = { kval: 2, skala: 1, matt: 0 };
function gissaKval() {
  var m = /[?&]kval=(\d)/.exec(q); if (m) return +m[1];
  try { var sp = localStorage.getItem('falttag_askstenen_kval'); if (sp !== null && sp !== '') return +sp; } catch (e) {}
  return AV.PEK ? 1 : 2;
}
AV.SPEC = [
  { dpr: 1, skugga: 0, vaxt: 0.4, post: false, spegel: false, msaa: 0 },
  { dpr: 1.5, skugga: 1024, vaxt: 0.62, post: true, spegel: false, msaa: 0 },
  { dpr: 1.5, skugga: 2048, vaxt: 1, post: true, spegel: true, msaa: 4 },
  { dpr: 2, skugga: 4096, vaxt: 1.35, post: true, spegel: true, msaa: 4 }
];
AV.spec = function () { return AV.SPEC[R.kval]; };
function skapaRenderare() {
  var T = window.THREE;
  if (R.r) return;
  var duk = $('av-duk');
  if (duk.dataset.slut) { var ny = duk.cloneNode(false); delete ny.dataset.slut; duk.parentNode.replaceChild(ny, duk); duk = ny; kopplaDuk(); }
  R.kval = gissaKval();
  R.r = new T.WebGLRenderer({ canvas: duk, antialias: R.kval === 0 || !AV.spec().post, powerPreference: 'high-performance', stencil: false });
  R.r.outputEncoding = T.LinearEncoding;
  R.r.shadowMap.enabled = AV.spec().skugga > 0; R.r.shadowMap.type = T.PCFSoftShadowMap;
  R.r.physicallyCorrectLights = false;
  R.r.autoClear = true;
  try {   // programvarurenderare: håll nere arbetet
    var e = R.r.getContext().getExtension('WEBGL_debug_renderer_info'), n = e ? R.r.getContext().getParameter(e.UNMASKED_RENDERER_WEBGL) : '';
    if (/swiftshader|llvmpipe|software/i.test(n) && !/[?&]kval=/.test(q)) R.kval = 0;
  } catch (e2) {}
  AV.storlek();
}
AV.slappRenderare = function () {   // närstriden har en egen renderare, telefoner tål inte två stora
  if (!R.r) return;
  slappMal(); R.r.dispose(); try { R.r.forceContextLoss(); } catch (e) {} R.r = null; $('av-duk').dataset.slut = '1';
};
AV.storlek = function () {
  if (!R.r || !rot) return;
  var w = rot.clientWidth || innerWidth, h = rot.clientHeight || innerHeight;
  R.w = w; R.h = h;
  R.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, AV.spec().dpr) * R.skala);
  R.r.setSize(w, h, false);
  slappMal();
  if (AV.nu && AV.nu.kam) { AV.nu.kam.aspect = w / h; AV.nu.kam.updateProjectionMatrix(); }
};
var mal = null;
function slappMal() { if (mal) { [mal.scen, mal.a, mal.b, mal.c].forEach(function (m) { if (m) m.dispose(); }); mal = null; } }
var kvadScen, kvadKam, kvad, matLjus, matOska, matSlut;
var VERT = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
function bild(mat, till) { kvad.material = mat; R.r.setRenderTarget(till || null); R.r.render(kvadScen, kvadKam); }
function byggPost() {
  var T = window.THREE;
  if (!kvadScen) {
    kvadScen = new T.Scene(); kvadKam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); kvad = new T.Mesh(new T.PlaneGeometry(2, 2)); kvad.frustumCulled = false; kvadScen.add(kvad);
    var o = function (u, f) { return new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: f, depthTest: false, depthWrite: false }); };
    matLjus = o({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ vec3 c=(texture2D(t,u+d*vec2(-.5,-.5)).rgb+texture2D(t,u+d*vec2(.5,-.5)).rgb+texture2D(t,u+d*vec2(-.5,.5)).rgb+texture2D(t,u+d*vec2(.5,.5)).rgb)*.25; c=min(c,vec3(12.0)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.75,1.6,l),1.0); }');
    matOska = o({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316; c+=(texture2D(t,u+d*3.23).rgb+texture2D(t,u-d*3.23).rgb)*.0703; gl_FragColor=vec4(c,1.0); }');
    matSlut = o({ t: { value: null }, b: { value: null }, tid: { value: 0 }, skada: { value: 0 }, under: { value: 0 }, bloom: { value: .8 }, exp: { value: 1 }, vin: { value: .85 }, matt: { value: 0 }, ton: { value: new T.Vector3(1, 1, 1) }, asp: { value: 1 }, plask: { value: 0 } }, [
      'uniform sampler2D t,b; uniform float tid,skada,under,bloom,exp,vin,matt,asp,plask; uniform vec3 ton; varying vec2 u;',
      'float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
      'vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.0,1.0); }',
      'void main(){ vec2 p=u; vec2 c=u-.5;',
      ' p+=under*vec2(sin(u.y*13.0+tid*2.1),cos(u.x*11.0+tid*1.7))*.0035;',
      ' if(plask>0.0){ vec2 g=floor(vec2(u.x*asp,u.y)*9.0); vec2 f=fract(vec2(u.x*asp,u.y)*9.0)-.5; float r=h(g); vec2 q2=f-vec2(h(g+3.1)-.5,h(g+7.7)-.5+plask*.0)*.6; float d=length(q2*vec2(1.0,.7)); float m=smoothstep(.22*r,.0,d)*step(.45,r)*plask; p+=q2*m*.09; }',
      ' vec3 s=texture2D(t,p).rgb; s+=texture2D(b,p).rgb*bloom;',
      ' s*=exp; s*=ton; float l=dot(s,vec3(.3,.59,.11)); s=mix(s,vec3(l),matt);',
      ' s=aces(s); s*=1.0-vin*pow(length(c*vec2(1.05,1.15)),2.6)*1.5;',
      ' float rk=smoothstep(.28,.78,length(c)); s=mix(s,vec3(.42,.02,.01)*(l*.6+.35),rk*skada);',
      ' s=pow(max(s,0.0),vec3(1.0/2.2)); s+=(h(u*vec2(917.0,653.0)+fract(tid))-.5)*.022;',
      ' gl_FragColor=vec4(s,1.0); }'].join('\n'));
  }
  var pr = R.r.getPixelRatio(), w = Math.max(2, Math.floor(R.w * pr)), h = Math.max(2, Math.floor(R.h * pr));
  var gl2 = R.r.capabilities.isWebGL2, halv = gl2 && R.r.extensions.get('EXT_color_buffer_float');
  var o1 = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: halv ? T.HalfFloatType : T.UnsignedByteType, stencilBuffer: false };
  mal = { hdr: !!halv };
  if (gl2 && AV.spec().msaa) { mal.scen = new T.WebGLMultisampleRenderTarget(w, h, o1); mal.scen.samples = AV.spec().msaa; } else mal.scen = new T.WebGLRenderTarget(w, h, o1);
  var w4 = Math.max(2, w >> 2), h4 = Math.max(2, h >> 2), o2 = Object.assign({}, o1, { depthBuffer: false });
  mal.a = new T.WebGLRenderTarget(w4, h4, o2); mal.b = new T.WebGLRenderTarget(w4, h4, o2);
  mal.w4 = w4; mal.h4 = h4; mal.w = w; mal.h = h;
}
// Ritar scenen med glöd, filmisk ton och skadeton. opt: { skada, under, bloom, exp, vin, matt, ton, plask, ovan: scen2+kam2 (vapnet i handen) }
AV.rita = function (scen, kam, opt) {
  opt = opt || {};
  var r = R.r, T = window.THREE; if (!r) return;
  if (!AV.spec().post) {
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = (opt.exp || 1) * 1.55; r.outputEncoding = T.sRGBEncoding;
    r.setRenderTarget(null); r.autoClear = true; r.render(scen, kam);
    if (opt.ovan) { r.autoClear = false; r.clearDepth(); r.render(opt.ovan.scen, opt.ovan.kam); r.autoClear = true; }
    var sv = $('av-hot'); if (sv) sv.style.boxShadow = opt.skada > 0.02 ? 'inset 0 0 ' + Math.round(R.h * 0.35) + 'px rgba(150,10,0,' + Math.min(0.8, opt.skada).toFixed(2) + ')' : '';
    return;
  }
  if (!mal) byggPost();
  r.toneMapping = T.NoToneMapping; r.outputEncoding = T.LinearEncoding;
  r.setRenderTarget(mal.scen); r.autoClear = true; r.render(scen, kam);
  if (opt.ovan) { r.autoClear = false; r.clearDepth(); r.render(opt.ovan.scen, opt.ovan.kam); r.autoClear = true; }
  matLjus.uniforms.t.value = mal.scen.texture; matLjus.uniforms.d.value.set(2 / mal.w, 2 / mal.h); bild(matLjus, mal.a);
  for (var i = 0; i < 2; i++) {
    var k = 1 + i * 1.6;
    matOska.uniforms.t.value = mal.a.texture; matOska.uniforms.d.value.set(k / mal.w4, 0); bild(matOska, mal.b);
    matOska.uniforms.t.value = mal.b.texture; matOska.uniforms.d.value.set(0, k / mal.h4); bild(matOska, mal.a);
  }
  var u = matSlut.uniforms; u.t.value = mal.scen.texture; u.b.value = mal.a.texture; u.tid.value = AV.tid % 100;
  u.skada.value = opt.skada || 0; u.under.value = opt.under || 0; u.bloom.value = opt.bloom === undefined ? 0.7 : opt.bloom; u.exp.value = (opt.exp || 1) * 1.25;
  u.vin.value = opt.vin === undefined ? 0.85 : opt.vin; u.matt.value = opt.matt || 0; u.plask.value = opt.plask || 0; u.asp.value = R.w / R.h;
  if (opt.ton) u.ton.value.set(opt.ton[0], opt.ton[1], opt.ton[2]); else u.ton.value.set(1, 1, 1);
  bild(matSlut, null);
};
// Städa en scen helt (geometri, material, texturer) när ett moment är slut
AV.stadaScen = function (scen) {
  if (!scen) return;
  scen.traverse(function (o) {
    if (o.geometry && !o.geometry._delad) o.geometry.dispose();
    var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    ms.forEach(function (m) { if (!m._delad) { for (var k in m) if (m[k] && m[k].isTexture && !m[k]._delad) m[k].dispose(); m.dispose(); } });
    if (o.shadow && o.shadow.map) o.shadow.map.dispose();
  });
};

// ═════════ Inmatning ═════════
// AV.in: fram/sid −1..1, dx/dy = blickens rörelse sedan sist, ner{} = nedtryckta knappar, tryck{} = nya tryck
var I = AV.in = { fram: 0, sid: 0, dx: 0, dy: 0, ner: {}, tryck: {}, spak: null };
var tang = {}, KARTA = {};
AV.TANG = { spring: ['ShiftLeft', 'ShiftRight'], skjut: ['ControlRight'], ladda: ['KeyR'], bruk: ['KeyE'], dyk: ['Space'], kniv: ['KeyF', 'KeyE'], spurt: ['ShiftLeft', 'ShiftRight'], v1: ['Digit1'], v2: ['Digit2'], v3: ['Digit3'], v4: ['Digit4'], nasta: ['KeyQ'] };
Object.keys(AV.TANG).forEach(function (k) { AV.TANG[k].forEach(function (c) { (KARTA[c] = KARTA[c] || []).push(k); }); });
function ner(k) { if (!I.ner[k]) I.tryck[k] = true; I.ner[k] = true; }
function upp(k) { I.ner[k] = false; }
AV.tryckt = function (k) { if (I.tryck[k]) { I.tryck[k] = false; return true; } return false; };
AV.nollaIn = function () { tang = {}; I.ner = {}; I.tryck = {}; I.dx = I.dy = 0; I.spak = null; I.fram = I.sid = 0; };
function spelas() { return AV.nu && !AV.iFinal && !AV.nu.egenBild && !AV.pausad && !pratar && !kortSyns(); }
function kopplaDuk() {
  var duk = $('av-duk'), drar = false, sx = 0, sy = 0;
  duk.addEventListener('mousedown', function (e) {
    if (!spelas()) return;
    duk.focus();
    if (AV.nu.pekarlas && document.pointerLockElement !== duk && duk.requestPointerLock) { try { var p = duk.requestPointerLock(); if (p && p.catch) p.catch(function () {}); } catch (x) {} }
    drar = true; sx = e.clientX; sy = e.clientY;
    if (e.button === 0) ner(AV.nu.vanster || 'skjut'); if (e.button === 2) ner(AV.nu.hoger || 'sikta');
  });
  duk.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('mouseup', function (e) { drar = false; if (!AV.nu) return; if (e.button === 0) upp(AV.nu.vanster || 'skjut'); if (e.button === 2) upp(AV.nu.hoger || 'sikta'); });
  window.addEventListener('mousemove', function (e) {
    if (!spelas()) return;
    if (document.pointerLockElement === duk) { I.dx += e.movementX || 0; I.dy += e.movementY || 0; }
    else if (AV.nu.pekarlas && !AV.PEK && (drar || AV._utanLas)) { I.dx += e.clientX - sx; I.dy += e.clientY - sy; sx = e.clientX; sy = e.clientY; }
  });
  duk.addEventListener('wheel', function (e) { if (spelas()) { I.hjul = (I.hjul || 0) + (e.deltaY > 0 ? 1 : -1); e.preventDefault(); } }, { passive: false });
}
function kopplaInmatning() {
  kopplaDuk();
  document.addEventListener('pointerlockchange', function () { if (!document.pointerLockElement && spelas() && AV.nu.pekarlas && !AV.TEST) AV.paus(); });
  window.addEventListener('keydown', function (e) {
    if (!AV.aktiv || AV.iFinal) return;
    if (pratar) { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') { e.preventDefault(); nastaReplik(); } else if (e.code === 'Escape') { e.preventDefault(); slutaPrata(); } return; }
    if (kortSyns()) { if (e.code === 'Escape' && AV.pausad) { e.preventDefault(); AV.fortsatt(); } return; }
    if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); AV.paus(); return; }
    if (/^(Space|Arrow|Tab)/.test(e.code)) e.preventDefault();
    if (!e.repeat) (KARTA[e.code] || []).forEach(ner);
    tang[e.code] = true;
  }, true);
  window.addEventListener('keyup', function (e) { tang[e.code] = false; (KARTA[e.code] || []).forEach(upp); }, true);
  window.addEventListener('blur', function () { AV.nollaIn(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && spelas() && !AV.TEST) AV.paus(); });
  window.addEventListener('resize', function () { AV.storlek(); });
  // spaken (vänster tumme) och blicken (höger tumme)
  var sp = $('av-spak'), knopp = sp.querySelector('u'), ring = sp.querySelector('i'), id = null, ox = 0, oy = 0;
  sp.addEventListener('pointerdown', function (e) { e.preventDefault(); if (id !== null) return; id = e.pointerId; sp.setPointerCapture(id); var r = sp.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; ring.style.left = (ox - r.left) + 'px'; ring.style.top = (oy - r.top) + 'px'; ring.style.bottom = 'auto'; ring.style.marginTop = '-59px'; });
  sp.addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; var dx = e.clientX - ox, dy = e.clientY - oy, l = Math.hypot(dx, dy), m = 52; if (l > m) { dx *= m / l; dy *= m / l; } knopp.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; I.spak = { x: dx / m, y: dy / m, kant: l > m * 1.25 }; });
  function slapp(e) { if (e.pointerId !== id) return; id = null; I.spak = null; knopp.style.transform = ''; ring.style.left = ring.style.top = ring.style.bottom = ring.style.marginTop = ''; }
  sp.addEventListener('pointerup', slapp); sp.addEventListener('pointercancel', slapp);
  AV._blick($('av-titta'));
  // telefonen: ett tryck var som helst går vidare i samtalet
  $('av-rot').addEventListener('click', function (e) { if (!pratar || kortSyns()) return; if (e.target.closest('.hoppa')) slutaPrata(); else if (!e.target.closest('button')) { if (performance.now() - (pratar.t0 || 0) > 350) nastaReplik(); } });
}
AV._blick = function (el) {   // dra för att titta. Används också av skjutknappen, så att man kan sikta och skjuta med samma tumme
  var m = {};
  el.addEventListener('pointerdown', function (e) { e.preventDefault(); m[e.pointerId] = [e.clientX, e.clientY]; try { el.setPointerCapture(e.pointerId); } catch (x) {} });
  el.addEventListener('pointermove', function (e) { var p = m[e.pointerId]; if (!p) return; I.dx += (e.clientX - p[0]) * 2.1; I.dy += (e.clientY - p[1]) * 1.7; p[0] = e.clientX; p[1] = e.clientY; });
  ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function (e) { delete m[e.pointerId]; }); });
};
// Pekknappar för momentet: [{ k:'skjut', t:'Skjut', x, y, d(iameter), blick:true }]
AV.knappar = function (lista) {
  var b = $('av-knappar'); b.innerHTML = '';
  (lista || []).forEach(function (l) {
    var e = document.createElement('button'); e.innerHTML = l.t; e.style.cssText = 'right:' + l.x + 'px;bottom:' + l.y + 'px;width:' + l.d + 'px;height:' + l.d + 'px';
    e.addEventListener('pointerdown', function (ev) { ev.preventDefault(); e.classList.add('pa'); ner(l.k); try { e.setPointerCapture(ev.pointerId); } catch (x) {} });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { e.addEventListener(n, function () { e.classList.remove('pa'); upp(l.k); }); });
    e.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    if (l.blick) AV._blick(e);
    b.appendChild(e);
  });
  $('av-pek').classList.toggle('pa', !!(lista && lista.length));
};
function lasIn() {
  if (AV._bot) { AV._bot(I); return; }
  var f = (tang.KeyW || tang.ArrowUp ? 1 : 0) - (tang.KeyS || tang.ArrowDown ? 1 : 0), s = (tang.KeyD || tang.ArrowRight ? 1 : 0) - (tang.KeyA || tang.ArrowLeft ? 1 : 0);
  if (I.spak) { f = -I.spak.y; s = I.spak.x; if (I.spak.kant) I.spakSpurt = true; else I.spakSpurt = false; } else I.spakSpurt = false;
  var l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
  I.fram = f; I.sid = s;
}

// ═════════ Mätare, mål, repliker ═════════
// lista: [{ id, namn, farg }]
AV.matare = function (lista) { $('av-matare').innerHTML = (lista || []).map(function (m) { return '<div class="av-m"><span>' + m.namn + '</span><i><u id="avm-' + m.id + '" style="background:' + m.farg + '"></u></i></div>'; }).join(''); };
AV.matt = function (id, v) { var e = $('avm-' + id); if (e) e.style.transform = 'scaleX(' + AV.klamp(v, 0, 1).toFixed(3) + ')'; };
var malText = '';
AV.mal = function (t) { if (t === malText) return; malText = t; $('av-mal').innerHTML = t ? '<b>' + AV.NAMN[AV.momentId] + '</b>' + t : ''; };
var storT = 0; AV.stor = function (t, sek) { var e = $('av-stor'); e.textContent = t; e.classList.add('syns'); storT = sek || 2.5; };
AV.hud = function (pa) { $('av-hud').classList.toggle('dold', !pa); $('av-paus').style.display = pa ? '' : 'none'; };
AV.sikte = function (pa) { $('av-sikte').style.display = pa ? 'block' : 'none'; };
var ko = [], replikT = 0;
// Rop under spelets gång: porträtt, namn och text i en ruta. Viktiga rop (bradska) tränger sig före.
AV.ropa = function (vem, text, opt) {
  opt = opt || {};
  if (opt.bradska) { ko = []; replikT = 0; } else if (ko.length > 1) return;
  ko.push({ vem: vem, text: text, t: opt.t || Math.max(2.2, text.length * 0.062) });
};
function repliker(dt) {
  if (storT > 0) { storT -= dt; if (storT <= 0) $('av-stor').classList.remove('syns'); }
  var e = $('av-replik');
  if (replikT > 0) { replikT -= dt; if (replikT <= 0) e.classList.remove('syns'); return; }
  if (!ko.length) return;
  var r = ko.shift(), v = AV.VEM[r.vem] || AV.VEM.rojas;
  var im = e.querySelector('img'); im.style.display = v.bild ? '' : 'none'; if (v.bild) im.src = ROT + v.bild;
  e.querySelector('b').textContent = v.namn; e.querySelector('span').textContent = r.text;
  e.classList.add('syns'); replikT = r.t; tala(r.text, true);
}
// Skadepil: varifrån kom det? vinkel relativt blicken (0 = framifrån)
AV.pil = function (v) { var h = $('av-hot'), p = document.createElement('div'); p.className = 'av-pil'; p.style.transform = 'rotate(' + v + 'rad)'; h.appendChild(p); if (p.animate) p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900 }).onfinish = function () { p.remove(); }; else setTimeout(function () { p.remove(); }, 900); };

// Samtal mellan momenten. lista: [[vem, text], …]
var pratar = null;
function tala(text, avbryt) {
  var id = AV.MANUS && AV.MANUS.tal && AV.MANUS.tal(text); if (!L_pa() || !window.FT || !FT.Tal || AV.TEST) return;
  if (id) { var hos = pratar, har = pratar && pratar.i, sp = FT.Tal.spela(id, { avbryt: avbryt }); if (sp && sp.then && hos) sp.then(function (ok) { if (ok) setTimeout(function () { if (pratar === hos && pratar && pratar.i === har && !AV.pausad) nastaReplik(); }, 600); }); }      // telefonen: samtalet går vidare av sig självt när rösten är klar
  else if (FT.Tal.sagText) { if (avbryt && FT.Tal.tyst) FT.Tal.tyst(); FT.Tal.sagText(text); }      // övningarna på Chileresan har sina repliker i resans manus: de slås upp på texten
}
// läs upp stycken som står på ett kort eller mitt i bilden, om de finns inspelade
AV.sag = function (texter) { if (!L_pa() || !window.FT || !FT.Tal || !FT.Tal.sagFlera || AV.TEST) return; FT.Tal.sagFlera([].concat(texter)); };   // spelas bara om rösterna är gjorda
function L_pa() { return !AV.Ljud || AV.Ljud.pa; }
AV.prat = function (lista, klar) {
  AV.nollaIn(); if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
  pratar = { l: lista, i: -1, klar: klar }; $('av-prat').classList.add('syns'); AV.hud(false); $('av-pek').style.visibility = 'hidden';
  nastaReplik();
};
AV.iPrat = function () { return !!pratar; };
function nastaReplik() {
  if (!pratar) return;
  pratar.i++; pratar.t0 = performance.now();
  if (pratar.i >= pratar.l.length) { slutaPrata(); return; }
  var r = pratar.l[pratar.i], v = AV.VEM[r[0]] || {}, p = $('av-prat'), im = p.querySelector('img');
  im.style.display = v.bild ? '' : 'none'; if (v.bild) im.src = ROT + v.bild;
  p.querySelector('b').textContent = v.namn || ''; p.querySelector('p').textContent = r[1];
  p.querySelector('small').textContent = Txt('Tryck för att fortsätta');
  if (AV.Ljud) AV.Ljud.blad();
  tala(r[1], true);
  if (AV.nu && AV.nu.replik) AV.nu.replik(r[0], pratar.i);
}
function slutaPrata() {
  if (!pratar) return;
  var k = pratar.klar; pratar = null; $('av-prat').classList.remove('syns'); $('av-pek').style.visibility = '';
  if (window.FT && FT.Tal) FT.Tal.tyst();
  AV.nollaIn(); if (k) k();
}

// ═════════ Kort (paus, förlust, val) ═════════
function kortSyns() { return $('av-kort').classList.contains('syns'); }
AV.kort = function (html, knappar) {
  var k = $('av-kort'); AV.nollaIn(); if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
  k.firstChild.innerHTML = html + (knappar ? '<div class="val">' + knappar.map(function (b, i) { return '<button data-i="' + i + '"' + (b.ja ? ' class="ja"' : '') + '>' + b.t + '</button>'; }).join('') + '</div>' : '');
  k.classList.add('syns'); k.scrollTop = 0;
  k.onclick = function (e) { var b = e.target.closest('button[data-i]'); if (!b || !knappar) return; if (AV.Ljud) AV.Ljud.vack(); var f = knappar[+b.getAttribute('data-i')].f; k.classList.remove('syns'); k.onclick = null; f(); };
  var f = k.querySelector('button.ja, button'); if (f && !AV.PEK) f.focus();
};
AV.stangKort = function () { var k = $('av-kort'); k.classList.remove('syns'); k.onclick = null; };
var KVALNAMN = [Txt('Låg'), Txt('Mellan'), Txt('Hög'), Txt('Högsta')];
AV.paus = function () {
  if (!AV.nu || AV.nu.egenBild || AV.pausad || kortSyns() || pratar) return;
  AV.pausad = true; if (AV.Ljud) AV.Ljud.dampa(true);
  AV.kort(Txt('<h2>Paus</h2>{0}', AV.styrning(AV.momentId)), [
    { t: Txt('Fortsätt'), ja: 1, f: AV.fortsatt },
    { t: Txt('Börja om momentet'), f: function () { AV.pausad = false; if (AV.Ljud) AV.Ljud.dampa(false); AV.starteMoment(AV.momentId); } },
    { t: Txt('Grafik: {0}', KVALNAMN[R.kval]), f: function () { AV.pausad = false; AV.sattKval((R.kval + 1) % 4, true); AV.paus(); } },
    { t: Txt('Ljud: {0}', AV.Ljud && AV.Ljud.pa ? Txt('på') : 'av'), f: function () { AV.pausad = false; if (AV.Ljud) AV.Ljud.vaxla(); AV.paus(); } },
    { t: Txt('Avbryt uppdraget'), f: function () { AV.pausad = false; AV.avbryt(); } }
  ]);
};
AV.fortsatt = function () { AV.stangKort(); AV.pausad = false; sist = 0; if (AV.Ljud) AV.Ljud.dampa(false); if (AV.nu && AV.nu.pekarlas && !AV.PEK) { try { var p = $('av-duk').requestPointerLock(); if (p && p.catch) p.catch(function () {}); } catch (e) {} } };
AV.sattKval = function (k, spara) {
  R.kval = k; R.skala = 1; if (spara) try { localStorage.setItem('falttag_askstenen_kval', String(k)); } catch (e) {}
  if (R.r) R.r.shadowMap.enabled = AV.spec().skugga > 0;
  if (AV.nu && AV.nu.kval) AV.nu.kval();
  AV.storlek();
};
AV.styrning = function (id) {
  var t = AV.PEK ? {
    flod: [[Txt('Vänster tumme'), Txt('simma')], [Txt('Dyk'), Txt('håll in, släpp för att gå upp')], [Txt('Kniv'), Txt('hugg, tryck snabbt när du är gripen')], [Txt('Spurt'), Txt('fortare, men det plaskar')]],
    skytte: [[Txt('Vänster tumme'), Txt('gå, dra långt för att springa')], [Txt('Höger tumme'), Txt('titta runt')], [Txt('Skjut'), Txt('dra på knappen för att sikta samtidigt')], [Txt('Vapen'), Txt('byt vapen')], [Txt('Ladda'), Txt('ladda om')]]
  } : {
    flod: [[Txt('W A S D eller pilar'), Txt('simma')], [Txt('Mellanslag'), Txt('håll in för att dyka')], [Txt('F eller vänsterklick'), Txt('hugg med kniven, tryck snabbt när du är gripen')], [Txt('Skift'), Txt('spurta, men det plaskar')]],
    skytte: [['W A S D', Txt('gå')], [Txt('Skift'), Txt('spring')], [Txt('Musen'), Txt('titta och skjut, högerknapp för att sikta')], [Txt('1 till 4 eller hjulet'), Txt('byt vapen')], ['R', Txt('ladda om')]]
  };
  var l = t[id === 'flod' ? 'flod' : 'skytte'];
  return '<table>' + l.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>';
};

// ═════════ Ordningen mellan momenten ═════════
var opt = null, stat = null, svart = false;
AV.tona = function (till, cb, sek) { var s = $('av-svart'); s.style.transition = 'opacity ' + (AV.TEST ? 0 : (sek || 0.5)) + 's'; s.style.opacity = till ? 1 : 0; svart = till; if (cb) { if (AV.TEST) cb(); else setTimeout(cb, (sek || 0.5) * 1000 + 30); } };
function spara(id) { try { if (id) localStorage.setItem(NYCKEL, JSON.stringify({ moment: id, stat: stat })); else localStorage.removeItem(NYCKEL); } catch (e) {} }
function sparat() { try { var s = JSON.parse(localStorage.getItem(NYCKEL) || 'null'); return s && AV.ORDNING.indexOf(s.moment) > 0 ? s : null; } catch (e) { return null; } }
AV.harSparat = function () { NYCKEL = KRIG; var s = sparat(); return s ? AV.NAMN[s.moment] : null; };
AV.glom = function () { try { localStorage.removeItem(KRIG); } catch (e) {} };
function nystat() { return { tid: 0, forsok: {}, hopp: [], hugg: 0, bett: 0, traffar: 0, skott: 0 }; }
AV.starta = function (o) {
  opt = o || {}; if (opt.strid) opt.fran = 'final'; if (opt.bara) opt.fran = opt.bara;      // bara: ett enda moment, till exempel källaren på resan till Chile
  NYCKEL = opt.bara || opt.ovning ? KRIG + '_ovn' : opt.fritt || opt.fristaende || opt.strid ? KRIG + '_fri' : KRIG; bygg(); AV.aktiv = true; AV.iFinal = false; AV.tid = AV.tid || 0;
  document.body.classList.add('av-pa'); rot.style.display = '';
  AV.kort(Txt('<h2>{0}</h2><p id="av-ladd">Laddar uppdraget.</p>', opt.titel || (opt.strid ? Txt('Närstriden') : Txt('Åskstenen'))));
  return AV.ladda(function (i, n) { var e = $('av-ladd'); if (e) e.textContent = Txt('Laddar uppdraget, {0} procent.', Math.round(100 * i / n)); }).then(function () {
    if (!AV.aktiv) return;
    dolj(true); AV.stangKort();
    var s = opt.fran ? null : sparat();
    if (opt.fran) { stat = nystat(); AV.starteMoment(opt.fran); }
    else if (s) AV.kort(Txt('<h2>Åskstenen</h2><p>Elitstyrkan var på väg. Senast kom ni till: <b>{0}</b>.</p>', AV.NAMN[s.moment]), [
      { t: Txt('Fortsätt vid {0}', AV.NAMN[s.moment].toLowerCase()), ja: 1, f: function () { stat = Object.assign(nystat(), s.stat || {}); AV.starteMoment(s.moment); } },
      { t: Txt('Börja om från floden'), f: function () { stat = nystat(); AV.starteMoment('flod'); } },
      { t: Txt('Tillbaka'), f: function () { stang(null); } }]);
    else valjStart();
  }, function (e) {
    AV.kort(Txt('<h2>Uppdraget gick inte att ladda</h2><p>{0}. Kontrollera uppkopplingen och försök igen.</p>', String(e.message || e).replace(/[<&]/g, '')), [{ t: Txt('Försök igen'), ja: 1, f: function () { AV.starta(opt); } }, { t: Txt('Tillbaka'), f: function () { stang(null); } }]);
  });
};
function valjStart() {
  var k = [
    { t: Txt('Ge dig av'), ja: 1, f: function () { AV.helskarm(); stat = nystat(); AV.starteMoment('flod'); } }];
  if (opt.fritt || opt.fristaende) AV.ORDNING.slice(1).forEach(function (m) { k.push({ t: Txt('Hoppa till {0}', AV.NAMN[m].toLowerCase()), f: function () { AV.helskarm(); stat = nystat(); AV.starteMoment(m); } }); });
  k.push({ t: Txt('Tillbaka'), f: function () { stang(null); } });
  AV.kort(Txt('<h2>Åskstenen</h2><p>{0}</p>{1}', AV.MANUS.start, AV.styrning('flod')), k);
}
AV.helskarm = function () {
  if (AV.TEST || document.fullscreenElement) return;
  if (!AV.PEK && innerWidth > 1100) return;      // på dator väljer spelaren själv (F11)
  var d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (!f) return;
  try { var p = f.call(d, { navigationUI: 'hide' }); if (p && p.then) p.then(function () { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); }).catch(function () {}); } catch (e) {}
};
function dolj(pa) { (fore || []).forEach(function (e) { if (pa) { if (e._avd === undefined) e._avd = e.style.visibility; e.style.visibility = 'hidden'; } else if (e._avd !== undefined) { e.style.visibility = e._avd; delete e._avd; } }); }
AV.starteMoment = function (id) {
  AV.stangKort(); AV.pausad = false; spara(id); stat.forsok[id] = (stat.forsok[id] || 0) + 1;
  AV.tona(true, function () {
    if (AV.nu && AV.nu.riv) AV.nu.riv(); AV.nu = null; AV.nollaIn(); ko = []; replikT = 0; $('av-replik').classList.remove('syns'); $('av-stor').classList.remove('syns');
    AV.momentId = id; malText = ''; AV.mal(''); AV.matare([]); $('av-vapen').innerHTML = ''; AV.sikte(false); AV.hud(false);
    var M = AV.MOMENT[id];
    if (M.egenBild) { AV.slappRenderare(); $('av-duk').style.display = 'none'; } else { $('av-duk').style.display = ''; skapaRenderare(); $('av-duk').style.display = ''; }
    if (!M.egenBild) AV.kort(Txt('<h2>{0}</h2><p>Ett ögonblick.</p>', AV.NAMN[id]));
    var bygg2 = function () { AV.nu = M; M.bygg(id, stat); if (!M.egenBild) AV.stangKort(); AV.storlek(); sist = 0; AV.tona(false); if (!igang) loopa(); };
    if (AV.TEST) bygg2(); else setTimeout(bygg2, 40);
  });
};
// Glid över till nästa moment utan att bygga om (raset från djungeln ner i lägret)
AV.overgang = function (id) { AV.momentId = id; stat.forsok[id] = (stat.forsok[id] || 0) + 1; spara(id); malText = ''; };
AV.vunnet = function () {
  var i = AV.ORDNING.indexOf(AV.momentId);
  if (opt.bara || i < 0 || i >= AV.ORDNING.length - 1) { slut(true); return; }
  AV.starteMoment(AV.ORDNING[i + 1]);
};
AV.forlorat = function (text) {
  var id = AV.momentId, n = stat.forsok[id] || 1, k = [{ t: Txt('Försök igen'), ja: 1, f: function () { AV.starteMoment(id); } }];
  if (AV.Ljud) AV.Ljud.forlust();
  if (n >= 2 && id !== 'final') k.push({ t: Txt('Hoppa vidare'), f: function () { stat.hopp.push(id); AV.vunnet(); } });
  k.push({ t: Txt('Ge upp uppdraget'), f: function () { slut(false); } });
  AV.hud(false); AV.nu.dod = true;
  AV.kort(Txt('<h2>Det gick inte</h2><p>{0}</p>{1}', text, n >= 2 ? Txt('<p>Du kan hoppa vidare till nästa moment om du vill.</p>') : ''), k);
};
AV.avbryt = function () { AV.kort(Txt('<h2>Avbryta uppdraget?</h2><p>Du kan fortsätta från samma moment senare.</p>'), [{ t: Txt('Spela vidare'), ja: 1, f: function () { sist = 0; } }, { t: Txt('Lämna för nu'), f: function () { stang(null); } }]); };
function slut(lyckat) {
  spara(null); var s = stat; s.lyckat = lyckat; AV.senasteStat = s;
  if (AV.nu && AV.nu.riv) AV.nu.riv(); AV.nu = null; AV.iFinal = false;
  if (!lyckat || opt.bara || opt.ovning) { stang({ lyckat: !!lyckat, stat: s }); return; }      // övningarna har sina egna slutkort
  if (opt.strid) { AV.hud(false); AV.kort(Txt('<h2>Striden är över</h2>{0}', (opt.stridSlut || [Txt('El Pombero fick till slut sin sake. Det är tyst mellan träden. Nästan.')]).map(function (t) { return '<p>' + t + '</p>'; }).join('')), [{ t: opt.fritt ? Txt('Klart') : Txt('Vidare'), ja: 1, f: function () { stang({ lyckat: true, stat: s }); } }]); return; }
  AV.hud(false); AV.tona(false);
  var m = Math.max(1, Math.round(s.tid / 60));
  AV.kort(Txt('<h2>{0}</h2>{1}<p>Tid: {2}{3}. Kajmaner avvisade med kniv: {4}. Bett: {5}.{6}</p>', AV.MANUS.slutRubrik, AV.MANUS.slut.map(function (t) { return '<p>' + t + '</p>'; }).join(''), m, m === 1 ? Txt(' minut') : Txt(' minuter'), s.hugg, s.bett, s.skott ? Txt(' Träffsäkerhet: {0} procent.', Math.round(100 * s.traffar / s.skott)) : ''),
    [{ t: opt.fristaende ? Txt('Till början') : opt.fritt ? Txt('Klart') : Txt('Hem till kriget'), ja: 1, f: function () { stang({ lyckat: true, stat: s }); } }]);
}
function stang(res) {
  if (AV.nu && AV.nu.riv) AV.nu.riv(); AV.nu = null; AV.aktiv = false; AV.iFinal = false; AV.stangKort(); AV.hud(false); AV.knappar(null);
  if (AV.Ljud) AV.Ljud.stopp(); if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
  if (!window.PM && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  AV.slappRenderare(); dolj(false); rot.style.display = 'none'; document.body.classList.remove('av-pa');
  if (opt.klar) opt.klar(res);
}
AV.stangNu = function () { stang(null); };
AV.stat = function () { return stat; };
AV.lage = function () { return opt || {}; };

// ═════════ Klockan ═════════
var igang = false, sist = 0, medel = 16, langsamt = 0;
function steg(dt) {
  if (!AV.nu) return;
  AV.tid += dt;
  if (AV.pausad) return;
  repliker(dt);
  if (kortSyns()) { if (AV.nu.stilla) AV.nu.stilla(dt); return; }
  if (!pratar) { lasIn(); stat.tid += dt; } else { I.fram = I.sid = I.dx = I.dy = 0; }
  AV.nu.steg(dt, !!pratar);
  I.dx = I.dy = 0; I.tryck = {}; I.hjul = 0;
}
function loopa() {
  if (AV.TEST) return;
  igang = true;
  requestAnimationFrame(function varv(t) {
    if (!AV.aktiv) { igang = false; return; }
    requestAnimationFrame(varv);
    if (!AV.nu || AV.nu.egenBild) return;
    var ms = sist ? t - sist : 16; sist = t;
    // Håll takten: sänk upplösningen lite i taget om enheten inte hinner med, och höj aldrig av sig självt mer än till 1
    if (ms < 400 && !AV.pausad) { medel += (ms - medel) * 0.04; if (medel > 27) langsamt++; else langsamt = Math.max(0, langsamt - 2); if (langsamt > 90) { langsamt = 0; medel = 20; if (R.skala > 0.62) { R.skala *= 0.84; AV.storlek(); } else if (R.kval > 0) { AV.sattKval(R.kval - 1); } } }
    steg(Math.min(0.05, ms / 1000));
    if (AV.nu && AV.nu.rita && !AV.pausad) AV.nu.rita();
  });
}
AV._test = { steg: function (n, dt) { for (var i = 0; i < (n || 1); i++) steg(dt || 1 / 30); }, rita: function () { if (AV.nu && AV.nu.rita) AV.nu.rita(); }, hoppaPrat: function () { var n = 0; while (pratar && n++ < 20) slutaPrata(); }, stat: function () { return stat; }, sparat: sparat, slut: slut, kortSyns: kortSyns };
})();
