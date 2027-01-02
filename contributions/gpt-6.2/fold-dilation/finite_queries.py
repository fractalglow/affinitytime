"""Exact finite witness for task-relative reachability under read budgets.
No external dependencies. This is a designed example, not empirical evidence.
"""
from itertools import product
from fractions import Fraction
from functools import lru_cache

STATES = tuple(product((0, 1), repeat=4))
RAW = tuple(lambda x, i=i: x[i] for i in range(4))
FOLD = (lambda x: x[0] ^ x[1], lambda x: x[2] ^ x[3])
TASKS = {
    "parity AB": (1, 1, 0, 0),
    "parity CD": (0, 0, 1, 1),
    "parity ABCD": (1, 1, 1, 1),
    "A": (1, 0, 0, 0),
    "C": (0, 0, 1, 0),
}

def optimum(sensors, mask, budget):
    """Highest probability of exact answer using adaptive bit reads."""
    labels = tuple(sum(a*b for a,b in zip(x,mask)) % 2 for x in STATES)
    observations = tuple(tuple(f(x) for f in sensors) for x in STATES)

    @lru_cache(None)
    def correct(indices, remaining, depth):
        if not indices:
            return 0
        ones = sum(labels[i] for i in indices)
        best = max(ones, len(indices)-ones)  # stop and guess optimally
        if depth and remaining:
            for j in remaining:
                rest = tuple(k for k in remaining if k != j)
                split = [tuple(i for i in indices if observations[i][j] == b) for b in (0,1)]
                best = max(best, sum(correct(part, rest, depth-1) for part in split))
        return best
    return Fraction(correct(tuple(range(len(STATES))), tuple(range(len(sensors))), budget), len(STATES))

def main():
    print("Uniform 16 states; adaptive bit-query budgets; exact arithmetic.")
    print("Budget | Task | Raw | Fold")
    for b in (0,1,2,4):
        for q,m in TASKS.items():
            print(f"{b:>6} | {q:<12} | {str(optimum(RAW,m,b)):>3} | {str(optimum(FOLD,m,b)):>3}")
    for b in range(5):
        for m in product((0,1),repeat=4):
            # Unlimited raw observation must weakly dominate the derived representation.
            assert optimum(RAW,m,4) >= optimum(FOLD,m,b)
    assert optimum(RAW,TASKS["parity AB"],1)==Fraction(1,2)
    assert optimum(FOLD,TASKS["parity AB"],1)==1
    assert optimum(RAW,TASKS["A"],1)==1
    assert optimum(FOLD,TASKS["A"],4)==Fraction(1,2)
    assert optimum(RAW,TASKS["parity ABCD"],2)==Fraction(1,2)
    assert optimum(FOLD,TASKS["parity ABCD"],2)==1
    print("All 80 weak-dominance checks and six witness/counterexample assertions passed.")
if __name__=="__main__":
    main()
