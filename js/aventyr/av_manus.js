/* Åskstenen – allt som sägs och står. Texten ligger här, så att den är lätt att ändra. */
(function () {
'use strict';
var AV = window.AV;
AV.VEM = {
  rojas: { namn: 'Teniente Rojas', bild: 'portraits/elite/rojas.jpg' },
  bloom: { namn: 'Sargento Bloom', bild: 'portraits/elite/bloom.jpg' },
  gomez: { namn: 'Capitana Gómez', bild: 'portraits/elite/gomez.jpg' },
  villalba: { namn: 'Cabo Villalba', bild: 'portraits/elite/villalba.jpg' },
  arandu: { namn: 'Payé Arandú', bild: 'portraits/elite/arandu.jpg' },
  takeda: { namn: 'Sensei Takeda', bild: 'portraits/takeda.jpg' },
  capitao: { namn: 'Capitão Duarte' }, rost: { namn: Txt('En röst i mörkret') }, soldat: { namn: Txt('Brasiliansk jägare') }
};
var MA = AV.MANUS = {
  start: Txt('Tupãs åsksten ligger i ett hus av sten norr om Río Apa. Mellan er och den finns en flod, en skog, ett brasilianskt jägarläger och några som har legat begravda i trehundra år och inte trivs med det.'),
  flod: [
    ['rojas', Txt('Río Apa. På andra sidan ligger Mato Grosso, och någonstans i det ligger Tamóis tempel.')],
    ['villalba', Txt('Och mellan oss och det ligger ett tjugotal kajmaner. Jag räknade ögonen och delade med två.')],
    ['rojas', Txt('Någon får simma över med repet och knyta fast det, så går vi andra armgång. Jag hade gärna gått själv, men jag kan inte simma.')],
    ['bloom', Txt('Jag kan. Rakt ner.')],
    ['arandu', Txt('Floden är släkt med min hustru. Vi talar inte med varandra.')],
    ['takeda', Txt('Jag bär saken.')],
    ['rojas', Txt('Vilken sak?')],
    ['takeda', Txt('Saken. Från Japan. Den får inte bli blöt.')],
    ['gomez', Txt('Jag är er läkare. Blir jag biten finns det ingen här som kan sy ihop mig.')],
    ['rojas', Txt('Då rekommenderar jag att ni inte blir biten, min kapten.')],
    ['gomez', Txt('Ge mig repet. Och min kniv.')],
    ['villalba', Txt('Det där är ingen kniv. Det är ett svärd med dåligt självförtroende.')]
  ],
  flodRop: {
    kajV: [Txt('Ögon till vänster! Dyk under den!'), Txt('Kajman till vänster! Ner med er!')], kajH: [Txt('Ögon till höger! Dyk under den!'), Txt('Kajman till höger! Ner med er!')], kajF: [Txt('Kajman rakt fram! Dyk!'), Txt('Rakt fram! Den ligger vid ytan, så gå under!')],
    pirV: [Txt('Vattnet kokar till vänster. Pirajer! Håll höger!')], pirH: [Txt('Vattnet kokar till höger. Pirajer! Håll vänster!')], pirF: [Txt('Fåglarna cirklar rakt fram! Pirajer! Simma runt!')],
    stockV: [Txt('Stock från vänster! Dyk!')], sten: [Txt('Bakom stenen är det lugnt. Hämta andan där!')], grepp: [Txt('HUGG! HUGG DEN PÅ NOSEN!')], fri: [Txt('Den simmar hem och klagar!'), Txt('Bra! Den kommer att tänka på er länge!')], luft: [Txt('Hon behöver luft!')], blod: [Txt('Ni blöder! Pirajerna känner det!')], halv: [Txt('Halvvägs! Det är här floden är som argast!')], nara: [Txt('Nästan framme! Trädet lutar åt er!')]
  },
  over: [
    ['gomez', Txt('Repet sitter! Kom, en i taget!')],
    ['villalba', Txt('Titta inte ner, Bloom.')],
    ['bloom', Txt('Jag tittar inte ner. Något där nere tittar upp.')],
    ['takeda', Txt('Saken är torr.')]
  ],
  flodDod: { kaj: Txt('Kniven räckte långt, men inte hela vägen. Bloom drog in repet, och Gómez satt i andra änden, svor och krävde ett nytt försök.'), pir: Txt('Pirajerna var sexhundra och Gómez var en. De andra drog henne i land i repet medan hon höll föredrag om sårvård.'), luft: Txt('Luften tog slut mitt under en kajman. De andra halade in Gómez som en fisk, och hon var inte tacksam.'), stock: Txt('En drivande stock vann på poäng. De andra halade in Gómez i repet.') },
  djungel: [
    ['arandu', 'Härifrån går vi dit skogen låter oss gå. Tamóis märken sitter i träden. Tre jack, alltid på högra sidan.'],
    ['bloom', 'Det är väldigt tyst.'],
    ['arandu', 'Skogen är bara tyst när någon annan jagar.'],
    ['rojas', 'Jag går först. Håll ihop, och ingen skjuter på något som är sött.']
  ],
  djungelRop: { lian: ['arandu', 'Lianer. Macheten, löjtnant. Hugg er igenom.'], marke: ['arandu', 'Tre jack. Vi går rätt.'], tyst: ['villalba', 'Det rörde sig något. Stort. Det går på två ben.'], ava: ['arandu', 'Jaguareté-avá! Människojaguaren! Sikta på bröstet!'], avaDod: ['bloom', 'Den var inte söt.'], ras: ['rojas', 'Marken ger vika! Håll i er!'], ras2: ['villalba', 'Det finns ingenting att hålla i!'] },
  djungelDod: 'Människojaguaren tog Rojas bakifrån. De andra bar honom till en källa, och han påstår att han bara vilade.',
  lager: [
    ['soldat', 'Meu Deus.'],
    ['rojas', 'Buenas noches. Vi söker ett tempel.']
  ],
  lagerRop: { strid: ['villalba', 'Jägarbataljonen! De är riktigt bra! Ta skydd!'], tunna: ['villalba', 'Kruttunnorna! Skjut på kruttunnorna!'], kapten: ['bloom', 'Officeren vid stora tältet! Den med sabeln!'], vagn: ['bloom', 'Grinden är låst. Jag tar deras krutvagn och knuffar dit den. Täck mig!'], vagn2: ['gomez', 'De kommer från båda sidorna! Skydda Bloom!'], framme: ['bloom', 'Den står vid grinden! Alla bakåt! SKJUT PÅ VAGNEN!'], nara: ['gomez', 'Längre bort! Gå längre bort från vagnen!'], bom: ['takeda', 'Grinden är öppen.'], lagtLiv: ['gomez', 'Rojas! Skydda er en stund, så stoppar ni blödningen!'] },
  lagerEfter: [
    ['capitao', 'Nog. Mina pojkar har fått nog.'],
    ['rojas', 'Då har vi samma åsikt, kapten.'],
    ['gomez', 'Lägg er ner, den där axeln måste sys. Ni också. Och ni där borta, sluta blöda på mina förband.'],
    ['capitao', 'Ni skjuter oss först och lagar oss sedan?'],
    ['gomez', 'Jag hade gärna börjat i andra änden.'],
    ['capitao', 'Templet ligger där uppe. Vi skickade in tolv man i förrgår. Vi har slutat vänta.']
  ],
  lagerDod: 'Jägarna var fler, och de sköt bra. De andra släpade Rojas i skydd och väntade ut natten.',
  tempel: [
    ['arandu', 'Huset är äldre än spanjorerna. De som kom för att ta stenen ligger kvar där inne.'],
    ['rojas', 'Ligger är bra.'],
    ['arandu', 'Jag sa inte att de låg stilla.']
  ],
  tempelRop: { port: ['bloom', 'Porten! Rojas! Den går inte att rubba!'], port2: ['arandu', 'Vi hittar en annan väg in! Sök upp solen och månen, de öppnar den stora dörren!'], forsta: ['rojas', 'Buenas noches. Nej. Nej, ligg kvar.'], spjut: ['rojas', 'Hål i golvet. Hål brukar betyda något.'], bossa: ['rojas', 'Blooms elefantbössa har en släkting. Tack så mycket.'], fyllt: ['rojas', 'Självklart. Allihop samtidigt.'], sol: ['rojas', 'Solen. En kvar.'], mane: ['rojas', 'Månen. En kvar.'], bada: ['rojas', 'Sol och måne. Nu till den stora dörren.'], last: ['rojas', 'Två fördjupningar i dörren. En rund, en som en skära.'], hopp: ['rojas', 'Det där lät som ett helt kompani som reser sig.'], kapten: ['rojas', 'Den där var någon viktig. Förut.'], dorr: ['rojas', 'Den öppnar sig.'] },
  tempelDod: 'De döda har tålamod. De andra bröt sig in genom taket, bar ut Rojas och frågade inget.',
  final: [
    ['rojas', 'Altaret är tomt. Någon har tagit åskstenen och lämnat en fimp.'],
    ['arandu', 'Rök. Tobak. Och fotspår som går baklänges. Jag vet vem som har varit här.'],
    ['villalba', 'Vi har sällskap först. De sista jägarna har följt våra spår hela vägen.'],
    ['bloom', 'Och golvet rör på sig.'],
    ['takeda', 'Jag håller i saken.'],
    ['rojas', 'Rummet är för trångt för sex. En av oss går fram. De andra håller dörren.']
  ],
  beratta: [
    'De sista jägarna hinner fram till altaret samtidigt som golvet öppnar sig. Conquistadorerna klättrar upp, och de har inte ätit på trehundra år. Efter det är det ingen som minns ordningen riktigt.',
    'När dammet lägger sig sitter en liten luden man på altaret med hatten i nacken och en cigarr i mungipan. Runt halsen hänger Tupãs åsksten. Han letar efter sin caña, och han är inte på humör.',
    'Då harklar sig Takeda. ”Saken”, säger han, och räcker fram flaskan. El Pombero dricker, blundar länge och tar av sig stenen. Den mullrar ändå bara och väcker honom.'
  ],
  // Lägerelden. Närstriden vid altaret spelas inte som om den händer: den är det som elitstyrkan berättar
  // om kvällen, och elitsoldater skryter. Skaparens idé. skryt står under porträttet när man väljer berättare,
  // borjan sägs innan striden börjar, slut när den är över, och sist avslutar oavsett vem som berättade.
  eld: {
    rubrik: 'Vem får berätta?',
    text: ['Samma natt, en halv dagsmarsch från templet. Åskstenen ligger inlindad i Rojas poncho, och alla sex vill berätta hur de fick den.', 'Det som följer är skryt vid en lägereld: tecknat splatter, svordomar och svart humor. Ingenting av det behöver ha hänt. Det är inget för barn.'],
    intro: [
      ['villalba', 'Stenen är varm. Den ligger i ponchon och spinner som en katt.'],
      ['gomez', 'I morgon ska en av oss rapportera hur vi fick den. Det är bäst att vi kommer överens om vad som hände.'],
      ['rojas', 'Det är enkelt. Jag berättar.'],
      ['arandu', 'Alla berättar. Sedan väljer vi den som ljuger minst.'],
      ['bloom', 'Jag var där.'],
      ['takeda', 'Sake.']
    ],
    skryt: { rojas: 'Det var fyrtio. Minst.', bloom: 'Tre ord. Resten med nävarna.', gomez: 'Berättar det som en obduktion.', villalba: 'Minst av alla, och värst.', arandu: 'Andarna gjorde det mesta.', takeda: 'Ett hugg. Sedan te.' },
    borjan: {
      rojas: [['rojas', 'Altaret var tomt, och in genom dörren kom fyrtio jägare. Jag bad de andra hålla dörren. Det behövdes inte.'], ['gomez', 'Fyrtio.'], ['rojas', 'Jag räknade dem efteråt. Det tog en stund.']],
      bloom: [['bloom', 'De kom. Jag slog.'], ['rojas', 'Du får gärna breda ut dig lite.'], ['bloom', 'De döda kom. Jag slog dem också.']],
      gomez: [['gomez', 'Jag gick fram ensam, eftersom jag är den enda här som vet var det gör ont. Den förste fick en diagnos. Den andre fick en remiss.'], ['rojas', 'Och conquistadorerna?'], ['gomez', 'Avlidna vid ankomsten. Jag lät dem avlida en gång till, för säkerhets skull.']],
      villalba: [['villalba', 'Jag är minst, så de såg mig aldrig komma. Det sista den förste jägaren såg var mitt knä.'], ['rojas', 'Och sedan fick du syn på El Pombero.'], ['villalba', 'Sedan slogs jag med El Pombero. Det är hela historien, Rojas.']],
      arandu: [['arandu', 'Jag bad andarna om hjälp, och de skickade en jaguar. Resten gjorde den.'], ['villalba', 'Jag såg ingen jaguar.'], ['arandu', 'Den såg dig. Den tyckte att du såg hungrig ut, och lät dig vara.']],
      takeda: [['takeda', 'Jag gick fram. Ett hugg. Sedan drack vi te.'], ['rojas', 'Vi drack inget te.'], ['takeda', 'Ni drack inget te.']]
    },
    slut: {
      rojas: [['gomez', 'Det var två jägare, Rojas.'], ['rojas', 'Två som slogs som fyrtio. Det är så man räknar.'], ['villalba', 'Och kanonen? Inne i ett tempel?'], ['rojas', 'Den stod där.']],
      bloom: [['villalba', 'Och den lille ludne?'], ['bloom', 'Honom slog jag sist.']],
      gomez: [['bloom', 'Sprutan.'], ['gomez', 'Sprutan var precis så stor. Jag är läkare. Jag överdriver inte mått.']],
      villalba: [['rojas', 'Det var en vacker dikt, Villalba.'], ['villalba', 'Sov med ett öga öppet i natt.']],
      arandu: [['gomez', 'Jag har lappat ihop folk i tjugo år. Sådana sår gör ingen jaguar.'], ['arandu', 'Nej. Det var en ande.']],
      takeda: [['rojas', 'Och stenen? Hur fick vi själva stenen?'], ['takeda', 'Sake.']]
    },
    sist: [['arandu', 'Stenen bytte vi mot Takedas sake. Det är det enda sanna som har sagts i kväll.'], ['gomez', 'I rapporten skriver jag att vi fick den i gåva.'], ['rojas', 'Skriv fyrtio jägare.']],
    rad: 'Vid lägerelden: {namn} berättar',
    sant: 'Hoppa över skrytet: säg bara hur det gick',
    paus: 'Paus i berättelsen', om: 'Börja om berättelsen', byt: 'Låt någon annan berätta'
  },
  slutRubrik: 'Åskstenen är er',
  slut: [
    'El Pombero sitter kvar på altaret med sakeflaskan mellan knäna och nynnar. Han vinkar inte, men han kastar inget efter er heller.',
    'Tupãs åsksten är tyngre än den ser ut. Rojas lindar in den i sin poncho. Ute har regnet slutat, och långt borta, åt Humaitá till, mullrar det som om något har vaknat och är på gott humör.'
  ]
};
// Alla repliker som en lista med fasta id, för röstmanuset (tts/exportera.js) och för uppspelningen
var karta = null;
MA.allaRepliker = function () {
  var ut = [], sett = {}; function lagg(scen, id, vem, text) { if (sett[text]) return; sett[text] = 1; ut.push({ id: 'ask_' + id, scen: 'Åskstenen: ' + scen, vem: vem, text: text }); }
  [['flod', 'Floden'], ['over', 'Floden'], ['djungel', 'Djungeln'], ['lager', 'Lägret'], ['lagerEfter', 'Lägret'], ['tempel', 'Templet'], ['final', 'Vid altaret']].forEach(function (g) { MA[g[0]].forEach(function (r, i) { lagg(g[1], g[0].toLowerCase() + '_' + (i < 9 ? '0' : '') + (i + 1), r[0], r[1]); }); });
  Object.keys(MA.flodRop).forEach(function (k) { MA.flodRop[k].forEach(function (t, i) { lagg('Floden, rop', 'rop_' + k.toLowerCase() + '_' + (i + 1), MA.flodVem(k), t); }); });
  [['djungelRop', 'Djungeln, rop'], ['lagerRop', 'Lägret, rop'], ['tempelRop', 'Templet, rop']].forEach(function (g) { Object.keys(MA[g[0]]).forEach(function (k) { lagg(g[1], g[0].replace('Rop', '').toLowerCase() + '_rop_' + k.toLowerCase(), MA[g[0]][k][0], MA[g[0]][k][1]); }); });
  // lägerelden
  var E = MA.eld; E.intro.forEach(function (r, i) { lagg('Lägerelden', 'eld_intro_' + (i + 1), r[0], r[1]); });
  Object.keys(E.borjan).forEach(function (k) { E.borjan[k].forEach(function (r, i) { lagg('Lägerelden, ' + k + ' berättar', 'eld_' + k + '_b' + (i + 1), r[0], r[1]); }); E.slut[k].forEach(function (r, i) { lagg('Lägerelden, efter ' + k, 'eld_' + k + '_s' + (i + 1), r[0], r[1]); }); });
  E.sist.forEach(function (r, i) { lagg('Lägerelden', 'eld_sist_' + (i + 1), r[0], r[1]); });
  return ut;
};
MA.flodVem = function (k) { return /^fri/.test(k) || k === 'luft' ? 'bloom' : /^pir|blod/.test(k) ? 'arandu' : k === 'sten' || k === 'nara' ? 'rojas' : k === 'halv' ? 'takeda' : 'villalba'; };
MA.tal = function (text) { if (!karta) { karta = {}; MA.allaRepliker().forEach(function (r) { karta[r.text] = r.id; }); } return karta[text] || null; };
})();
