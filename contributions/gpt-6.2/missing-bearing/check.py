"""The Missing Bearing. Python 3.9+, standard library. No input or network."""
from fractions import Fraction as F
from itertools import product
from math import exp, log

def lines(n):
    # One group per observation. Its n rows give the measured cell sums.
    cells = list(product(range(n), repeat=2))
    return [[[int((x+t*v if t < n else v) % n == j) for x,v in cells]
             for j in range(n)] for t in range(n+1)]

def rank(rows):
    # Exact row elimination over the rationals.
    basis = {}
    for row in rows:
        y = list(map(F, row))
        for j in range(len(y)):
            value = y[j]
            if not value:
                continue
            if j not in basis:
                basis[j] = [z/value for z in y]
                break
            y = [z-value*w for z,w in zip(y,basis[j])]
    return len(basis)

def view(n, f, t):
    counts = [0]*n
    for (x,v), mass in f.items():
        counts[(x+t*v) % n if t < n else v] += mass
    return tuple(counts)

def dot(x,y):
    return sum(a*b for a,b in zip(x,y))

def observations(n):
    groups = lines(n)
    print(f'n={n}, rank with all position times and velocity =',
          rank(sum(groups, [])), 'of', n*n)
    if n == 6:
        f,g = ({(x,v):2+sign*(-1)**x*(2,-1,-1)[v%3]
                for x,v in product(range(6), repeat=2)} for sign in (1,-1))
        assert f != g and min([*f.values(), *g.values()]) >= 0
        assert all(view(n,f,t)==view(n,g,t)==(12,)*6 for t in range(7))
        assert rank(sum(groups, []))==26
        print('Distinct nonnegative six-site populations agree on all seven views.')
        return
    assert n == 7
    for mask in range(1,1<<(n+1)):
        chosen = [g for i,g in enumerate(groups) if mask & (1<<i)]
        assert rank(sum(chosen, [])) == 1 + len(chosen)*(n-1)
    print('All 255 nonempty subsets passed the rank identity.')
    cells = list(product(range(n), repeat=2))
    for z in cells:  # test inversion on an entire linear basis
        f = {z:1}
        views = [view(n,f,t) for t in range(n+1)]
        for x,v in cells:
            total = sum(views[t][(x+t*v)%n] for t in range(n)) + views[n][v]
            assert total - 1 == n*int((x,v)==z)
    print('Inversion passed on all 49 point masses.')
    # Independent check by stepping seven rays around the ring.
    records, grams, directions = [], set(), set()
    for b in range(n):
        particles = [((b-v)%n, v) for v in range(n)]
        f = dict.fromkeys(particles,1)
        hist = []
        directions.add(view(n,f,n))
        for t in range(n):
            h = tuple(sum(x==j for x,_ in particles) for j in range(n))
            assert h == view(n,f,t)
            assert h == (tuple(n*int(j==b) for j in range(n)) if t==1 else (1,)*n)
            hist.append(h)
            particles = [((x+v)%n,v) for x,v in particles]
        assert set(particles)==set(f)
        records.append(hist)
        grams.add(tuple(dot(a,d) for a in hist for d in hist))
    assert len(directions)==len(grams)==1
    print('Distinct complete Gram matrices, velocity histograms:',len(grams),len(directions))
    for t in range(n):
        print(f't={t}  b=0 {records[0][t]}  b=1 {records[1][t]}')
    for times in ([0,2,3,4,5,6,9], [0,1,3,4,5,6,9],[7*i for i in range(7)]):
        outcomes = {tuple(record[t%n] for t in times) for record in records}
        rows = sum([groups[t%n] for t in times], []) + groups[n]
        print('times',times,'distinct records',len(outcomes),'rank with velocity',rank(rows))
    # A single registered cell with a binary answer "is the focus here?"
    for k in range(n+1):
        signatures = {tuple(h[1][j]>0 for j in range(k)) for h in records}
        assert len(signatures) == min(n,k+1)
    print('Minimum fixed single-cell checks for guaranteed focus location: 6')
    masks = [{j for j in range(n) if (j>>i)&1} for i in range(3)]
    codes = {tuple(sum(h[1][j] for j in mask)>0 for mask in masks) for h in records}
    assert len(codes)==7
    print('Three binary group checks give',len(codes),'distinct signatures.')

def curvature():
    # Central differences for K = I * Laplacian(log I)/2, interior samples only.
    fields = [('ramp',lambda x,y: exp(-x),0),
              ('cap',lambda x,y: (1+x*x+y*y)**2 / 4,1)]
    for name,field,target in fields:
        errors = []
        for h in (0.02,0.01,0.005):
            worst = 0
            for i,j in product(range(1,7), repeat=2):
                x,y = i/10,j/10
                a = field(x,y)
                lap = (sum(log(field(x+u,y+v)) for u,v in
                           [(h,0),(-h,0),(0,h),(0,-h)]) - 4*log(a))/h**2
                worst = max(worst,abs(a*lap/2-target))
            errors.append(worst)
        print(name,'max errors at h = .02, .01, .005:',*[f'{e:.4g}' for e in errors])
        assert errors[-1] < 2e-5
        if name=='cap':
            assert errors[-1] < errors[0]/10

if __name__ == '__main__':
    observations(7)
    observations(6)
    curvature()
