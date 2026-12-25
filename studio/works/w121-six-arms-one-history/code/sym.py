import numpy as np, glob, sys
N=841
def load(fn): return np.fromfile(fn,np.uint16).reshape(N,N)>0
def S(A):
    q,r=np.nonzero(A); return q-N//2, r-N//2
def st(q,r): return set(zip(q.tolist(),r.tolist()))
def rot(q,r): return -r,q+r
def selfsym(A):
    q,r=S(A); s=st(q,r); out=[]
    for k in range(1,6):
        q,r=rot(q,r); t=st(q,r); out.append(round(len(s&t)/len(s|t),4))
    return out
if __name__=='__main__':
    f=sorted(glob.glob(sys.argv[1]+'/f_*.bin'))[-1]; print(f, selfsym(load(f)))
