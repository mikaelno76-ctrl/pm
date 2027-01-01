/* Fälttåget – koleran i lägret, skärmen (ft_kolera_ui.js). Logiken finns i ft_kolera.js.
   Lägret ses uppifrån: tolv kompanier, fyra vattenplatser, två latriner, sjukhuset och köket.
   Vattenbärarna går sina stigar hela dagen, och den som ser efter vart de går har halva svaret.
   Tryck på ett kompani för att låta Capitana Gómez fråga ut det, och på en vattenplats,
   en latrin eller sjukhuset för att sätta arbetslagen i arbete. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U, K = FT.Kolera, e = U.esc;
var PF = { A: '#8fd0ff', B: '#5fe0c0', C: '#ffb45a', D: '#dba6ff' };
var BACK = [[352, -20], [322, 60], [300, 130], [318, 215], [385, 300], [470, 385], [530, 490], [600, 536], [655, 578], [735, 640], [840, 700], [1020, 770]];
var LAGUN = { x: 880, y: 215, rx: 112, ry: 78 }, KOK = { x: 348, y: 660 }, GRAV = { x: 22, y: 852, b: 132, h: 130 }, TJARA = [[690, 250], [738, 345], [690, 440]];

(function () {
  var s = document.createElement('style');
  s.textContent = '.ko-panel{position:absolute;z-index:3;display:flex;flex-direction:column;background:linear-gradient(#2a2014,#17130d);border-top:1px solid #6b5330;box-sizing:border-box;font-size:15px;line-height:1.42;color:#eadfc4}' +
    '.ko-panel.sida{border-top:0;border-left:1px solid #6b5330}.ko-rull{flex:1;overflow-y:auto;padding:8px 12px 4px;touch-action:pan-y;-webkit-overflow-scrolling:touch}' +
    '.ko-fot{flex:none;display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;padding:7px 12px max(8px,env(safe-area-inset-bottom));border-top:1px solid rgba(138,116,68,.5);background:#1c150c}' +
    '.ko-fot .ko-kvar{flex:1 1 120px;font-size:13px;color:#d9c9a0;line-height:1.3}.ko-fot b{color:#f0d48a;font-weight:normal}' +
    '.ko-panel h3{margin:2px 0 3px;color:#f0d48a;font-weight:normal;font-size:17px}.ko-panel p{margin:5px 0}.ko-tal{color:#c9b98e;font-size:13.5px}' +
    '.ko-not{border-left:3px solid #8a7444;padding:1px 0 1px 9px;margin:7px 0}.ko-not.ny{border-color:#f0d48a}.ko-not small{display:block;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#c9b98e}.ko-not.lakare{border-color:#7a6a8a}.ko-not.lakare small{color:#b9a8c9}' +
    '.ko-citat{font-style:italic;background:rgba(60,44,22,.6);border:1px solid #6b5330;border-radius:8px;padding:7px 10px;margin:6px 0}' +
    '.ko-bok{width:100%;border-collapse:collapse;font-size:14px;margin:4px 0 6px}.ko-bok td{padding:4px 6px 4px 0;vertical-align:top;border-top:1px solid rgba(138,116,68,.3)}.ko-bok td:first-child{white-space:nowrap;padding-right:10px}.ko-bok i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}' +
    '.ko-kn{display:flex;flex-wrap:wrap;gap:6px;margin:7px 0 4px}.ko-panel .mo-b.liten{padding:7px 11px;min-height:38px;font-size:14.5px}.ko-prick{display:inline-block;width:9px;height:9px;border-radius:50%;background:#f0d48a;margin-left:3px;vertical-align:1px}.ko-prick.slut{background:#4a3a20}' +
    '.ko-panel details summary{cursor:pointer;color:#c9b98e;font-size:13.5px;margin:6px 0 2px}.ko-ban{background:rgba(106,83,18,.42);border:1px solid #a58a52;border-radius:8px;padding:6px 10px;margin:0 0 8px;color:#fff2c4}';
  document.head.appendChild(s);
})();

function slinga(c, pkt) { c.beginPath(); c.moveTo(pkt[0][0], pkt[0][1]); for (var i = 1; i < pkt.length - 1; i++) { var mx = (pkt[i][0] + pkt[i + 1][0]) / 2, my = (pkt[i][1] + pkt[i + 1][1]) / 2; c.quadraticCurveTo(pkt[i][0], pkt[i][1], mx, my); } c.lineTo(pkt[pkt.length - 1][0], pkt[pkt.length - 1][1]); }
function palm(c, x, y, s, r) {
  c.fillStyle = 'rgba(20,30,12,.28)'; c.beginPath(); c.ellipse(x + s * 0.3, y + s * 0.35, s * 0.9, s * 0.7, 0, 0, 7); c.fill();
  var n = 7 + Math.floor(r() * 3), a0 = r() * 6.28;
  for (var i = 0; i < n; i++) { var a = a0 + i * 6.283 / n + (r() - 0.5) * 0.3, l = s * (0.8 + 0.4 * r()); c.strokeStyle = 'rgb(' + Math.floor(40 + r() * 30) + ',' + Math.floor(86 + r() * 40) + ',' + Math.floor(34 + r() * 16) + ')'; c.lineWidth = s * 0.26; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + 0.3) * l * 0.6, y + Math.sin(a + 0.3) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  c.fillStyle = '#5a4426'; c.beginPath(); c.arc(x, y, s * 0.16, 0, 7); c.fill();
}
function talt(c, x, y, b, h, farg) {
  c.fillStyle = 'rgba(24,20,10,.3)'; c.fillRect(x - b / 2 + 2.5, y - h / 2 + 3, b, h);
  c.fillStyle = farg; c.fillRect(x - b / 2, y - h / 2, b, h); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x - b / 2, y, b, h / 2);
  c.strokeStyle = 'rgba(70,56,34,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - b / 2, y); c.lineTo(x + b / 2, y); c.stroke();
}
function stig(a, b, fro) { var dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, o = (((fro * 37) % 11) / 11 - 0.5) * 0.24 * l; return { ax: a.x, ay: a.y, kx: (a.x + b.x) / 2 - dy / l * o, ky: (a.y + b.y) / 2 + dx / l * o, bx: b.x, by: b.y, l: l }; }
function stigP(s, t) { var u = 1 - t; return { x: u * u * s.ax + 2 * u * t * s.kx + t * t * s.bx, y: u * u * s.ay + 2 * u * t * s.ky + t * t * s.by }; }

Mo.spel.kolera = function (opt) {
  var krig = opt.krig || {}, tek = krig.tek || {}, G = null, vald = null, panel, rull, fot, bg = null, bgSmuts = true, kx = 0, ky = 0, sida = 300, sk = 0.3, natt = 0, nattFas = 0, nyaNot = 0, visaNya = 0, ban = '', M;
  function nyttSpel() { G = K.nytt(Mo.TEST ? 4242 : ((Date.now() & 0xfffff) + Math.floor(Math.random() * 9999)), { hygien: true, kokt: tek.kokt, karantan: tek.karantan }, Mo.TEST ? 'B' : null); vald = null; bgSmuts = true; natt = 0; nattFas = 0; nyaNot = 0; visaNya = 3; ban = ''; }
  function plats(M) {
    var topp = 46, por = M.H > M.B * 1.12;
    if (por) { sida = Math.floor(Math.min(M.B, (M.H - topp) * 0.47)); kx = Math.floor((M.B - sida) / 2); ky = topp; panel.className = 'ko-panel'; panel.style.cssText = 'left:0;right:0;bottom:0;top:' + (topp + sida) + 'px'; }
    else { sida = Math.floor(Math.min(M.H - topp, M.B * 0.6)); kx = 0; ky = topp + Math.floor((M.H - topp - sida) / 2); panel.className = 'ko-panel sida'; panel.style.cssText = 'top:' + topp + 'px;bottom:0;right:0;left:' + sida + 'px'; }
    sk = sida / 1000; bgSmuts = true;
  }
  // ── bakgrunden: marken, bäcken, lagunen, stigarna och allt som står still ──
  function ritaBg(M) {
    var d = M.dpr, n = Math.round(sida * d); if (!bg || bg.width !== n) bg = U.duk(n, n);
    var c = bg.getContext('2d'), r = U.rng(11), i; c.setTransform(d * sk, 0, 0, d * sk, 0, 0);
    c.fillStyle = '#76844a'; c.fillRect(0, 0, 1000, 1000);
    for (i = 0; i < 300; i++) { c.fillStyle = 'rgba(' + [[98, 118, 58], [140, 138, 78], [84, 104, 52], [128, 122, 70]][i % 4].join(',') + ',' + (0.1 + 0.16 * r()) + ')'; c.beginPath(); c.ellipse(r() * 1000, r() * 1000, 20 + r() * 70, 14 + r() * 40, r() * 3, 0, 7); c.fill(); }
    // sankmarken kring lagunen
    c.fillStyle = 'rgba(58,84,48,.5)'; c.beginPath(); c.ellipse(LAGUN.x + 10, LAGUN.y + 6, LAGUN.rx + 46, LAGUN.ry + 40, 0, 0, 7); c.fill();
    // trampad jord kring tält, kök och vattenplatser
    c.fillStyle = 'rgba(170,146,98,.5)'; G.komp.forEach(function (k) { c.beginPath(); c.ellipse(k.x, k.y + 4, 66, 40, 0, 0, 7); c.fill(); });
    c.beginPath(); c.ellipse(KOK.x, KOK.y, 52, 36, 0, 0, 7); c.fill(); K.PLATSER.forEach(function (p) { var P = K.PLATS[p]; c.beginPath(); c.ellipse(P.x, P.y, 34, 26, 0, 0, 7); c.fill(); });
    // stigarna: ett nät av upptrampade stigar mellan tälten, vattenplatserna och köket. Stigarna visar
    // vart man KAN gå, inte vart varje kompani går. Det ser man på vattenbärarna.
    c.lineCap = 'round';
    function trampa(a, b, fro, br) { var s = stig(a, b, fro); c.strokeStyle = 'rgba(176,152,102,.5)'; c.lineWidth = br; c.beginPath(); c.moveTo(s.ax, s.ay); c.quadraticCurveTo(s.kx, s.ky, s.bx, s.by); c.stroke(); c.strokeStyle = 'rgba(198,176,128,.4)'; c.lineWidth = br * 0.45; c.stroke(); }
    G.komp.forEach(function (k) { var p = K.hamtar(G, k) || k.v; trampa(k, K.PLATS[k.v], k.id, 7.5); trampa(k, K.PLATS[k.v2], k.id + 5, 7.5); if (p !== k.v && p !== k.v2) trampa(k, K.PLATS[p], k.id + 9, 7.5); trampa(k, KOK, k.id + 3, 6); });
    // bäcken
    c.lineJoin = 'round'; slinga(c, BACK); c.strokeStyle = '#5a6638'; c.lineWidth = 46; c.stroke(); c.strokeStyle = '#3f7c8a'; c.lineWidth = 30; c.stroke(); c.strokeStyle = '#5c9aa6'; c.lineWidth = 16; c.stroke();
    // lagunen
    var lg = c.createRadialGradient(LAGUN.x, LAGUN.y, 10, LAGUN.x, LAGUN.y, LAGUN.rx); lg.addColorStop(0, '#4f8f98'); lg.addColorStop(1, '#356e78'); c.fillStyle = '#4c5c34'; c.beginPath(); c.ellipse(LAGUN.x, LAGUN.y, LAGUN.rx + 8, LAGUN.ry + 8, 0, 0, 7); c.fill(); c.fillStyle = lg; c.beginPath(); c.ellipse(LAGUN.x, LAGUN.y, LAGUN.rx, LAGUN.ry, 0, 0, 7); c.fill();
    for (i = 0; i < 26; i++) { var a = r() * 6.28, q = Math.sqrt(r()) * 0.92, lx = LAGUN.x + Math.cos(a) * LAGUN.rx * q, ly = LAGUN.y + Math.sin(a) * LAGUN.ry * q; c.fillStyle = '#4f8a3e'; c.beginPath(); c.arc(lx, ly, 5 + r() * 4, 0.4, 6.1); c.lineTo(lx, ly); c.fill(); if (i % 4 === 0) { c.fillStyle = '#f4ecf0'; c.beginPath(); c.arc(lx + 2, ly - 1, 2.6, 0, 7); c.fill(); } }
    // vass längs vattnet
    c.strokeStyle = 'rgba(44,70,30,.7)'; c.lineWidth = 2; for (i = 0; i < 90; i++) { var t = r(), j = Math.floor(t * (BACK.length - 1)), f = t * (BACK.length - 1) - j, bx = BACK[j][0] + (BACK[j + 1][0] - BACK[j][0]) * f, by = BACK[j][1] + (BACK[j + 1][1] - BACK[j][1]) * f, sd = r() < 0.5 ? -1 : 1; c.beginPath(); c.moveTo(bx + sd * 19 + r() * 6, by + r() * 8); c.lineTo(bx + sd * 22 + r() * 6, by - 8 - r() * 6); c.stroke(); }
    // tvättstenarna, vadet och brunnen
    var B_ = K.PLATS.B; c.fillStyle = '#b9b4a4'; [[-14, 4], [2, -6], [16, 6], [-2, 12]].forEach(function (o) { c.beginPath(); c.ellipse(B_.x + o[0], B_.y + o[1] + 10, 10, 6.5, 0.3, 0, 7); c.fill(); });
    var A_ = K.PLATS.A; c.fillStyle = '#c9c4b0'; for (i = 0; i < 6; i++) { c.beginPath(); c.ellipse(A_.x - 16 + i * 7, A_.y + (i % 2) * 5 - 2, 4.5, 3.4, 0, 0, 7); c.fill(); }
    var C_ = K.PLATS.C; c.fillStyle = '#8a8474'; c.beginPath(); c.arc(C_.x, C_.y, 15, 0, 7); c.fill(); c.fillStyle = '#16242a'; c.beginPath(); c.arc(C_.x, C_.y, 9.5, 0, 7); c.fill(); c.strokeStyle = '#4a3420'; c.lineWidth = 4; c.beginPath(); c.moveTo(C_.x - 19, C_.y); c.lineTo(C_.x + 19, C_.y); c.stroke();
    var D_ = K.PLATS.D; c.fillStyle = '#6a5234'; c.fillRect(D_.x - 4, D_.y - 14, 30, 7); c.fillRect(D_.x + 2, D_.y - 16, 4, 12); c.fillRect(D_.x + 16, D_.y - 16, 4, 12);
    // köket
    c.fillStyle = 'rgba(24,20,10,.3)'; c.fillRect(KOK.x - 31, KOK.y - 19, 66, 30); c.fillStyle = '#b79a68'; c.fillRect(KOK.x - 34, KOK.y - 22, 66, 30); c.strokeStyle = '#6a5234'; c.lineWidth = 2; c.strokeRect(KOK.x - 34, KOK.y - 22, 66, 30);
    c.fillStyle = '#2a2420'; [[-16, 22], [12, 24]].forEach(function (o) { c.beginPath(); c.arc(KOK.x + o[0], KOK.y + o[1], 7, 0, 7); c.fill(); });
    // hästarna
    c.strokeStyle = '#5a4426'; c.lineWidth = 3; c.beginPath(); c.ellipse(928, 72, 52, 40, 0, 0, 7); c.stroke(); for (i = 0; i < 7; i++) { c.fillStyle = ['#5a3c22', '#3a2a1a', '#7a5a36'][i % 3]; c.beginPath(); c.ellipse(900 + r() * 56, 50 + r() * 44, 9, 4.5, r() * 3, 0, 7); c.fill(); }
    // kyrkogården
    c.fillStyle = 'rgba(150,128,86,.7)'; c.fillRect(GRAV.x, GRAV.y, GRAV.b, GRAV.h); c.strokeStyle = '#5a4426'; c.lineWidth = 2.5; c.strokeRect(GRAV.x, GRAV.y, GRAV.b, GRAV.h);
    // palmer där det är fritt
    var hinder = G.komp.map(function (k) { return [k.x, k.y, 86]; }).concat(K.PLATSER.map(function (p) { return [K.PLATS[p].x, K.PLATS[p].y, 60]; }), BACK.map(function (b) { return [b[0], b[1], 60]; }), [[LAGUN.x, LAGUN.y, 150], [KOK.x, KOK.y, 80], [80, 915, 110], [928, 72, 80], [232, 452, 70], [196, 548, 70], [62, 520, 60], [548, 452, 50], [232, 236, 50], [752, 196, 50], [918, 612, 50], [462, 938, 50], [950, 925, 50]], TJARA.map(function (b) { return [b[0], b[1], 40]; }));
    var satta = 0, vakt = 0; while (satta < 30 && vakt++ < 600) { var px = 20 + r() * 960, py = 20 + r() * 960, ok = hinder.every(function (h) { return Math.hypot(h[0] - px, h[1] - py) > h[2]; }); if (!ok) continue; palm(c, px, py, 15 + r() * 9, r); hinder.push([px, py, 34]); satta++; }
    bgSmuts = false;
  }
  function X(x) { return kx + x * sk; } function Y(y) { return ky + y * sk; }
  function sakNamn(s) { return s === 'sjukhus' ? 'Sjukhuset' : (G.latrin[s === 'latrin1' ? 1 : 2] ? 'Den nya latrinen' : G.orsak === s ? K.LAGE[s].namn : K.LAGE[s].namnOfarlig); }
  function mal() {      // allt som går att trycka på
    var l = G.komp.map(function (k) { return { typ: 'komp', id: k.id, x: k.x, y: k.y, r: 62 }; });
    K.PLATSER.forEach(function (p) { l.push({ typ: 'plats', id: p, x: K.PLATS[p].x, y: K.PLATS[p].y, r: 54 }); });
    ['latrin1', 'latrin2', 'sjukhus'].forEach(function (s) { var v = K.var(G, s); l.push({ typ: 'sak', id: s, x: v.x, y: v.y, r: 50 }); });
    return l;
  }
  function valdPos() { if (!vald) return null; return mal().filter(function (m) { return m.typ === vald.typ && m.id === vald.id; })[0]; }
  // ── panelen ──
  function prickar(n, max) { var h = ''; for (var i = 0; i < max; i++) h += '<span class="ko-prick' + (i < n ? '' : ' slut') + '"></span>'; return h; }
  function notHtml(j, ny) { return '<div class="ko-not' + (ny ? ' ny' : '') + (j.vem === 'lakare' ? ' lakare' : '') + '"><small>' + (j.vem === 'lakare' ? 'Överläkaren' : 'Capitana Gómez') + ' · dag ' + j.dag + '</small>' + e(j.text) + '</div>'; }
  function bokHtml() {
    var bok = K.bok(G), n = 0; bok.forEach(function (b) { n += b.komp.length; });
    if (!n) return '<p class="ko-tal">Gómez bok är tom. Tryck på ett kompani på kartan för att låta henne fråga ut det.</p>';
    return '<table class="ko-bok">' + bok.map(function (b) { return '<tr><td><i style="background:' + PF[b.plats] + '"></i>' + e(K.PLATS[b.plats].namn) + '</td><td>' + (b.komp.length ? b.komp.map(function (k) { return K.ORDNING[k.id - 1] + ' (' + k.sjuka + ')' + (k.mate ? ' kokar' : ''); }).join(', ') : '<span class="ko-tal">ingen utfrågad</span>') + '</td></tr>'; }).join('') + '</table><p class="ko-tal">Inom parentes: sjuka och döda hittills.</p>';
  }
  function knapp(a, text, kan, m) { return '<button class="mo-b liten' + (a === 'natt' ? ' gron' : '') + '" data-a="' + a + '"' + (m != null ? ' data-m="' + m + '"' : '') + (kan ? '' : ' disabled') + '>' + e(text) + '</button>'; }
  function lag(n) { return n === 1 ? '1 arbetslag' : n + ' arbetslag'; }
  function valdHtml() {
    var h = '', v = vald;
    if (v.typ === 'komp') {
      var k = K.komp(G, v.id); h = '<h3>' + e(K.kompNamn(k.id).replace(/^./, function (x) { return x.toUpperCase(); })) + '</h3><p>' + k.frisk + ' friska · ' + k.sjuk + ' sjuka · ' + k.dod + ' döda' + (k.nya ? ' <span style="color:#ffb090">(+' + k.nya + ' i natt)</span>' : '') + '</p>';
      if (k.fragad) h += '<div class="ko-citat">"' + e(K.svar(G, k)) + '"</div>' + (K.hamtar(G, k) !== k.v ? '<p class="ko-tal">Nu när ' + e(K.PLATS[k.v].kort) + ' vaktas går de till ' + e((K.PLATS[K.hamtar(G, k)] || K.PLATS[k.v]).kort) + '.</p>' : '');
      else h += '<div class="ko-kn">' + knapp('fraga', 'Låt Gómez fråga ut dem', K.kanFraga(G, k.id), k.id) + '</div>' + (G.fragor <= 0 && !G.flytt ? '<p class="ko-tal">Gómez hinner inte fråga fler i dag.</p>' : '');
    } else if (v.typ === 'plats') {
      var P = K.PLATS[v.id], pl = G.plats[v.id], kanda = G.komp.filter(function (c) { return c.fragad && c.v === v.id; });
      h = '<h3><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + PF[v.id] + ';margin-right:7px"></i>' + e(P.namn) + '</h3><p>' + e(P.text) + '</p>';
      if (pl.vakt) h += '<p><b style="color:#ffb090;font-weight:normal">Vakter står här.</b> Ingen hämtar vatten på den här platsen.</p>'; else if (pl.staende) h += '<p><b style="color:#9fd08a;font-weight:normal">Kokkittlar står här.</b> Allt vatten kokas innan det bärs till tälten.</p>'; else if (pl.kokas) h += '<p><b style="color:#9fd08a;font-weight:normal">Vattnet härifrån kokas i dag.</b></p>';
      h += '<p class="ko-tal">' + (kanda.length ? 'Enligt Gómez bok hämtar ' + kanda.map(function (c) { return K.ORDNING[c.id - 1]; }).join(', ') + ' kompaniet sitt vatten här.' : 'Gómez har inte frågat ut något kompani som hämtar här.') + '</p><div class="ko-kn">' +
        (pl.vakt ? knapp('vaktbort', 'Dra in vakterna', K.kan(G, 'vaktbort', v.id), v.id) : knapp('vakt', 'Sätt ut vakter (' + lag(1) + ')', K.kan(G, 'vakt', v.id), v.id)) +
        (pl.vakt || pl.staende ? '' : knapp('koka', (tek.kokt ? 'Ställ upp kokkittlar' : 'Koka vattnet härifrån i dag') + ' (' + lag(1) + ')', K.kan(G, 'koka', v.id), v.id)) + '</div>';
    } else {
      var flyttad = v.id === 'sjukhus' ? G.sjukhusFlyttat : G.latrin[v.id === 'latrin1' ? 1 : 2], sj = K.summa(G).sjuk;
      h = '<h3>' + e(sakNamn(v.id)) + '</h3><p>' + (v.id === 'sjukhus' ? sj + ' sjuka ligger här och i tälten runt om. ' : '') + e(K.sakText(G, v.id)) + '</p>';
      if (!flyttad) h += '<div class="ko-kn">' + (v.id === 'sjukhus' ? knapp('sjukhus', 'Flytta sjukhuset (' + lag(2) + ')', K.kan(G, 'sjukhus')) : knapp('latrin', 'Gräv en ny längre bort (' + lag(1) + ')', K.kan(G, 'latrin', v.id === 'latrin1' ? 1 : 2), v.id === 'latrin1' ? 1 : 2)) + '</div>';
    }
    return h + '<div class="ko-kn">' + knapp('avmarkera', '‹ Journalen och boken', true) + '</div>';
  }
  function panelen() {
    if (!G) return; var s = K.summa(G), h;
    M.status(Txt('Dag {0} av {1} · {2} sjuka · {3} döda', Math.min(G.dag, K.DAGAR), K.DAGAR, s.sjuk, s.dod));
    // telefonen: ett besked överst och fyra vattenplatser med var sin knapp
    var k = vald && vald.typ === 'komp' ? K.komp(G, vald.id) : null, ny = nyaNot > 0 ? G.journal.slice(-nyaNot).filter(function (x) { return x.vem !== 'lakare'; }).pop() : null, bok = K.bok(G), fr = bok.some(function (b) { return b.komp.length; });
    h = '<div class="ko-besked">' + (k ? Txt('<b>{0}, {1} drabbade</b> {2}', e(K.kompNamn(k.id).replace(/^./, function (x) { return x.toUpperCase(); })), k.sjuk + k.dod, k.fragad ? '”' + e(K.svar(G, k)) + '”' : Txt('Gómez hinner inte fråga fler i dag.')) : ban ? e(ban) + (ny ? ' ' + e(ny.text) : '') : fr ? Txt('Vilket vatten gör dem sjuka? Fråga fler, eller stäng en plats.') : Txt('Tryck på ett tält och fråga var de hämtar sitt vatten.')) + '</div>';
    h += '<div class="ko-platser">' + bok.map(function (b) { var sj = 0, vk = G.plats[b.plats].vakt; b.komp.forEach(function (x) { sj += x.sjuka; }); return '<button class="mo-b ko-ruta' + (vk ? ' stangd' : '') + '" data-a="' + (vk ? 'vaktbort' : 'vakt') + '" data-m="' + b.plats + '"' + (K.kan(G, vk ? 'vaktbort' : 'vakt', b.plats) ? '' : ' disabled') + '><i style="background:' + PF[b.plats] + '"></i><b>' + (vk ? Txt('Öppna') : Txt('Stäng')) + ' ' + e({ A: Txt('vadet'), B: Txt('tvättstenarna'), C: Txt('brunnen'), D: Txt('lagunen') }[b.plats]) + '</b><small>' + (vk ? Txt('Vakter står där') : b.komp.length ? Txt('{0} sjuka i {1}{2}', sj, b.komp.length, b.komp.length === 1 ? Txt(' kompani') : Txt(' kompanier')) : Txt('Ingen utfrågad än')) + '</small></button>'; }).join('') + '</div>';
    rull.innerHTML = h; void valdHtml; void bokHtml; void notHtml; void lag;
    fot.innerHTML = Txt('<div class="ko-kvar">Frågor kvar i dag {0}</div>{1}', prickar(G.fragor, K.fragorPerDag(G)), knapp('natt', G.dag >= K.DAGAR ? Txt('Sista natten ›') : Txt('Nästa morgon ›'), true));
    rull.scrollTop = 0;
  }
  function gor(a, m) {
    if (M.paus || M.slut || nattFas) return;
    if (a === 'avmarkera') { vald = null; return panelen(); }
    ban = ''; vald = null; nyaNot = 0;
    if (a === 'fraga') { var t = K.fraga(G, +m); if (t) M.ljud.klick(); return panelen(); }
    if (a === 'natt') return natten();
    if (a === 'flytta') return M.kort('<h2>Flytta hela lägret?</h2><p>' + e(K.ATGARD.flytta.text) + '</p><p>Det löser saken var felet än sitter, men det är den dyraste utvägen.</p>', [['Bryt upp lägret', function () { M.fortsatt(); var t2 = K.gor(G, 'flytta'); if (t2) { ban = t2; vald = null; bgSmuts = true; } panelen(); }, 'gron'], ['Nej, vänta', function () { M.fortsatt(); }]]);
    var mm = a === 'latrin' ? +m : m, txt = K.gor(G, a, mm);
    if (txt) { ban = txt; bgSmuts = true; if (a === 'tjara') M.ljud.brus(0.5, 700, 0.6, 0.08); else M.ljud.ton(300, 240, 0.12, 'triangle', 0.06); }
    panelen();
  }
  function natten() {
    if (nattFas) return; nattFas = 1; natt = 0; M.ljud.ton(196, 196, 0.5, 'sine', 0.05); panelen();
    if (Mo.TEST || Mo.lugnt()) { natt = 1; morgon(); }
  }
  function morgon() {
    var fore = G.journal.length, rap = K.natt(G); nattFas = 2; bgSmuts = true; nyaNot = G.journal.length - fore; visaNya = Math.max(2, nyaNot); vald = null;
    if (G.slut) { if (Mo.TEST || Mo.lugnt()) natt = 0; return slut(rap); }
    ban = Txt('Dag {0}. I natt insjuknade {1} och {2} dog.{3}', G.dag, rap.nya, rap.doda, rap.rader.length ? ' ' + rap.rader.join(' ') : '');
    if (rap.doda) M.ljud.ton(330, 320, 1.4, 'sine', 0.05, 0.2); panelen();
    if (Mo.TEST || Mo.lugnt()) { natt = 0; nattFas = 0; }
  }
  function slut(rap) {
    var b = K.betyg(G), P = K.PLATS[G.kalla], rader = [];
    rader.push(Txt('{0} av {1} vaknar när det är över. {2} ligger på kyrkogården.', b.lever, b.alla, b.doda));
    rader.push(Txt('Det var vattnet vid {0}. {1} {2} drack samma vatten och klarade sig, för att sergeant {3} bara tillät kokhet maté.', P.kort, G.orsak === 'sjukhus' ? Txt('Sjukhusets slaskgrop låg några steg från brunnen.') : G.orsak === 'latrin1' ? Txt('Latrinen låg på strandbrinken ovanför, och allt rann ner i bäcken.') : Txt('Latrinen låg i vassen vid lagunens kant.'), K.kompNamn(G.mate).replace(/^./, function (x) { return x.toUpperCase(); }), K.komp(G, G.mate).serg));
    if (b.sjalv) rader.push(Txt('Du såg det innan Capitana Gómez hade hunnit räkna färdigt, på dag {0}.', b.dag)); else if (b.dag) rader.push(Txt('Capitana Gómez räknade ut det åt dig. Då hade det gått {0}.', K.sagtDag(G) - 1 === 1 ? Txt('en dag') : Txt('{0} dagar', K.sagtDag(G) - 1))); else rader.push(G.flyttat ? Txt('Lägret flyttade ifrån det, utan att någon förstod vad det var man flyttade ifrån förrän efteråt.') : Txt('Ingen gjorde något åt det. Koleran tog slut först när den inte hade fler att ta.'));
    if (G.tjara) rader.push(Txt('Tjärtunnorna brann i {0}. De gjorde ingen skillnad.', G.tjara === 1 ? Txt('en dag') : Txt('{0} dagar', G.tjara)));
    rader.push(Txt('I verkligheten kom koleran till båda sidors läger våren 1867. Att den sprids med vattnet hade John Snow visat i London 1854, men få läkare trodde honom ännu.'));
    vald = null; panelen(); rull.innerHTML = ''; fot.innerHTML = '';
    M.klar({ grad: b.grad, rubrik: b.grad === 'nederlag' ? Txt('Lägret töms') : Txt('Koleran har lämnat lägret'), rader: rader, data: { lost: b.lost, sjalv: b.sjalv, doda: b.doda } });
    void rap;
  }
  // ── ritandet ──
  function barare(c, k, t) {
    var p = K.hamtar(G, k) || k.v, s = stig(k, K.PLATS[p], k.id + (p === k.v ? 0 : p === k.v2 ? 5 : 9)), tid = s.l / 46 + 2.5, vila = 6 + (k.id * 5) % 9, varv = 2 * tid + vila, tt = (t + k.id * 7.3) % varv;
    if (tt > 2 * tid) return;      // hemma i lägret mellan turerna
    var fas = tt / tid, u = fas < 1 ? fas : 2 - fas; u = U.klam((u * tid - 1) / (tid - 2), 0, 1);
    var q = stigP(s, 0.12 + 0.8 * u), q2 = stigP(s, 0.12 + 0.8 * Math.min(1, u + 0.02)), a = Math.atan2(q2.y - q.y, q2.x - q.x) + (fas < 1 ? 0 : Math.PI), gung = Math.sin(t * 7 + k.id) * 0.6;
    c.fillStyle = 'rgba(20,16,8,.3)'; c.beginPath(); c.ellipse(q.x + 2, q.y + 3, 6, 4, 0, 0, 7); c.fill();
    c.save(); c.translate(q.x, q.y); c.rotate(a); c.strokeStyle = '#4a3420'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 9); c.stroke(); c.fillStyle = fas < 1 ? '#6a5234' : '#3f7c8a'; c.fillRect(-3 + gung, -12, 6, 5); c.fillRect(-3 - gung, 7, 6, 5); c.fillStyle = '#d8cdb0'; c.beginPath(); c.ellipse(0, 0, 4, 5.5, 0, 0, 7); c.fill(); c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(1, 0, 3, 0, 7); c.fill(); c.restore();
  }
  function rok(c, x, y, t, mork, st) { for (var i = 0; i < 5; i++) { var f = ((t * 0.35 + i * 0.2) % 1), r = (5 + f * 16) * st; c.fillStyle = (mork ? 'rgba(26,22,20,' : 'rgba(226,222,210,') + (0.34 * (1 - f)) + ')'; c.beginPath(); c.arc(x + f * 26 * st + Math.sin(t + i) * 3, y - f * 34 * st, r, 0, 7); c.fill(); } }
  function eld(c, x, y, r, t) { c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(x, y, r * 1.2, 0, 7); c.fill(); c.fillStyle = '#ff9a3c'; c.beginPath(); c.arc(x, y, r * (0.75 + 0.15 * Math.sin(t * 9 + x)), 0, 7); c.fill(); c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(x, y, r * 0.35, 0, 7); c.fill(); }
  function rita(M, c) {
    var t = M.t, i; c.fillStyle = '#17130d'; c.fillRect(0, 0, M.B, M.H); if (!G) return;
    if (bgSmuts || !bg) ritaBg(M);
    c.drawImage(bg, kx, ky, sida, sida);
    c.save(); c.beginPath(); c.rect(kx, ky, sida, sida); c.clip(); c.translate(kx, ky); c.scale(sk, sk);
    // strömmen: små vita streck som driver nedströms, så att man ser åt vilket håll vattnet rinner
    c.strokeStyle = 'rgba(230,244,246,.5)'; c.lineWidth = 2; c.lineCap = 'round';
    for (i = 0; i < 26; i++) { var u = ((i / 26 + t * 0.03) % 1) * (BACK.length - 1), j = Math.floor(u), f = u - j, ax = BACK[j][0] + (BACK[j + 1][0] - BACK[j][0]) * f, ay = BACK[j][1] + (BACK[j + 1][1] - BACK[j][1]) * f, dx = BACK[j + 1][0] - BACK[j][0], dy = BACK[j + 1][1] - BACK[j][1], l = Math.hypot(dx, dy), o = ((i * 7) % 5 - 2) * 4; c.beginPath(); c.moveTo(ax - dy / l * o, ay + dx / l * o); c.lineTo(ax - dy / l * o + dx / l * 9, ay + dx / l * o + dy / l * 9); c.stroke(); }
    // gravarna
    var dod = K.summa(G).dod, gn = Math.min(77, dod); c.strokeStyle = '#efe6cf'; c.lineWidth = 1.6; for (i = 0; i < gn; i++) { var gx = GRAV.x + 10 + (i % 11) * 11, gy = GRAV.y + 12 + Math.floor(i / 11) * 17; c.beginPath(); c.moveTo(gx, gy - 5); c.lineTo(gx, gy + 5); c.moveTo(gx - 3.5, gy - 2); c.lineTo(gx + 3.5, gy - 2); c.stroke(); }
    // latrinerna och sjukhuset
    ['latrin1', 'latrin2'].forEach(function (s) { var v = K.var(G, s); c.fillStyle = 'rgba(24,20,10,.3)'; c.fillRect(v.x - 15, v.y - 8, 34, 20); c.fillStyle = '#7a5e3a'; c.fillRect(v.x - 18, v.y - 11, 34, 20); c.fillStyle = '#2a1e12'; c.fillRect(v.x - 13, v.y - 6, 24, 10); c.strokeStyle = '#4a3420'; c.lineWidth = 2; c.strokeRect(v.x - 18, v.y - 11, 34, 20); });
    var sh = K.var(G, 'sjukhus'), sjuka = K.summa(G).sjuk; c.fillStyle = '#2a2016'; c.beginPath(); c.ellipse(sh.x + (G.orsak === 'sjukhus' && !G.sjukhusFlyttat ? 34 : -40), sh.y + (G.orsak === 'sjukhus' && !G.sjukhusFlyttat ? 22 : 18), 9, 6, 0, 0, 7); c.fill();
    [[-22, -12], [10, -12], [-6, 12]].forEach(function (o) { talt(c, sh.x + o[0], sh.y + o[1], 30, 18, '#e6dcc0'); }); c.strokeStyle = '#3a2a1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(sh.x + 30, sh.y - 6); c.lineTo(sh.x + 30, sh.y - 34); c.stroke(); c.fillStyle = '#e8c83a'; c.fillRect(sh.x + 30, sh.y - 34, 15, 10);
    void sjuka;
    // kompanierna
    if (G.flyttat) c.globalAlpha = 0.32;
    G.komp.forEach(function (k) {
      var andel = (k.sjuk + k.dod * 0.5) / K.STORLEK, farg = andel > 0.2 ? '#d9b56a' : andel > 0.08 ? '#e2cf96' : '#ece4cc';
      for (var q = 0; q < 8; q++) talt(c, k.x - 33 + (q % 4) * 22, k.y - 9 + Math.floor(q / 4) * 18, 17, 12, q < Math.round(andel * 16) ? '#c99a4a' : farg);
      eld(c, k.x + 48, k.y, 4.2, t);
      if (k.mate) { c.fillStyle = '#2a2420'; c.beginPath(); c.arc(k.x + 48, k.y - 11, 4.5, 0, 7); c.fill(); rok(c, k.x + 48, k.y - 14, t + k.id, false, 0.45); }
    });
    c.globalAlpha = 1;
    // köket och tjärtunnorna
    eld(c, KOK.x - 16, KOK.y + 22, 4, t); eld(c, KOK.x + 12, KOK.y + 24, 4, t); rok(c, KOK.x, KOK.y + 16, t, false, 0.8);
    if (G.tjara) TJARA.forEach(function (b, n) { c.fillStyle = '#1a1612'; c.beginPath(); c.arc(b[0], b[1], 8, 0, 7); c.fill(); eld(c, b[0], b[1], 5, t + n); rok(c, b[0], b[1] - 6, t + n * 0.3, true, 1.5); });
    // vakter och kokkittlar vid vattenplatserna
    K.PLATSER.forEach(function (p) {
      var P = K.PLATS[p], pl = G.plats[p];
      if (pl.vakt) { [[-22, -16], [22, -16]].forEach(function (o) { c.fillStyle = 'rgba(20,16,8,.3)'; c.beginPath(); c.ellipse(P.x + o[0] + 2, P.y + o[1] + 3, 6, 4, 0, 0, 7); c.fill(); c.fillStyle = '#2c4a9a'; c.beginPath(); c.ellipse(P.x + o[0], P.y + o[1], 5, 6.5, 0, 0, 7); c.fill(); c.fillStyle = '#b3261e'; c.beginPath(); c.arc(P.x + o[0], P.y + o[1], 3.2, 0, 7); c.fill(); }); c.strokeStyle = '#d8d8d8'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(P.x - 22, P.y - 16); c.lineTo(P.x + 6, P.y - 30); c.moveTo(P.x + 22, P.y - 16); c.lineTo(P.x - 6, P.y - 30); c.stroke(); }
      else if (pl.kokas || pl.staende) { eld(c, P.x + 26, P.y - 20, 4.5, t); c.fillStyle = '#2a2420'; c.beginPath(); c.arc(P.x + 26, P.y - 20, 6, 0, 7); c.fill(); c.fillStyle = '#5c9aa6'; c.beginPath(); c.arc(P.x + 26, P.y - 20, 3.6, 0, 7); c.fill(); rok(c, P.x + 26, P.y - 24, t, false, 0.7); }
    });
    // vattenbärarna
    if (!G.flytt && !G.flyttat && nattFas === 0) G.komp.forEach(function (k) { if (k.frisk > 0) barare(c, k, t); });
    // linjer från utfrågade kompanier till deras vatten
    G.komp.forEach(function (k) { if (!k.fragad) return; var p = K.hamtar(G, k) || k.v, s = stig(k, K.PLATS[p], k.id + (p === k.v ? 0 : p === k.v2 ? 5 : 9)); c.strokeStyle = PF[p]; c.globalAlpha = vald && vald.typ === 'plats' && vald.id !== p ? 0.25 : 0.9; c.lineWidth = 3.2; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(s.ax, s.ay); c.quadraticCurveTo(s.kx, s.ky, s.bx, s.by); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; });
    // natten: mörker, och eldarna som lyser
    if (natt > 0.01) { c.fillStyle = 'rgba(8,12,34,' + 0.72 * natt + ')'; c.fillRect(0, 0, 1000, 1000); c.globalCompositeOperation = 'lighter'; G.komp.forEach(function (k) { U.glod(c, k.x + 48, k.y, 46, '255,170,80', 0.5 * natt); }); U.glod(c, KOK.x, KOK.y + 22, 60, '255,170,80', 0.5 * natt); c.globalCompositeOperation = 'source-over'; }
    c.restore();
    // skyltar i skärmens egen skala, så att de går att läsa på en telefon
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var liten = sida < 500, fs = liten ? 13 : 14;
    K.PLATSER.forEach(function (p) {
      var P = K.PLATS[p], x = X(P.x), y = Y(P.y) + (liten ? 15 : 22), namn = liten ? { A: Txt('Vadet'), B: Txt('Tvättstenarna'), C: Txt('Brunnen'), D: Txt('Lagunen') }[p] : P.namn; c.font = 'italic ' + fs + 'px Georgia, serif'; var b = c.measureText(namn).width + 16;
      if (p === 'D') y = Y(P.y) + (liten ? 13 : 18);
      c.fillStyle = 'rgba(16,22,26,.78)'; U.rund(c, x - b / 2, y - 8, b, 16, 8); c.fill(); c.fillStyle = PF[p]; c.beginPath(); c.arc(x - b / 2 + 8, y, 3, 0, 7); c.fill(); c.fillStyle = '#f2ead4'; c.fillText(namn, x + 4, y + 0.5);
      if (G.plats[p].vakt) { c.fillStyle = '#ffb090'; c.font = 'bold ' + fs + 'px Georgia, serif'; c.fillText('✕', x + b / 2 + 7, y); }
    });
    c.font = 'italic ' + (liten ? 9.5 : 12) + 'px Georgia, serif'; c.fillStyle = 'rgba(244,236,214,.85)';
    [[Txt('Sjukhus'), K.var(G, 'sjukhus').x, K.var(G, 'sjukhus').y - 38], [Txt('Latrin'), K.var(G, 'latrin1').x, K.var(G, 'latrin1').y - 22], [Txt('Latrin'), K.var(G, 'latrin2').x, K.var(G, 'latrin2').y - 22]].forEach(function (s) { c.strokeStyle = 'rgba(20,16,8,.7)'; c.lineWidth = 3; c.strokeText(s[0], X(s[1]), Y(s[2])); c.fillText(s[0], X(s[1]), Y(s[2])); });
    G.komp.forEach(function (k) {
      var x = X(k.x), y = Y(k.y) - (liten ? 15 : 24), nr = String(k.id), b1 = liten ? 17 : 21, hh = liten ? 15 : 18;
      c.font = 'bold ' + (liten ? 11 : 13) + 'px Georgia, serif'; var sj = k.sjuk, b2 = sj ? c.measureText(String(sj)).width + 10 : 0, tot = b1 + (sj ? b2 + 2 : 0), x0 = x - tot / 2;
      c.fillStyle = k.fragad ? PF[K.hamtar(G, k) || k.v] : '#22304c'; U.rund(c, x0, y - hh / 2, b1, hh, 4); c.fill(); c.fillStyle = k.fragad ? '#14202a' : '#f2ead4'; c.fillText(nr, x0 + b1 / 2, y + 0.5);
      if (sj) { c.fillStyle = sj >= 15 ? '#c8402c' : sj >= 6 ? '#e08a2c' : '#e2c24a'; U.rund(c, x0 + b1 + 2, y - hh / 2, b2, hh, 4); c.fill(); c.fillStyle = sj >= 15 ? '#fff' : '#22180c'; c.fillText(String(sj), x0 + b1 + 2 + b2 / 2, y + 0.5); }
      if (k.nya && nattFas === 0 && G.dag > 1) { c.font = 'bold ' + (liten ? 10 : 12) + 'px Georgia, serif'; c.fillStyle = '#ffb090'; c.strokeStyle = 'rgba(20,16,8,.8)'; c.lineWidth = 3; c.strokeText('+' + k.nya, x0 + tot + 10, y); c.fillText('+' + k.nya, x0 + tot + 10, y); }
    });
    // det som är valt
    var vp = valdPos(); if (vp) { c.strokeStyle = '#fff2c4'; c.lineWidth = 2; c.setLineDash([6, 5]); c.lineDashOffset = -t * 14; c.beginPath(); c.arc(X(vp.x), Y(vp.y), Math.max(20, vp.r * sk * 0.95), 0, 7); c.stroke(); c.setLineDash([]); }
    if (G.flyttat && natt < 0.3) { c.font = 'italic ' + (liten ? 13 : 17) + 'px Georgia, serif'; c.fillStyle = 'rgba(16,22,26,.78)'; var ft = Txt('Det gamla lägret står tomt. Det nya ligger uppströms.'), fb = c.measureText(ft).width + 24; U.rund(c, kx + sida / 2 - fb / 2, ky + sida * 0.5 - 15, fb, 30, 8); c.fill(); c.fillStyle = '#f2ead4'; c.fillText(ft, kx + sida / 2, ky + sida * 0.5 + 1); }
    if (natt > 0.5) { c.fillStyle = 'rgba(230,236,255,' + (natt - 0.5) * 1.6 + ')'; c.font = 'italic ' + (liten ? 17 : 22) + 'px Georgia, serif'; c.fillText(Txt('Natten mellan dag {0}{1}', G.dag, nattFas === 2 ? ' …' : Txt(' och dag {0}', G.dag + 1)), kx + sida / 2, ky + sida / 2); }
    c.strokeStyle = '#6b5330'; c.lineWidth = 1; c.strokeRect(kx + 0.5, ky + 0.5, sida - 1, sida - 1);
  }
  var def = {
    id: 'kolera', titel: Txt('Koleran'),
    intro: [Txt('Våren 1867. Koleran har kommit till lägret vid Paso Pucú, och ingen vet varför folk dör. Överläkaren säger att det är dålig luft från esteron.'), Txt('Capitana Gómez tror inte på luften. Hon för bok över vilka som insjuknar, och hon behöver din hjälp att se mönstret.'), Txt('Betyget är hur många som vaknar när det är över. Varje dag du väntar kostar liv.')],
    hjalp: [Txt('Tryck på ett kompani för att se hur det mår. Gómez hinner fråga ut {0} kompanier om dagen.', tek.hygien ? 'tre' : Txt('två')), Txt('Tryck på en vattenplats, en latrin eller sjukhuset för att sätta arbetslagen i arbete. Du har två arbetslag om dagen.'), Txt('Siffran i färg bredvid kompaniets nummer är hur många som är sjuka just nu.'), Txt('Se efter vart vattenbärarna går, och åt vilket håll bäcken rinner.')],
    init: function (m) {
      M = m;
      if (!panel) { panel = document.createElement('div'); panel.className = 'ko-panel'; panel.innerHTML = '<div class="ko-rull"></div><div class="ko-fot"></div>'; M.el.appendChild(panel); rull = panel.firstChild; fot = panel.lastChild;
        panel.addEventListener('click', function (ev) { var b = ev.target.closest('button[data-a]'); if (!b || b.disabled) return; M.ljud.start(); gor(b.getAttribute('data-a'), b.getAttribute('data-m')); }); }
      nyttSpel(); plats(M); panelen();
    },
    storlek: function (m) { if (panel) { plats(m); } },
    borja: function () { panelen(); },
    steg: function (m, dt) {
      if (nattFas === 1) { natt = Math.min(1, natt + dt / 0.9); if (natt >= 1) morgon(); }
      else if (nattFas === 2) { natt = Math.max(0, natt - dt / 1.1); if (natt <= 0) { nattFas = 0; } }
    },
    efterSteg: function (m, dt) { natt = Math.max(0, natt - dt / 1.1); },
    rita: rita,
    ner: function (m, p) {
      if (nattFas || G.flytt) return; var wx = (p.x - kx) / sk, wy = (p.y - ky) / sk; if (wx < 0 || wy < 0 || wx > 1000 || wy > 1000) return;
      var b = null, bd = 1e9, minr = 42 / sk; mal().forEach(function (o) { if (o.typ !== 'komp') return; var d = Math.hypot(o.x - wx, o.y - wy); if (d < Math.max(o.r, minr) && d < bd) { bd = d; b = o; } });
      vald = b ? { typ: b.typ, id: b.id } : null; if (b) { M.ljud.klick(); if (!K.komp(G, b.id).fragad && K.kanFraga(G, b.id)) { K.fraga(G, b.id); Mo.las(K.svar(G, K.komp(G, b.id))); } }      // telefonen: ett tryck räcker för att fråga
      nyaNot = 0; ban = ''; panelen();
    },
    tangent: function (m, k, ner) { if (ner && (k === 'Enter' || k === 'n')) natten(); }
  };
  var S = Mo.scen(def, opt);
  if (Mo.TEST && Mo._test) { Mo._test.G = function () { return G; }; Mo._test.gor = gor; Mo._test.tryck = function (wx, wy) { def.ner(M, { x: kx + wx * sk, y: ky + wy * sk }); }; Mo._test.K = K; }
  return S;
};
})();
