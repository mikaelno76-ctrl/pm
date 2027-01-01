# Paraguay 1864 för telefonen

Mobilversionen av [Paraguay](https://github.com/mikaelno76-ctrl/Paraguay). Tolv korta spel på två till sju minuter, gjorda för en pekskärm. Rösterna talar spanska. Texten finns på svenska, engelska, franska, spanska och italienska.

**Spela:** https://mikaelno76-ctrl.github.io/pm/

Sidan syns först när GitHub Pages är påslaget: Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.

## Vad som är annorlunda

- **En stor grön knapp** på startsidan. När ett spel är slut leder knappen till nästa.
- **Undertexten** är 20 punkter i rak stil. Den som talar står med namn ovanför.
- **Bakåtknappen** pausar spelet i stället för att kasta ut spelaren.
- **Kontrollerna är omgjorda** spel för spel:

| Spel | På datorn | På telefonen |
|---|---|---|
| Duellen i palatset | Välj bland många svar | Tre svar i taget, sedan en parad |
| Spräng bron | Sikta på ringar | Tryck var som helst på bron, närmaste plats väljs |
| Vem ljuger? | Små figurer | Bilden går närmare, och namnet på den som talar syns |
| Simma bland kajmaner | Fem tangenter | Dra för att svänga, en knapp för att dyka och hugga |
| Passagen | Mörkt, små mål, egna lysraketer | Ett inringat mål i taget, raketerna går av sig själva |
| Kajmanjakten | Tre knappar och en mätare | En knapp som byter ord |
| Lansar mot gevär | Lång ritt först | Rakt in i striden |
| Ta pansarskeppet | Sex man, sex sysslor var | Tre knappar, och den kloka lyser |
| Vem dödar soldaterna? | Journal, bok och arbetslag | Tryck på ett tält för att fråga, stäng ett vatten |

## Språken

Flaggorna högst upp på startsidan byter språk. Första gången följer spelet telefonens språk, och annat än de fem blir engelska. Valet sparas som `spel_sprak` och delas med Språngskiktet och Brickan på Grand. `?lang=fr` i adressen tvingar fram ett språk.

Engelskan och spanskan kommer till stor del från den stora versionen. Arkadspelets undertexter under slagsmålen finns på svenska, engelska och spanska. På franska och italienska visas de engelska. Ingen med språken som modersmål har läst texterna än.

## Vad som inte är med

Strategikriget, slagen, sjöslaget, lägret, verkstaden och de långa samtalen finns bara i den stora versionen. De behöver en stor skärm eller mer än några minuter. Sjukhuset och Acosta Ñu är för allvarliga för ett spel man väljer ur en meny i en taxi.

Slagsmålsspelet `arkad.html` har åldersgräns 18 och kommer aldrig som ”nästa spel”.

## För den som ändrar i koden

- Ren HTML och JavaScript, inget byggsteg. Under spelets gång skickas bara anonym statistik (`js/mobil/tratt.js`), och betyget om man trycker Skicka (`js/mobil/betyg.js`). Efter Vem ljuger? och när allt är spelat visas en ruta med länk till Relationspiloten (`js/mobil/relationspiloten.js`, där reglerna för den står). Spelen fungerar utan nät. Siffrorna syns i adminappen i repot relationspiloten.
- `js/mobil/` är mobilens eget: `pm_data.js` (spelen och deras ordning), `pm.js` (startsidan och flödet), `pm.css` (utseendet).
- `js/falttag/`, `js/aventyr/` och `js/narstrid/` är kopior från Paraguay. Rader som är ändrade för telefonen är märkta med ordet `telefonen` i en kommentar.
- Svenskan står kvar i koden och är nyckeln: skriv `Txt('Dag {0}', dag)`, aldrig bara `'Dag ' + dag`, och lägg en rad med alla fem språken i `js/mobil/sprak_texter.js`. Ändras en svensk text måste raden ändras likadant. `node test/sprak.js` säger till om något saknas. Motorn är `js/mobil/sprak.js`, samma fil som i `ua`.
- Rösterna hittas via den svenska texten. Ändras ett ord i en replik blir den raden tyst. På de andra språken räknar `ft_tal.js` ut vilken svensk rad som hör till.
- Provkör direkt i ett spel med `?spel=duellen&direkt=1`.
