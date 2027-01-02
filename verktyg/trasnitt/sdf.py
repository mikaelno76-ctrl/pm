"""Små skulpturer av matematik: varje del av en figur är en avståndsfunktion som blir ett nät med marching cubes."""
import numpy as np
from skimage.measure import marching_cubes
V=lambda *a:np.array(a,dtype=np.float32)
def nrm(v): v=np.asarray(v,dtype=np.float32); return v/(np.linalg.norm(v)+1e-9)
def smin(a,b,k):
    if k<=0: return np.minimum(a,b)
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def kon(a,b,r1,r2):                       # rundad kon från a till b
    a,b=np.asarray(a,np.float32),np.asarray(b,np.float32)
    def f(P):
        ba=b-a; l=float(ba@ba)+1e-9; h=np.clip(((P-a)@ba)/l,0,1); return np.linalg.norm(P-a-h[:,None]*ba,axis=1)-(r1+(r2-r1)*h)
    f.bb=(np.minimum(a-r1,b-r2),np.maximum(a+r1,b+r2)); return f
def ell(c,r,R=None):                      # ellipsoid; R = rotationsmatris (kolumner = egna axlar)
    c,r=np.asarray(c,np.float32),np.asarray(r,np.float32); R=np.eye(3,dtype=np.float32) if R is None else np.asarray(R,np.float32)
    def f(P):
        q=(P-c)@R; k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/(r*r),axis=1); return k0*(k0-1)/(k1+1e-6)
    m=float(r.max()); f.bb=(c-m,c+m); return f
def lada(c,h,rund=.01,R=None):
    c,h=np.asarray(c,np.float32),np.asarray(h,np.float32); R=np.eye(3,dtype=np.float32) if R is None else np.asarray(R,np.float32)
    def f(P):
        q=np.abs((P-c)@R)-h+rund; return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-rund
    m=float(np.linalg.norm(h)); f.bb=(c-m,c+m); return f
def cyl(a,b,r1,r2=None,rund=.004):        # plan cylinder eller stympad kon
    a,b=np.asarray(a,np.float32),np.asarray(b,np.float32); r2=r1 if r2 is None else r2; ax=nrm(b-a); L=float(np.linalg.norm(b-a))
    def f(P):
        q=P-a; h=q@ax; rr=np.linalg.norm(q-h[:,None]*ax,axis=1); t=np.clip(h/L,0,1); d1=(rr-(r1+(r2-r1)*t)); d2=np.maximum(-h,h-L); m=np.stack([d1+rund,d2+rund],1); return np.linalg.norm(np.maximum(m,0),axis=1)+np.minimum(m.max(1),0)-rund
    m=max(r1,r2); f.bb=(np.minimum(a,b)-m,np.maximum(a,b)+m); return f
def ring(c,ax,R_,r):
    c=np.asarray(c,np.float32); ax=nrm(ax)
    def f(P):
        q=P-c; h=q@ax; rr=np.linalg.norm(q-h[:,None]*ax,axis=1); return np.hypot(rr-R_,h)-r
    f.bb=(c-R_-r,c+R_+r); return f
def union(L,k=.02):
    def f(P):
        d=L[0](P)
        for g in L[1:]: d=smin(d,g(P),k)
        return d
    f.bb=(np.min([g.bb[0] for g in L],0),np.max([g.bb[1] for g in L],0)); return f
def bort(f0,g,k=.01):
    def f(P): return smax(f0(P),-g(P),k)
    f.bb=f0.bb; return f
def snitt(f0,g,k=.01):
    def f(P): return smax(f0(P),g(P),k)
    f.bb=f0.bb; return f
def plan(p,n):
    p,n=np.asarray(p,np.float32),nrm(n)
    f=lambda P:(P-p)@n; return f
def skal(f0,t):
    f=lambda P:np.abs(f0(P))-t; f.bb=(f0.bb[0]-t,f0.bb[1]+t); return f
def veck(f0,amp,fn):                      # förskjut ytan, till exempel veck i tyg
    def f(P): return f0(P)-amp*fn(P)
    f.bb=(f0.bb[0]-amp,f0.bb[1]+amp); return f
def nat(f,steg=.012,marg=.03):
    lo,hi=np.asarray(f.bb[0])-marg,np.asarray(f.bb[1])+marg; n=np.maximum(4,np.ceil((hi-lo)/steg).astype(int)+1)
    # grovt först: hoppa över tomma block
    ax=[lo[i]+steg*np.arange(n[i],dtype=np.float32) for i in range(3)]; D=np.empty(n,dtype=np.float32)
    Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij'); yz=np.stack([Y.ravel(),Z.ravel()],1)
    B=max(1,int(260000//len(yz)))
    for i in range(0,n[0],B):
        x=ax[0][i:i+B]; P=np.empty((len(x)*len(yz),3),dtype=np.float32); P[:,0]=np.repeat(x,len(yz)); P[:,1:]=np.tile(yz,(len(x),1)); D[i:i+B]=f(P).reshape(len(x),n[1],n[2])
    if D.min()>=0 or D.max()<=0: return None
    v,t,_,_=marching_cubes(D,0,spacing=(steg,)*3); return v+lo,t[:,::-1]
def rot(ax,g):
    ax=nrm(ax); a=np.deg2rad(g); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return (np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K).astype(np.float32)
def ik(a,b,l1,l2,hint):                   # armbåge eller knä: två ben mellan a och b, böjda åt hint
    a,b=np.asarray(a,np.float32),np.asarray(b,np.float32); d=b-a; L=float(np.linalg.norm(d)); M=(l1+l2)*.999
    if L>M: b=a+d*M/L; d=b-a; L=M
    u=d/(L+1e-9); x=(l1*l1-l2*l2+L*L)/(2*L+1e-9); h=np.sqrt(max(0,l1*l1-x*x)); p=np.asarray(hint,np.float32); p=p-u*(p@u); return a+u*x+nrm(p)*h,b
