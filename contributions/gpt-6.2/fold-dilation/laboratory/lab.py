"""Fold-Dilation Laboratory v0.1. Standard library; no model or network calls."""
from collections import Counter, defaultdict, deque, OrderedDict
from dataclasses import dataclass, asdict
import argparse, json, random, time, hashlib

REGIMES=('stationary','shift','diffuse','churn','contextual')
BUDGETS=(40,65,90)
BASES=('raw','lru','lfu','twohit')
HORIZONS=(4,8,16)
MAX_RUNS=2500
MAX_EVENTS=360000
EPOCHS=12
TASKS=12
CAP=4
HOT=((15,51,85,255),(240,204,170,195),(60,90,102,153))

@dataclass(frozen=True)
class Task:
    mask:int
    observer:int
    value:int
    prerequisite:int|None

@dataclass(frozen=True)
class Epoch:
    state:int
    changes:int
    tasks:tuple

def workload(seed,regime):
    rng=random.Random(seed+10000*REGIMES.index(regime))
    state=rng.randrange(256)
    epochs=[]
    for e in range(EPOCHS):
        changes=0
        if e and (regime=='churn' or rng.random()<.18):
            for bit in rng.sample(range(8),rng.randint(1,3) if regime=='churn' else 1):
                changes|=1<<bit
            state^=changes
        tasks=[]
        for i in range(TASKS):
            ctx=(i+e)%3
            hot=HOT[ctx if regime=='contextual' else int(regime=='shift' and e>=6)]
            m=rng.choice(hot) if regime!='diffuse' and rng.random()<.8 else rng.randint(1,255)
            tasks.append(Task(m,ctx,5 if i<2 else 2 if i<6 else 1,None if i<6 else i%6))
        epochs.append(Epoch(state,changes,tuple(tasks)))
    return tuple(epochs)

def rawcost(m):return 4*(2*m.bit_count()-1)
def truth(state,m):return (state&m).bit_count()%2

class Ledger:
    def __init__(self,budget):
        self.limit=budget*4;self.remaining=self.limit;self.parts=Counter()
    def pay(self,kind,cost):
        assert cost>=0
        if cost>self.remaining:return False
        self.remaining-=cost;self.parts[kind]+=cost;return True

class Agent:
    def __init__(self,policy,horizon=8):
        self.policy=policy;self.horizon=horizon
        self.cache=OrderedDict()
        self.history=deque(maxlen=12)
        self.changes=deque(maxlen=4)
        self.tot=Counter()
    def begin(self,epoch,L):
        if self.policy=='raw':return
        self.changes.append(epoch.changes)
        for m in list(self.cache):
            assert L.pay('validation',1)
            if m&epoch.changes:
                assert L.pay('invalidation',4)
                del self.cache[m];self.tot['invalidations']+=1
        assert L.pay('holding',len(self.cache))
    def observe(self,t,L):
        if self.policy=='raw':return
        if L.pay('history',1):self.history.append(t)
    def answer(self,t,state,L):
        m=t.mask
        if self.policy=='raw':
            return truth(state,m) if L.pay('raw',rawcost(m)) else None
        # Lookup may fail if no budget remains. All cache policies share this path.
        if not L.pay('lookup',1):return None
        choice=('raw',rawcost(m),())
        if m in self.cache:
            if 4<=choice[1]:choice=('direct',4,(m,))
        elif self.cache and rawcost(m)>12:
            for a in list(self.cache):
                if not L.pay('pair_search',1):break
                z=m^a
                if z!=a and z in self.cache:
                    choice=('xor',12,(a,z));break
        mode,cost,keys=choice
        if not L.pay(mode,cost):return None
        if mode=='raw':value=truth(state,m)
        else:
            value=0
            for a in keys:
                value^=self.cache[a]
                self.cache.move_to_end(a)
        self.tot['cache_answers']+=mode!='raw'
        return value
    def score(self,m,ctx):
        # Forecast uses observed requests only. Value weighting is heuristic.
        h=list(self.history)
        chosen=[t for t in h if t.observer==ctx] if self.policy=='context' else h
        if not chosen:return -4.0
        local=sum(t.value for t in chosen if t.mask==m)/len(chosen)
        pooled=sum(t.value for t in h if t.mask==m)/max(1,len(h))
        demand=(local+pooled)/2 if self.policy=='context' else pooled
        hazard=sum(bool(m&x) for x in self.changes)/max(1,len(self.changes))
        survival=1-hazard
        return self.horizon*demand*max(0,rawcost(m)-4)*survival-4-1
    def admit(self,t,value,L):
        m=t.mask
        if self.policy=='raw' or m in self.cache or m.bit_count()==1:return
        victim=None
        entries=list(self.cache)
        if self.policy=='lru':
            if not L.pay('admission_decision',1):return
            if len(entries)==CAP:victim=entries[0]
        elif self.policy in ('lfu','twohit'):
            if not L.pay('admission_decision',1+len(entries)):return
            frequency=Counter(x.mask for x in self.history)
            if self.policy=='twohit' and frequency[m]<2:return
            if len(entries)==CAP:
                victim=min(entries,key=lambda x:frequency[x]) if self.policy=='lfu' else entries[0]
                if self.policy=='lfu' and frequency[m]<frequency[victim]:return
        else:
            if not L.pay('admission_decision',3*(1+len(entries))):return
            score=self.score(m,t.observer)
            if score<=0:return
            if len(entries)==CAP:
                victim=min(entries,key=lambda x:self.score(x,t.observer))
                if score<=self.score(victim,t.observer)+4:return
        if L.remaining<4+4*(victim is not None):return
        if victim is not None:
            assert L.pay('evict',4);del self.cache[victim];self.tot['evictions']+=1
        assert L.pay('write',4);self.cache[m]=value;self.tot['writes']+=1
    def run(self,epochs,budget):
        for epoch in epochs:
            L=Ledger(budget);self.begin(epoch,L);solved=set()
            for i,t in enumerate(epoch.tasks):
                self.tot['offered']+=1
                self.observe(t,L)
                if t.prerequisite is not None and t.prerequisite not in solved:
                    self.tot['blocked']+=1;continue
                val=self.answer(t,epoch.state,L)
                if val is None:
                    self.tot['abstentions']+=1
                    if t.value==5:self.tot['critical_misses']+=1
                    continue
                assert val==truth(epoch.state,t.mask), 'invalid/stale result'
                self.tot['solved']+=1;self.tot['utility']+=t.value
                if t.prerequisite is not None:self.tot['optional']+=1
                if t.value==5:self.tot['critical_solved']+=1
                solved.add(i);self.admit(t,val,L)
            assert len(self.cache)<=CAP
            assert sum(L.parts.values())==L.limit-L.remaining
            assert 0<=L.remaining<=L.limit
            self.tot['spent_ticks']+=L.limit-L.remaining
            self.tot['unspent_ticks']+=L.remaining
            for k,v in L.parts.items():self.tot['cost_'+k]+=v
        assert self.tot['critical_solved']+self.tot['critical_misses']==2*len(epochs)
        assert self.tot['solved']+self.tot['blocked']+self.tot['abstentions']==self.tot['offered']
        return dict(self.tot)

def add(rows):
    c=Counter()
    for r in rows:c.update(r)
    return dict(c)

def experiment(profile):
    dev=range(110,114) if profile=='full' else range(110,111)
    test=range(210,222) if profile=='full' else range(210,212)
    regimes=REGIMES if profile=='full' else ('stationary','shift')
    budgets=BUDGETS if profile=='full' else (40,65)
    count=len(regimes)*len(budgets)*(len(dev)*(len(BASES)+len(HORIZONS))+len(test)*(len(BASES)+2))
    assert count<=MAX_RUNS and count*EPOCHS*TASKS<=MAX_EVENTS
    data={};t0=time.perf_counter()
    def run(split,regime,budget,seed,policy,h=8):
        key=(split,regime,budget,seed,policy,h)
        data[key]=Agent(policy,h).run(workload(seed,regime),budget)
    for reg in regimes:
        for b in budgets:
            for seed in dev:
                for p in BASES:run('dev',reg,b,seed,p)
                for h in HORIZONS:run('dev',reg,b,seed,'context',h)
    h_scores={h:sum(v.get('utility',0) for k,v in data.items() if k[4:] == ('context',h)) for h in HORIZONS}
    horizon=max(HORIZONS,key=lambda h:h_scores[h])
    selected={}
    for reg in regimes:
        for b in budgets:
            totals={p:sum(data['dev',reg,b,s,p,8].get('utility',0) for s in dev) for p in BASES}
            selected[reg,b]=max(BASES,key=lambda p:totals[p])
    for reg in regimes:
        for b in budgets:
            for s in test:
                for p in BASES:run('test',reg,b,s,p)
                for p in ('context','pooled'):run('test',reg,b,s,p,horizon)
    policies=BASES+('context','pooled','selected')
    paired=Counter();regimes_report=[];overall=defaultdict(list)
    for reg in regimes:
        for b in budgets:
            group=defaultdict(list)
            for s in test:
                for p in policies:
                    src=selected[reg,b] if p=='selected' else p
                    v=data['test',reg,b,s,src,horizon if src in ('context','pooled') else 8]
                    group[p].append(v);overall[p].append(v)
                a=group['context'][-1];z=group['selected'][-1]
                x=a.get('utility',0)-z.get('utility',0)
                paired['win' if x>0 else 'tie' if x==0 else 'loss']+=1
            regimes_report.append({'regime':reg,'budget':b,'baseline':selected[reg,b],
                'totals':{p:add(group[p]) for p in policies}})
    out={'profile':profile,'simulation_runs':len(data),'offered_events':len(data)*EPOCHS*TASKS,
         'horizon':horizon,'dev_horizon_utility':h_scores,'paired_context_vs_selected':dict(paired),
         'overall':{p:add(overall[p]) for p in policies},'regimes':regimes_report,
         'rows':[{'split':k[0],'regime':k[1],'budget':k[2],'seed':k[3],'policy':k[4],'horizon':k[5],**v} for k,v in data.items()]}
    assert len(data)==count
    digest=hashlib.sha256(json.dumps(out,sort_keys=True).encode()).hexdigest()
    out['sha256_without_runtime']=digest;out['wall_seconds']=round(time.perf_counter()-t0,4)
    return out

def main():
    p=argparse.ArgumentParser();p.add_argument('--profile',choices=('smoke','full'),default='smoke')
    p.add_argument('--out',default='lab_results.json');args=p.parse_args()
    out=experiment(args.profile)
    with open(args.out,'w') as f:json.dump(out,f,indent=2,sort_keys=True)
    print('runs',out['simulation_runs'],'events',out['offered_events'],'horizon',out['horizon'],'dev',out['dev_horizon_utility'])
    print('seconds',out['wall_seconds'],'digest',out['sha256_without_runtime'],'paired',out['paired_context_vs_selected'])
    for p,c in out['overall'].items():
        print(p,*(f'{k}={c.get(k,0)}' for k in ('utility','critical_misses','optional','solved','spent_ticks','writes','invalidations')))
    for r in out['regimes']:
        a=r['totals']['context'];z=r['totals']['selected'];print(r['regime'],r['budget'],r['baseline'],
          'utility delta',a.get('utility',0)-z.get('utility',0),'critical miss delta',a.get('critical_misses',0)-z.get('critical_misses',0))
if __name__=='__main__':main()
