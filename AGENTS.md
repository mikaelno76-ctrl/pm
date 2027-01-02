# Regler för den som arbetar här

Samma regler som i Paraguay-repot gäller, och dessutom:

- Argentina och Brasilien är inte skurkar, och Paraguay är inte hjältar. López förhärligas inte.
- Våld är återhållet, utom i `arkad.html` som har åldersgräns 18. Kärlek är aldrig explicit.
- Inget upphovsrättsskyddat material.
- Allt ska gå att spela stående på en telefon som är 360 bildpunkter bred, med en tumme. Undantaget är Vänskapsmatchen och arkadspelet, som är liggande.
- Knappar är minst 48 bildpunkter höga, och startknappen syns utan att man rullar.
- All text som syns ska finnas på svenska, engelska, franska, spanska och italienska. Kör `node test/sprak.js` efter varje ändring i text. Franska och italienska blir ofta längre än svenskan, så titta på 360 bildpunkters bredd.
- Ändra inte sparnycklarna `pm_v1` och `bok_v1`. Nyckeln `falttag_resa_ljud` delas med den stora versionen.
- Skriv i varje commit vad som är provat och vad som inte är det.
- Bilderboken (`index.html`, `js/bok/`, `bok/`) har egna regler:
  - Historien går före spelet. Ändra inget årtal, namn eller antal utan källa, och skriv i commiten var det står.
  - Märket på en sida måste stämma: ögat bara för det Tomasa kan ha sett, örat bara för det som är osäkert.
  - Högst 45 ord per sida på svenska. Spelen ska gå att förstå utan att läsa, och ingen ska kunna förlora.
  - Kapitel 9 har inga spel. Sidan utan ord (s36) ska vara tyst.
  - Ingen reklam i boken, varken för Relationspiloten eller för spelet med åldersgräns.
  - Ändras en text måste alla fem språken och rösterna ändras. Kör `node test/sprak.js`.
