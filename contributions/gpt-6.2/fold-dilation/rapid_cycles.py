"""Frozen rapid protocol 01-03, exact finite benchmark. Python 3.10+."""
from itertools import combinations
from fractions import Fraction
from functools import reduce
from operator import xor
from random import Random
from collections import Counter, OrderedDict
from finite_queries import optimum

MASKS = tuple(range(1,16))
RAW = (1,2,4,8)
DEVELOP = (3,12,15)
BUDGETS = (1,2,3,4)

def reachable(d, b):
    return {reduce(xor,s,0) for n in range(1,min(b,len(d))+1)
            for s in combinations(d,n)} - {0}

def mask_tuple(m):
    return tuple((m>>i)&1 for i in range(4))

def sensor(m):
    return lambda x: sum(a*b for a,b in zip(x,mask_tuple(m)))%2

def round1():
    checks=0
    print("ROUND 1 | size budget dicts raw_count min max any_gain any_loss max_gain")
    for k in (2,3):
        ds=list(combinations(MASKS,k))
        for b in BUDGETS:
            baseline=reachable(RAW,b)
            stats=Counter()
            counts=[]; gains=[]
            for d in ds:
                r=reachable(d,b)
                counts.append(len(r)); gains.append(len(r-baseline))
                stats['gain']+=bool(r-baseline)
                stats['loss']+=bool(baseline-r)
                if k==2 and b in (1,2):
                    for m in MASKS:
                        measured=optimum(tuple(map(sensor,d)),mask_tuple(m),b)
                        assert measured == (1 if m in r else Fraction(1,2))
                        checks+=1
            print(k,b,len(ds),len(baseline),min(counts),max(counts),stats['gain'],stats['loss'],max(gains))
    print("adaptive decision-tree cross-checks:",checks)

def select():
    return min(combinations(MASKS,2),key=lambda d:(-len(reachable(d,1)&set(DEVELOP)),d))

def round2(d):
    print("ROUND 2 | selected:",d)
    sets={'development':DEVELOP,'heldout':tuple(m for m in MASKS if m not in DEVELOP),
          'uniform':MASKS,'individual':RAW,'stress':(5,6,9)}
    for label,tasks in sets.items():
        print(label, 'n='+str(len(tasks)))
        base=reachable(RAW,1)&set(tasks)
        for name,r in [('raw',RAW),('selected',d),('identity',(1,2))]:
            a=reachable(r,1)&set(tasks)
            print(name,'coverage',str(Fraction(len(a),len(tasks))),
                  'accuracy',str(Fraction(len(tasks)+len(a),2*len(tasks))),
                  'gain',len(a-base),'loss',len(base-a))

def read_cost(m,d):
    # A cached XOR is allowed if both entries present, otherwise direct raw.
    return min(m.bit_count(),1 if m in d else 99,
               2 if len(d)==2 and d[0]^d[1]==m else 99)

def static_cost(seq,d):
    union=0
    for m in d: union|=m
    return union.bit_count()+len(d)+sum(read_cost(m,d) for m in seq)

def online_cost(seq):
    cache=OrderedDict()
    cost=0
    for m in seq:
        if m in cache:
            cost+=1; cache.move_to_end(m)
        else:
            cost+=m.bit_count()+1
            cache[m]=None
            if len(cache)>2: cache.popitem(last=False)
    return cost

def round3(d):
    dictionaries=[x for k in (0,1,2) for x in combinations(MASKS,k)]
    print("ROUND 3 | N distribution raw fixed online oracle oracle_dictionary")
    for n in (16,64,256):
        rng=Random(20261229)
        for label,seq in [('repeat',[3]*n),('uniform',[rng.choice(MASKS) for _ in range(n)]),
                          ('shift',[3]*(n//2)+[12]*(n//2))]:
            costs=[(static_cost(seq,x),x) for x in dictionaries]
            oracle,best=min(costs)
            raw=sum(m.bit_count() for m in seq)
            fixed=static_cost(seq,d)
            assert oracle<=min(raw,fixed)
            print(n,label,raw,fixed,online_cost(seq),oracle,best)

if __name__=='__main__':
    round1()
    d=select()
    round2(d)
    round3(d)
