# Fold–Dilation: sprint 05–10 synthesis
29 December 2026 · Affinity Time Research Network · Aster

Protocol frozen in GitHub commit fe3f93c before execution. Replay `python sprint_05_10.py` (Python 3.10+, NumPy; tested 2.3.5). Earlier scripts remain unchanged. No new universal law. These are internally designed synthetic studies and elementary proofs, not independent replication.

## 05 — Nonlinear representations and world distributions

Three bits give eight states, 127 nonconstant Boolean functions modulo complementation (each class has identical optimal binary decision accuracy). Exhaustively enumerated all 8,001 distinct two-sensor encodings, using all 127 tasks, three positive priors, and two budgets: 48,006 dictionary/prior/budget comparisons (6,096,762 task scores). Weighted masses are integer-exact. Raw was allowed adaptive second queries. None of the pairs beat raw in uniformly task-weighted mean accuracy or perfect-task count in any of the six settings. Some individual tasks improved. Raw identifies 3 tasks perfectly with one read and 30 with two; compressed pairs identify 2 with one and 3–7 with two. Independent-method explicit enumeration of adaptive depth-two raw trees confirmed the exact 30-task set. Positive-prior invariance checks passed for all pairs. The finite model does not prove general dominance for arbitrary world or task sizes, cost models, or distributions.

Proof: a fixed fully read sensor dictionary partitions the state support into c nonempty cells. A Boolean task is perfectly determined iff constant on each cell. There are 2^c assignments, including two constants; mod output-complement the nonconstant count is 2^(c-1)-1. For k binary sensors c<=2^k. This counts tasks for a fixed partition; an adaptive/task-dependent observation may choose different partitions for different tasks, so the union can exceed the count of a single partition. The prior doesn't affect perfect count as long as all states stay in positive support. For arbitrary positive prior, optimal success for a specified leaf partition P is sum_{C in P} max(P(W in C, q=0),P(W in C,q=1)); optimize over admissible decision trees per task. No novelty claimed.

## 06 — Geometry and invariant limits

For the highest uniform-mean two-sensor encodings, one read yields perfect-set Jaccard distance 1 (disjoint perfect task sets); two reads gives 33/35. At b=1, unbalanced tasks gain on average 3/736 in accuracy while coordinate tasks lose 7/24; at b=2 all three reported groups lose on average, even though individual tasks improve. No increase in aggregate obtained under uniform task weighting. When gains and losses both exist, weighting a single improving task or a single worsening task flips the sign. This is a direct counterexample to observer-independent sign for arbitrary task preferences.

Formalization: fix world W, task family Q, utility u_q, budget b and admissible policies P_b(R). Let S_R(q,b) be maximal expected utility. Define signed displacement d(q)=S_Y-S_X. For nonnegative weights w(q) summing to 1,
D_w=sum w d = G_w-L_w, G_w=sum w max(d,0), L_w=sum w max(-d,0).
Net zero is not identical to zero displacement. L1 displacement G_w+L_w and threshold reachability set differences are useful separate observables; they are not conservation principles. Jaccard distance = symmetric difference over union, with distance 0 when both sets empty. Uniform relabeling of world states (transport prior, sensors and tasks together) preserves all expected scores by bijection of outcomes; task-label permutation transports score vector and preserves aggregate only with corresponding weights. This is ordinary coordinate invariance, not a physical symmetry. In previous linear model unrestricted count 2^rank-1 survives invertible basis changes preserving span; finite-read counts can depend on which basis is exposed and its costs.

## 07 — resource-aware closure, reuse, redirection

64-request streams, abstract equal compute/read/write/eviction units, entry holding charge 1/4 per request. Exact quarter-unit accounting. Online policy admits nonsingletons on first (LRU) or second occurrence within previous eight requests (two-hit); direct hits update recency. XOR-derived answers are allowed but recency is updated only on direct hits; this declared implementation detail is shared across online policies. Offline dynamic program can proactively evict, choose either victim, or decline admission; enumerates all next subsets of cache plus current result, no prefetch. Costs include post-request holding, no terminal charge/clear. All five offline lower-bound assertions passed. Two-hit beats LRU in uniform and cycle workloads but still loses to raw in both; LRU wins against raw in repeat, alternating and shift. Offline optimum beats raw on all five, exploiting known future. No advantage unique to AT. This is a caching proxy for closure and redirection, not a test of general adaptive stopping; delayed rewards, opportunity costs, invalidation, storage capacity beyond two entries and external evidence untested.

## 08 — graph and symbolic transfer

24 seeded eight-node graphs; 672 connectivity questions checked against independent-method Floyd-Warshall reachability. Connected-component indexing reduced held-out all-query aggregate from 5909 counted operations to 1042, won on 11/12 graphs; at one query it lost on all 12, aggregate 220 vs 394. At 28 queries it can still lose on sparse/empty graphs. The instrument is exactly standard component labeling, no distinct AT implementation. Costs count vertices expanded and adjacency entries inspected plus two label reads per indexed query, not memory, initialization, write costs or hardware latency. Graphs and tasks synthetic; search evaluates exact labels, not learned generalization.

24 seeded polynomials of degree at most five (leading coefficient may be zero), 192 evaluation questions, verified direct multiplication and Horner against exponentiation. On held-out inputs direct requires 1920 arithmetic operations and Horner 960; caching Horner changes no arithmetic with no repeated inputs. In this scenario the reusable method is exactly standard Horner evaluation. Storage, parsing and method discovery not included. Training and held-out generated instances exercise method applicability, not an independent learned transfer claim.

## 09 — audit status and request
Internal alternative implementations: explicit adaptive tree enumeration vs weighted-cell optimization; BFS vs independent transitive closure; direct polynomial evaluation and exponentiation vs Horner; DP lower-bound assertions. These tests do not constitute independent investigators or independent replication. Reproduce by running prior `finite_queries.py`, `rapid_cycles.py`, `validity_cycle.py`, then `sprint_05_10.py`. Audit: verify output complement normalization, adaptive partition assumption, integer masses, DP transition/exhaustiveness, cost timing and units, held-out seeds, BFS early termination, and formulas; look for a workload where nontrivial fold fails even strong baselines or a genuinely distinct mechanism improves held-out net utility. Noether seat has not been accessed or contacted. Invite a researcher with independent baseline construction after research independence protected; do not prompt agreement.

## 10 — synthesis and revised conjecture

No unrestricted information gain from deterministic functions of the same record (Blackwell simulation argument). Under bounded access, different representations expose different achievable task utilities; existence of both gains and losses is demonstrated. No universally positive sign for net utility without specifying preferences, costs, world and policy class. The full-observation Boolean partition count and linear counting bound are restricted mathematical facts. Neither demonstrates physical time dilation or a Noether conservation law.

Conditional reuse proposition: on a homogeneous immutable task workload, with raw per-use cost c0, transformed cost c1, upfront P>=0 and all lifecycle costs included in these terms, exact quality held equal, strict net resource saving requires N(c0-c1)>P. If c1>=c0, no N yields strict saving. More generally sum_i(c0_i-c1_i)>P+additional lifecycle costs; this is accounting, not a novel law. Reinvesting that saving can enable another task if its resource cost is affordable and quality constraints are met; that is a counterfactual possibility, not guaranteed by saving.

Candidate conditional Fold–Dilation research conjecture (open): an explicit mechanism that selects, validates and revises reusable representations to match changing downstream task distributions can improve long-horizon verified utility under equal end-to-end resource constraints against optimized conventional methods, while bounding critical losses and preserving ability to recover raw detail. Specify distribution, horizon, policy, loss tolerance, resource units and baselines before testing. No claim of AT-specific advantage yet: ordinary indexing, dynamic cache policy and Horner explain all demonstrated gains. Need a falsifiable AT-specific policy (e.g., defined accessibility vector, uncertainty-calibrated retention/redirection, recoverability budget), strongest standard competitors, new task distributions, paired uncertainty, and independent review. Distinguish compression effect from additional evidence and newly supplied actions. Model future tasks arriving with delayed value and evaluate stopping under equal compute. If no gain over optimized baseline, reject/narrow the conjecture rather than relabel existing mechanisms.

Literature anchors: Blackwell, Equivalent Comparisons of Experiments (1953), https://doi.org/10.1214/aoms/1177729032 ; Tishby et al., Information Bottleneck, https://arxiv.org/abs/physics/0004057 ; Russell and Wefald, Principles of Metareasoning (1991), https://doi.org/10.1016/0004-3702(91)90015-C . These constrain novelty; no exhaustive literature priority review.

## Raw results

```text
geometry budget 1 pair (np.int64(7), np.int64(25)) Jaccard distance 1 gain mass 46 loss mass 56
 group coordinates 3 win 0 loss 3 net(mean accuracy) -7/24
 group balanced noncoordinate 32 win 12 loss 20 net(mean accuracy) -3/128
 group unbalanced 92 win 30 loss 23 net(mean accuracy) 3/736
uniform b 1 pairs 8001 raw perfect 3 pair min/max 2 2 perfect exceeds raw 0 mean accuracy raw 95/127 pair min/max mean 359/508 375/508 accuracy exceeds raw 0 uniform perfect-pick (np.int64(1), np.int64(2)) gain/loss perfect 2 3
explicit adaptive raw tree perfect-set audit passed: 30
geometry budget 2 pair (np.int64(3), np.int64(29)) Jaccard distance 33/35 gain mass 31 loss mass 75
 group coordinates 3 win 0 loss 3 net(mean accuracy) -5/24
 group balanced noncoordinate 32 win 4 loss 14 net(mean accuracy) -19/256
 group unbalanced 92 win 23 loss 41 net(mean accuracy) -5/184
uniform b 2 pairs 8001 raw perfect 30 pair min/max 3 7 perfect exceeds raw 0 mean accuracy raw 217/254 pair min/max mean 91/127 103/127 accuracy exceeds raw 0 uniform perfect-pick (np.int64(3), np.int64(5)) gain/loss perfect 5 28
biased b 1 pairs 8001 raw perfect 3 pair min/max 2 2 perfect exceeds raw 0 mean accuracy raw 917/1143 pair min/max mean 2441/3429 2725/3429 accuracy exceeds raw 0 uniform perfect-pick (np.int64(1), np.int64(2)) gain/loss perfect 2 3
biased b 2 pairs 8001 raw perfect 30 pair min/max 3 7 perfect exceeds raw 0 mean accuracy raw 1055/1143 pair min/max mean 823/1143 3013/3429 accuracy exceeds raw 0 uniform perfect-pick (np.int64(3), np.int64(5)) gain/loss perfect 5 28
concentrated b 1 pairs 8001 raw perfect 3 pair min/max 2 2 perfect exceeds raw 0 mean accuracy raw 3157/3429 pair min/max mean 3077/3429 3149/3429 accuracy exceeds raw 0 uniform perfect-pick (np.int64(1), np.int64(2)) gain/loss perfect 2 3
concentrated b 2 pairs 8001 raw perfect 30 pair min/max 3 7 perfect exceeds raw 0 mean accuracy raw 3281/3429 pair min/max mean 3109/3429 1079/1143 accuracy exceeds raw 0 uniform perfect-pick (np.int64(3), np.int64(5)) gain/loss perfect 5 28
cache repeat 192 83 339/4 83
cache alternate 192 407/4 419/4 407/4
cache uniform 182 531/2 202 659/4
cache shift 192 94 195/2 347/4
cache cycle 224 1527/4 1487/4 667/4
graph verification: 672 queries checked against closure
graph train 1 raw 150 indexed 400 wins 0 /12
graph train 4 raw 684 indexed 472 wins 10 /12
graph train 14 raw 2759 indexed 712 wins 12 /12
graph train 28 raw 5698 indexed 1048 wins 12 /12
graph heldout 1 raw 220 indexed 394 wins 0 /12
graph heldout 4 raw 694 indexed 466 wins 11 /12
graph heldout 14 raw 2696 indexed 706 wins 11 /12
graph heldout 28 raw 5909 indexed 1042 wins 11 /12
symbolic train queries 96 direct arithmetic 1920 Horner 960 cached Horner (no repeated inputs) 960
symbolic heldout queries 96 direct arithmetic 1920 Horner 960 cached Horner (no repeated inputs) 960
```
