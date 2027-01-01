/* Fälttåget – koleran i lägret, våren 1867 (ft_kolera.js). Ren logik utan skärm, går att
   köra i Node (test/kolera_test.js). Skärmen finns i ft_kolera_ui.js.

   En deckare där mördaren är vattnet. Lägret har fyra vattenplatser och tolv kompanier.
   En av platserna är förorenad, och det växlar från gång till gång vilken:
     B  tvättstenarna nedströms   – latrinen vid strandbrinken
     C  brunnen vid köket         – sjukhusets slaskgrop
     D  lagunen                   – latrinen vid lagunens kant
   Vadet uppströms (A) är alltid rent. Tre kompanier dricker av det dåliga vattnet. Ett fjärde
   hämtar där men kokar allt till maté och håller sig friskt, och ett av de sjuka kompanierna
   ligger långt bort och går dit ändå. Det är de två undantagen som löser gåtan.

   Varje dag har Capitana Gómez några frågor (K.fraga) och lägret två arbetslag (K.gor).
   K.natt räknar natten. Betyget är hur många som dör. */
(function (rot) {
'use strict';
var FT = rot.FT = rot.FT || {}, K = FT.Kolera = {};
function rng(a) { a = a >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
K.DAGAR = 10; K.STORLEK = 100; K.ARBETE = 2;
// Vattenplatserna. x, y i en karta som är 1000 × 1000.
K.PLATS = {
  A: { id: 'A', namn: Txt('Vadet uppströms'), kort: Txt('vadet uppströms'), x: 300, y: 130, text: Txt('Klart, rinnande vatten ovanför lägret. Det är längst att gå hit för de flesta.') },
  B: { id: 'B', namn: Txt('Tvättstenarna'), kort: Txt('tvättstenarna nedströms'), x: 655, y: 560, text: Txt('Flata stenar där bäcken lämnar lägret. Här tvättas kläder, och här fylls hinkar.') },
  C: { id: 'C', namn: Txt('Brunnen vid köket'), kort: Txt('brunnen vid köket'), x: 262, y: 612, text: Txt('En grävd brunn med vindspel, tre famnar djup. Kockarna tar allt sitt vatten här.') },
  D: { id: 'D', namn: Txt('Lagunen'), kort: Txt('lagunen'), x: 796, y: 272, text: Txt('Stilla vatten med näckrosor. Det är närmast för kompanierna i öster.') }
};
K.PLATSER = ['A', 'B', 'C', 'D'];
// Kompanierna: var de ligger, var de hämtar vatten och vart de går om platsen stängs.
var KOMP = [
  { id: 1, x: 105, y: 150, v: 'A', v2: 'C' }, { id: 2, x: 120, y: 330, v: 'A', v2: 'C' }, { id: 3, x: 480, y: 120, v: 'A', v2: 'D' },
  { id: 4, x: 560, y: 345, v: 'B', v2: 'D' }, { id: 5, x: 800, y: 470, v: 'B', v2: 'D' }, { id: 6, x: 520, y: 690, v: 'B', v2: 'C' },
  { id: 7, x: 420, y: 520, v: 'C', v2: 'B' }, { id: 8, x: 110, y: 720, v: 'C', v2: 'A' }, { id: 9, x: 330, y: 800, v: 'C', v2: 'B' },
  { id: 10, x: 660, y: 130, v: 'D', v2: 'A' }, { id: 11, x: 920, y: 420, v: 'D', v2: 'B' }, { id: 12, x: 700, y: 760, v: 'D', v2: 'B' }
];
// Den som går långt: ett kompani som ligger vid en annan plats men hämtar vid den dåliga
var LANGT = { B: [3, 9, 10], C: [2, 6, 1], D: [4, 3, 5] };
// Var boven ligger i varje fall, och var samma sak ligger annars (ofarligt)
K.ORSAK = { B: 'latrin1', C: 'sjukhus', D: 'latrin2' };
K.LAGE = {
  latrin1: { farlig: { x: 548, y: 452 }, ofarlig: { x: 232, y: 236 }, ny: { x: 462, y: 938 }, namn: 'Latrinen vid bäcken', namnOfarlig: 'Västra latrinen' },
  latrin2: { farlig: { x: 752, y: 196 }, ofarlig: { x: 918, y: 612 }, ny: { x: 950, y: 925 }, namn: 'Latrinen vid lagunen', namnOfarlig: 'Östra latrinen' },
  sjukhus: { farlig: { x: 196, y: 548 }, ofarlig: { x: 232, y: 452 }, ny: { x: 62, y: 520 }, namn: 'Sjukhuset' }
};
// Var saken ligger just nu
K.var = function (G, sak) {
  var L = K.LAGE[sak], flyttad = sak === 'sjukhus' ? G.sjukhusFlyttat : G.latrin[sak === 'latrin1' ? 1 : 2];
  return flyttad ? L.ny : G.orsak === sak ? L.farlig : L.ofarlig;
};
K.sakText = function (G, sak) {
  var flyttad = sak === 'sjukhus' ? G.sjukhusFlyttat : G.latrin[sak === 'latrin1' ? 1 : 2], farlig = G.orsak === sak;
  if (sak === 'sjukhus') return flyttad ? 'Sjukhuset står på torr mark i lä, och slaskgropen är ny.' : farlig ? 'Tälten står tätt intill brunnen, för att vårdarna ska ha nära till vatten. Slaskgropen ligger några steg uppför slänten.' : 'Tälten står för sig själva på en kulle, en bra bit från brunnen och bäcken.';
  if (flyttad) return 'En ny grop i snåren, långt från allt vatten. Den gamla är igenfylld med kalk.';
  if (sak === 'latrin1') return farlig ? 'Gropen ligger på strandbrinken, en bit ovanför tvättstenarna. När det regnar rinner det ner i bäcken.' : 'Gropen ligger i snåren väster om bäcken, långt från vattnet.';
  return farlig ? 'Gropen ligger i vassen vid lagunens kant. Marken är sank, och vattnet står nästan ända upp.' : 'Gropen ligger på torr mark öster om lägret, långt från både bäcken och lagunen.';
};
K.ORDNING = ['1:a', '2:a', '3:e', '4:e', '5:e', '6:e', '7:e', '8:e', '9:e', '10:e', '11:e', '12:e'].map(function (x) { return Txt(x); });
K.kompNamn = function (id) { return Txt('{0} kompaniet', K.ORDNING[id - 1]); };
var SERG = ['Benítez', 'Caballero', 'Duré', 'Insfrán', 'Ortigoza', 'Samaniego', 'Vera', 'Zarza', 'Ayala', 'Giménez', 'Rolón', 'Aquino'];
var PRAT = [Txt('Maten räcker, men den är densamma varje dag: majs och torkat kött.'), Txt('Vi har grävt om dikena runt tälten, så här står inget vatten.'), Txt('Halva kompaniet är pojkar från Villarrica. De har aldrig varit hemifrån förr.'),
  Txt('Sergeanten låter oss inte gå barfota till latrinen längre.'), Txt('Vi sjunger på kvällarna. Det håller modet uppe, säger korpralen.'), Txt('Hästarna dricker före oss om morgnarna. Det har de alltid gjort.'),
  Txt('Vi har inte fått nytt halm sedan i mars.'), Txt('Prästen var här i går och läste över tälten.')];

// ═════════ Ett nytt utbrott ═════════
// tek: { hygien, kokt, karantan }. fall: 'B' | 'C' | 'D' (annars slumpat)
K.nytt = function (seed, tek, fall) {
  var r = rng(seed || 1), G = { seed: seed || 1, tek: { hygien: !!(tek && tek.hygien), kokt: !!(tek && tek.kokt), karantan: !!(tek && tek.karantan) }, dag: 1, slut: false, journal: [], hint: {}, logg: [], rena: 0 };
  G.kalla = fall || ['B', 'C', 'D'][Math.floor(r() * 3)]; G.orsak = K.ORSAK[G.kalla]; G.smitta = 1;
  var bas = KOMP.filter(function (k) { return k.v === G.kalla; }), mate = bas[Math.floor(r() * 3)].id, langt = LANGT[G.kalla][Math.floor(r() * 3)], prat = PRAT.slice(), namn = SERG.slice();
  function dra(a) { return a.splice(Math.floor(r() * a.length), 1)[0]; }
  G.komp = KOMP.map(function (k) {
    var c = { id: k.id, x: k.x, y: k.y, v: k.id === langt ? G.kalla : k.v, v2: k.id === langt ? k.v : k.v2, hem: k.v, mate: k.id === mate, langt: k.id === langt, frisk: K.STORLEK, sjuk: 0, dod: 0, nya: 0, fragad: false, serg: dra(namn), prat: dra(prat) };
    return c;
  });
  G.mate = mate; G.langt = langt;
  G.plats = {}; K.PLATSER.forEach(function (p) { G.plats[p] = { vakt: false, kokas: false, staende: false }; });
  G.latrin = { 1: false, 2: false }; G.sjukhusFlyttat = false; G.tjara = 0; G.flytt = 0; G.flyttat = false;
  // De första dagarna, innan någon förde bok
  // Det började i ett enda kompani. De andra som dricker samma vatten har bara sina första fall,
  // och 2:a kompaniet, där sjukvårdarna sover, har några som inte har med vattnet att göra.
  // Ett kompani till har ett par sjuka av en slump: allt som ser ut som kolera är inte vattnets fel.
  var forst = bas.filter(function (k) { return k.id !== mate; })[Math.floor(r() * 2)].id, ovriga = G.komp.filter(function (c) { return c.v !== G.kalla && c.id !== 2; }), slump = ovriga[Math.floor(r() * ovriga.length)].id;
  G.komp.forEach(function (c) {
    var n = 0, d = 0;
    if (c.id === forst) { n = 9 + Math.floor(r() * 4); d = 3; } else if (c.v === G.kalla && !c.mate) { n = 2 + Math.floor(r() * 2); d = 1; } else if (c.id === 2) n = 4; else if (c.id === slump) n = 2; else if (c.mate) n = r() < 0.5 ? 1 : 0;
    c.sjuk = n; c.dod = d; c.frisk -= n + d; c.nya = n;
  });
  G.forst = forst;
  G.fragor = K.fragorPerDag(G); G.arbete = K.ARBETE;
  not(G, 'gomez', Txt('Det började i {0}. Nu är det över tjugo sjuka och fem döda, i flera kompanier på olika håll i lägret. Jag har bett att få föra bok över vilka som insjuknar.', K.kompNamn(forst)));
  not(G, 'lakare', Txt('Det är miasma, dålig luft från esteron. Tänd tjärtunnor i lovart, så driver röken bort den.'));
  hintar(G);
  return G;
};
function not(G, vem, text) { G.journal.push({ dag: G.dag, vem: vem, text: text }); }
K.fragorPerDag = function (G) { return G.tek.hygien ? 3 : 2; };
// Den dag Gómez själv har räknat ut det och skriver det rakt ut
K.sagtDag = function (G) { return G.tek.kokt ? 5 : 7; };
K.komp = function (G, id) { return G.komp[id - 1]; };
// Var hämtar kompaniet sitt vatten just nu? Vaktas platsen går de till nästa.
K.hamtar = function (G, c) {
  if (G.flyttat) return 'A';
  if (!G.plats[c.v].vakt) return c.v;
  if (!G.plats[c.v2].vakt) return c.v2;
  var b = null, bd = 1e9; K.PLATSER.forEach(function (p) { if (G.plats[p].vakt) return; var d = Math.hypot(K.PLATS[p].x - c.x, K.PLATS[p].y - c.y); if (d < bd) { bd = d; b = p; } });
  return b;      // null: alla platser vaktas, och då smyger de till den närmaste ändå
};
K.kokas = function (G, p) { return !!(p && (G.plats[p].kokas || G.plats[p].staende)); };
// Är källan oskadliggjord för gott (inte bara kokad i dag)?
K.oskadlig = function (G) { return G.flyttat || G.smitta <= 0.01 || G.plats[G.kalla].vakt || G.plats[G.kalla].staende; };
K.summa = function (G) { var s = { frisk: 0, sjuk: 0, dod: 0, nya: 0 }; G.komp.forEach(function (c) { s.frisk += c.frisk; s.sjuk += c.sjuk; s.dod += c.dod; s.nya += c.nya; }); s.alla = s.frisk + s.sjuk + s.dod; return s; };

// ═════════ Capitana Gómez frågar ═════════
K.kanFraga = function (G, id) { var c = K.komp(G, id); return !G.slut && !G.flytt && G.fragor > 0 && !c.fragad; };
K.svar = function (G, c) {
  var p = K.PLATS[c.v], t = Txt('Vi hämtar vårt vatten vid {0}.', p.kort);
  if (c.mate) t += Txt(' Men sergeant {0} säger att kallt vatten är för hästar. Vi dricker maté, kokhet, morgon och kväll. Ingen tereré i hans kompani.', c.serg);
  else if (c.langt) t += Txt(' Det är längre att gå än till {0}, men {1}.', K.PLATS[c.hem].kort, c.v === 'C' ? Txt('brunnsvattnet är kallast i hela lägret') : c.v === 'D' ? Txt('där slipper man köa, och vattnet står stilla och klart') : Txt('där kan man tvätta skjortan på samma gång'));
  else if (c.id === 2 && !G.sjukhusFlyttat) t += Txt(' Sjukvårdarna sover hos oss. Två av dem har själva blivit sjuka.');
  else t += ' ' + (c.prat || Txt('Mer än så har vi inte att säga.'));
  return t;
};
K.fraga = function (G, id) {
  if (!K.kanFraga(G, id)) return null;
  var c = K.komp(G, id); c.fragad = true; G.fragor--; G.logg.push({ dag: G.dag, typ: 'fraga', id: id });
  return K.svar(G, c);
};
// Gómez bok: det hon vet om de utfrågade kompanierna, plats för plats
K.bok = function (G) {
  return K.PLATSER.map(function (p) { return { plats: p, komp: G.komp.filter(function (c) { return c.fragad && c.v === p; }).map(function (c) { return { id: c.id, sjuka: c.sjuk + c.dod, mate: c.mate }; }) }; });
};

// ═════════ Arbetslagen ═════════
K.ATGARD = {
  vakt: { namn: 'Sätt ut vakter', kostar: 1, text: 'Ingen får hämta vatten här. De som brukar göra det får gå till en annan plats.' },
  vaktbort: { namn: 'Dra in vakterna', kostar: 0, text: 'Platsen öppnas igen.' },
  koka: { namn: 'Koka vattnet härifrån i dag', kostar: 1, text: 'Ett arbetslag hugger ved och kokar allt vatten som hämtas här i dag.' },
  latrin: { namn: 'Gräv en ny latrin längre bort', kostar: 1, text: 'Den gamla gropen fylls igen med kalk och jord.' },
  sjukhus: { namn: 'Flytta sjukhuset', kostar: 2, text: 'Tälten, de sjuka och slaskgropen flyttas till torr mark i lä. Det tar båda arbetslagen.' },
  tjara: { namn: 'Tänd tjärtunnor', kostar: 1, text: 'Överläkarens råd: röken ska driva bort den dåliga luften.' },
  flytta: { namn: 'Flytta hela lägret', kostar: 2, text: 'Hela lägret bryts upp och slås upp på ny mark uppströms. Det tar två dagar, och de sjuka far illa av flytten.' }
};
K.kan = function (G, a, mal) {
  var A = K.ATGARD[a]; if (!A || G.slut || G.flytt) return false;
  if (G.arbete < A.kostar) return false;
  if (a === 'vakt') return !!G.plats[mal] && !G.plats[mal].vakt && !G.flyttat;
  if (a === 'vaktbort') return !!G.plats[mal] && G.plats[mal].vakt;
  if (a === 'koka') return !!G.plats[mal] && !G.plats[mal].kokas && !G.plats[mal].staende && !G.plats[mal].vakt && !G.flyttat;
  if (a === 'latrin') return (mal === 1 || mal === 2) && !G.latrin[mal] && !G.flyttat;
  if (a === 'sjukhus') return !G.sjukhusFlyttat && !G.flyttat;
  if (a === 'flytta') return !G.flyttat && G.arbete >= K.ARBETE;
  return true;
};
K.gor = function (G, a, mal) {
  if (!K.kan(G, a, mal)) return null;
  var A = K.ATGARD[a], t = ''; G.arbete -= A.kostar; G.logg.push({ dag: G.dag, typ: a, mal: mal });
  if (a === 'vakt') { G.plats[mal].vakt = true; G.plats[mal].kokas = false; t = Txt('Vakter med bajonett står vid {0}. De som brukar hämta där får gå till en annan plats.', K.PLATS[mal].kort); }
  else if (a === 'vaktbort') { G.plats[mal].vakt = false; t = Txt('Vakterna vid {0} dras in.', K.PLATS[mal].kort); }
  else if (a === 'koka') { if (G.tek.kokt) { G.plats[mal].staende = true; t = 'Kokkittlar och sandfilter ställs upp vid ' + K.PLATS[mal].kort + '. Från och med nu kokas allt vatten som hämtas där.'; } else { G.plats[mal].kokas = true; t = 'Allt vatten från ' + K.PLATS[mal].kort + ' kokas i dag. I morgon behövs ny ved och ett nytt arbetslag.'; } }
  else if (a === 'latrin') { G.latrin[mal] = true; t = (G.orsak === 'latrin' + mal ? K.LAGE['latrin' + mal].namn : K.LAGE['latrin' + mal].namnOfarlig) + ' fylls igen med kalk, och en ny grävs i snåren långt från vattnet.'; }
  else if (a === 'sjukhus') { G.sjukhusFlyttat = true; t = 'Sjukhuset flyttas till torr mark i lä, och den gamla slaskgropen fylls igen.'; }
  else if (a === 'tjara') { G.tjara++; t = 'Tjärtunnorna brinner i lovart. Röken ligger tung över tälten, och överläkaren är nöjd.'; }
  else if (a === 'flytta') { G.flytt = 2; G.arbete = 0; G.fragor = 0; t = 'Order går ut: lägret bryts upp. Det tar två dagar att få allt, och alla, över till ny mark uppströms.'; }
  return t;
};

// ═════════ Natten ═════════
function hintar(G) {
  var t = G.tek, d = G.dag, k = G.komp, sjuka = k.filter(function (c) { return c.v === G.kalla && !c.mate; }), m = K.komp(G, G.mate);
  if (!G.hint.h1 && d >= (t.hygien ? 2 : 4)) {
    // två grannar: ett sjukt kompani och ett friskt som ligger nära
    var par = null, bd = 1e9; sjuka.forEach(function (s) { k.forEach(function (f) { if (f.v === G.kalla || f.sjuk + f.dod > 3) return; var dd = Math.hypot(s.x - f.x, s.y - f.y); if (dd < bd) { bd = dd; par = [s, f]; } }); });
    if (par) { G.hint.h1 = true; not(G, 'gomez', Txt('Om det vore luften skulle grannar insjukna samtidigt. Men {0} ligger inom rophåll från {1}, andas samma luft och har nästan inga sjuka.', K.kompNamn(par[1].id), K.kompNamn(par[0].id))); }
  }
  if (!G.hint.h2 && d >= (t.kokt ? 3 : 5)) { G.hint.h2 = true; not(G, 'gomez', Txt('{0} är friskt, fast de hämtar sitt vatten på samma ställe som de sjukaste. Deras sergeant tillåter bara kokhet maté. Det vattnet har kokat.', K.kompNamn(m.id).replace(/^./, function (x) { return x.toUpperCase(); }))); }
  if (!G.hint.h3 && d >= K.sagtDag(G)) {
    var nya = 0, av = 0; k.forEach(function (c) { nya += c.nya; if (c.v === G.kalla || K.hamtar(G, c) === G.kalla) av += c.nya; });
    G.hint.h3 = true; not(G, 'gomez', Txt('Jag har frågat varenda ny sjuk var han hämtar sitt vatten. {0} svarar samma sak: {1}. Det är inte luften. Det är vattnet.', nya > 0 ? Txt('{0} av {1}', av, nya) : Txt('Nästan alla'), K.PLATS[G.kalla].kort));
  }
}
K.natt = function (G) {
  if (G.slut) return null;
  var r = rng(G.seed * 7919 + G.dag * 104729), t = G.tek, rap = { dag: G.dag, nya: 0, doda: 0, friska: 0, rader: [] }, flyttar = G.flytt > 0;
  function ant(n, p) { var x = n * p * (0.7 + 0.6 * r()), h = Math.floor(x); return Math.min(n, h + (r() < x - h ? 1 : 0)); }
  // boven: en flyttad latrin eller ett flyttat sjukhus slutar förorena. Vattnet behöver en natt på sig att klarna.
  var borta = (G.orsak === 'latrin1' && G.latrin[1]) || (G.orsak === 'latrin2' && G.latrin[2]) || (G.orsak === 'sjukhus' && G.sjukhusFlyttat);
  if (borta) G.smitta = G.smitta > 0.5 ? 0.3 : 0;
  G.komp.forEach(function (c) {
    var p = K.hamtar(G, c), smyger = p == null; if (smyger) p = c.v;
    var e = 0; if (p === G.kalla && G.smitta > 0.01) e = 0.085 * G.smitta * (c.mate ? 0.05 : 1) * (K.kokas(G, p) ? 0.08 : 1);
    var sek = 0.0015 + 0.03 * c.sjuk / K.STORLEK; if (c.id === 2 && !G.sjukhusFlyttat && !G.flyttat) sek += 0.01;
    if (t.hygien) sek *= 0.7; if (t.karantan) sek *= 0.4;
    var d = (t.karantan ? 0.15 : 0.2) * (flyttar ? 1.5 : 1), dod = ant(c.sjuk, d), frisk = ant(c.sjuk - dod, 0.22), nya = ant(c.frisk, e + sek);
    c.sjuk += nya - dod - frisk; c.dod += dod; c.frisk += frisk - nya; c.nya = nya;
    rap.nya += nya; rap.doda += dod; rap.friska += frisk;
  });
  G.kokSist = K.kokas(G, G.kalla);
  K.PLATSER.forEach(function (p) { G.plats[p].kokas = false; });
  if (G.flytt > 0) { G.flytt--; if (G.flytt === 0) { G.flyttat = true; rap.rader.push(Txt('Lägret står på ny mark uppströms. Allt vatten tas nu ovanför de gamla tälten.')); } }
  if (G.tjara && G.dag === G.logg.filter(function (l) { return l.typ === 'tjara'; })[0].dag) not(G, 'gomez', Txt('Tjärtunnorna brann hela natten. Det insjuknade lika många som förut.'));
  G.rena = K.oskadlig(G) ? G.rena + 1 : 0;
  G.dag++; G.fragor = G.flytt ? 0 : K.fragorPerDag(G); G.arbete = G.flytt ? 0 : K.ARBETE;
  var s = K.summa(G);
  // slut: tio dagar, eller två rena nätter och bara ett fåtal nya sjuka
  if (G.dag > K.DAGAR || (G.rena >= 2 && rap.nya <= 3)) { G.slut = true; K.ebba(G); }
  else hintar(G);
  rap.summa = s; G.senast = rap;
  return rap;
};
// När utbrottet är över: de som redan är sjuka dör eller blir friska. Är källan kvar fortsätter det en vecka till.
K.ebba = function (G) {
  var r = rng(G.seed * 31 + 5), kvar = !K.oskadlig(G) && !G.kokSist, t = G.tek;
  G.komp.forEach(function (c) {
    if (kvar && K.hamtar(G, c) === G.kalla && !c.mate) { var mer = Math.round(c.frisk * 0.3 * (0.8 + 0.4 * r())); c.frisk -= mer; c.sjuk += mer; }
    var dod = Math.round(c.sjuk * (t.karantan ? 0.38 : 0.47) * (0.85 + 0.3 * r())); c.dod += dod; c.frisk += c.sjuk - dod; c.sjuk = 0;
  });
};
K.GRANS = { lysande: 45, seger: 70, taktisk: 110 };      // högst så många döda
K.betyg = function (G) {
  var s = K.summa(G), d = s.dod, g = d <= K.GRANS.lysande ? 'lysande' : d <= K.GRANS.seger ? 'seger' : d <= K.GRANS.taktisk ? 'taktisk' : 'nederlag';
  // löst: spelaren har gett sig på rätt vatten (vakter, kokning eller boven själv), eller så har Gómez hunnit räkna ut det.
  // sjalv: spelaren gjorde det innan hon skrev det rakt ut.
  var mot = G.logg.filter(function (l) { return ((l.typ === 'vakt' || l.typ === 'koka') && l.mal === G.kalla) || (l.typ === 'latrin' && G.orsak === 'latrin' + l.mal) || (l.typ === 'sjukhus' && G.orsak === 'sjukhus'); });
  var hintDag = K.sagtDag(G);
  return { grad: g, doda: d, lever: s.alla - d, alla: s.alla, lost: mot.length > 0 || !!G.hint.h3, sjalv: mot.some(function (l) { return l.dag < hintDag; }), dag: mot.length ? mot[0].dag : null };
};
if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
