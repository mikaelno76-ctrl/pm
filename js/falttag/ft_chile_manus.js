/* Fälttåget – resan till Chile, manuset (ft_chile_manus.js).

   April 1864, sju månader före kriget. Spelaren rider över Anderna med elitstyrkan för att tala med
   Chiles president José Joaquín Pérez. Resan är spelets första uppdrag och dess övning: varje sorts
   moment som kommer senare i kriget får prövas här först, med någon bredvid som förklarar.

   Här står bara text. Bilderna ligger i ft_chile_rit.js och gången i ft_chile.js. Filen går att läsa i
   Node, så att röstmanuset (tts/tillagg_chile.js) hämtar replikerna härifrån.

   Vem som talar står först i varje stycke:  P: presidenten  T: Tomás  R: Rojas  B: Bloom  V: Villalba
   G: Gómez  K: Takeda.  Stycken utan märke läses av berättaren. Märket visas inte i spelet.

   Det som är historia: Pérez var president 1861–1871, hade varit diplomat i Förenta staterna, Frankrike och
   Buenos Aires och tog tidningarnas satir med gott humör. Järnvägen Santiago–Valparaíso invigdes i september 1863.
   Spanien tog Chinchaöarna från Peru den 14 april 1864. Korvetten Esmeralda var Chiles enda riktiga krigsfartyg,
   och Arturo Prat var sexton år och kadett ombord. Williams Rebolledo förde Esmeralda 1865; att han gjorde det redan våren 1864 är ett antagande.
   Det som är påhittat: gudsonen Tomás och hans ångslup, övningarna och allt som sägs. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {};
var C = FT.CHILE = {};

C.ROLLER = { P: 'perez', T: 'tomas', R: 'ask_rojas', B: 'ask_bloom', V: 'ask_villalba', G: 'ask_gomez', K: 'ask_takeda', A: 'chile_rencoret', O: 'chile_urrutia' };
C.ren = function (s) { return String(s).replace(/^([A-Z]):\s*/, function (a, b) { return C.ROLLER[b] ? '' : a; }); };
C.vem = function (s) { var m = /^([A-Z]):/.exec(s); return (m && C.ROLLER[m[1]]) || 'berattare'; };

C.TITEL = 'Resan till Chile';
C.INTRO = [
  'April 1864. Sju månader innan ångaren fördes in till Asunción var det ännu fred, och du skickades över Anderna med fyra soldater för att tala med Chiles president.',
  'Det blev tre dagar i Santiago och Valparaíso. Nästan allt du senare behövde kunna i kriget fick du pröva där först, i lugn och ro.'];
C.HJALP = ['Läs, och välj. Det finns ingen klocka.', 'Ingenting på den här resan går att misslyckas med. Du får öva om så många gånger du vill.', 'Resan sparas efter varje del. Lämnar du den fortsätter du där du var.'];

// ═════════ Del 1: över bergen, och samtalet i La Moneda ═════════
C.ANKOMST = {
  berget: { plats: 'anderna', text: [
    'Mulorna går i rad uppför passet vid Uspallata. Luften är så tunn att Rojas har slutat prata, och det har ingen av er varit med om förut.',
    'Bloom bär två packningar. Den ena är Villalbas, och det låtsas ingen om.',
    'Capitana Gómez räknar allas andetag och skriver upp dem i en liten bok. Det är så nära ömhet hon kommer.'],
    val: [{ t: 'Rid ner mot Santiago ›', till: 'moneda' }] },
  moneda: { plats: 'moneda', text: [
    'Santiago, en vecka senare. La Moneda byggdes en gång för att slå mynt i, och nu styrs landet därifrån.',
    'President José Joaquín Pérez är drygt sextio år och har varit diplomat i Förenta staterna, Frankrike och Buenos Aires. Tidningarna gör narr av honom varje vecka, och det sägs att han är den som skrattar mest.',
    'Han blir inte sittande bakom skrivbordet. Han kommer runt det, tar din hand i båda sina och ser ut som om han hade väntat hela veckan på just dig.',
    'P: – Paraguay! Landet utan skulder. Sätt er, sätt er. Jag har hört att ni har en järnväg. Vi har också en, sedan i september. Den kostade mer än den borde, men nu kan jag äta frukost här och middag vid havet.',
    'P: – Nå. Ni har ridit över ett berg för att säga något, så säg det. Och bry er inte om att jag lägger mig i. Jag har suttit på er stol i tre huvudstäder, och jag vet hur hård den är.'],
    val: [{ t: 'Börja samtalet ›', till: 'r0' }] }
};

// Samtalet: fyra frågor, tre svar på varje. p = hur mycket svaret är värt. Presidenten säger efter varje svar varför.
C.SAMTAL = [
  { lage: ['P: – Vi börjar med det svåraste. Varför ska Chile bry sig om vad som händer vid en flod på andra sidan bergen?'], val: [
    { t: '"Det som kan göras mot ett litet land vid en flod kan göras mot ett litet land vid ett hav."', p: 2, min: 'glad', svar: [
      'P: – Det där var diplomatiskt sagt. Vet ni varför?',
      'P: – Ni talade inte om er själv. Ni talade om mig. Det ligger en spansk eskader utanför Peru just nu, och jag sover illa. Den som börjar med den andres bekymmer får alltid tala till punkt.'] },
    { t: '"Paraguay är Sydamerikas mest välskötta land. Det borde ni beundra."', p: 0, min: 'skratt', svar: [
      'Presidenten skrattar så att västen spänner.',
      'P: – Det var inte helt optimalt. Det kan mycket väl vara sant, men ingen har någonsin fått en vän genom att be om beundran.',
      'P: – Säg i stället vad ni och jag har gemensamt. Skrytet får andra sköta åt er. Det låter bättre i deras mun.'] },
    { t: '"Den som inte hjälper oss nu ska inte räkna med oss sedan."', p: -1, min: 'allvar', svar: [
      'Han skrattar, men kort.',
      'P: – Aj. Det där var ett hot, och ni har inte ens hunnit dricka ur ert te.',
      'P: – Ett hot fungerar en gång, och bara om man har något att hota med. Ni har ridit i sex veckor för att komma hit. Det vet jag, och ni vet att jag vet det.'] }] },
  { lage: ['P: – Bra. Nästa fråga är den som alla ställer, fast de flesta är för artiga för att säga den högt. Vad får Chile för besväret?'], val: [
    { t: '"Det vi köper utifrån kan gå genom Valparaíso: era hamnavgifter, er järnväg. Och ett Argentina som ser österut ser inte hitåt."', p: 2, min: 'glad', svar: [
      'P: – Det där var diplomatiskt sagt, och jag ska säga varför. Ni gav mig tre saker som går att räkna på, och ingen av dem var en gåva.',
      'P: – En gåva gör mottagaren misstänksam. En affär gör honom lugn. Kom ihåg det när folk frågar vad ni har att erbjuda.'] },
    { t: '"Paraguays eviga vänskap."', p: 0, min: 'skratt', svar: [
      'Presidenten skrattar gott och häller upp mer te åt er båda.',
      'P: – Evig vänskap! Den har jag fått av fyra länder, och två av dem har vi varit i krig med sedan dess.',
      'P: – Det var inte fel, bara tomt. Den som frågar vad han får vill ha något att visa för sin finansminister.'] },
    { t: '"Guld. Så mycket ni begär."', p: -1, min: 'allvar', svar: [
      'P: – Nej, nej, nej. Säg aldrig "så mycket ni begär" till någon som sitter bakom ett skrivbord.',
      'P: – För det första begär han då mer än ni har. För det andra undrar han varför ni är så angelägen. Den som har bråttom betalar alltid mest.'] }] },
  { lage: ['Han lutar sig bakåt och knäpper händerna över magen.', 'P: – Nu en elak fråga. Er president, López. Det sägs att han är en hård man. Vad säger ni om det?'], val: [
    { t: '"Han är en hård man, och det tänker jag inte säga emot. Men det är landet jag talar för, inte honom."', p: 2, min: 'glad', svar: [
      'Presidenten nickar länge.',
      'P: – Det där var det bästa ni har sagt i dag. Ni ljög inte, och ni lämnade ändå ingen i sticket.',
      'P: – En diplomat som ljuger om det alla redan vet har gjort slut på sitt ord. Sedan tror ingen på resten heller.'] },
    { t: '"Han är älskad av hela sitt folk."', p: -1, min: 'skratt', svar: [
      'Han skrattar så att han får ta av sig glasögonen.',
      'P: – Hela! Inte ens min hustru älskar hela mig.',
      'P: – Det var inte optimalt. Jag har folk i Asunción, och de skriver brev. Säg aldrig något som den andre kan slå upp.'] },
    { t: '"Det är inte honom vi ska tala om."', p: 0, min: 'allvar', svar: [
      'P: – Jo, det var det. Jag frågade ju.',
      'P: – Att vika undan går bra en gång. Men den som viker undan för ofta får till slut bara de frågor han inte vill ha. Svara kort och ärligt, och byt ämne sedan. I den ordningen.'] }] },
  { lage: ['P: – Sista frågan, och den är den viktigaste. Vad ber ni mig om? Säg det i en enda mening.'], val: [
    { t: '"Att era hamnar står öppna för oss, mot betalning. Och att Chile säger ifrån om någon vill dela ett grannland."', p: 2, min: 'glad', svar: [
      'P: – Det där kan jag säga ja till redan före middagen. Vet ni varför?',
      'P: – Det var litet, det var tydligt, och det kostar mig ingenting i dag. Den som ber om lite får ofta mer. Den som ber om allt får en kopp te och en ursäkt.'] },
    { t: '"Att Chile ställer sin armé på vår sida, om det blir krig."', p: -1, min: 'skratt', svar: [
      'Presidenten skrattar tills han måste torka ögonen.',
      'P: – Min armé! Den får plats på en äng, och den ängen ska ni få se i övermorgon.',
      'P: – Det var inte optimalt. Be aldrig om det som den andre inte kan ge. Då måste han säga nej, och efter ett nej är det svårt att säga ja till något annat.'] },
    { t: '"Er välvilja."', p: 0, min: 'glad', svar: [
      'P: – Den har ni. Den har ni haft sedan ni kom in genom dörren.',
      'P: – Men välvilja går inte att skriva under. Säg vad ni vill att jag ska göra på måndag morgon. Annars minns jag bara att ni var trevlig.'] }] }
];
C.SAMTAL_SLUT = {
  hog: ['Presidenten reser sig och ringer i en liten klocka efter mer te.',
    'P: – Ni har talang, och den har ni inte fått av mig. Jag har bara talat om för er vad ni gjorde.',
    'P: – En sak till, och den är den enda som är svår. Här sade jag vad som var rätt och fel. Det kommer ingen annan att göra. Mitre ler lika vänligt åt ett dåligt svar som åt ett bra.'],
  mellan: ['P: – Inte illa. Ni trampade snett ett par gånger, och ni såg det på mig varje gång. Det är halva konsten.',
    'P: – Den andra halvan är svårare. Här sade jag vad som var fel. Det kommer ingen annan att göra. Mitre ler lika vänligt åt ett dåligt svar som åt ett bra.'],
  lag: ['Presidenten torkar glasögonen och ser nästan rörd ut.',
    'P: – Jag har inte haft så roligt sedan min svåger försökte sälja mig en gruva. Ni sade nästan allt man inte ska säga, och ni gjorde det med gott humör.',
    'P: – Men lyssna nu. Här skrattade jag och förklarade. Det kommer ingen annan att göra. Mitre ler lika vänligt åt ett dåligt svar som åt ett bra, och sedan skriver han till Rio.'],
  rad: 'P: – Tre saker att ta med sig hem. Börja med den andres bekymmer. Ljug aldrig om det han kan slå upp. Be om lite, och säg det tydligt.'
};
C.GUDSON = { plats: 'moneda', text: [
  'Han följer er till dörren, och där blir han stående med handen på vredet.',
  'P: – Nu slutar vi med politiken. Jag har ett bekymmer som är värre. Min gudson Tomás har köpt en ångslup.',
  'P: – Han har läst en bok om ångmaskiner. En. Slupen ligger i Valparaíso och vill inte gå, och jag har hört att ni i Paraguay bygger era egna ångare.',
  'P: – Tåget går klockan sju i morgon. Följ med, så får ni se havet. Det brukar göra intryck på folk från inlandet.'] };

// ═════════ Del 2: tåget, hamnen och ångslupen ═════════
C.SLUPEN = {
  taget: { plats: 'tag', text: [
    'Tåget till Valparaíso går över fler broar än du har sett i hela ditt liv. Presidenten sover hela vägen, med hatten över ansiktet.',
    'Rojas håller i bänken med båda händerna.',
    'R: – Det går för fort. Ingenting som är så här tungt ska gå så här fort.',
    'G: – Vi har en likadan hemma. Du har åkt med den.',
    'R: – Den går långsammare. Den har vett att skämmas.'],
    val: [{ t: 'Vidare ›', till: 'hamnen' }] },
  hamnen: { plats: 'hamn', text: [
    'Valparaíso ligger som en amfiteater runt bukten, med husen klättrande uppför kullarna. Ute på redden ligger korvetten Esmeralda, som är nästan hela Chiles flotta.',
    'Vid en brygga nedanför tullhuset ligger en liten ångslup med namnet Copihue målat i guld. Ur luckan sticker det upp ett par stövlar.',
    'T: – Gudfar! Hon går inte. Jag har gjort allt som står i boken.',
    'Tomás är tjugo år och svart av sot upp till armbågarna. Han bugar för dig med en skruvnyckel i handen och lägger den sedan ifrån sig på maskinen, en handsbredd från veven.',
    'P: – Jag sätter mig här på kajen och ser på. Det är det jag är bäst på.'] }
};
C.OV_MASKIN = {
  halsning: '”Jag har inte rört något sedan i tisdags”, säger Tomás stolt. ”Allt ligger där jag lade det.”',
  stadRubrik: 'Ångslupen Copihue vid bryggan i Valparaíso',
  stadText: 'Innan en maskin startas ser man efter vad som ligger löst. Tre saker här nere hör inte hemma där de ligger. Tryck på dem, eller dra dem dit de ska vara.',
  startKnapp: 'Lägg ut från bryggan',
  startText: '10.00. Copihue lägger ut. Tvärs över bukten och tillbaka, och Tomás står bredvid och lyssnar.',
  rubrik: 'Valparaíso · provturen med Copihue',
  tips: {
    torr_glid: 'Tomás: ”Hör du? Det gnisslar, två gånger per varv.” Tryck på den del av maskinen där du tror att det sitter.',
    blot_ved: 'Tomás: ”Nu fräser och knastrar det borta vid elden.” Tryck på eldstaden och se vad eldaren håller på med.',
    pump: 'Det har blivit tystare. Något som klickade förut klickar inte längre.' },
  tips2: {
    torr_glid: 'Gnisslet kommer från korshuvudet, där kolvstången glider fram och tillbaka. Tryck där, och välj att olja glidbanorna.',
    blot_ved: 'Eldaren tar veden ur fel låda. Tryck på eldstaden och välj ved från den torra lådan.',
    pump: 'Matarpumpen har stannat, och då sjunker vattnet i pannan utan ett ljud. Tryck på pumpen och rensa backventilen.' },
  slut: {
    lysande: ['Copihue går som en klocka', 'Slupen lägger till igen utan att ha stannat en enda gång. Tomás står länge och ser på maskinen, som om den hade lärt sig tala.', '”Du lyssnade”, säger han. ”Jag har bara tittat.”'],
    seger: ['Hon går!', 'Slupen lägger till igen. Alla tre felen hittade du själv, på ljudet.'],
    taktisk: ['Fram och tillbaka, med lite hjälp', 'Slupen lägger till igen. Ett av felen hann Tomás före dig till, och det säger han ingenting om.', 'Lyssna efter det som ändras. Ett nytt ljud är ett fel, och ett ljud som försvinner är också ett.'],
    nederlag: ['Tillbaka vid bryggan, till slut', 'Slupen lägger till igen, sent, och Tomás har gjort det mesta själv. Han ser ändå gladare ut än på länge. Någon har äntligen varit nere hos honom.', 'Lyssna efter det som ändras. Ett nytt ljud är ett fel, och ett ljud som försvinner är också ett.'],
    stok: 'Det som låg kvar på durken ställde till det på vägen. En maskin förlåter inte det som ligger löst.',
    sist: 'En natt längre fram står du i ett större maskinrum, i mörker, och då står ingen bredvid och förklarar.' }
};

// ═════════ Del 3: stranden och torkställningen ═════════
C.STRANDEN = {
  plask: { plats: 'hamn', text: [
    'Presidenten applåderar från kajen, lugnt, som på teatern.',
    'Tomás kliver i land för att ta emot gratulationerna och kliver i stället rakt ner mellan slupen och bryggan.',
    'Bloom lyfter upp honom i kragen med en hand och ställer honom på kajen. Det rinner om honom.',
    'G: – Av med rocken. Den som går blöt i den här vinden ligger i feber i morgon, och då är det jag som får sitta uppe.'],
    val: [{ t: 'Vidare ›', till: 'veden' }] },
  veden: { plats: 'strand', text: [
    'P: – Det ligger drivved längs hela stranden. Ni som har varit i fält vet väl hur man får något torrt?',
    'Capitana Gómez ser på honom som på en patient som har ställt en bra fråga.',
    'G: – I fält dör fler av väta och smuts än av kulor. En soldat med torra kläder håller sig frisk. Därför bygger ett kompani sina torkställningar innan det bygger något annat.',
    'G: – Två stolpar med klyka, en slå emellan, och fötterna nedslagna så att vinden inte tar den. Sedan hänger vi på det blöta och ser om den står kvar.'] }
};
C.OV_TORK = { t: {
  klyka1: 'Börja med en stolpe. Verktyget Klyka är valt: dra från marken och rakt upp, ungefär en och en halv meter.',
  klyka2: 'En stolpe till, en bit ifrån den första. Slån ska ligga i gafflarna.',
  sla: 'Välj Lång gren eller Tacuara och dra från den ena gaffeln till den andra. Det är den som tvätten hänger på.',
  pala: 'Välj Slå ner och tryck på stolparnas fötter. En nedslagen stolpe står kvar när vinden tar i.',
  prova: 'Nu går den att prova med blöt tvätt. Vill du ha den stadigare kan du stötta med fler grenar eller rep först.',
  provar: 'Tvätten hängs på. Nu kommer vinden in från havet.',
  holl: 'Den står. Tomás rock hänger och droppar, och Gómez nickar.',
  rasade: 'Den gav sig. Se efter var den brast, bygg om och prova igen. Stolpar som inte är nedslagna välter, och en lång slå knäcks på mitten.',
  vidare: 'Den gav sig igen. Du kan bygga om, eller gå vidare ändå. I fält får du fler försök.' } };

// ═════════ Del 4: krogen i gränden, och Takeda ═════════
C.KROGEN = {
  rocken: { plats: 'strand', holl: [
    'Rocken hänger i vinden och droppar. Gómez känner på slån, rycker i en stolpe och säger ingenting, och finare än så säger hon inget om någons arbete.',
    'G: – Rita av den. Hemma ska varje kompani kunna bygga en likadan.'],
    inte: [
    'Rocken ligger i sanden. Gómez hänger den över Blooms arm i stället, eftersom han ändå står stilla.',
    'G: – Du får fler försök i fält. Kom ihåg vad som gav sig först.'],
    val: [{ t: 'Vidare ›', till: 'granden' }] },
  granden: { plats: 'krog', text: [
    'Presidenten tar kvällståget hem och lovar att komma tillbaka till övningen. Tomás vill bjuda på middag, och han känner till ett ställe.',
    'Stället ligger i en gränd ovanför hamnen och har ingen skylt. Därinne sitter valfångare, tullare och en engelsman som sover.',
    'Vid väggen sitter en man ensam, rak i ryggen, med ett litet lerkrus och en kopp som inte är större än en fingerborg. Han har två svärd i bältet, och ingen sitter vid borden närmast.',
    'T: – Han kom över Stilla havet med ett handelsskepp för ett år sedan. Han heter Takeda. Varför han reste har han aldrig sagt, och ingen har vågat fråga två gånger.',
    'Mannen ser på er, länge. Sedan skjuter han fram en tom kopp över bordet och ställer kruset mitt emellan er.'],
    val: [
      { t: 'Häll upp åt honom först', liten: 'Kruset står mitt på bordet.', sake: 'ratt', till: 'ratt' },
      { t: 'Häll upp åt dig själv och skåla', sake: 'sjalv', till: 'sjalv' },
      { t: 'Tacka nej. Ni är här i tjänsten.', sake: 'nej', till: 'nej' }] },
  ratt: { plats: 'krog', text: [
    'Du fyller hans kopp. Han väntar tills du har ställt ner kruset, tar det sedan och fyller din.',
    'Han bugar, kort. Det är första gången på ett år som någon i Valparaíso har förstått att man inte häller upp åt sig själv.',
    'K: – Sake.',
    'Det är hela hans första mening, och han ser nöjd ut med den.'],
    val: [{ t: 'Vidare ›', till: 'stalet' }] },
  sjalv: { plats: 'krog', text: [
    'Du häller upp åt dig själv. Mannen ser på koppen och sedan på dig, med samma min som när någon kliver in med stövlarna på.',
    'Sedan fyller han sin egen kopp, långsamt, så att du ska hinna se hur ensamt det ser ut.',
    'Gómez lutar sig fram.',
    'G: – Kruset stod mitt på bordet. Han väntade på att du skulle hälla upp åt honom. Det hade presidenten sett på två sekunder.',
    'Du fyller på hans kopp. Han bugar, kort, och fyller din.'],
    val: [{ t: 'Vidare ›', till: 'stalet' }] },
  nej: { plats: 'krog', text: [
    'Du skakar på huvudet. Mannen drar tillbaka koppen utan att röra en min, och det blir kallare i rummet.',
    'R: – Man tackar inte nej till det första någon bjuder på. Det gäller i Asunción, och det gäller säkert där han kommer ifrån.',
    'Rojas tar kruset, fyller mannens kopp först och sedan din. Mannen bugar, kort. Mot Rojas.'],
    val: [{ t: 'Vidare ›', till: 'stalet' }] },
  stalet: { plats: 'krog', text: [
    'Rojas smakar, och hans ansikte gör något som ingen av er har sett det göra förut.',
    'R: – Det smakar som varmt regn. Jag vill ha mer.',
    'Villalba frågar om svärden. Takeda lägger det korta på bordet och drar det en tum ur skidan. Stålet har ett mönster som rinnande vatten.',
    'V: – Sådant stål har vi inte hemma.',
    'K: – Nej.'],
    val: [{ t: 'Vidare ›', till: 'foljer' }] },
  foljer: { plats: 'krog', text: [
    'Han kan tjugo ord spanska och använder fyra av dem. Men han har sett Bloom bära Tomás i kragen, och han har sett vem som hällde upp åt vem.',
    'När ni reser er för att gå reser han sig också, tar kruset under armen och ställer sig bredvid Bloom, som om saken hade varit avgjord länge.',
    'T: – Vad sade han?',
    'R: – Ingenting. Det är det som är så bra med honom.'] }
};

// ═════════ Del 5: fältövningen på Playa Ancha ═════════
C.FALTET = {
  angen: { plats: 'falt', text: [
    'Playa Ancha, slätten på höjderna ovanför hamnen. Två chilenska styrkor står uppställda i morgondiset, den ena med blå band om armen och den andra med röda.',
    'Presidenten sitter på en fällstol med en filt över knäna och en korg bredvid sig.',
    'P: – Spanjorerna har tagit Chinchaöarna från Peru. Budet kom med ångaren i natt. Nu vill kongressen att jag ska ha en armé, helst före fredag.',
    'P: – Så vi övar. Lösa skott, och skiljedomare med vita flaggor som pekar ut dem som är träffade. De träffade får gå och sätta sig i skuggan, och det brukar vara omtyckt.'],
    val: [{ t: 'Vidare ›', till: 'kullen' }] },
  kullen: { plats: 'falt', text: [
    'P: – Översten har lovat att ni får föra de blå. De röda står på kullen med en flagga. Ta den innan trumpeten blåser av.',
    'Bloom ser på kullen, sedan på kanonerna och sedan på dig.',
    'B: – Kanonerna först.',
    'Det är det längsta han har sagt på hela resan.'] }
};
C.OV_SLAG = {
  tips: {
    valj: 'Tryck på ett av de blå förbanden till vänster.',
    flytta: 'De ljusa rutorna visar hur långt förbandet kan gå. Tryck på en ljus ruta närmare kullen.',
    narmare: 'Flytta fram fler förband. Fienden syns först när ni kommer nära, och den som är inom räckhåll får en röd ring. Kanonerna når två rutor.',
    anfall: 'Röd ring: en fiende inom räckhåll. Tryck på den, så ser du vad anfallet väntas kosta.',
    bekrafta: 'Siffrorna är en gissning om förlusterna. Tryck på fienden en gång till, eller på ANFALL.',
    avsluta: 'Varje förband får gå en gång och anfalla en gång per tur. När du är nöjd trycker du på Avsluta tur, och då drar röda sidan.',
    vanta: 'Röda sidan drar. Se vad de gör med den som står närmast.',
    fritt: 'Låt kanonerna skjuta på kullen innan fotfolket går fram. Den som står på en höjd är svår att flytta på.',
    bratt: 'Snart blåser trumpeten. Flaggan tas av det förband som går in i rutan på kullen.' },
  grad: { lysande: 'Kullen tagen med glans', seger: 'Kullen tagen', taktisk: 'Kullen tagen i sista stund', nederlag: 'Röda flaggan står kvar' },
  efter: 'I kriget ser slagen ut så här, men större, och där får ingen gå och sätta sig i skuggan.'
};

// ═════════ Del 6: bomullssäckarna i bukten ═════════
C.BUKTEN = {
  lunchen: { plats: 'falt', text: ['Presidenten delar ut kall kyckling ur korgen, också till de röda.'],
    grad: {
      lysande: 'P: – Ni tog kullen, och ni lät kanonerna arbeta först. Mina överstar brukar göra tvärtom och sedan skylla på terrängen.',
      seger: 'P: – Ni tog kullen, och ni lät kanonerna arbeta först. Mina överstar brukar göra tvärtom och sedan skylla på terrängen.',
      taktisk: 'P: – Ni tog den, i sista minuten. I ett riktigt krig är sista minuten oftast en minut för sent, men i dag räcker det till lunch.',
      nederlag: 'P: – Flaggan står kvar. Det gör ingenting. Den kullen har stått där i tusen år och har vant sig vid att vinna.' },
    sist: 'P: – Ät nu. I eftermiddag ska ni ut på vattnet, och det gör man inte på tom mage.',
    val: [{ t: 'Vidare ›', till: 'redden' }] },
  redden: { plats: 'bukt', text: [
    'Nere i bukten ligger Esmeralda med ångan uppe. Hon är Chiles enda riktiga krigsfartyg, och fregattkapten Williams sköter henne som en fiol.',
    'Bredvid henne ligger ångaren Maipú. På båda däcken sitter sjömän och syr igen säckar.',
    'P: – Krut kostar pengar, och kongressen har inte beviljat några. Så vi skjuter med bomull. En säck som träffar lämnar en vit fläck, och kadetterna räknar fläckarna.',
    'En av kadetterna på Esmeralda är sexton år och står redan med griffeltavlan i handen. Han heter Prat, och han räknar noga.'],
    val: [{ t: 'Vidare ›', till: 'ombord' }] },
  ombord: { plats: 'bukt', text: [
    'Rojas ser länge på vattnet.',
    'R: – Jag stannar i land och bevakar korgen.',
    'Bloom följer med ombord. Han ställer sig mitt på däck, så långt från båda relingarna som det går, och håller i masten.',
    'P: – Ni tar Maipú. Rodret styr, telegrafen bestämmer farten, och kanonerna sitter på sidorna. Det sista glömmer alla. Ett fartyg skjuter inte framåt. Det måste lägga sig med sidan till.'] }
};
C.OV_SJO = {
  dag: 'Valparaísos bukt · april 1864', rubrik: 'Bomullssäckar mot Esmeralda',
  text: ['Du styr ångaren Maipú. Mitt emot ligger korvetten Esmeralda. Kanonerna är laddade med säckar av bomull, och den som först träffar sex gånger har vunnit.'],
  punkter: [
    '<b>Telegrafen</b> bestämmer farten: Back, Stopp, Sakta, Halv eller Full. Fartyget lyder långsamt.',
    '<b>Rodret</b> svänger. Pilarna flyttar det ett steg i taget, och Midskepps rätar upp.',
    '<b>Bredsidorna</b> skjuter rakt ut åt sidorna. Lägg dig så att Esmeralda hamnar i den gröna bågen, och tryck när knappen lyser.',
    'Efter ett skott tar det en stund att ladda om. Den andra sidan kan vara laddad under tiden.'],
  startText: 'Signalen går i topp. Ställ telegrafen på Halv eller Full.',
  tips: {
    fart: 'Börja med farten. Tryck på Halv eller Full på telegrafen.',
    bage: 'Sväng med rodret tills Esmeralda ligger rakt ut från sidan, i den gröna bågen. Ett fartyg skjuter inte framåt.',
    eldB: 'Hon ligger i bågen på babords sida. Tryck på Babords bredsida.',
    eldS: 'Hon ligger i bågen på styrbords sida. Tryck på Styrbords bredsida.',
    eldNu: 'Hon är i bågen och kanonerna är laddade. Skjut!',
    ladda: 'Kanonerna laddas om. Håll dig tvärs om henne under tiden, eller vänd och ge henne den andra sidan.',
    grund: 'På grund. Ställ telegrafen på Back, eller tryck på Backa loss när knappen kommer.',
    fritt: 'På nära håll träffar säckarna bättre. Men kommer du för nära hinner du inte svänga undan.' },
  traff: 'Träff! En vit fläck på Esmeralda.', mot: 'Bomull över däck! Esmeralda träffar.',
  stot: 'Skiljedomaren blåser i visselpipan. Det är säckarna som ska fram, inte bogen.',
  grans: 'Bojarna. Längre ut får övningen inte gå.',
  slut: {
    lysande: ['Esmeralda är vit som en mjölnare', 'Sex fläckar på Esmeraldas sida, och nästan inga på er. Fregattkapten Williams gör honnör från bryggan, och det lär han inte göra ofta.'],
    seger: ['Flest fläckar till Maipú', 'Kadetten Prat räknar två gånger och skriver sedan upp det. Maipú vann.'],
    taktisk: ['Lika många fläckar', 'Kadetten Prat räknar två gånger. Det blev lika, och det skriver han upp med samma allvar som allt annat.'],
    nederlag: ['Esmeralda vann', 'Maipú är vit av bomull från fören till aktern. Williams har gjort det här förut.'],
    sist: 'Vid en flod längre fram är kulorna av järn. Roder, telegraf och bredsidor fungerar likadant där.' }
};

// ═════════ Del 7: avskedet och vägen hem ═════════
C.HEM = {
  kajen: { plats: 'kaj', text: [
    'Kvällen innan ni rider tar presidenten med dig ut på kajen. Bukten ligger blank, och Esmeralda har tänt sina lanternor.',
    'P: – Ni har talat med en president, lagat en maskin, byggt något som skulle stå i vinden, anfallit en kulle och skjutit bomull på Chiles flotta. Allt på tre dagar.',
    'P: – Jag har hört vad som sägs i Buenos Aires och i Rio, och jag tror att ni kommer att behöva alltihop. Jag hoppas att jag har fel.',
    'P: – Skriv till mig. En president som ingen skriver till blir som en fyr mitt inne i landet.'],
    val: [{ t: 'Rid hem ›', till: 'passet' }] },
  passet: { plats: 'anderna', text: [
    'Ni rider hem över passet med en man mer än ni kom med. Takeda bär sitt krus själv.',
    'I packningen ligger ritningen till en torkställning, i Gómez handstil, och ett brev från presidenten som börjar med orden "Min gode vän".',
    'Det tar sex veckor hem. Sedan går vintern och våren, och i november ligger en brasiliansk ångare i hamnen i Asunción, under bevakning.',
    'Resten vet du.'] }
};
C.SLUTKORT = {
  rubrik: 'Hemma i Asunción',
  ingress: 'Det här har du med dig från Chile:',
  rader: [
    'Samtal: börja med den andres bekymmer, ljug aldrig om det som går att slå upp, och be om lite.',
    'Maskinrummet: städa innan du startar, och lyssna efter det som ändras.',
    'Lägret: torra kläder håller soldater friska.',
    'Slaget: kanonerna först. Den som står på en höjd är svår att flytta på.',
    'Sjöslaget: ett fartyg skjuter åt sidorna.'],
  brev: 'Presidenten i Santiago minns samtalet. Det väger när sändebuden kommer: Diplomati +1.',
  knapp: 'Till kriget ›'
};

// Delarna i tur och ordning. typ 'saga' berättas, 'ovning' spelas i det riktiga momentet.
// ═════════ Rådgivaren: att skriva en order (ft_chile_order.js) ═════════
// Skaparens idé: innan spelaren möter AI-officerare och sändebud i kriget ska han ha fått pröva. Presidentens
// sekreterare tar honom åt sidan och förklarar, och sedan skriver han en instruktion till ett sändebud och en
// order till en officer. Det som inte står i ordern bestämmer mottagaren själv.
C.ORDER = {
  intro: [
    'Morgonen efter, på härbärgets gård. En liten man i grå rock dricker choklad vid brunnen och reser sig när du kommer.',
    'A: – Evaristo Rencoret, presidentens sekreterare. Hans excellens bad mig ta er åt sidan en stund, innan trumpeterna börjar.',
    'A: – Ni kommer att skriva order, kapten. Till officerare som står tio mil bort, och till sändebud som ni inte ser på ett halvår.',
    'A: – Den som får ordern gör det som står i den. Det som inte står där bestämmer han själv, efter sitt eget huvud. Och hans huvud är inte ert.',
    'A: – Fyra saker ska stå där. Vad han ska uppnå. Var och när, eller i vilken ton. Vad han inte får göra. Och vad som gäller om det går på tok.',
    'A: – Skriv som till en klok man som aldrig har träffat er. Pröva, så får ni se.'],
  dipl: {
    rubrik: 'Lappen till sändebudet', vem: 'Rojas', led: ['mal', 'ton', 'grans', 'fel'],
    namn: { mal: 'vad han ska ta reda på eller uppnå', ton: 'i vilken ton han ska tala', grans: 'vad han inte får lova', fel: 'vad han gör när han får en fråga som han inte har svar på' },
    lage: ['A: – Perus konsul bor på Hotel Aubry vid hamnen. Sedan spanjorerna tog Chinchaöarna söker han vänner, och han har frågat efter er.',
      'A: – Ni har inte tid. Skicka er sergeant med den raka ryggen och den lösa tungan. Vad ska han få med sig på en lapp?'],
    uppgift: 'Skriv instruktionen till Rojas.', plats: 'Till exempel: vad han ska ta reda på, hur han ska låta, vad han inte får lova …',
    fardiga: [['En genomtänkt lapp', 'Ta reda på vad Peru vill ha av oss och vad de kan ge. Var vänlig och lyssna mer än du talar. Lova ingenting, varken trupper eller pengar. Frågar han vad Paraguay vill ha, så säg att du ska framföra frågan, och kom tillbaka till mig i kväll.'], ['En hastig lapp', 'Gå och prata med peruanen.']],
    ja: { mal: 'R: – Peru vill ha gevär och ett löfte om att ingen släpper spanjorerna i land söderut. De kan betala i guano och i silver.',
      ton: 'R: – Jag lät honom tala. Han fyllde på mitt glas två gånger, och det gör man inte för den man tycker illa om.',
      grans: 'R: – Jag lovade ingenting. Det tog emot, för han bjöd på sardiner.',
      fel: 'R: – Han frågade vad Paraguay vill ha i gengäld. Jag sa att jag skulle framföra frågan, och gick hem.' },
    nej: { mal: 'R: – Vi talade om hans kock, om vädret i Callao och om en häst som han har sålt. Ni skrev aldrig vad jag skulle ta reda på.',
      ton: 'R: – Jag tog i som jag brukar. Han frågade om alla paraguayaner slår näven i bordet, eller om det bara är sergeanterna.',
      grans: 'R: – Jag lovade två tusen man till jul. Det verkade göra honom glad.',
      fel: 'R: – Han frågade vad Paraguay vill ha i gengäld. Det stod inte på lappen, så jag sa Bolivias kust. Han blev tyst en stund.' },
    dom: ['A: – Ni skickade en man, inte en order. Allt det där hittade han på själv, och han gjorde det med gott humör.', 'A: – Det mesta stod där. Det som fattades fyllde han i själv, och ni hörde hur.', 'A: – Så skriver man. Han visste vad han skulle hämta, hur han skulle låta, var gränsen gick och vart han skulle ta vägen när det tog stopp.'] },
  strid: {
    rubrik: 'Ordern till kaptenen', vem: 'kapten Urrutia', led: ['mal', 'var', 'nar', 'fel'],
    namn: { mal: 'vad han ska ta eller göra', 'var': 'vilken väg han ska ta', nar: 'när han ska gå', fel: 'vad han gör om det går emot honom' },
    lage: ['A: – I dag för ni de blå på Playa Ancha. Bakom åsen till vänster står kapten Urrutia med en skvadron lansiärer, och han ser er inte därifrån.',
      'A: – Han är modig och har bråttom. Skriv hans order. En ryttare tar den dit.'],
    uppgift: 'Skriv ordern till kapten Urrutia.', plats: 'Till exempel: vad han ska ta, vilken väg, på vilken signal, och vad han gör om kanonerna vänds mot honom …',
    fardiga: [['En genomtänkt order', 'Stå kvar bakom åsen tills trumpeten blåser två stötar. Rid då runt kullens vänstra sida och ta kanonerna bakifrån. Vänder de kanonerna mot dig, så dra dig tillbaka bakom åsen och skicka bud.'], ['En hastig order', 'Rid och gör nytta.']],
    ja: { mal: 'O: – Kanonerna, som ni skrev. Vi kom bakifrån, och artilleristerna hann knappt resa sig från frukosten.',
      'var': 'O: – Vänster om kullen, genom sänkan. Ingen såg oss förrän vi var framme.',
      nar: 'O: – Jag väntade på signalen. Det var det svåraste jag har gjort i år.',
      fel: 'O: – När de vände en kanon mot oss gick vi tillbaka bakom åsen, som det stod, och skickade bud.' },
    nej: { mal: 'O: – Ni skrev inte vad jag skulle ta. Jag tog det närmaste, och det var kocken och hans vagn.',
      'var': 'O: – Ni skrev inte vilken väg. Jag red rakt över krönet, där alla kunde räkna oss.',
      nar: 'O: – Ni skrev inte när. Jag red genast, och när jag var framme stod ert infanteri kvar och knöt skorna.',
      fel: 'O: – När de vände kanonerna mot oss fortsatte vi. Skiljedomarna pekade ut varenda häst.' },
    dom: ['A: – En modig man utan order är en olycka med häst.', 'A: – Han gjorde det ni skrev. Resten gjorde han som en lansiär gör.', 'A: – Den ordern kunde ha skickats tio mil. Han behövde inte fråga om något.'] },
  slut: ['A: – Längre fram kommer den som läser att svara er, och ni kommer att kunna skriva friare. Men han läser fortfarande bara det som står där.',
    'A: – Nu blåser de. Hans excellens sitter redan i sin fällstol.']
};

C.DELAR = [
  { id: 'ankomst', typ: 'saga', namn: 'Över bergen, och samtalet med presidenten' },
  { id: 'slupen', typ: 'saga', namn: 'Tåget till Valparaíso' },
  { id: 'maskin', typ: 'ovning', namn: 'Ångslupen Copihue' },
  { id: 'stranden', typ: 'saga', namn: 'Stranden' },
  { id: 'tork', typ: 'ovning', namn: 'Torkställningen' },
  { id: 'krogen', typ: 'saga', namn: 'Krogen i gränden' },
  { id: 'order', typ: 'ovning', namn: 'Rådgivaren' },
  { id: 'faltet', typ: 'saga', namn: 'Playa Ancha' },
  { id: 'slag', typ: 'ovning', namn: 'Fältövningen' },
  { id: 'bukten', typ: 'saga', namn: 'Bukten' },
  { id: 'sjo', typ: 'ovning', namn: 'Bomullssäckarna' },
  { id: 'hem', typ: 'saga', namn: 'Avskedet och vägen hem' }
];

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
