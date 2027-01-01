/* Fälttåget – KRIGET (ft_krig.js): trädet som knyter ihop hela spelet.
   Förlagan är tavlan "Krigets träd". Här står vad som följer på vad:

   - Fem akter med historiska slag och moment i tur och ordning. Ingen öppen karta.
   - Betyget avgör grenen: en lysande seger (ibland seger) öppnar en "vad om"-gren,
     annars följer kriget historien. Går det bättre eller sämre än i historien flyttas
     LÄGET ett steg, och läget ger fler eller färre prestige i nästa slag.
   - Vägval: några få ställen där spelaren väljer mellan två vägar.
   - Uppdrag knackar på mellan slagen. Spelaren väljer om elitstyrkan ger sig ut.
   - Dörrar: ställen där kriget kan ta slut. De sena dörrarna kräver sparade poäng:
     TEKNIK (Svärdet), DIPLOMATI (Bordet) och FOLKETS STÖD (Folket).
     Poängen kommer från Pulsens besökare, uppdragen, vissa segrar och (i hela spelet)
     från forskning och fördrag.

   Märkning av det som inte är färdigt:
     status 'klar'   går att spela nu
     status 'skiss'  inte byggt: avgörs tills vidare genom att spelaren väljer utfall
     status 'utkast' texten finns, men bild, ljud eller form saknas
     oklart: '...'   en fråga som behöver bestämmas (visas i spelet och i docs/KRIGETS_TRAD.md)
     svar: '...'     det som har bestämts, i stället för oklart (samlas i docs/KRIGETS_TRAD.md)

   Ren logik utan DOM, så den kan provköras i Node (test/krig_test.js).
   Tillståndet S sparas av ft_krig_ui.js under nyckeln falttag_krig_v1. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {};
var K = FT.Krig = {};
var RANG = { nederlag: 0, taktisk: 1, seger: 2, lysande: 3 };
K.RANG = RANG;
K.GRAD = { lysande: 'Lysande seger', seger: 'Seger', taktisk: 'Taktisk seger', nederlag: 'Nederlag' };
function minst(g, krav) { return g != null && RANG[g] >= RANG[krav]; }
function sg(g) { return minst(g, 'seger'); }
function klam(v, a, b) { return Math.max(a, Math.min(b, v)); }

K.AKTER = [
  { nr: 'I', namn: 'Offensiven', ar: '1864–1865' },
  { nr: 'II', namn: 'Invasionen', ar: '1866' },
  { nr: 'III', namn: 'Humaitá', ar: '1867–1868' },
  { nr: 'IV', namn: 'Dezembrada', ar: 'december 1868' },
  { nr: 'V', namn: 'Cordilleran', ar: '1869–1870' }
];
// Så mycket sparat som dörrarna kräver. Siffrorna är en första gissning (se K.FRAGOR).
K.TROSKEL = { svard1867: 3, svard1868: 5, bord1866: 3, bord1867: 6, folket: 5, resning: 3 };
var T = K.TROSKEL;
var LAGE = { '3': 'stort övertag', '2': 'övertag', '1': 'litet övertag', '0': 'jämnt', '-1': 'pressat', '-2': 'hårt pressat', '-3': 'desperat' };
K.lageText = function (l) { return LAGE[String(klam(l || 0, -3, 3))]; };
K.PRESTIGE_PER_LAGE = 8;
// Vad varje vän i Anderna ger när fördraget är undertecknat. Ingen av dem ger samma sak.
K.ALLIERAD = {
  bolivia: { namn: 'Bolivia', ger: 'Trupper: en boliviansk kår kommer ner genom Chaco efter koleran.' },
  peru: { namn: 'Peru', ger: 'Flottan: peruanska kapare stör alliansens sjöfart. Teknik +1.' },
  chile: { namn: 'Chile', ger: 'Hamnarna: vapen och medicin över Anderna från Valparaíso. 6 extra prestige i varje slag.' },
  ecuador: { namn: 'Ecuador', ger: 'Medlingen: brev till varje huvudstad längs Stilla havet. Diplomati +1.' }
};
K.CHILE_PRESTIGE = 6;

function flyttaLage(S, d, not, varfor) {
  var fore = S.lage; S.lage = klam(S.lage + d, -3, 3);
  if (S.lage !== fore) not.push(varfor + ' Läget: ' + K.lageText(S.lage) + '.');
}
function poang(S, slag, v, not, varfor) {
  S.bonus[slag] += v;
  var namn = { teknik: 'Teknik', dipl: 'Diplomati', folk: 'Folkets stöd' }[slag];
  not.push(namn + ' +' + v + (varfor ? ': ' + varfor : '') + '.');
}
// Den kolonn spelaren inte leder vid Uruguayfloden 1865. Har spelaren skrivit en order (momentet
// officer, ft_officer.js) gäller det ordern ledde till. Annars står kolonnen kvar som i historien.
function andraKolonnen(S, annan, not) {
  var namn = annan === 'yatay' ? 'Duartes kolonn vid Yatay' : 'Estigarribias kolonn vid Uruguaiana', o = S.order && S.order.annan === annan ? S.order : null;
  if (o && o.grad in RANG) {
    S.res[annan] = o.grad;
    (o.rapport || []).forEach(function (t) { not.push(t); });
    if (o.grad !== 'nederlag') flyttaLage(S, 1, not, namn + ' klarade sig bättre än i historien.');
    return;
  }
  if (S.flag.urquiza || S.flag.blancos) {
    S.res[annan] = 'seger';
    not.push(namn + ' slåss utan dig och vinner: ' + (S.flag.urquiza ? 'Urquizas ryttare har ridit hem' : 'Blancos håller Paysandú och binder Flores armé') + '.');
  } else {
    S.res[annan] = 'nederlag';
    not.push(namn + ' slåss utan dig och går under, som i historien.');
  }
}
function efterKoleran(S, x, not) { if (x.bolivia) { not.push('Alliansen med Bolivia bär frukt: en boliviansk kår kommer ner genom Chaco.'); return 'h_bolivia'; } return 'taltet'; }
function motiv(S, egen, fiende) { K.laga(S); S.mot.egen += egen; S.mot.fiende += fiende; }

var PROLOG_SLUT = K.PROLOG_SLUT = Txt('November 1864. Den brasilianska ångaren Marquês de Olinda går uppför Paraguayfloden med Mato Grossos nye guvernör ombord. López skickar kanonbåten Tacuarí efter den. När ångaren förs tillbaka till Asunción finns det ingen väg tillbaka.');

// ═════════ Noderna ═════════
var N = [
  // ── Akt I: Offensiven ──
  { id: 'prolog', akt: 0, typ: 'scen', krita: true, namn: 'Prolog: klassrummet', datum: 'november 1864', ym: [1864, 11],
    kort: 'En saga om en klass vid de stora floderna, och om en ångare som förs tillbaka till Asunción.',
    text: function () { var t = FT.TAL && FT.TAL.scen ? FT.TAL.scen('Introt').map(function (r) { return r.text; }) : []; t.push(PROLOG_SLUT); return t; },
    tal: function () { var t = FT.TAL && FT.TAL.scen ? FT.TAL.scen('Introt').map(function (r) { return r.id; }) : []; t.push('krig_prolog_1'); return t; },
    egenText: [PROLOG_SLUT],
    svar: 'Krita på svarta tavlan, animerat. Spelaren ska förstå vad Paraguay var före kriget och vad som gick förlorat: skuldfriheten, järnvägen, industrin och en stor del av landet. Järnvägsstationen i Asunción ska vara med, där vagnarna står kvar men spåren är borta. Det ska märkas att landet gjorde något rätt, utan att López glorifieras. Byggt.',
    till: function () { return 'chile'; } },
  // Första uppdraget, och spelets övning: resan till Chile sju månader före kriget (ft_chile.js). maste = går inte att gå förbi första gången.
  { id: 'chile', akt: 0, typ: 'scen', spel: 'chile', maste: true, namn: 'Resan till Chile', datum: 'april 1864, sju månader tidigare', ym: [1864, 11],
    kort: 'Sju månader innan ångaren fördes in till Asunción var det ännu fred, och du red över Anderna med fyra soldater för att tala med Chiles president. Det mesta du behöver kunna i kriget fick du pröva där först.',
    text: ['Sju månader innan ångaren fördes in till Asunción var det ännu fred, och du red över Anderna med fyra soldater för att tala med Chiles president.', 'Det blev tre dagar i Santiago och Valparaíso: ett samtal, en ångslup som inte ville gå, en torkställning på en strand, en övning med lösa skott och en med bomullssäckar. Och på en krog i hamnen satt en man med två svärd.'],
    svar: 'Spelets första uppdrag är en resa till Chile i april 1864, och den går inte att hoppa över första gången. Där prövas varje sorts moment i lugn och ro: samtalet med president Pérez, som efter varje svar säger varför det var bra eller dåligt, en ångslup (maskinrummet), en torkställning (lägret), en fältövning med lösa skott (slagen) och bomullssäckar mot Esmeralda (sjöslaget). På en krog i Valparaíso sluter sig Takeda till styrkan. Ingenting går att misslyckas med. Ett gott samtal ger en poäng i Diplomati. Presidenten, järnvägen, Chinchaöarna, Esmeralda, Williams och kadetten Prat är historia; gudsonen Tomás och övningarna är påhittade. Byggt.',
    efter: function (S, g, x, not) {
      K.laga(S); var d = S.mom.chile; if (!d || !d.klar) return;
      S.flag.chile = true; not.push('Takeda rider med er hem över Anderna.');
      if (d.samtal >= 6) poang(S, 'dipl', 1, not, 'presidenten i Santiago minns ett gott samtal');
    },
    till: function () { return 'val_ns'; } },
  { id: 'val_ns', akt: 0, typ: 'val', namn: 'Norr eller söder?', datum: 'december 1864', ym: [1864, 12],
    kort: 'Armén står redo. Mato Grosso i norr, eller Paraguays vänner i Uruguay i söder?',
    text: ['Armén står redo. Norrut ligger Mato Grosso, nästan oförsvarat och fullt av vapen och krut. Söderut, 620 kilometer bort genom Corrientes träsk, håller Paraguays vänner i Uruguay på att förlora Paysandú.', 'Du hinner bara med det ena.'],
    val: [
      { id: 'norr', text: 'Norrut, mot Mato Grosso', hjalp: 'Som i historien: Fort Coimbra och krutförråden.', till: 'coimbra', puls: ['svard', 0.6] },
      { id: 'soder', text: 'Söderut, mot Paysandú', hjalp: 'Vad om: en ilmarsch för att rädda Blancos innan staden faller.', till: 'h_paysandu', puls: ['bordet', 0.5] }] },
  { id: 'coimbra', akt: 0, typ: 'slag', hist: 'seger', namn: 'Fort Coimbra', datum: '27–28 december 1864', ym: [1864, 12],
    efter: function (S, g, x, not) { if (g === 'lysande') not.push('Lysande seger: vägen uppför floden mot Cuiabá ligger öppen.'); },
    till: function (S, g) { return g === 'lysande' ? 'h_cuiaba' : 'corrientes'; } },
  { id: 'h_cuiaba', akt: 0, typ: 'slag', hyp: true, namn: 'Marschen mot Cuiabá', datum: 'januari 1865', ym: [1865, 1],
    efter: function (S, g, x, not) { if (sg(g)) poang(S, 'teknik', 1, not, 'krutförråden i Cuiabá'); },
    till: function () { return 'corrientes'; } },
  { id: 'h_paysandu', akt: 0, typ: 'moment', hyp: true, spel: 'marsch', namn: 'Ilmarschen mot Paysandú', datum: 'december 1864', ym: [1864, 12],
    efter: function (S, g, x, not) { if (sg(g)) { S.flag.blancos = true; poang(S, 'dipl', 1, not, 'Blancos håller Paysandú'); } },
    till: function () { return 'corrientes'; } },
  { id: 'corrientes', akt: 0, typ: 'slag', hist: 'seger', namn: 'Corrientes', datum: '13–14 april 1865', ym: [1865, 4],
    till: function () { return 'riachuelo'; } },
  { id: 'riachuelo', akt: 0, typ: 'moment', hist: 'nederlag', spel: 'riachuelo', namn: 'Riachuelo', datum: '11 juni 1865', ym: [1865, 6],
    kort: 'Krigets avgörande flodslag i tre delar: maskinrummet på Yberá, resan nerför Paraná i mörkret och sjöslaget där du styr Tacuarí.',
    efter: function (S, g, x, not) { if (sg(g)) { poang(S, 'teknik', 1, not, 'erövrade brasilianska skepp'); not.push('Seger vid Riachuelo: Paraná ligger öppen, och flottan går mot Goya.'); } },
    till: function (S, g) { return sg(g) ? 'h_goya' : 'val_kolonn'; } },
  { id: 'h_goya', akt: 0, typ: 'slag', hyp: true, namn: 'Flodslaget vid Goya', datum: 'juli 1865', ym: [1865, 7],
    till: function () { return 'val_kolonn'; } },
  { id: 'val_kolonn', akt: 0, typ: 'val', namn: 'Vilken kolonn?', datum: 'augusti 1865', ym: [1865, 8], fore: ['cuevas'],
    kort: 'Två kolonner går söderut längs Uruguayfloden, en på var strand. Du kan bara leda den ena.',
    text: ['Två kolonner går söderut längs Uruguayfloden, en på var strand: Estigarribia med huvudstyrkan mot Uruguaiana på den östra, major Duarte med omkring 3 000 man mot Yatay på den västra.', 'Du kan bara vara på ett ställe. Den andra kolonnen får klara sig själv.'],
    svar: 'Spelaren leder alltid den ena kolonnen själv. Den andra leds av en AI-officer som får sin order i fritext, som kaptenerna vid Riachuelo. Med ordern följer en gammal karta över området, truppens styrkor och svagheter och en kort lathund om tidens vapen (räckvidd, och vad de klarar och inte klarar). Den som inte vill skriva väljer en färdig order. Förslag från Claude: officerarna tolkar ordern efter sitt temperament.',
    val: [
      { id: 'uruguaiana', text: 'Led Estigarribia mot Uruguaiana', hjalp: 'Den östra stranden, in i Rio Grande do Sul.', till: 'order_yatay' },
      { id: 'yatay', text: 'Led Duarte vid Yatay', hjalp: 'Den västra stranden, mot Flores mångdubbelt starkare armé.', till: 'order_uruguaiana' }] },
  { id: 'order_yatay', akt: 0, typ: 'scen', spel: 'officer', mottagare: 'duarte', namn: 'Order till major Duarte', datum: 'augusti 1865', ym: [1865, 8],
    kort: 'Du rider med Estigarribia på den östra stranden. Major Duarte leder kolonnen på den västra, och han gör det du skriver. Det du inte skriver avgör han själv.',
    text: ['Du rider med Estigarribia på den östra stranden. På den västra står major Pedro Duarte med omkring 3 000 man och inga kanoner, och söderifrån kommer Flores med tre gånger så många.', 'Duarte gör det du skriver. Det du inte skriver avgör han själv, och han går hellre fram än tillbaka.'],
    efter: function (S) { K.laga(S); S.order = S.mom.order_yatay || null; },
    till: function () { return 'uruguaiana'; } },
  { id: 'order_uruguaiana', akt: 0, typ: 'scen', spel: 'officer', mottagare: 'estigarribia', namn: 'Order till överstelöjtnant Estigarribia', datum: 'augusti 1865', ym: [1865, 8],
    kort: 'Du rider med Duarte på den västra stranden. Estigarribia leder huvudstyrkan på den östra, och han gör det du skriver. Det du inte skriver avgör han själv.',
    text: ['Du rider med Duarte på den västra stranden. På den östra går överstelöjtnant Antonio Estigarribia med huvudstyrkan mot staden Uruguaiana, och brasilianerna samlar sig runt honom.', 'Estigarribia gör det du skriver. Det du inte skriver avgör han själv, och han tvekar gärna tills det är för sent.'],
    efter: function (S) { K.laga(S); S.order = S.mom.order_uruguaiana || null; },
    till: function () { return 'yatay'; } },
  { id: 'uruguaiana', akt: 0, typ: 'slag', hist: 'nederlag', namn: 'Uruguaiana', datum: 'augusti–18 september 1865', ym: [1865, 9],
    efter: function (S, g, x, not) { andraKolonnen(S, 'yatay', not); if (sg(g)) not.push('Estigarribia bryter belägringen: vägen mot Porto Alegre ligger öppen.'); },
    till: function (S, g) { return sg(g) ? 'h_alegrete' : 'patria'; } },
  { id: 'yatay', akt: 0, typ: 'slag', hist: 'nederlag', namn: 'Yatay', datum: '17 augusti 1865', ym: [1865, 8],
    efter: function (S, g, x, not) { andraKolonnen(S, 'uruguaiana', not); if (sg(g)) not.push('Duarte slår Flores: vägen mot Concordia ligger öppen.'); },
    till: function (S, g) { return sg(g) ? 'h_concordia' : 'patria'; } },
  { id: 'h_alegrete', akt: 0, typ: 'slag', hyp: true, namn: 'Vägen mot Porto Alegre', datum: 'oktober 1865', ym: [1865, 10],
    till: function (S, g, x, not) { if (sg(g) && sg(S.res.yatay)) { not.push('Båda kolonnerna har segrat. De möts vid Uruguayfloden och går mot Montevideo.'); return 'h_montevideo'; } return 'patria'; } },
  { id: 'h_concordia', akt: 0, typ: 'slag', hyp: true, namn: 'Concordia', datum: 'september 1865', ym: [1865, 9],
    till: function (S, g, x, not) { if (sg(g) && sg(S.res.uruguaiana)) { not.push('Båda kolonnerna har segrat. De möts vid Uruguayfloden och går mot Montevideo.'); return 'h_montevideo'; } return 'patria'; } },
  { id: 'h_montevideo', akt: 0, typ: 'slag', hyp: true, namn: 'Montevideo', datum: 'november 1865', ym: [1865, 11],
    till: function (S, g) { return sg(g) ? 'd_svard_1865' : 'patria'; } },
  { id: 'd_svard_1865', akt: 0, typ: 'dorr', slut: 'svard', ar: 1865, namn: 'Dörr: Svärdet 1865', kort: 'Montevideo faller. De allierade ger upp innan kriget hunnit bli långt.' },

  // ── Akt II: Invasionen ──
  { id: 'patria', akt: 1, typ: 'slag', hist: 'nederlag', namn: 'Paso de la Patria', datum: '16–23 april 1866', ym: [1866, 4], fore: ['corrales'],
    till: function () { return 'bellaco'; } },
  { id: 'bellaco', akt: 1, typ: 'slag', hist: 'taktisk', spel: 'slag', namn: 'Estero Bellaco', datum: '2 maj 1866', ym: [1866, 5],
    till: function () { return 'tuyuti'; } },
  { id: 'tuyuti', akt: 1, typ: 'slag', hist: 'nederlag', spel: 'slag', namn: 'Första Tuyutí', datum: '24 maj 1866', ym: [1866, 5],
    efter: function (S, g, x, not) { if (g === 'lysande') not.push('Lysande seger: den allierade armén vacklar. Driv dem i floden!'); },
    till: function (S, g) { return g === 'lysande' ? 'h_patria' : 'samtal_mitre'; } },
  { id: 'h_patria', akt: 1, typ: 'slag', hyp: true, spel: 'slag', namn: 'Driv dem i floden', datum: 'slutet av maj 1866', ym: [1866, 5],
    till: function () { return 'samtal_mitre'; } },
  { id: 'samtal_mitre', akt: 1, typ: 'samtal', hist: 'taktisk', lageFri: true, spel: 'mitre', namn: 'Yataytí Corá: samtalet med Mitre', datum: '12 september 1866', ym: [1866, 9], fore: ['yatayti', 'boqueron', 'curuzu'],
    kort: 'López bjuder in den allierade befälhavaren till fredssamtal mellan linjerna. Ett bra samtal kan öppna vägen till fred med Argentina.',
    svar: 'Spelaren väljer mellan färdiga repliker och ett riktigt AI-samtal. Mitre har lovat sina allierade att inte sluta fred på egen hand. Målet är därför att få honom att vilja ha fred, inte att lova den. Vill han inte är samtalet misslyckat. Lovar han fred bryter han sitt ord, och då störtas han i en kupp som Brasilien och Coloradopartiet i Uruguay ligger bakom. Den nya regeringen viker aldrig, och diplomatin är förlorad om inte Bolivia, Peru, Chile och Ecuador alla går med. Hela idén står i docs/MITRE.md. Byggt.',
    utfall: [{ g: 'seger', t: 'Ett bra samtal' }, { g: 'taktisk', t: 'Vänligt men resultatlöst', hist: true }, { g: 'nederlag', t: 'Ett för bra samtal' }],
    efter: function (S, g, x, not) {
      var d = S.mom.samtal_mitre || {};
      if (sg(g)) { S.flag.samtal_bra = true; poang(S, 'dipl', 2, not, 'Mitre lyssnade i Yataytí Corá'); }
      else if (g === 'nederlag') {
        S.flag.kupp = true;
        not.push('Vad om. Mitre gav dig sitt ord på att Argentina skulle lägga ner vapnen, och ordet nådde Rio före honom. Inom en månad har Brasilien och Coloradopartiet i Uruguay hjälpt hans motståndare till makten i Buenos Aires.' + (d.flores ? ' Flores, som du skällde ut i palmlunden, höll i trådarna.' : ''));
        not.push('Den nya regeringen tillsattes för att föra kriget till slutet, och den förhandlar inte. Nu återstår bara en väg vid Bordet: att få med sig Bolivia, Peru, Chile och Ecuador, alla fyra.');
      }
    },
    till: function () { return 'curupayty'; } },
  { id: 'curupayty', akt: 1, typ: 'slag', hist: 'seger', spel: 'slag', namn: 'Curupayty', datum: '22 september 1866', ym: [1866, 9],
    till: function (S, g, x, not) {
      if (g === 'nederlag') return 'h_genombrott';
      if (g === 'lysande' || (S.flag.samtal_bra && sg(g))) return 'val_curupayty';
      not.push('López låter segern rinna ut i sanden, som i historien. Armén gräver ner sig.');
      return 'koleran';
    } },
  // Vad om linjen brast: antingen är kriget förlorat redan 1867, eller så reser sig folket
  { id: 'h_genombrott', akt: 1, typ: 'scen', hyp: true, namn: 'Linjen brister', datum: 'hösten 1866', ym: [1866, 10],
    kort: 'Vad om Curupayty föll: de allierade går genom skansarna, och vägen till Humaitá ligger öppen.',
    text: function () { return ['Vad om. Skansarna vid Curupayty håller inte. De allierade går över vallen i skymningen, och på en enda eftermiddag ligger vägen till Humaitá öppen.', 'Armén drar sig norrut i oordning. I Asunción läser man listorna över stupade på kyrktrapporna, och för första gången säger någon högt det som alla tänker.']; },
    tal: function () { return []; },
    till: function (S, g, x, not) {
      if (x.sp.folk >= T.resning) { not.push('Folket har inte glömt vem som brydde sig om dem (Folkets stöd ' + x.sp.folk + '). På torget samlas tusentals, och de ropar inte på marskalken.'); return 'resningen'; }
      not.push('Ingen reser sig. Folket har ingen anledning att tro att det finns något annat än marskalken (Folkets stöd ' + x.sp.folk + ' av ' + T.resning + ').'); return 'd_forlorat';
    } },
  { id: 'resningen', akt: 1, typ: 'samtal', hyp: true, lageFri: true, spel: 'duellen', variant: 'resning', namn: 'Resningen', datum: 'januari 1867', ym: [1867, 1],
    kort: 'Folket står på torget, och López har kallat dig till palatset. Tillsammans med rörelsen har du en enda chans att få honom att lämna ifrån sig makten.',
    utfall: [{ g: 'seger', t: 'López lämnar ifrån sig makten' }, { g: 'nederlag', t: 'López ger inte efter' }],
    till: function (S, g, x, not) { if (sg(g)) return 'd_folket_1867'; not.push('López ger inte efter. Vakterna tömmer torget, och det som finns kvar av armén håller inte en månad till.'); return 'd_forlorat'; } },
  { id: 'd_folket_1867', akt: 1, typ: 'dorr', slut: 'folket', ar: 1867, namn: 'Dörr: Folket 1867', kort: 'López lämnar ifrån sig makten, och en vald regering sluter fred.' },
  { id: 'd_forlorat', akt: 1, typ: 'dorr', slut: 'historia', ar: 1867, tidigt: true, namn: 'Dörr: förlorat 1867', kort: 'De allierade står i Asunción redan 1867. Kriget är förlorat, tre år tidigare än i historien.' },
  { id: 'val_curupayty', akt: 1, typ: 'val', namn: 'Förfölja eller förhandla?', datum: 'september 1866', ym: [1866, 9],
    kort: 'Den allierade armén är skakad efter Curupayty. Vad gör du med segern?',
    text: ['Den allierade armén är skakad efter Curupayty, och i Buenos Aires ropar tidningarna på fred. I historien gjorde López ingenting med segern.', 'Vad gör du?'],
    val: [
      { id: 'forfolj', text: 'Förfölj: motanfall mot Curuzú', hjalp: 'Díaz går till anfall innan Porto Alegres kår hunnit hämta sig.', till: 'h_curuzu', puls: ['svard', 1.0],
        krav: function (S) { return S.res.curupayty === 'lysande'; }, kravText: 'Kräver lysande seger vid Curupayty.' },
      { id: 'forhandla', text: 'Förhandla: en andra konferens med Mitre', hjalp: 'Försök ta Argentina ur kriget.', till: 'h_fred', puls: ['bordet', 1.0],
        krav: function (S) { return !!S.flag.samtal_bra && !S.flag.kupp && sg(S.res.curupayty); }, kravText: function (S) { return S.flag.kupp ? 'Mitre är störtad. Regeringen i Buenos Aires förhandlar inte.' : 'Kräver ett bra samtal i Yataytí Corá och seger vid Curupayty.'; } },
      { id: 'vanta', text: 'Gräv ner dig och vänta', hjalp: 'Som i historien.', till: 'koleran' }] },
  { id: 'h_curuzu', akt: 1, typ: 'slag', hyp: true, namn: 'Motanfallet mot Curuzú', datum: 'oktober 1866', ym: [1866, 10],
    krav: { slag: 'teknik', n: T.svard1867, text: 'En seger här avslutar kriget om du har sparat Teknik' },
    till: function (S, g, x, not) {
      if (!sg(g)) return 'koleran';
      if (x.sp.teknik >= T.svard1867) return 'd_svard_1867';
      not.push('Porto Alegres kår är slagen, men utan fler kanoner kan armén inte följa upp ända ner till floden (Teknik ' + x.sp.teknik + ' av ' + T.svard1867 + '). Kriget går vidare.');
      return 'koleran';
    } },
  { id: 'd_svard_1867', akt: 1, typ: 'dorr', slut: 'svard', ar: 1867, namn: 'Dörr: Svärdet 1867', kort: 'Den allierade armén bryts vid Paraná.' },
  { id: 'h_fred', akt: 1, typ: 'samtal', hyp: true, lageFri: true, spel: 'fred', namn: 'Fred med Argentina', datum: 'slutet av 1866', ym: [1866, 12],
    kort: 'En andra konferens i Yataytí Corá. Mitre har uppror i provinserna och en slagen armé, och den här gången har han fullmakt att förhandla för Argentina ensamt. Frågan är vad freden får kosta.',
    svar: 'En förhandling att spela, med tre saker att lägga på bordet: omstritt land som Misiones, fri sjöfart på floden, och att López själv avgår. Det tredje är det enda som säkert övertygar Mitre. Den som vill behålla López måste betala med land och flod, ha sparat mycket diplomati och förhandla nästan felfritt. Gratis blir freden aldrig. Det ska vara extremt svårt, en fjäder i hatten för den som vill vinna på alla sätt. Se docs/MITRE.md. Byggt.',
    utfall: [{ g: 'lysande', t: 'Fred, och López stannar' }, { g: 'seger', t: 'Fred: López avgår' }, { g: 'nederlag', t: 'Ingen fred' }],
    efter: function (S, g, x, not) {
      var d = S.mom.h_fred || {};
      if (sg(g)) S.flag.fred = { lopez: g !== 'lysande', land: d.land == null ? (g === 'lysande' ? 2 : 0) : d.land, flod: d.flod == null ? (g === 'lysande' ? 2 : 0) : d.flod };
      else { not.push('Mitre ville, men ni kom inte överens om priset. Argentina för ändå kriget med halva hjärtat efter det här.'); flyttaLage(S, 1, not, 'Argentina tvekar.'); }
    },
    till: function (S, g) { return sg(g) ? 'd_bord_1866' : 'koleran'; } },
  { id: 'd_bord_1866', akt: 1, typ: 'dorr', slut: 'bordet', ar: 1866, namn: 'Dörr: Bordet 1866', kort: 'Argentina sluter fred, och Brasilien står ensamt.' },

  // ── Akt III: Humaitá ──
  { id: 'koleran', akt: 2, typ: 'moment', hist: 'taktisk', spel: 'kolera', namn: 'Koleran', datum: 'våren 1867', ym: [1867, 4],
    svarBana: { spel: 'febrar', knapp: 'Den svåra banan: febrarna ›', text: 'Tre sjukdomar på en gång. Den som klarar den lär lägret att bära sina sjuka, och det blir evakuering i slagen.' },
    kort: 'Koleran kommer till lägren på båda sidor om linjerna. Ingen vet varför folk dör. Hitta mönstret innan lägret töms.',
    svar: 'En deckare i lägret där mördaren är vattnet. Spelaren ska se mönstret i vilka tält som blir sjuka och hinner bara med ett par saker om dagen. Fältmedicin ger ledtrådarna tidigare, och betyget är hur många som överlever. Efteråt kan man skicka ett bud om vattnet över linjerna: Mitre blir välvilligare, de egna får högre motivation, eftersom de känner att de är de goda, och fiendens soldater förlorar 5, så att de träffar sämre. Den som tiger möter en uttunnad fiende i nästa slag. Vid sidan av finns en svår bana, febrarna: kolera, frossa och fläckfeber på en gång, som följer vattnet, marken och filtarna. Den som klarar den lär sig evakuering: i varje slag bärs den första trupp som bryts till fältsjukhuset och kommer tillbaka efter tre rundor med tre tiondelar av styrkan. Se docs/KOLERAN.md. Byggt.',
    efter: function (S, g, x, not) {
      var d = S.mom.koleran;
      if (sg(g)) poang(S, 'folk', 1, not, 'lägren höll sig friska');
      S.flag.vattnet = d ? !!d.lost : sg(g);
      if (d && d.evak) { S.flag.evak = 1; not.push('Bärarlagen från febrarna följer med i fält. I varje slag bärs den första trupp som bryts till fältsjukhuset, och efter tre rundor går tre av tio i ledet igen.'); }
      if (S.flag.vattnet) not.push('Capitana Gómez hade rätt: det var vattnet. På andra sidan linjerna dör de fortfarande, och ingen där vet varför.');
    },
    till: function (S, g, x, not) { return S.flag.vattnet ? 'val_budet' : efterKoleran(S, x, not); } },
  { id: 'val_budet', akt: 2, typ: 'val', namn: 'Budet över linjerna', datum: 'våren 1867', ym: [1867, 5],
    kort: 'Ni vet nu att det är vattnet. På andra sidan linjerna dör de fortfarande.',
    text: ['Ni vet nu att det är vattnet. På andra sidan linjerna, en halv mil bort, bär de ut sina döda varje morgon, och deras läkare eldar tjärtunnor mot den dåliga luften.', 'En ryttare med vit flagga och ett brev från Capitana Gómez skulle räcka. Skickar du honom?'],
    val: [
      { id: 'skicka', text: 'Skicka budet om vattnet', hjalp: 'Det räddar fiendens soldater. Fundera på vad det gör med dem, och med era egna.', till: function (S, x, not) { return efterKoleran(S, x, not); }, puls: ['folket', 0.8],
        gor: function (S, x, not) {
          S.flag.bud = true; motiv(S, 1, -5);
          not.push('Ryttaren kommer tillbaka med en korg apelsiner och ett kort brev på portugisiska: tack.');
          not.push('Motivation, de egna +1: vi hjälper till och med fienden, alltså är det vi som är de goda. Fienden −5: "De räddade min bäste väns liv. Varför ska vi skjuta på dem?" Deras eld träffar sämre i slagen som kommer.');
          poang(S, 'dipl', 1, not, 'Mitre glömmer inte budet om vattnet');
        } },
      { id: 'tig', text: 'Säg ingenting', hjalp: 'Koleran gör arbetet åt er. Fienden blir färre i nästa slag.', till: function (S, x, not) { return efterKoleran(S, x, not); }, puls: ['svard', 0.6],
        gor: function (S, x, not) { K.laga(S); S.tunn = 1; not.push('Koleran härjar vidare på andra sidan. Fienden är färre i nästa slag, men de som står kvar slåss för fullt.'); } }] },
  { id: 'h_bolivia', akt: 2, typ: 'slag', hyp: true, namn: 'Bolivias armé', datum: 'sommaren 1867', ym: [1867, 6],
    efter: function (S, g, x, not) { if (sg(g)) poang(S, 'dipl', 1, not, 'Bolivia slåss vid er sida'); },
    till: function () { return 'taltet'; } },
  { id: 'taltet', akt: 2, typ: 'scen', spel: 'talt', namn: 'Natten i tältet', datum: 'september 1867', ym: [1867, 9],
    kort: 'Engelsmannen Gould har lagt fram ett fredsförslag, och i morgon ska López svara. I natt brinner ett ljus i hans tält.',
    text: ['1867 kommer två främlingar genom linjerna. Washburn, Förenta staternas minister i Asunción, försöker medla på våren. På sensommaren kommer Gould, sekreterare vid den brittiska legationen i Buenos Aires, med ett färdigt förslag: fred, och López reser till Europa.', 'I morgon ska marskalken svara. I natt brinner ett ensamt ljus i hans tält, och vakten släpper in dig.'],
    svar: 'Natten innan López ska svara Gould får spelaren tala med honom i hans tält. Han går inte med på att lämna landet, och samtalet leder inte till något där och då. Vinsten är argument för demokratin till duellen i palatset, fler ju längre samtalet hålls vid liv. Ett stearinljus mäter tiden, och man lär sig hans motargument. Vägen till Bordet 1867 finns kvar vid sidan av. Se docs/MEDLARNA.md. Byggt.',
    efter: function (S, g, x, not) {
      K.laga(S); var d = S.mom.taltet, n0 = S.arg.length;
      if (d && d.arg) d.arg.forEach(function (a) { if (S.arg.indexOf(a) < 0) S.arg.push(a); });
      if (S.arg.length > n0) not.push('Du bär med dig ' + (S.arg.length - n0) + ' argument från natten i tältet, och du vet vad han svarar på dem.');
    },
    till: function () { return 'medlarna'; } },
  { id: 'medlarna', akt: 2, typ: 'val', namn: 'Medlarna', datum: '1867', ym: [1867, 9], fore: ['laguna'],
    kort: 'Morgonen efter ger López sitt svar till Gould. Allt hänger på den sista punkten.',
    text: ['Morgonen efter ger López sitt svar till Gould. De allierade kan tänka sig villkoren. Allt hänger på den sista punkten: att marskalken lämnar landet.', 'Han tänker säga nej. Det enda som kan ändra saken är att du har så många vänner bakom dig att du kan kräva en annan sista punkt.'],
    val: [
      { id: 'spela', text: 'Lägg allt du har sparat på bordet', hjalp: 'Med Lima, La Paz och Santiago bakom dig kan du kräva en annan sista punkt.', till: 'd_bord_1867', puls: ['bordet', 1.2],
        krav: function (S, x) { return x.sp.dipl >= T.bord1867 && (!S.flag.kupp || x.allaFyra); },
        kravText: function (S, x) { return S.flag.kupp && !x.allaFyra ? 'Efter kuppen i Buenos Aires räcker det bara om Bolivia, Peru, Chile och Ecuador alla står bakom dig.' : 'Kräver Diplomati ' + T.bord1867 + ' (du har ' + x.sp.dipl + ').'; } },
      { id: 'avsta', text: 'Tacka nej', hjalp: 'Som i historien.', till: 'tuyuti2' }] },
  { id: 'd_bord_1867', akt: 2, typ: 'dorr', slut: 'bordet', ar: 1867, namn: 'Dörr: Bordet 1867', kort: 'Med vänner i Anderna kan Paraguay sluta fred på egna villkor.' },
  { id: 'tuyuti2', akt: 2, typ: 'slag', hist: 'taktisk', namn: 'Andra Tuyutí', datum: '3 november 1867', ym: [1867, 11], fore: ['tatayiba'],
    till: function () { return 'humaita'; } },
  { id: 'humaita', akt: 2, typ: 'slag', hist: 'nederlag', spel: 'passagen', namn: 'Passagen vid Humaitá', datum: '19 februari 1868', ym: [1868, 2],
    kort: 'Natten till den 19 februari går sex brasilianska pansarskepp mot kedjan vid Humaitá. Du står vid strandbatterierna.',
    svar: 'Ett eget moment, som strandkanonerna i resan nerför floden fast från andra hållet. Det är natt, kulorna studsar mot pansaret, och man försöker skjuta loss skeppen från varandra och hålla dem kvar framför kedjan. Betyget är hur många som kommer förbi. Se docs/HUMAITA.md. Byggt.',
    efter: function (S, g, x, not) {
      var d = S.mom.humaita || {};
      if (d.loss) { S.flag.loss = d.loss; not.push(d.loss === 1 ? 'En monitor som ni sköt loss ligger skadad och ensam nedströms.' : d.loss + ' monitorer som ni sköt loss ligger skadade nedströms.'); }
      if (g === 'lysande') not.push('Kedjan håller. Inget pansarskepp kommer förbi Humaitá.');
      else if (g === 'seger') not.push('Kedjan håller nästan. De få skepp som slank förbi vågar sig inte långt utan de andra.');
    },
    till: function (S, g) { return sg(g) ? 'h_kedjan' : 'kanoterna'; } },
  { id: 'h_kedjan', akt: 2, typ: 'slag', hyp: true, namn: 'Kedjan håller', datum: 'februari 1868', ym: [1868, 2],
    efter: function (S, g, x, not) { if (sg(g)) poang(S, 'teknik', 1, not, 'Humaitás batterier står kvar'); },
    till: function () { return 'kanoterna'; } },
  { id: 'kanoterna', akt: 2, typ: 'slag', hist: 'nederlag', spel: 'kanoter', namn: 'Kanoterna mot pansarskeppen', datum: '2 mars 1868', ym: [1868, 3],
    kort: 'Natten till den 2 mars glider kanoter nerför floden, förklädda till flytande öar. Vid paddlarna sitter flodens eget folk.',
    svar: 'Ett eget moment. Flodens ursprungsfolk i kanoter, sämst beväpnade av alla, är de enda som klarar av Brasiliens mest avancerade skepp. De gör det för att de kan floden. Den som har forskat fram blockbågen får ett ljudlöst skjutmoment före äntringen. Se docs/HUMAITA.md. Byggt.',
    efter: function (S, g, x, not) {
      var d = S.mom.kanoterna || {};
      if (sg(g)) not.push('Äntringen lyckas. Strömmen bär skeppet till er strand, och Paraguay har plötsligt ett eget pansarskepp.');
      else if (g === 'taktisk') not.push(d.sankt ? 'Skeppet ligger på flodens botten. Det blev inte ert, men det skjuter aldrig mer.' : 'Ni tog däcket men inte skeppet. Brasilianerna sover sämre efter den här natten.');
    },
    till: function (S, g) { return sg(g) ? 'h_pansar' : 'humaitas_fall'; } },
  { id: 'h_pansar', akt: 2, typ: 'slag', hyp: true, namn: 'Andra Riachuelo', datum: 'mars 1868', ym: [1868, 3],
    efter: function (S, g, x, not) { if (sg(g)) poang(S, 'teknik', 1, not, 'egna pansarskepp'); },
    till: function () { return 'humaitas_fall'; } },
  { id: 'humaitas_fall', akt: 2, typ: 'slag', hist: 'taktisk', spel: 'festen', namn: 'Humaitás fall', datum: 'juli–augusti 1868', ym: [1868, 8], fore: ['acayuaza'],
    kort: 'Fästningen svälter och ska utrymmas i hemlighet. På marskalkens födelsedag ska en nästan tom fästning låta som en fest.',
    svar: 'Ett reträttmoment: festen som inte finns. Spelaren får en nästan tom fästning att verka full, med eldar, musik och en och annan kanon, medan folket smyger ut över floden. Var och en som räddas är en mindre som håller elden vid liv. Det slutar stilla, när en brasiliansk fältpräst vädjar till de sista att ge sig. Se docs/HUMAITA.md. Byggt.',
    efter: function (S, g, x, not) {
      var d = S.mom.humaitas_fall;
      if (d && d.over != null) not.push(d.over + ' av ' + d.alla + ' kom över floden innan bluffen sprack. ' + (d.fram >= d.over && d.over > 0 ? 'Alla som kom över hann genom träsken till armén.' : (d.fram ? d.fram + ' av dem tog sig genom träsken till armén. ' : '') + 'De andra gav sig på Isla Poí och blev väl omhändertagna.'));
    },
    till: function () { return 'ytororo'; } },
  // ── Akt IV: Dezembrada ──
  { id: 'ytororo', akt: 3, typ: 'slag', hist: 'nederlag', namn: 'Ytororó', datum: '6 december 1868', ym: [1868, 12],
    efter: function (S, g, x, not) { if (sg(g)) not.push('Bron håller. Caxias armé står med ryggen mot floden.'); },
    till: function (S, g) { return sg(g) ? 'h_villeta' : 'avay'; } },
  { id: 'h_villeta', akt: 3, typ: 'slag', hyp: true, namn: 'Fällan vid Villeta', datum: 'december 1868', ym: [1868, 12],
    krav: { slag: 'teknik', n: T.svard1868, text: 'En seger här avslutar kriget om du har sparat Teknik' },
    till: function (S, g, x, not) {
      if (!sg(g)) return 'avay';
      if (x.sp.teknik >= T.svard1868) return 'd_svard_1868';
      not.push('Caxias kår är instängd, men utan artilleri nog att tvinga fram en kapitulation slår den sig ut genom Chaco (Teknik ' + x.sp.teknik + ' av ' + T.svard1868 + '). Kriget går vidare.');
      return 'avay';
    } },
  { id: 'd_svard_1868', akt: 3, typ: 'dorr', slut: 'svard', ar: 1868, namn: 'Dörr: Svärdet 1868', kort: 'Caxias kår fångas vid Villeta.' },
  { id: 'avay', akt: 3, typ: 'slag', hist: 'nederlag', namn: 'Avay', datum: '11 december 1868', ym: [1868, 12],
    till: function () { return 'lomas'; } },
  { id: 'lomas', akt: 3, typ: 'slag', hist: 'nederlag', namn: 'Lomas Valentinas', datum: '21–27 december 1868', ym: [1868, 12],
    efter: function (S, g, x, not) { if (sg(g)) not.push('Högkvarteret håller. De allierade får ta Asunción gata för gata.'); },
    till: function (S, g) { return sg(g) ? 'h_asuncion' : 'val_lopez'; } },
  { id: 'h_asuncion', akt: 3, typ: 'slag', hyp: true, namn: 'Försvaret av Asunción', datum: 'januari 1869', ym: [1869, 1],
    till: function () { return 'val_lopez'; } },
  { id: 'val_lopez', akt: 3, typ: 'val', namn: 'Följa López eller stanna?', datum: 'årsskiftet 1868–1869', ym: [1869, 1],
    kort: 'López rider mot bergen för att bygga en ny armé av dem som finns kvar. Följer du honom?',
    text: ['Vid årsskiftet rider López österut mot bergen med en handfull ryttare, för att bygga en ny armé av dem som finns kvar.', 'Du måste bestämma dig i natt.'],
    val: [
      { id: 'folj', text: 'Följ honom upp i bergen', hjalp: 'Som i historien. Kriget fortsätter i Cordilleran.', till: 'caxias', puls: ['svard', 0.4] },
      { id: 'stanna', text: 'Stanna hos folket i Asunción', hjalp: 'Vad om: nätverket försöker avsluta kriget inifrån.', till: 'h_stanna', puls: ['folket', 1.2],
        krav: function (S, x) { return x.sp.folk >= T.folket; }, kravText: function (S, x) { return 'Kräver Folkets stöd ' + T.folket + ' (du har ' + x.sp.folk + ').'; } }] },
  { id: 'h_stanna', akt: 3, typ: 'scen', hyp: true, status: 'utkast', namn: 'Stanna hos folket', datum: 'januari 1869', ym: [1869, 1],
    kort: 'Du rider inte efter López. I Asunción finns alla som har läst lapparna.',
    text: ['Vad om. Du rider inte efter López. I Asunción finns tryckaren, löjtnanten som tvivlar och alla som har läst lapparna under dörrarna. De har väntat på att någon ska stanna.', 'Innan López lämnar slätten rider han en sista natt till det tomma palatset för att hämta det han inte vill lämna kvar. Det är där du väntar på honom, med en värja och allt du har lärt dig.'],
    till: function () { return 'duellen'; } },
  { id: 'duellen', akt: 3, typ: 'samtal', hyp: true, lageFri: true, spel: 'duellen', namn: 'Duellen i palatset', datum: 'januari 1869', ym: [1869, 1],
    kort: 'En duell med värjor och ord mot López: varför är folkstyre den enda vägen framåt?',
    svar: 'Duell i Monkey Island-stil. Bra argument gör ingen till en bättre fäktare, men den som håller ut så länge att alla argument blir sagda vinner över de tre som står runt omkring. Byggt.',
    utfall: [{ g: 'seger', t: 'Argumenten håller' }, { g: 'nederlag', t: 'López vinner ordduellen' }],
    till: function (S, g, x, not) { if (sg(g)) return 'd_folket'; not.push('López har ett svar på allt. Du förs i bojor efter honom upp i bergen.'); return 'caxias'; } },
  { id: 'd_folket', akt: 3, typ: 'dorr', slut: 'folket', ar: 1869, namn: 'Dörr: Folket', kort: 'Vakterna sänker vapnen, och folket avslutar kriget.' },

  // ── Akt V: Cordilleran ──
  { id: 'caxias', akt: 4, typ: 'scen', status: 'utkast', namn: 'Caxias går', datum: 'januari 1869', ym: [1869, 1],
    kort: 'De allierade går in i Asunción. Marskalk Caxias anser att kriget är vunnet och reser hem. Kejsaren ser det annorlunda.',
    text: ['Januari 1869. De allierade går in i ett nästan tomt Asunción. Marskalk Caxias, sjuk och trött på kriget, anser att det är vunnet: armén är slagen och huvudstaden tagen. Han ber att få lämna befälet och reser hem.', 'I Rio de Janeiro ser kejsaren det annorlunda. Fördraget säger att López ska bort, och López lever. I april tar kejsarens svärson, greven av Eu, över armén.', 'Någonstans mellan de två männen avgörs hur kriget ska sluta.'],
    till: function (S, g, x, not) { if (S.flag.brevet) return 'h_brevet'; return 'piribebuy'; } },
  { id: 'h_brevet', akt: 4, typ: 'scen', hyp: true, spel: 'kejsaren', namn: 'Kejsaren lyssnar', datum: 'våren 1869', ym: [1869, 3],
    kort: 'Vad om brevet nådde fram: listorna hamnar på kejsarens bord.',
    text: ['Vad om. Brevet nådde fram. I det låg listorna: stupade, sjuka, pojkar i för stora uniformer, nedtecknade av paraguayanska officerare som inte längre trodde på kriget. Caxias lade dem på kejsarens bord innan han drog sig tillbaka.', 'Kejsaren ger efter på en punkt. När López är fångad ska armén gå hem. Det blir ingen jakt genom bergen på det som finns kvar av ett folk.'],
    svar: 'Ett skrivbord, inte ett hov: bordet uppifrån i lampljus och av kejsaren bara händerna. Spelaren bläddrar i listorna, som handlar om det egna kriget, och sist kommer en pojkes namn, ålder och en för stor mössa. Pennan stryker en rad i ordern: jakten genom bergen. Omkring en minut, inga val. Byggt.',
    till: function () { return 'piribebuy'; } },
  { id: 'piribebuy', akt: 4, typ: 'slag', hist: 'nederlag', namn: 'Piribebuy', datum: '12 augusti 1869', ym: [1869, 8],
    till: function (S, g, x, not) { if (S.flag.brevet) { not.push('Piribebuy har fallit, och López grips på vägen österut. Armén går inte vidare upp i bergen.'); return 'd_mildare'; } return 'acosta'; } },
  { id: 'd_mildare', akt: 4, typ: 'dorr', slut: 'mildare', ar: 1869, namn: 'Dörr: ett mildare slut', kort: 'Kriget förloras, men det slutar 1869. Slaget vid Acosta Ñu äger aldrig rum.' },
  { id: 'acosta', akt: 4, typ: 'scen', minne: true, spel: 'acosta', namn: 'Acosta Ñu', datum: '16 augusti 1869', ym: [1869, 8],
    kort: 'En minnesstund för barnsoldaterna och de gamla som tvingades slåss och dog.',
    text: ['16 augusti 1869. Slätten vid Acosta Ñu.', 'För att ge López tid att komma undan ställer general Caballero upp eftertruppen mot hela den allierade armén. Det som finns kvar att ställa upp är mest pojkar och gamla män. De håller emot en hel dag.', 'I Paraguay är den 16 augusti barnens dag.', 'Det här slaget spelas inte. Det finns ingenting att vinna här.'],
    svar: 'En enda stilla bild: slätten i gryningen, högt gräs, inga lik och inga kors. I gräset ligger en för stor mössa. Rojas och Bloom står långt borta med ryggen till och mössorna i handen, utan att säga något. Sist en rad om att barnens dag i Paraguay firas den 16 augusti till minne av dagen. Inga namn. Byggt.',
    till: function () { return 'cerro'; } },
  { id: 'cerro', akt: 4, typ: 'slag', hist: 'nederlag', namn: 'Cerro Corá', datum: '1 mars 1870', ym: [1870, 3],
    efter: function (S, g, x, not) { if (sg(g)) not.push('Resterna av armén bryter sig ut norrut.'); },
    till: function (S, g) { return sg(g) ? 'h_cerro' : 'd_historia'; } },
  { id: 'h_cerro', akt: 4, typ: 'slag', hyp: true, namn: 'Genombrottet', datum: 'mars 1870', ym: [1870, 3],
    svar: 'Inget eget slut. Det förblir en variant av det historiska slutet, men får en egen kritbild: klassrummet med en tom bänk och dörren på glänt. Ingen fanfar. Byggt.',
    efter: function (S, g) { if (sg(g)) S.flag.exil = true; },
    till: function () { return 'd_historia'; } },
  { id: 'd_historia', akt: 4, typ: 'dorr', slut: 'historia', ar: 1870, namn: 'Dörr: historiskt slut', kort: 'Cerro Corá, 1 mars 1870. Som det verkligen gick.' }
];
var NOD = {};
N.forEach(function (n, i) { n.ord = i; NOD[n.id] = n; });
K.NODER = N;
K.nod = function (id) { return NOD[id] || null; };

// ═════════ Sluten ═════════
K.SLUT = {
  svard: { namn: 'Svärdet', rubrik: 'Den militära segern', tal: 'slut_militar', status: 'utkast' },
  bordet: { namn: 'Bordet', rubrik: 'Den diplomatiska segern', tal: 'slut_diplomati', status: 'utkast' },
  folket: { namn: 'Folket', rubrik: 'Demokratin', tal: 'slut_demokrati', status: 'utkast' },
  mildare: { namn: 'Ett mildare slut', rubrik: 'Ett mildare slut', tal: 'slut_mildare', status: 'utkast' },
  historia: { namn: 'Historiskt slut', rubrik: 'Som det verkligen gick', tal: 'slut_historia', talExil: 'slut_exil', status: 'utkast' },
  dolt: { namn: 'Dolt slut', rubrik: 'Det dolda slutet', tal: 'slut_dolt', status: 'utkast', svar: 'En kort spelbar scen i det tomma klassrummet: man får svampen och kritan, suddar och ritar vad man vill, och sedan läser lärarens röst talet. Nästa gång spelet startas står teckningen kvar på tavlan. Byggt.' }
};
K.SLUTORDNING = ['svard', 'bordet', 'folket', 'mildare', 'historia', 'dolt'];
K.doltOppet = function (sett) { return !!(sett && sett.svard && sett.bordet && sett.folket); };

// ═════════ Uppdragen som knackar på ═════════
// vid = de noder där uppdraget kan knacka på (när noden står på tur). axel = Pulsens väg.
K.UPPDRAG = [
  { id: 'templet', akt: 0, axel: 'svard', namn: 'Shamanen och templet', vid: ['corrientes', 'riachuelo'], status: 'klar', moment: 'askstenen', langd: 'ungefär en kvart', svar: 'Ett äventyr i fem moment: floden, djungeln, lägret, templet och närstriden. El Pombero har åskstenen och byter den mot sake. Byggt.',
    kort: 'Över Río Apa med kajmaner och pirajer, genom djungeln, rakt in i ett jägarläger, ner i templet och till sist en närstrid. El Pombero har åskstenen, och han är törstig.',
    besok: { titel: 'Tamói, en gammal payé', plats: 'Payé Arandús gamle läromästare, från skogarna norr om Río Apa', figur: 'halmhatt', halsning: "Mba'éichapa, che ra'y.", halsningSv: 'Hur står det till, min son? (guaraní)',
      halsningEs: '¿Cómo estás, hijo mío?', textEs: 'Lejos hacia el norte, donde el río baja de la montaña, hay una casa de piedra más vieja que los españoles. Allí está la piedra del trueno de Tupã. Los que fueron a llevársela siguen allí, y no duermen. Pero quien lleve la piedra a casa lleva el trueno consigo. Y lleven algo fuerte para beber. No lo digo por mí.',
      text: 'Långt norrut, där floden kommer ner ur bergen, står ett hus av sten som är äldre än spanjorerna. Där ligger Tupãs åsksten. De som kom för att ta den ligger kvar där, och de sover inte. Men den som bär stenen hem bär åskan med sig. Och ta med något starkt att dricka. Det säger jag inte för min egen skull.',
      ja: 'Skicka elitstyrkan', nej: 'Inte nu' },
    lyckat: { text: 'Rojas kommer tillbaka med en sten inlindad i en poncho och en blick som inte bjuder in till frågor. Artilleristerna i Humaitá påstår efteråt att kanonerna låter annorlunda.', fn: function (S, not) { S.flag.templet = true; poang(S, 'teknik', 1, not, 'Tupãs åsksten följer artilleriet'); } },
    misslyckat: { text: 'Patrullen kommer tillbaka utan stenen och vill inte tala om vad de såg. Tamói nickar bara, som om han hade väntat sig det.' } },
  { id: 'urquiza', akt: 0, axel: 'bordet', namn: 'Urquiza i Entre Ríos', vid: ['riachuelo', 'val_kolonn'], status: 'klar', moment: 'urquiza', langd: 'fem till tio minuter', med: ['rojas'],
    dyrt: 'Några hundra red hem, och Rojas fick rida hela natten för att komma undan.',
    kort: 'Bakom linjerna: få Urquizas ryttare att vägra marschera mot Paraguay.',
    svar: 'Båda i en kedja: smyg mellan lägereldarna och tjuvlyssna vid tre av dem, sedan ett samtal med en gammal förman vid den sista, med det man har hört som argument. Upptäckt ger flykt till häst, utan strid. Färdiga svar. Det är Rojas som både lyssnar och sköter snacket: han är ful nog att sprida rykten, dra nödlögner och spela på alla psykologiska strängar. Byggt.',
    besok: { titel: 'En ryttare från Entre Ríos', plats: 'Poncho, sporrar och ett brev insytt i sadeln', figur: 'hatt', halsning: 'Buenas noches, señor.', halsningSv: 'God kväll, señor.',
      text: 'General Urquiza har lovat Mitre sitt rytteri, men ryttarna har inte lovat någonting. De har slagits mot Buenos Aires i hela sitt liv, och nu ska de dö för Buenos Aires i ett krig mot er. Skicka några som kan tala med dem runt eldarna, så rider de hem i stället.',
      ja: 'Skicka elitstyrkan', nej: 'Inte nu' },
    lyckat: { text: 'Tre nätter senare är lägret halvtomt. Ryttarna har ridit hem i grupper om tio och tjugo, och ingen officer vågar stoppa dem.', fn: function (S, not) { S.flag.urquiza = true; poang(S, 'dipl', 1, not, 'Entre Ríos vägrar marschera'); not.push('Den kolonn du inte själv leder vid Uruguayfloden får det lättare.'); } },
    misslyckat: { text: 'Elitstyrkan blir igenkänd och får rida för livet. Urquizas ryttare marscherar, missnöjda men i ordning.' } },
  { id: 'pombero', akt: 1, axel: 'folket', namn: 'Natten i Chacoskogen', vid: ['bellaco', 'tuyuti', 'samtal_mitre'], status: 'klar', moment: 'natten', langd: 'ungefär fem minuter', med: ['rojas'],
    dyrt: 'Rojas fick sina män med sig hem, men han sover inte på flera nätter.',
    kort: 'En patrull går vilse och något i mörkret visslar. El Pombero har sina egna regler.',
    svar: 'En kort berättelse med val och krypande skräck: visslingar, mörker, vilsenhet, så att man nästan ser sig om i rummet. Vissla tillbaka, håna eller lämna tobak, honung och caña. Offergåvan gör inte natten ofarlig, men den behöver inte bli splatter; närstriden får den som har brutit reglerna. Utgången räknas i kriget (folkets stöd). Byggt, utom närstriden för den som bryter reglerna: där slutar natten illa utan strid tills vidare.',
    besok: { titel: 'Korpral Ayala', plats: 'Blek, och han ser sig om över axeln', figur: 'kepi', halsning: 'Con permiso, señor.', halsningSv: 'Med er tillåtelse, señor.',
      text: 'Patrullen kom inte tillbaka från Chacoskogen. Vi som stod vakt hörde bara en vissling, lång och låg, och sedan ingenting. De gamla säger att man ska lägga ut tobak och caña och aldrig vissla tillbaka. Löjtnant Rojas säger att han tänker gå in och hämta dem.',
      ja: 'Låt Rojas gå in', nej: 'Inte nu' },
    lyckat: { text: 'Rojas hittar patrullen i gryningen, oskadd och mycket tyst. Vad som hände i skogen berättar han aldrig, men sedan den natten ligger det alltid lite tobak på en stubbe utanför lägret.', fn: function (S, not) { poang(S, 'folk', 1, not, 'soldaterna sover lugnare'); } },
    misslyckat: { text: 'Rojas kommer ut ur skogen ensam, utan hatt och med brutna revben. Patrullen hittar hem själv två dagar senare. Ingen av dem vill tala om saken.' } },
  // Upproren i de argentinska provinserna kom efter Curupayty (Varelas proklamation är från december 1866)
  { id: 'pampan', akt: 1, axel: 'bordet', namn: 'Ner till pampan', vid: ['val_curupayty', 'koleran', 'medlarna'], status: 'klar', moment: 'pampan', langd: 'fem till tio minuter', med: ['takeda', 'rojas'],
    dyrt: 'Varela höll fältet, men det kostade för många ryttare, och Takeda kom hem med en kula i axeln.',
    kort: 'Felipe Varela reser provinserna mot Mitre och vill ha fred med Paraguay. Hjälp honom, så blir freden lättare att vinna.',
    svar: 'Ritt och sedan strid, ingen förhandling. I ritten får man tänka efter: hästarna kan inte jagas hur som helst, de behöver vatten och har en begränsad ork. Striden är lansar mot gevär, i skydd av dammet och medan fienden laddar om. Byggt.',
    besok: { titel: 'En montonero från Cuyo', plats: 'Dammig efter veckor över pampan, med en proklamation i bältet', figur: 'hatt', halsning: '¡Viva la Unión Americana!', halsningSv: 'Leve den amerikanska unionen!',
      text: 'Överste Felipe Varela reser provinserna mot Mitre. I hans proklamation står det fred och vänskap med Paraguay. Men lansar räcker inte mot gevär. Hjälp oss med folk som kan strid, så får Mitre annat att tänka på än er.',
      ja: 'Skicka elitstyrkan söderut', nej: 'Inte nu' },
    lyckat: { text: 'Elitstyrkan rider med montoneros i sex veckor. När de kommer tillbaka har Mitre fått dra regementen från fronten, och i Buenos Aires talar tidningarna om fred.', fn: function (S, not) { S.flag.varela = true; poang(S, 'dipl', 2, not, 'provinserna reser sig mot kriget'); } },
    misslyckat: { text: 'Upproret slås ner innan elitstyrkan hinner fram. De vänder vid floden och rider hem med oförrättat ärende.' } },
  { id: 'lappar', akt: 2, axel: 'folket', namn: 'Papperslapparna', vid: ['koleran', 'medlarna', 'tuyuti2', 'humaita'], status: 'klar', moment: 'lappar', langd: 'ungefär en kvart', med: ['gomez', 'rojas'],
    dyrt: 'Två av tre finns kvar, och det har kostat nätter som ingen hade.',
    kort: 'Lappar under dörrar och en tryckpress i en källare: rörelsen i Asunción tar form.',
    svar: 'Peka-och-klicka i tre korta kapitel (tryckpressen i källaren, torget och porten vid palatset), fem till tio minuter var. I varje kapitel lär man känna och hjälper en människa; de tre står sedan runt omkring i duellen. Argumenten hittas här, och fler kan fås vid andra tillfällen, framför allt natten i tältet. Byggt, men kapitlen är kortare än fem minuter var.',
    besok: { titel: 'En lapp under dörren', plats: 'Billigt papper, och bläck som har runnit', figur: 'kuvert', halsning: 'I natt. Bakom tryckeriet. Kom ensam.',
      text: 'Någon har börjat lämna lappar i Asunción: under dörrar, i psalmböcker, i fickan på en uniform som hänger på tork. De ställer frågor som ingen vågar ställa högt. Den här är den första som är adresserad till dig.',
      ja: 'Gå dit', nej: 'Bränn lappen' },
    lyckat: { text: 'Bakom tryckeriet väntar sju personer och en lykta. Ingen säger sitt namn. När du går därifrån har du fått tre argument, två adresser och en känsla av att det här är större än du trodde.', spelat: 'En tryckare, en kvinna på torget och en löjtnant vid porten. Ingen av dem vet vad de andra heter.',
      fn: function (S, not, data) { K.laga(S); S.flag.lappar = true; poang(S, 'folk', 2, not, 'nätverket i Asunción tar form'); var n0 = S.arg.length; ((data && data.hjalpta) || ['tidningen', 'folket', 'soldater']).forEach(function (a) { if (S.arg.indexOf(a) < 0) S.arg.push(a); }); if (S.arg.length > n0) not.push('Du bär med dig ' + (S.arg.length - n0) + ' argument från dem du hjälpte.'); } },
    misslyckat: { text: 'Någon har varnat polisen. Du ser lyktorna i tid och går förbi som om du vore på väg någon annanstans. Lapparna slutar komma en tid.' } },
  { id: 'krut', akt: 2, axel: 'svard', namn: 'Krutförrådet i Tuyutí', vid: ['medlarna', 'tuyuti2'], status: 'klar', moment: 'krut', langd: 'fem till tio minuter', med: ['villalba', 'bloom', 'takeda'],
    dyrt: 'Förrådet gick i luften, men Villalbas skott väckte lägret.',
    kort: 'Smyg in i det allierade lägret och spräng förrådet natten före anfallet.',
    svar: 'Tidspussel med ett enda skott: spana på vakternas ronder i kikaren, ge var och en av de fyra en väg och ett klockslag, se planen rulla, och Villalba har en kula om något går snett. Det ska förklaras väl, så att ingen undrar vad man ska göra: man får tid att titta och läsa innan något sätter igång. Byggt.',
    besok: { titel: 'Cabo Elena Villalba', plats: 'Skarpskytten har legat tre dygn i gräset framför de allierade linjerna', figur: 'hatt', halsning: 'Mi señor.', halsningSv: 'Min herre.',
      text: 'Jag har räknat vagnarna. Allt deras krut ligger i ett och samma förråd mitt i lägret vid Tuyutí, och vakterna byts vid midnatt. Ge mig fyra man och en mörk natt, så får general Barrios anfalla ett läger utan krut.',
      ja: 'Ge henne natten', nej: 'Inte nu' },
    lyckat: { text: 'Smällen hörs ända till Humaitá. När Barrios anfaller i gryningen står halva det allierade artilleriet utan krut.', fn: function (S, not) { S.flag.krut = true; poang(S, 'teknik', 1, not, 'det allierade krutet är borta'); flyttaLage(S, 1, not, 'Lägret vid Tuyutí står utan krut.'); } },
    misslyckat: { text: 'En vakt hostar vid fel tillfälle. Villalba får med sig alla hem, men förrådet står kvar.' } },
  { id: 'bron', akt: 3, axel: 'svard', namn: 'Bron vid Ytororó', vid: ['ytororo'], status: 'klar', moment: 'bron', langd: 'några minuter', med: ['bloom'],
    dyrt: 'Bloom stod för nära när det small.',
    kort: 'Minera bron innan Caxias kår kommer över.',
    svar: 'Ja, ett val i sista stund. Laddningarna läggs på natten; på morgonen ser man Caxias soldater komma med stubintråden i handen. Spräng i rätt ögonblick och kåren delas, eller låt bron stå så hinner fler av de egna hem (folkets stöd). Inget val är fel, och man får inte veta vad det andra hade gett. Byggt.',
    besok: { titel: 'Kapten Medina, ingenjörstrupperna', plats: 'Med lera upp till knäna och en krutkagge under armen', figur: 'kepi', halsning: 'Señor.', halsningSv: 'Señor.',
      text: 'Caxias har gått runt oss genom Chaco och kommer söderifrån. Det finns en enda bro över bäcken Ytororó. Ge mig en natt, så minerar jag den. Spränger vi i rätt ögonblick står hans kår delad på var sin sida.',
      ja: 'Minera bron', nej: 'Inte nu' },
    lyckat: { text: 'Laddningarna ligger på plats före gryningen, torra och väl gömda.', spelat: 'Det blev som du valde vid bäcken.',
      fn: function (S, not, data) { if (data && data.star) { S.flag.bron_star = true; poang(S, 'folk', 1, not, 'folket från byarna kom över bron'); } else { S.flag.bron = true; flyttaLage(S, 1, not, 'Bron vid Ytororó är sprängd.'); } } },
    misslyckat: { text: 'Regnet kommer före stubintråden. Krutet är blött när brasilianarna når bron.' } },
  { id: 'typen', akt: 3, axel: 'folket', namn: 'Den skumma typen i hamnen', vid: ['avay', 'lomas', 'val_lopez'], status: 'klar', moment: 'typen', langd: 'ungefär fem minuter', med: ['rojas'],
    dyrt: 'Ett av namnen var fel, och Rojas fick en kula genom rockärmen på vägen därifrån.',
    kort: 'Han vet var López sover och vilka vakter som tvivlar. Han vill ha betalt i yerba och ljuger om det mesta.',
    svar: 'Ja på båda. Ett samtal där man måste skilja lögn från sanning, med påståenden som går att pröva mot vad man själv har varit med om i kriget. Varje fråga kostar en säck yerba som annars hade gått till soldaterna. Rojas sköter snacket. Byggt.',
    besok: { titel: 'En man som kallar sig Don Nadie', plats: 'Hamnen i Asunción. Han luktar caña och dyrt rakvatten', figur: 'cylinder', halsning: 'Psst. Amigo.', halsningSv: 'Psst. Min vän.',
      text: 'Jag vet saker. Jag vet var marskalken sover, vilka vakter som har slutat tro och vem som bär nycklarna till palatset. Jag ljuger om det mesta, men inte om det här. Mitt pris är yerba. Mycket yerba.',
      ja: 'Betala honom', nej: 'Låt honom stå' },
    lyckat: { text: 'Hälften av det han säger är påhitt. Den andra hälften är tre namn i palatsvakten, och alla tre stämmer.', fn: function (S, not) { S.flag.typen = true; poang(S, 'folk', 2, not, 'tre namn i palatsvakten'); } },
    misslyckat: { text: 'Han tar yerban och försvinner med morgonbåten. Namnen han gav dig tillhör två döda och en häst.' } },
  { id: 'brevet', akt: 4, axel: 'bordet', namn: 'Brevet till Caxias', vid: ['caxias'], status: 'klar', moment: 'brevet', langd: 'ungefär fem minuter', med: ['gomez'],
    dyrt: 'Brevet kom fram, men det hade lästs på vägen, och Gómez fick svara för det.',
    kort: 'Smuggla in bevis på att armén är slagen, så att Caxias står starkare mot kejsaren som vill fortsätta.',
    svar: 'Ett pussel om tillit: vid varje led två möjliga bärare att iaktta en stund innan man väljer, och ett fel val märks först längre fram. Kapten Gómez bär det första ledet; hennes ärlighet är en styrka. Det får vara svårt, men ledtrådarna ska räcka för den som tittar noga. Byggt.',
    besok: { titel: 'Löjtnant Ocampos', plats: 'Han har ridit hela natten', figur: 'kepi', halsning: '¿Puedo hablar con franqueza?', halsningSv: 'Får jag tala fritt?',
      text: 'Det sägs att marskalk Caxias vill hem, och att kejsaren vill fortsätta tills ingen står upp. Jag har listor: stupade, sjuka, pojkar i för stora uniformer. Om de listorna når Caxias innan han reser kan han lägga dem på kejsarens bord. Någon måste bära dem genom linjerna.',
      ja: 'Skicka elitstyrkan med brevet', nej: 'Inte nu' },
    lyckat: { text: 'Brevet byter händer fyra gånger: en tvätterska, en fältpräst, en adjutant som låtsas att han inte ser. Den femte handen är marskalkens.', fn: function (S, not) { S.flag.brevet = true; not.push('Brevet har nått Caxias.'); } },
    misslyckat: { text: 'Kuriren grips vid den tredje posteringen. Listorna hamnar i en låda hos en officer som aldrig läser dem.' } },
  { id: 'sjukhuset', akt: 4, axel: 'folket', namn: 'Sjukhuset i Piribebuy', vid: ['piribebuy'], status: 'klar', moment: 'sjukhuset', langd: 'ungefär tio minuter',
    kort: 'Rojas och Bloom för ut de sårade innan staden stormas. Bloom bär ett litet barn, sammanbiten, med en tår i ögonvrån.',
    svar: 'Gómez plåstrar om barnen i ett minispel med bandage, där den som är tyst behöver hjälp först. Bloom och Takeda bär. Villalba rasar i köket och bryter ihop i Blooms famn, och sedan lyfter hon upp flickan i hörnet. Hon bär också ut en sårad brasiliansk fånge. Vid dörren ställer sig Rojas framför en brasiliansk förtrupp, som släpper förbi dem och ljuger för sitt befäl att sjukhuset var tomt. I det mildare slutet står flickan på perrongen. Styrningen på bakvägen, att spelaren håller kvar under omfamningen och fångens replik vid dörren är Claudes val och kan ändras. Se docs/SJUKHUSET.md. Byggt.',
    besok: { titel: 'Doña Isabel', plats: 'Sjukhuset i Piribebuy. Kanonerna hörs redan från väster', figur: 'sjal', halsning: 'Con todo respeto, señor.', halsningSv: 'Med all respekt, señor.',
      text: 'Här ligger hundratals sårade och sjuka, och staden håller inte en dag till. Jag har bårar men inga bärare, och en bakväg som blir lera när det regnar. Jag ber inte om soldater som kan slåss. Jag ber om några som kan bära.',
      ja: 'Skicka Rojas och Bloom', nej: 'Det finns ingen tid' },
    lyckat: { text: 'Ingen strid, ingen musik. Bara regnet, stegen i leran och kanonerna som kommer närmare. Rojas går först och visar vägen. Bloom bär ett litet barn i de händer som har knäckt ryggrader, sammanbiten, med en tår i ögonvrån som ingen låtsas se. När den sista båren är över åsen står han kvar en stund med tomma händer.', spelat: 'Före gryningen är den sista kärran över åsen. I Piribebuy står en lång lada med halmtak tom.', fn: function (S, not) { S.flag.sjukhus = true; poang(S, 'folk', 1, not, 'ingen blev kvar på sjukhuset'); } },
    misslyckat: { text: 'De hinner bära ut de flesta. Inte alla. Bloom säger ingenting på vägen tillbaka, och ingen frågar.' } }
];
// Elitstyrkan. Alla fem är alltid med; uppdragets "med" är de som bär det och får erfarenheten.
K.ELIT = { rojas: 'Teniente Rojas', villalba: 'Cabo Villalba', bloom: 'Sargento Bloom', gomez: 'Capitana Gómez', takeda: 'Takeda' };
// Personliga föremål från omvägar. De hjälper i ett senare uppdrag.
K.SAKER = {
  kikare: { namn: 'Förmannens kikare', agare: 'villalba', hjalper: 'krut', text: 'En mässingskikare från Entre Ríos. I den syns vakternas ronder vid krutförrådet från första stund.' },
  yerba: { namn: 'Tre säckar yerba från Cuyo', agare: 'rojas', hjalper: 'typen', text: 'Varelas folk skickade med dem. De tre första frågorna till typen i hamnen kostar inte soldaternas yerba.' },
  stubin: { namn: 'En rulle engelsk stubintråd', agare: 'bloom', hjalper: 'bron', text: 'Tagen ur förrådet i Tuyutí. Den brinner jämnt, så ögonblicket vid bron blir lättare att träffa.' },
  sigill: { namn: 'Tryckarens sigill', agare: 'gomez', hjalper: 'brevet', text: 'Ett litet blysigill från källaren i Asunción. Den som känner igen det är en vän: en av bärarna går att pröva.' },
  tobak: { namn: 'En pung svart tobak', agare: 'rojas', hjalper: 'pombero', text: 'Från lägerelden i Entre Ríos. Bra att ha om man möter någon som röker i mörkret.' }
};
var UPP = {};
K.UPPDRAG.forEach(function (u) { UPP[u.id] = u; });
K.uppdrag = function (id) { return UPP[id] || null; };

// Frågor som gäller hela spelet och inte en enskild nod
K.FRAGOR = [
  { svar: 'Dörrarnas svårighet: lagom svårt tills vidare. En uppmärksam spelare bör lyckas första gången ungefär: det mildare slutet 1869 en av tre, folket eller svärdet de sena åren en av tio, bordet 1866 en av tjugo, svärdet 1865 en av tjugo. Trösklarna är inte omräknade än och behöver speltestas av människor.' },
  { svar: 'Sparade poäng i slagen: ja. De poäng som annars räknas mot en dörr får läggas på ett slag för att göra det lättare, och räknas sedan inte längre mot dörren. Forskade tekniker i teknikträdet förbrukas inte, de finns kvar. Byggt: varje poäng ger 10 prestige, högst tre per slag.' },
  { svar: 'Storkartan finns kvar som överblick. Chile, Bolivia, Peru och Ecuador skiftar färg efter hur de står gentemot Paraguay och gentemot alliansen, så att man snabbt ser var diplomatin behöver resurser. Varje land som allierad kan ge olika fördelar, för något kanske trupper. Byggt: Bolivia ger trupper, Peru teknik, Chile prestige i slagen och Ecuador diplomati.' },
  { svar: 'Den nya diplomatin (AI-samtal i flera rundor) kommer in när Bordet får besök: man förhandlar själv med ett land och skickar sändebud till de andra, och resultatet syns som färger på storkartan. Samtalet med Mitre och Medlarna förblir egna stunder. Byggt, med färdiga repliker eller fritt samtal med AI.' },
  { svar: 'Elituppdragen får början, mål och ett av tre slut: lyckat, lyckat men dyrt (någon är skadad och svagare nästa gång) eller misslyckat (kriget går vidare). Ett moment får göras om men drar ner resultatet till dyrt. Alla i styrkan är alltid med, eftersom brevet till Caxias och sjukhuset behöver dem. Omvägar, extra tält och utforskande kan ge fler strider med erfarenhetspoäng som höjer färdigheterna, och personliga föremål som hjälper i senare uppdrag. Byggt.' },
  { svar: 'Knappen Hoppa över finns kvar för spelarna men måste förtjänas: den visas efter tre misslyckanden och ger det sämsta resultatet utan belöning. Ett moment man redan klarat får hoppas över fritt. Medan vi bygger finns den alltid. Byggt, och styrs av K.BYGGE i ft_krig.js.' },
  { svar: 'Det äldre slagläget (slag.html) och den äldre diplomatisidan städas bort när ersättarna fungerar och har provats. Först ska hela spelet bli ett. Om någon del senare är värd att bryta ut till något eget är en senare fråga. Inte gjort.' },
  { svar: 'Ett förlorat slag vid Curupayty öppnar en egen gren med två vägar. Antingen rycker fienden fram mycket snabbt och kriget är förlorat redan 1867. Eller, om man har brytt sig om folket och samlat Folkets stöd, reser sig folket, och tillsammans med demokratirörelsen får man chansen att övertyga López att lämna ifrån sig makten. Byggt: Linjen brister, Resningen och två nya dörrar.' },
  { svar: 'Besökarna och uppdragsgivarna får röster: spanska med svensk text, och de skrivs in i röstmanuset. Shamanen talar guaraní, med svensk text och spansk text under. Byggt för uppdragsgivarna, samtalen, duellen och momentens inledningar. Pulsens besökare är inte inspelade än.' },
  { svar: 'Omspel: spelet ska vara svårt, så ett slag får ett enda försök. Sparfunktionen tas upp senare: hård men rättvis, så att man vill spela vidare även efter en förlust och inte avinstallerar i ilska. Byggt så långt: ett försök per slag på kartan. Sparningen är byggd: man får spara, under vilket namn som helst och hur många gånger som helst, när ett elituppdrag har tagit slut och före ett slag om lägret är väl lagt. Annars inte.' }
];

// ═════════ Tillståndet ═════════
K.nytt = function () {
  return { v: 1, pos: 'prolog', steg: 0, logg: [], res: {}, val: {}, flag: {}, upp: {}, bonus: { teknik: 0, dipl: 0, folk: 0 }, lage: 0, slut: null, senast: [], rapp: {}, mot: { egen: 0, fiende: 0 }, arg: [], mom: {}, tunn: 0, fors: {}, insats: {}, elit: { xp: {}, saker: [], skadad: null } };
};
// ext = det som kommer utifrån: Pulsens steg, forskning och fördrag.
// { svard, bordet, folket, ordning: [axlar], tekKrig, tekFolk, fordrag, bolivia }
K.sparat = function (S, ext) {
  ext = ext || {};
  return {
    teknik: (ext.svard || 0) + S.bonus.teknik + Math.min(4, ext.tekKrig || 0) + (ext.allierade && ext.allierade.peru ? 1 : 0),
    dipl: (ext.bordet || 0) + S.bonus.dipl + 2 * Math.min(3, ext.fordrag || 0) + (ext.allierade && ext.allierade.ecuador ? 1 : 0),
    folk: (ext.folket || 0) + S.bonus.folk + Math.min(2, Math.floor((ext.tekFolk || 0) / 2))
  };
};
K.laga = function (S) { if (!S.mot) S.mot = { egen: 0, fiende: 0 }; if (!S.arg) S.arg = []; if (!S.mom) S.mom = {}; if (!S.tunn) S.tunn = 0; if (!S.rapp) S.rapp = {}; if (!S.fors) S.fors = {}; if (!S.insats) S.insats = {}; if (!S.elit) S.elit = { xp: {}, saker: [], skadad: null }; return S; };
function xav(S, ext) { ext = ext || {}; return { sp: K.sparat(S, ext), bolivia: !!ext.bolivia, allaFyra: !!ext.allaFyra, ordning: ext.ordning || [] }; }
K.nu = function (S) { return NOD[S.pos]; };
K.status = function (n) {
  if (n.status) return n.status;
  if (n.typ === 'slag' || n.typ === 'moment') return n.spel ? 'klar' : 'skiss';
  return 'klar';
};
K.spelbar = function (n) { return !!n.spel; };
// De utfall spelaren kan välja mellan när en nod avgörs utan att spelas
K.utfall = function (n) {
  if (n.utfall) return n.utfall;
  return ['lysande', 'seger', 'taktisk', 'nederlag'].map(function (g) { return { g: g, t: K.GRAD[g], hist: n.hist === g }; });
};
K.alternativ = function (S, ext) {
  var n = K.nu(S), x = xav(S, ext);
  if (!n || n.typ !== 'val') return [];
  return n.val.map(function (v) {
    var oppen = !v.krav || !!v.krav(S, x);
    return { id: v.id, text: v.text, hjalp: v.hjalp, oppen: oppen, krav: oppen || !v.kravText ? '' : (typeof v.kravText === 'function' ? v.kravText(S, x) : v.kravText) };
  });
};
// Vad noden kräver av sparade poäng för att en seger ska öppna dörren (visas i förväg)
K.kravNu = function (S, ext) {
  var n = K.nu(S); if (!n || !n.krav) return null;
  var sp = K.sparat(S, ext);
  return { text: n.krav.text + ' ' + n.krav.n + ' (du har ' + sp[n.krav.slag] + ').', ok: sp[n.krav.slag] >= n.krav.n };
};
function ga(S, id) {
  var m = NOD[id]; if (!m) throw new Error('Okänd nod: ' + id);
  S.pos = id;
  if (m.typ === 'dorr') S.slut = { typ: m.slut, ar: m.ar, dorr: id, exil: m.slut === 'historia' && !!S.flag.exil, sjukhus: !!S.flag.sjukhus, tidigt: !!m.tidigt };
}
// Avgör noden som står på tur. grad = betyget (slag, moment, samtal) eller null (scen).
K.avgor = function (S, grad, ext) {
  var n = K.nu(S), not = [];
  if (!n || S.slut) return not;
  if (n.typ === 'val' || n.typ === 'dorr') throw new Error('Noden ' + n.id + ' avgörs inte med betyg');
  if (n.typ === 'scen') grad = null;
  else if (!(grad in RANG)) throw new Error('Okänt betyg: ' + grad);
  if (grad && n.typ === 'slag' && S.tunn) S.tunn = 0;
  if (grad) {
    S.res[n.id] = grad;
    if (!n.lageFri) {
      if (n.hyp) { if (sg(grad)) flyttaLage(S, 1, not, 'Ett slag som aldrig ägde rum, och du vann det.'); }
      else if (n.hist) {
        var d = RANG[grad] - RANG[n.hist];
        if (d > 0) flyttaLage(S, 1, not, 'Det gick bättre än i historien.');
        else if (d < 0) flyttaLage(S, -1, not, 'Det gick sämre än i historien.');
      }
    }
  }
  if (n.efter) n.efter(S, grad, xav(S, ext), not);
  var till = n.till(S, grad, xav(S, ext), not);
  S.logg.push({ id: n.id, grad: grad, not: not.slice() });
  S.steg++; delete S.rapp[n.id];
  ga(S, till);
  S.senast = not;
  return not;
};
K.valj = function (S, valId, ext) {
  var n = K.nu(S), x = xav(S, ext), not = [];
  if (!n || n.typ !== 'val') throw new Error('Inget vägval här');
  var v = n.val.filter(function (a) { return a.id === valId; })[0];
  if (!v) throw new Error('Okänt val: ' + valId);
  if (v.krav && !v.krav(S, x)) throw new Error('Valet är inte öppet: ' + valId);
  S.val[n.id] = valId;
  if (v.gor) v.gor(S, x, not);
  var till = typeof v.till === 'function' ? v.till(S, x, not) : v.till;
  S.logg.push({ id: n.id, val: valId, valText: v.text, not: not.slice() });
  S.steg++;
  ga(S, till);
  S.senast = not;
  return v;
};
// Ett spelat moment rapporterar sitt betyg. Det bästa försöket räknas när spelaren går vidare.
K.rapport = function (S, id, grad) {
  if (S.slut || S.pos !== id || !(grad in RANG)) return false;
  K.laga(S);
  if (K.ettForsok(NOD[id]) && S.rapp[id]) return false;        // slaget är redan utkämpat
  if (grad === 'nederlag') S.fors[id] = (S.fors[id] || 0) + 1;
  if (!S.rapp[id] || RANG[grad] > RANG[S.rapp[id]]) S.rapp[id] = grad;
  return true;
};
// Ett slag på kartan får ett enda försök i kriget. Momenten får göras om, och det bästa försöket räknas.
K.ettForsok = function (n) { return !!n && n.spel === 'slag'; };
K.misslyckat = function (S, id, n) { K.laga(S); S.fors[id] = (S.fors[id] || 0) + (n == null ? 1 : n); };

// ═════════ Hoppa över ═════════
// Medan spelet byggs går allt att hoppa över. Sedan måste knappen förtjänas: den visas efter tre
// misslyckanden och ger då det sämsta resultatet. Ett moment man redan har klarat hoppas över fritt.
K.BYGGE = true;
K.HOPPA_EFTER = 3;
K.samst = function (n) { var u = K.utfall(n); return u[u.length - 1].g; };
K.hoppa = function (S, klarat) {
  var n = K.nu(S); K.laga(S);
  if (!n || S.slut || n.typ === 'val' || n.typ === 'dorr') return { far: false };
  if (K.BYGGE) return { far: true, typ: 'bygge' };
  var k = klarat && (klarat[n.spel || n.id] || klarat[n.id]);
  if (k) return { far: true, typ: 'klarat', grad: k };
  var f = S.fors[n.id] || 0;
  if (f >= K.HOPPA_EFTER) return { far: true, typ: 'tre', grad: K.samst(n) };
  return { far: false, kvar: K.HOPPA_EFTER - f };
};

// ═════════ Rätten att spara ═════════
// Det finns två tillfällen då kriget får sparas, under vilket namn som helst och hur många gånger som helst:
// när ett elituppdrag har tagit slut, och före ett slag om lägret är väl lagt. Rätten gäller tills kriget går vidare.
K.LAGER_KRAV = 4;                 // så många av de fem måtten (feber, mässling, dysenteri, vila, säkerhet) måste hålla
// B = bedömningen från marschens lägerplanering (FT.M.bedom), L = det som placerades
K.lagerBetyg = function (B, L) {
  L = L || []; function har(t) { return L.some(function (x) { return x.typ === t; }); }
  var matt = [['Feber', B.feber <= 0.8], ['Mässling', B.mass <= 0.62], ['Dysenteri', B.dys <= 1.1], ['Vila', B.vila >= 0.6], ['Säkerhet', B.sak >= 0.5]];
  var n = matt.filter(function (m) { return m[1]; }).length, forsok = har('lat') && har('vat') && har('kok');
  return { n: n, av: matt.length, matt: matt, forsok: forsok, godkant: forsok && n >= K.LAGER_KRAV };
};
K.kanSlaLager = function (S) { var n = K.nu(S); K.laga(S); return !!n && !S.slut && n.typ === 'slag' && n.spel === 'slag' && !S.rapp[n.id]; };
K.lagerKlart = function (S, betyg) {
  if (!K.kanSlaLager(S)) return false;
  S.lager = { pos: S.pos, n: betyg.n, av: betyg.av, godkant: !!betyg.godkant };
  if (betyg.godkant) S.spar = { typ: 'lager', steg: S.steg, vad: 'Lägret före ' + K.info(S.pos).namn };
  return !!betyg.godkant;
};
K.lagerNu = function (S) { return S.lager && S.lager.pos === S.pos ? S.lager : null; };
K.farSpara = function (S) {
  var r = S.spar; if (!r || S.slut || r.steg !== S.steg) return null;
  if (r.typ === 'lager' && S.rapp && S.rapp[S.pos]) return null;      // slaget är redan utkämpat
  return r;
};

// ═════════ Sparade poäng på ett slag ═════════
// De poäng som annars räknas mot en dörr får läggas på slaget som står på tur. Varje poäng ger prestige,
// och den räknas sedan inte längre mot dörren. Forskad teknik förbrukas inte: den finns kvar i teknikträdet.
K.INSATS_PRESTIGE = 10; K.INSATS_MEST = 3;
K.insatsNu = function (S) { K.laga(S); return S.insats[S.pos] || 0; };
K.kanSatsa = function (S, slag, ext) {
  var n = K.nu(S); K.laga(S);
  return !!n && !S.slut && n.typ === 'slag' && n.spel === 'slag' && !S.rapp[n.id] && K.insatsNu(S) < K.INSATS_MEST && K.sparat(S, ext)[slag] >= 1;
};
K.satsa = function (S, slag, ext) {
  if (!K.kanSatsa(S, slag, ext)) return false;
  S.bonus[slag]--; S.insats[S.pos] = K.insatsNu(S) + 1;
  return true;
};
K.vantar = function (S) { return S.rapp[S.pos] || null; };
K.momData = function (S, id, data) { K.laga(S); if (S.slut || S.pos !== id) return false; S.mom[id] = data; return true; };
K.motiv = motiv;
// Vart leder ett visst betyg? (ändrar inget, används för att visa följden i förväg)
K.titta = function (S, grad, ext) {
  var C = JSON.parse(JSON.stringify(S)); K.avgor(C, grad, ext);
  var n = NOD[C.pos]; return { id: C.pos, namn: K.info(C.pos).namn, hyp: !!n.hyp, dorr: n.typ === 'dorr' };
};

// Uppdragen
function us(S, id) { return S.upp[id] || (S.upp[id] = { erbjuden: 0, svar: null, utfall: null, steg: -1 }); }
K.uppdragNu = function (S, ext) {
  if (S.slut) return null;
  var ordning = (ext && ext.ordning) || [];
  var kand = K.UPPDRAG.filter(function (u) {
    if (u.vid.indexOf(S.pos) < 0) return false;
    var t = S.upp[u.id];
    return !t || (t.svar !== 'ja' && t.erbjuden < 2 && t.steg !== S.steg);
  });
  if (!kand.length) return null;
  kand.sort(function (a, b) { var ia = ordning.indexOf(a.axel), ib = ordning.indexOf(b.axel); return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib); });
  return kand[0];
};
K.uppdragVisat = function (S, id) { var t = us(S, id); t.erbjuden++; t.steg = S.steg; };
K.uppdragSvar = function (S, id, ja) { us(S, id).svar = ja ? 'ja' : 'nej'; };
// utfall: 'lyckat', 'dyrt' (lyckat, men någon är skadad och svagare nästa gång) eller 'misslyckat'.
// true och false går också bra. data: { saker: [id], xp: n } från omvägar i uppdraget.
K.uppdragUtfall = function (S, id, utfall, data) {
  var u = UPP[id], t = us(S, id), not = [], E = K.laga(S).elit;
  if (utfall === true) utfall = 'lyckat'; else if (!utfall) utfall = 'misslyckat';
  t.svar = 'ja'; t.utfall = utfall; delete t.aktiv;
  S.spar = { typ: 'uppdrag', steg: S.steg, vad: u.namn };                 // ett avslutat elituppdrag ger rätt att spara
  var lakt = E.skadad; E.skadad = null;                      // den som var skadad har hunnit läka till nästa gång
  if (utfall !== 'misslyckat' && u.lyckat.fn) u.lyckat.fn(S, not, data);
  if (utfall !== 'misslyckat') (u.med || ['rojas']).forEach(function (v) { E.xp[v] = (E.xp[v] || 0) + (utfall === 'lyckat' ? 2 : 1) + ((data && data.xp) || 0); });
  if (utfall === 'dyrt') { var v = (data && data.skadad) || (u.med || ['rojas'])[0]; E.skadad = v; not.push(K.ELIT[v] + ' är skadad och blir inte sig själv förrän efter nästa uppdrag.'); }
  else if (lakt) not.push(K.ELIT[lakt] + ' är på benen igen.');
  if (data && data.saker) data.saker.forEach(function (sk) { if (K.SAKER[sk] && E.saker.indexOf(sk) < 0) { E.saker.push(sk); not.push('Ni tog med er något: ' + K.SAKER[sk].namn.toLowerCase() + '.'); } });
  S.logg.push({ upp: id, lyckat: utfall !== 'misslyckat', utfall: utfall, not: not.slice() });
  return not;
};
// Betyget i ett spelat uppdrag blir ett av de tre sluten
K.uppdragSlut = function (grad) { return grad === 'nederlag' || !grad ? 'misslyckat' : grad === 'taktisk' ? 'dyrt' : 'lyckat'; };
// Det ett uppdrag får veta om styrkan: färdighet (1–3) för var och en, vem som är skadad och vad de bär med sig
K.elitNu = function (S) {
  var E = K.laga(S).elit, niva = {};
  Object.keys(K.ELIT).forEach(function (v) { niva[v] = Math.min(3, 1 + Math.floor((E.xp[v] || 0) / 3)); });
  return { niva: niva, skadad: E.skadad, saker: E.saker.slice(), xp: JSON.parse(JSON.stringify(E.xp)) };
};
K.uppdragLage = function (S, id) { return S.upp[id] || null; };
// Ett uppdrag som har visats eller antagits men inte fått något utfall, till exempel om sidan
// laddades om mitt i. lage: 'fraga' (visa kortet igen) eller 'genomfor' (antaget, utfall saknas).
K.uppdragPagar = function (S) {
  if (S.slut) return null;
  for (var i = 0; i < K.UPPDRAG.length; i++) {
    var u = K.UPPDRAG[i], t = S.upp[u.id];
    if (!t) continue;
    if (t.svar === 'ja' && !t.utfall) return { u: u, lage: 'genomfor' };
    if (!t.svar && t.erbjuden > 0 && t.steg === S.steg && u.vid.indexOf(S.pos) >= 0) return { u: u, lage: 'fraga' };
  }
  return null;
};
// Månad och år för en nod, till exempel "december 1864"
var MANAD = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
K.manad = function (n) { return n && n.ym ? MANAD[n.ym[1] - 1] + ' ' + n.ym[0] : ''; };

// Krönikan: mindre händelser som inte spelas men nämns på vägen
K.fore = function (n) { return n.fore || []; };

// Uppgifter om en nod för skärmen: namn, datum och en kort text. Äldre texter hämtas ur FT.KAMPANJ.
var gamla = null;
function gammal(id) {
  if (!gamla) { gamla = {}; (FT.KAMPANJ || []).forEach(function (d) { d.noder.forEach(function (n) { gamla[n.id] = n; }); }); }
  return gamla[id] || null;
}
K.info = function (id) {
  var n = NOD[id], g = gammal(id), sc = (FT.SCEN && FT.SCEN[id]) || null;
  if (!n) return g ? { namn: g.namn, datum: g.datum || '', kort: g.text || '' } : { namn: id, datum: '', kort: '' };
  return { namn: n.namn || (sc && sc.namn) || (g && g.namn) || id, datum: n.datum || (sc && sc.datum) || (g && g.datum) || '', kort: n.kort || (g && g.text) || (sc && (sc.kort || sc.hist)) || '' };
};
K.text = function (n) { return typeof n.text === 'function' ? n.text() : (n.text || []); };
K.tal = function (n) { if (typeof n.tal === 'function') return n.tal(); return K.text(n).map(function (t, i) { return 'krig_' + n.id + '_' + (i + 1); }); };

// Allt som är oklart, samlat (för spelet och för docs/KRIGETS_TRAD.md)
function fragor() {
  var ut = [];
  N.forEach(function (n) { if (n.oklart || n.svar) ut.push({ var: 'Akt ' + K.AKTER[n.akt].nr + ': ' + K.info(n.id).namn, fraga: n.oklart, id: n.id, klar: !n.oklart, svar: n.svar }); });
  K.UPPDRAG.forEach(function (u) { if (u.oklart || u.svar) ut.push({ var: 'Uppdrag: ' + u.namn, fraga: u.oklart, id: u.id, klar: !u.oklart, svar: u.svar }); });
  K.SLUTORDNING.forEach(function (k) { var sl = K.SLUT[k]; if (sl.oklart || sl.svar) ut.push({ var: 'Slut: ' + sl.namn, fraga: sl.oklart, id: k, klar: !sl.oklart, svar: sl.svar }); });
  K.FRAGOR.forEach(function (f, i) { ut.push({ var: 'Hela spelet', fraga: f.svar ? null : f, id: 'fraga' + (i + 1), klar: !!f.svar, svar: f.svar }); });
  // Numren ligger fast även när en fråga har fått sitt svar, så att de stämmer med tavlan
  ut.forEach(function (o, i) { o.nr = i + 1; });
  return ut;
}
K.oklart = function () { return fragor().filter(function (o) { return !o.klar; }); };
K.bestamt = function () { return fragor().filter(function (o) { return o.klar; }); };

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
