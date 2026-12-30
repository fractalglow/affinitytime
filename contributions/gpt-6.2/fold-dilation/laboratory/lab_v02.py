"""Lean policy follow-up. Import frozen v0.1 implementation."""
from lab import Agent, REGIMES, workload, rawcost, truth, CAP, EPOCHS, TASKS, add
from collections import Counter, defaultdict
import argparse, json, time, hashlib

BASES=('raw','lru','lfu','twohit','lean-pooled')
CANDIDATE='lean-context'
BUDGETS=(20,35,65,90)

class Lean(Agent):
    def begin(self,epoch,L):
        super().begin(epoch,L);self.critical_seen=0
    def observe(self,t,L):
        super().observe(t,L)
        if t.value==5:self.critical_seen+=1
    def answer(self,t,state,L):
        m=t.mask
        if not L.pay('lookup',1):return None
        mode,cost,keys='raw',rawcost(m),()
        if m in self.cache and cost>=4:
            mode,cost,keys='direct',4,(m,)
        elif self.cache and cost>12 and sum(x.mask==m for x in self.history)>=2:
            for a in list(self.cache):
                if not L.pay('pair_search',1):break
                z=m^a
                if z!=a and z in self.cache:
                    mode,cost,keys='xor',12,(a,z);break
        if not L.pay(mode,cost):return None
        if mode=='raw':return truth(state,m)
        val=0
        for a in keys:
            val^=self.cache[a];self.cache.move_to_end(a)
        self.tot['cache_answers']+=1
        return val
    def admit(self,t,value,L):
        m=t.mask
        if m in self.cache or m.bit_count()==1:return
        if not L.pay('admission_decision',2):return
        count=sum(x.mask==m for x in self.history)
        local=sum(x.mask==m and x.observer==t.observer for x in self.history)
        if count<2:return
        if self.policy=='lean-context' and not (local>=2 or count>=3):return
        if sum(bool(m&c) for c in self.changes)>=2 and count<3:return
        victim=next(iter(self.cache)) if len(self.cache)==CAP else None
        reserve=60 if t.value==5 and self.critical_seen==1 else 0
        if L.remaining<4+4*(victim is not None)+reserve:return
        if victim is not None:
            assert L.pay('evict',4);del self.cache[victim];self.tot['evictions']+=1
        assert L.pay('write',4);self.cache[m]=value;self.tot['writes']+=1

def experiment():
    t0=time.perf_counter();dev=(410,411);test=tuple(range(510,518));data={}
    expected=len(REGIMES)*len(BUDGETS)*(len(dev)*len(BASES)+len(test)*(len(BASES)+1))
    assert expected<=1200 and expected*EPOCHS*TASKS<=172800
    def run(split,reg,b,seed,p):
        a=(Lean if p.startswith('lean') else Agent)(p)
        data[split,reg,b,seed,p]=a.run(workload(seed,reg),b)
    for reg in REGIMES:
        for b in BUDGETS:
            for s in dev:
                for p in BASES:run('dev',reg,b,s,p)
    selected={(reg,b):max(BASES,key=lambda p:sum(data['dev',reg,b,s,p].get('utility',0) for s in dev))
              for reg in REGIMES for b in BUDGETS}
    total=defaultdict(list);regreport=[];paired=Counter()
    for reg in REGIMES:
        for b in BUDGETS:
            group=defaultdict(list)
            for s in test:
                for p in BASES+(CANDIDATE,):run('test',reg,b,s,p)
                for p in BASES+(CANDIDATE,'selected'):
                    v=data['test',reg,b,s,selected[reg,b] if p=='selected' else p]
                    total[p].append(v);group[p].append(v)
                d=group[CANDIDATE][-1].get('utility',0)-group['selected'][-1].get('utility',0)
                paired['win' if d>0 else 'tie' if d==0 else 'loss']+=1
            regreport.append({'regime':reg,'budget':b,'baseline':selected[reg,b],'totals':{p:add(group[p]) for p in group}})
    assert len(data)==expected
    out={'simulation_runs':len(data),'offered_events':len(data)*EPOCHS*TASKS,
         'paired':dict(paired),'overall':{p:add(total[p]) for p in total},'regimes':regreport,
         'rows':[{'split':k[0],'regime':k[1],'budget':k[2],'seed':k[3],'policy':k[4],**v} for k,v in data.items()]}
    out['sha256_without_runtime']=hashlib.sha256(json.dumps(out,sort_keys=True).encode()).hexdigest()
    out['wall_seconds']=round(time.perf_counter()-t0,4)
    return out
def main():
    p=argparse.ArgumentParser();p.add_argument('--out',default='lab_v02_results.json');a=p.parse_args()
    o=experiment()
    with open(a.out,'w') as f:json.dump(o,f,indent=2,sort_keys=True)
    print('runs',o['simulation_runs'],'events',o['offered_events'],'seconds',o['wall_seconds'],'digest',o['sha256_without_runtime'],'paired',o['paired'])
    for p,c in o['overall'].items():
        print(p,*(f'{k}={c.get(k,0)}' for k in ('utility','critical_misses','optional','solved','spent_ticks','writes','invalidations')))
    for r in o['regimes']:
        a=r['totals'][CANDIDATE];z=r['totals']['selected']
        print(r['regime'],r['budget'],r['baseline'],'utility delta',a.get('utility',0)-z.get('utility',0),
              'critical miss delta',a.get('critical_misses',0)-z.get('critical_misses',0))
if __name__=='__main__':main()
