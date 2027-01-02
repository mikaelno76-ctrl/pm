"""Träsnittet: skär en bild ur lagren från Blender. Korta snitt följer formen, mörkret avgör hur mycket trä som står kvar."""
import numpy as np,cv2,json,sys
from las import las
PL={0:None,1:(178,52,34),2:(70,104,122),3:(201,150,72),4:(104,118,62),5:(214,168,122),6:(232,134,58),7:(158,104,70),8:(209,141,101)}
def papper(h,w,fro=3,ton=(240,228,203)):
    r=np.random.default_rng(fro); g=r.standard_normal((h,w)).astype(np.float32); g1=cv2.GaussianBlur(g,(0,0),1.1); g2=cv2.GaussianBlur(r.standard_normal((h//8+1,w//8+1)).astype(np.float32),(0,0),5); g2=cv2.resize(g2,(w,h),interpolation=cv2.INTER_CUBIC)
    f=np.zeros((h,w),np.float32)
    for _ in range(int(h*w/5200)):
        x,y,a,l=r.uniform(0,w),r.uniform(0,h),r.uniform(0,np.pi),r.uniform(6,26)*h/900; cv2.line(f,(int(x),int(y)),(int(x+np.cos(a)*l),int(y+np.sin(a)*l)),float(r.uniform(-1,1)),1,cv2.LINE_AA)
    f=cv2.GaussianBlur(f,(0,0),.8); v=1+.014*g1/g1.std()+.016*g2/g2.std()+.030*f; return np.clip(np.array(ton,np.float32)[None,None]*v[...,None],0,255)
def lic(n,vx,vy,L):
    vx,vy=vx.astype(np.float32),vy.astype(np.float32); h,w=n.shape; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); s=n.copy(); tot=1.0
    for sg in(1,-1):
        x,y=X.copy(),Y.copy(); ux,uy=vx*sg,vy*sg
        for k in range(1,L+1):
            x=(x+ux).astype(np.float32); y=(y+uy).astype(np.float32); a=cv2.remap(vx,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); b=cv2.remap(vy,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); d=np.sign(a*ux+b*uy); d[d==0]=1; ux,uy=a*d,b*d; wt=.5+.5*np.cos(np.pi*k/(L+1)); s+=wt*cv2.remap(n,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); tot+=wt
    return s/tot
def rang(a):
    f=a.ravel(); s=np.argsort(f[::7]); k=np.sort(f[::7]); return (np.searchsorted(k,f)/len(k)).reshape(a.shape).astype(np.float32)
def snida(exr,ut,kam=None,X=2,vag=7.0,L=26,kontrast=1.5,mitt=.44,svart=.10,vitt=.93,fro=1,himmel='linjer',plattor=True,ram=True,spara=None,ljus=1.0,brus_fro=None,kant=1.0,himmelton=None,finhet=.66,hudljus=1.30,sprite=False,natt=False,plattton=1.0,kvalitet=86):
    c=las(exr); k=c['ViewLayer.Combined'][...,:3].mean(-1).astype(np.float32); nx,ny,nz=[c['ViewLayer.Normal.'+a].astype(np.float32) for a in 'XYZ']; z=c['ViewLayer.Depth.Z'].astype(np.float32); oi=np.rint(c['ViewLayer.Object Index.X']).astype(np.int32); mi=np.rint(c['ViewLayer.Material Index.X']).astype(np.int32)
    from scen_data import MATL
    h0,w0=k.shape; h,w=h0*X,w0*X; up=lambda a,i=cv2.INTER_LINEAR:cv2.resize(a,(w,h),interpolation=i)
    bak=(mi==0)
    hm=np.isin(mi,[i for i,(g,p) in MATL.items() if p in(5,7)]); k=np.where(hm,k*hudljus,k).astype(np.float32); k=cv2.bilateralFilter(k,5,.12,2.2); lum=np.clip(k*ljus,0,1)**(1/2.2)
    # himlen: ljus nere vid horisonten, mörkare uppåt
    yy=np.linspace(0,1,h0,dtype=np.float32)[:,None]*np.ones((1,w0),np.float32)
    if himmelton is not None: lum=np.where(bak,himmelton[0]+(himmelton[1]-himmelton[0])*yy,lum)
    # kamerans högra och övre riktning ger normalen i bildplanet
    R=np.array(kam if kam is not None else json.load(open(exr+'.json'))['R'],np.float32); sx=nx*R[0,0]+ny*R[1,0]+nz*R[2,0]; sy=-(nx*R[0,1]+ny*R[1,1]+nz*R[2,1])
    m=np.hypot(sx,sy); # snitten löper tvärs över formen, alltså längs normalens bildriktning; platta ytor får en lugn grundriktning
    bas=np.deg2rad(18); J11=sx*sx; J12=sx*sy; J22=sy*sy; u=np.clip((.42-m)/.3,0,1); J11=J11*(1-u)+u*.25*np.cos(bas)**2; J12=J12*(1-u)+u*.25*np.cos(bas)*np.sin(bas); J22=J22*(1-u)+u*.25*np.sin(bas)**2
    mark=(nz>.9)&~bak; J11[mark|bak]=.25; J12[mark|bak]=0; J22[mark|bak]=0
    s=3.0; J11,J12,J22=[cv2.GaussianBlur(a,(0,0),s) for a in(J11,J12,J22)]; th=.5*np.arctan2(2*J12,J11-J22)
    vx,vy=up(np.cos(2*th)),up(np.sin(2*th)); th=.5*np.arctan2(vy,vx); vx,vy=np.cos(th),np.sin(th)
    r=np.random.default_rng(brus_fro or fro); n=r.standard_normal((h,w)).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),vag*X/2*.36)-cv2.GaussianBlur(n,(0,0),vag*X/2*.62); u=rang(lic(n,vx,vy,int(L*X/2)))
    fin=up(np.isin(mi,[i for i,(g,p) in MATL.items() if p in(5,7)]).astype(np.float32)); fin=cv2.GaussianBlur(fin,(0,0),2)>.5
    if fin.any(): v2=vag*finhet; n2=r.standard_normal((h,w)).astype(np.float32); n2=cv2.GaussianBlur(n2,(0,0),v2*X/2*.36)-cv2.GaussianBlur(n2,(0,0),v2*X/2*.62); u=np.where(fin,rang(lic(n2,vx,vy,int(L*X/2*.62))),u)
    lu=up(lum); d=1-np.clip((lu-svart)/(vitt-svart),0,1); d=np.clip(.5+(d-(1-mitt))*kontrast,0,1); 
    vob=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),9*X/2); d=np.clip(d+.05*vob/vob.std()*(d>.02)*(d<.98),0,1)
    black=(u<d).astype(np.float32); black[d<=.03]=0; black[d>=.97]=1
    # konturer: mellan föremål och mellan material
    O=up(oi.astype(np.float32),cv2.INTER_NEAREST); M=up(mi.astype(np.float32),cv2.INTER_NEAREST); zz=np.log(np.clip(up(z),.1,1e4))
    def skillnad(a,t):
        dx=np.abs(np.diff(a,axis=1,prepend=a[:,:1]))>t; dy=np.abs(np.diff(a,axis=0,prepend=a[:1]))>t; return (dx|dy).astype(np.uint8)
    e1=skillnad(O,.5); e2=skillnad(M,.5)|((np.abs(np.diff(zz,axis=1,prepend=zz[:,:1]))>.02)|(np.abs(np.diff(zz,axis=0,prepend=zz[:1]))>.02)).astype(np.uint8)
    ker=lambda q:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(q,q)); tj=max(2,int(round(2.6*X*kant)))|1; tn=max(2,int(round(1.5*X*kant)))|1
    K1=cv2.dilate(e1,ker(tj)); K2=cv2.dilate(e2,ker(tn)); morkt=cv2.GaussianBlur(d,(0,0),6*X)
    black=np.where((K1>0)&(morkt>.72),0,black); black=np.where((K1>0)&(morkt<=.72),1,black); black=np.where((K2>0)&(K1==0)&(morkt<=.60),1,black); black=np.where((K2>0)&(K1==0)&(morkt>.80),0,black)
    # mjuka upp kanten som i trä, och låt svärtan sitta ojämnt
    b=cv2.GaussianBlur(black.astype(np.float32),(0,0),.62*X); sk=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),1.1*X); b=np.clip((b-.5+.055*sk/sk.std())*3.2/1+.5,0,1)
    P=papper(h,w,fro); bild=P.copy()
    if sprite:
        mask=cv2.dilate((up((mi>0).astype(np.float32))>.5).astype(np.uint8),ker(tj+2)).astype(np.float32); mask=cv2.GaussianBlur(mask,(0,0),.7*X)
    if plattor:
        for pl,f in PL.items():
            if not f: continue
            ids=[i for i,(g,p) in MATL.items() if p==pl]; a=np.isin(mi,ids).astype(np.float32); 
            if a.sum()<30: continue
            a=up(a); a=cv2.GaussianBlur(a,(0,0),1.0*X); a=(a>.5).astype(np.float32); hog=(lu>(.93 if pl not in(5,6) else 9)).astype(np.float32); a=a*(1-cv2.GaussianBlur(hog,(0,0),X))
            Mx=np.float32([[1,0,1.5*X],[0,1,-1.1*X]]); a=cv2.warpAffine(a,Mx,(w,h)); a=cv2.GaussianBlur(a,(0,0),.7*X); fl=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),2.2*X); a=np.clip(a*(.90+.07*fl/fl.std()),0,1)[...,None]; bild=bild*(1-a)+a*(bild*np.array(f,np.float32)/255*1.02)
    ink=np.array((30,24,22),np.float32); fl=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),1.6*X); al=np.clip(b*(.955+.03*fl/fl.std()),0,1)[...,None]; bild=bild*(1-al)+ink*al
    if ram:   # ojämn ram: klossens kant
        q=int(.022*w); nn=lambda s0:cv2.GaussianBlur(r.standard_normal((1,w+h)).astype(np.float32),(0,0),s0)[0]; e=nn(18*X); e=e/e.std()*1.6*X; f=nn(3*X); f=f/f.std()*.7*X; x=np.arange(w); y=np.arange(h); t=q+(e+f); A=np.zeros((h,w),np.float32); yy,xx=np.mgrid[0:h,0:w]; 
        ins=(yy>t[:w][None,:])&(yy<h-1-t[:w][::-1][None,:])&(xx>t[w:w+h][:,None])&(xx<w-1-t[w:w+h][::-1][:,None]); m=cv2.GaussianBlur(ins.astype(np.float32),(0,0),.7*X)[...,None]; bild=bild*m+P*(1-m)
    bild=cv2.resize(np.clip(bild,0,255),(w0,h0),interpolation=cv2.INTER_AREA); im=bild.astype(np.uint8)
    if sprite: im=np.dstack([im,(cv2.resize(mask,(w0,h0),interpolation=cv2.INTER_AREA)*255).astype(np.uint8)])
    if ut:
        from PIL import Image
        I=Image.fromarray(im); I.save(ut,**({'quality':kvalitet,'method':6} if ut.endswith('webp') else {'quality':kvalitet} if ut.endswith('jpg') else {}))
    return im
if __name__=='__main__': snida(sys.argv[1],sys.argv[2])
