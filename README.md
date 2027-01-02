# Paraguay 1864 för telefonen

**Medan vi väntar på tåget** är en bilderbok med sju små spel. Den handlar om Paraguays krig 1864–1870 och är gjord för en telefon i en taxi. Tomasa Cabrera, 60 år, sitter på perrongen i Luque i mars 1914 och berättar medan tåget är sent. Hon läser högt på svenska, engelska, franska, spanska och italienska.

**Läs:** https://mikaelno76-ctrl.github.io/pm/

De tolv äldre spelen ur den stora [Paraguay](https://github.com/mikaelno76-ctrl/Paraguay) ligger kvar på https://mikaelno76-ctrl.github.io/pm/spel.html. Man når dem från bokens sista blad och från innehållet. Gamla länkar med `?spel=` går dit av sig själva.

## Bilderboken

- **Historien** är skriven efter en historikers genomgång med källor. Märkena på sidorna säger hur Tomasa vet: ögat (jag såg det), brevet (någon av oss var där), örat (sånt man säger). Inget märke betyder att det står i böckerna. Sista bladet, ”Vad var sant?”, säger vad som är påhittat.
- **Bilderna** är egna träsnitt i tredimensionell form: figurerna är modellerade, ljussatta och sedan snidade till streck, ungefär som soldaterna skar bilderna i tidningen Cabichuí 1867–68. Alla ansikten får lika mycket ljus. Tidningens hånbilder är inte förebild.
- **Spelen** är valda ur det stora spelet för att de är korta och går att förstå på en gång. De är omgjorda från grunden för boken:

| Spel | År | Fingret | Lämnar efter sig |
|---|---|---|---|
| Rälsen | 1861–64 | drar en väg | spelarens egen räls, som rivs upp i kapitel 9 |
| Maskinen | juni 1865 | håller, sedan fem slag | gryningen i fönstret |
| Bandaget | 1866 | lindar | två olika meningar |
| Vattnet | 1867 | följer en stig, drar ett lock | två olika meningar |
| Trycket | 1867 | gnider fram en bild | |
| Trossen | februari 1868 | trycker på en ring | trossen går alltid av |
| Festen | juli 1868 | håller liv i eldar | två olika meningar |
| Torget | 1870 | sopar | fyra korgar |

- **Reglerna för spelen:** handen visar rörelsen först, tiden går inte förrän man har gjort den själv, ingen kan förlora eller fastna, och det finns inga poäng. Från december 1868 till 1870 finns inga spel alls, med flit.
- **Boken bläddrar** med tryck till höger och vänster eller svep. Telefonens bakåtknapp går en sida tillbaka. Den vänder aldrig blad själv. Sidan, spelens utgång och rälsens form sparas i webbläsaren (`bok_v1`).

### Filerna

- `index.html` är boken. `js/bok/bok_data.js` har sidorna i ordning, `bok.js` bladen och rösten, `bok_spel.js` och `bok_spel2.js` spelen, `bok_ljud.js` ljuden och musiken, `text_sv.js` och de andra fyra texterna med röstens tider.
- `bok/` har bilderna (`bild/`, `spel/`, `mini/`), de rörliga träsnitten (`film/`), rösterna (`rost/<språk>/`) och typsnittet Vollkorn (fri licens, `typsnitt/LICENS.txt`).
- `bok/manus/` har röstmanuset på alla fem språken, om någon vill läsa in det på nytt. Varje rad börjar med filnamnet. Byts en röstfil stämmer inte markeringen av raden som läses, så ta då bort radens tider ur `R` i textfilen.
- `node test/sprak.js` kollar att alla språk har samma rader, att varje rad har en röst och att varje sida har en bild. `python3 test/bok.py` bläddrar igenom hela boken och spelar alla spel med ett provfinger.
- `verktyg/` har det som bilderna och rösten är gjorda med, och granskningarna med källor (`verktyg/granskning/`). Boken behöver inget av det för att fungera.
- Provkör en sida med `?k=7` (kapitel 7).

# De äldre spelen

## Vad som är annorlunda mot datorn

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

Flaggorna högst upp byter språk. Första gången följer spelet telefonens språk, och annat än de fem blir engelska. Valet sparas som `spel_sprak` och delas med Språngskiktet och Brickan på Grand. `?lang=fr` i adressen tvingar fram ett språk.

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
- Provkör direkt i ett spel med `spel.html?spel=duellen&direkt=1`.
