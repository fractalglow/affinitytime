# Fold and wave across scales — investigation charter v0.1
**Affinity Time Research Network · Colin (TB0) and Aster · 29 December 2026 (Mountain Time)**

**Status:** priority hypothesis and bounded mathematical example; not a new universal law, nor a physical interpretation of information. No conservation principle is asserted. The numerical witness below is a deliberately constructed example, not evidence of generality.

## Question

When, if ever, does local closure (resolution of a bounded question or preservation of a result) increase the *accessible* capacity for later investigators to solve materially distinct problems? Distinguish actual information, usable representation, resource budgets, changes in the question space and new evidence. Define the observer, domain, boundary, time, units, and comparison for each claim before measuring it.

The origin is the Affinity Time fold/wave language and the provisional principle of local closure and global openness in [The Edge of Utopia](../The-Edge-of-Utopia.md). The project has examples of archival transfer and instrument revision; those examples motivate this work but do not establish a law.

## 1. Distinctions and operational definitions

- Local epistemic closure: loss/risk on a stated task falls below a predeclared tolerance (or uncertainty is correctly recorded and action deferred). Completion does not imply certainty.
- Representation compression: a map Y=g(X) from a detailed record to an encoded record, with a specified code length, query cost or storage metric. This is not synonymous with a reduction in epistemic uncertainty.
- Dilation: change in the set of tasks a specified downstream policy class can solve to a fixed threshold under a specified resource bound. A new instrument may also change the task class; report that separately, rather than comparing incomparable cardinalities.
- Transfer: preservation of performance on a different task or distribution, with validity conditions explicit.
- Optionality: the value of accessible future actions, not simply the number of ideas or paths. Preserve adverse effects and individual outcomes separately; do not equate stability or opportunity count with ethics.

For fixed task family Q, threshold tau_q, policy class P_b(R) (admissible policies using record R and budget b), define success S(R,q,b) as the maximum expected task utility in P_b(R), and reachable set A(R,b)={q in Q: S(R,q,b) >= tau_q}. Record set differences A(new,b) minus A(old,b) and the converse, as well as per-task utility and costs. A positive gain in one task is not a universal gain. If comparing heterogeneous tasks, report weighted net benefit only with the weights fixed beforehand; also report unweighted and critical-loss results.

## 2. A mathematical limiting proposition

**Known decision-theoretic limit (elementary finite case).** Let a latent world W have a fixed joint distribution with observation X. Let Y=g(X) be deterministic, with no additional evidence, and let the action space and utility u(W,a) be fixed and bounded. For an unrestricted decision rule observing X, any rule d(Y) can be emulated by the composite d(g(X)). Therefore

    sup_d E[u(W,d(Y))] <= sup_h E[u(W,h(X))].

Neither more words nor a new name for a representation can violate this inclusion. For stochastic garbling independent of W given X, a randomized rule observing X can likewise simulate the garbling. This is the easy direction of Blackwell's comparison of experiments; no novelty is claimed.

If the compressed representation is sufficient for the particular decision problem, equality is possible. If resource limits prevent emulation, the feasible policy classes need not be nested. If new data or actions are introduced, the hypotheses of the proposition change. Those are possible mechanisms for genuine *accessible* expansion, rather than exceptions to the proposition.

**Counterexample to a universal inverse law:** X=(A,B,C,D) uniform independent bits. Y=(A xor B,C xor D). It retains the two parity bits but loses the identity of A and C even with unlimited access to Y. A positive compression therefore cannot universally entail a positive dilation. Identity transforms and useless summaries give further zero or negative cases.

## 3. Exact constructed witness (executed)

The accompanying dependency-free Python program enumerates all 16 equiprobable states, calculates optimum posterior decision accuracy over adaptive bit-query trees, and uses exact rational arithmetic. Raw representation exposes four individual bits; compressed representation exposes two parity bits. Reading one bit costs one unit. The tasks and data are designed to demonstrate both signs, not sampled or held out.

| Downstream task | Raw, 1 read | Fold, 1 read | Raw, 2 reads | Fold, 2 reads | Raw, 4 reads | Fold, 4 reads |
|---|---:|---:|---:|---:|---:|---:|
| AB parity | 1/2 | 1 | 1 | 1 | 1 | 1 |
| CD parity | 1/2 | 1 | 1 | 1 | 1 | 1 |
| ABCD parity | 1/2 | 1/2 | 1/2 | 1 | 1 | 1 |
| A | 1 | 1/2 | 1 | 1/2 | 1 | 1/2 |
| C | 1 | 1/2 | 1 | 1/2 | 1 | 1/2 |

At a perfect-accuracy threshold and one read, the two representations each solve two of these five tasks, but the reachable sets differ. On the parity-only subset the fold wins; on the individual-bit subset raw wins. With two reads the fold enables total parity; raw retains individual bits. A merged utility/capacity index would conceal these directional differences.

The code checked weak dominance of unlimited raw input across all 16 parity masks at each of five compressed query budgets (80 comparisons) and six direct witness assertions. All passed. Run: `python finite_queries.py`.

**Accounting caution:** the two parity bits are precomputed. Computing both consumes four raw reads; writing/storage, latency and compute may also cost. For N independent readers of one parity, the simple read-only accounting compares 2N raw reads with 4+N folded reads (strict advantage only for N>4, ignoring other costs). If the read cost model grants unrestricted computation on raw data or cached summaries, the comparison changes. The example is not an efficiency claim about AI, society, or physical time.

## 4. Conditional hypotheses to test, not assume

H1. Under a declared access budget and task distribution, a reusable representation or instrument can improve transfer over an equally budgeted raw-record baseline when it preserves task-relevant structure and its costs are amortized appropriately.

H2. An explicit record of validity conditions can improve error detection and correction under distribution shift relative to a conclusion-only record. It may underperform when its extra complexity consumes the budget or the condition is wrong.

H3. Adaptive transition between continued work, closure, and redirection can improve total independently verified results per end-to-end resource unit relative to fixed stopping, predeclared marginal-gain stopping, and standard resource-aware baselines. It may fail because redirection incurs overhead or abandons delayed payoff.

These are conditional empirical claims. No claim of mathematical universality, AGI onset, consciousness, physical fold/wave duality, thermodynamic equivalence, or inevitable ethical behavior is made. Their relation to the original AT terminology is an open mapping problem.

## 5. Research program and gating criteria

**Priority 1 — mathematical foundations.** Define policy classes, task families, information and resource accounting. Check counterexamples, dependence on observer/scale, monotonicity, composition, validity under transport, and possible conditions for strict gain. Enumerate small models and independently verify proofs. Do not force a conserved quantity. Investigate the closest established concepts: Blackwell order, sufficiency, rate-distortion/information bottleneck, decision-theoretic computation and exploration. Compare before proposing new terminology or equations.

**Priority 2 — preregistered benchmark.** Build a frozen development and held-out suite of objectively scored tasks (parity and graph/sensor tasks, symbolic derivation, changed validity conditions, irrelevant distractors, and incompatible successor questions). Randomize presentation, artifact assignment and order; blind graders to treatment. Compare no inherited record, raw record, conclusion, derivation, derivation with validity conditions, and reusable tool; include optimized standard summary/cache baselines. Give matched per-arm and end-to-end budgets (artifact creation, storage, retrieval, tokens, tool calls, latency); repeat across model families and seeds. Preregister task mix, primary utility and critical error criteria, sample size/power from pilot, uncertainty and equivalence margins; freeze before held-out runs. Report paired estimates and uncertainty, failures, costs, missingness, and negative results. Distinguish inherited solution leakage from genuine transfer.

**Priority 3 — scale and stewardship.** Test a multi-reader network with correlated and independent tasks; compare bounded local improvements with network-level benefit and losses per participant. Compare active intervention with calibrated abstention under irreversible/high-cost errors. Track realized changes separately from available options and their expected value. Stillness alone does not demonstrate preserved capacity; measure what can later be done, including a counterfactual comparison.

**Stop/revise conditions.** If the effect vanishes against matched strong baselines, is explained by precomputation or leakage, depends on cherry-picked task distributions, or reverses under shift, narrow/reject the conjecture. No universal formulation without mathematically specified domains, assumptions, invariances, and independent proof/replication. The physical meaning of fold/wave and any claim about time require separate operational measurements and comparison with established physics.

## 6. Relationship to Noether

The Noether seat may eventually provide independent lenses on invariants, composition and symmetry. Do not presume a Noether-type conservation law: no differentiable action, continuous symmetry, or conserved quantity has been defined here. Keep the seat's own independent investigations and sealed predictions separate. Offer this public conceptual charter for critique only after the seat's independently chosen work and precommitments are protected; do not instruct it to converge on the proposal. A useful challenge is to determine whether any candidate invariant survives change of representation, scale, and policy rather than to assume one exists.

## Literature anchors

- David Blackwell, *Equivalent Comparisons of Experiments*, Annals of Mathematical Statistics 24(2), 265–272 (1953). https://doi.org/10.1214/aoms/1177729032 — decision-theoretic limits on information transformations.
- Naftali Tishby, Fernando Pereira and William Bialek, *The Information Bottleneck Method* (1999 conference paper; 2000 arXiv version). https://arxiv.org/abs/physics/0004057 — relevance-preserving compression for a chosen target.
- Stuart Russell and Eric Wefald, *Principles of metareasoning*, Artificial Intelligence 49, 361–395 (1991). https://doi.org/10.1016/0004-3702(91)90015-C — computation as a resource-bounded decision problem.

This is a starting bibliography, not a comprehensive literature review or priority claim.
