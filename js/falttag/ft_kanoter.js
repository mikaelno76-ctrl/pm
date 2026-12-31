/* Fälttåget – kanoterna mot pansarskeppen, natten till den 2 mars 1868 (ft_kanoter.js).
   Momentet har flera skeden:
     1. Färden. Kanoterna driver nerför floden två och två, förklädda till flytande öar av
        camalote. Lyktor sveper över vattnet. Paddla bara när inget ljus ser dig: en ö som
        rör sig i sidled är ingen ö. Repet mellan kanoterna ska ta i pansarskeppets stäv.
     2. Under stäven. Här ser man vilka som kom fram. Den som har blockbågen ur forskningsträdet
        kan sikta på däcksvakterna (ft_bord.js). Skjut den som ingen annan ser.
     3. Repstegen och vakten vid relingen, som du möter själv med kniven (ft_bord.js).
     4. Däcket. Sex man som mest: du och fem med namn. Var och en får sin order med knappar,
        med ett tryck på däcksbilden eller med en egen order i text. Reglerna finns i ft_bord_logik.js.
     5. Efter en seger: scenen med tygbiten (ft_bord.js). Den spelas inte.
   Vid paddlarna sitter payaguá, flodens gamla kanotfolk. De som äntrar är guaranítalande
   soldater. Att de vinner är vår egen diktning och märks "vad om". */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U, BL = FT.Bord, BU = FT.BordUI, BR = FT.BordRit, H = FT.Hjarna, e = U.esc;
var STROM = 52, RV = 300, UB = 2600, SL = 300, SB = 30;      // strömmen, flodens halva bredd, stäven, skeppets längd och halva bredd
var SNAR = [{ u: 520, v: -64 }, { u: 780, v: 150 }, { u: 1490, v: 36 }, { u: 1860, v: -172 }, { u: 2290, v: 112 }];      // döda träd som sitter fast i botten
var LUCKOR = [{ v: 0, u: 62 }, { v: 12, u: 196 }, { v: -10, u: 252 }], SPEL = { v: 0, u: 26 }, GRANNAR = [{ u: 2330, v: -236 }, { u: 2760, v: -262 }];

(function () {
  var s = document.createElement('style');
  s.textContent = '.ka-panel{position:absolute;z-index:3;display:flex;flex-direction:column;background:linear-gradient(#1c2230,#10141c);border-top:1px solid #4a5670;box-sizing:border-box;font-size:15px;line-height:1.4;color:#e4e8f0;padding:8px 12px max(8px,env(safe-area-inset-bottom));overflow-y:auto;touch-action:pan-y}' +
    '.ka-panel.sida{border-top:0;border-left:1px solid #4a5670}.ka-panel h3{margin:0 0 4px;color:#f0d48a;font-weight:normal;font-size:17px}.ka-panel p{margin:4px 0}' +
    '.ka-post{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid rgba(120,136,170,.25)}.ka-post b{font-weight:normal;color:#f2ead4;flex:1;min-width:0}.ka-post small{display:block;color:#a9b4c9;font-size:12.5px;line-height:1.25}' +
    '.ka-post button{width:44px;height:40px;border-radius:8px;border:1px solid #8a94aa;background:#2a3246;color:#f2ead4;font-size:22px;font-family:inherit;flex:none}.ka-post button:disabled{opacity:.35}.ka-post .ka-n{width:30px;text-align:center;font-size:20px;color:#f0d48a;flex:none}' +
    '.ka-matare{height:9px;border-radius:5px;background:#0c0f16;border:1px solid #4a5670;overflow:hidden;margin:3px 0 6px}.ka-matare i{display:block;height:100%;background:#c8402c}.ka-liten{color:#a9b4c9;font-size:13px}.ka-rad{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.ka-g{color:#f0d48a;font-weight:normal}' +
    '.ka-panel>*{flex:none}.ka-lage{font-size:13.5px;color:#e4e8f0}.ka-lage .ka-matare{margin:2px 0 4px;height:7px}.ka-ankar{display:flex;gap:8px;align-items:center}.ka-ankar>div{flex:1;min-width:0}.ka-larm{display:flex;gap:8px;align-items:center}.ka-larm .ka-matare{flex:1}.ka-folk{display:flex;gap:6px;overflow-x:auto;padding:3px 0 6px;-webkit-overflow-scrolling:touch;scrollbar-width:thin}' +
    '.ka-man{flex:none;display:flex;align-items:center;gap:7px;padding:4px 10px 4px 4px;border-radius:22px;border:1px solid #4a5670;background:#1a2030;color:#e4e8f0;font:inherit;text-align:left;min-height:44px;cursor:pointer}.ka-man.vald{border-color:#f0d48a;background:#2c3550;box-shadow:0 0 0 1px #f0d48a inset}.ka-man.nere{opacity:.38}.ka-man.strid{border-color:#c8402c}' +
    '.ka-man img{width:34px;height:34px;border-radius:50%;flex:none}.ka-man b{display:block;font-weight:normal;color:#f2ead4;font-size:14.5px;line-height:1.15}.ka-man small{display:block;color:#a9b4c9;font-size:11.5px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:128px}' +
    '.ka-vald{font-size:13px;color:#c9d0de;line-height:1.3;margin:0 0 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ka-vald b{color:#f0d48a;font-weight:normal}.ka-order,.ka-grupp{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.ka-grupp{margin-top:6px}.ka-panel .mo-b.liten{padding:6px 6px;font-size:14px;min-height:38px;line-height:1.1}.ka-panel .mo-b.pa{border-color:#f0d48a;box-shadow:0 0 0 1px #f0d48a inset}.ka-panel .mo-b.rod{background:linear-gradient(#8a3a2a,#5e241a);border-color:#d08a6a}' +
    '.ka-egen{display:flex;gap:6px;margin-top:8px;align-items:stretch}.ka-egen textarea{flex:1;min-width:0;resize:none;border-radius:8px;border:1px solid #4a5670;background:#0e121a;color:#e9e4d2;font:15px/1.3 Georgia,serif;padding:6px 8px}.ka-egenkn{display:flex;flex-direction:column;gap:4px;flex:none}' +
    '.ka-flyt{position:absolute;z-index:4;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;justify-content:center;pointer-events:none}.ka-flyt button{pointer-events:auto}' +
    '.ka-kort{display:flex;gap:10px;align-items:flex-start;margin:10px 0;text-align:left}.ka-kort img{width:44px;height:44px;border-radius:50%;flex:none}.ka-kort b{font-weight:normal;color:#f0d48a}.ka-kort b span{color:#c9b98e}.ka-kort small{display:block;color:#b9ad8c;font-size:13px}.ka-kort p{margin:2px 0 0;font-size:14.5px;line-height:1.35}.ka-kort p.ka-bak{font-style:italic;color:#c9c0a8}';
  document.head.appendChild(s);
})();

Mo.spel.kanoter = function (opt) {
  var krig = opt.krig || {}, tek = krig.tek || {}, ensam = !!(krig.flag && krig.flag.loss), M, panel, flytEl, S, por = true, vyA = null, byggd = false, rost = null, folkVisat = false;
  var MALNAMN = ensam ? 'den ensamma monitorn' : 'pansarskeppet Lima Barros';
  function nytt(m) {
    var r = m.rnd, i;
    S = { fas: 'drift', t: 0, u: 0, v: (r() < 0.5 ? -1 : 1) * (150 + r() * 80), vv: 0, snar: {}, tappade: 0, mal: null, paddlar: false, misst: 0, larm: false, lyst: false, skydd: false, ord: [], text: [], oar: [], pilar: 4, vakter: [], D: null, kamT: 0, fangst: null, man: 0, par: 1, fx: [], ugglaT: 0, slutT: -1, tal: 0, plask: 0, sankt: false, folk: [], forst: null, sub: null, vald: null, rv: {}, igang: false,
      ljus: [{ typ: 'bat', u: 640, fas: r() * 6, w: 0.22, sw: 0.9, amp: 0.5, r: 300, h: 0.24, a0: 0 }, { typ: 'fast', u: 1130, v: -RV + 26, sw: 0.5, amp: 0.07, r: 350, h: 0.32, a0: Math.PI / 2 - 0.22, fas: 0 },
        { typ: 'bat', u: 1560, fas: r() * 6, w: -0.24, sw: 0.8, amp: 0.55, r: 300, h: 0.24, a0: 0 }, { typ: 'stav', u: UB - 4, v: 0, sw: 0.7, amp: 0.78, r: 400, h: 0.2, a0: 0, fas: 2 }] };
    if (!ensam) { S.ljus.push({ typ: 'fast', u: 2010, v: RV - 26, sw: 0.45, amp: 0.07, r: 350, h: 0.32, a0: -Math.PI / 2 + 0.22, fas: 1 }); S.ljus.push({ typ: 'granne', u: GRANNAR[0].u, v: GRANNAR[0].v + 20, sw: 0.6, amp: 0.62, r: 440, h: 0.2, a0: Math.PI / 2 + 0.25, fas: 1 }); }
    for (i = 0; i < 18; i++) S.oar.push({ u: -150 + r() * 2600, v: (r() - 0.5) * 520, r: 18 + r() * 24, s: r() * 9 });
    S.ord = [[1.2, 'Kapten Genes', 'Mina män kan dö tyst. Kan dina paddla tyst?'], [5.2, 'Cuatí', 'Vi har paddlat tyst förbi ert folk i tvåhundra år.'], [10.5, 'Cuatí', 'Paddla inte när ljuset ser dig. Då är du en ö.']];
    S.vakter = BL.vaktlista(ensam ? 4 : 6, r).map(function (g) { return { p: g.p || 0, fart: g.fart || BL.P.vaktFart, post: g.post == null ? null : g.post, ru: g.ru || 1, utkik: g.utkik || null, nere: false, vaken: false, faller: 0 }; });
    vyA = null; byggd = false;
  }
  function andel() { return S && (S.fas === 'dack' || S.fas === 'kniv' || S.fas === 'klart') ? 0.5 : 0.56; }      // hur stor del av höjden bilden får i stående format
  // ── bildens mått: floden tvärs över skärmen. Stående: nedströms är nedåt. Liggande: åt höger. ──
  function matt(m) {
    por = m.H >= m.B; var topp = 46; if (!panel) return;
    panel.className = por ? 'ka-panel' : 'ka-panel sida'; var st = panel.style; st.display = S && S.fas !== 'drift' && S.fas !== 'forbi' && !S.sub ? '' : 'none'; if (flytEl && !(S && S.sub && S.sub.namn === 'sikte')) flytEl.style.display = 'none';
    if (por) { st.left = '0'; st.right = '0'; st.bottom = '0'; st.top = Math.round(topp + (m.H - topp) * andel()) + 'px'; } else { st.top = topp + 'px'; st.bottom = '0'; st.right = '0'; st.left = Math.round(m.B * 0.58) + 'px'; }
  }
  // vyn: { s: skala, e, f: förskjutning }. Under färden fyller floden skärmen; vid skeppet lämnas plats åt panelen.
  function vy(m) {
    var topp = 46, s1 = (por ? m.B : m.H - topp) / 720, flod = { s: s1 }, ku = S.u, kv = 0;
    if (por) { flod.e = m.B / 2 - kv * s1; flod.f = topp + (m.H - topp) * 0.3 - ku * s1; } else { flod.e = m.B * 0.3 - ku * s1; flod.f = topp + (m.H - topp) / 2 - kv * s1; }
    if (S.fas === 'drift') return flod;
    var D = S.D, su = UB + SL / 2 + (D ? D.drift : 0), sv = D ? D.sida * (RV - 70) : 0, bb = por ? m.B : m.B * 0.58, hh = por ? (m.H - topp) * andel() : m.H - topp, s2 = por ? Math.min(hh / 430, bb / 300) : Math.min(bb / 430, hh / 300), skepp = { s: s2 };
    if (por) { skepp.e = bb / 2 - sv * s2 * 0.5; skepp.f = topp + hh / 2 - su * s2; } else { skepp.e = bb / 2 - su * s2; skepp.f = topp + hh / 2 - sv * s2 * 0.5; }
    var k = U.mjuk(S.kamT); return { s: U.lerp(flod.s, skepp.s, k), e: U.lerp(flod.e, skepp.e, k), f: U.lerp(flod.f, skepp.f, k) };
  }
  function tillSkarm(V, v, u) { return por ? { x: V.e + v * V.s, y: V.f + u * V.s } : { x: V.e + u * V.s, y: V.f + v * V.s }; }
  function tillVarld(V, x, y) { return por ? { v: (x - V.e) / V.s, u: (y - V.f) / V.s } : { u: (x - V.e) / V.s, v: (y - V.f) / V.s }; }
  // ── lyktorna ──
  // Rondbåtarna ros av folk och inte av ett urverk: turen över floden blir aldrig riktigt lika lång två gånger, och båten driver lite
  // med strömmen. Den förankrade vaktbåten svänger sakta kring sitt ankare. Allt är ändå funktioner av tiden, så att det går att se framåt.
  function ojamn(x) { return 0.72 * Math.sin(x) + 0.19 * Math.sin(2.31 * x + 1.3) + 0.09 * Math.sin(4.07 * x + 0.5); }
  function ljusPos(l, t) {
    if (l.typ === 'bat') return { u: l.u + 16 * Math.sin(t * 0.29 + 2 * l.fas), v: 205 * ojamn(t * l.w + l.fas) };
    if (l.typ === 'fast') return { u: l.u + 3 * Math.sin(t * 0.47 + l.fas), v: l.v + 2.5 * Math.sin(t * 0.33 + 2 * l.fas) };
    return { u: l.u, v: l.v };
  }
  // Vinkeln från uppströms, positiv mot +v. Mannen med lyktan i en båt sveper ojämnt, hejdar sig, och kastar då och då en blick åt sidan.
  function ljusRikt(l, t) {
    var x = t * l.sw + (l.fas || 0);
    if (l.typ !== 'bat' && l.typ !== 'fast') return l.a0 + l.amp * Math.sin(x);
    var blick = Math.pow(Math.max(0, Math.sin(x * 0.21 + 1.7 * (l.fas || 0))), 14) * (Math.sin(x * 0.097 + 0.6) > 0 ? 1 : -1);
    return l.a0 + l.amp * ojamn(x) + (l.typ === 'bat' ? 0.42 : 0.1) * blick;
  }
  function iLjus(l, t, v, u, marg) { var p = ljusPos(l, t), dv = v - p.v, du = u - p.u, d = Math.hypot(dv, du); if (d > l.r + (marg || 0) || d < 1) return false; var a = ljusRikt(l, t), rv = Math.sin(a), ru = -Math.cos(a); return (dv * rv + du * ru) / d >= Math.cos(l.h + (marg ? 0.06 : 0)); }
  // Var båten ligger: lyktan sitter i fören, och fören pekar mot strömmen. Den som ror över en flod håller stäven snett uppströms för att
  // inte driva av, och därifrån ser mannen med lyktan det som kommer drivande. Bilden och krocken räknar båda härifrån.
  var BK = 1.75;      // båtens storlek på floden
  function batLage(l, t) {
    var p = ljusPos(l, t), hv, hu, fart = 0;
    if (l.typ === 'bat') { var p0 = ljusPos(l, t - 0.45), p1 = ljusPos(l, t + 0.45); hv = p1.v - p0.v; hu = -30 + (p1.u - p0.u); fart = U.klam(Math.abs(hv) / 34, 0, 1); }
    else { hv = 0.16 * Math.sin(t * 0.4 + (l.fas || 0)); hu = -1; }
    var hl = Math.hypot(hv, hu) || 1; hv /= hl; hu /= hl;
    return { p: p, hv: hv, hu: hu, fart: fart, mv: p.v - hv * 20 * BK, mu: p.u - hu * 20 * BK };      // (mv, mu) är båtens mitt
  }
  // Avståndet i sidled och längs floden från en punkt till båtens köllinje (från akter till stäv).
  function batAvst(l, t, v, u) {
    var b = batLage(l, t), s = U.klam((v - b.mv) * b.hv + (u - b.mu) * b.hu, -20 * BK, 24 * BK);
    return { dv: Math.abs(v - (b.mv + b.hv * s)), du: Math.abs(u - (b.mu + b.hu * s)) };
  }
  // 0 = mörkt, 1 = en svepande lykta, 2 = en förankrad vaktbåt som hinner titta länge
  function belyst(t, extra) { var hit = 0; S.ljus.forEach(function (l) { [-24, 24].forEach(function (o) { if (iLjus(l, t, S.v + o, S.u + (t - S.t) * STROM, extra)) hit = Math.max(hit, l.typ === 'fast' ? 2 : 1); }); }); return hit; }
  // vikt gäller rösten på däck: 4 = någon faller; 3 = larmet, luckorna, ankaret; 2 = fara; 1 = kvitton och sådant som gick bra
  function sag(vem, text, tid, vikt) { if (S.varPaDack) dackrost(text, vikt || 1); else Mo.las(text); S.text.push({ vem: vem, s: text, t: 0, T: tid || 4.2 }); if (S.text.length > 2) S.text.shift(); }
  // På däck händer mer än en röst hinner säga. Den viktigaste raden läses först, gamla rader läses inte alls,
  // och den som faller får avbryta ett kvitto. Texten på skärmen visar alltid allt.
  function dackrost(text, vikt) {
    var T = FT.Tal; if (!T || !T.spelar) return; S.rko = S.rko || []; S.rsagt = S.rsagt || {};
    if (vikt < 3 && S.rsagt[text] != null && S.t - S.rsagt[text] < 20) return;      // samma rad inte om och om igen
    S.rko = S.rko.filter(function (r) { return r.text !== text; }); S.rko.push({ text: text, vikt: vikt, t: S.t }); S.rko.sort(function (a, b) { return b.vikt - a.vikt || a.t - b.t; }); S.rko.length = Math.min(S.rko.length, 3);
    if (vikt >= 3 && S.rnu <= vikt - 2 && T.spelar()) { T.tyst(); S.rpaus = 0; }
  }
  function rostSteg(dt) {
    if (!S.rko || !S.rko.length) return; S.rpaus = (S.rpaus || 0) - dt; S.rko = S.rko.filter(function (r) { return S.t - r.t < (r.vikt === 4 ? 9 : r.vikt === 3 ? 6 : 3); });
    if (S.rpaus > 0 || !S.rko.length || FT.Tal.spelar()) return; var r = S.rko.shift(); S.rnu = r.vikt; S.rsagt[r.text] = S.t; S.rpaus = 0.6; Mo.las(r.text);
  }
  // ── skede 1: färden ──
  function drift(m, dt) {
    var r = m.rnd; S.u += STROM * dt;
    while (S.ord.length && S.t >= S.ord[0][0]) { var o = S.ord.shift(); sag(o[1], o[2]); }
    // paddla i sidled mot dit spelaren pekar
    var vill = 0; if (S.mal != null) { var d = S.mal - S.v; if (Math.abs(d) > 4) vill = d > 0 ? 1 : -1; } if (m.tangenter.ArrowLeft || m.tangenter.a || (!por && m.tangenter.ArrowUp)) vill = -1; if (m.tangenter.ArrowRight || m.tangenter.d || (!por && m.tangenter.ArrowDown)) vill = 1;
    S.paddlar = vill !== 0; if (S.paddlar) S.vv += vill * 130 * dt; else S.vv -= S.vv * Math.min(1, 2.4 * dt); S.vv = U.klam(S.vv, -46, 46); S.v = U.klam(S.v + (S.vv + 9 * Math.sin(S.u / 330)) * dt, -RV + 46, RV - 46);      // strömmen drar också i sidled, än åt ena hållet och än åt andra
    S.plask += dt; if (S.paddlar && S.plask > 0.55) { S.plask = 0; m.ljud.brus(0.16, 900, 0.9, 0.035); }
    // öarna driver med
    S.oar.forEach(function (o) { o.u += STROM * dt; }); S.skydd = S.oar.some(function (o) { return Math.hypot(o.v - S.v, o.u - S.u) < o.r + 6; });
    S.lyst = belyst(S.t);
    // En svepande lykta hinner inte se efter. Vaktbåten som ligger still gör det: där måste man ligga bland riktiga öar, eller på den mörka sidan.
    var okning = 0; if (S.lyst) okning = S.paddlar ? 1.1 : Math.abs(S.vv) > 9 ? 0.45 : S.lyst === 2 ? 0.13 : 0.015; if (S.skydd) okning *= S.paddlar ? 0.5 : 0.25;
    S.misst = U.klam(S.misst + (S.lyst ? okning : -0.04) * dt, 0, 1);
    if (S.lyst && (S.paddlar || S.lyst === 2) && r() < dt * 4) m.ljud.ton(880, 660, 0.06, 'triangle', 0.025);
    // Ka'aguy Póra: ugglan ropar strax innan ljuset når fram
    if (tek.skog) { S.ugglaT -= dt; if (!S.lyst && S.ugglaT <= 0 && belyst(S.t + 1.1, 20) === 1) { S.ugglaT = 2.5; S.uggla = 1.2; m.ljud.ton(520, 400, 0.22, 'sine', 0.06); m.ljud.ton(400, 330, 0.3, 'sine', 0.05, 0.26); } if (S.uggla > 0) S.uggla -= dt; }
    // rondbåtarna får man inte driva in i
    S.ljus.forEach(function (l) { if (l.typ !== 'bat' && l.typ !== 'fast') return; var a = batAvst(l, S.t, S.v, S.u); if (a.du < 19 && a.dv < 43) S.misst = 1; });
    if (S.misst >= 1 && !S.larm) { S.larm = true; sag('', 'Larm! En lykta står stilla på er, och någon ropar på portugisiska.', 5); m.ljud.illa(); m.ljud.fjarran(1); }
    // döda träd i strömfåran: den som driver på ett hörs över hela floden och tappar ett kanotpar
    SNAR.forEach(function (q, n) { if (S.snar[n]) return; if (Math.abs(q.u - S.u) < 20 && (Math.abs(q.v - (S.v - 24)) < 19 || Math.abs(q.v - (S.v + 24)) < 19)) { S.snar[n] = true; S.misst = Math.min(1, S.misst + 0.35); S.tappade++; sag('', 'Kanoten slår i ett dött träd. Det dånar över vattnet, och paret bakom er fastnar.', 4); m.ljud.brus(0.4, 260, 0.9, 0.2, 0, 'lowpass'); m.ljud.klang(0.6); } });
    // framme vid stäven
    if (S.u >= UB - 16) fanga(m);
  }
  function fanga(m) {
    var av = Math.abs(S.v), trosk = tek.skog ? [0.9, 0.65, 0.4] : [0.75, 0.5, 0.25], folj = Math.max(0, (S.larm ? 0 : trosk.filter(function (x) { return S.misst < x; }).length) - S.tappade);
    S.fangst = av <= 24 ? 'hel' : av <= 54 ? 'halv' : 'miss';      // de bakom följer den första kanoten: missar den stäven gör alla det
    S.folk = S.fangst === 'miss' ? [] : BL.ombord(S.fangst, folj); S.man = S.folk.length;
    S.par = 1 + folj; S.v = U.klam(S.v, -54, 54); S.vv = 0; m.ljud.brus(0.3, 300, 0.8, 0.12, 0, 'lowpass');
    if (!S.man) { S.fas = 'forbi'; S.slutT = 0; sag('', 'Repet tar inte. Strömmen bär er förbi skrovet och ut i mörkret.', 5); return; }
    sag('Cuatí', S.fangst === 'hel' ? 'Nu. Repet tar, och floden lägger oss längs sidorna.' : 'Bara din kanot tog. Silvestre driver förbi i mörkret.', 4.5);
    if (S.larm) { S.vakter = []; for (var i = 0; i < (ensam ? 8 : 12); i++) S.vakter.push({ p: i / 12, fart: 0.05, post: null, ru: 1, utkik: null, nere: false, vaken: true, faller: 0 }); }
    S.fas = 'plan'; S.kamT = 0; matt(m); panelen();
    S.eftersag = [4.6, 'Kapten Genes', 'Luckorna först. Järn går inte att slå in, men det går att kila.'];
  }
  // ── under stäven: vakterna på däck ──
  function sidan() { return S.v > 0 ? 1 : -1; }
  // var en vakt står på däcket (v tvärs, u från stäven) innan ni är ombord
  function dackPos(g) { if (g.post != null) return { v: (g.utkik === 'for' ? sidan() : -sidan()) * 22, u: g.post, rv: 0, ru: g.ru || 1 }; return BL.vaktPos(g.p); }
  function serVakt(g, mal) {
    var a = dackPos(g), b = dackPos(mal), dv = b.v - a.v, du = b.u - a.u, d = Math.hypot(dv, du); if (d < 16) return true; if (g.post != null || d > 78) return false;      // utkikarna ser ut över floden
    var l = Math.hypot(a.rv, a.ru) || 1; return (dv * a.rv + du * a.ru) / (d * l) > 0.62;
  }
  function vakterKvar() { return S.vakter.filter(function (g) { return !g.nere && !g.faller; }); }
  function sub(s, efter) { S.sub = s; s.efter = efter; matt(M); }
  function sikta(m) {
    S.fas = 'sikte'; sub(BU.Sikte({ S: S, m: m, tek: tek, sida: sidan(), vaktPos: dackPos, ser: serVakt }), function (res) {
      S.fas = 'plan'; if (res && res.larm) { S.vakter.forEach(function (g) { if (!g.nere) g.vaken = true; }); sag('', 'En lykta höjs, och någon ropar. De har sett kanoterna.', 4); }
      panelen(); matt(m);
    });
    flyt('<button class="mo-b" data-a="sank">Sänk bågen ›</button>');
  }
  // ── uppför repstegen, och mötet vid relingen ──
  function borda(m) {
    var kvar = vakterKvar();
    S.D = BL.nytt({ folk: S.folk, vakter: kvar.map(function (g) { return { p: g.p, fart: g.fart, post: g.post, ru: g.ru, utkik: g.utkik, vaken: g.vaken || S.larm }; }), larm: S.larm ? 1 : S.misst * 0.5, stal: !!tek.stal, ensam: ensam, par: S.par, forst: S.forst, sida: sidan() });
    S.vald = S.folk.filter(function (id) { return id !== 'du'; })[0] || 'du'; S.igang = false; S.rv = {};
    if (Mo.TEST && !S.medScener) { uppe({}); return; }
    S.fas = 'stege'; sub(BU.Stege({ S: S, m: m, harVakt: kvar.some(function (g) { return g.utkik === 'for'; }) && !S.larm, man: S.folk.length - 1 }), uppe);
  }
  function uppe() {
    var D = S.D; if (S.larm && D.larm < 1) { D.larm = 1; D.vakter.forEach(function (g) { g.vaken = true; }); }      // upptäckta på repstegen
    var v = BL.relingen(D); if (v) kniv(v); else tillDack();
  }
  function kniv(v) {
    var D = S.D, du = BL.mannen(D, 'du');
    if (Mo.TEST && !S.medScener) { S.fas = 'kniv'; return; }      // provspelaren svarar själv med BL.duUtfall eller Mo._test.kniv
    S.fas = 'kniv'; S.knivN = (S.knivN || 0) + 1;
    sub(BU.Kniv({ m: M, ovetande: v.ovetande, hjalp: v.hjalp, stal: !!tek.stal, sar: du.sar, tyg: !D.forst, forsta: S.knivN === 1 }), knivKlar);
  }
  function knivKlar(res) {
    var D = S.D; BL.duUtfall(D, res); handelser(M, true);
    if (D.slut) { S.fas = 'klart'; S.slutT = 0; panelen(); matt(M); } else tillDack();
  }
  function tillDack() {
    var forsta = S.fas !== 'dack' && !S.varPaDack; S.fas = 'dack'; S.varPaDack = true; S.kamT = 1; panelen(); matt(M);
    if (forsta) sag('', BL.vakterKvar(S.D).length ? 'Ni ligger på backen i mörkret. Ingen har hört något.' : 'Däcket är tomt. Under luckorna sover besättningen.', 4.5);
  }
  function torped(m) {
    S.sankt = true; S.fas = 'sprangd'; S.slutT = 0; S.fx.push({ typ: 'small', t: 0, T: 2.2 }); m.ljud.kanon(1.6); m.ljud.kanon(1.2, 0.25); m.ljud.plask(1.5); panelen();
  }
  // ── skede 3: däcket ──
  function kort(id) { return id === 'du' ? 'Du' : BL.FOLK[id].kort; }
  function handelser(m, efterKniv) {
    var D = S.D, L = BL.LUCKNAMN;
    D.hand.forEach(function (h) {
      var n = h.vem ? kort(h.vem) : '';
      if (h.typ === 'tyst') { if (h.vem !== 'du') sag('', n + ' fäller en vakt. Inget hörs.', 2.6); m.ljud.ton(160, 110, 0.12, 'sine', 0.05); }
      else if (h.typ === 'vakt') { if (h.vem !== 'du') sag('', n + ' får ner sin vakt.', 2.6); m.ljud.ton(200, 140, 0.1, 'triangle', 0.06); }
      else if (h.typ === 'rop') { sag('', 'Vakten hinner ropa innan ' + n + ' får tyst på honom.', 3.2, 2); m.ljud.ton(330, 220, 0.3, 'sawtooth', 0.05); m.ljud.illa(); }
      else if (h.typ === 'upptackt') { sag('', 'En vakt har fått syn på ' + (h.vem === 'du' ? 'dig' : n) + '.', 3, 2); m.ljud.illa(); }
      else if (h.typ === 'skott') { sag('', 'Ett skott! Det hörs över hela floden.', 3.2, 2); m.ljud.kanon(0.5); m.ljud.brus(0.08, 2600, 0.8, 0.2); }
      else if (h.typ === 'sarad') { sag('', (h.vem === 'du' ? 'Du' : n) + ' är sårad.', 2.8, 2); m.ljud.ton(170, 90, 0.3, 'sawtooth', 0.06); }
      else if (h.typ === 'faller') { sag('', h.vem === 'du' ? 'Du faller.' : n + ' faller.', 3.2, 4); m.ljud.ton(150, 70, 0.45, 'sine', 0.09); }
      else if (h.typ === 'vakna') { if (!efterKniv || h.varfor !== 'rop') sag('', 'Skeppet vaknar. Det bultar under luckorna.', 3.6, 2); m.ljud.brus(0.5, 160, 0.8, 0.14, 0, 'lowpass'); m.ljud.brus(0.4, 160, 0.8, 0.12, 0.5, 'lowpass'); }
      else if (h.typ === 'kilad') { sag('', 'Luckan i ' + L[h.lucka] + ' är kilad.', 2.2); m.ljud.brus(0.06, 500, 2, 0.06, 0, 'bandpass'); m.ljud.brus(0.06, 460, 2, 0.05, 0.16, 'bandpass'); }
      else if (h.typ === 'slapper') { sag('', 'Kilarna i ' + L[h.lucka] + ' släpper. Någon måste dit.', 3.4, 2); m.ljud.klang(0.6); }
      else if (h.typ === 'utfall') { sag('', 'Luckan i ' + L[h.lucka] + ' slås upp! Besättningen kommer upp på däck.', 3.6, 3); m.ljud.klang(1.5); m.ljud.illa(); }
      else if (h.typ === 'veva') { sag('', 'Ankarspelet går. Kättingen skramlar genom klyset.', 3.4); }
      else if (h.typ === 'ankare') { sag('Cuatí', 'Kättingen går. Nu bär floden henne.', 4, 3); m.ljud.brus(1.2, 500, 1.4, 0.16, 0, 'bandpass'); }
      else if (h.typ === 'larm') { sag('', 'Signalskott inifrån skrovet! ' + (ensam ? 'Långt uppströms tänds lyktor.' : 'De andra pansarskeppen lättar ankar.'), 4.5, 3); m.ljud.fjarran(1.2); }
      else if (h.typ === 'salva') { sag('', 'Kartescher sveper över däcket!', 2.6, 2); S.fx.push({ typ: 'salva', t: 0, T: 0.7 }); m.ljud.kanon(1.1); m.ljud.brus(0.5, 3000, 0.8, 0.12, 0.05); }
      else if (h.typ === 'svar') { sag('Práctico', BL.kvitto('practico', 'svara'), 3.6, 3); S.eftersag = [1.6, '', 'Det blir tyst där nere en stund.']; }
    });
    var n = D.hand.length; D.hand.length = 0; return n;
  }
  function dack(m, dt) {
    var D = S.D; if (S.eftersag) { S.eftersag[0] -= dt; if (S.eftersag[0] <= 0) { sag(S.eftersag[1], S.eftersag[2], 3, 3); S.eftersag = null; } }
    if (!S.igang || S.skriver || S.vantarAI) return;
    if (D.veva && !D.loss && D.vevar) { S.vevT = (S.vevT || 0) - dt; if (S.vevT <= 0) { S.vevT = 0.28; m.ljud.brus(0.07, 1400, 3, 0.05, 0, 'bandpass'); } }
    BL.steg(D, dt, m.rnd);
    var hande = handelser(m);
    if (D.vantar) { kniv(D.vantar); return; }
    if (hande) uppdatera(); else if (Math.floor(S.t * 4) !== Math.floor((S.t - dt) * 4)) uppdatera(true);
    if (D.slut) { S.fas = 'klart'; S.slutT = 0; if (D.slut === 'grund') { sag('', 'Kölen tar i sanden vid den egna stranden.', 5, 3); m.ljud.bra(); } panelen(); }
  }
  function slut(m) {
    if (m.slut) return; var rader = [], g, rub, Stor = MALNAMN.replace(/^./, function (x) { return x.toUpperCase(); });
    if (S.fas === 'forbi') { g = 'nederlag'; rub = 'Förbi i mörkret'; rader.push('Repet tog aldrig i stäven. Kanoterna drev förbi ' + MALNAMN + ' och vidare nedströms.'); rader.push(S.larm ? 'Larmet gick redan på floden, och de som kom efter hade ingen chans.' : 'Ingen såg er. Men ingen kom ombord heller.'); }
    else if (S.sankt) { g = 'taktisk'; rub = 'På flodens botten'; rader.push('Stångtorpeden river upp bordläggningen under pansargördeln. ' + Stor + ' lägger sig på sidan och går till botten på några minuter.'); rader.push('Det blev inte ert skepp. Men det skjuter aldrig mer, och hela floden är vaken.'); }
    else { var D = S.D, b = BL.betyg(D), fallna = D.man.filter(function (x) { return x.nere && x.id !== 'du' }).map(function (x) { return BL.FOLK[x.id].namn; }), du = BL.mannen(D, 'du'), kvar = BL.uppe(D).length; g = b.grad;
      var hem = fallna.length ? (fallna.length === 1 ? fallna[0] : fallna.slice(0, -1).join(', ') + ' och ' + fallna[fallna.length - 1]) + ' kom inte hem.' : D.n0 > 1 ? 'Alla som gick ombord kom hem.' : '';
      if (D.slut === 'grund') { rub = 'Ett eget pansarskepp'; rader.push('Vad om. ' + Stor + ' står på grund vid den paraguayanska stranden, med besättningen inkilad under däck.'); if (hem) rader.push(hem); rader.push(D.salvor ? 'Kartescherna hann svepa däcket ' + (D.salvor === 1 ? 'en gång' : D.salvor + ' gånger') + ' innan strömmen bar er utom räckhåll.' : 'De andra skeppen hann aldrig fram. Floden var fortare än ångan.'); rader.push('De sämst beväpnade männen i hela kriget, i urholkade trädstammar, har tagit det modernaste som flyter på floden. De gjorde det med floden själv.'); }
      else if (D.slut === 'bank') { rub = 'Däcket, men inte skeppet'; rader.push('Ankaret gick, men ingen fick skeppet mot land. Det drev rakt nedströms och satte sig på en sandbank mitt i floden, under de andras kanoner.'); rader.push('De ' + kvar + ' som stod upp hoppade i kanoterna. Brasilianerna sover sämre efter den här natten.'); if (fallna.length) rader.push(hem); }
      else { rub = D.loss || !BL.vakterKvar(D).length ? 'Däcket, men inte skeppet' : 'Rent däck'; rader.push(!BL.kan(du) ? 'Du föll på däcket till ' + MALNAMN + '. De som kunde hoppade i floden.' : D.salvor ? 'De andra pansarskeppen kom fram och sköt rent däck med kartescher. De sista hoppade i floden.' : 'Vakterna och besättningen blev för många. De sista hoppade i floden.'); if (fallna.length) rader.push(hem); rader.push('Så gick det också i verkligheten.'); }
    }
    rader.push('I verkligheten kom männen upp på däcken på Lima Barros och Cabral den natten. Besättningarna stängde luckorna, och två andra pansarskepp sköt rent däck. Kanotfolket payaguá hade då behärskat floden i över tvåhundra år.');
    m.klar({ grad: g, rubrik: rub, rader: rader, data: { sankt: S.sankt, tagen: g === 'seger' || g === 'lysande', man: S.D ? BL.uppe(S.D).length : 0, larm: S.larm } });
  }
  // Efter en seger: scenen med tygbiten. Den spelas inte, och ingen säger vad den betyder.
  function tygscen(m) {
    var ro = BL.slutroller(S.D), sedd = false; try { sedd = localStorage.getItem('falttag_tyg_sedd') === '1'; } catch (e) {}
    S.fas = 'tyg'; m.ljud.styrka('flod', 0.02, 1.5);
    sub(BU.Tyg({ m: m, rom: ro.rom, tyst: ro.tyst, forst: ro.forst, sedd: sedd }), function () { try { localStorage.setItem('falttag_tyg_sedd', '1'); } catch (e) {} S.fas = 'klart'; S.tygKlar = true; slut(m); });
  }
  // ── panelen ──
  var SYSSLA = { vakt: 'Ta en vakt', lucka: 'Luckorna', ankare: 'Ankarspelet', roder: 'Rodret', folj: 'Följ mig', vanta: 'Ligg still' };
  function flyt(html) { if (!flytEl) return; flytEl.innerHTML = html || ''; flytEl.style.display = html ? '' : 'none'; }
  function folkrad(id, medBak) { var F = BL.FOLK[id]; return '<div class="ka-kort"><img alt="" src="' + BR.portratt(id, 44) + '"><div><b>' + e(F.namn) + (F.namn.indexOf(F.kort) < 0 ? ' <span>”' + e(F.kort) + '”</span>' : '') + '</b><small>' + e(F.roll) + '</small><p>' + e(F.formaga) + '</p>' + (medBak ? '<p class="ka-bak">' + e(F.bakgrund) + '</p>' : '') + '</div></div>'; }
  function folkkort() {
    return '<h2>Ditt folk i natt</h2><p>En man i varje kanot, och du själv i den första. Silvestre sitter i kanoten som är bunden vid din. Ramón och Ka\u2019i kommer i paret bakom, Toro och Práctico i det sista.</p><p class="mo-liten">Den som inte kommer fram till stäven får du klara dig utan.</p>' + BL.NAMNGIVNA.map(function (id) { return folkrad(id, true); }).join('');
  }
  function panelen() {
    if (!panel) return; var h = '', kvar;
    flyt('');
    if (S.fas === 'plan') {
      kvar = vakterKvar().length; var borta = BL.NAMNGIVNA.filter(function (id) { return S.folk.indexOf(id) < 0; }), med = S.folk.filter(function (id) { return id !== 'du'; });
      h = '<h3>Under stäven</h3><p>' + (med.length ? 'Med dig: <b class="ka-g">' + med.map(function (id) { return e(BL.FOLK[id].kort); }).join(', ') + '</b>.' : '<b class="ka-g">Du är ensam.</b>') + (borta.length ? ' ' + borta.map(function (id) { return e(BL.FOLK[id].kort); }).join(' och ') + ' kom aldrig fram.' : '') + '</p>' +
        '<p>På däck går <b class="ka-g">' + kvar + ' ' + (kvar === 1 ? 'vakt' : 'vakter') + '</b>.' + (S.larm ? ' Larmet har gått, och de väntar på er.' : ' En står utkik i stäven, där repstegen ska upp.') + '</p>' +
        (tek.bage && !S.larm && S.pilar > 0 && kvar ? '<p class="ka-liten">Blockbågen är ljudlös. Gevär hade väckt hela floden. Pilar kvar: ' + S.pilar + '.' + (tek.curare ? ' De är doppade i curare: den som träffas hinner inte ropa.' : '') + '</p>' : '') +
        '<div class="ka-rad">' + (tek.bage && !S.larm && S.pilar > 0 && kvar ? '<button class="mo-b" data-a="sikta">Spänn bågen ›</button>' : '') + '<button class="mo-b gron" data-a="borda">Upp för repstegen ›</button>' + (tek.torped ? '<button class="mo-b" data-a="torped">Fäst stångtorpeden i stället</button>' : '') + '</div>' +
        (tek.torped ? '<p class="ka-liten">Torpeden sänker skeppet. Det blir inte ert, och det hörs till Asunción.</p>' : '') +
        '<p class="ka-liten" style="margin-top:8px">Ombord ger du var och en hans order. Tyst så länge det går: vakterna, sedan luckorna. Ankarspelet väcker skeppet, så det går först när du säger till.</p>';
      panel.innerHTML = h; byggd = false;
    } else if (S.fas === 'dack' || S.fas === 'klart' || S.fas === 'kniv') {
      if (!byggd) {
        panel.innerHTML = '<div class="ka-lage"><span data-m="lagetext"></span><div class="ka-larm"><span class="ka-liten">Larmet</span><div class="ka-matare"><i data-m="larm"></i></div></div><div class="ka-ankar"><div><span data-m="ankartext" class="ka-liten"></span><div class="ka-matare"><i data-m="ankare" style="background:#8fd08a"></i></div></div><span data-m="vevknapp"></span></div></div>' +
          '<div class="ka-folk" data-m="folk"></div><div data-m="vald" class="ka-vald"></div><div class="ka-order" data-m="order"></div><div class="ka-grupp" data-m="grupp"></div>' +
          '<div class="ka-egen"><textarea data-m="text" rows="2" maxlength="400" placeholder="Egen order, till exempel: Ramón kilar luckorna, Silvestre tar vakten i aktern, resten väntar" aria-label="Egen order"></textarea><div class="ka-egenkn">' + (H && H.kanRost && H.kanRost() ? '<button class="mo-b liten" data-a="mik" aria-label="Prata in ordern">🎤</button>' : '') + '<button class="mo-b liten gron" data-a="egen">Ge order</button></div></div><div class="ka-liten" data-m="svar" aria-live="polite"></div>';
        byggd = true;
        var ta = panel.querySelector('[data-m=text]'); ta.addEventListener('focus', function () { S.skriver = true; }); ta.addEventListener('blur', function () { S.skriver = false; }); ta.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); egen(); } });
      }
      uppdatera();
    } else { panel.innerHTML = ''; byggd = false; }
  }
  function q(namn) { return panel ? panel.querySelector('[data-m=' + namn + ']') : null; }
  // Fyller i det som ändras på däck. latt: bara mätare och lägestexter, så att knapparna inte byts under fingret.
  function uppdatera(latt) {
    var D = S.D; if (!D || !panel || !byggd) return; var a = q('larm'), b = q('ankare'), lt = q('lagetext'), at = q('ankartext'), klart = S.fas === 'klart';
    if (a) a.style.width = Math.round(D.larm * 100) + '%'; if (b) b.style.width = Math.round((D.loss ? D.sida : D.ankare) * 100) + '%';
    if (lt) lt.textContent = D.larmT >= 0 ? (D.drift >= BL.P.rackhall ? 'Larmet har gått, men ni är utom räckhåll.' : D.larmT > 0 ? 'Larmet har gått. De skjuter om ' + Math.ceil(D.larmT) + ' s.' : 'De skjuter kartescher!') : D.vakna ? 'Skeppet är vaket. Larmet växer.' : !S.igang ? 'Ingen har hört er. Tiden går när du ger den första ordern.' : 'Besättningen sover.';
    var vidSpel = D.man.filter(function (x) { return x.gor === 'vevar'; }), tunga = 0; vidSpel.forEach(function (x) { tunga += BL.FOLK[x.id].vikt; });
    if (at) at.textContent = D.loss ? (D.rorsman ? kort(D.rorsman) + ' styr mot er strand.' : 'Kanoterna drar ensamma. Ingen står vid rodret.') : D.vevar ? (tunga < 3 ? 'Kättingen går in, sakta. Fler vid spakarna!' : 'Kättingen går in.') : D.veva ? 'Spelet väntar på folk.' : 'Ankaret ligger kvar.';
    var vk = q('vevknapp'); if (vk) { var vh = !D.veva && !D.loss && !klart ? '<button class="mo-b liten rod" data-a="veva">Lätta ankar!</button>' : ''; if (vk._h !== vh) { vk.innerHTML = vh; vk._h = vh; } }
    var fo = q('folk'); if (fo) { var hh = D.man.map(function (m) { var txt = m.id === 'du' && !S.igang ? 'väntar på backen' : BL.lage(D, m); return '<button class="ka-man' + (m.id === S.vald ? ' vald' : '') + (m.nere ? ' nere' : '') + (m.strid != null ? ' strid' : '') + '" data-a="valj" data-p="' + m.id + '"' + (m.nere ? ' disabled' : '') + '><img alt="" src="' + BR.portratt(m.id, 34) + '"><span><b>' + e(kort(m.id)) + '</b><small>' + e(txt) + '</small></span></button>'; }).join(''); if (fo._h !== hh) { var sl = fo.scrollLeft; fo.innerHTML = hh; fo._h = hh; fo.scrollLeft = sl; } }
    if (latt) return;
    var vm = BL.mannen(D, S.vald); if (!BL.kan(vm)) { var nasta = BL.uppe(D)[0]; S.vald = nasta ? nasta.id : null; vm = nasta; }
    var ve = q('vald'), oe = q('order'), ge = q('grupp');
    if (ve) ve.innerHTML = vm ? (vm.id === 'du' ? '<b>Du själv.</b> Möter du en vakt avgör du det med egen hand.' : '<b>' + e(BL.FOLK[vm.id].namn) + '.</b> ' + e(BL.FOLK[vm.id].formaga)) : '';
    if (oe) oe.innerHTML = vm && !klart ? BL.SYSSLOR.filter(function (s) { return !(s === 'folj' && vm.id === 'du') && !(s === 'ankare' && D.loss) && !(s === 'vakt' && !BL.vakterKvar(D).length); }).map(function (s) { return '<button class="mo-b liten' + (vm.order.typ === s ? ' pa' : '') + '" data-a="order" data-p="' + s + '">' + (s === 'vakt' && vm.id === 'du' ? 'Ta en vakt själv' : SYSSLA[s]) + '</button>'; }).join('') : '';
    if (ge) ge.innerHTML = klart ? '' : '<button class="mo-b liten" data-a="plan" data-p="tyst" title="' + e(BL.PLANER.tyst.text) + '">Alla: ' + BL.PLANER.tyst.namn.toLowerCase() + '</button><button class="mo-b liten" data-a="plan" data-p="luckor" title="' + e(BL.PLANER.luckor.text) + '">Alla: luckorna</button>' + (BL.kanSvara(D) ? '<button class="mo-b liten" data-a="svara" title="Práctico ropar något lugnande på portugisiska. En gång.">Práctico svarar</button>' : '');
  }
  function kvittera(gjort, tolk, ai) {
    var D = S.D, sagt = [], n = 0;
    gjort.forEach(function (g) { if (!g.id || g.id === 'du') return; var txt = (tolk && tolk.svar && tolk.svar[g.id]) || BL.kvitto(g.id, g.typ); if (txt) { sagt.push(kort(g.id) + ': ' + txt); if (n++ < 2 && g.typ !== 'svara') sag(kort(g.id), txt, 2.8); } });
    if (gjort.some(function (g) { return g.typ === 'veva'; })) sagt.push('Ankarspelet börjar gå.');
    var sv = q('svar'), okl = tolk && tolk.oklart && tolk.oklart.length ? 'De förstod inte: ”' + tolk.oklart.join(', ').slice(0, 90) + '”.' : '';
    if (sv) sv.textContent = (sagt.length ? sagt.join('  ·  ') : gjort.length ? '' : 'Ingen uppfattade någon order.') + (okl ? ' ' + okl : '') + (ai ? '' : '');
    if (gjort.length) { S.igang = true; M.ljud.klick(); } uppdatera(); void D;
  }
  function egen() {
    var ta = q('text'), text = ta ? ta.value.trim() : '', D = S.D; if (!text || S.vantarAI || !D || D.slut) return;
    function klar(tolk, ai) { S.vantarAI = false; var gj = BL.utfor(D, tolk); kvittera(gj, tolk, ai); if (gj.length && ta) { ta.value = ''; ta.blur(); } }
    if (H && H.finns && H.finns()) {
      S.vantarAI = true; var sv = q('svar'); if (sv) sv.textContent = 'Männen lyssnar …';
      H.fraga(BL.aiSystem(D), [{ role: 'user', content: 'Ordern:\n<<<\n' + text.slice(0, 400) + '\n>>>' }], { tier: 'default', max: 400 }).then(function (t) { var tolk = BL.orderFran(H.json(t), D); if (!Object.keys(tolk.order).length && tolk.veva == null && !tolk.svara) { var nyck = BL.tolka(text, D); if (Object.keys(nyck.order).length || nyck.veva != null || nyck.svara) tolk = nyck; } klar(tolk, true); })
        .catch(function () { klar(BL.tolka(text, D), false); });
    } else klar(BL.tolka(text, D), false);
  }
  function tryck(a, p, knapp) {
    if (M.paus || M.slut) return; var D = S.D;
    if (a === 'sank') { if (S.sub && S.sub.avsluta) S.sub.avsluta(); return; }
    if (S.sub) return;
    if (a === 'sikta') sikta(M); else if (a === 'borda') borda(M); else if (a === 'torped') torped(M);
    else if (!D || D.slut || S.fas !== 'dack') return;
    else if (a === 'valj') { S.vald = p; M.ljud.klick(); uppdatera(); }
    else if (a === 'order') { if (S.vald && BL.order(D, S.vald, p)) kvittera([{ id: S.vald, typ: p }]); if (S.vald === 'du') { S.igang = true; uppdatera(); } }
    else if (a === 'plan') kvittera(BL.utfor(D, BL.plan(D, p)));
    else if (a === 'veva') { if (BL.lattaAnkar(D)) { if (!D.man.some(function (x) { return BL.kan(x) && x.order.typ === 'ankare'; })) sag('', 'Ingen står vid ankarspelet. Skicka dit någon.', 3.4, 2); else sag('', 'Nu. Lätta ankar!', 2.4, 2); S.igang = true; M.ljud.klick(); uppdatera(); } }
    else if (a === 'svara') { if (BL.svara(D)) { handelser(M); uppdatera(); } }
    else if (a === 'egen') egen();
    else if (a === 'mik') {
      if (rost) { rost.stopp(); return; } var ta = q('text'), bas = ta.value ? ta.value + ' ' : ''; S.skriver = true; if (knapp) knapp.textContent = '⏹';
      rost = H.rost(function (t) { ta.value = bas + t; }, function () { rost = null; S.skriver = false; if (knapp) knapp.textContent = '🎤'; }, function (f) { rost = null; S.skriver = false; if (knapp) knapp.textContent = '🎤'; var sv = q('svar'); if (sv) sv.textContent = f; });
    }
  }
  // ett tryck på däcksbilden: välj en man, eller skicka den valde till det man pekar på
  function dackTryck(m, p) {
    var D = S.D; if (!D || D.slut) return; var w = tillVarld(vyA || vy(m), p.x, p.y), su = UB + D.drift, sv = D.sida * (RV - 70), u = w.u - su, v = w.v - sv, nara = 26, b = null;
    function prova(typ, id, pu, pv, rad) { var d = Math.hypot(u - pu, v - pv); if (d < (rad || nara) && (!b || d < b.d)) b = { typ: typ, id: id, d: d }; }
    D.man.forEach(function (x) { if (BL.kan(x)) prova('man', x.id, x.u, (S.rv[x.id] == null ? x.v : S.rv[x.id]), 16); });
    D.vakter.forEach(function (g) { if (!g.nere) prova('vakt', g.id, g.u, g.v, 20); });
    LUCKOR.forEach(function (l, i) { prova('lucka', i, l.u, l.v); }); prova('ankare', null, SPEL.u, SPEL.v); prova('roder', null, BL.PLATS.roder, 0);
    if (!b) return;
    if (b.typ === 'man') { S.vald = b.id; m.ljud.klick(); uppdatera(); return; }
    if (!S.vald) return;
    if (BL.order(D, S.vald, b.typ, b.id)) kvittera([{ id: S.vald, typ: b.typ }]); if (S.vald === 'du') { S.igang = true; uppdatera(); }
  }
  // ── ritandet. Allt ritas i flodens egna mått (v tvärs, u längs) och vrids av vyn. ──
  function lov(c, v, u, r, fro, mork) {      // en flytande ö av camalote, eller en kanot som ser ut som en
    var rr = U.rng(Math.floor(fro * 1000) + 3), i; c.fillStyle = mork ? '#14261a' : '#183222'; c.beginPath(); for (i = 0; i < 9; i++) { var a = i / 9 * 6.283, q = r * (0.75 + 0.4 * rr()); c.lineTo(v + Math.cos(a) * q, u + Math.sin(a) * q * 1.15); } c.fill();
    for (i = 0; i < Math.round(r / 3); i++) { var a2 = rr() * 6.283, q2 = rr() * r * 0.8; c.fillStyle = 'rgb(' + Math.round(24 + rr() * 22) + ',' + Math.round(58 + rr() * 34) + ',' + Math.round(34 + rr() * 16) + ')'; c.beginPath(); c.ellipse(v + Math.cos(a2) * q2, u + Math.sin(a2) * q2, 3 + rr() * 3.5, 2 + rr() * 2, rr() * 3, 0, 7); c.fill(); if (i % 5 === 0) { c.fillStyle = '#9a86c8'; c.beginPath(); c.arc(v + Math.cos(a2) * q2 + 2, u + Math.sin(a2) * q2 - 1, 1.5, 0, 7); c.fill(); } }
  }
  function kon(c, l, t, ugglan) {
    var p = ljusPos(l, t), a = ljusRikt(l, t), b0 = a - l.h, b1 = a + l.h, g = c.createRadialGradient(p.v, p.u, 4, p.v, p.u, l.r), fl = 0.93 + 0.07 * Math.sin(t * 11 + (l.fas || 0) * 3) * Math.sin(t * 4.3 + l.u);      // lågan fladdrar
    g.addColorStop(0, 'rgba(255,226,150,' + 0.42 * fl + ')'); g.addColorStop(0.7, 'rgba(255,220,140,' + 0.14 * fl + ')'); g.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(p.v, p.u); for (var i = 0; i <= 10; i++) { var x = b0 + (b1 - b0) * i / 10; c.lineTo(p.v + Math.sin(x) * l.r, p.u - Math.cos(x) * l.r); } c.closePath(); c.fill();
    if (ugglan) { var a2 = ljusRikt(l, t + 1.1); c.strokeStyle = 'rgba(160,220,170,.5)'; c.lineWidth = 2; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(p.v, p.u); c.lineTo(p.v + Math.sin(a2) * l.r, p.u - Math.cos(a2) * l.r); c.stroke(); c.setLineDash([]); }
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(p.v, p.u, 4.5, 0, 7); c.fill(); return p;
  }
  function skepp(c, v, u, lyse) {      // pansarskeppet uppifrån, stäven mot strömmen
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(v + 5, u + SL / 2 + 6, SB + 6, SL / 2 + 4, 0, 0, 7); c.fill();
    c.fillStyle = lyse ? '#3a4050' : '#1c222e'; c.beginPath(); c.moveTo(v, u - 6); c.quadraticCurveTo(v + SB + 4, u + 40, v + SB, u + 120); c.lineTo(v + SB - 2, u + SL - 30); c.quadraticCurveTo(v + SB - 6, u + SL, v, u + SL + 2); c.quadraticCurveTo(v - SB + 6, u + SL, v - SB + 2, u + SL - 30); c.lineTo(v - SB, u + 120); c.quadraticCurveTo(v - SB - 4, u + 40, v, u - 6); c.fill();
    c.strokeStyle = lyse ? '#59607a' : '#2a3242'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = lyse ? '#4d5468' : '#252c3a'; U.rund(c, v - 20, u + 92, 40, 86, 5); c.fill(); c.strokeStyle = lyse ? '#6a728a' : '#323a4c'; c.lineWidth = 1; for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(v - 20, u + 104 + i * 20); c.lineTo(v + 20, u + 104 + i * 20); c.stroke(); }
    c.fillStyle = '#10141c'; c.beginPath(); c.arc(v, u + 132, 9, 0, 7); c.fill(); c.fillStyle = lyse ? '#5a6278' : '#2c3444'; c.beginPath(); c.arc(v, u + 132, 5.5, 0, 7); c.fill();
    c.fillStyle = lyse ? '#5d657c' : '#2a3140'; c.fillRect(v - 7, u + 80, 14, 10);
    c.strokeStyle = lyse ? '#4a5266' : '#222a38'; c.lineWidth = 2; c.beginPath(); c.arc(v, u + 222, 3, 0, 7); c.stroke(); c.beginPath(); c.arc(v, u + 52, 3, 0, 7); c.stroke();
  }
  // En roddbåt sedd uppifrån, med lyktan i fören (där ljuskäglan börjar). Rondbåten ros av två man och vänder stäven dit den ska;
  // vaktbåten ligger för ankar med stäven mot strömmen och årorna inne. I fören står mannen med lyktan, vänd åt det håll han lyser.
  function vaktbat(c, l, t, p) {
    var ror = l.typ === 'bat', a = ljusRikt(l, t), b = batLage(l, t), hv = b.hv, hu = b.hu, fart = b.fart;
    var K = BK, th = Math.atan2(hv, -hu), ox = b.mv, oy = b.mu, slag = t * (1.5 + 1.6 * fart) + l.fas * 3, dra = Math.sin(slag), i_vattnet = Math.cos(slag) < 0.1;
    if (!ror) { c.strokeStyle = '#59607a'; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(p.v + hv * 4 * K, p.u + hu * 4 * K); c.lineTo(l.v, l.u - 96); c.stroke(); c.setLineDash([]); }      // ankartrossen
    U.glod(c, p.v - hv * 12, p.u - hu * 12, 62, '255,206,130', 0.34);
    c.save(); c.translate(ox, oy); c.rotate(th); c.scale(K, K);      // härifrån pekar stäven mot −y
    if (ror) { c.strokeStyle = 'rgba(170,196,230,' + (0.08 + 0.22 * fart) + ')'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-5, 21); c.lineTo(-11 - 9 * fart, 50); c.moveTo(5, 21); c.lineTo(11 + 9 * fart, 50); c.stroke(); }      // kölvattnet
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(2.5, 2, 9.5, 23, 0, 0, 7); c.fill();
    // skrovet: spetsig stäv, tvär akter, och det ljusa virket närmast lyktan
    var gv = c.createLinearGradient(0, -24, 0, 20); gv.addColorStop(0, '#8a6c44'); gv.addColorStop(0.45, '#5a4228'); gv.addColorStop(1, '#3a2a1a');
    c.fillStyle = gv; c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(9.5, -12, 8.5, 4); c.lineTo(6.5, 20); c.lineTo(-6.5, 20); c.lineTo(-8.5, 4); c.quadraticCurveTo(-9.5, -12, 0, -24); c.closePath(); c.fill(); c.strokeStyle = '#c9a56e'; c.lineWidth = 1.3; c.stroke();
    c.fillStyle = '#231910'; c.beginPath(); c.moveTo(0, -18.5); c.quadraticCurveTo(6.4, -10, 5.8, 4); c.lineTo(4.4, 17.5); c.lineTo(-4.4, 17.5); c.lineTo(-5.8, 4); c.quadraticCurveTo(-6.4, -10, 0, -18.5); c.closePath(); c.fill();
    c.strokeStyle = '#7a5c3a'; c.lineWidth = 2.2; [-7, 3, 12].forEach(function (y) { c.beginPath(); c.moveTo(-5.4, y); c.lineTo(5.4, y); c.stroke(); });      // tofterna
    // årorna: fyra som ros i takt, eller två som ligger inne längs relingen
    c.lineCap = 'round';
    if (ror) [-1, 1].forEach(function (sd) { [1.5, 10.5].forEach(function (y0) {
      var bx = sd * 24, by = y0 - dra * 9.5;
      if (i_vattnet) { c.strokeStyle = 'rgba(196,214,240,' + (0.16 + 0.3 * fart) + ')'; c.lineWidth = 1; c.beginPath(); c.arc(bx, by + 2, 3.2 + 2 * Math.abs(dra), 0, 7); c.stroke(); }
      c.strokeStyle = '#d6bc8c'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(sd * 2.5, y0 + dra * 1.2); c.lineTo(bx, by); c.stroke();
      c.lineWidth = 3.6; c.beginPath(); c.moveTo(sd * 19, y0 - dra * 7.2); c.lineTo(bx, by); c.stroke();
    }); });
    else { c.strokeStyle = '#c0a67a'; c.lineWidth = 1.4; [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(sd * 4.2, -8); c.lineTo(sd * 5.6, 15); c.stroke(); }); }
    // roddarna (eller den som vilar i vaktbåten), sedda uppifrån: axlar, armar och mössa
    (ror ? [3, 12] : [8]).forEach(function (y) {
      var luta = ror ? dra * 1.6 : 0;
      c.fillStyle = '#2f3d5e'; c.beginPath(); c.ellipse(0, y + 2.4 + luta, 5, 2.7, 0, 0, 7); c.fill();
      if (ror) { c.strokeStyle = '#2f3d5e'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, y + 2 + luta); c.lineTo(-2.5, y - 1.5 + dra * 1.2); c.moveTo(4, y + 2 + luta); c.lineTo(2.5, y - 1.5 + dra * 1.2); c.stroke(); }
      c.fillStyle = '#b89068'; c.beginPath(); c.arc(0, y + 1.4 + luta, 2.3, 0, 7); c.fill(); c.fillStyle = '#e9e2cf'; c.beginPath(); c.arc(0, y + 1.9 + luta, 2.3, 0.15, 2.99); c.fill();
    });
    c.restore();
    // mannen med lyktan: han står i fören, vrider sig efter ljuset och håller lyktan framför sig
    var mv = ox + hv * 13.5 * K, mu = oy + hu * 13.5 * K, lv = Math.sin(a), lu = -Math.cos(a);
    c.fillStyle = '#3a4a70'; c.beginPath(); c.ellipse(mv, mu, 4.8 * K, 3.2 * K, a, 0, 7); c.fill();
    c.strokeStyle = '#3a4a70'; c.lineWidth = 2.2 * K; c.beginPath(); c.moveTo(mv + lu * 3.6 * K, mu - lv * 3.6 * K); c.lineTo(p.v, p.u); c.moveTo(mv - lu * 3.6 * K, mu + lv * 3.6 * K); c.lineTo(p.v - lv * 2, p.u - lu * 2); c.stroke();
    c.fillStyle = '#c69a70'; c.beginPath(); c.arc(mv + lv * 1.2 * K, mu + lu * 1.2 * K, 2.4 * K, 0, 7); c.fill(); c.fillStyle = '#f0e9d6'; c.beginPath(); c.arc(mv - lv * 0.2 * K, mu - lu * 0.2 * K, 2.4 * K, a + 1.72, a + 4.56); c.fill();
    // lyktan: en mörk låda med ett glas åt det håll den lyser
    c.fillStyle = '#17120c'; c.beginPath(); c.arc(p.v - lv * 2, p.u - lu * 2, 5.4, 0, 7); c.fill(); c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(p.v + lv * 2, p.u + lu * 2, 4.2, 0, 7); c.fill();
  }
  function gubbe(c, v, u, farg, st) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(v + 1.5, u + 2, 4.6 * st, 3.6 * st, 0, 0, 7); c.fill(); c.fillStyle = farg; c.beginPath(); c.ellipse(v, u, 4.4 * st, 3.2 * st, 0, 0, 7); c.fill(); c.fillStyle = '#1a1410'; c.beginPath(); c.arc(v, u, 2.2 * st, 0, 7); c.fill(); }
  function kanot(c, v, u, st, paddlar, t, lov2) {
    c.fillStyle = '#2a1e14'; c.beginPath(); c.ellipse(v, u, 6 * st, 21 * st, 0, 0, 7); c.fill(); c.fillStyle = '#3c2c1c'; c.beginPath(); c.ellipse(v, u, 3.6 * st, 17 * st, 0, 0, 7); c.fill();
    for (var i = -1; i <= 1; i++) { c.fillStyle = '#6a4a34'; c.beginPath(); c.arc(v, u + i * 10 * st, 2.6 * st, 0, 7); c.fill(); if (paddlar) { var s = Math.sin(t * 7 + i) * 3 * st; c.strokeStyle = '#8a7250'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(v, u + i * 10 * st); c.lineTo(v + (i % 2 ? 9 : -9) * st, u + i * 10 * st + s); c.stroke(); } }
    if (lov2) lov(c, v, u, 15 * st, lov2, true);
  }
  function rita(m, c) {
    var t = S.t, V = vy(m), i, B = m.B, H = m.H, D = S.D; vyA = V;
    c.fillStyle = '#070b14'; c.fillRect(0, 0, B, H);
    c.save(); if (por) c.transform(V.s, 0, 0, V.s, V.e, V.f); else c.transform(0, V.s, V.s, 0, V.e, V.f);
    var su = UB + (D ? D.drift : 0), sv = D ? D.sida * (RV - 70) : 0, mitt = S.fas === 'drift' ? S.u : su + SL / 2, u0 = mitt - 1400, u1 = mitt + 1700;
    // floden och stränderna. Chaco till vänster i strömmens riktning, den egna stranden till höger.
    var g = c.createLinearGradient(-RV, 0, RV, 0); g.addColorStop(0, '#0b1320'); g.addColorStop(0.5, '#101b2c'); g.addColorStop(1, '#0c1522'); c.fillStyle = g; c.fillRect(-RV, u0, 2 * RV, u1 - u0);
    c.lineWidth = 1.4; for (i = 0; i < 90; i++) { var vv = -RV + 14 + (i * 73) % (2 * RV - 28), uu = Math.floor(mitt / 160) * 160 - 1280 + ((i * 131) % 2900), ll = 14 + (i % 5) * 9, f = ((t * 0.5 + i * 0.37) % 1); c.strokeStyle = 'rgba(150,176,214,' + (0.05 + 0.09 * Math.sin(f * 3.14)) + ')'; c.beginPath(); c.moveTo(vv, uu + f * 40); c.lineTo(vv, uu + f * 40 + ll); c.stroke(); }
    [[-1, '#060a08', '#0a140e'], [1, '#080b08', '#101a10']].forEach(function (q) { c.fillStyle = q[1]; c.fillRect(q[0] > 0 ? RV : -RV - 500, u0, 500, u1 - u0); c.fillStyle = q[2]; for (var j = 0; j < 60; j++) { var bu = Math.floor(mitt / 60) * 60 - 1500 + j * 60; c.beginPath(); c.arc(q[0] * (RV + 4 + ((bu * 7) % 13 + 13) % 13), bu, 22 + ((bu * 3) % 17 + 17) % 17, 0, 7); c.fill(); } });
    if (D && D.loss) { c.fillStyle = 'rgba(200,180,120,.16)'; c.fillRect(RV - 46, u0, 46, u1 - u0); }      // sandstranden på den egna sidan
    // riktiga öar av camalote
    S.oar.forEach(function (o) { if (o.u > u0 && o.u < u1) lov(c, o.v, o.u, o.r, o.s); });
    // grannskeppen på Chacosidan
    if (!ensam) GRANNAR.forEach(function (q, n) { skepp(c, q.v, q.u, D && D.larmat); if (D && D.larmat) { U.glod(c, q.v, q.u + 100, 60, '255,200,120', 0.4); if (D.larmT <= 0 && D.drift < BL.P.rackhall) { var fl = S.fx.filter(function (f2) { return f2.typ === 'salva'; })[0]; if (fl) { c.strokeStyle = 'rgba(255,230,170,' + (1 - fl.t / fl.T) + ')'; c.lineWidth = 2.5; for (var j = 0; j < 6; j++) { c.beginPath(); c.moveTo(q.v + 24, q.u + 110); c.lineTo(sv - 20 + j * 8, su + 40 + j * 44); c.stroke(); } } } } void n; });
    // målet
    var lyse = S.fas !== 'drift'; skepp(c, sv, su, lyse);
    // ankarkättingen uppströms
    if (!D || !D.loss) { c.strokeStyle = '#59607a'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(sv, su - 4); c.lineTo(sv + 2, su - 170); c.stroke(); c.setLineDash([]); }
    // lyktornas ljus
    if (S.fas === 'drift') { SNAR.forEach(function (q) { c.strokeStyle = '#3a3226'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.v - 12, q.u + 8); c.lineTo(q.v + 10, q.u - 9); c.moveTo(q.v + 2, q.u - 3); c.lineTo(q.v + 14, q.u + 6); c.moveTo(q.v - 4, q.u + 2); c.lineTo(q.v - 13, q.u - 8); c.stroke(); c.strokeStyle = 'rgba(190,206,230,.3)'; c.lineWidth = 1.2; c.beginPath(); c.arc(q.v, q.u + 14, 13, 0.3, 2.84); c.stroke(); });
      S.ljus.forEach(function (l) { var p = kon(c, l, t, tek.skog); if (l.typ === 'fast' || l.typ === 'bat') vaktbat(c, l, t, p); }); }
    // däcket: luckor, ankarspel, ratt, vakter och de egna
    if (lyse) {
      LUCKOR.forEach(function (lk, n) { var l = D ? D.luckor[n] : null, x = sv + lk.v, y = su + lk.u, T = BL.P.utfall[n]; c.fillStyle = l && l.kil >= 1 ? '#5c4a2a' : '#0c1018'; U.rund(c, x - 9, y - 7, 18, 14, 2); c.fill(); c.strokeStyle = l && l.kil >= 1 ? '#f0d48a' : '#6a728a'; c.lineWidth = 1.5; c.stroke(); if (l && l.kil > 0 && l.kil < 1) { c.strokeStyle = '#f0d48a'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 13, -1.57, -1.57 + 6.283 * l.kil); c.stroke(); } if (l && l.kil < 0.5 && l.ut > 0) { c.strokeStyle = 'rgba(255,120,90,' + (0.3 + 0.7 * l.ut / T) + ')'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 17, -1.57, -1.57 + 6.283 * l.ut / T); c.stroke(); } });
      c.fillStyle = '#6a5a3a'; c.beginPath(); c.arc(sv + SPEL.v, su + SPEL.u, 8, 0, 7); c.fill(); c.strokeStyle = '#3a2e1c'; c.lineWidth = 2; for (i = 0; i < 4; i++) { var a = i * 1.571 + (D && !D.loss ? D.ankare * 12 : 0); c.beginPath(); c.moveTo(sv + SPEL.v, su + SPEL.u); c.lineTo(sv + SPEL.v + Math.cos(a) * 14, su + SPEL.u + Math.sin(a) * 14); c.stroke(); }
      if (D && !D.loss && D.ankare > 0) { c.strokeStyle = '#8fd08a'; c.lineWidth = 3; c.beginPath(); c.arc(sv + SPEL.v, su + SPEL.u, 19, -1.57, -1.57 + 6.283 * D.ankare); c.stroke(); }
      // ratten i aktern
      var ru0 = su + BL.PLATS.roder, rva = D && D.loss ? Math.sin(t * 1.4) * 0.5 : 0; c.strokeStyle = '#8a7650'; c.lineWidth = 1.6; c.beginPath(); c.arc(sv, ru0, 7, 0, 7); c.stroke(); for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(sv, ru0); c.lineTo(sv + Math.cos(i * 1.047 + rva) * 9.5, ru0 + Math.sin(i * 1.047 + rva) * 9.5); c.stroke(); }
      function vaktbild(v, u, rv, rur, g) {      // en vakt uppifrån: lyktans sken åt det håll han ser, blå när han inget vet, röd när han jagar
        var ang = Math.atan2(rv, -rur); if (!g.vaken && !g.faller) { var gg = c.createRadialGradient(v, u, 2, v, u, 78); gg.addColorStop(0, 'rgba(255,214,140,.4)'); gg.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = gg; c.beginPath(); c.moveTo(v, u); for (var j = 0; j <= 8; j++) { var x = ang - 0.9 + 1.8 * j / 8; c.lineTo(v + Math.sin(x) * 78, u - Math.cos(x) * 78); } c.fill(); }
        else if (!g.faller) U.glod(c, v, u, 24, '255,160,120', 0.3);
        c.globalAlpha = g.faller ? Math.max(0.25, 1 - g.faller) : 1; gubbe(c, v, u, g.vaken ? '#a04a3a' : '#44548a', 1.25); c.globalAlpha = 1;
      }
      function lik(v, u) { c.fillStyle = 'rgba(40,8,10,.8)'; c.beginPath(); c.ellipse(v + 2, u + 2, 7, 4, 0.5, 0, 7); c.fill(); c.fillStyle = '#1c2434'; c.beginPath(); c.ellipse(v, u, 6.5, 3.2, 0.5, 0, 7); c.fill(); }
      if (!D || S.fas === 'plan') {
        S.vakter.forEach(function (gd) { var p = dackPos(gd); if (gd.nere) { if (!gd.ibord) lik(sv + p.v, su + p.u); return; } vaktbild(sv + p.v, su + p.u, p.rv, p.ru, gd); });
      } else {
        D.vakter.forEach(function (g) { if (g.nere) { lik(sv + g.v, su + g.u); return; } vaktbild(sv + g.v, su + g.u, g.post != null || g.vaken ? 0 : BL.vaktPos(g.p).rv, g.post != null || g.vaken ? g.ru : BL.vaktPos(g.p).ru, g); if (g.mot != null) { c.strokeStyle = 'rgba(255,236,200,' + (0.5 + 0.5 * Math.sin(t * 22 + g.id)) + ')'; c.lineWidth = 1.4; c.beginPath(); c.arc(sv + g.v, su + g.u, 9 + 2 * Math.sin(t * 17), 0, 7); c.stroke(); } });
        // de egna: var och en med sin bokstav. Den valde har en ring.
        D.man.forEach(function (x, n) {
          var o = x.order, malV = x.gor === 'strid' && x.strid != null && BL.vakten(D, x.strid) ? BL.vakten(D, x.strid).v * 0.7 : o.typ === 'lucka' && x.malLucka != null && Math.abs(x.u - LUCKOR[x.malLucka].u) < 20 ? LUCKOR[x.malLucka].v + 11 : o.typ === 'ankare' && Math.abs(x.u - SPEL.u) < 14 ? Math.cos(n * 1.6 + (D.vevar ? D.ankare * 12 : 0)) * 14 : o.typ === 'roder' && Math.abs(x.u - BL.PLATS.roder) < 12 ? 9 : x.u < 20 && (x.gor === 'vantar' || x.gor === 'lurar') ? x.v : D.sida0 * 23;
          var paBack = x.u < 20 && (x.gor === 'vantar' || x.gor === 'lurar') && x.order.typ === 'vanta'; if (paBack) malV = ((n % 3) - 1) * 11 * (n < 3 ? 0.7 : 1);
          var rv0 = S.rv[x.id] == null ? malV : S.rv[x.id]; rv0 += (malV - rv0) * 0.12; S.rv[x.id] = rv0; var mv = sv + rv0, mu = su + x.u + (paBack ? 5 + Math.floor(n / 3) * 12 : 0) + (o.typ === 'ankare' && Math.abs(x.u - SPEL.u) < 14 ? Math.sin(n * 1.6 + (D.vevar ? D.ankare * 12 : 0)) * 14 : 0);
          if (x.nere) { c.fillStyle = 'rgba(40,8,10,.8)'; c.beginPath(); c.ellipse(mv + 2, mu + 2, 7, 4, -0.4, 0, 7); c.fill(); c.fillStyle = '#4a2a22'; c.beginPath(); c.ellipse(mv, mu, 6.5, 3.2, -0.4, 0, 7); c.fill(); return; }
          if (x.id === S.vald && S.fas === 'dack') { c.strokeStyle = '#f0d48a'; c.lineWidth = 1.6; c.beginPath(); c.arc(mv, mu, 9.5, 0, 7); c.stroke(); }
          var dold = x.gor === 'vantar' || x.gor === 'lurar' || x.gor === 'vidSpel' || x.gor === 'vidRoder' || x.gor === 'haller'; c.globalAlpha = dold ? 0.72 : 1; gubbe(c, mv, mu, x.id === 'du' ? '#c9a24a' : x.sar ? '#8a5a44' : '#7a5236', 1.15); c.globalAlpha = 1;
          c.font = 'bold 8.5px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff4d8'; c.save(); c.translate(mv, mu); if (!por) c.transform(0, 1, 1, 0, 0, 0); c.fillText(x.id === 'du' ? 'D' : BL.FOLK[x.id].kort.charAt(0), 0, 0.5); c.restore();
        });
      }
    }
    // kanoterna: under färden som två öar med ett rep emellan, sedan längs skeppets sidor
    if (S.fas === 'drift' || S.fas === 'forbi') {
      c.strokeStyle = 'rgba(200,190,150,.3)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(S.v - 24, S.u); c.quadraticCurveTo(S.v, S.u + 9, S.v + 24, S.u); c.stroke();
      [-24, 24].forEach(function (o, n) { kanot(c, S.v + o, S.u, 1, S.paddlar, t, 0.31 + n * 0.2); });
      if (!S.lyst) { c.strokeStyle = 'rgba(214,224,240,.22)'; c.lineWidth = 1.2; c.setLineDash([4, 7]); c.beginPath(); c.ellipse(S.v, S.u, 50, 30, 0, 0, 7); c.stroke(); c.setLineDash([]); }
      for (i = 1; i < 4; i++) { var fu = S.u - i * 210, fv = S.v * (1 - i * 0.12) + Math.sin(t * 0.4 + i) * 10; if (!S.larm || i < 2) [-24, 24].forEach(function (o, n) { kanot(c, fv + o, fu, 1, S.paddlar, t + i, 0.5 + i * 0.1 + n * 0.2); }); }
      if (S.lyst) { c.strokeStyle = 'rgba(255,' + (S.paddlar ? '110,90' : '226,150') + ',.85)'; c.lineWidth = 2; c.beginPath(); c.ellipse(S.v, S.u, 50, 30, 0, 0, 7); c.stroke(); }
    } else if (S.fas !== 'sprangd' || S.slutT < 0.4) {
      var np = Math.max(1, S.par); for (i = 0; i < np * 2; i++) { var sid = i % 2 ? 1 : -1, ku = su + 60 + Math.floor(i / 2) * 58; kanot(c, sv + sid * (SB + 11), ku, 0.95, D && D.loss, t, 0); }
    }
    if (S.fas === 'sprangd') { var k2 = S.slutT / 2.2; U.glod(c, sv, su + 60, 60 + 260 * k2, '255,200,120', 0.9 * (1 - k2)); c.fillStyle = 'rgba(226,236,248,' + 0.7 * (1 - k2) + ')'; c.beginPath(); c.arc(sv + SB, su + 60, 20 + 90 * k2, 0, 7); c.fill(); }
    if (S.fx.some(function (f2) { return f2.typ === 'salva'; })) { for (i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,236,190,.8)'; c.fillRect(sv - SB + (i * 37) % (2 * SB), su + (i * 53) % SL, 2, 2); } }
    c.restore();
    // skyltar och röster i skärmens egen skala
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (S.fas === 'drift') {
      var kp = tillSkarm(V, S.v, S.u); c.font = 'italic 13px Georgia, serif';
      if (S.uggla > 0) { c.fillStyle = 'rgba(170,226,180,' + Math.min(1, S.uggla) + ')'; c.fillText('ugglan ropar: ljus på väg', kp.x, kp.y - 46 * (por ? 1 : -1)); }
      var bp = tillSkarm(V, 0, UB - 26); if ((por ? bp.y < H - 30 : bp.x < B - 60)) { c.fillStyle = 'rgba(240,212,138,.9)'; c.fillText('stäven', bp.x + (por ? 0 : -8), bp.y - (por ? 14 : 0)); }
      // misstanken
      var bw = Math.min(260, B * 0.5), bx = B / 2 - bw / 2, by = 58; c.fillStyle = 'rgba(8,10,14,.7)'; U.rund(c, bx, by, bw, 12, 6); c.fill(); c.fillStyle = S.misst > 0.66 ? '#c8402c' : S.misst > 0.33 ? '#e0a050' : '#c9c2a8'; U.rund(c, bx + 2, by + 2, Math.max(4, (bw - 4) * S.misst), 8, 4); c.fill(); c.font = '12px Georgia, serif'; c.fillStyle = 'rgba(232,224,200,.85)'; c.fillText(S.larm ? 'Upptäckta' : S.lyst ? (S.paddlar ? 'De ser en ö som rör sig!' : S.lyst === 2 ? (S.skydd ? 'Vaktbåten tittar. Ni ligger bland öarna.' : 'Vaktbåten tittar länge på er.') : 'I ljuset. Ligg still.') : 'Misstanke', B / 2, by + 26);
      c.fillStyle = 'rgba(232,224,200,.55)'; c.font = 'italic 12.5px Georgia, serif'; c.fillText(Math.max(0, Math.round((UB - S.u) / STROM)) + ' s till stäven', B / 2, by + 44);
    }
    var ty = H - (S.fas === 'drift' ? 86 : (por ? H - (46 + (H - 46) * andel()) + 40 : 60));
    S.text.forEach(function (f2, n) { var a = U.klam(Math.min(f2.t / 0.25, (f2.T - f2.t) / 0.6), 0, 1), bred = Math.min(por || S.fas === 'drift' ? B - 28 : B * 0.58 - 24, 520), cx = S.fas === 'drift' || por ? B / 2 : B * 0.29; c.globalAlpha = a; c.font = 'italic 16px Georgia, serif'; var rad = (f2.vem ? f2.vem + ': ' : '') + f2.s, ord = rad.split(' '), rader = [], nu = ''; ord.forEach(function (o) { if (c.measureText(nu + ' ' + o).width > bred - 24 && nu) { rader.push(nu); nu = o; } else nu = nu ? nu + ' ' + o : o; }); rader.push(nu);
      var hh = rader.length * 21 + 12, y0 = ty - n * 0 - hh - (S.text.length - 1 - n) * (hh + 6); c.fillStyle = 'rgba(8,11,18,.82)'; U.rund(c, cx - bred / 2, y0, bred, hh, 8); c.fill(); c.fillStyle = f2.vem ? '#f0d48a' : '#e4e8f0'; rader.forEach(function (r2, q) { c.fillText(r2, cx, y0 + 17 + q * 21); }); c.globalAlpha = 1; });
  }
  var def = {
    id: 'kanoter', titel: 'Kanoterna',
    intro: ['Natten till den 2 mars 1868. ' + (ensam ? 'Monitorn som ni sköt loss i passagen ligger för ankar, ensam och skadad. Mot den' : 'De brasilianska pansarskeppen ligger för ankar i floden. Mot dem') + ' glider kanoter nerför strömmen, två och två med ett rep emellan, täckta av grenar och vattenväxter.', 'Vid paddlarna sitter payaguá, flodens gamla kanotfolk. De som ska äntra är kapten Genes soldater. Folken har varit fiender i tvåhundra år, och i natt sitter de i samma båt.'],
    hjalp: ['<b>Färden:</b> håll fingret där du vill att kanoterna ska paddla, och släpp för att driva. Paddla aldrig när en lykta lyser på er.', 'Roddbåtarna och de döda träden får ni inte driva in i. De förankrade vaktbåtarna lyser åt ett håll hela tiden och hinner se efter: lägg er på den mörka sidan i god tid, eller göm er bland de riktiga öarna. Styr så att <b>stäven hamnar mellan era två kanoter</b>: då tar repet.', 'Ju mindre misstanke, desto fler av ditt folk kommer fram bakom dig.',
      '<b>Ombord:</b> välj en man och ge honom en order, med knapparna eller genom att trycka på det han ska till: en vakt, en lucka, ankarspelet eller ratten. Du kan också skriva en egen order till flera på en gång.', 'Den som ligger still syns inte. En vakt som inget vet kan fällas tyst bakifrån, och korpralen gör det bäst. <b>Luckorna ska kilas</b> innan skeppet vaknar, och ankarspelet väcker det: tryck <b>Lätta ankar!</b> först när ni är redo. När kättingen har gått ska någon stå vid ratten, så att skeppet kommer mot er strand.',
      '<b>Kniven:</b> håll för att smyga och stå still när vakten vänder sig om. Framme hos honom trycker du när ringen ligger i det ljusa bandet. Går det fel blir det kamp: tryck i samma ögonblick som bajonetten blänker.'].concat(tek.bage ? ['Ni har <b>blockbågar</b>: under stäven kan du sikta på vakterna. Håll för att spänna, dra för att sikta, släpp för att skjuta.'] : []),
    init: function (m) {
      M = m;
      if (!panel) {
        panel = document.createElement('div'); panel.className = 'ka-panel'; m.el.appendChild(panel); flytEl = document.createElement('div'); flytEl.className = 'ka-flyt'; flytEl.style.display = 'none'; m.el.appendChild(flytEl);
        [panel, flytEl].forEach(function (el) { el.addEventListener('click', function (ev) { var b = ev.target.closest('button[data-a]'); if (!b || b.disabled) return; m.ljud.start(); tryck(b.getAttribute('data-a'), b.getAttribute('data-p'), b); }); });
      }
      if (rost) { try { rost.stopp(); } catch (e2) {} rost = null; }
      nytt(m); panel.innerHTML = ''; byggd = false; flyt(''); matt(m);
    },
    storlek: function (m) { if (panel) matt(m); },
    stang: function () { if (rost) { try { rost.stopp(); } catch (e2) {} rost = null; } },
    borja: function (m) {
      m.ljud.slinga('flod', 380, 0.5, 'lowpass'); m.ljud.styrka('flod', 0.06, 1.5);
      if (!Mo.TEST && !folkVisat) { folkVisat = true; m.kort(folkkort(), [['Ut på floden ›', function () { m.fortsatt(); }, 'gron']]); }
    },
    steg: function (m, dt) {
      S.t += dt; rostSteg(dt); S.text = S.text.filter(function (f) { f.t += dt; return f.t < f.T; }); S.fx = S.fx.filter(function (f) { f.t += dt; return f.t < f.T; });
      if (S.sub) { S.sub.steg(m, dt); if (S.sub && S.sub.klar) { var s2 = S.sub; S.sub = null; flyt(''); s2.efter(s2.res); } m.status(S.fas === 'sikte' ? 'Under stäven · pilar: ' + S.pilar : S.fas === 'stege' ? 'Uppför repstegen' : S.fas === 'kniv' ? 'På däck' : ''); return; }
      if (S.eftersag && S.fas !== 'dack') { S.eftersag[0] -= dt; if (S.eftersag[0] <= 0) { if (S.fas === 'plan') sag(S.eftersag[1], S.eftersag[2], 4.5); S.eftersag = null; } }
      if (S.fas === 'drift') drift(m, dt); else if (S.fas === 'plan') S.kamT = Math.min(1, S.kamT + dt / 1.2); else if (S.fas === 'dack') dack(m, dt);
      if (S.slutT >= 0) { S.slutT += dt; if (S.fas === 'forbi') S.u += STROM * dt; if (S.slutT > (Mo.TEST ? 0.05 : S.fas === 'klart' ? 2.6 : 2.4)) { if (S.fas === 'klart' && S.D && S.D.slut === 'grund' && !S.tygKlar && (!Mo.TEST || S.medScener)) { S.slutT = -1; tygscen(m); } else slut(m); } }
      var D = S.D; m.status(S.fas === 'drift' ? 'Färden nerför floden' : D ? BL.uppe(D).length + ' man ombord · ' + BL.vakterKvar(D).length + ' vakter' : S.man + ' man framme');
    },
    rita: function (m, c) { if (S.sub) S.sub.rita(m, c); else rita(m, c); },
    ner: function (m, p) { if (S.sub) { S.sub.ner(m, p); return; } if (S.fas === 'drift') S.mal = tillVarld(vyA || vy(m), p.x, p.y).v; else if (S.fas === 'dack') dackTryck(m, p); },
    dra: function (m, p, nere) { if (S.sub) { S.sub.dra(m, p, nere); return; } if (S.fas === 'drift' && nere && S.mal != null) S.mal = tillVarld(vyA || vy(m), p.x, p.y).v; },
    upp: function (m, p) { if (!S) return; if (S.sub) { S.sub.upp(m, p); return; } S.mal = null; },
    tangent: function (m, k, ner) { if (S && S.sub && S.sub.tangent) S.sub.tangent(m, k, ner); }
  };
  var sc = Mo.scen(def, opt);
  if (Mo.TEST && Mo._test) {
    Mo._test.S = function () { return S; }; Mo._test.tryck = tryck; Mo._test.BL = BL; Mo._test.SNAR = SNAR; Mo._test.belyst = function (dt) { return belyst(S.t + (dt || 0), 20); };
    Mo._test.batar = function () { return S.ljus.filter(function (l) { return l.typ === 'bat'; }).map(function (l) { return ljusPos(l, S.t); }); }; Mo._test.batAvst = function (i, v, u) { return batAvst(S.ljus[i], S.t, v, u); }; Mo._test.batLage = function (i, dt) { return batLage(S.ljus[i], S.t + (dt || 0)); };
    Mo._test.serNagon = function (i) { var g = S.vakter[i]; return S.vakter.some(function (o) { return o !== g && !o.nere && !o.faller && serVakt(o, g); }); };
    Mo._test.kniv = function (res) { if (S.fas !== 'kniv' || !S.D.vantar) return false; if (S.sub) { S.sub = null; } knivKlar(res); return true; };      // avgör knivmötet utan att spela det
    Mo._test.egen = function (text) { var ta = q('text'); if (ta) ta.value = text; egen(); };
    Mo._test.scen = function (namn, x) { x = x || {}; x.m = M; x.S = S; if (namn === 'sikte') { sikta(M); return S.sub; } var s3 = BU[namn.charAt(0).toUpperCase() + namn.slice(1)](x); sub(s3, x.efter || function () {}); return s3; };
    Mo._test.tygscen = function () { tygscen(M); }; Mo._test.dackTryck = function (x, y) { dackTryck(M, { x: x, y: y }); }; Mo._test.tillSkarm = function (v, u) { return tillSkarm(vyA || vy(M), v, u); };
  }
  return sc;
};
})();
