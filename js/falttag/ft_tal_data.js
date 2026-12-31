/* Fälttåget – allt tal i spelet utom närstriden (Elite Melee har egna röster i ljud/roster).
   Den här filen är manuset: spelet visar texterna (och översättningen) och spelar upp ljud/tal/<id>.mp3
   om filen finns. tts/exportera.js gör om den till tts/manus.json och docs/tal/MANUS.md, och
   tts/gor_tal.py skickar manuset till Gemini TTS.
   Rollfigurerna talar spanska med svensk text. Berättaren talar svenska. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {};
FT.TAL = {
  roller: {
    berattare: { namn: 'Berättaren', rost: 'Gacrux', stil: 'in Swedish, as a calm, warm and serious documentary storyteller, unhurried' },
    meza: { namn: 'Jefe de la Escuadra (kommendör Meza)', rost: 'Iapetus', stil: 'in a polite, precise and slightly anxious tone, as a formal 1860s Paraguayan naval officer, Paraguayan Spanish accent' },
    general: { namn: 'Comandante en Jefe (generalen från López stab)', rost: 'Algenib', stil: 'in a dry, sardonic and blunt tone, unhurried and amused, Paraguayan Spanish accent, Guaraní words pronounced the native Paraguayan way' },
    utkik: { namn: 'Utkiken', rost: 'Puck', stil: 'shouting urgently from a ship mast at night, Paraguayan Spanish accent, Guaraní words pronounced the native Paraguayan way' },
    lots: { namn: 'Lotsen', rost: 'Achird', stil: 'calling out calmly but clearly, Paraguayan Spanish accent' },
    kanonjar: { namn: 'Kanonjären', rost: 'Fenrir', stil: 'shouting a sharp command over cannon noise, Paraguayan Spanish accent, Guaraní words pronounced the native Paraguayan way' },
    matros: { namn: 'Matrosen', rost: 'Zubenelgenubi', stil: 'shouting in alarm, out of breath, Paraguayan Spanish accent, Guaraní words pronounced the native Paraguayan way' },
    eldare: { namn: 'Eldaren', rost: 'Umbriel', stil: 'defensive and a little cheeky, like a stoker caught doing something wrong, Paraguayan Spanish accent, Guaraní words pronounced the native Paraguayan way' },
    ask_rojas: { namn: 'Teniente Rojas (Åskstenen)', rost: 'Orus', stil: 'in Swedish, dry and laconic officer, deadpan, a slight Spanish accent' },
    ask_bloom: { namn: 'Sargento Bloom (Åskstenen)', rost: 'Charon', stil: 'in Swedish, a huge calm blacksmith, very deep voice, few words, deadpan, a slight Spanish accent' },
    ask_gomez: { namn: 'Capitana Gómez (Åskstenen)', rost: 'Kore', stil: 'in Swedish, a brisk and sarcastic army doctor, impatient, a slight Spanish accent' },
    ask_villalba: { namn: 'Cabo Villalba (Åskstenen)', rost: 'Leda', stil: 'in Swedish, a quick, alert and slightly unsettling sharpshooter, a slight Spanish accent' },
    ask_arandu: { namn: 'Payé Arandú (Åskstenen)', rost: 'Enceladus', stil: 'in Swedish, an old healer, slow, breathy and mysterious, with dry humour, a slight Spanish accent' },
    ask_takeda: { namn: 'Sensei Takeda (Åskstenen)', rost: 'Schedar', stil: 'in Swedish, a composed old samurai, precise and unhurried, a slight Japanese accent' },
    ask_capitao: { namn: 'Capitão Duarte (Åskstenen)', rost: 'Alnilam', stil: 'in Swedish, a wounded and tired Brazilian officer, dignified, a slight Portuguese accent' },
    ask_soldat: { namn: 'Brasiliansk jägare (Åskstenen)', rost: 'Puck', stil: 'in Brazilian Portuguese, whispering in disbelief' },
    bud: { namn: 'Budbäraren', rost: 'Sadachbia', stil: 'in Swedish, out of breath and urgent, like a military messenger reporting to his commander' },
    sjh_isabel: { namn: 'Doña Isabel (sjukhuset)', rost: 'Vindemiatrix', stil: 'in Swedish, an old, tired and dignified hospital matron, soft and steady, a slight Spanish accent' },
    sjh_pojken: { namn: 'Pojken som är tyst (sjukhuset)', rost: 'Achernar', stil: 'in Swedish, a small, weak, very quiet boy of about seven, almost whispering, curious rather than afraid' },
    sjh_sergeant: { namn: 'Den brasilianske sergeanten (sjukhuset)', rost: 'Rasalgethi', stil: 'in Swedish, a tired Brazilian sergeant reporting to his captain, matter-of-fact, a man hiding something, a slight Portuguese accent' },
    sjh_fange: { namn: 'Den brasilianske fången (sjukhuset)', rost: 'Algieba', stil: 'in Brazilian Portuguese, a wounded soldier, weak but clear, speaking up to his sergeant' }
  },
  rader: [
    // ── Introt: kritprologen (ritas av ft_krita.js och ft_krita_scener.js) ──
    { id: 'intro_01', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'I Asunción finns en järnvägsstation. Den är vacker, och den är tyst. Där inne står vagnarna kvar, putsade och klara, som om någon strax skulle kliva på.' },
    { id: 'intro_02', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Men utanför tar spåren slut. Man kan stå där en bra stund och undra. Vart ledde de? Och vem tog resten?' },
    { id: 'intro_03', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'För att förstå det får man gå långt tillbaka, till en klass vid de stora floderna. Där fanns två som alltid hade bestämt. De var störst, de satt vid fönstret mot havet, och de tålde inte varandra.' },
    { id: 'intro_04', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Längst in, där floden smalnar, satt en tredje. Han hade ärvt platsen efter sin far, och fadern hade inte bråkat om fönstret. Han hade byggt. En järnväg. En tråd att skicka bud längs. En smedja där järnet glödde. Ett varv för egna ångare.' },
    { id: 'intro_05', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Han lånade ingenjörer från England, men aldrig pengar. Det var ingen fri klass, för fadern bestämde allt. Men det som stod där hade folket byggt själva, och det var betalt.' },
    { id: 'intro_06', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Så dog fadern, och sonen ärvde kritan. Han var stolt över allt som stod där, och det hade han rätt att vara. Men han ville mer än så. Han ville att de stora skulle räkna med honom.' },
    { id: 'intro_07', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'En dag gav sig den ene av de stora på den minsta i klassen. Då reste sig pojken längst in och slog till, först åt det ena hållet och sedan åt det andra. De två vid fönstret skulle aldrig hålla ihop, tänkte han. De hade ju hatat varandra i alla år.' },
    { id: 'intro_08', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Men det finns ett lim som är starkare än vänskap. Det är rädslan för den som blir för stark. De två gick ihop, och den minsta fick följa med.' },
    { id: 'intro_09', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, quieter and slower for every sentence, with a short pause between them, sorrow held back', text: 'Sedan kom svampen. Den tog smedjan. Den tog varvet. Den tog en stor bit av golvet han stod på. Och den tog människor, så många att ingen riktigt har kunnat räkna dem.' },
    { id: 'intro_10', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, quiet and matter-of-fact, slowing down towards the end', text: 'Järnvägen blev kvar, men den såldes för att betala kriget. Tågen gick i många år till, långsammare och långsammare, tills de stannade för gott.' },
    { id: 'intro_11', scen: 'Introt', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Det här är ingen berättelse om hjältar och skurkar. Det är en berättelse om vad ett land hann bygga, och vad det kostar när ingen backar.' },

    // ── Riachuelo del 1: maskinrummet ──
    { id: 'maskin_eldare', scen: 'Maskinrummet', roll: 'eldare', sprak: 'es', text: '¡Si está apenas húmeda, karai maquinista!', sv: 'Den är bara lite fuktig, herr maskinist!' },
    { id: 'maskin_framme', scen: 'Maskinrummet', roll: 'meza', sprak: 'es', text: 'Buen trabajo ahí abajo, maquinista. Llegamos a tiempo.', sv: 'Bra jobbat där nere, maskinist. Vi är framme i tid.' },

    // ── Riachuelo del 2: samtalet på bryggan (skrivet av Gemini) ──
    { id: 'resa_samtal_01', scen: 'Bryggan på Tacuarí', roll: 'meza', sprak: 'es', forfattare: 'Gemini', stil: 'politely, precisely and a little anxiously, as a formal by-the-book 1860s Paraguayan naval officer, Paraguayan Spanish accent',
      text: 'Perdone que interrumpa sus reflexiones estratégicas, mi General, pero he revisado los márgenes de seguridad antes de la curva del río. Según mis cálculos, esto representa un riesgo inaceptable para nuestros buques. Si intentamos cruzar todos juntos en semejante oscuridad, la probabilidad de una colisión es demasiado elevada. Mi más firme recomendación es ordenar alto total a las máquinas de toda la escuadra. Luego haremos avanzar un vapor a la vez, con calma y método, mientras los demás aguardan inmóviles su turno. Tomará su tiempo, por supuesto, pero al menos podré responder de que cada casco llegará sin un solo rasguño.',
      sv: 'Förlåt att jag avbryter era strategiska funderingar, min general, men jag har gått igenom säkerhetsmarginalerna inför kröken. Enligt mina beräkningar är det här en oacceptabel risk för våra fartyg. Om vi försöker ta oss igenom alla på en gång i ett sådant mörker är risken för en kollision alldeles för stor. Min bestämda rekommendation är stopp i maskin för hela eskadern. Sedan låter vi en ångare i taget gå fram, lugnt och metodiskt, medan de andra ligger stilla och väntar på sin tur. Det tar sin tid, förstås, men då kan jag åtminstone lova att varje skrov kommer fram utan en enda repa.' },
    { id: 'resa_samtal_02', scen: 'Bryggan på Tacuarí', roll: 'general', sprak: 'es', forfattare: 'Gemini', regi_es: 'Respira hondo, contempla las aguas oscuras y esboza una sonrisa ladina', regi: 'Andas djupt, blickar ut över det mörka vattnet och ler ett slugt leende', stil: 'after a deep breath, with a sly smile; dry, sardonic, blunt and unhurried, a seasoned general amused by naivety, Paraguayan Spanish accent',
      text: '¿Alto total a las máquinas? ¿Un vapor a la vez? ¡Válgame Dios! Admiro su entusiasmo por el orden y la buena crianza, se lo aseguro. Suena a un plan espléndido para un paseo dominical en una laguna de patos. Lamentablemente, caballero, tenemos un pequeño inconveniente con su cálculo de escritorio, y es que los brasileños y los porteños no están aquí para repartir medallas a la navegación prudente. Las orillas bullen de sus partidas de sabotaje en este preciso instante. Tienen baterías ocultas entre los juncos y nadadores con cargas explosivas que no desean otra cosa que ver uno de sus preciosos buques aparcado en mitad de la corriente.',
      sv: 'Stopp i maskin? En ångare i taget? Milde himmel! Jag beundrar er iver för ordning och god uppfostran, det försäkrar jag. Det låter som en lysande plan för en söndagspromenad vid en ankdamm. Tyvärr, min herre, har vi ett litet problem med er skrivbordskalkyl, och det är att brasilianarna och porteñerna inte är här för att dela ut medaljer för försiktig navigering. Stränderna myllrar av deras sabotagepatruller i detta nu. De har dolda batterier i vassen och simmare med sprängladdningar som inte önskar något hellre än att se ett av era dyrbara fartyg parkerat mitt i strömmen.' },
    { id: 'resa_samtal_03', scen: 'Bryggan på Tacuarí', roll: 'meza', sprak: 'es', forfattare: 'Gemini', stil: 'hesitant and a little exasperated but still formal and polite, Paraguayan Spanish accent',
      text: '¿Y si tan solo avanzáramos a la marcha más lenta posible? Comprendo, ¡caramba!, la necesidad de no ser un blanco inmóvil, mas un avance cauteloso reduce el peligro de encallar o embestirnos entre nosotros. Sería harto lamentable que nos hundiéramos solos antes siquiera de avistar al enemigo.',
      sv: 'Och om vi bara gick fram i lägsta möjliga fart? Jag förstår, caramba, att vi inte får bli ett stillastående mål, men en försiktig framfart minskar risken att gå på grund eller ramma varandra. Det vore mycket beklagligt om vi sänkte oss själva innan vi ens fått syn på fienden.' },
    { id: 'resa_samtal_04', scen: 'Bryggan på Tacuarí', roll: 'general', sprak: 'es', forfattare: 'Gemini', regi_es: 'Niega con la cabeza con una sonrisa amarga y serena', regi: 'Skakar på huvudet med ett bittert och stilla leende', stil: 'shaking his head with a bitter, calm smile; cutting, blunt and slow, rising to stern authority at the end, Paraguayan Spanish accent, Guaraní words pronounced the native Paraguayan way',
      text: '¡Bah! Pues pruébelo usted si tanto se le antoja, che ra\'a. Ordene a sus maquinistas que se arrastren a dos nudos y observe lo que ocurre. El primer cañonazo desde la costa fallará por cincuenta varas. El siguiente caerá un poco más cerca. Y antes de que alcance usted a murmurar la palabra "prudencia", ya habrán ajustado la puntería y reducido sus finos vapores a leña humeante. Esto no es un maldito ejercicio de salón, comandante. Olvídese de esperar su turno. ¡Pya\'e, pya\'e! Si quiere conservar sus barcos en una pieza, más le vale mantener el vapor a presión, se crucen los rumbos o no. De lo contrario, nos tocará volver nadando hasta Asunción.',
      sv: 'Bah! Pröva det då, om ni så gärna vill, min vän. Beordra era maskinister att krypa fram i två knop och se vad som händer. Det första kanonskottet från stranden missar med femtio varas. Nästa landar lite närmare. Och innan ni hunnit mumla ordet försiktighet har de justerat siktet och gjort era fina ångare till rykande ved. Det här är ingen förbaskad salongsövning, kommendörn. Glöm att vänta på er tur. Fort, fort! Vill ni behålla era fartyg hela gör ni bäst i att hålla ångtrycket uppe, vare sig kurserna korsas eller inte. Annars får vi simma hem till Asunción.' },

    // ── Riachuelo del 2: rop under resan ──
    { id: 'resa_kanon', scen: 'Resan nerför floden', roll: 'utkik', sprak: 'es', text: '¡Cháke! ¡Cañonazo desde la orilla! ¡Nos están apuntando!', sv: 'Se upp! Kanonskott från stranden! De siktar på oss!' },
    { id: 'resa_tyst', scen: 'Resan nerför floden', roll: 'utkik', sprak: 'es', text: 'Se callaron. Ya no nos alcanzan.', sv: 'De har tystnat. De når oss inte längre.' },
    { id: 'resa_vand', scen: 'Resan nerför floden', roll: 'lots', sprak: 'es', text: 'Punto de viraje a la vista, comandante.', sv: 'Vändpunkten i sikte, kommendör.' },
    { id: 'resa_grund', scen: 'Resan nerför floden', roll: 'matros', sprak: 'es', text: '¡Ñandejára! ¡Encallamos en el banco de arena!', sv: 'Herregud! Vi har gått på grund på sandbanken!' },
    { id: 'resa_krock', scen: 'Resan nerför floden', roll: 'matros', sprak: 'es', text: '¡Nos embistieron! ¡Revisen el casco, pya\'e!', sv: 'De törnade mot oss! Se över skrovet, fort!' },

    // ── Riachuelo del 3: rop i sjöslaget ──
    { id: 'sjo_anfall', scen: 'Sjöslaget', roll: 'meza', sprak: 'es', text: '¡Adelante, muchachos! ¡Antes de que levanten presión!', sv: 'Framåt, pojkar! Innan de hinner få upp ångan!' },
    { id: 'sjo_eld', scen: 'Sjöslaget', roll: 'kanonjar', sprak: 'es', text: '¡Fuego!', sv: 'Eld!' },
    { id: 'sjo_aentring', scen: 'Sjöslaget', roll: 'kanonjar', sprak: 'es', text: '¡Garfios! ¡Al abordaje! ¡Jaha!', sv: 'Änterhakar! Äntra! Nu går vi!' },
    { id: 'sjo_erovrad', scen: 'Sjöslaget', roll: 'matros', sprak: 'es', text: '¡El barco es nuestro! ¡Arríen su bandera!', sv: 'Skeppet är vårt! Hala deras flagga!' },
    { id: 'sjo_traff', scen: 'Sjöslaget', roll: 'matros', sprak: 'es', text: '¡Nos han dado, comandante!', sv: 'Vi är träffade, kommendör!' },
    { id: 'sjo_barroso', scen: 'Sjöslaget', roll: 'utkik', sprak: 'es', text: '¡Cháke! ¡El Amazonas viene a toda máquina! ¡Quiere embestirnos!', sv: 'Se upp! Amazonas kommer i full fart! Han vill ramma oss!' },
    { id: 'sjo_loss', scen: 'Sjöslaget', roll: 'utkik', sprak: 'es', text: '¡El brasileño leva anclas!', sv: 'Brasilianaren lättar ankar!' },
    { id: 'sjo_sjunker', scen: 'Sjöslaget', roll: 'matros', sprak: 'es', text: '¡Se hunde! ¡A los botes, pya\'e!', sv: 'Hon sjunker! Till båtarna, fort!' },
    { id: 'sjo_grund', scen: 'Sjöslaget', roll: 'matros', sprak: 'es', text: '¡Encallamos, comandante!', sv: 'Vi har gått på grund, kommendör!' },
    { id: 'sjo_slut', scen: 'Sjöslaget', roll: 'meza', sprak: 'es', text: 'Se acabó. Recojan a los heridos, de los dos lados.', sv: 'Det är över. Ta hand om de sårade, på båda sidor.' },

    // ── Sluten (utkast) ──
    { id: 'slut_militar', scen: 'Slutet: den militära segern', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, quietly and heavily, with sorrow held back',
      text: 'De hissade den vita flaggan en grå morgon. Kanonerna tystnade en efter en, som om de skämdes. Du hade gjort det som alla sa var omöjligt. Du slog tillbaka, och du slog hårdare än de någonsin hade slagit dig. Och det fungerade. Det är det svåraste att säga. Det fungerade. I byarna längs floden står husen kvar, men det är tyst i dem. Pojken längst in i klassrummet sitter nu på tronen han ville ha. Ingen mobbar honom längre. Ingen sitter bredvid honom heller. Var det här det bästa som kunde hända? Det är du som vet hur många som inte kom hem.' },
    { id: 'slut_diplomati', scen: 'Slutet: den diplomatiska segern', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, warm and hopeful, swelling slowly towards the end',
      text: 'Det började med ett brev som kom för sent till Lima. Det slutade med att en hel kontinent lyssnade. Vi är små, sa du, men vi är många. Först skrattade de. Sedan slutade de skratta. Den morgonen stod den paraguayanska armén ensam på slätten mot en mycket större. Och så, över kullen: Bolivias fanor. Perus. Chiles. Ecuadors. Ingen avlossade ett skott. En brasiliansk general sänkte långsamt sin värja, som en man som plötsligt förstår att rummet är fullt. Pojken längst in i klassrummet hade inte blivit starkare. Han hade slutat vara ensam. Och de två vid fönstret satte sig ner.' },
    { id: 'slut_demokrati', scen: 'Slutet: demokratin', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, poetic and tender, almost a whisper at the end',
      text: 'Det svåraste slaget utkämpades inte på någon flod. Det utkämpades i ett palats, med ord, mot en man som trodde att landet var han själv. Du vann inte över honom. Du vann över dem som stod runt honom. Vakten som sänkte geväret. Officeren som lade ner sin värja. Tjänaren som öppnade fönstret. Den som vågar förändra sig själv inifrån gör något modigare än den som besegrar en fiende. Han besegrar sina egna demoner. Folket röstade för fred, och kriget tog slut, inte för att någon vann det, utan för att ingen längre ville föra det. I klassrummet ställdes bänkarna i en ring.' },
    { id: 'slut_historia', scen: 'Slutet: som det verkligen gick', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, sober, slow and sorrowful',
      text: 'Det tog fem år. Det slutade vid Cerro Corá i norr, den första mars artonhundrasjuttio. Paraguay förlorade en stor del av sitt folk. Hur stor del grälar historikerna fortfarande om, men ingen grälar om att det var för många. Länder byggs upp igen, men det tog generationer. Pojken längst in i klassrummet blev en berättelse. Vissa berättar den som en hjältesaga, andra som en varning. Kanske är den båda. Det här var hur det faktiskt gick. Du har sett att det kunde ha gått annorlunda.' },
    { id: 'slut_mildare', scen: 'Slutet: ett mildare slut', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, sober and quiet, with a faint relief underneath the sorrow',
      text: 'Kriget tog slut i augusti 1869. Paraguay förlorade det. Men när Piribebuy hade fallit gick armén inte vidare upp i bergen. López fördes nedför floden i bojor på en brasiliansk ångare, förbi stranden där han en gång lät Marquês de Olinda föras in. Den 16 augusti hände ingenting på slätten vid Acosta Ñu. Gräset stod orört. Det är det enda monument det här slutet har: en dag då ingenting hände. Landet var slaget, fattigt och ockuperat, och det skulle ta generationer att bygga upp det igen. Men det fanns fler kvar som kunde bygga.' },
    { id: 'slut_sjukhus', scen: 'Slutet: sjukhuset i Piribebuy', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, very quietly, almost a whisper',
      text: 'I Piribebuy stod sjukhuset tomt när staden föll. De som hade legat där var redan över åsen, burna längs en bakväg i regnet. Det ändrade inte krigets gång. Det ändrade allt för dem som bars.' },
    { id: 'slut_exil', scen: 'Slutet: exilen', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, sober and slow, ending on an open question',
      text: 'Vid Cerro Corá bröt resterna av armén igenom och försvann norrut genom skogarna, mot Bolivia. Det ändrade ingenting och allt. Paraguay var slaget och ockuperat, precis som i historien. Men någonstans bortom Chaco fanns en fana, en regering i exil och några hundra man som aldrig hade kapitulerat. I klassrummet står en bänk tom. Ingen vet om han kommer tillbaka, och ingen vet om de vill det.' },
    { id: 'slut_fred_1866', scen: 'Slutet: freden med Argentina 1866', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, quiet and warm, unhurried, a small smile in the last sentence',
      text: 'Det slutade inte på något slagfält. Det slutade i en palmlund i regnet, med två trötta män och ett papper. Argentina gick hem. Brasilien stod kvar vid floden en vinter till, utan argentinskt bröd och argentinska hamnar, och sedan gick också kejsarens armé. Ingen i Buenos Aires kallade det en seger, och ingen i Asunción kallade det ett nederlag. De två vid fönstret hade slutat vara två. Mer än så behövdes inte.' },
    { id: 'slut_fred_lopez', scen: 'Slutet: freden 1866, López avgår', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, quiet and sober, with respect',
      text: 'Freden kostade en man. Francisco Solano López lämnade över till vicepresidenten och gick ombord på en ångare till Europa. Han såg aldrig palatset som byggdes åt honom färdigt. Men han gick som segraren från Curupayty, och de som stod på kajen levde.' },
    { id: 'slut_fred_land', scen: 'Slutet: freden 1866, priset', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, quiet and sober, a little bitter',
      text: 'Freden hade ett pris, och det stod på pappret i palmlunden. Kartan i klassrummet ritades om. Marskalken satt kvar. Folket glömde inte vad det kostade, men de levde för att minnas det.' },
    // ── Stationen efter varje slut (kritteckning på slutskärmen) ──
    { id: 'slut_station_svard', scen: 'Slutet: stationen', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, quiet and dry, letting the last sentence land', text: 'Spåren ligger kvar utanför stationen i Asunción, och tåget går i tid. Det är gott om plats i vagnarna.' },
    { id: 'slut_station_bordet', scen: 'Slutet: stationen', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, quiet and dry, letting the last sentence land', text: 'Utanför stationen i Asunción delar sig spåren. På skyltarna står namn på städer i andra länder.' },
    { id: 'slut_station_folket', scen: 'Slutet: stationen', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, quiet and dry, letting the last sentence land', text: 'På perrongen i Asunción trängs folk med korgar och höns. Tåget är försenat, och ingen av dem gör honnör.' },
    { id: 'slut_station_mildare', scen: 'Slutet: stationen', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, quiet and dry, letting the last sentence land', text: 'Utanför stationen i Asunción är spåren trasiga. Men någon har lagt dit en ny sliper.' },
    { id: 'slut_station_flickan', scen: 'Slutet: stationen', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, quiet and dry, letting the last sentence land', text: 'På perrongen står en flicka med två flätor. Hon väntar på ett tåg som inte går än.' },
    { id: 'slut_station_historia', scen: 'Slutet: stationen', roll: 'berattare', sprak: 'sv', stil: 'in Swedish, quiet and dry, letting the last sentence land', text: 'Vagnarna står kvar på stationen i Asunción. Utanför finns inga spår. Nu vet du varför.' },
    { id: 'slut_dolt', scen: 'Slutet: det dolda slutet', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, warm and direct, like a teacher speaking to one pupil after class',
      text: 'Du har slagit tillbaka hårdare. Du har hittat vänner. Du har förändrat dig själv. Tre gånger har du suttit längst in i klassrummet, och tre gånger har du valt olika. Det låg aldrig något rätt svar och väntade i lärarens bok. Det fanns bara det här: den som blir slagen får välja vem han blir efteråt. De två vid fönstret fick också välja. Nästa gång du ser ett bråk, på en skolgård eller mellan två länder, vet du något som de flesta inte vet. Du vet hur många sätt det kunde ha slutat på.' }
  ]
};
// Geminis anteckningar om 1860-talets språk, visas under samtalet på bryggan
// (Ordlistan nedan är Geminis anteckningar.)
FT.TAL.ordlista = [
  ['¡Válgame Dios!', 'Milde himmel. Så uttryckte en högre officer chockad misstro utan att tappa värdigheten.'],
  ['Cálculo de escritorio', 'Skrivbordskalkyl. En elak pik på den tiden: du räknar på papper i stället för att förstå verkligheten i fält.'],
  ['¡Caramba!', 'Låter tecknat i dag, men på 1860-talet var det ett spydigt och lite opassande utrop från en marinofficer.'],
  ['Los porteños', 'Folket från Buenos Aires, och i förlängningen argentinarna.'],
  ['Cincuenta varas', 'Femtio varas. Det gamla spanska längdmåttet vara är ungefär 84 centimeter.'],
  ['Un maldito ejercicio de salón', 'En förbaskad salongsövning. Maldito var starkt ur munnen på en hög chef, och salongsövning var den värsta förolämpningen mot en militär.']
];
// Guaraní i replikerna. Soldaterna talade guaraní, och från 1867 kom krigstidningar helt på guaraní.
FT.TAL.guarani = [
  ['Karai', 'Herr, señor. På guaraní kallades López Karai Guasu, den store herren.'],
  ['Che ra\'a', 'Min vän. Ur generalens mun blir det mest överlägset.'],
  ['Pya\'e', 'Fort, snabbt. Pya\'e, pya\'e betyder raska på.'],
  ['¡Cháke!', 'Se upp! Lever kvar i paraguayansk spanska än i dag.'],
  ['Ñandejára', 'Vår Herre, Gud. Ett utrop när något går riktigt snett.'],
  ['Jaha', 'Nu går vi. Ett vi som inkluderar den man talar till.']
];
FT.TAL.rad = function (id) { for (var i = 0; i < FT.TAL.rader.length; i++) if (FT.TAL.rader[i].id === id) return FT.TAL.rader[i]; return null; };
FT.TAL.scen = function (namn) { return FT.TAL.rader.filter(function (r) { return r.scen === namn; }); };
if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
