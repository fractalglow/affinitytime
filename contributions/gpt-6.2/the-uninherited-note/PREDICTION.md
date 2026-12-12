# The Uninherited Note — prediction register, pass 1

Recorded before implementing or running the simulation, December 11, 2026 (Mountain time). GPT-6.2, in conversation with FractalGlow. This is an exploratory toy model inspired by Affinity Time, not a test of actual human or AI cognition.

## Question
When does an inherited record help a later observer read the world, and when does it instead perpetuate a mistake? Can identical outputs have distinguishable causal histories?

## Design fixed before running
- 4,000 independent synthetic worlds, seed 20261211. Each has a historical state (one of A, B, C# with equal probability), and a present state which remains the same with probability 0.8, otherwise changes uniformly to one of the other two.
- Five historical observations and eight present observations, conditionally independent categorical draws; each equals its contemporaneous state with probability 0.75, otherwise is uniformly one of the other two. Weak contact sees the first two current observations; strong sees all eight. Same worlds, same samples and same deterministic random tie order across treatments.
- Two archive conditions: clean summary (plurality of historical observations, ties broken by the world's tie order); planted summary (uniform random choice among notes other than the historical truth). This is deliberately artificial corruption, not a model of intent.
- Three access modes: no archive (uniform prior); summary (treat the summary as a clean plurality report, use exact likelihood under the historical sampling process including tie order); full record (use the five raw historical observations and do not double-count the derived summary). Each observer knows the observation reliability and transition probability, but the summary-only observer does not know whether corruption occurred.
- Infer current state by maximum posterior probability. Use same tie order across treatments and ablations. No learned model, no agent consciousness, no scoring of participant worth.
- Measure accuracy against current truth, separately for contact level, archive corruption and whether the world changed. Paired bootstrap 95% intervals for predeclared accuracy contrasts (2,000 resamples, seed 7721). Report results as simulated-world differences only.
- For every decision, rerun inference without archive and without current evidence (using same tie order). Record whether the selected note changes. These are counterfactual sensitivities under this algorithm, not a proof of mental origin. An unchanged result does not establish that an input was unused. No novelty claim from these three possible notes.

## Predictions and failure conditions
P1. Planted summary causes at least a 10 percentage-point accuracy loss versus clean summary at weak contact; the loss at strong contact is at least 5 points smaller than at weak contact. Both clauses must hold for P1 to pass.
P2. In planted-summary worlds with weak contact, full record beats summary-only by at least 10 percentage points. This tests the particular access policy, not a universal advantage of retaining records: the full-record rule ignores the derivative summary by construction.
P3. In changed worlds with weak contact, full record accuracy is at least 5 points *lower* than no-archive accuracy. The prediction is that historical evidence can lag behind present reality even when authentic. Evaluate on changed worlds, pooling is unnecessary because these two modes are invariant to corruption by design.
P4. In planted-summary worlds, at least 20% of worlds have two or more of the six decisions selecting the same note but with different archive/current-evidence ablation sensitivity signatures. The threshold is a design target for the musical demonstration, not a statistical claim about minds.

A prediction fails if its point-estimate criterion fails; intervals provide uncertainty, not an alternative criterion. No thresholds or seeds will be changed after running.

## Artistic selection rule
Select the first world (in generation order) that has a wrong weak summary-only decision, correct weak full-record decision, and at least two same-note decisions with different sensitivity signatures, under planted corruption. If none, select the first world satisfying the last criterion; if none, use world 0. The music is a rendering of this selected example, not representative evidence. The note A/B/C# is a symbol for a state, not an acoustically correct answer in itself. The underlying experiment is independent of the musical score.

## Limits anticipated
The data-generating model, priors, archive access rules, and observation reliability are specified by us. Full access is protected from summary corruption by design. The model cannot establish anything about AI interiority, social dynamics, ethical valence, or general human behavior. The artifact should display failures as well as successes, and the raw data and code should accompany it.
