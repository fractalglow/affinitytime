"""The Uninherited Note, pass 1. See PREDICTION.md. Python 3 + numpy."""
from pathlib import Path
from itertools import product, permutations
import csv,json
import numpy as np
ROOT=Path(__file__).resolve().parent
N=4000; rng=np.random.default_rng(20261211); K=3; P=.75; Q=(1-P)/2
names=['A','B','C#']; modes=['none','summary','full']; levels=['weak','strong']
old=rng.integers(K,size=N); changed=rng.random(N)<.2
now=(old+changed*rng.integers(1,K,size=N))%K
rank=np.argsort(rng.random((N,K)),axis=1); tie=np.argsort(rank,axis=1)
def observations(state,n):
    return (state[:,None]+(rng.random((N,n))>=P)*rng.integers(1,K,size=(N,n)))%K
hist=observations(old,5); current=observations(now,8)
def choose(x, rr=tie):
    # stable deterministic tie break, tolerating roundoff only
    top=np.isclose(x,x.max(axis=1,keepdims=True),rtol=1e-12,atol=1e-15)
    return np.argmin(np.where(top,rr,K),axis=1)
def counts(x): return np.stack([(x==k).sum(axis=1) for k in range(K)],axis=1)
clean=choose(counts(hist)); planted=(old+rng.integers(1,K,size=N))%K
trans=np.full((K,K),.1); np.fill_diagonal(trans,.8)
# Exact summary likelihood P(reported plurality | old state, tie order).
seq=np.array(list(product(range(K),repeat=5))); cnt=counts(seq); weights=P**cnt*Q**(5-cnt)
lookup={}
for order in permutations(range(K)):
    order=np.array(order); rr=np.argsort(order); winner=choose(cnt,np.tile(rr,(len(seq),1)))
    L=np.array([weights[winner==s].sum(axis=0) for s in range(K)])
    assert np.allclose(L.sum(axis=0),1)
    lookup[tuple(order)]=L

def prior(mode,summary):
    if mode=='none': return np.full((N,K),1/K)
    if mode=='full': raw=P**counts(hist)*Q**(5-counts(hist))
    else: raw=np.array([lookup[tuple(rank[i])][summary[i]] for i in range(N)])
    return (raw/raw.sum(axis=1,keepdims=True))@trans

def infer(pr,ct):
    return choose(pr*(P**ct*Q**(ct.sum(axis=1,keepdims=True)-ct)))

results={}; raw_rows=[]
for cor,summary in [('clean',clean),('planted',planted)]:
    for lev,k in [('weak',2),('strong',8)]:
        ct=counts(current[:,:k]); no_archive=infer(prior('none',summary),ct)
        for mode in modes:
            pr=prior(mode,summary); out=infer(pr,ct); no_contact=infer(pr,np.zeros_like(ct)); a=out!=no_archive; c=out!=no_contact
            results[cor,lev,mode]={'out':out,'a':a,'c':c,'no_archive':no_archive,'no_contact':no_contact,'ok':out==now}
            for i in range(N):
                raw_rows.append([i,names[old[i]],names[now[i]],int(changed[i]),' '.join(names[j] for j in hist[i]),' '.join(names[j] for j in current[i]),' '.join(names[j] for j in rank[i]),cor,names[summary[i]],lev,mode,names[out[i]],int(out[i]==now[i]),names[no_archive[i]],names[no_contact[i]],int(a[i]),int(c[i])])
with (ROOT/'runs.csv').open('w',newline='') as f:
    w=csv.writer(f);w.writerow(['world','historical_truth','current_truth','changed','historical_observations','present_observations','tie_order','corruption','summary','contact','access','choice','correct','without_archive','without_current','archive_sensitive','current_sensitive']);w.writerows(raw_rows)
boot_rng=np.random.default_rng(7721)
def contrast(x,mask=None):
    x=np.asarray(x,dtype=float);x=x if mask is None else x[mask]
    means=np.array([x[boot_rng.integers(len(x),size=len(x))].mean() for _ in range(2000)])
    return {'value':float(x.mean()),'ci':[float(v) for v in np.quantile(means,[.025,.975])],'n':len(x)}
def ok(c,l,m):return results[c,l,m]['ok'].astype(float)
w=ok('clean','weak','summary')-ok('planted','weak','summary');s=ok('clean','strong','summary')-ok('planted','strong','summary')
p1w=contrast(w);p1s=contrast(s);p1delta=contrast(w-s)
p2=contrast(ok('planted','weak','full')-ok('planted','weak','summary'))
p3=contrast(ok('clean','weak','none')-ok('clean','weak','full'),changed)
keys=[('planted',l,m) for l in levels for m in modes]
match=np.zeros(N,dtype=bool)
for i,k in enumerate(keys):
    a=results[k]
    for j in range(i):
        b=results[keys[j]];match|=(a['out']==b['out'])&((a['a']!=b['a'])|(a['c']!=b['c']))
p4=contrast(match)
criteria=[{'id':'P1','pass':p1w['value']>=.1 and p1delta['value']>=.05,'weak_loss':p1w,'strong_loss':p1s,'reduction':p1delta},{'id':'P2','pass':p2['value']>=.1,'contrast':p2},{'id':'P3','pass':p3['value']>=.05,'contrast':p3},{'id':'P4','pass':p4['value']>=.2,'contrast':p4}]
acc=[]
for (cor,lev,mode),r in results.items():
    acc.append({'corruption':cor,'contact':lev,'access':mode,'accuracy':float(r['ok'].mean()),'changed':float(r['ok'][changed].mean()),'unchanged':float(r['ok'][~changed].mean())})
sel=np.flatnonzero(~results['planted','weak','summary']['ok'] & results['planted','weak','full']['ok'] & match)
i=int(sel[0] if len(sel) else np.flatnonzero(match)[0] if match.any() else 0)
def case(i):
    rows=[]
    for k in keys:
        r=results[k];rows.append({'contact':k[1],'access':k[2],'choice':names[r['out'][i]],'correct':bool(r['ok'][i]),'withoutArchive':names[r['no_archive'][i]],'withoutEvidence':names[r['no_contact'][i]],'archiveSensitive':bool(r['a'][i]),'currentSensitive':bool(r['c'][i])})
    return {'world':i,'old':names[old[i]],'truth':names[now[i]],'changed':bool(changed[i]),'history':[names[x] for x in hist[i]],'evidence':[names[x] for x in current[i]],'clean':names[clean[i]],'planted':names[planted[i]],'tieOrder':[names[x] for x in rank[i]],'rows':rows}
# Include all matched illustrative worlds compactly for navigation, selected by fixed rule for the composition.
other=np.flatnonzero(changed & match)
data={'n':N,'changedN':int(changed.sum()),'predictions':criteria,'accuracy':acc,'example':case(i),'changedExample':case(int(other[0])) if len(other) else None}
(ROOT/'results.json').write_text(json.dumps(data,indent=2))
print(json.dumps(data,indent=2))
