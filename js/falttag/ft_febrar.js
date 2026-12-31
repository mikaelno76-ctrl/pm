/* Fälttåget – febrarna i lägret, våren 1867 (ft_febrar.js). Den svåra sjukdomsbanan: ren logik utan
   skärm, går att köra i Node (test/febrar_test.js). Skärmen finns i ft_febrar_ui.js.

   Skaparens idé: en svårare bana än koleran, där flera sjukdomar sprids på en gång och det gäller att
   skilja både symtomen och smittbärarna åt. Tre sjukdomar går i lägrets tolv kompanier, och var och en
   har sin egen väg:
     kolera      – följer vattnet. En av två vattenplatser är förorenad.
     frossa      – följer marken. De som har tälten i sänkan vid lagunen får den.
     fläckfeber  – följer filtarna. De som fick filtar ur bytet får den, och den går vidare till grannarna.
   Ett kompani kan ha två på en gång. Den som bara ser "feber" flyttar fel tält och kokar fel filtar.
   Varje dag har Capitana Gómez några frågor (F.undersok) och lägret två arbetslag (F.gor). F.natt
   räknar natten. Betyget är hur många som dör. Den som klarar banan har lärt lägret att bära sjuka,
   och det blir evakueringen i slagen (ft_regler.js). */
(function (rot) {
'use strict';
var FT = rot.FT = rot.FT || {}, F = FT.Febrar = {};
function rng(a) { a = a >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
F.DAGAR = 9; F.STORLEK = 100; F.ARBETE = 2; F.FRAGOR = 3; F.KINA = 3; F.KOL = 4;      // kompanierna ligger i tre rader om fyra
F.VATTEN = { vadet: { namn: 'Vadet uppströms', kort: 'vadet uppströms' }, brunnen: { namn: 'Brunnen vid köket', kort: 'brunnen vid köket' }, lagunen: { namn: 'Lagunen', kort: 'lagunen' } };
F.KALLOR = ['vadet', 'brunnen', 'lagunen'];
// smitta: andel av de friska som insjuknar per natt hos den som är utsatt. dod och bra: andel av de sjuka per natt.
F.SJUK = {
  kolera: { namn: 'Kolera', smitta: 0.1, dod: 0.3, bra: 0.35, symtom: 'Vattentunna tömningar utan uppehåll, kramper i vaderna och insjunkna ögon. Ingen feber.',
    bok: 'Tömningar som risvatten, kramper, ingen feber. Den dödar på ett dygn. Boken säger dålig luft, men doktor Snow i London har visat att den följer vattnet.' },
  frossa: { namn: 'Frossa', smitta: 0.075, dod: 0.06, bra: 0.08, symtom: 'Frossa så att tänderna skallrar, sedan hetta och svett. Det går över, och kommer igen på tredje dagen.',
    bok: 'Frossa och hetta som kommer och går i tredagarstakt. Boken säger sumpluft om natten, och råder till torr mark och kinabark.' },
  flack: { namn: 'Fläckfeber', smitta: 0.065, dod: 0.16, bra: 0.1, symtom: 'Jämn, hög feber i dagar. Röda prickar över bröst och rygg, och de yrar om nätterna.',
    bok: 'Jämn feber utan uppehåll, röda prickar på bålen, yrsel. Boken kallar den lägerfeber och säger att den följer trängsel och orena kläder. Varför vet ingen.' }
};
F.SLAG = ['kolera', 'frossa', 'flack'];
F.ORDNING = ['1:a', '2:a', '3:e', '4:e', '5:e', '6:e', '7:e', '8:e', '9:e', '10:e', '11:e', '12:e'];
F.kompNamn = function (id) { return F.ORDNING[id - 1] + ' kompaniet'; };
// Var kompanierna hämtar vatten, och vilka som kan ligga i sänkan
var VATTEN = ['vadet', 'vadet', 'brunnen', 'brunnen', 'vadet', 'brunnen', 'brunnen', 'lagunen', 'vadet', 'lagunen', 'lagunen', 'lagunen'], SANKA = [4, 8, 9, 10, 11, 12];      // högra kolumnen och nedersta raden: de ligger närmast esteron
F.SANKA = SANKA;
function dra(lista, n, r) { var l = lista.slice(), ut = []; while (ut.length < n && l.length) ut.push(l.splice(Math.floor(r() * l.length), 1)[0]); return ut; }
F.grannar = function (id) { var i = id - 1, k = i % F.KOL, ut = []; if (k > 0) ut.push(id - 1); if (k < F.KOL - 1) ut.push(id + 1); if (i >= F.KOL) ut.push(id - F.KOL); if (i < 12 - F.KOL) ut.push(id + F.KOL); return ut; };
// seed: fröet. tek: { hygien (en fråga till per dag), kokt (alla kokar redan sitt vatten: koleran går långsammare) }
F.nytt = function (seed, tek) {
  var r = rng(seed == null ? 1867 : seed), G = { dag: 1, tek: tek || {}, r: r, kalla: r() < 0.5 ? 'brunnen' : 'lagunen', stangd: {}, fragor: 0, arbete: F.ARBETE, kina: F.KINA, slut: false, logg: [], natten: null, fel: 0 };
  var sanka = dra(SANKA, 4, r), filt = dra(sanka, 1, r).concat(dra([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(function (id) { return sanka.indexOf(id) < 0; }), 3, r));      // ett av filtkompanierna ligger också i sänkan: två febrar på en gång
  G.komp = VATTEN.map(function (v, i) { var id = i + 1; return { id: id, vatten: v, mark: sanka.indexOf(id) >= 0 ? 'sanka' : 'hojd', mark0: sanka.indexOf(id) >= 0 ? 'sanka' : 'hojd', nya: 0, filt: filt.indexOf(id) >= 0, lan: false, frisk: F.STORLEK, sjuk: { kolera: 0, frossa: 0, flack: 0 }, dod: 0, kina: false, kokad: false, flyttad: false, kand: null }; });
  G.fragor = F.fragorPerDag(G);
  // det har redan börjat när Gómez kallas dit
  for (var n = 0; n < 2; n++) F._natt(G, true);
  return G;
};
F.fragorPerDag = function (G) { return F.FRAGOR + (G.tek.hygien ? 1 : 0); };
F.komp = function (G, id) { return G.komp[id - 1]; };
F.hamtar = function (G, c) { return G.stangd[c.vatten] ? 'vadet' : c.vatten; };
F.utsatt = function (G, c, d) {
  if (d === 'kolera') return F.hamtar(G, c) === G.kalla;
  if (d === 'frossa') return c.mark === 'sanka';
  return (c.filt || c.lan) && !c.kokad;
};
F.sjuka = function (c) { return c.sjuk.kolera + c.sjuk.frossa + c.sjuk.flack; };
F.summa = function (G) { var s = { frisk: 0, sjuk: 0, dod: 0 }; G.komp.forEach(function (c) { s.frisk += c.frisk; s.sjuk += F.sjuka(c); s.dod += c.dod; }); return s; };
// ── frågorna ──
F.kanUndersoka = function (G, id) { var c = F.komp(G, id); return !G.slut && G.fragor > 0 && !!c && c.kand !== G.dag; };
// Vad Gómez ser i kompaniet just nu: vanorna och de sjukdomar som har sjuka där
F.undersok = function (G, id) {
  if (!F.kanUndersoka(G, id)) return null; var c = F.komp(G, id); G.fragor--; c.kand = G.dag;
  c.sett = { dag: G.dag, vatten: c.vatten, mark: c.mark, filt: c.filt, lan: c.lan && !c.kokad, kokad: c.kokad, symtom: F.SLAG.filter(function (d) { return c.sjuk[d] >= 1; }) };
  return c.sett;
};
F.rapport = function (G, id) {
  var c = F.komp(G, id), s = c.sett; if (!s) return null;
  var rader = s.symtom.length ? s.symtom.map(function (d) { return F.SJUK[d].symtom; }) : ['Ingen är sjuk här ännu.'];
  // vattnet, marken och det kokta är sådant som spelaren själv har ändrat och ser: det visas som det är nu
  var vanor = (G.stangd[c.vatten] ? 'De hämtade vatten vid ' + F.VATTEN[c.vatten].kort + ', och går nu till vadet. ' : 'De hämtar vatten vid ' + F.VATTEN[c.vatten].kort + '. ') + (c.mark === 'sanka' ? 'Tälten står i sänkan vid esteron, där dimman ligger om natten.' : c.flyttad && c.mark0 === 'sanka' ? 'Tälten står på höjden nu.' : 'Tälten står på höjden.') + ' ' + (c.kokad ? 'Kläder och filtar är kokta.' : s.filt ? 'De har fått filtar ur bytet från Curupayty.' : (s.lan || c.lan) ? 'De har lånat filtar av grannkompaniet.' : 'De sover under sina egna ponchos.');
  return { symtom: rader, vanor: vanor, dag: s.dag };
};
// ── arbetslagen ──
F.ATGARD = {
  vakt: { namn: 'Sätt vakt vid vattnet', mal: 'kalla', text: 'Ingen får hämta där. De som brukar göra det går till vadet uppströms.' },
  flytta: { namn: 'Flytta tälten till höjden', mal: 'komp', text: 'Bort från sänkan och dimman.' },
  koka: { namn: 'Koka kläder och filtar', mal: 'komp', text: 'Allt tyg i kokande vatten, och torkat i solen.' },
  kina: { namn: 'Ge kinabark', mal: 'komp', text: 'Hjälper mot frossan, och bara mot den. Det finns inte mycket.' }
};
F.kan = function (G, a, mal) {
  if (G.slut || !F.ATGARD[a]) return false; if (a === 'kina') return G.kina > 0 && !!F.komp(G, mal) && !F.komp(G, mal).kina;
  if (G.arbete <= 0) return false;
  if (a === 'vakt') return mal !== 'vadet' && !!F.VATTEN[mal] && !G.stangd[mal];
  var c = F.komp(G, mal); if (!c) return false; return a === 'flytta' ? !c.flyttad : !c.kokad;
};
// Ger tillbaka vad som hände: { ok, nytta (åtgärden träffade något), text }
F.gor = function (G, a, mal) {
  if (!F.kan(G, a, mal)) return { ok: false }; var c = a === 'vakt' ? null : F.komp(G, mal), nytta, text;
  if (a === 'kina') { G.kina--; c.kina = true; nytta = c.sjuk.frossa >= 1; text = nytta ? 'Kinabarken delas ut i ' + F.kompNamn(mal) + '. I morgon skakar färre.' : 'Kinabarken delas ut i ' + F.kompNamn(mal) + '. Ingen där har frossa, så den gör ingen nytta.'; }
  else { G.arbete--;
    if (a === 'vakt') { G.stangd[mal] = true; nytta = mal === G.kalla; text = 'En vakt står vid ' + F.VATTEN[mal].kort + '. De som hämtade där går till vadet.'; }
    else if (a === 'flytta') { nytta = c.mark === 'sanka'; c.mark = 'hojd'; c.flyttad = true; text = nytta ? F.kompNamn(mal) + ' bär upp tälten ur sänkan.' : F.kompNamn(mal) + ' flyttar tälten femtio steg. De stod redan på torr mark.'; }
    else { nytta = (c.filt || c.lan) && !c.kokad; c.kokad = true; text = nytta ? F.kompNamn(mal) + ' kokar allt tyg. Vattnet blir grått.' : F.kompNamn(mal) + ' kokar sina ponchos. Det fanns inget i dem.'; } }
  if (!nytta) G.fel++; G.logg.push({ dag: G.dag, a: a, mal: mal, nytta: !!nytta }); return { ok: true, nytta: !!nytta, text: text };
};
// ── natten ──
F._natt = function (G, tyst) {
  var r = G.r, ny = { sjuk: 0, dod: 0, spridd: [] };
  G.komp.forEach(function (c) {
    c.nya = 0;
    F.SLAG.forEach(function (d) {
      var S = F.SJUK[d], s = c.sjuk[d], dod = s * S.dod, bra = s * S.bra;
      if (d === 'frossa' && c.kina) { dod = s * 0.005; bra = s * 0.6; }
      if (d === 'kolera' && G.tek.kokt) dod *= 0.8;
      var in_ = F.utsatt(G, c, d) ? c.frisk * S.smitta * (0.8 + 0.4 * r()) * (d === 'kolera' && G.tek.kokt ? 0.7 : 1) : 0;
      c.sjuk[d] = Math.max(0, s - dod - bra + in_); c.dod += dod; c.frisk = Math.max(0, c.frisk + bra - in_); c.nya += in_; ny.sjuk += in_; ny.dod += dod;
    });
  });
  // fläckfebern går vidare med lånade filtar till ett grannkompani
  if (!tyst) G.komp.forEach(function (c) { if (!(c.filt || c.lan) || c.kokad || c.sjuk.flack < 4) return; var g = F.grannar(c.id).map(function (id) { return F.komp(G, id); }).filter(function (x) { return !x.filt && !x.lan && !x.kokad; }); if (g.length && r() < 0.45) { var x = g[Math.floor(r() * g.length)]; x.lan = true; ny.spridd.push(x.id); } });
  return ny;
};
F.natt = function (G) {
  if (G.slut) return null; var ny = F._natt(G, false), s = F.summa(G);
  G.natten = { dag: G.dag, sjuk: Math.round(ny.sjuk), dod: Math.round(ny.dod), spridd: ny.spridd };
  G.dag++; G.arbete = F.ARBETE; G.fragor = F.fragorPerDag(G);
  if (G.dag > F.DAGAR || (ny.sjuk < 0.5 && s.sjuk < 6)) G.slut = true;
  return G.natten;
};
// Är var och en av de tre vägarna stängd?
F.stoppad = function (G) {
  return { kolera: !!G.stangd[G.kalla], frossa: !G.komp.some(function (c) { return c.mark === 'sanka'; }), flack: !G.komp.some(function (c) { return (c.filt || c.lan) && !c.kokad; }) };
};
F.GRANS = { lysande: 94, seger: 130, taktisk: 200 };      // högst så många döda
F.betyg = function (G) {
  var d = Math.round(F.summa(G).dod), st = F.stoppad(G), g = d <= F.GRANS.lysande ? 'lysande' : d <= F.GRANS.seger ? 'seger' : d <= F.GRANS.taktisk ? 'taktisk' : 'nederlag';
  return { grad: g, dod: d, stoppad: st, lost: st.kolera, evak: g !== 'nederlag', fel: G.fel };
};
if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
