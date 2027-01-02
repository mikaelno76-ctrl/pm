# Lägger bilderna på plats i spelet: beskär rörliga delar, gör miniatyrer, ikon och delningsbild.
import os as _o; ROT=_o.environ.get('PM') or _o.path.abspath(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'..','..')); ARB=_o.environ.get('ARB') or ROT+'/arb'; MODELLER=_o.environ.get('MODELLER') or ARB+'/modeller'      # se verktyg/README.md
import os,glob,json,sys; from PIL import Image; import numpy as np
F=os.environ.get('UT',ARB+'/ut/'); T=ROT+'/bok/'; [os.makedirs(T+d,exist_ok=True) for d in('bild','spel','mini','film')]
def sp(im,f,q=80): im.save(f,quality=q,method=6)
for f in glob.glob(F+'bild/*.webp'): open(T+'bild/'+os.path.basename(f),'wb').write(open(f,'rb').read())
import cv2
KANT=dict(g_hammare=7,g_kanna=7,g_hand=6,g_lok=7,g_vagn=7,g_pansar=6,g_monitor=6,g_mus0=7,g_mus1=7,g_mus2=7,g_kvast=7,g_kv0=5,g_kv1=5,g_kv2=5,g_kv3=5,g_kv4=7,g_kanot=5,g_lock=5)
def kant(im,r):   # en rand av papper runt om, så att delen syns mot en mörk bild
    a=np.array(im.convert('RGBA')).astype(np.float32); m=(a[...,3]/255); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)); d=cv2.GaussianBlur(cv2.dilate(m,k),(0,0),1.1); P=np.array([239,229,207],np.float32); al=m+(1-m)*d; rgb=(a[...,:3]*m[...,None]+P*((1-m)*d)[...,None])/np.maximum(al,1e-4)[...,None]; return Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8),'RGBA')
SNAL=['g_eld0','g_eld1','g_eld2','g_mus0','g_mus1','g_mus2','g_kanot','g_kvast','g_kv0','g_kv1','g_kv2','g_kv3','g_kv4']
DEL={}; HEL=['g_vevskiva','g_stang','g_kors']+[f'g_band{i}' for i in range(5)]
for f in sorted(glob.glob(F+'spel/*.webp')):
    n=os.path.basename(f)[:-5]; im=Image.open(f)
    if n in HEL:
        b=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); b=(max(0,b[0]-3),max(0,b[1]-3),min(im.width,b[2]+3),min(im.height,b[3]+3)); DEL[n]=[b[0],b[1],b[2]-b[0],b[3]-b[1]]; im=im.crop(b)
    if n in SNAL: b=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); r=KANT.get(n,1)+2; c=Image.new('RGBA',(b[2]-b[0]+2*r,b[3]-b[1]+2*r),(239,229,207,0)); c.paste(im.crop(b),(r,r)); im=c
    if n=='g_hand':
        b=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); im=im.crop((b[0]-6,b[1]-6,b[2]+6,b[3]+6)); a=np.array(im.getchannel('A'))>20; rad=np.where(a[12])[0]; TIPP=[round(float(rad.mean())/im.width,3),.03]
    if n in KANT: im=kant(im,KANT[n])
    sp(im,T+f'spel/{n}.webp',82)
js=open(ROT+'/js/bok/bok_data.js').read().split('/* matt')[0].rstrip()+'\n/* matt: var de lösa delarna satt i sina bilder [x, y, bredd, höjd], och var fingertoppen sitter på handen */\nBOK.DEL = '+json.dumps(DEL)+';\nBOK.HANDTIPP = '+json.dumps(TIPP if 'TIPP' in globals() else [.3,.01])+';\n'
open(ROT+'/js/bok/bok_data.js','w').write(js)
K=dict(k0='s01',k1='s03',k2='s07',k3='s10',k4='s12',k5='s15',k6='s19',k7='s23',k8='s26',k9='s29',k10='s39')
for k,s in K.items():
    f=F+f'bild/{s}.webp'
    if os.path.exists(f): im=Image.open(f).convert('RGB'); w=im.width; a=int(w*.8); im.crop(((w-a)//2,(im.height-a)//2,(w+a)//2,(im.height+a)//2)).resize((150,150),Image.LANCZOS).save(T+f'mini/{k}.webp',quality=78,method=6)
print(DEL,len(os.listdir(T+'bild')),len(os.listdir(T+'spel')))
