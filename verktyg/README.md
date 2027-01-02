# Verktygen bakom bilderboken

Behövs bara för den som vill ändra text, röst eller bild. Boken själv har inget byggsteg.

`ARB` är en arbetsmapp (standard: `arb/` i repot, som git struntar i). `MODELLER` är mappen med röstmodellerna (standard: `arb/modeller/`).

## Ändra en text
1. Ändra raden på alla fem språken i `manus/text1.py`, `text2.py` eller `text3.py`.
2. `python3 rost/tala.py sv,en,fr,es,it` läser in de ändrade raderna på nytt till `arb/ut/rost/`. Kopiera dem till `bok/rost/`.
3. `python3 manus/bygg.py` gör `js/bok/text_*.js`. Ändras en text utan att rösten läses in på nytt visas den rätt, men raden som läses markeras inte.
4. `python3 manus/rostmanus.py` och `node test/sprak.js`.

Rösten är Supertonic 3 (röst nummer 4) genom `sherpa-onnx` (pip). Modellen `sherpa-onnx-supertonic-3-tts-int8-2026-05-11` och `sherpa-onnx-whisper-small` ligger bland utgåvorna på github.com/k2-fsa/sherpa-onnx. `lyssna.py` låter en taligenkännare höra efter, `battre.py` läser om det som hördes sämst.

## Ändra en bild
`trasnitt/` modellerar figurerna (`figur.py`, `prylar.py`), ställer upp scenerna (`scener.py`), ljussätter dem i Blender (`pip install bpy`, plus numpy, scipy, scikit-image, opencv, OpenEXR, pillow) och snider dem till streck (`snida.py`).

- `python3 gor.py mapp/ s01 s14` ger provbilder, `python3 del.py s14` den färdiga bilden i `arb/ut/`.
- `python3 allt.py film s14` gör bildrutorna till en rörlig bild i `arb/film/`, som ffmpeg sätter ihop.
- `python3 tillgangar.py` lägger allt på plats i `bok/`.

En bild tar ungefär 10 till 30 sekunder. Alla ansikten ska få lika mycket ljus, vilket land figuren än kommer från.
