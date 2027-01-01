/* Fälttåget – resan till Chile (ft_chile.js): spelets första uppdrag och dess övning.

   Resan har en kort kärna som alltid spelas: elitstyrkan presenterar sig, samtalet med presidenten,
   Takeda på krogen och hemresan, med några korta berättelsedelar emellan. Allt annat är inbjudningar
   (FT.CHILE.BJUD): värden frågar, och spelaren tackar ja eller nej. Den som tackar ja får öva ett av
   krigets riktiga moment i ett övningsläge:

     rådgivarna som var tjuvar  en berättelse i tre varv, här i filen
     källaren under La Moneda   förstapersonsmotorn  AV.starta({ bara: 'kallare' })
     tre sängar                 FT.ChileLakare.oppna(klar)
     ångslupen Copihue          maskinrummet         FT.MaskinUI.starta(klar, { ovning })
     torkställningen            verkstaden           FT.TorkUI.oppna(klar, { ovning })
     rådgivaren och ordern      FT.ChileOrder.oppna(klar)
     fältövningen               slagen               FT.UI.ovning('ovning', { … })
     Bloom mot Mardones         närstriden           AV.starta({ strid: true, ovning })
     bomullssäckarna            sjöslaget            FT.SjoUI.ovning({ … })

   Den som tackar nej får frågan en gång till i kriget, som ett minne från Chile, precis före det första
   momentet av samma slag (ft_krig_ui.js). Då startas resan med opt.minne och spelar bara den inbjudan.

   Ingenting går att misslyckas med. Var spelaren står sparas efter varje del (falttag_chile_v1), så att
   den som lämnar fortsätter där den var. I fritt spel väljer man själv var resan börjar, och inget sparas.
   Texterna ligger i ft_chile_manus.js och ft_chile_manus2.js, bilderna i ft_chile_rit.js och ft_chile_rit2.js. */
(function () {
'use strict';
var FT = window.FT, Mo = FT.Mo, U = Mo.U, C = FT.CHILE, R = FT.ChileRit;
var NYCKEL = 'falttag_chile_v1', VER = 2;      // samma nyckel som förut. Versionen säger att delarna har bytt nummer, så en gammal sparpunkt gäller inte
function las() { if (Mo.TEST) return null; try { var p = JSON.parse(localStorage.getItem(NYCKEL)); return p && p.v === VER && p.steg >= 0 && p.steg < C.DELAR.length ? p : null; } catch (e) { return null; } }
function skriv(p) { if (Mo.TEST) return; try { if (p) localStorage.setItem(NYCKEL, JSON.stringify(p)); else localStorage.removeItem(NYCKEL); } catch (e) {} }
// Vilka övningar spelaren har gjort någon gång, på resan eller som minne. Krigsskärmen läser listan
// (ft_krig_ui.js) och erbjuder bara de minnen som inte är gjorda.
var OVNYCKEL = 'falttag_chile_ovat';
if (!FT.CHILE_OVAT) FT.CHILE_OVAT = (function () { if (Mo.TEST) return {}; try { return JSON.parse(localStorage.getItem(OVNYCKEL)) || {}; } catch (e) { return {}; } })();
function ovad(id) { if (!id || FT.CHILE_OVAT[id]) return; FT.CHILE_OVAT[id] = 1; if (!Mo.TEST) try { localStorage.setItem(OVNYCKEL, JSON.stringify(FT.CHILE_OVAT)); } catch (e) {} }
// Vem som säger ett stycke minns vi per text, så att bilden kan visa vem som talar
var VEM = {};
function T(l) { return (l || []).map(function (s) { var m = /^([A-Z]):/.exec(s), t = C.ren(s); if (m && C.ROLLER[m[1]]) VEM[t] = m[1]; return t; }); }
function blanda(n, r) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
var LJUD = { anderna: [0.07, 0], moneda: [0, 0], tag: [0.05, 0], hamn: [0.02, 0.06], bukt: [0.02, 0.07], kaj: [0.01, 0.05], strand: [0.04, 0.09], krog: [0, 0.015], falt: [0.05, 0.02] };

// ═════════ Berättelsens delar: noder till FT.Mo.Saga ═════════
// Varje funktion ger { start, noder }. vidare(text) ger knappen som avslutar delen, och bjud(id) ger de två
// knapparna när delen slutar i en inbjudan: ja och nej.
var SAGA = {
  // elitstyrkan stiger fram, en i taget
  styrkan: function (st, vidare) {
    var N = {}; R.laddaPortratt();
    Object.keys(C.STYRKAN).forEach(function (id) { var d = C.STYRKAN[id]; N[id] = { plats: 'cerroleon', text: T(d.text), val: d.val || [vidare('Rid västerut ›')], vid: function (S, M) { S.vem = d.vem || null; S.tVem = M.t; S.rubrik = d.rubrik || null; } }; });
    return { start: 'lagret', noder: N };
  },
  // rådgivarna: tre varv, en ljuger i varje, och den som ljög förklarar efteråt
  logn: function (st, vidare) {
    var Lg = C.LOGN, N = { rummet: { plats: 'radrum', vid: function (S) { S.dosa = false; S.ratt = 0; S.varv = -1; }, text: T(Lg.rummet.text.slice(2)), val: Lg.rummet.val } };
    Lg.varv.forEach(function (V, i) {
      function peka() { return ['X', 'Y', 'Z'].map(function (k) { return { t: Txt('Det är {0} som ljuger', Lg.namn[k]), gor: function (S) { S.pekad = k; if (k === V.ljuger) S.ratt++; if (i === 2) S.dosa = true; }, till: 'f' + i }; }); }
      N['v' + i] = { plats: 'radrum', vid: function (S) { S.varv = i; if (i === 0) { S.ratt = 0; S.dosa = false; } }, text: T([V.lage[0]].concat(V.vet ? [V.vet] : [], V.lage.slice(1))), val: V.fraga ? [{ t: V.fraga + ' ›', gron: true, till: 's' + i }] : peka };
      if (V.fraga) N['s' + i] = { plats: 'radrum', text: T(V.svar), val: peka };
      N['f' + i] = { plats: 'radrum', text: function (S) { return T(S.pekad === V.ljuger ? V.ratt : V.fel[S.pekad]); }, val: [{ t: i < Lg.varv.length - 1 ? Txt('Nästa varv ›') : Txt('Vidare ›'), till: i < Lg.varv.length - 1 ? 'v' + (i + 1) : 'omdome' }] };
    });
    N.omdome = { plats: 'radrum', vid: function (S) { st.res.logn = S.ratt; S.varv = -1; ovad('logn'); }, text: function (S) { return T(Lg.slut[S.ratt === Lg.varv.length ? 'alla' : S.ratt ? 'nagon' : 'ingen'].concat([Lg.slut.rad, Lg.slut.sist])); }, val: [vidare(Txt('Tacka dem ›'))] };
    return { start: 'rummet', noder: N };
  },
  trappan: function (st, vidare) { return { start: 'trappan', noder: { trappan: { plats: 'moneda', vid: function (S) { S.min = 'glad'; }, text: T(C.KALLARE.trappan.text.slice(3)), val: [vidare('Gå ner i källaren ›')] } } }; },
  salen: function (st, vidare) { return { start: 'salen', noder: { salen: { plats: 'sjukhus', text: T(C.LAKARE.salen.text), val: [vidare('Gå in i salen ›')] } } }; },
  mardones: function (st, vidare) { return { start: 'angen', noder: { angen: { plats: 'falt', text: T(C.VAKTEN.angen.text.slice(2)), val: [vidare('Ställ upp mot Mardones ›')] } } }; },
  ankomst: function (st, vidare) {
    var N = { berget: { plats: 'anderna', text: T(C.ANKOMST.berget.text), val: C.ANKOMST.berget.val }, moneda: { plats: 'moneda', text: T(C.ANKOMST.moneda.text), val: C.ANKOMST.moneda.val, vid: function (S) { S.min = 'glad'; S.poang = 0; } } };
    C.SAMTAL.forEach(function (Q, i) {
      N['r' + i] = { plats: 'moneda', text: T(Q.lage), vid: function (S) { S.min = 'lyssnar'; if (i === 0) S.poang = 0; },
        val: function (S) { return S.ordn[i].map(function (k) { var v = Q.val[k]; return { t: v.t, gor: function (S) { S.poang += v.p; S.svar = T(v.svar); S.min = v.min; S.sagt = (S.sagt || 0) + 1; }, till: 'k' + i }; }); } };
      N['k' + i] = { plats: 'moneda', text: function (S) { return S.svar; }, val: [{ t: i < C.SAMTAL.length - 1 ? 'Nästa fråga ›' : 'Vidare ›', till: i < C.SAMTAL.length - 1 ? 'r' + (i + 1) : 'omdome' }] };
    });
    N.omdome = { plats: 'moneda', vid: function (S) { S.min = S.poang >= 0 ? 'glad' : 'skratt'; },
      text: function (S) { return T(C.SAMTAL_SLUT[S.poang >= 6 ? 'hog' : S.poang >= 0 ? 'mellan' : 'lag']).concat([C.ren(C.SAMTAL_SLUT.rad)]); },
      val: [{ t: 'Tacka presidenten ›', gron: true, gor: function (S) { st.res.samtal = S.poang; }, till: 'gudson' }, { t: 'Ta samtalet en gång till', liten: 'Presidenten har gott om te.', till: 'r0' }] };
    N.gudson = { plats: 'moneda', vid: function (S) { S.min = 'glad'; }, text: T(C.GUDSON.text), val: [vidare('Till Valparaíso ›')] };
    return { start: 'berget', noder: N };
  },
  slupen: function (st, vidare, slut, bjud) {
    return { start: 'taget', noder: { taget: { plats: 'tag', text: T(C.SLUPEN.taget.text), val: C.SLUPEN.taget.val }, hamnen: { plats: 'hamn', vid: function (S) { S.kall = true; S.plask = false; }, text: T(C.SLUPEN.hamnen.text), val: bjud('maskin') } } };
  },
  stranden: function (st, vidare, slut, bjud) {
    var plask = st.val.maskin === 'nej' ? C.BJUD.maskin.avbojt.concat(C.STRANDEN.plask.text.slice(1)) : C.STRANDEN.plask.text;      // utan hjälp fick Tomás igång den själv
    return { start: 'plask', noder: { plask: { plats: 'hamn', vid: function (S) { S.plask = true; S.kall = false; }, text: T(plask), val: C.STRANDEN.plask.val }, veden: { plats: 'strand', vid: function (S) { S.rack = null; }, text: T(C.STRANDEN.veden.text), val: bjud('tork') } } };
  },
  krogen: function (st, vidare) {
    var K = C.KROGEN, nej = st.val.tork === 'nej', holl = nej || !!(st.res.tork && st.res.tork.holl), N = { rocken: { plats: 'strand', vid: function (S) { S.rack = holl; }, text: T(nej ? C.BJUD.tork.avbojt : holl ? K.rocken.holl : K.rocken.inte), val: K.rocken.val },
      granden: { plats: 'krog', vid: function (S) { S.fylld = false; S.bugar = 0; }, text: T(K.granden.text), val: K.granden.val.map(function (v) { return { t: v.t, liten: v.liten, gor: function (S, M) { st.res.sake = v.sake; S.fylld = true; S.bugar = M.t + 1.2; }, till: v.till }; }) } };
    ['ratt', 'sjalv', 'nej', 'stalet'].forEach(function (id) { N[id] = { plats: 'krog', text: T(K[id].text), val: K[id].val }; });
    N.foljer = { plats: 'krog', text: T(K.foljer.text), val: [vidare('Till härbärget. I morgon är det övning ›')] };
    return { start: 'rocken', noder: N };
  },
  faltet: function (st, vidare, slut, bjud) {
    return { start: 'angen', noder: { angen: { plats: 'falt', text: T(C.FALTET.angen.text), val: C.FALTET.angen.val }, kullen: { plats: 'falt', text: T(C.FALTET.kullen.text), val: bjud('slag') } } };
  },
  bukten: function (st, vidare, slut, bjud) {
    var B = C.BUKTEN, g = (st.res.slag && st.res.slag.grad) || 'seger', kullen = st.val.slag === 'nej' ? C.BJUD.slag.avbojt : B.lunchen.grad[g];
    var vk = st.res.vakten, vl = vk && vk.spelad ? [C.VAKTEN.lunchen[vk.vann ? 'vann' : 'forlorade']] : [];
    return { start: 'lunchen', noder: { lunchen: { plats: 'falt', text: T(B.lunchen.text.concat(vl, [kullen, B.lunchen.sist])), val: B.lunchen.val }, redden: { plats: 'bukt', text: T(B.redden.text), val: B.redden.val }, ombord: { plats: 'bukt', text: T(B.ombord.text), val: bjud('sjo') } } };
  },
  hem: function (st, vidare, slut, bjud, gjorda) {
    // presidenten räknar upp det man faktiskt gjorde, och säger en sak till om det man tackade nej till
    var gj = gjorda(), K = C.HEM.kajen.text, kajen = [K[0], C.hemRad(gj), K[2]].concat(C.ORDNING.some(function (id) { return !gj[id]; }) ? [C.HEM2.rest] : [], K.slice(3));
    return { start: 'kajen', noder: { kajen: { plats: 'kaj', text: T(kajen), val: C.HEM.kajen.val }, passet: { plats: 'anderna', vid: function (S) { S.hem = true; }, text: T(C.HEM.passet.text), val: [{ t: 'Vidare ›', gron: true, till: 'slut' }] }, slut: { plats: 'anderna', slut: slut } } };
  }
};

// ═════════ Övningarnas texter, i den form momenten vill ha dem ═════════
function ovMaskin() {
  var O = C.OV_MASKIN, o = {}; for (var k in O) o[k] = O[k];
  o.slut = function (b, x) { var s = O.slut[b.grad] || O.slut.seger, text = s.slice(1); if (b.stat.stok + b.stat.letat > 0) text.push(O.slut.stok); text.push(O.slut.sist); return { titel: s[0], text: text }; };
  return o;
}
function ovSjo(klar) {
  var O = C.OV_SJO; return { klar: klar, dag: O.dag, rubrik: O.rubrik, text: O.text, punkter: O.punkter, startText: O.startText, tips: O.tips, stot: O.stot, grans: O.grans,
    traff: function (py, br) { return O.traff + ' ' + py + '–' + br + '.'; }, mot: function (py, br) { return O.mot + ' ' + py + '–' + br + '.'; },
    slut: function (r) { var s = O.slut[r.grad] || O.slut.seger; return { titel: s[0], text: s.slice(1).concat([O.slut.sist]) }; } };
}

// ═════════ Resan ═════════
// opt: { fritt, steg, minne, klar(res), krig }.
//   res.data = { klar: true, samtal, maskin, tork, slag, sjo, … } när hela resan är gjord.
//   minne: 'lakare' spelar en enda inbjudan som ett minne från Chile: klar({ minne, gjord }).
Mo.spel.chile = function (opt) {
  opt = opt || {};
  var minne = opt.minne && C.BJUD[opt.minne] ? opt.minne : null, fritt = !!opt.fritt || !!minne, sparad = fritt ? null : las();
  var st = sparad || { v: VER, steg: 0, res: {}, val: {} }, forsta = !sparad, slutat = false, M = null, ANTAL = C.DELAR.length;
  if (!st.val) st.val = {};
  function spara() { if (!fritt) skriv(st); }
  function hem() { if (FT.UI && FT.UI.visa) FT.UI.visa('s-kampanj'); }
  function lamnat() { if (slutat) return; slutat = true; hem(); if (opt.klar) opt.klar(null); }
  // vad spelaren har gjort på den här resan, per inbjudan
  function gjorda() { var r = st.res; return { logn: r.logn != null, kallare: !!(r.kallare && r.kallare.flaska), lakare: !!r.lakare, maskin: !!r.maskin, tork: !!r.tork, order: !!r.order, slag: !!r.slag, vakten: !!(r.vakten && r.vakten.spelad), sjo: !!r.sjo }; }
  function iGrupp(i, g) { var d = C.DELAR[i]; return !!d && d.bjud === g; }
  function nasta() {
    var g = C.DELAR[st.steg] && C.DELAR[st.steg].bjud; st.steg++; spara();
    // inbjudan är slut: värden säger något om hur det gick
    if (g && !iGrupp(st.steg, g) && C.BJUD[g].efter) { ettOrd(C.BJUD[g].plats, C.BJUD[g].efter(st.res), 'Vidare ›', C.BJUD[g].namn, kor); return; }
    kor();
  }
  function kor() {
    var del = C.DELAR[st.steg], g = del && del.bjud;
    if (minne) { if (g !== minne) { minnetSlut(); return; } }
    else {
      if (!del) { lamnat(); return; }
      if (g && st.val[g] === 'nej') { while (iGrupp(st.steg, g)) st.steg++; spara(); kor(); return; }      // tackat nej: förbi allt som hör till inbjudan
      // inte tillfrågad än. Frågan ställs före inbjudans första del, om den inte redan ställdes i delen före.
      if (g && !st.val[g]) { if (C.BJUD[g].iForra || iGrupp(st.steg - 1, g)) st.val[g] = 'ja'; else { fraga(g); return; } }
    }
    if (del.typ === 'saga') saga(del); else ovning(del);
  }
  function slutRes() {
    var r = st.res, K = C.SLUTKORT, gj = gjorda(), rader = [K.ingress, K.rader[0]];
    C.ORDNING.forEach(function (id) { if (gj[id]) rader.push(C.SLUTKORT2.rad[id]); });
    if (C.ORDNING.some(function (id) { return !gj[id]; })) rader.push(C.SLUTKORT2.rest);
    if (!fritt && r.samtal >= 6) rader.push(K.brev);
    return { grad: null, igen: false, vanta: 400, rubrik: K.rubrik, rader: rader, knapp: fritt ? 'Klar' : K.knapp,
      data: { klar: true, samtal: r.samtal == null ? null : r.samtal, maskin: r.maskin ? r.maskin.grad : null, tork: !!(r.tork && r.tork.holl), slag: r.slag ? r.slag.grad : null, sjo: r.sjo ? r.sjo.grad : null, sake: r.sake || null, order: r.order ? [r.order.dipl, r.order.strid] : null,
        gjort: C.ORDNING.filter(function (id) { return gj[id]; }) } };
  }
  // En berättelse över en målad bild. bygg(vidare) ger { start, noder }, rad är texten överst, och fortsatt körs när den är slut.
  function spelaSaga(bygg, rad, fortsatt) {
    var bytt = false;
    function vidare(t) { return { t: t, gron: true, gor: function () { if (bytt) return; bytt = true; setTimeout(function () { if (M) M.stang(); M = null; fortsatt(); }, 0); } }; }
    var d = bygg(vidare);
    // platsen följer noden, och ljudet följer platsen
    Object.keys(d.noder).forEach(function (id) { var n = d.noder[id], vid0 = n.vid; n.vid = function (S, Mx) { if (n.plats && n.plats !== S.plats) { S.plats = n.plats; S.tPlats = Mx.t; var l = LJUD[n.plats] || [0, 0]; Mx.ljud.styrka('vind', l[0], 0.8); Mx.ljud.styrka('hav', l[1], 0.8); } if (vid0) vid0(S, Mx); }; });
    var def = Mo.Saga({ id: 'chile', titel: C.TITEL, intro: C.INTRO, hjalp: C.HJALP, noder: d.noder, start: d.start,
      vem: function (t) { return { P: Txt('Presidenten'), X: Txt('Lagos, i grönt'), Y: Txt('Machuca, i mitten'), Z: 'Señora Recabarren', G: 'Gómez', B: 'Bloom', R: 'Rojas', V: 'Villalba', K: 'Takeda' }[VEM[t]] || ''; },
      rad: function (S) { return S.rubrik ? S.rubrik[0] + ' · ' + S.rubrik[1] : rad; },
      init: function (S, Mx) {
        S.plats = null; S.tPlats = null; S.min = 'glad'; S.poang = 0; S.rack = null; S.hem = false;
        S.ordn = C.SAMTAL.map(function (Q) { return blanda(Q.val.length, Mx.rnd); });
        Mx.ljud.slinga('vind', 520, 0.5, 'bandpass'); Mx.ljud.slinga('hav', 240, 0.5, 'lowpass');
        var l = LJUD[d.noder[d.start].plats] || [0, 0]; Mx.ljud.styrka('vind', l[0], 1); Mx.ljud.styrka('hav', l[1], 1);
      },
      steg: function (Mx, dt, S) { if (S.plats === 'strand' || S.plats === 'hamn' || S.plats === 'bukt') { if (Math.floor(Mx.t / 6.5) !== Math.floor((Mx.t - dt) / 6.5)) Mx.ljud.brus(1.4, 420, 0.5, 0.035, 0, 'lowpass'); } },
      rita: function (Mx, c, S) { if (!S.plats) S.plats = d.noder[d.start].plats; var g = Mx.sg; S.talar = g && g.st ? VEM[g.st[Math.min(g.i, g.st.length - 1)]] || null : null; R.rita(Mx, c, S); } });
    def.direkt = !(forsta && st.steg === 0 && !fritt);
    forsta = false;
    M = Mo.scen(def, { nod: opt.nod, krig: opt.krig, fritt: fritt, klar: function (res) {
      M = null;
      if (res && res.data && res.data.klar) { slutat = true; if (!fritt) skriv(null); hem(); if (opt.klar) opt.klar({ grad: null, data: res.data }); }
      else lamnat();
    } });
    return M;
  }
  function radFor(del) { if (window.PM) return ''; return minne ? C.MINNE.rubrik + ' · ' + C.BJUD[minne].namn : del.namn + ' · ' + (st.steg + 1) + ' av ' + ANTAL; }
  function saga(del) { return spelaSaga(function (vidare) { return SAGA[del.id](st, vidare, slutRes, function (g) { return bjudval(g, vidare); }, gjorda); }, radFor(del), nasta); }
  // En enda bild med några rader och en knapp: efterordet till en inbjudan, och ramen kring ett minne
  function ettOrd(plats, text, knapp, rad, fortsatt) {
    return spelaSaga(function (vidare) { return { start: 'o', noder: { o: { plats: plats || 'moneda', vid: function (S) { S.min = 'glad'; S.kall = true; S.plask = false; }, text: T(text), val: [vidare(knapp)] } } }; }, minne ? C.MINNE.rubrik + ' · ' + C.BJUD[minne].namn : rad, fortsatt);
  }
  // ── inbjudningarna ──
  // Två knappar i slutet av delen före: ja och nej
  function bjudval(g, vidare) {
    var B = C.BJUD[g], ja = vidare(B.ja), nej = vidare(B.nej), gj = ja.gor, gn = nej.gor;
    ja.gor = function (S, Mx) { st.val[g] = 'ja'; gj(S, Mx); }; nej.gor = function (S, Mx) { st.val[g] = 'nej'; gn(S, Mx); }; nej.gron = false;
    return [ja, nej];
  }
  // Frågan i en egen bild, eller på ett blad när inbjudan inte har någon bild
  function fraga(g) {
    var B = C.BJUD[g];
    function svar(v) { st.val[g] = v; spara(); kor(); }
    if (B.blad) {
      var Bl = Mo.blad(C.TITEL + ' · ' + B.namn, { lamna: function () { Bl.stang(); lamnat(); } });
      Bl.inne.innerHTML = '<div style="max-width:640px;margin:0 auto;padding:6px 4px 30px"><h2 style="font-weight:normal;color:#f0d48a;font-size:21px;margin:4px 0 8px">' + U.esc(B.namn) + '</h2>' +
        B.text.map(function (x) { return '<p style="margin:9px 0;line-height:1.45;font-size:17px' + (C.vem(x) === 'berattare' ? '' : ';color:#f0d48a;font-style:italic') + '">' + U.esc(C.ren(x)) + '</p>'; }).join('') +
        '<div class="mo-kn"><button class="mo-b gron" data-bjud="ja">' + U.esc(B.ja) + '</button><button class="mo-b" data-bjud="nej">' + U.esc(B.nej) + '</button></div></div>';
      if (Mo.lasFlera) Mo.lasFlera(B.text.map(C.ren));
      Bl.inne.addEventListener('click', function (ev) { var b = ev.target.closest('button[data-bjud]'); if (!b) return; Bl.ljud.start(); Bl.ljud.klick(); Bl.stang(); svar(b.getAttribute('data-bjud')); });
      return Bl;
    }
    return spelaSaga(function (vidare) {
      var ja = vidare(B.ja), nej = vidare(B.nej), gj = ja.gor, gn = nej.gor;
      ja.gor = function (S, Mx) { st.val[g] = 'ja'; gj(S, Mx); }; nej.gor = function (S, Mx) { st.val[g] = 'nej'; gn(S, Mx); }; nej.gron = false;
      return { start: 'b', noder: { b: { plats: B.plats, vid: function (S) { S.min = 'glad'; }, text: T(B.text), val: [ja, nej] } } };
    }, B.namn + ' · inbjudan', function () { spara(); kor(); });
  }
  // ── övningarna ──
  function ovning(del) {
    var g = del.bjud;
    function tillbaka(nyckel) { return function (r) { hem(); if (!r) { lamnat(); return; } st.res[nyckel] = r; ovad(g); nasta(); }; }
    if (del.id === 'maskin') FT.MaskinUI.starta(tillbaka('maskin'), { ovning: ovMaskin() });
    else if (del.id === 'tork') FT.TorkUI.oppna(tillbaka('tork'), { ovning: C.OV_TORK });
    else if (del.id === 'slag') FT.UI.ovning('ovning', { klar: tillbaka('slag'), tips: C.OV_SLAG.tips, grad: C.OV_SLAG.grad, efter: C.OV_SLAG.efter });
    else if (del.id === 'sjo') FT.SjoUI.ovning(ovSjo(tillbaka('sjo')));
    else if (del.id === 'order') FT.ChileOrder.oppna(tillbaka('order'), { fran: minne ? 0 : C.BJUD.order.text.length });      // de första raderna har redan sagts i inbjudan
    else if (del.id === 'lakare') FT.ChileLakare.oppna(tillbaka('lakare'));
    else if (del.id === 'kallare') {      // myntvalven, i äventyrets förstapersonsmotor
      if (!window.AV) { st.res.kallare = { flaska: false }; nasta(); return; }
      AV.starta({ fritt: true, bara: 'kallare', titel: 'Källaren under La Moneda', kallare: C.KALLARE, klar: function (r) { hem(); if (!r) { lamnat(); return; } var k = (r.stat && r.stat.kallare) || {}; st.res.kallare = { flaska: !!r.lyckat, fel: k.fel || 0, hjalp: !!k.hjalp, tid: k.tid || 0, krita: k.krita || 0 }; ovad(g); nasta(); } });
    }
    else if (del.id === 'vakten') {       // Bloom mot Mardones, i närstridens motor men utan blod
      if (!window.AV) { st.res.vakten = { spelad: false }; nasta(); return; }
      AV.starta({ fritt: true, strid: true, hjalte: 'bloom', ovning: C.VAKTEN, titel: C.VAKTEN.kort.rubrik, klar: function (r) { hem(); if (!r) { lamnat(); return; } var o = (r.stat && r.stat.ovning) || {}; st.res.vakten = { spelad: !!o.spelad, vann: !!o.vann }; if (o.spelad) ovad(g); nasta(); } });
    }
  }
  // ── ett minne från Chile: en enda inbjudan, spelad senare ──
  function minnetStart() {
    var B = C.BJUD[minne]; st.steg = C.DELAR.map(function (d) { return d.bjud; }).indexOf(minne); st.val[minne] = 'ja';
    if (window.PM) return kor();      // telefonen: rakt in i rummet
    return ettOrd(B.plats, B.minne, 'Minns ›', '', kor);
  }
  function minnetSlut() { if (slutat) return; slutat = true; hem(); if (opt.klar) opt.klar({ minne: minne, gjord: !!FT.CHILE_OVAT[minne] }); }
  // fritt spel: välj var resan börjar
  function meny() {
    var B = Mo.blad(C.TITEL, { stangText: 'Tillbaka', lamna: function () { B.stang(); lamnat(); } });
    B.inne.innerHTML = '<h2>' + U.esc(C.TITEL) + '</h2><p>Fritt spel: välj var resan börjar. Den fortsätter sedan till slutet, och ingenting räknas i kriget.</p>' +
      C.DELAR.map(function (d, i) { return '<button class="mo-b mo-val" data-i="' + i + '">' + (i + 1) + '. ' + U.esc(d.namn) + '<small>' + (d.typ === 'saga' ? 'Berättelse' : 'Övning') + (d.bjud ? ' · inbjudan' : '') + '</small></button>'; }).join('');
    B.inne.addEventListener('click', function (ev) { var b = ev.target.closest('[data-i]'); if (!b) return; B.stang(); st.steg = +b.getAttribute('data-i'); kor(); });
    if (Mo.TEST) Mo._test = { meny: B, valj: function (i) { B.stang(); st.steg = i; kor(); } };
    return B;
  }
  if (Mo.TEST) Mo.spel.chile._st = st;
  if (minne) return minnetStart();
  if (opt.steg != null) { st.steg = Math.max(0, Math.min(ANTAL - 1, +opt.steg || 0)); return kor(); }
  return fritt ? meny() : kor();
};
Mo.spel.chile.sparad = function () { var p = las(); return p ? p.steg : 0; };
Mo.spel.chile.rensa = function () { skriv(null); };
})();
