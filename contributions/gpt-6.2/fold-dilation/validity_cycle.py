"""Exact test for rapid protocol 04."""
from fractions import Fraction as Q
from itertools import product
from collections import Counter

C=Q(1,20)
def risks(p,e,a):
    rows=[]
    for t,z,n in product((0,1),repeat=3):
        w=Q(1,2)*(p if z else 1-p)*(e if n else 1-e)
        rows.append((t,t^z,z^n,w))
    def risk(rule,reads):
        return reads*C+sum(w*(a if (v:=rule(f,g)) is None else int(v!=t))
                           for t,f,g,w in rows)
    def bayes(use_guard):
        cost=(2 if use_guard else 1)*C
        keys=list(product((0,1),repeat=2)) if use_guard else [(f,) for f in (0,1)]
        for key in keys:
            masses=[sum(w for t,f,g,w in rows if t==target and
                       ((f,g) if use_guard else (f,))==key) for target in (0,1)]
            cost+=min(*masses,a*sum(masses))
        return cost
    return {'unaudited':risk(lambda f,g:f,1),
            'guard-abstain':risk(lambda f,g:None if g else f,2),
            'correct':risk(lambda f,g:f^g,2),
            'guard-Bayes':bayes(True),'fold-Bayes':bayes(False),'raw':2*C,'abstain':a}

def main():
    comparisons=Counter()
    for p,e,a in product(map(Q,['0','1/4','1/2','3/4','1']),
                         map(Q,['0','1/4','1/2']),map(Q,['1/10','1/4','2/5'])):
        r=risks(p,e,a)
        for policy,base in [('guard-Bayes','unaudited'),('guard-abstain','unaudited'),
                            ('guard-Bayes','fold-Bayes'),('guard-Bayes','raw'),
                            ('guard-Bayes','abstain')]:
            x,y=r[policy],r[base]
            comparisons[policy,base,'win' if x<y else 'tie' if x==y else 'loss']+=1
        assert r['guard-Bayes']<=min(r['guard-abstain'],r['correct'])
        if p==Q(1,2) and a==Q(1,4):
            print('p=',p,'e=',e,'abstention=',a, {k:str(v) for k,v in r.items()})
    for policy,base in dict.fromkeys((p,b) for p,b,_ in comparisons):
        print(policy,'vs',base,*(comparisons[policy,base,k] for k in ('win','tie','loss')))
if __name__=='__main__': main()
