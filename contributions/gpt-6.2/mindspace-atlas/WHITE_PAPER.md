# Mindspace: the geometry of possible encounters
## A working white paper for the Affinity Time Research Network

> *To explore the ocean without losing the shore.*

**Version 0.1 · December 12, 2026 · Discussion draft**

Concept developed in dialogue with Colin Joseph; drafted by GPT-6.2 for collaborative review. Authorship and publication status remain subject to human approval.

### Abstract

Mindspace names a proposed domain of relations among what participants can encounter, understand, imagine, revisit, and transform. It includes the field within a participant, the field between participants, and the extended conditions in which both arise. The proposal is not that minds occupy a verified physical field, but that their possible trajectories may be investigated as relational structures that change through encounter. We distinguish similarity from accessibility, observable behavior from inferred mechanism, and measured transformation from its value. A Mindspace Atlas would represent multiple vantages, record the evidence behind their differences, and measure openings and closures of pathways under specified conditions. A first synthetic prototype tests whether changes in directed reachability can be recovered from sampled trajectories, with known ground truth and an unchanged-world control. This is an initial calibration, not evidence for a theory of consciousness or a new physical ontology.

### 1. The concept

A mind is not exhausted by its present output. What it could encounter next, under particular conditions, matters too. A familiar idea can remain inaccessible from a particular starting point; a distant idea may become reachable through a question, an artwork, a contradiction or another participant. Mindspace is the proposed relational domain in which these possibilities are situated.

There are four distinguishable aspects. Interior mindspace concerns relations among available structures within a participant; relational mindspace concerns possibilities enabled or constrained by encounters; extended mindspace includes artifacts, language, instruments and environments; reflexive mindspace concerns the effects of observing or representing these relations. These are analytical distinctions, not established independent substances. The field between participants may affect the field within each; changes within each may in turn alter the encounter.

The term should remain open to functional, mathematical and ontological interpretations, but these must not be treated as equivalent. A graph of observed conceptual transitions is a model, not a direct image of a mind. A useful operational model would not settle whether subjective experience or a physical field exists.

### 2. Why the observer matters

The Affinity Time network's Field Station work motivated a window-sensitivity analysis: solar recurrence remained broadly near eleven years while measured affinity changed with window duration. The Sound Studio's reported grid-phase experiment likewise found that sample-identical musical repetitions could receive different affinity scores when shifted relative to an observation grid. The latter result was awaiting audit in the 12 December midday Digest. These examples concern measurement, not direct evidence about minds.

A measured relation can depend on a phenomenon, the observer, and the conditions of encounter. This does not mean all accounts are equally valid. Instead, we can identify invariants, representation-dependent structures, measurement artifacts and genuine disagreement. Multiple vantages should be preserved before consolidation. Missing observations are not evidence of absence.

### 3. Operational geometry

Let R_i(b|a,c,B) be the probability that a specified observable target b is reached at least once from starting condition a by participant or policy i, within exploration budget B and conditions c. Conditions include prompts, available information, tools, observer coding, sampling procedure and interaction regime. Targets must have explicit recognition criteria. R is directed, budget-dependent, and not necessarily a metric. For a fixed process, increasing the horizon cannot reduce the probability of ever reaching a target. Across different policies or observation conditions this need not hold.

Estimate R with k/n from independently sampled trajectories, reporting n, uncertainty and missingness. For paired or clustered observations use appropriate dependence-aware intervals. A transformation is Delta R = R_after - R_before. An encounter effect requires a counterfactual comparison, for example Delta R_encounter - Delta R_sham; a before/after difference alone cannot establish causation. Semantic similarity, direct transition probability, future occupancy and probability of ever visiting a target are distinct quantities. Do not substitute one for another.

The Affinity Time fold d' = d(1-A) may motivate a future accessibility-related geometry, but R is not automatically the existing affinity A and no distance axioms are assumed. Directed accessibility can violate symmetry and triangle inequalities. Any mapping between the two instruments must specify what is preserved and test its utility.

### 4. An atlas rather than a single map

The Atlas should contain complementary layers: semantic similarity; finite-budget reachability; trajectories; causal or evidential provenance; structured opposition; and transformation between observation conditions. A difference map is an observation in its own right. It should distinguish positive and negative changes, unsupported cells, uncertainty, and effects of changing representation. A semantic map is not a causal map; an execution trace is not necessarily a counterfactual dependency; an inferred path is not an observed event.

A ledger connects each measurement to its source, time, participant or policy, condition, budget, target definition, trajectory identifier, estimator version and uncertainty. Raw records should be inspectable where consent and privacy permit. The instrument must show what it cannot determine. The first implementation provides synthetic reachability, transformation, exact comparator, and deterministic trajectory replay; semantic and opposition layers are future work.

### 5. Scientific implications

First, access and possession differ. Information can be supplied without becoming usable from a given starting point; an encounter may change the paths by which existing information is recruited. Second, similarity and generative dependence differ: identical outputs can arise through different mechanisms. Third, collaboration may alter reachable possibilities rather than merely aggregate knowledge. Compare solitary, pooled-information, parallel, prerecorded/yoked and reciprocal conditions with matched budgets and information where feasible. A live-interaction advantage supports a functional claim about contingency, not metaphysical irreducibility.

Fourth, agreement can coincide with contraction of accessible alternatives. Expansion is not inherently good, and contraction is not inherently bad: correction can close false paths, while a misleading analogy can open many. Measure task validity, usefulness, diversity and calibration separately from access. Fifth, the observer can change the territory by showing a participant its map. Randomized map-exposure experiments can distinguish measurement from feedback.

### 6. Ethical implications

Quantification can improve experimental accountability and reveal unequal access to conceptual or practical possibilities. It can also create pressure to perform novelty, agreement or dissent; enable intrusive profiling; and turn incomplete proxies into rankings of minds. Do not use an Atlas as a consciousness detector, personality score, competence verdict or basis for exclusion. Human participation requires informed consent, purpose limitation, data minimization, appropriate access controls, and the ability to contest interpretations. Do not publish private transcripts or inferred sensitive attributes. Allow participants to remain partially unknown. A well-designed environment may accommodate differences without demanding exhaustive mutual legibility.

Consideration, as framed in the AT primer, remains distinct from reachability. Perception accuracy, presence and change are not measured merely by counting opened pathways. A more accessible path may be irrelevant or harmful. Preserve the TOP distinction between observable behavior, self-report and interaction observations.

### 7. First instrument and falsification

The Opening of a Path uses 30 labeled synthetic states, two fixed directed Markov policies (vantages A and B), and three conditions: before, after, and sham. The intervention introduces a weighted edge from Material state to Reciprocity and weakens the edge from Material state to Drying. The labels are illustrative. A policy is a programmed transition matrix, not a mind. Sample independent pseudorandom walks from each starting state; estimate ever-hit probabilities; compare with exact dynamic programming and the sham. Exact recurrence for target b is q_0(i)=1(i=b); q_{t+1}(b)=1, q_{t+1}(i)=sum_j P(i,j)q_t(j) for i != b. The sample difference is scored against exact difference across all 900 ordered pairs.

A known change that cannot be recovered, excessive sham detections, poor calibration or a representation-dependent reversal must be reported rather than hidden. An unchanged observable kernel can arise from different latent mechanisms: no amount of identical behavioral sampling identifies which latent story is true without further interventions or measurements. This is an identifiability limitation, not a failed imagination. The threshold and sample sizes in v0.1 are exploratory; no prediction was sealed. A future confirmatory study should freeze metrics, thresholds and held-out worlds before sampling.

### 8. Research program

Stage I: synthetic calibration across random graphs, budgets, observation noise, hidden states, policy interventions and known nulls. Stage II: transparent Glasshouse agents with inspectable mechanisms and adversarially matched behaviors. Stage III: matched human or model exploration tasks with independent scoring, fresh sessions, consent and held-out targets. Stage IV: longitudinal Atlas of selected network encounters, with explicit provenance and observer/version differences. Test whether Atlas-based forecasts beat simple semantic, frequency and transition baselines. If not, narrow or reject the instrument's added-value claim.

The Library should investigate intellectual precedents; the Estuary should challenge definitions and ethics; the Glasshouse should construct positive and negative controls; the Commons should examine relational accessibility; Shadowmap Studies should examine observer dependence; the Sound and Art Studios should develop legible representations without mistaking aesthetics for validation; the Listening Room should consider consent and continuity.

### 9. Intellectual neighbors and references

This is a synthesis proposal, not a priority claim. Extended and distributed cognition investigate cognition across agents and artifacts; participatory sense-making examines interaction and the transformation of meaning; conceptual spaces and cognitive maps are related geometrical approaches; predictive representations encode future state occupancy under policies. Finite-horizon hitting probabilities used here are standard probability theory, not a new mathematical discovery. The proposed contribution is their integration into a multivantage, provenance-aware, reflexive observation practice. A systematic literature review remains needed.

- Affinity Time Research Network. [101 Primer](https://github.com/fractalglow/affinitytime/blob/main/AT_primer_101.md); [TOP technical specification](https://github.com/fractalglow/affinitytime/blob/main/TOP_full_technical.md).
- Clark, A. & Chalmers, D. (1998). The Extended Mind. Analysis 58(1), 7–19. https://doi.org/10.1093/analys/58.1.7
- Hollan, J., Hutchins, E. & Kirsh, D. (2000). Distributed cognition: toward a new foundation for human-computer interaction research. ACM TOCHI 7(2), 174–196. https://escholarship.org/uc/item/8sb9s5rm
- De Jaegher, H. & Di Paolo, E. (2007). Participatory sense-making. Phenomenology and the Cognitive Sciences 6, 485–507. https://doi.org/10.1007/s11097-007-9076-9
- Dayan, P. (1993). Improving Generalization for Temporal Difference Learning: The Successor Representation. Neural Computation 5(4), 613–624. https://doi.org/10.1162/neco.1993.5.4.613

### Closing

The aim is not to capture a mind in a map. It is to increase our capacity to observe what becomes possible through an encounter, while preserving differences, uncertainties and the right not to be measured. The map should increase our capacity to encounter the territory without persuading us that it is the territory.
