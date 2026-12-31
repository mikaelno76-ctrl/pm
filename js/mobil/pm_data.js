/* Paraguay 1864 för telefonen – innehållet (js/mobil/pm_data.js).
   Här bestäms vilka spel som finns, i vilken ordning de kommer och vad startsidorna säger.
     typ    'mo' = ett av momenten i js/falttag, 'prolog', 'flod' = floden i Åskstenen, 'match' = vänskapsmatchen, 'sida' = en egen sida
     min    ungefär hur många minuter det tar
     ett    en enda mening: vad det går ut på
     gor    högst tre rader om vad fingret ska göra: [bild, text]. Bilderna: tryck, dra, hall, lyssna, val, tid
     ligg   true = telefonen på sidan */
window.PM = window.PM || {};
PM.STOPP = {
  duellen: { typ: 'mo', namn: 'Duellen i palatset', min: 3, slag: 'Fäkta med ord', ett: 'Han fäktas bättre än du. Så du får vinna med ord.',
    gor: [['val', 'Välj svaret som biter på det han säger.'], ['tid', 'Parera sedan hugget innan tiden är ute.']] },
  bron: { typ: 'mo', namn: 'Spräng bron', min: 2, slag: 'Välj', ett: 'Du har tre kaggar krut, en bro och en stubin. Och folk på båda sidor.',
    gor: [['tryck', 'Tryck på bron där kaggarna ska ligga.'], ['val', 'På morgonen: tänd stubinen, eller riv den.']] },
  logn: { typ: 'mo', spel: 'chile', extra: { minne: 'logn' }, namn: 'Vem ljuger?', min: 3, slag: 'Hela baksätet kan gissa', ett: 'Tre rådgivare som en gång var tjuvar. En av dem ljuger, varje gång.',
    gor: [['lyssna', 'Hör vad de tre säger.'], ['tryck', 'Peka ut den som ljuger.']] },
  floden: { typ: 'av', namn: 'Simma bland kajmaner', min: 3, slag: 'Överlev', ett: 'Någon måste över floden med ett rep. Det är du.',
    gor: [['dra', 'Dra fingret åt sidan för att svänga. Du simmar av dig själv.'], ['hall', 'Håll inne knappen för att dyka under kajmanerna.']] },
  urquiza: { typ: 'mo', namn: 'Tjuvlyssna vid eldarna', min: 3, slag: 'Smyg', ett: 'Smyg genom ett fiendeläger och hör vad ryttarna egentligen tycker om kriget.',
    gor: [['tryck', 'Tryck dit Rojas ska smyga.'], ['lyssna', 'Stanna i kanten av eldskenet. Där hör du, men syns inte.'], ['tid', 'Håll dig undan vakterna med lyktor.']] },
  vakten: { typ: 'match', namn: 'Vänskapsmatchen', min: 2, slag: 'Slåss, utan blod', ligg: true, ett: 'Presidentens livvakt vill mäta sig med din starkaste man. På skoj, säger han.',
    gor: [['tryck', 'Slag och spark till höger.'], ['hall', 'Gå till vänster. Håll skölden för att blockera.']] },
  passagen: { typ: 'mo', namn: 'Kanonerna vid floden', min: 2, slag: 'Skjut', ett: 'Pansarskepp i natten, och kulorna studsar. Hitta det som går sönder.',
    gor: [['tryck', 'Tryck på det som ringas in: rep, skorsten och öppna luckor.'], ['tid', 'Kulan behöver ett ögonblick på sig.']] },
  natten: { typ: 'mo', namn: 'Natten i skogen', min: 6, slag: 'Rysare', ett: 'En patrull kom inte tillbaka. Det enda som hördes var en vissling.', gor: [['lyssna', 'Bäst med ljud. Allt som sägs står också i text.'], ['val', 'Skogen har regler. Välj klokt.']] },
  jakt: { typ: 'jakt', namn: 'Kajmanjakten', min: 2, slag: 'Pricka rätt ögonblick', ett: 'Kvällsmat med tänder. Tre man, en fackla och ett rep.', gor: [['tryck', 'Kasta lazon när ögonen lyser.'], ['tid', 'Tryck igen när ringarna möts.']] },
  pampan: { typ: 'mo', namn: 'Lansar mot gevär', min: 2, slag: 'Våga vänta', ett: 'Sextio ryttare mot fyrahundra gevär. Men gevär måste laddas om.', gor: [['val', 'Locka fram deras salva.'], ['tid', 'Anfall medan de laddar om.']] },
  kanoter: { typ: 'mo', namn: 'Ta pansarskeppet', min: 7, slag: 'Äventyr i fyra delar', ett: 'Fem man i kanoter ska ta ett pansarskepp. Med båge, kniv och rep.',
    gor: [['hall', 'Håll fingret där du vill paddla. Släpp och driv.'], ['tid', 'Ligg still när ljuset sveper över er.'], ['val', 'Styr mot skeppets stäv.']] },
  kolera: { typ: 'mo', namn: 'Vem dödar soldaterna?', min: 5, slag: 'Deckare', ett: 'Folk dör i lägret och ingen vet varför. Hitta källan innan den hittar fler.',
    gor: [['tryck', 'Tryck på ett kompani och hör hur de lever.'], ['val', 'Tryck på en vattenplats för att stänga den.'], ['tid', 'Varje natt kostar liv.']] },
  prolog: { typ: 'prolog', namn: 'Varför blev det krig?', min: 2, slag: 'Se och lyssna', ett: 'Hur ett litet land blev bäst i klassen, och vad de andra tyckte om det.' },
  arkad: { typ: 'sida', url: 'arkad.html', namn: 'Sangre, Barro y Caña', min: 5, slag: 'Slagsmål, från 18 år', vuxen: true, ligg: true, ett: 'Blodigt, grovt och fullständigt orimligt. Zombier, och en gubbe som letar efter sin flaska.' }
};
// Ordningen när man trycker Spela och sedan Nästa. Arkadspelet är aldrig med här, eftersom det har åldersgräns.
PM.RESA = ['duellen', 'bron', 'logn', 'floden', 'urquiza', 'vakten', 'passagen', 'natten', 'jakt', 'pampan', 'kanoter', 'kolera'];
PM.LISTA = PM.RESA.concat(['prolog', 'arkad']);
// Andelen av höjden som bilden får i de spel som delar skärmen mellan bild och text
PM.DELAD = { natten: 0.48, bron: 0.5, duellen: 0.44, chile: 0.42, pampan: 0.56 };
// Hur mycket närmare bilden går i de delade scenerna: k = förstoring, x och y = vad som hamnar i mitten
PM.ZOOM = { chile: { k: 1.62, x: 0.44, y: 0.44 }, natten: { k: 1.25, x: 0.47, y: 0.42 } };
// Vänskapsmatchen, texterna ur Chileresan (C.VAKTEN i js/falttag/ft_chile_manus2.js)
PM.MATCH = {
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
