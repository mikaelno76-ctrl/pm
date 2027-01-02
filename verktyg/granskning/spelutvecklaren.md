# Slutgranskning av bilderboken

Provat i 360 × 640 och 360 × 560 med riktiga pekhändelser: varje ny fingertopp får ett nytt nummer, som på en telefon. `test/bok.py` använder musen och ser därför inte fel 1. Cirka sex minuters webbläsartid. Ingen iPhone är provad.

**Omdöme:** spelen förstås utan att läsa, och boken är mycket bättre än min plan. Fem saker måste rättas först. Jag har provat lösningarna på 1–4 genom att byta texten på vägen till webbläsaren (`slut/p6.py`, exakta rader där). Alla fyra fungerar. Repot är orört.

## MÅSTE

**1. Ett nytt finger inom 0,25 s räknas inte.** `bok_spel.js` rad 60.
Lyfter man tummen och sätter ner den igen snabbt ignoreras den helt, hur länge man än håller. Gäller Maskinen, Vattnet och Festen.
- Åtta snabba hammarslag: fyra räknades.
- Tummen från en eld till nästa på 0,15 s: den nya elden fortsatte slockna under fingret.
- Nästa stig i Vattnet: ingenting hände.

Ändra villkoret till `… && S.ner && !upptid) return;`, och längre fram på raden:
`var igen = upptid > 0; upptid = 0; if (S.ner && !igen) return; if (igen && !S.slut && D.upp) D.upp(S, S.x, S.y); S.ner = true;`

**2. Trycket: den som gnider vidare bläddrar bort poängen.** `bok.js` rad 110 och 112.
Bilden är klar efter tre drag, men inget säger det. Nästa drag räknas som svep. I alla tre proven hamnade jag på s23 utan att ha sett ”Det blev mamma”, sedan tillbaka, sedan fram igen.
Sätt `klartT = performance.now()` i `fram()`. I `pointerdown`, när `klart`: kör `e.stopPropagation()` om det gått mindre än 2,5 s, och förläng tiden så länge fingret gnider. Efter det bläddrar ett tryck som vanligt.

**3. Svep hoppar över spelen.** `bok.js` rad 167 och 168.
Den som bläddrar med svep sveper förbi alla sju spelen i samma rytm och märker det inte. Svep framåt och högerpil på en spelsida ska starta spelet:
`if (dx < 0 && blad && blad.S.typ === 'spel') { spela(blad.S); return; }`

**4. Dubbeltryck på ”Din tur” hoppar över spelet.** `bok_spel.js` rad 53.
Spelets ”Hoppa över” ligger delvis på samma plats som ”Din tur” (95 bildpunkter brett, upp till 19 högt, på alla sju). Andra trycket gick till nästa sida. Ignorera knappen de första 700 ms.

**5. Länken till Whighams bok är trasig.** `bok.js` rad 122.
Där står `20.5.12657`. Enligt historikerns rapport ska det vara `20.500.12657`. Något har kortat talet, så titta efter samma sak på andra ställen. Jag kan inte öppna länken härifrån.

## BÖR

**6. Två spel blir aldrig klara av sig själva.** Maskinen (`bok_spel.js` rad 169) och locket i Vattnet (`bok_spel2.js` rad 29) väntade i fyra respektive två minuter spoltid utan att hjälpa till. Man är inte fast, för ”Hoppa över” finns, men de andra fem löser sig själva på 18–54 s. Låt Julián laga ett fel, och locket glida till brunnen, efter 14 s stillhet.

**7. Trossen är för kort: 9 s.** Det är bokens enda skjutspel, och texten ”Järn. Kulan studsade …” tar nästan halva tiden att läsa upp. Tre träffar i stället för två (`bok_spel2.js` rad 74) räcker.

**8. Trossen ritar tyngst.** Omkring 7 ms JavaScript per bildruta med sex gånger bromsad processor; de andra låg nära noll. Måla stjärnorna och de 150 ljusstrecken (rad 83–84) på en egen duk, och om tio gånger i sekunden. Festen är inget problem där. Målningen på en billig telefon är inte mätt.

**9. Bandaget pekar på två ställen.** Ringen sitter på rullen till höger, handen ritar cirkeln till vänster. Börja med rullen där cirkeln börjar: `S.rulle = [275, 995]` (`bok_spel.js` rad 209).

**10. Trycket är över för fort:** 4 s. Höj gränsen från .62 till .78 (`bok.js` rad 109). Rita om högst en gång per bildruta, inte för varje pekhändelse.

**11. Bakåtknappen två gånger i rad på Android.** Chrome kan hoppa över historik som lagts till utan att någon rört skärmen, och då lämnar andra trycket boken. Det här tror jag, det går inte att prova här. Säkrare: lägg till en post i historiken varje gång ett tryck vänder ett blad framåt, i stället för inne i `popstate` (rad 154).

**12. iPhone, tror jag:**
- Efter låst skärm eller samtal kan bakgrundsljudet förbli tyst tills nästa spel. Anropa `Ljud.start()` i `pointerup` (rad 167).
- Töm filmen när bladet tas bort (rad 83): `removeAttribute('src'); load()`.
- Långt tryck på en bild öppnar telefonens bildmeny. `-webkit-touch-callout: none` på `.bild img`, och stoppa `contextmenu` i hela boken.

**13. Provet:** låt `test/bok.py` använda pekhändelser med nytt nummer varje gång. Mönster i `slut/gem.py`. Ta inte med `test/__pycache__`.

## Tider, spelat av en klumpig nybörjare

| Spel | Tid | Omdöme |
|---|---|---|
| Rälsen | 13 s | Lagom. Rakt in i sjön och släppt mitt i: gick bra. |
| Maskinen | 18 s | Lagom, bäst av alla. |
| Bandaget | 17 s | Lagom. Gnugga i sidled ger ingenting. |
| Vattnet | 20 s | Lagom. |
| Trossen | 9 s | För kort. |
| Festen | 54 s + övning | På gränsen, men musikerna som går bär det. |
| Torget | 16 s | Lagom. |
| Trycket | 4 s | För kort. |

Uppläsningen av alla blad är knappt 12 minuter. Med spel och bläddring blir hela boken ungefär 17.

## Bra

- Handen, ringen och en enda mening räcker, bedömer jag. Låt ändå tre riktiga personer prova.
- Fel ställe straffas aldrig. Fel ände av rälsen, slumptryck i Trossen, tryck i stället för svep på torget: inget händer, och handen kommer tillbaka.
- All text finns på bladen, tecken för tecken, på svenska.
- ”Hoppa över” direkt efter att bladet vänts är skyddat, likaså två snabba tryck på ett vanligt blad.
- Bakåt ur spel, innehåll och blad fungerar. ”Vidare” kan inte tryckas av misstag.
- Minnet är lika stort efter 53 blad (några hundra små noder blir kvar, ofarligt). Inga filmer kvar, inga skriptfel.
- Allt ryms med adressfältet uppe (360 × 560).
- Att inget spel finns mellan Festen och torget.
