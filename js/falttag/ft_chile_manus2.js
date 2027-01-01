/* Fälttåget – resan till Chile, den utfyllda övningen (ft_chile_manus2.js). Bara på grenen utfylld-tutorial.

   Skaparens idé: spelet är ett sammelsurium av olika moment, och resan ska låta spelaren pröva fler av dem.
   Fem nya delar, och ordningen i C.DELAR skrivs om längst ner:

     styrkan    elitstyrkan presenterar sig i lägret vid Cerro León, innan resan börjar
     logn       presidentens rådgivare, som var tjuvar förut, lär ut hur man hör en lögn
     kallare    myntvalven under La Moneda, i mörker: att hitta in och hitta ut igen (förstaperson)
     lakare     Capitana Gómez hos presidentens läkare: symtom, läkarbok och smittvägar
     vakten     Bloom mot presidentens vakt: närstriden, som vänskapsmatch

   Nya märken först i stycket:  L: López  S: Arandú  X: Lagos  Y: Machuca  Z: Recabarren  D: doktor Fuenzalida
   Påhittat: rådgivarna, doktor Fuenzalida, sargento Mardones och allt som sägs. Historia: lägret vid Cerro León
   upprättades 1864, La Moneda byggdes som myntverk, och sjukhuset San Juan de Dios fanns i Santiago. */
(function (root) {
'use strict';
var FT = root.FT, C = FT.CHILE;
C.ROLLER.L = 'lopez'; C.ROLLER.S = 'ask_arandu'; C.ROLLER.X = 'chile_lagos'; C.ROLLER.Y = 'chile_machuca'; C.ROLLER.Z = 'chile_recabarren'; C.ROLLER.D = 'chile_fuenzalida';

// ═════════ Elitstyrkan presenterar sig ═════════
// vem: den som står framme i bilden. rubrik: namn och en rad om vad hon eller han gör.
C.STYRKAN = {
  lagret: { text: [
    'Cerro León, mars 1864. Trettiotusen man övar i lägret, och dammet står som rök över slätten från gryningen till kvällen.',
    'Fem av dem övar inte med de andra. Francisco Solano López har valt ut dem själv, en i taget, och låtit öva dem i sådant som inte står i något reglemente. I rullorna står de som ordonnanser.',
    'L: – Trettiotusen man gör samma sak på en gång. Det är en armé. De här fem gör det som ingen annan gör, och det har jag inget namn på.',
    'L: – Ni för befälet över dem. Låt dem säga själva vilka de är.'],
    val: [{ t: 'Låt dem stiga fram ›', till: 'rojas' }] },
  rojas: { vem: 'rojas', rubrik: ['Teniente Emiliano Rojas', 'Går först. Talar sig in och ut ur det mesta.'], text: [
    'R: – Teniente Rojas. Jag går först, och jag pratar. Det mesta går att lösa med ett samtal, om man inte är för noga med sanningen.',
    'R: – Resten har jag värjan till. Simma kan jag inte, och det har gått bra hittills.'],
    val: [{ t: 'Nästa ›', till: 'bloom' }] },
  bloom: { vem: 'bloom', rubrik: ['Sargento ”Bloom” Brizuela', 'Bär det som är tungt. Står kvar där det smäller.'], text: [
    'B: – Bloom. Jag bär det som är tungt, och jag står kvar när det smäller.',
    'Mer säger han inte. Varför han kallas Bloom vet ingen, och den som frågade sist har glömt vad han fick för svar.'],
    val: [{ t: 'Nästa ›', till: 'gomez' }] },
  gomez: { vem: 'gomez', rubrik: ['Capitana María Gómez', 'Läkare. Lagar det de andra har sönder.'], text: [
    'G: – Capitana Gómez, läkare. Jag syr ihop det de andra har sönder. Jag har högst grad här, och det brukar ingen av dem minnas.',
    'G: – Den som ljuger för mig om var det gör ont får veta det på annat sätt.'],
    val: [{ t: 'Nästa ›', till: 'villalba' }] },
  villalba: { vem: 'villalba', rubrik: ['Cabo Juana Villalba', 'Prickskytt. Ser det ni andra missar.'], text: [
    'V: – Cabo Villalba. Jag ser det ni andra missar, och sedan träffar jag det.',
    'V: – Jag är minst här. Därför är det alltid jag som får krypa in där ingen annan får plats, och det har jag synpunkter på.'],
    val: [{ t: 'Nästa ›', till: 'arandu' }] },
  arandu: { vem: 'arandu', rubrik: ['Payé Arandú', 'Shaman. Läser spår, rök och människor.'], text: [
    'S: – Arandú. Jag läser det som inte står skrivet: spår, rök, och folk som säger en sak och menar en annan.',
    'S: – Andarna går med mig. De äter ingenting, så det kostar er inget.',
    'S: – Men över bergen följer jag inte med. De andarna känner mig inte, och på den höjden tänker jag inte presentera mig. Jag vaktar lägret tills ni kommer hem.'],
    val: [{ t: 'Vidare ›', till: 'uppdraget' }] },
  uppdraget: { vem: 'alla', text: [
    'De går dit en armé inte kan gå: över en flod om natten, in i ett läger där ingen väntar dem, fram till ett bord där det talas tyst.',
    'De är för få för att vinna ett slag. De är till för det som avgör slaget innan det börjar.',
    'L: – Ert första uppdrag är inget krig. Rid över bergen till Chile och tala med deras president. Kom hem med allihop.'] }
};

// ═════════ Rådgivarna som var tjuvar: att höra en lögn ═════════
// Tre varv. I varje varv ljuger en av de tre (ljuger), och den som ljög förklarar efteråt hur det hördes.
C.LOGN = {
  rummet: { text: [
    Txt('Tåget går först i morgon. Presidenten ser på klockan och sedan på dig, som en man som just har fått en idé.'),
    Txt('P: – Ni svarade bra på mina frågor. Men jag talade sanning hela tiden, och det gör nästan ingen ni kommer att möta.'),
    Txt('Han öppnar dörren till ett sidorum. Tre personer sitter vid ett bord med en kortlek.'),
    Txt('P: – Mina rådgivare. Lagos var ficktjuv i Valparaíso. Machuca sålde samma silvergruva fyra gånger. Señora Recabarren förde tullens böcker i två exemplar. Jag anställde dem för att de vet hur folk ljuger.'),
    Txt('P: – I går försvann min snusdosa från skrivbordet, och i dag låg den där igen. En av dem tog den, för att jag bad om det. Alla tre ska säga var de var. Två talar sanning.')],
    val: [{ t: Txt('Sätt dig vid bordet ›'), till: 'v0' }] },
  varv: [
    { ljuger: 'X', vet: Txt('Det här vet du säkert: det regnade över Santiago hela gårdagen.'), lage: [
      Txt('Första varvet. Du får inte fråga något. Lyssna, och se på dem.'),
      Txt('X: – Jag satt på trappan till katedralen och läste tidningen i solen. Vakten där såg mig, så honom kan ni fråga.'),
      Txt('Lagos ser dig rakt i ögonen medan han talar, och han ler lite.'),
      Txt('Y: – Jag var ... på Café del Comercio. Eller, först hos skräddaren. Nej, det var i förrgår. På kaféet var jag.'),
      Txt('Machuca torkar sig i pannan och ser ner i bordet.'),
      Txt('Z: – Jag var i tullkammarens arkiv med två skrivare. Vi gick igenom mars månad.')],
      ratt: [Txt('X: – Rätt. Och ni gick inte på ögonen. Alla tror att den som ljuger tittar bort, och därför har varje tjuv lärt sig att se folk i ögonen och le.'),
        Txt('X: – Machuca svettas när han beställer kaffe. Det betyder ingenting. Jag föll på solen. Det regnade hela dagen, och det hade ni kunnat slå upp.')],
      fel: { Y: [Txt('Y: – Jag? Jag svettas alltid. Jag svettas när jag beställer kaffe.'), Txt('X: – Det var jag. Ni gick på att han såg skyldig ut, och på att jag såg er i ögonen. Det lär sig varje tjuv första året.'), Txt('X: – Lyssna i stället efter det som går att slå upp. Jag satt i solen, sade jag. Det regnade hela dagen.')],
        Z: [Txt('Z: – Två skrivare såg mig hela eftermiddagen. Gå och fråga dem.'), Txt('X: – Det var jag. Hon lät kall, men hon gav er något som går att kontrollera. Jag gav er en vakt, ett leende och solsken. Det regnade hela dagen.')] } },
    { ljuger: 'Y', fraga: Txt('Be dem berätta det en gång till, från slutet'), lage: [
      Txt('Andra varvet, och nu ljuger någon annan. Det gäller i morse, och den här gången får du ställa en fråga till alla tre.'),
      Txt('X: – Jag åt frukost och gick hit. Jag stannade någonstans på vägen. Hos barberaren, tror jag. Det var kö.'),
      Txt('Y: – Jag steg upp klockan sex, drack en kopp choklad med två skorpor, gick nedför Calle Ahumada på vänster sida, hälsade på en präst i brun kåpa och var här tio minuter i åtta.'),
      Txt('Z: – Jag kom sent. Min syster är sjuk. Vilken väg jag gick minns jag inte.')],
      svar: [
      Txt('X: – Från slutet? Jag kom hit. Före det barberaren, och det var kö. Före det frukost. Ägg, tror jag.'),
      Txt('Y: – Jag steg upp klockan sex, drack en kopp choklad med ... Från slutet, ja. Tio i åtta var jag här. Och före det ... steg jag upp klockan sex.'),
      Txt('Z: – Jag kom sent. Före det satt jag hos min syster. Mer var det inte.')],
      ratt: [Txt('Y: – Rätt, och det var bakvägen som fällde mig. Den som har varit med om något har ett minne att gå omkring i, åt vilket håll som helst. Jag hade en ramsa, och den går bara framåt.'),
        Txt('Y: – Och två skorpor. Den som talar sanning minns inte skorporna. Sanningen har hål i sig. En lögn är färdigövad.')],
      fel: { X: [Txt('X: – Jag vet inte ens om det var ägg. Det är så ett minne ser ut.'), Txt('Y: – Det var jag. Hans berättelse hade hål, och det har sanningen alltid. Min var färdigövad: klockslag, skorpor och en präst i brun kåpa. Och baklänges kunde jag den inte.')],
        Z: [Txt('Z: – Jag sade nästan ingenting. Det gör den som inte har något att dölja.'), Txt('Y: – Det var jag. Hon mindes lite och stod för det. Jag mindes allt, i ordning, och baklänges kunde jag det inte.')] } },
    { ljuger: 'Z', lage: [
      Txt('Tredje varvet. En enda fråga, rakt ut: tog ni presidentens snusdosa?'),
      Txt('X: – Nej. Och hade jag gjort det hade ingen märkt att den var borta.'),
      Txt('Y: – Nej! Nej, nej. Jag rör ingenting här inne. Jag vågar knappt låna en penna.'),
      Txt('Z: – Jag har fört den här republikens böcker i sex år utan en anmärkning. Frågar ni verkligen mig det?')],
      ratt: [Txt('Señora Recabarren skjuter snusdosan över bordet.'), Txt('Z: – Rätt. Jag sade aldrig nej. Jag blev förnärmad i stället, och då brukar folk be om ursäkt och gå vidare.'),
        Txt('Z: – Den som inte har gjort det säger nej först. Förnärmad blir han sedan.')],
      fel: { X: [Txt('X: – Jag skröt, men jag sade nej först.'), Txt('Señora Recabarren skjuter snusdosan över bordet.'), Txt('Z: – Det var jag. Hörde ni att jag aldrig svarade? Jag blev förnärmad i stället, och då brukar folk be om ursäkt och gå vidare.')],
        Y: [Txt('Y: – Jag sade nej tre gånger!'), Txt('Señora Recabarren skjuter snusdosan över bordet.'), Txt('Z: – Det var jag. Han var rädd, men han svarade. Jag svarade inte alls. Jag frågade tillbaka.')] } }
  ],
  namn: { X: Txt('Lagos'), Y: Txt('Machuca'), Z: 'Señora Recabarren' },
  slut: {
    alla: [Txt('P: – Tre av tre. Dem brukar det ta en vecka att genomskåda, och då har de redan sålt mig något.')],
    nagon: [Txt('P: – Inte illa. Mig lurade de i ett halvår, och då har jag ändå varit sändebud i tre länder.')],
    ingen: [Txt('Presidenten skrattar så att han får sätta sig.'), Txt('P: – Ni är en ärlig människa, och det är det enda fel jag har hittat hos er. Tur att de förklarade efteråt.')],
    rad: Txt('P: – Tre saker att ta med sig. Lita inte på ögonen, lyssna efter det som går att slå upp. Sanningen har hål, och en lögn är färdigövad. Och den som inte svarar nej har redan svarat.'),
    sist: Txt('P: – Inget av det är säkert. Det är bara bättre än att stirra folk i ögonen. Och de ni möter förklarar ingenting efteråt.') }
};

// ═════════ Myntvalven under La Moneda ═════════
C.KALLARE = {
  trappan: { text: [
    'P: – En sak till, medan det är ljust. La Moneda byggdes för att slå mynt. Under oss ligger valven där silvret smältes, och där har ingen städat sedan spanjorerna gav sig av.',
    'P: – Längst in står en kista med mitt bästa vin. Hämta en flaska åt mig. Bara en. Jag har läkarens ögon på mig.',
    'P: – Det är inte vinet det gäller. Ni ska göra saker bakom fiendens linjer, på ställen som inte liknar er hemby. Då måste ni kunna gå in någonstans i mörker och hitta ut igen.',
    'P: – Vänd er om vid varje vägskäl och se hur det ser ut från andra hållet. Det är den bilden ni behöver på hemvägen. Och lägg märke till det som bara finns på ett ställe.',
    'Han räcker dig en lykta och en bit krita.'] },
  // det som sägs och står nere i valven (av_kallare.js)
  start: [['villalba', 'Jag räknar till tusen. Sedan skickar jag ner Bloom efter er.'], ['bloom', 'Jag får plats.'], ['gomez', 'Det får du inte. Jag har mätt trappan.']],
  mal: { in: 'Hitta vinkistan längst in. Se dig om vid varje vägskäl.', ut: 'Hitta tillbaka till trappan.', hjalp: 'Gå mot Villalbas röst.' },
  marke: { press: 'Myntpressen', brunn: 'Brunnen', helgon: 'Helgonet utan huvud', tunnor: 'Tunnorna med röda kors' },
  flaskan: 'En flaska, årgång 1851',
  draget: 'Ett drag går genom valven. Facklorna slocknar, en efter en.',
  krita: ['Ett kritstreck på golvet.', 'Kritan är slut.'],
  ropHjalp: ['villalba', 'Niohundra! Här uppe! Gå mot rösten!'],
  slut: [['villalba', 'Du hann. Jag hade kommit till åttahundrafyrtio.'], ['rojas', 'Luktade det vin där nere?'], ['gomez', 'Det luktade trehundra år. Jag känner det härifrån.']],
  styrning: { pek: 'Vänster tumme går, höger tumme ser sig om. Knappen Krita sätter ett streck på golvet där du står.', tang: 'WASD eller pilarna går, musen ser sig om. Klicka för att sätta ett kritstreck på golvet där du står.' },
  efter: {
    bra: ['Presidenten håller flaskan mot ljuset och ser nöjd ut, mest med dig.', 'P: – Ni gick rätt hela vägen hem. Det gör nästan ingen första gången.'],
    fel: ['Presidenten håller flaskan mot ljuset och ser nöjd ut.', 'P: – Ni kom upp, och det är huvudsaken. Gick ni fel någon gång? Bra. Då vet ni hur det känns, och nästa gång vänder ni er om vid vägskälet.'],
    hjalp: ['Presidenten tar emot flaskan och låtsas inte om att Villalba fick ropa.', 'P: – Det där var mörkare än ni trodde. Så är det alltid. Nästa gång ser ni er om på vägen in, medan det ännu finns ljus.'],
    ingen: ['P: – Vinet får stå kvar. Det blir bara bättre av det.'] }
};

// ═════════ Capitana Gómez hos presidentens läkare ═════════
C.LAKARE = {
  salen: { text: [
    'På kvällen tar presidentens läkare med sig Capitana Gómez till sjukhuset San Juan de Dios. Du följer med och håller dig vid dörren.',
    'D: – Capitana. Jag har hört att ni tar ut en kula på fyra minuter. Det kan inte jag. Men en kula ser man. Den går in på ett ställe och stannar där.',
    'D: – En sjukdom är lömskare. Den syns inte när den kommer, den liknar en annan, och den som bär den dit mår ofta bäst av alla.',
    'G: – Jag har sett kallbrand och sårfeber.',
    'D: – Det har ni. I ett läger med trettiotusen man får ni se annat. Vi börjar med tre sängar.'] },
  ov: {
    rubrik: 'Sjukhuset San Juan de Dios',
    steg1: 'Tre sängar. Lyssna på den sjuke, se efter själv och slå upp det i läkarboken. Vad är det?',
    sangar: [
      { namn: 'Säng 4', vem: 'En vattenbärare från La Chimba', sager: '”Det rinner ur mig som vatten, doktor. Jag har kramp i vaderna så att jag skriker. Men varm är jag inte. Jag fryser.”', ser: 'Ögonen ligger djupt. Huden på handryggen står kvar när du nyper i den.', ratt: 'kolera',
        bra: 'Kolera. Ingen feber, och på ett dygn har allt vatten lämnat kroppen. Honom ger vi att dricka. Sedan frågar vi var han hämtar sitt vatten.',
        fel: { frossa: 'Frossan kommer med hetta emellan, och han har ingen feber alls. Läs en gång till vad boken säger om tömningarna.', flack: 'Se på bröstet: inga prickar, och ingen feber. Det här sitter i magen.' } },
      { namn: 'Säng 7', vem: 'En muldrivare som kom från Arica i förra månaden', sager: '”I förrgår skakade jag så att sängen gick. Sedan blev jag het och svettades igenom lakanet. I går var jag frisk och ville gå hem. Nu börjar det igen.”', ser: 'Under revbenen på vänster sida är han svullen och öm.', ratt: 'frossa',
        bra: 'Frossa. Den kommer och går i tredagarstakt, och mellan anfallen tror de att de är friska. Kinabark hjälper honom. Sedan frågar vi var han har sovit.',
        fel: { kolera: 'Han har inte sagt ett ord om magen. Lyssna på vad som händer var tredje dag.', flack: 'Fläckfebern släpper aldrig taget. Han var frisk i går. Vilken av de tre kommer och går?' } },
      { namn: 'Säng 12', vem: 'En kvinna från stadshäktet', sager: 'Sköterskan svarar i hennes ställe: ”Hon har inte sagt något vettigt på fyra dagar. Hon tror att hon är på en båt.”', ser: 'Febern har inte släppt en timme. Över bröstet och ryggen sitter små röda prickar.', ratt: 'flack',
        bra: 'Fläckfeber. Jämn feber, prickar och yrsel. Här kallas den häktesfeber, och det säger något om var den trivs. Sedan frågar vi vad hon har sovit under.',
        fel: { kolera: 'Koleran ger ingen feber. Hon brinner, och hon har prickar över bröstet.', frossa: 'Frossan ger dem en frisk dag emellan. Hon har inte haft en frisk timme på fyra dagar.' } }],
    steg2: 'Nu smittvägarna. Tre ställen, och på vart och ett har många blivit sjuka på en gång. Vad ska göras?',
    val: { brunn: 'Stäng brunnen', flytta: 'Flytta dem till torr mark', koka: 'Koka kläder och sängkläder' },
    stallen: [
      { namn: 'Ett garveri vid Mapocho', text: 'Nio av tolv har vattentunna tömningar. De tre friska är lärlingarna. De bor hemma och dricker bara det te som mästarens hustru kokar åt dem. Alla tolv sover torrt och har egna filtar.', ratt: 'brunn',
        bra: 'Brunnen. De friska dricker kokt te, och de sjuka dricker ur brunnen på gården. Lägg märke till att det var de friska som visade vägen.',
        fel: { flytta: 'De sover redan torrt, alla tolv. Se efter vad de tre friska gör som de nio sjuka inte gör.', koka: 'De har egna filtar, och de tre friska har likadana. Vad är det lärlingarna dricker?' } },
      { namn: 'Stadshäktet', text: 'Sex sjuka i samma cell, alla med prickar och jämn feber. De delar på tre filtar som aldrig har tvättats. Vattnet kommer ur samma tunna som vakternas, och vakterna är friska.', ratt: 'koka',
        bra: 'Koka filtarna, och kläderna med. Vattnet delar de med vakterna, så det är inte vattnet. Filtarna delar de bara med varandra.',
        fel: { brunn: 'Vakterna dricker ur samma tunna och är friska. Då är det inte vattnet. Vad har fångarna som vakterna inte har?', flytta: 'Cellen är torr. Det enda de sex delar, och ingen annan, är de tre filtarna.' } },
      { namn: 'Ett brev från en kollega i Lima', text: 'En sockerplantage. Fyra arbetare har frossa var tredje dag. De sover nere vid bevattningsdammen, där dimman står om natten. De som sover uppe i huset på kullen är friska. Alla äter samma mat och dricker samma vatten.', ratt: 'flytta',
        bra: 'Flytta dem upp på kullen. Samma mat och samma vatten, men bara de som sover vid dammen blir sjuka. Varför dimman gör det vet ingen. Det räcker att veta att den gör det.',
        fel: { brunn: 'De på kullen dricker samma vatten och är friska. Vad är det som skiljer dem åt om natten?', koka: 'Ingenting sägs om filtar, och frossa har aldrig gått från säng till säng. Var sover de sjuka?' } }],
    bok: 'Läkarboken',
    barare: ['En sak till, och den står inte i boken. I garveriet fanns en som aldrig blev sjuk: kokerskan. Det var hon som bar vattnet till de nio.',
      'Jag kan inte bevisa något. Men jag har sett det för ofta. Den som bär smittan mellan husen är inte alltid en av dem som ligger.'],
    slut: ['D: – Här stod jag bredvid och sade vad som var fel. I ert läger står ingen bredvid, och där har ni tolv kompanier i stället för tre sängar.',
      'G: – Då för jag bok.',
      'D: – Gör det. Skriv upp vad de sjuka har gemensamt. Och skriv upp vad de friska gör annorlunda.'] }
};

// ═════════ Bloom mot presidentens vakt ═════════
C.VAKTEN = {
  angen: { text: [
    'Övningen är över. Presidentens livvakt har stått i givakt hela förmiddagen och sett andra ha roligt.',
    'P: – Sargento Mardones har inte förlorat en brottningsmatch sedan han var femton. Han har bett mig om en tjänst, och jag är för artig för att säga nej å era vägnar.',
    'Mardones tar av sig vapenrocken, viker den och lägger den i gräset. Han ser på Bloom som en snickare ser på ett träd.',
    'B: – Jag?',
    'G: – Inga knivar, inga bett, och ingen som behöver sys. Jag har packat ner nålarna.',
    'Takeda ställer ifrån sig kruset. Det har ingen sett honom göra förut.',
    'K: – Fötterna. Först.'] },
  kort: { rubrik: 'Bloom mot Mardones', text: ['En vänskapsmatch på Playa Ancha. Den som ligger har förlorat, och ingen blir skadad på riktigt.', 'I kriget är närstriden något annat, och där står ingen läkare bredvid och räknar.'],
    rad: ['Gå fram och tillbaka för att hålla avståndet. Det var det Takeda menade.', 'Blockera när han slår. Slå tillbaka när han just har slagit.', 'Varva slag, spark och grepp. Den som bara gör en sak blir läst.'],
    pek: 'Pilarna går. Håll skölden för att blockera. Knapparna till höger slår, sparkar och greppar.', tang: 'Piltangenterna går. A slår, S sparkar, D greppar och Q blockerar.',
    start: 'Ställ upp ›', hoppa: 'Låt Bloom slippa' },
  motst: 'Sargento Mardones, presidentens livvakt',
  seger: ['MARDONES GER SIG', 'Han slår handflatan i gräset, två gånger.'],
  forlust: ['BLOOM I GRÄSET', 'Mardones räcker honom handen.'],
  efterKort: { vann: ['Mardones sitter i gräset och håller sig om käken. Han ser gladare ut än han har gjort på hela dagen.', 'Takeda nickar, en gång.'],
    forlorade: ['Bloom sitter i gräset och känner efter om näsan sitter kvar. Mardones har räckt honom handen två gånger.', 'Takeda säger ingenting. Det är inte samma tystnad som i går.'],
    hoppade: ['Bloom skakar på huvudet, och Mardones bugar och tar på sig rocken igen. Det blir en annan dag.'] },
  igen: 'En gång till', vidare: 'Vidare',
  lunchen: { vann: 'Mardones äter med vänster hand och höjer glaset mot Bloom varje gång han dricker.', forlorade: 'Bloom äter med en våt trasa mot näsan. Mardones har lagt den bästa köttbiten på hans tallrik.' }
};

// ═════════ Ordningen i den utfyllda resan ═════════
// ═════════ Inbjudningarna ═════════
// Resans kärna är kort: elitstyrkan, presidenten, Takeda och hemresan. Allt annat är en inbjudan från värden,
// och den går att tacka nej till. Den som tackar nej får frågan en gång till i kriget, som ett minne från Chile,
// precis före det första momentet av samma slag (ft_krig_ui.js).
//   text    frågan, när den ställs i en egen bild. De flesta raderna är lånade ur delen som följer,
//           så att den som tackar ja inte får höra dem två gånger.
//   iForra  frågan ställs med två knappar i slutet av delen före, utan egen bild
//   avbojt  det som sägs i nästa del om man tackade nej
//   minne   ramen när övningen spelas senare, som ett minne
C.BJUD = {
  logn: { namn: 'Rådgivarna som var tjuvar', plats: 'moneda',
    text: C.LOGN.rummet.text.slice(0, 2).concat(['P: – I rummet bredvid sitter tre som kan lära er skillnaden. Har ni en halvtimme?']),
    ja: 'Ja, visa mig dem ›', nej: 'Tack, men inte i dag',
    minne: ['Santiago, april 1864. Du minns rummet bredvid presidentens, och de tre som satt där med en kortlek.'] },
  kallare: { namn: 'Källaren under La Moneda', plats: 'moneda',
    text: C.KALLARE.trappan.text.slice(0, 3), ja: 'Jag hämtar flaskan ›', nej: 'Tacka nej: vinet får stå',
    minne: ['Santiago, april 1864. Du minns trappan ner under La Moneda, och presidenten som ville ha en flaska av sitt bästa vin.'] },
  lakare: { namn: 'Tre sängar', plats: 'moneda',
    text: ['Samma kväll står en mager man i dörren med hatten i handen. Han ser inte på dig. Han ser på Capitana Gómez.',
      'D: – Fuenzalida, presidentens läkare. Jag har tre sängar på San Juan de Dios som jag vill visa er, capitana. Det tar en timme, och det ni får se där går inte att skära bort.'],
    ja: 'Följ med till sjukhuset ›', nej: 'Tacka nej: det är sent',
    minne: ['Santiago, april 1864. Du minns kvällen då presidentens läkare ville visa Capitana Gómez tre sängar.'] },
  maskin: { namn: 'Ångslupen Copihue', plats: 'hamn', iForra: true, ja: 'Gå ner i maskinrummet ›', nej: 'Låt Tomás försöka själv',
    avbojt: ['Tomás går ner själv, med boken under armen. Det skramlar länge. Till slut pyser det ur skorstenen, och presidenten applåderar från kajen, lugnt, som på teatern.'],
    minne: ['Valparaíso, april 1864. Du minns ångslupen Copihue, och gudsonen som hade läst en bok om ångmaskiner. En.'] },
  tork: { namn: 'Torkställningen', plats: 'strand', iForra: true, ja: 'Bygg en torkställning på stranden ›', nej: 'Låt Gómez bygga den',
    avbojt: ['Gómez bygger ställningen själv. Det tar henne lika lång tid som det tar presidenten att tända en cigarr, och sedan hänger rocken i vinden och droppar.',
      'G: – Se efter hur den står. Nästa gång är det du som bygger.'],
    minne: ['Valparaíso, april 1864. Du minns stranden, drivveden och en genomblöt rock som skulle bli torr före kvällen.'] },
  order: { namn: 'Rådgivaren', plats: 'hamn', blad: true, text: C.ORDER.intro.slice(0, 2), ja: 'Slå dig ner vid brunnen ›', nej: 'Be om ursäkt: trumpeterna väntar inte',
    minne: ['Valparaíso, april 1864. Du minns morgonen efter krogen, och vad presidentens sekreterare hade att säga om order.'] },
  slag: { namn: 'Fältövningen', plats: 'falt', iForra: true, ja: 'Ta befälet över de blå ›', nej: 'Låt översten föra de blå',
    avbojt: 'P: – Översten förde de blå själv. Han tog kullen till slut, framifrån, på tredje försöket. Jag säger ingenting. Han är gift med min kusin.',
    minne: ['Valparaíso, april 1864. Du minns slätten på Playa Ancha: de blå, de röda och en kulle med en flagga på.'] },
  vakten: { namn: 'Bloom mot Mardones', plats: 'falt', text: C.VAKTEN.angen.text.slice(0, 2), ja: 'Låt Bloom ställa upp ›', nej: 'Säg nej åt Bloom',
    minne: ['Valparaíso, april 1864. Du minns gräset på Playa Ancha och presidentens livvakt, som inte hade förlorat en match sedan han var femton.'] },
  sjo: { namn: 'Bomullssäckarna', plats: 'bukt', iForra: true, ja: 'Gå ombord på Maipú ›', nej: 'Låt Bloom föra Maipú',
    minne: ['Valparaíso, april 1864. Du minns bukten, ångaren Maipú och bomullssäckarna som kadetterna räknade fläckarna efter.'] }
};
// Källaren har ett efterord: presidenten tar emot flaskan, eller blir utan
C.BJUD.kallare.efter = function (res) { var k = res.kallare, E = C.KALLARE.efter; return !k || !k.flaska ? E.ingen : k.hjalp ? E.hjalp : k.fel ? E.fel : E.bra; };
C.MINNE = { rubrik: 'Ett minne från Chile', knapp: 'Tillbaka till kriget ›' };

// Avskedet räknar upp det man faktiskt gjorde. Har man gjort de fyra gamla övningarna och inget annat blir
// meningen ordagrant den som stod där förut.
C.HEM2 = {
  gjort: { logn: 'genomskådat en ficktjuv', kallare: 'hittat ut ur min källare', lakare: 'stått vid tre sjuksängar', maskin: 'lagat en maskin', tork: 'byggt något som skulle stå i vinden',
    order: 'skrivit en order', slag: 'anfallit en kulle', vakten: 'sett er sergeant brottas med min livvakt', sjo: 'skjutit bomull på Chiles flotta' },
  inget: 'P: – Ni har talat med en president och tackat nej till allt annat han föreslog. Det är också ett sätt att resa, och det går fortare.',
  rest: 'P: – Det ni inte hann med här kommer ni att tänka på när det väl gäller. Så brukar det vara med goda råd.'
};
C.hemRad = function (gjorda) {
  var l = C.ORDNING.filter(function (id) { return gjorda[id]; }).map(function (id) { return C.HEM2.gjort[id]; });
  if (!l.length) return C.HEM2.inget;
  l.unshift('talat med en president');
  return 'P: – Ni har ' + l.slice(0, -1).join(', ') + ' och ' + l[l.length - 1] + '. Allt på tre dagar.';
};
// Kortet hemma i Asunción: en rad per sak man gjorde
C.SLUTKORT2 = {
  rad: { maskin: C.SLUTKORT.rader[1], tork: C.SLUTKORT.rader[2], slag: C.SLUTKORT.rader[3], sjo: C.SLUTKORT.rader[4],
    logn: 'Lögnen: lyssna efter det som går att slå upp. Den som aldrig svarar nej har redan svarat.',
    kallare: 'Mörkret: vänd dig om vid varje vägskäl, och lägg märke till det som bara finns på ett ställe.',
    lakare: 'Sjukdomarna: se efter vad de friska gör annorlunda.',
    order: 'Ordern: vad som ska uppnås, var och när, vad som inte får göras, och vad som gäller om det går på tok.',
    vakten: 'Närstriden: håll avståndet, blockera, och slå när den andre just har slagit.' },
  rest: 'Det du tackade nej till kommer tillbaka som ett minne från Chile, när det behövs i kriget.'
};
C.HJALP = C.HJALP.concat(['Övningarna på resan är inbjudningar. Den som vill vidare tackar nej, och får frågan en gång till när det behövs i kriget.']);

// ═════════ Delarna ═════════
// bjud: delen hör till en inbjudan (C.BJUD). Delar utan bjud är resans kärna och spelas alltid.
C.DELAR = [
  { id: 'styrkan', typ: 'saga', namn: 'Elitstyrkan', ny: true },
  { id: 'ankomst', typ: 'saga', namn: 'Över bergen, och samtalet med presidenten' },
  { id: 'logn', typ: 'saga', namn: 'Rådgivarna som var tjuvar', ny: true, bjud: 'logn' },
  { id: 'trappan', typ: 'saga', namn: 'Myntvalven', ny: true, bjud: 'kallare' },
  { id: 'kallare', typ: 'ovning', namn: 'Källaren under La Moneda', ny: true, bjud: 'kallare' },
  { id: 'salen', typ: 'saga', namn: 'Sjukhuset San Juan de Dios', ny: true, bjud: 'lakare' },
  { id: 'lakare', typ: 'ovning', namn: 'Tre sängar', ny: true, bjud: 'lakare' },
  { id: 'slupen', typ: 'saga', namn: 'Tåget till Valparaíso' },
  { id: 'maskin', typ: 'ovning', namn: 'Ångslupen Copihue', bjud: 'maskin' },
  { id: 'stranden', typ: 'saga', namn: 'Stranden' },
  { id: 'tork', typ: 'ovning', namn: 'Torkställningen', bjud: 'tork' },
  { id: 'krogen', typ: 'saga', namn: 'Krogen i gränden' },
  { id: 'order', typ: 'ovning', namn: 'Rådgivaren', bjud: 'order' },
  { id: 'faltet', typ: 'saga', namn: 'Playa Ancha' },
  { id: 'slag', typ: 'ovning', namn: 'Fältövningen', bjud: 'slag' },
  { id: 'mardones', typ: 'saga', namn: 'Presidentens vakt', ny: true, bjud: 'vakten' },
  { id: 'vakten', typ: 'ovning', namn: 'Bloom mot Mardones', ny: true, bjud: 'vakten' },
  { id: 'bukten', typ: 'saga', namn: 'Bukten' },
  { id: 'sjo', typ: 'ovning', namn: 'Bomullssäckarna', bjud: 'sjo' },
  { id: 'hem', typ: 'saga', namn: 'Avskedet och vägen hem' }
];
// Inbjudningarna i den ordning de kommer på resan
C.ORDNING = C.DELAR.filter(function (d) { return d.bjud; }).map(function (d) { return d.bjud; }).filter(function (g, i, l) { return l.indexOf(g) === i; });

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
