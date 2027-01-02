"""python gor.py ut/ [-r bredd] id id …    eller   -film id bilder   """
import sys,os,time; sys.path.insert(0,'.')
import scener as Q; from scen import *; from snida import snida
import scen
def rita(n,ut,t=0,skala=1.0,prov=14,fro=1,**x):
    f,w,h=Q.S[n]; borja(int(w*skala),int(h*skala),prov); scen._nr[0]=0; f(t); e=f'/tmp/_{os.getpid()}_{n}.exr'; rendera(e); v=dict(Q.VAL[n]); v.update(x); r=snida(e,ut,fro=fro,**v); os.remove(e); os.remove(e+'.json'); rita.sist=r; return r
if __name__=='__main__':
    a=sys.argv[1:]; ut=a.pop(0); os.makedirs(ut,exist_ok=True); sk=1.0
    if a and a[0]=='-r': a.pop(0); sk=float(a.pop(0))
    for n in(a or list(Q.S)):
        t0=time.time()
        try: rita(n,f'{ut}/{n}.'+('png' if Q.VAL[n].get('sprite') else 'jpg'),skala=sk); print('klar',n,round(time.time()-t0),'s',flush=True)
        except Exception as e:
            import traceback; print('FEL',n,traceback.format_exc()[-700:],flush=True)
