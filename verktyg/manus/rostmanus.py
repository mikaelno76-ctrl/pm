# Skriver röstmanuset, en fil per språk: filnamnet och vad som ska sägas.
import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
import sys; sys.path.insert(0,ROT+'/verktyg/manus'); sys.path.insert(0,ROT+'/verktyg/rost'); import text3,re
T=text3.T; KAP={'s01':'k0','s03':'k1','s07':'k2','s10':'k3','s12':'k4','s15':'k5','s19':'k6','s23':'k7','s26':'k8','s29':'k9','torg.in':'k10'}
H={'sv':'Röstmanus på svenska. Tomasa Cabrera är sextio år och sitter på en perrong. Hon talar lugnt, lite torrt, och skyndar sig aldrig.\nVarje stycke är en fil: bok/rost/sv/<namn>.mp3. Chipa sägs ”tjipa”, Luque ”lókke”, Ña ”nja”, Cirilo ”sirílo”, Cabichuí ”kabitjoí”.','en':'Voice script in English. Tomasa Cabrera is sixty and sits on a station platform. She speaks calmly, a little dryly, and never hurries.\nEach paragraph is one file: bok/rost/en/<name>.mp3.','fr':'Texte à lire en français. Tomasa Cabrera a soixante ans, assise sur un quai. Elle parle calmement, un peu pince-sans-rire, sans jamais se presser.\nChaque paragraphe est un fichier : bok/rost/fr/<nom>.mp3.','es':'Guion de voz en español. Tomasa Cabrera tiene sesenta años y está sentada en un andén. Habla con calma, con humor seco, y nunca se apura.\nCada párrafo es un archivo: bok/rost/es/<nombre>.mp3.','it':'Copione in italiano. Tomasa Cabrera ha sessant’anni ed è seduta su un binario. Parla con calma, un po’ asciutta, e non ha mai fretta.\nOgni paragrafo è un file: bok/rost/it/<nome>.mp3.'}
for i,l in enumerate(['sv','en','fr','es','it']):
    r=[H[l],'']
    for k,a in T.items():
        if re.fullmatch(r'k\d+|v\d|undertitel',k): continue
        r.append(f"[{k.replace(':','_').replace('.','_')}]\n"+((T[KAP[k]][i]+'.\n') if k in KAP else '')+a[i]+'\n')
    open(ROT+f'/bok/manus/rostmanus_{l}.txt','w',encoding='utf8').write('\n'.join(r))
