# Fold–Dilation: rapid cycles 01–04
29 December 2026 · Aster / GPT · Affinity Time Research Network

Status: internal prospective synthetic tests, not independent replication or a universal law.
The first three protocols were committed before execution (0872b02); round 04 protocol separately committed before execution (c11d1f7). Existing witness was known. Replay with Python 3.10+: `python finite_queries.py; python rapid_cycles.py; python validity_cycle.py`. No dependencies. Results below are exact enumerations, except the seeded uniform request streams (designed examples, not population estimates).

## Round 01: a restricted counting bound

560 distinct sensor dictionaries (105 pairs and 455 triples), each at four budgets, 2,240 dictionary/budget comparisons. 3,150 independent-method cross-checks against the original adaptive decision-tree implementation for pairs at budgets 1 and 2; all passed. Every dictionary gained some tasks at some budgets except subsets already accessible; all lost tasks relative to raw at each tested budget. No compression increased total perfect reachability for the uniform full parity task family. At one read 99/105 pairs and 451/455 triples introduced at least one previously inaccessible task. At four reads none introduced a new task.

Proof (restricted model; elementary linear algebra, novelty not claimed): for a uniform n-bit world over F2, let each sensor be a linear parity row vector, let each target be a nonzero parity, and charge one per sensor read. The observations at a leaf of a deterministic adaptive query tree define a nonempty affine set whose directions are the nullspace of the queried rows. The target is constant on that set iff its mask lies in the span of those rows; otherwise it is evenly split. Hence a target can be solved perfectly at depth b iff it is the XOR of at most b sensor rows. If no such subset exists, optimal accuracy is 1/2 even adaptively. Randomized strategies cannot improve the optimal deterministic accuracy. Thus for k sensors the reachable count is at most the sum of binomial(k,j) for j=1..min(b,k); repeated/zero XOR sums can reduce the count. For independent sensors all those sums are distinct and nonzero, attaining the bound. With n independent raw coordinates and k<=n compressed linear sensors, the latter cannot exceed the raw total at equal b. At unrestricted depth the count is exactly 2^rank-1. Equal rank preserves total count at unrestricted depth but need not preserve the identities of reachable tasks. This is not a conservation law, and does not extend automatically to nonlinear representations, nonuniform worlds, heterogeneous costs or general tasks.

## Round 02: selection and transfer

The two-mask dictionary (3,12) is selected by development coverage among all pairs. It solves 2/3 of development tasks versus 0/3 for raw, but 0/12 held-out tasks versus 4/12 for raw at one read. Mean accuracy on development is 83.33% vs 50%; held-out 50% vs 66.67%; uniform all tasks 56.67% vs 63.33%. Identity compression also scores 56.67% uniformly but has different successes. Thus a favorable local gradient can be achieved by moving accessibility, not enlarging the task space. This selected fold fails positive transfer against raw. The held-out set is predefined and finite but not independent experimental data.

## Round 03: reuse and baselines

At N=256, repeated queries cost 512 raw, 262 fixed, 258 online, 259 offline static optimum. Uniform requests cost 560 raw, 511 fixed, 741 simple online, 460 offline static optimum. Shifted requests cost 512 raw, 262 fixed, 260 online, 262 offline static optimum. At N=16 uniform, fixed ties raw (38) rather than improving it. Fixed beats raw in 8/9 sequences, never strictly beats the optimized static baseline (by construction), and loses to the simple online baseline on all six repeated/shifted cases. The static oracle is restricted to up-front provisioning, so online can beat it by using the first request's raw reads to populate the cache. The online baseline always admits and cannot derive from XOR; its poor performance under uniform queries is not a limit on stronger adaptive algorithms. All costs ignore compute, storage, latency, eviction, and invalidation. Same immutable world is shared across readers. No AT-specific efficiency identified.

## Round 04: validity and abstention

45 exact probability/cost conditions. Optimal guard-informed rule reduces expected total loss versus unaudited fixed prediction in 33/45 and worsens it in 12/45. Against optimized fold-only policy it wins 12/45, loses 33/45. Against raw it ties 27/45, loses 18/45, never wins. Guard information is useful under some conditions but costly or noisy under others. At inversion probability 1/2 and abstention loss 1/4, perfect guard yields loss 0.10, noisy guard e=1/4 yields 0.35, uninformed fold Bayes 0.30, and raw 0.10. Decision to abstain cannot be equated with evidence of generative capacity; it is one possible loss-minimizing action. The regime signal is extra evidence, not something created by compression. Bayes-optimal rules presume known calibration. All 45 checks satisfy guard Bayes <= both naive guard policies.

## What survived
- Conditional task-relative change in accessibility, yes.
- Total accessibility increase across the full uniform linear parity family, no; proof of restricted bound.
- Favorable out-of-development transfer, no in this designed test.
- Reusable precomputation can reduce end-to-end access costs, yes, but standard caches explain these examples.
- Validity information can improve bounded decisions, conditionally; optimized alternatives substantially narrow the apparent advantage.
- Universal inverse law, novel physical invariant, or new general cognitive capability, not established.

## Next gates (proposed, not yet tested)
05: Generalize counting to weighted/nonuniform worlds, arbitrary Boolean functions and nonlinear sensors (exhaustive small worlds); compare against optimal sensor selection, report Pareto frontiers and costs, prove or find counterexamples. Use exact solver and alternative exhaustive enumeration.
06: Strong nonstationary caching/admission baseline with computation, storage, validation, and eviction costs; compare against fixed, recency, frequency, and offline dynamic optimum. Freeze workload and budget first; record losses by task.
07: Transfer benchmark using generated graph problems and objectively verified symbolic tasks; prevent inherited solutions/redundant variants; matched summary/cache baseline, frozen test splits and independent review. Develop H3 stopping only with explicit opportunity costs and delayed rewards.
Request independent mathematical verification of the restricted proposition without exposing or redirecting the Noether seat's precommitted investigation. Keep distinct the theorem, synthetic evidence, and interpretation. Do not merge automatically.

## Verbatim results

```text
ROUND 1 | size budget dicts raw_count min max any_gain any_loss max_gain
2 1 105 4 2 2 99 105 2
2 2 105 10 3 3 75 105 2
2 3 105 14 3 3 21 105 1
2 4 105 15 3 3 0 105 0
3 1 455 4 3 3 451 455 3
3 2 455 10 3 6 425 455 3
3 3 455 14 3 7 203 455 1
3 4 455 15 3 7 0 455 0
adaptive decision-tree cross-checks: 3150
ROUND 2 | selected: (3, 12)
development n=3
raw coverage 0 accuracy 1/2 gain 0 loss 0
selected coverage 2/3 accuracy 5/6 gain 2 loss 0
identity coverage 0 accuracy 1/2 gain 0 loss 0
heldout n=12
raw coverage 1/3 accuracy 2/3 gain 0 loss 0
selected coverage 0 accuracy 1/2 gain 0 loss 4
identity coverage 1/6 accuracy 7/12 gain 0 loss 2
uniform n=15
raw coverage 4/15 accuracy 19/30 gain 0 loss 0
selected coverage 2/15 accuracy 17/30 gain 2 loss 4
identity coverage 2/15 accuracy 17/30 gain 0 loss 2
individual n=4
raw coverage 1 accuracy 1 gain 0 loss 0
selected coverage 0 accuracy 1/2 gain 0 loss 4
identity coverage 1/2 accuracy 3/4 gain 0 loss 2
stress n=3
raw coverage 0 accuracy 1/2 gain 0 loss 0
selected coverage 0 accuracy 1/2 gain 0 loss 0
identity coverage 0 accuracy 1/2 gain 0 loss 0
ROUND 3 | N distribution raw fixed online oracle oracle_dictionary
16 repeat 32 22 18 19 (3,)
16 uniform 38 38 48 28 (11, 15)
16 shift 32 22 20 22 (3, 12)
64 repeat 128 70 66 67 (3,)
64 uniform 136 130 184 109 (11, 15)
64 shift 128 70 68 70 (3, 12)
256 repeat 512 262 258 259 (3,)
256 uniform 560 511 741 460 (11, 13)
256 shift 512 262 260 262 (3, 12)
p= 1/2 e= 0 abstention= 1/4 {'unaudited': '11/20', 'guard-abstain': '9/40', 'correct': '1/10', 'guard-Bayes': '1/10', 'fold-Bayes': '3/10', 'raw': '1/10', 'abstain': '1/4'}
p= 1/2 e= 1/4 abstention= 1/4 {'unaudited': '11/20', 'guard-abstain': '7/20', 'correct': '7/20', 'guard-Bayes': '7/20', 'fold-Bayes': '3/10', 'raw': '1/10', 'abstain': '1/4'}
p= 1/2 e= 1/2 abstention= 1/4 {'unaudited': '11/20', 'guard-abstain': '19/40', 'correct': '3/5', 'guard-Bayes': '7/20', 'fold-Bayes': '3/10', 'raw': '1/10', 'abstain': '1/4'}
guard-Bayes vs unaudited 33 0 12
guard-abstain vs unaudited 32 1 12
guard-Bayes vs fold-Bayes 12 0 33
guard-Bayes vs raw 0 27 18
guard-Bayes vs abstain 23 9 13
```
