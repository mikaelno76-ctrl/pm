# Paraguay 1864 för telefonen

Mobilversionen av [Paraguay](https://github.com/mikaelno76-ctrl/Paraguay). Tolv korta spel på två till sju minuter, gjorda för en pekskärm. Rösterna talar spanska, undertexten är svensk.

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

## Vad som inte är med

Strategikriget, slagen, sjöslaget, lägret, verkstaden och de långa samtalen finns bara i den stora versionen. De behöver en stor skärm eller mer än några minuter. Sjukhuset och Acosta Ñu är för allvarliga för ett spel man väljer ur en meny i en taxi.

Slagsmålsspelet `arkad.html` har åldersgräns 18 och kommer aldrig som ”nästa spel”.

## För den som ändrar i koden

- Ren HTML och JavaScript, inget byggsteg. Under spelets gång skickas bara anonym statistik (`js/mobil/tratt.js`), och betyget om man trycker Skicka (`js/mobil/betyg.js`). Efter Vem ljuger? och när allt är spelat visas en ruta med länk till Relationspiloten (`js/mobil/relationspiloten.js`, där reglerna för den står). Spelen fungerar utan nät. Siffrorna syns i adminappen i repot relationspiloten.
- `js/mobil/` är mobilens eget: `pm_data.js` (spelen och deras ordning), `pm.js` (startsidan och flödet), `pm.css` (utseendet).
- `js/falttag/`, `js/aventyr/` och `js/narstrid/` är kopior från Paraguay. Rader som är ändrade för telefonen är märkta med ordet `telefonen` i en kommentar.
- Rösterna hittas via texten på skärmen. Ändras ett ord i en replik blir den raden tyst.
- Provkör direkt i ett spel med `?spel=duellen&direkt=1`.
