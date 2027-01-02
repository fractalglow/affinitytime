"""Sprint 05-10. Python 3.10+, numpy; all scores/costs computed as integers."""
import itertools as it
from collections import deque, OrderedDict
from random import Random
from fractions import Fraction as F
import numpy as np

MASKS=tuple(range(1,128))
PAIRS=np.array(list(it.combinations(MASKS,2)),dtype=int)
RAW=tuple(sum(1<<x for x in range(8) if not (x>>i)&1) for i in range(3))
FULL=255

def accuracy_tables(weights):
    mass=np.array([sum(weights[i] for i in range(8) if m>>i&1) for m in range(256)])
    ts=np.array(MASKS)
    inside=mass[np.arange(256)[:,None]&ts]
    cell=np.maximum(inside,mass[:,None]-inside)
    single=cell[:128]+cell[FULL^np.arange(128)]
    a,b=PAIRS.T
    double=cell[a&b]+cell[a&(FULL^b)]+cell[(FULL^a)&b]+cell[(FULL^a)&(FULL^b)]
    one=np.maximum(single[a],single[b])
    raw1=single[list(RAW)].max(axis=0)
    raw2=np.maximum.reduce([
        sum(np.maximum.reduce([cell[side&s]+cell[side&(FULL^s)] for s in RAW])
            for side in (r,FULL^r))
        for r in RAW])
    return [(one,raw1),(double,raw2)]

def tree_masks():
    # Alternate explicit enumeration: choose a root, a sensor on each branch,
    # then assign each nonempty leaf either output; normalize by complement.
    result=set()
    for root,left,right in it.product(RAW,repeat=3):
        cells=(root&left,root&(FULL^left),(FULL^root)&right,(FULL^root)&(FULL^right))
        for bits in it.product((0,1),repeat=4):
            t=0
            for c,bit in zip(cells,bits):
                if bit:t|=c
            t=min(t,FULL^t)
            if t:result.add(t)
    return result

def nonlinear():
    priors=[('uniform',[1]*8),('biased',[8,4,4,2,4,2,2,1]),('concentrated',[20]+[1]*7)]
    perfect0=None
    uniform_picks={}
    for name,w in priors:
        total=sum(w)
        for b,(s,r) in enumerate(accuracy_tables(w),1):
            counts=(s==total).sum(axis=1); rc=int((r==total).sum())
            scores=s.sum(axis=1); rs=int(r.sum())
            if name=='uniform':
                if b==1:perfect0=counts.copy()
                else:perfect1=counts.copy()
                idx=int(np.argmax(counts)); uniform_picks[b]=idx
                if b==2:
                    assert tree_masks()==set(np.array(MASKS)[r==total])
                    print("explicit adaptive raw tree perfect-set audit passed:",rc)
                opt=int(np.argmax(scores))
                a,z=s[opt],r
                g=np.maximum(a-z,0);l=np.maximum(z-a,0)
                A=set(np.array(MASKS)[a==total]);B=set(np.array(MASKS)[z==total])
                print('geometry budget',b,'pair',tuple(PAIRS[opt]),'Jaccard distance',F(len(A^B),len(A|B)),
                      'gain mass',g.sum(),'loss mass',l.sum())
                groups=[('coordinates',list(RAW)),('balanced noncoordinate',[m for m in MASKS if m.bit_count()==4 and m not in RAW]),
                        ('unbalanced',[m for m in MASKS if m.bit_count()!=4])]
                for label,ms in groups:
                    j=np.array(ms)-1
                    print(' group',label,len(ms),'win',int((a[j]>z[j]).sum()),'loss',int((a[j]<z[j]).sum()),
                          'net(mean accuracy)',F(int((a[j]-z[j]).sum()),total*len(ms)))
            else:
                assert np.array_equal(counts,perfect0 if b==1 else perfect1)
            pick=uniform_picks[b]
            a=s[pick]
            print(name,'b',b,'pairs',len(PAIRS),'raw perfect',rc,'pair min/max',counts.min(),counts.max(),
                  'perfect exceeds raw',int((counts>rc).sum()),'mean accuracy raw',F(rs,total*127),
                  'pair min/max mean',F(int(scores.min()),total*127),F(int(scores.max()),total*127),
                  'accuracy exceeds raw',int((scores>rs).sum()),'uniform perfect-pick',tuple(PAIRS[pick]),
                  'gain/loss perfect',int(((a==total)&(r!=total)).sum()),int(((a!=total)&(r==total)).sum()))

def raw_cost(m):return 4*(m.bit_count()+int(m.bit_count()>1))
def answer(m,cache):
    return min(raw_cost(m),4 if m in cache else 999,12 if len(cache)==2 and m==cache[0]^cache[1] else 999)
def online(seq,mode):
    cache=OrderedDict();history=deque(maxlen=8);cost=0
    for m in seq:
        cost+=answer(m,tuple(cache))
        if m in cache:cache.move_to_end(m)
        elif m.bit_count()>1 and (mode=='lru' or history.count(m)>=1):
            cost+=4
            if len(cache)==2:cache.popitem(last=False);cost+=4
            cache[m]=None
        history.append(m);cost+=len(cache)
    return cost
def oracle(seq):
    dp={():0}
    for m in seq:
        nxt={}
        for s,old in dp.items():
            pool=sorted(set(s)|{m})
            for k in range(min(2,len(pool))+1):
                for t in it.combinations(pool,k):
                    cost=old+answer(m,s)+4*len(set(t)-set(s))+4*len(set(s)-set(t))+len(t)
                    if cost<nxt.get(t,10**9):nxt[t]=cost
        dp=nxt
    return min(dp.values())
def sequential():
    rng=Random(20261229)
    for name,seq in [('repeat',[3]*64),('alternate',[3,12]*32),('uniform',[rng.randint(1,15) for _ in range(64)]),
                     ('shift',[3]*32+[12]*32),('cycle',[3,5,15,12]*16)]:
        costs=[sum(map(raw_cost,seq)),online(seq,'lru'),online(seq,'two'),oracle(seq)]
        assert costs[3]<=min(costs[:3]); print('cache',name,*(str(F(c,4)) for c in costs))

def bfs(adj,start,target=None):
    q=deque([start]);seen={start};cost=0
    while q:
        v=q.popleft();cost+=1
        if v==target:return True,cost
        for w in adj[v]:
            cost+=1
            if w not in seen:seen.add(w);q.append(w)
    return (seen if target is None else False),cost

def graph():
    rng=Random(20261229); qs=list(it.combinations(range(8),2))
    results={g:{i:[0,0] for i in (1,4,14,28)} for g in ('train','heldout')}
    wins={g:{i:0 for i in (1,4,14,28)} for g in results}
    for n in range(24):
        adj=[[] for _ in range(8)]; p=(.15,.35,.65)[n%3]
        for i,j in qs:
            if rng.random()<p:adj[i].append(j);adj[j].append(i)
        reach=[[i==j or j in adj[i] for j in range(8)] for i in range(8)]
        for k,i,j in it.product(range(8),repeat=3):reach[i][j]|=reach[i][k] and reach[k][j]
        labels={}; indexcost=0
        for i in range(8):
            if i not in labels:
                comp,c=bfs(adj,i);indexcost+=c
                for j in comp:labels[j]=i
        cost=0;group='train' if n<12 else 'heldout'
        for q,(i,j) in enumerate(qs,1):
            hit,c=bfs(adj,i,j);cost+=c
            assert hit==reach[i][j]==(labels[i]==labels[j])
            if q in results[group]:
                indexed=indexcost+2*q
                results[group][q][0]+=cost;results[group][q][1]+=indexed
                wins[group][q]+=indexed<cost
    print('graph verification: 672 queries checked against closure')
    for group,v in results.items():
        for q,(a,b) in v.items():print('graph',group,q,'raw',a,'indexed',b,'wins',wins[group][q],'/12')

def symbolic():
    rng=Random(20261230)
    for group in ('train','heldout'):
        for _ in range(12):
            c=[rng.randint(-5,5) for _ in range(6)]
            for x in (range(-4,4) if group=='train' else range(-3,5)):
                terms=[]
                for power,a in enumerate(c):
                    for _ in range(power):a*=x
                    terms.append(a)
                v=c[-1]
                for a in reversed(c[:-1]):v=v*x+a
                assert sum(terms)==v==sum(a*x**k for k,a in enumerate(c))
        print('symbolic',group,'queries',96,'direct arithmetic',96*20,'Horner',96*10,
              'cached Horner (no repeated inputs)',96*10)
if __name__=='__main__':
    nonlinear();sequential();graph();symbolic()
