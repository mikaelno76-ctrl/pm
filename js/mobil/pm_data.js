/* Paraguay 1864 för telefonen – innehållet (js/mobil/pm_data.js).
   Här bestäms vilka spel som finns, i vilken ordning de kommer och vad startsidorna säger.
     typ    'mo' = ett av momenten i js/falttag, 'prolog', 'flod' = floden i Åskstenen, 'match' = vänskapsmatchen, 'sida' = en egen sida
     min    ungefär hur många minuter det tar
     ett    en enda mening: vad det går ut på
     gor    högst tre rader om vad fingret ska göra: [bild, text]. Bilderna: tryck, dra, hall, lyssna, val, tid
     ligg   true = telefonen på sidan */
window.PM = window.PM || {};
PM.STOPP = {
  duellen: { typ: 'mo', namn: Txt('Duellen i palatset'), min: 3, slag: Txt('Fäkta med ord'), ett: Txt('Han fäktas bättre än du. Så du får vinna med ord.'),
    gor: [['val', Txt('Välj svaret som biter på det han säger.')], ['tid', Txt('Parera sedan hugget innan tiden är ute.')]] },
  bron: { typ: 'mo', namn: Txt('Spräng bron'), min: 2, slag: Txt('Välj'), ett: Txt('Du har tre kaggar krut, en bro och en stubin. Och folk på båda sidor.'),
    gor: [['tryck', Txt('Tryck på bron där kaggarna ska ligga.')], ['val', Txt('På morgonen: tänd stubinen, eller riv den.')]] },
  logn: { typ: 'mo', spel: 'chile', extra: { minne: 'logn' }, namn: Txt('Vem ljuger?'), min: 3, slag: Txt('Hela baksätet kan gissa'), ett: Txt('Tre rådgivare som en gång var tjuvar. En av dem ljuger, varje gång.'),
    gor: [['lyssna', Txt('Hör vad de tre säger.')], ['tryck', Txt('Peka ut den som ljuger.')]] },
  floden: { typ: 'av', namn: Txt('Simma bland kajmaner'), min: 3, slag: Txt('Överlev'), ett: Txt('Någon måste över floden med ett rep. Det är du.'),
    gor: [['dra', Txt('Dra fingret åt sidan för att svänga. Du simmar av dig själv.')], ['hall', Txt('Håll inne knappen för att dyka under kajmanerna.')]] },
  urquiza: { typ: 'mo', namn: Txt('Tjuvlyssna vid eldarna'), min: 3, slag: Txt('Smyg'), ett: Txt('Smyg genom ett fiendeläger och hör vad ryttarna egentligen tycker om kriget.'),
    gor: [['tryck', Txt('Tryck dit Rojas ska smyga.')], ['lyssna', Txt('Stanna i kanten av eldskenet. Där hör du, men syns inte.')], ['tid', Txt('Håll dig undan vakterna med lyktor.')]] },
  vakten: { typ: 'match', namn: Txt('Vänskapsmatchen'), min: 2, slag: Txt('Slåss, utan blod'), ligg: true, ett: Txt('Presidentens livvakt vill mäta sig med din starkaste man. På skoj, säger han.'),
    gor: [['tryck', Txt('Slag och spark till höger.')], ['hall', Txt('Gå till vänster. Håll skölden för att blockera.')]] },
  passagen: { typ: 'mo', namn: Txt('Kanonerna vid floden'), min: 2, slag: Txt('Skjut'), ett: Txt('Pansarskepp i natten, och kulorna studsar. Hitta det som går sönder.'),
    gor: [['tryck', Txt('Tryck på det som ringas in: rep, skorsten och öppna luckor.')], ['tid', Txt('Kulan behöver ett ögonblick på sig.')]] },
  natten: { typ: 'mo', namn: Txt('Natten i skogen'), min: 6, slag: Txt('Rysare'), ett: Txt('En patrull kom inte tillbaka. Det enda som hördes var en vissling.'), gor: [['lyssna', Txt('Bäst med ljud. Allt som sägs står också i text.')], ['val', Txt('Skogen har regler. Välj klokt.')]] },
  jakt: { typ: 'jakt', namn: Txt('Kajmanjakten'), min: 2, slag: Txt('Pricka rätt ögonblick'), ett: Txt('Kvällsmat med tänder. Tre man, en fackla och ett rep.'), gor: [['tryck', Txt('Kasta lazon när ögonen lyser.')], ['tid', Txt('Tryck igen när ringarna möts.')]] },
  pampan: { typ: 'mo', namn: Txt('Lansar mot gevär'), min: 2, slag: Txt('Våga vänta'), ett: Txt('Sextio ryttare mot fyrahundra gevär. Men gevär måste laddas om.'), gor: [['val', Txt('Locka fram deras salva.')], ['tid', Txt('Anfall medan de laddar om.')]] },
  kanoter: { typ: 'mo', namn: Txt('Ta pansarskeppet'), min: 7, slag: Txt('Äventyr i fyra delar'), ett: Txt('Sex man i kanoter ska ta ett pansarskepp. Med kniv och rep.'),
    gor: [['hall', Txt('Håll fingret där du vill paddla. Släpp och driv.')], ['tid', Txt('Ligg still när ljuset sveper över er.')], ['val', Txt('Styr mot skeppets stäv.')]] },
  kolera: { typ: 'mo', namn: Txt('Vem dödar soldaterna?'), min: 5, slag: Txt('Deckare'), ett: Txt('Folk dör i lägret och ingen vet varför. Hitta källan innan den hittar fler.'),
    gor: [['tryck', Txt('Tryck på ett kompani och hör hur de lever.')], ['val', Txt('Tryck på en vattenplats för att stänga den.')], ['tid', Txt('Varje natt kostar liv.')]] },
  prolog: { typ: 'prolog', namn: Txt('Varför blev det krig?'), min: 2, slag: Txt('Se och lyssna'), ett: Txt('Hur ett litet land blev bäst i klassen, och vad de andra tyckte om det.') },
  arkad: { typ: 'sida', url: 'arkad.html', namn: Txt('Sangre, Barro y Caña'), min: 5, slag: Txt('Slagsmål, från 18 år'), vuxen: true, ligg: true, ett: Txt('Blodigt, grovt och fullständigt orimligt. Zombier, och en gubbe som letar efter sin flaska.') }
};
// Ordningen när man trycker Spela och sedan Nästa. Arkadspelet är aldrig med här, eftersom det har åldersgräns.
PM.RESA = ['duellen', 'bron', 'logn', 'floden', 'urquiza', 'vakten', 'passagen', 'natten', 'jakt', 'pampan', 'kanoter', 'kolera'];
PM.LISTA = PM.RESA.concat(['prolog', 'arkad']);
// Andelen av höjden som bilden får i de spel som delar skärmen mellan bild och text
PM.DELAD = { natten: 0.48, bron: 0.4, duellen: 0.44, chile: 0.42, pampan: 0.56 };
// Hur mycket närmare bilden går i de delade scenerna: k = förstoring, x och y = vad som hamnar i mitten
PM.ZOOM = { chile: { k: 1.62, x: 0.44, y: 0.44 }, natten: { k: 1.25, x: 0.47, y: 0.42 } };
// Vänskapsmatchen, texterna ur Chileresan (C.VAKTEN i js/falttag/ft_chile_manus2.js)
PM.MATCH = {
  kort: { rubrik: Txt('Bloom mot Mardones'), text: [Txt('En vänskapsmatch på Playa Ancha. Den som ligger har förlorat, och ingen blir skadad på riktigt.'), Txt('I kriget är närstriden något annat, och där står ingen läkare bredvid och räknar.')],
    rad: [Txt('Gå fram och tillbaka för att hålla avståndet. Det var det Takeda menade.'), Txt('Blockera när han slår. Slå tillbaka när han just har slagit.'), Txt('Varva slag, spark och grepp. Den som bara gör en sak blir läst.')],
    pek: Txt('Pilarna går. Håll skölden för att blockera. Knapparna till höger slår, sparkar och greppar.'), tang: Txt('Piltangenterna går. A slår, S sparkar, D greppar och Q blockerar.'),
    start: Txt('Ställ upp ›'), hoppa: Txt('Låt Bloom slippa') },
  motst: Txt('Sargento Mardones, presidentens livvakt'),
  seger: [Txt('MARDONES GER SIG'), Txt('Han slår handflatan i gräset, två gånger.')],
  forlust: [Txt('BLOOM I GRÄSET'), Txt('Mardones räcker honom handen.')],
  efterKort: { vann: [Txt('Mardones sitter i gräset och håller sig om käken. Han ser gladare ut än han har gjort på hela dagen.'), Txt('Takeda nickar, en gång.')],
    forlorade: [Txt('Bloom sitter i gräset och känner efter om näsan sitter kvar. Mardones har räckt honom handen två gånger.'), Txt('Takeda säger ingenting. Det är inte samma tystnad som i går.')],
    hoppade: [Txt('Bloom skakar på huvudet, och Mardones bugar och tar på sig rocken igen. Det blir en annan dag.')] },
  igen: Txt('En gång till'), vidare: Txt('Vidare'),
  lunchen: { vann: Txt('Mardones äter med vänster hand och höjer glaset mot Bloom varje gång han dricker.'), forlorade: Txt('Bloom äter med en våt trasa mot näsan. Mardones har lagt den bästa köttbiten på hans tallrik.') }
};
