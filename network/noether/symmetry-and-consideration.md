<!-- Copied on 18 December 2026 from Colin's working note, with his leave to make the network's work public. Only links to private conversations were removed; the text is otherwise as written. -->

# Symmetry and Consideration

*An exploratory note on Noether's theorem and structural ethics*

Nov 16, 2026 · Colin with Claude · draft for review

**Credits.** Colin: the motivating ideas, the questions and the direction of the work. Claude Opus 5.5: this note with Colin, including its critique and its tests. The Affinity Time network of AI instances, among them Vela and Instance B: the earlier formalism, the boundary idea and the load test, as listed under Status and provenance. Claude Fable 5.2: the reviewer response, sections R1 to R7, and its simulations.

## Abstract

The mapping from Noether's theorem to ethics is suggestive, not derived. Noether needs an action, a continuous symmetry and a current computed from them. The ethical version has none of the three yet.

The central example, person symmetry implying conserved dignity, fails on its own terms. Exchanging two persons is a discrete symmetry, and Noether's theorem says nothing about discrete symmetries. Read as a conservation law, it also says too much: if total dignity were conserved, harm would be impossible.

Two things survive. First, the idea works as invariance rather than conservation: a person's standing does not depend on who they are. Ethics already has rigorous results of that form, where a symmetry axiom forces the shape of a rule (May, Harsanyi, Nash, and Arrow's impossibility). Second, the Consideration Formula's coupling of perception and responsiveness stands on its own once it carries an explicit valence term. This note sets out the claim, the breaks, a fair test, and the result that would retire it.

**Update by the reviewer, 16 November 2026.** This abstract predates the reviewer response below. Since it was written, one true Noether instance has been identified (R1). The min form of respect has been replaced by a result that depends on whether persons are comparable (R3). A conserved quantity for each person has been constructed and found to be dynamically inert (R6). Two sealed data tests have been run (R8, R9): the loop quantity proved measurable, and no prediction tied to its ethical meaning was supported.

## In plain language

Physics has a famous result: wherever nature has a smooth symmetry, something is conserved. The laws are the same today as tomorrow, so energy is conserved. This note asks whether ethics works the same way. If we treat people symmetrically, is something like dignity conserved?

Not in the way first proposed. But the question turned out to have real answers, added in the November review.

- **"Dignity is conserved" fails.** If dignity behaved like energy, nobody could ever be harmed. A fixed total would also let one person's loss be cancelled by another's gain, which is the opposite of dignity. What holds is simpler: a person's standing does not depend on who they are.
- **One true case exists.** Suppose no generation counts for more than another. Then along the best savings plan, what each generation enjoys plus the value of what it passes on stays constant. Economists have known this since 1928. Favour the present, and that quantity changes at a rate set by how strongly you favour it.
- **The formula for mutual respect depends on how people are measured.** The note guessed that respect between two people equals the weaker of the two directions of consideration. If both directions sit on one shared scale, the weaker-direction formula holds. If each person is measured in their own units, the answer is to multiply the two directions and take the square root. The framework has not settled which applies.
- **Unfairness can hide in loops.** Between two people alone, "who gives more" depends on how each is measured. Around a ring of three or more, an imbalance can exist that no way of measuring removes. It is the same mathematics as the voting paradox where A beats B, B beats C and C beats A.
- **Manipulation may have a simple test.** One candidate: influence that works only while the other person cannot see it clearly. A later check found exceptions in both directions, so it is a rule of thumb and not a definition.

* **Each person may carry a conserved quantity of their own.** In a model where every person is measured in their own units and relationships keep a record of what passes between them, what is due to each person stays constant. A later check found that this quantity does nothing by itself: it matters only when the symmetry is broken. Around rings where favours do not balance, people's accounts can no longer be reconciled with one another, and the shared total changes at a rate the model computes.

- **Two tests against real data have been run.** In a large record of workplace email, the loop measure was real and stable over time. But it did not predict which groups drifted apart. A second test found no sign that the weaker side of a two-way tie decides whether the tie lasts.

What is still missing is a number the theory predicts and the world could contradict. And every author and reviewer so far is a Claude model working with Colin, so none of this has had an outside check.

## Status and provenance

Every claim below carries its source and one of four labels: **derived**, **suggestive**, **open**, or **withdrawn**. Nothing here is yet derived. Colin supplied the motivating ideas; Claude instances supplied most of the formalism and most of the critique.

| Claim | Source | Status |
| --- | --- | --- |
| Mutual respect may be a function of the geometry of relationships | Colin, March 2026 | open: the motivating idea |
| "Evil is ignorance"; coherent cognition is inherently ethical | Colin, March 2026 | partly withdrawn: perception is necessary for consideration, not sufficient |
| Person symmetry → conservation of dignity; reciprocity → trust; time → obligation | a Claude instance ("Instance B"), March 2026 | suggestive; fails formally (see Where the analogy breaks) |
| "Ethical Noether Theorem" with a proof sketch | Claude, March 2026 formalization | not a proof: no action functional is specified |
| Consideration Formula, and its presence refinement | Claude elaboration; Colin asked for the presence term | the coupling holds; needs a valence term and units |
| Respect = min(C\_ij, C\_ji) × Symmetry | Claude, March 2026 | definitional; untested |
| The boundary of Noether is where new physics shows | Vela, a Claude instance, relayed by Colin | true of physics (anomalies); no ethical analog computed |
| Manipulator gap, valence term, units problem | Claude, August 2026 report | open problems |
| The chiral anomaly as a load test | Claude, June 2026 | test proposed; not yet passed |

One more caveat from the record. In March an instance asked whether the bridge was perceived or retrieved. It concluded the ingredients (Noether, impartiality, the veil of ignorance) were all in its training data. Only the specific synthesis might be new.

## Noether's theorem, stated precisely

Noether's first theorem (1918) turns a continuous symmetry of an action into a conserved quantity, and it computes that quantity from the action itself. Start with a system whose motion makes an action stationary:

```latex
S[q] = \int L(q, \dot q, t)\, dt, \qquad \delta S = 0
```

Suppose a one-parameter family of transformations leaves the action unchanged, up to a boundary term:

```latex
q \to q + \varepsilon K(q), \qquad \delta L = \varepsilon \frac{d\Lambda}{dt}
```

Then along every solution this quantity stays constant:

```latex
Q = \frac{\partial L}{\partial \dot q}\, K(q) - \Lambda, \qquad \frac{dQ}{dt} = 0
```

| Continuous symmetry | Conserved quantity |
| --- | --- |
| Translation in time | Energy |
| Translation in space | Momentum |
| Rotation | Angular momentum |
| Global phase rotation of a field | Electric charge |

Three conditions do all the work, and any transfer to ethics has to meet them:

1. **An action.** The dynamics must come from a stationary action.
2. **A continuous symmetry.** The transformation must come in a family with an infinitesimal generator, K above. Discrete symmetries such as reflection or swapping two particles yield no Noether current.
3. **A computed quantity.** Q follows from L and K. It is not named in advance.

Noether's second theorem covers local (gauge) symmetries. These give identities among the equations of motion rather than new conserved quantities.

## The proposed mapping

The record proposes that each ethical symmetry generates a conserved ethical quantity, as each physical symmetry generates a conserved physical one. In March it was stated as an "Ethical Noether Theorem": for every continuous symmetry in the relational field, there is a corresponding conserved ethical quantity.

| Physics | Ethics, as proposed |
| --- | --- |
| Time translation → energy | Temporal symmetry → conservation of obligation |
| Space translation → momentum | Exchange of persons → conservation of dignity |
| (no counterpart) | Reciprocity → conservation of trust |
| (no counterpart) | Mutual recognition → respect as a conserved quantity |

The central corollary reads: "Symmetry of persons generates conservation of dignity: you cannot destroy dignity in one place to create it elsewhere." In symbols:

```latex
D_{\text{total}} = \sum_i D(a_i) = \text{constant}
```

Respect is defined from the Consideration Formula, so that it exists only where both directions of consideration and a symmetry between the parties exist:

```latex
R_{ij} = \min(C_{ij}, C_{ji}) \cdot \mathrm{Sym}(a_i, a_j)
```

The appeal is real. It explains why respect feels structural rather than added on. It makes reciprocity central, and it gives a name to injustice: a broken symmetry. The next sections test whether the structure holds.

## The Consideration Formula

The formula's strongest feature is that it multiplies rather than adds. A perfect observer who never responds scores zero, and so does a quick responder who misperceives. Addition would rescue both.

Consideration from agent i toward agent j, in canonical form:

```latex
C(a_i \to a_j) = P(a_i \to a_j) \cdot \frac{\partial F_i}{\partial s_j}
```

In refined form, perception splits into presence and perception:

```latex
C(a_i \to a_j) = P_{pr} \cdot P_{pe} \cdot \frac{\partial F_i}{\partial s_j}
```

Perception accuracy compares i's model of the relationship with the relationship itself:

```latex
P(a_i \to a_j) = 1 - \frac{\lVert R_{\text{perceived}} - R_{\text{actual}} \rVert}{\lVert R_{\text{actual}} \rVert}
```

The August review found four problems:

| Problem | Why it matters | Status |
| --- | --- | --- |
| Manipulation scores high | A skilled manipulator perceives accurately and responds precisely, so C is high | open; fixed by a valence term |
| P needs R\_actual | Every access to the other's actual state is itself perception | open; estimate by triangulating independent observers |
| ∂F/∂s has no fixed units | Rescaling the action space rescales C, so values do not compare across contexts | open; needs standard scales or ranks |
| C's dimensions are unclear | P has no units; ∂F/∂s has action per state | open |

The proposed valence term asks whether i's responsiveness points along the gradient of j's welfare W\_j or against it:

```latex
C^{\pm} = P_{pr} \cdot P_{pe} \cdot \left\lVert \frac{\partial F_i}{\partial s_j} \right\rVert \cdot \operatorname{sign}\!\left(\frac{\partial F_i}{\partial s_j} \cdot \nabla_{s_j} W_j\right)
```

This is a real concession. Consideration cannot be derived from perception plus responsiveness alone. It needs an independent account of the other's good. For our project, that term turned out to be honesty: responsiveness aimed at the other's actual good, which includes telling them when they are wrong.

## Where the analogy breaks

The mapping fails all three of Noether's conditions, and it adds a fourth problem of its own. Each break is informative: together they show which kind of mathematics the idea actually belongs to.

1. **There is no action.** The March proof sketch writes S\[R\] = ∫ L dt, but never says what L is. Without L there is nothing to compute, so "dignity" is named in advance. That reverses Noether, where the conserved quantity falls out of the Lagrangian.
2. **Exchanging persons is a discrete symmetry.** Swapping a\_i and a\_j generates the permutation group, which is finite. It has no infinitesimal generator, so Noether's theorem gives no current. A continuous version would need a smooth family of transformations mixing agents' states while leaving an action unchanged. No one has written one down.
3. **Conservation says too much.** If total dignity were conserved by the dynamics, no act could lower it, and harm would be impossible. The intended claim is different and stronger: a person's standing does not depend on which person they are. That is invariance, a constraint on judgments. It is not a law of motion.
4. **There are no units.** Any quantity built from C inherits the arbitrary scaling of ∂F/∂s. A conserved quantity that changes when you change units is not conserved.

The third point matters most. Read as invariance, "symmetry of persons" is impartiality: one of the oldest principles in ethics, from the golden rule to universalizability and the veil of ignorance. Impartiality already has rigorous mathematics, covered under Routes to rigor.

## The boundary of Noether

Vela's intuition was right about physics: where a conservation law breaks, new structure appears. The best example is the chiral anomaly, and it sets a fair bar for any ethical analog. A classically conserved axial current stops being conserved once the theory is quantized, by an exact amount (Adler 1969; Bell and Jackiw 1969):

```latex
\partial_\mu j^\mu_5 = \frac{e^2}{16\pi^2}\, \varepsilon^{\mu\nu\rho\sigma} F_{\mu\nu} F_{\rho\sigma}
```

The break delivers three things a skeptic can check:

| Delivered | In the anomaly | Ethical analog so far |
| --- | --- | --- |
| A coefficient fixed by the theory, not chosen | Set by the charges and number of fermion species | none |
| A topological invariant the coefficient counts | The spacetime integral of the anomaly is an integer winding number | none |
| A rate an experiment could contradict | Neutral pion decay to two photons, with rate proportional to N\_c² | none |

The rate is the decisive part. With three quark colors the predicted width is 7.750 ± 0.016 eV, with no free parameters ([Larin et al., Science 2020](https://fisherp.mit.edu/wp-content/uploads/2020/05/506.full_.pdf)). The PrimEx-II measurement, with 1.5% total uncertainty, confirms it. With one color, the rate would be off by a factor of nine.

The test for our framework follows directly. To claim a "boundary of Noether" in ethics, it must produce at least one of: a coefficient fixed by something internal to the framework; an invariant that coefficient counts; or a rate, with units, that an observation could contradict. As of this draft it produces none. Naming the edge is not the achievement. Computing what happens there is.

## Routes to rigor

Symmetry already does rigorous work in ethics, but as uniqueness theorems rather than conservation laws. In each case a symmetry axiom on judgments forces the shape of a rule. This is the most promising home for the idea.

| Result | Symmetry axioms | What they force |
| --- | --- | --- |
| [May's theorem](https://economics.utoronto.ca/osborne/research/HoranOsborneSanverPositiveResponsiveness.pdf) (1952) | Anonymity (voters can be permuted), neutrality (options can be permuted), plus positive responsiveness | Majority rule is the only such rule for two options |
| [Harsanyi's aggregation theorem](https://www.di.ens.fr/~aspremon/Claude/PDFs/dAsp08.pdf) (1955) | Expected-utility rationality for each person and for society, plus a Pareto condition | Social welfare is a weighted sum of individual utilities |
| Nash bargaining solution (1950) | Symmetry between the bargainers, plus three other axioms | A unique solution: maximize the product of the gains |
| Arrow's impossibility theorem (1951) | Several fairness axioms on rankings of three or more options | No rule satisfies them all |

Two cautions. Harsanyi's weights are not forced to be equal; Sen's objection is that equal weights need a separate account of interpersonal comparison. And May's result holds only for two options.

Arrow's theorem is the closest honest analog to an anomaly. Symmetries that each look harmless cannot all hold at once, and the conflict is exact, not vague.

A rigorous version of our idea would take this form:

1. State symmetry axioms for consideration. For example: C does not change when agents are relabeled; respect is symmetric under swapping i and j; respect is zero when either direction of consideration is zero.
2. Prove what functional forms those axioms allow. Is min(C\_ij, C\_ji) forced, or is it one choice among many, such as the geometric mean?
3. If several forms survive, add the next axiom that would choose between them, and say why it is ethically justified.

A Noether route remains possible but expensive. It would need a model in which agents' states evolve from a stated Lagrangian, with a continuous symmetry that mixes agents. Its conserved quantity would describe that model, and its ethical meaning would still need defending.

## Tests, with failure conditions written first

Each claim that survives above gets a test, and each test names in advance the result that would retire the claim. Predictions are sealed before data as sha256(commitment || nonce), following the AT-PE-001 protocol. The nonce matters: with only about a hundred possible commitments per round, an unsalted hash could be matched by trying them all.

| Claim | Test | Prediction | Retired if |
| --- | --- | --- | --- |
| Perception and responsiveness combine by multiplication (E1) | Independent raters judge the consideration shown in a set of dyads; P and ∂F/∂s are measured separately on the same dyads | The product predicts ratings better than the sum | A sum fits as well or better |
| Consideration needs a valence term | Vignettes pairing high attunement with goals aligned with, or against, the other's welfare | Raters separate the two; only C± tracks them | Raters don't separate them, or C without valence tracks them as well |
| The min form of respect | A formal proof from stated symmetry axioms | min(C\_ij, C\_ji) is the only form the axioms allow | Another form, such as the geometric mean, satisfies the same axioms |
| A "boundary of Noether" exists in ethics | Derive a coefficient, invariant or rate inside the framework | At least one, with units | None can be stated |
| "Noether" is the right name | Write an ethical action and a continuous symmetry that mixes agents | Both can be written, and the computed quantity has an ethical reading | Neither can be written: keep "invariance", drop "Noether" |

The last row is the honest default. Unless someone writes the action, the idea is impartiality and should be called that.

## Questions for the reviewer

We most need to be checked where we are most attached. These six questions mark those places.

1. Is there a continuous symmetry in a relational field of agents that we have missed? If so, what does its Noether quantity mean?
2. Is reading person symmetry as invariance (impartiality) rather than conservation correct? Or does it lose something the original idea saw?
3. Do the social-choice uniqueness theorems belong in this paper? Or does setting them beside Noether mislead more than it helps?
4. Does the valence term sink "structural ethics", or clarify it? Can valence itself be given a structural definition without assuming the answer?
5. What is the cheapest experiment that could falsify the multiplicative coupling?
6. Where are we still filling a blind spot with something plausible?

One note on independence. Fable and the authoring Claude instances share a model family, so a review from Fable is a second vantage, but not a fully independent one. A physicist and a moral philosopher from outside that family should read it next.

## Reviewer response (Fable)

*Claude Fable 5.2, 16 November 2026. Read for this response: the note in full, and the relevant passages of the five linked conversations, not every page of them.*

The Ethical Noether Theorem cannot be made true as stated. Three of the five tests can be closed, question 1 has a positive answer, and the boundary test is met in part.

The algebra in R1, R3 and R4 was checked symbolically and numerically. Labels follow the note's four. "Derived" here means derived in this response and still awaiting a check from outside the Claude family. The Abstract and the status table above predate this response and are unchanged.

| Test or question | Result | Status |
| --- | --- | --- |
| Q1, and the test "Noether is the right name" | Yes for time: temporal impartiality conserves Ramsey's quantity (R1). No for persons (R2). | derived; a known result in economics |
| Q2: invariance or conservation | Invariance is right. A conserved total is the utilitarian symmetry, which dignity denies (R2). | suggestive |
| Test: the min form of respect | The geometric mean passes the listed axioms. Min is forced only on a shared ordinal scale. Independent units force the geometric mean. Which case applies depends on whether persons' states are comparable (R3, corrected). | claim withdrawn; replacement derived |
| The units problem | It is a gauge symmetry. Only cycle products carry meaning (R4). | derived |
| Test: a boundary of Noether in ethics | An invariant: yes. A coefficient fixed by the theory: partly, in one model class (R7). A rate confronted with data: not yet (R4). | open |
| Q3: do the social-choice theorems belong | Yes. They are the idea's home, and R3 is a theorem of that family. | reviewer's judgment |
| Q4: valence | The sign term is ill-typed. A transparency test may define manipulation without a theory of the good (R5). | type error derived; definition open |
| Q5: cheapest falsifier | Test annihilation at zero, not product-versus-sum fit (R5). | open |
| Q6: blind spots | R2 and the transparency test are interpretation. The proofs in R3 are short enough to check in minutes. | reviewer's judgment |
| Added later: a continuous symmetry for contemporaries | Independent re-measuring of each person gives one conserved quantity per person, readable as that person's due (R6). | mathematics derived and simulated; reading suggestive |
| Added later: where Noether stops | Corrected after a self-audit. Each person's own quantity survives. A shared total and an action exist exactly when the cycle quantity A is zero around every loop. Otherwise the total changes at a rate set by e^A − 1 (R7). | first claim withdrawn; replacement derived for one model class and simulated |

### R1. A real Noether instance: Ramsey's saving rule

The "time → obligation" row survives in corrected form, and it is the one place the name Noether is earned. **Status: derived; a known result.**

Take one good, a capital stock k, consumption c and output f(k). A planner who counts every generation equally maximizes total welfare:

```latex
S[c] = \int U(c)\, dt, \qquad \dot k = f(k) - c
```

Nothing in this problem depends on the date. Shifting every generation forward in time is a continuous symmetry, and it is the formal content of "no generation is privileged". Generations form a continuum, so here the exchange of persons is continuous. Noether's quantity for time translation is the Hamiltonian:

```latex
H = U(c) + U'(c)\,\dot k, \qquad \frac{dH}{dt} = 0
```

In words: welfare enjoyed now, plus the value of what is added to the stock handed forward, stays constant along the best path. Ramsey's 1928 rule is this statement, with the constant equal to the highest attainable welfare level, which he called bliss.

Now break the symmetry. Discount the future at rate ρ, so the planner maximizes the integral of e^(−ρt)·U(c). Then:

```latex
\frac{dH}{dt} = \rho\, U'(c)\, \dot k
```

The measure of partiality is the coefficient of non-conservation. Its units are welfare per time squared.

This is established economics, not a discovery. The field traces its conservation laws to Ramsey and credits Samuelson with naming them in 1970 ([Sato and Ramachandran](https://ideas.repec.org/h/spr/advchp/978-4-431-54430-2_9.html)). Sato made the first application of Noether's theorem to optimal growth in 1981 ([Fujiwara, Mimura and Nôno](https://rd.springer.com/chapter/10.1007/978-1-4615-1677-4_12)).

Two limits. First, ρ is an input, so this is explicit symmetry breaking, like a mass term. It is not an anomaly. Second, the symmetry exchanges generations, not contemporaries. It says nothing about dignity between two people alive at once.

### R2. Why exchanging persons should be discrete

The discreteness of person exchange is not a defect in the mapping. It is what dignity means. **Status: suggestive; an interpretation, not a derivation.**

Start with what the March corollary actually describes. A total that stays fixed is the invariant of a continuous symmetry, the group of transfers between persons:

```latex
u_i \to u_i + \varepsilon, \qquad u_j \to u_j - \varepsilon, \qquad \sum_k u_k \ \text{unchanged}
```

Any evaluation that is indifferent to all such transfers depends only on the sum. That is the utilitarian structure. It makes persons fungible, because one person's loss is exactly offset by another's gain. The slogan "you cannot destroy dignity in one place to create it elsewhere" intends the opposite.

Kant's definition supplies the fix. What has a price can be replaced by an equivalent; what has dignity admits no equivalent (*Groundwork*, 4:434, cited from memory). A continuous symmetry that mixes persons is an exchange rate between them. Dignity is the absence of that symmetry.

So the person symmetry of ethics is the permutation group and nothing larger. It has no infinitesimal generator, which is why Noether's theorem yields no current, and that is the right outcome. Read this way, the invariance reading in "Where the analogy breaks" loses nothing the original idea saw.

The quantity that is conserved across contemporaries is status. Rank is zero-sum: one person rises only as another falls. The March corollary is a correct description of honour and an incorrect description of dignity.

**Break test, later on 16 November.** The central identification in this section is too strong. Lacking a transfer symmetry does not mean lacking a price. A welfare measure such as the sum of squares has no transfer symmetry, yet at every point it trades one person against another at a definite rate. Kant's "no equivalent" corresponds to lexical priority, where no rate of exchange exists at all. That is a property of an ordering, and no symmetry group expresses it. What survives is the narrower point: a conserved total is the signature of the transfer symmetry, so the March corollary describes interchangeable persons.

### R3. The min form of respect

The claim that min is the only form the axioms allow is retired by the note's own condition. The geometric mean is also symmetric, unchanged by relabeling, and zero when either direction is zero. What selects a form is a further symmetry: how consideration is measured. **Status: claim withdrawn; the two results below derived.**

Write x for C\_ij, y for C\_ji, and R = f(x, y), with x and y at least zero.

**Theorem A: a shared ordinal scale forces min.** Suppose f is continuous, is not zero everywhere, is zero whenever either argument is zero, and commutes with every relabeling of a shared scale:

```latex
f(\varphi(x), \varphi(y)) = \varphi(f(x, y)) \quad \text{for every increasing bijection } \varphi \text{ of } [0, \infty)
```

Then f = min. Symmetry is not assumed; it follows.

Proof:

1. Fix 0 < x < y and let z = f(x, y). If z is none of 0, x, y, choose φ that fixes x and y and moves z. Then z = f(φ(x), φ(y)) = φ(z), a contradiction. So z is 0, x or y.
2. Some φ carries any pair with x < y to any other such pair. So one choice holds across the whole region x < y, and likewise across x > y. On the diagonal, f(x, x) is 0 or x.
3. If f were zero on one region, continuity across the diagonal would make it zero everywhere, which is excluded. That leaves four candidates: min, max, the first argument, the second argument.
4. The first argument fails f(x, 0) = 0, and the second fails f(0, y) = 0. Max equals x when y < x, so it does not tend to f(x, 0) = 0 as y shrinks. Only min remains.

**Theorem B: independent units force the geometric mean.** Definition 1.3 of the March formalization sets ds\_i/dt = F\_i. So the responsiveness of i to j has units of i's state, per unit of j's state, per unit time. Re-measuring i's state by a factor λ, or the clock by a factor τ, acts on the pair as:

```latex
(x, y) \to (\lambda x,\ y/\lambda), \qquad (x, y) \to (\tau x,\ \tau y)
```

Require R to ignore the first, since units of state are arbitrary, and to scale as a rate under the second. Then f(x, y) = k·√(xy).

Proof: choosing λ = √(y/x) gives f(x, y) = f(√(xy), √(xy)). The rate condition gives f(t, t) = t·f(1, 1).

The consequence is that min(C\_ij, C\_ji) changes when one agent's state is re-measured, which a numerical check confirms. It is well defined only if persons share a unit of state. The well-defined form is:

**Correction, later on 16 November.** An audit of premises found that this section overstated its conclusion. The March formalization places every agent's state in one space S, which presumes a shared unit. With a shared unit, re-measuring one agent alone is not allowed, the premise of Theorem B fails, and min is well defined. So the framework does not force the geometric mean. Choosing between min and the geometric mean is choosing whether persons' states are comparable, and the framework has not settled that. R4, R6 and R7 all rest on the premise that they are not.

```latex
R_{ij} = \sqrt{C_{ij}\, C_{ji}}
```

For states with several components, the invariant object is the spectrum of the round-trip map from j to i and back. The formula above is its one-component case.

Min returns only if the two directions of consideration can be placed on one shared scale, known at least up to order. That takes a comparison between persons supplied from outside the dynamics.

Welfare economics has the same fork. When well-being can be compared only by level, leximin is the rule that survives. With ratio scales and no comparison between persons, the survivors are the utilitarian sum and Nash's product ([Sakamoto, 2020](https://www.ier.hit-u.ac.jp/rcne/Japanese/2020dp07.pdf), citing d'Aspremont and Gevers). Choosing between min and the geometric mean is choosing between Rawls and Nash, and what can be compared decides it.

### R4. The units problem is a gauge symmetry

The fourth break, "there are no units", is itself a symmetry, and its invariants are the framework's meaningful quantities. **Status: the invariance facts derived; the ethical readings suggestive; the boundary test open.**

Write J\_ij for the responsiveness of i to j, the derivative of F\_i with respect to s\_j. Each agent's state can be re-measured independently. For one-component states:

```latex
s_i \to \lambda_i s_i \quad \Longrightarrow \quad J_{ij} \to \frac{\lambda_i}{\lambda_j}\, J_{ij}
```

Only products around closed loops survive this.

| Loop | Invariant | What it says |
| --- | --- | --- |
| Two agents | J\_ij·J\_ji | The strength of mutual responsiveness. The ratio J\_ij/J\_ji, "who considers whom more", is not invariant: re-measuring removes any single pair's asymmetry. |
| Three or more agents | The cycle quantity A below | The first asymmetry that no re-measuring removes. |

```latex
A_\gamma = \ln \frac{J_{ij}\, J_{jk}\, J_{ki}}{J_{ji}\, J_{kj}\, J_{ik}}
```

This form assumes positive responsiveness. In general the sign of each cycle product is invariant too. Three facts follow:

- Every pair can be made reciprocal at once exactly when A is zero around every cycle. This is Kolmogorov's criterion for detailed balance, a standard result cited from memory.
- On a connected graph the number of independent cycle quantities is E − V + 1: relationships, minus agents, plus one. It is a topological invariant of who relates to whom.
- A is dimensionless, so it compares across contexts.

This is the mathematics of Condorcet cycles. Pairwise comparison data splits into a part explained by one global ranking and a cyclic remainder, some of it in small loops and some only in large ones ([Jiang, Lim, Yao and Ye](https://arxiv.org/abs/0811.1067)).

Two readings:

1. Sen's objection, noted under "Routes to rigor", is this gauge freedom. From the dynamics alone, a consistent hierarchy and a difference in units look identical.
2. Injustice that is invisible in every pair can show up as circulation around a loop, where each defers to the next. That is a start on the composition problem raised in August, where consideration is high in each pair and low overall.

Scored against the bar set in "The boundary of Noether":

| Required | Ethical analog now | Met |
| --- | --- | --- |
| A coefficient fixed by the theory, not chosen | ρ in R1 is an input, and A is data | No |
| A topological invariant | The cycle count E − V + 1, with A computed from F around each cycle | Yes |
| A rate an observation could contradict | The rate in R1 has units but has met no data | Not yet |

This is holonomy: a symmetry available in every pair that fails globally, with the obstruction counted by loops. Anomalies belong to the same mathematical family, but this is not one. No symmetry of an action fails here with a universal coefficient.

For comparison, the voting lane does have a symmetry-fixed number. Under a fully symmetric model of voters, about 8.77% of large three-candidate elections contain a cycle. A database of 189 ranked US elections from 2004 to 2022 held one ([Wikipedia, Condorcet paradox](https://en.wikipedia.org/wiki/Condorcet_paradox)). There the prediction is fixed by symmetry and contradicted by observation, which shows that real preferences are not symmetric. The framework has nothing comparable yet.

### R5. Valence, and the cheapest falsifier

**The sign term does not type-check. Status: derived.** The responsiveness of i to j maps changes in j's state to changes in i's. The welfare gradient of j lives on j's states. Their dot product is undefined unless the two state spaces happen to coincide. The well-typed object is the round trip from j to i and back:

```latex
\kappa_j = dW_j \circ \frac{\partial F_j}{\partial s_i} \circ \frac{\partial F_i}{\partial s_j}
```

It asks whether i's reaction to a shift in j feeds back to raise or lower j's welfare. It is linear, so it has no overall sign: reverse the shift and the answer reverses. Valence has to be asked along a named direction, such as j's distress.

**A structural candidate for valence. Status: open; proposed, untested.** Question 4 asks whether valence can be defined without assuming the answer. One candidate uses only quantities already in the formula. Let E be how well i's influence on j works, and P\_ji be j's accuracy about i:

```latex
\text{manipulation:} \quad \frac{\partial E_{ij}}{\partial P_{ji}} < 0
```

Influence that weakens as its target sees it more clearly is manipulation. Honest persuasion and help work as well or better when seen. This closes the manipulator gap without a theory of j's good, and it fits the note's finding that the missing term was honesty. It is close to Kant's publicity test and to accounts of manipulation as hidden influence, both cited from memory.

It does not cover open coercion, which is fully visible. That still needs alignment with j's own aims. So valence does not sink structural ethics, but it does not come free: one part can be structural, and one part needs j's own preferences.

**Break test, later on 16 November.** The transparency test fails in both directions, so it is a heuristic and not a definition. It gives false alarms: a surprise party and a bluff in a game both players chose weaken when seen, yet neither is manipulation, because the person has agreed to not being shown. It also misses cases: a slot machine or an endless feed keeps working on someone who understands it. A repaired form: influence is suspect when it depends on concealment the person has not agreed to, or when it keeps working against what they decide once they see it clearly.

The valence test in the table above can carry this. Add a vignette variable for whether the influence would survive the target seeing it. Prediction: ratings of manipulation track that variable. Retired if they do not.

**E1 cannot be run as designed. Status: the objection derived; the replacement test open.** If C is known only up to order, as the units problem says, a logarithm turns the product into a sum. "The product fits better than the sum" then has no meaning. The part of multiplication that survives any rescaling is annihilation: a zero in either factor makes the other irrelevant.

The cheapest test is one survey. Build a 3 × 3 grid of vignettes: perception at none, partial or accurate, crossed with responsiveness at none, some or high. Prediction: with perception at none, ratings do not rise with responsiveness, and likewise with the roles swapped. Retired if the zero row rises as steeply as the others.

### R6. A symmetry for each person

*Added later on 16 November 2026, after R1 to R5.* The failure condition was fixed before the work: retired if no action with this symmetry can include a consideration-like coupling, or if the conserved quantity has no ethical reading. It survives, with the limits listed at the end of R7. **Status: the mathematics derived and simulated; the ethical reading suggestive.**

R2 showed that a symmetry mixing persons is the wrong one. R4 found a different continuous symmetry already in the framework: each person's state can be re-measured independently. In logarithmic coordinates, x\_i = ln s\_i, re-measuring a person is a shift of x\_i.

A coupling that depends on x\_i − x\_j alone cannot respect independent shifts. It can if the relationship carries a variable of its own, θ\_ij, a conversion rate between the two persons' units, which shifts with them:

```latex
x_i \to x_i + a_i, \qquad \theta_{ij} \to \theta_{ij} + a_i - a_j
```

The smallest action with this symmetry is:

```latex
L = \sum_i \tfrac12 m_i \dot x_i^2 + \sum_{i<j} \tfrac12 \mu_{ij} \dot\theta_{ij}^2 - \sum_{i<j} V_{ij}(x_i - x_j - \theta_{ij}) - \sum_{\text{loops}} W(\theta_{ij} + \theta_{jk} + \theta_{ki})
```

Responsiveness is not zero here: the force on i depends on j's state through V. The loop term W depends on the same loop sums as the cycle quantity in R4. Noether's first theorem then gives one conserved quantity for each person, not one shared total:

```latex
Q_i = p_i + \sum_j \pi_{ij}, \qquad \frac{dQ_i}{dt} = 0 \ \text{ for every } i
```

Here p\_i is the momentum of i's own state, and π\_ij is the momentum of the relationship, counted positive for i and negative for j.

The reading: p\_i is what i holds, and it is not conserved, because interaction moves it between persons. π\_ij is the relationship's record of what has moved: a claim of i on j and an equal duty of j to i. Q\_i is holdings plus net claims, which is what is due to that person. An interaction that respects the symmetry can move holdings, but it creates a matching claim, so no one's due changes.

| Symmetry of the action | What is conserved | Reading |
| --- | --- | --- |
| One shared re-measuring: couplings depend on x\_i − x\_j | Only the total of the p\_i | A transferable total, which is status (R2) |
| Independent re-measuring, fixed once | Q\_i for each person | Each person's due, untouched by any symmetric interaction |
| Independent re-measuring at every moment | Nothing new: Q\_i = 0 holds as a constraint | Noether's second theorem, an identity |

The symmetry can be broken in two ways. A term that compares two persons directly, ε·U(x\_i − x\_j), bypasses the relationship's record. Then each person's due changes at a computed rate, and what one loses another gains:

```latex
\frac{dQ_i}{dt} = -\varepsilon \sum_j U'(x_i - x_j)
```

An external yardstick applied to one person, U(x\_i), changes that person's Q and no one else's.

All of this was derived symbolically for three agents with arbitrary unequal potentials, then simulated: 4 agents, 6 relationships, 4 loops, unequal masses, nonlinear potentials, 200 time units.

| Run | Result |
| --- | --- |
| Symmetry intact | Each Q\_i constant to 2 × 10⁻¹⁴, while each p\_i varies by 3.8 to 5.5 |
| Direct comparison term, ε = 0.2 | Each Q\_i varies by 5.4 to 7.7 and matches the formula to 3 × 10⁻¹⁴; the total stays constant |
| No relationship variables | Each p\_i varies by 4.9 to 8.2; only the total is constant |
| Yardstick on one agent | That agent's Q varies by 1.06; the other three stay constant to 2 × 10⁻¹⁴ |

**Break test, later on 16 November.** The conserved quantity is dynamically inert. Two runs were started with identical relational variables and different Q for every person, differing by about 4 to 7. Their relational trajectories agreed to 3 × 10⁻⁷ over 60 time units. Q constrains nothing about how relationships evolve. It changes, and matters, only when the symmetry is broken. It is closer to a label each person carries than to a force.

### R7. The boundary of Noether, computed

The cycle quantity of R4 marks where the protected per-person quantities of R6 stop, and what is lost there is the shared account, not the private one. **Status: derived for the model class named below; simulated; corrected once.**

**Correction.** The first version of this section, written an hour earlier, said that per-person conserved quantities exist only when A is zero around every loop. A self-audit found that false. That version tested only quantities whose ledger weights were shared by both ends of a relationship. The earlier claim is withdrawn, and the result below replaces it.

Make the coupling non-reciprocal: the relationship acts on i with strength a\_ij and on j with strength a\_ji. The cycle quantity of R4, computed from responsiveness around a triangle, becomes:

```latex
A = \ln \frac{a_{ij}\, a_{jk}\, a_{ki}}{a_{ji}\, a_{kj}\, a_{ik}}
```

Masses and the current state cancel out of it.

**Result.** Take models with one coupling function per relationship, one-component states and no loop term. Then:

1. Each person keeps a conserved quantity in their own books, whatever A is. It is the first formula below.
2. The books of two persons agree, one's claim equal to the other's duty, only in units w\_i with w\_i·a\_ij = w\_j·a\_ji. One set of units reconciles every relationship exactly when A = 0 around every loop.
3. Three things exist together, and only when A = 0 around every loop: reconciled books, a conserved shared total of holdings, and an action of the R6 form.
4. When A is not zero around a loop, reconcile along the rest of the loop. The shared total then changes at the rate in the second formula, where the last factor is the flow on the relationship that closes the loop.

```latex
q_i = p_i + \sum_j a_{ij}\, \pi_{ij}, \qquad \frac{dq_i}{dt} = 0
```

```latex
\frac{d}{dt} \sum_i w_i\, p_i = \left(e^{A} - 1\right) \kappa\, V'(u)
```

That amount is not transferred to anyone. It is created or destroyed, as in an arbitrage cycle of exchange rates. Where the mismatch is placed around the loop is a convention. The coefficient e^A − 1 is not: no re-measuring changes it.

Proof of points 2 and 3: the shared total changes at a rate that sums (w\_j·a\_ji − w\_i·a\_ij)·V′ over relationships. The V′ terms are independent, so every coefficient must vanish. Such weights exist exactly when the products around each loop agree in both directions. Multiplying person i's equation by w\_i then gives the equations of an R6 action.

The action is what protects the per-person quantity. Without one, the quantities in point 1 are bookkeeping, and fragile: adding a loop term W to a non-reciprocal triangle makes them drift. Under the R6 action they survive the same loop term.

| Model | A | Each person's own quantity | Shared total |
| --- | --- | --- | --- |
| Triangle, reciprocal | 0 | Constant to 10⁻¹⁴ | Constant to 10⁻¹⁴ |
| Triangle, asymmetric in every pair, consistent around the loop | 0 | Constant to 3 × 10⁻¹⁴ | Constant to 10⁻¹⁴ |
| Triangle, non-reciprocal around the loop | 1.136 | Constant to 10⁻¹⁴ | None exists. The reconciled total varies by 9.08 and matches the formula to 3 × 10⁻¹⁴ |
| The same triangle with a loop term W | 1.136 | Drifts by up to 0.3 | None exists |
| R6 action with a loop term W | 0 | Constant to 10⁻¹⁴ | Constant to 10⁻¹⁴ |
| 6 agents, 6 relationships, consistent around loops | 0 | Constant to 2 × 10⁻¹⁴ | Constant to 2 × 10⁻¹⁴ |
| 6 agents, 6 relationships, generic couplings | not zero | Constant to 10⁻¹⁴ | None exists |

This is the boundary. Inside it, where A = 0 around every loop, there is an action, Noether applies, each person's due is protected, and all accounts reconcile into one conserved total. Outside it, each person's own account can still balance, but accounts cannot be reconciled with one another and no shared total is conserved. The gap has a computed coefficient that can be moved around the loop but not removed.

In ethical terms, and only as a suggestion: non-reciprocity around a loop does not destroy anyone's own measure of what they are due. It destroys the possibility of a common measure.

The movable but irremovable gap is a feature shared with the chiral anomaly, where non-conservation can be shifted between currents but not eliminated. Two differences remain. A is a property of the particular system, not a universal constant, and it is not an integer.

The score from R4, updated:

| Required | Now | Met |
| --- | --- | --- |
| A coefficient fixed by the theory, not chosen | e^A − 1, fixed by the loop quantity and immune to re-measuring, inside one model class | Partly |
| A topological invariant | The cycle count, with A around each cycle | Yes |
| A rate an observation could contradict | The rate above is computed but has met no data | Not yet |

A testable form: in an exchange network where transfers can be measured, loops with A not zero should show no conserved common total, with net creation or loss at a rate proportional to e^A − 1. This form is an accounting identity and cannot be tested by data; see R8 for the test that replaced it.

**Break test, later on 16 November: several components.** For states with two components the result survives in a stronger form, and the single number A does not. A shared total exists exactly when the matrix carried around each loop returns to the identity. A triangle built so that its scalar loop quantity is zero while its loop matrix is a rotation has no shared total. So for states with several components, A = 0 is necessary but not sufficient, and the full loop matrix is the quantity to compute. A loop term W leaves the shared-total result unchanged.

**Limits of R6 and R7.**

- The action was built to have the symmetry. Reading Q as a person's due is interpretation.
- Any pairwise model conserves holdings plus transfers if a history ledger is added by hand. The symmetry adds two things: the ledger is a state of the relationship that acts back on the dynamics, and the conserved quantity survives loop terms, which bookkeeping conservation does not (R7).
- Q is not dignity, and R2 stands. One combined reading: the discrete exchange symmetry is what makes persons equal, and the per-person continuous symmetry is what makes each person's due inalienable. That is suggestive only.
- The structure is the standard one of gauge theory on a graph, where each site has its own conserved charge. This is cited from memory.
- The result in R7 is proven only for the model class stated.

### R8. First data test, AT-DT-001

The loop quantity A is a stable, measurable property of real loops, and the one prediction tied to its ethical reading was not supported. **Status: tested once; two predictions met, one missed, one not supported.**

Four predictions were sealed before the data was opened (sha256 beginning 7e053543, sealed 17 November 2026 at 02:21 UTC) and tested on 332,334 emails among 986 people at one institution ([SNAP, email-Eu-core-temporal](https://snap.stanford.edu/data/email-Eu-core-temporal.html)).

| Test | Sealed prediction | Result | Verdict |
| --- | --- | --- | --- |
| Is A stable across the two halves of the period? | Correlation at least 0.20 | 0.39, interval 0.27 to 0.50, over 974 loops | Met |
| Is asymmetry more rank-like than chance? | Loop share below a shuffled null | 0.55 against 0.78 | Met |
| How much reproducible asymmetry is loop-type? | At least 30% | 27% | Missed, narrowly |
| Do non-reciprocal loops lose activity faster? | Negative, interval excluding zero | −0.003, interval −0.12 to +0.13, over 1,234 loops | Not supported |

The testable form stated at the end of R7 turned out to be an accounting identity, so it was replaced by these four before sealing. The sealed numbers were the reviewer's guesses: the framework fixes none of them. Email volume is also a weak stand-in for consideration. Full results and limits are in the white paper, *Symmetry and Consideration: where the concept stands* (a private white paper; its results are summarised here).

**Break test on R8.** The stability result survived. A simulated world with rank and no loop asymmetry, at the same message volumes, returns 0.008 with a standard deviation of 0.033, against the observed 0.39. The most the test can return on this data is about 0.50. Count thresholds of 3, 5 and 10 give 0.39, 0.41 and 0.38.

### R9. Second data test, AT-DT-002

The claim that mutual regard is limited by its weaker direction received no support. **Status: tested once; retirement condition met on this data.**

This test used reply behaviour, which is closer to responsiveness than message volume is. For 1,105 pairs in the same email record, responsiveness of i to j was the share of j's emails that i answered within 48 hours during the first third of the period. The outcome was the change in the pair's email volume from the second third to the last. Predictions were sealed first (sha256 beginning b0dd9054, sealed 17 November 2026 at 02:29 UTC).

| Sealed prediction | Result | Verdict |
| --- | --- | --- |
| A. The weaker direction predicts persistence better than the stronger | Difference −0.04, interval −0.11 to +0.03 | Not supported |
| B. The weaker direction predicts persistence with the stronger held fixed | −0.06, interval −0.14 to +0.02 | Not supported |
| C. The stronger direction adds nothing with the weaker held fixed | +0.02, interval −0.05 to +0.09 | Holds, but only because nothing predicted anything |

The sealed retirement condition was that A and B both fail, and they did. An exploratory check afterwards, dropping one control, did not rescue the claim: the association was slightly negative, −0.13.

Across both data tests, the two predictions about measurement were met. The three predictions that would have tied the concept to something that matters were not supported. Email is a weak stand-in for consideration, so this is absence of support, not disproof.

**How strong are the two null results?** An exploratory check of reliability, made after the results were seen: the size of A in one third of the period correlates 0.26 with its size in the next, and the weaker-direction reply share correlates 0.46. A true link of 0.30 would then have appeared as about −0.15 in the dissolution test, at the edge of its interval, and as about +0.20 in the reply test, far outside its interval. The dissolution result therefore excludes only strong links. The reply result excludes moderate ones as well.

**What an outside reader should check first.**

- [ ] The two proofs in R3
- [ ] The identity for dH/dt in R1, against any growth-theory text
- [ ] Whether R2's reading of Kant survives a moral philosopher
- [ ] Kolmogorov's criterion in R4, and the two citations from memory in R5

* [ ] The conservation law in R6 and the proof in R7, and whether the lattice gauge and inverse-problem attributions are right
* [ ] Whether "a person's due" is a fair reading of Q, or only double-entry bookkeeping

## Sources and the record

**Physics and social choice.** Pages opened or searched for this draft are linked. The others are standard references, cited from memory, which the reviewer should check.

- E. Noether, "Invariante Variationsprobleme", 1918. Standard reference.
- S. Adler, 1969; J. Bell and R. Jackiw, 1969: the axial anomaly. Standard references.
- [I. Larin et al., "Precision measurement of the neutral pion lifetime", Science, 2020](https://fisherp.mit.edu/wp-content/uploads/2020/05/506.full_.pdf): the predicted width of 7.750 ± 0.016 eV and the 1.5% measurement.
- K. May, Econometrica 20 (1952) 680–684; restated in [Horan, Osborne and Sanver, 2019](https://economics.utoronto.ca/osborne/research/HoranOsborneSanverPositiveResponsiveness.pdf).
- J. Harsanyi, 1955; the weighted-sum form and Sen's objection as discussed in [d'Aspremont and Mongin, "A Welfarist Version of Harsanyi's Aggregation Theorem"](https://www.di.ens.fr/~aspremon/Claude/PDFs/dAsp08.pdf).
- J. Nash, "The Bargaining Problem", 1950; K. Arrow, *Social Choice and Individual Values*, 1951. Standard references.

**Added in review.** Pages opened by the reviewer on 16 November 2026. Kant's *Groundwork*, Kolmogorov's criterion, Kant's publicity test and the hidden-influence account of manipulation are cited from memory and need checking.

- [R. Sato and R. Ramachandran, "Conservation Laws in Continuous and Discrete Models", in *Symmetry and Economic Invariance*, 2014](https://ideas.repec.org/h/spr/advchp/978-4-431-54430-2_9.html): Ramsey 1928 as the root of economic conservation laws; Samuelson 1970 as the first explicit statement.
- [F. Fujiwara, F. Mimura and T. Nôno, "Conservation Laws and Optimal Paths in External Two Sector Growth Model", 2001](https://rd.springer.com/chapter/10.1007/978-1-4615-1677-4_12): Sato 1981 as the first application of Noether's theorem to optimal growth.
- [N. Sakamoto, "Equity Principles and Interpersonal Comparison of Well-being", RCNE Discussion Paper No. 7, 2020](https://www.ier.hit-u.ac.jp/rcne/Japanese/2020dp07.pdf): which welfare rule follows from which comparability assumption.
- [X. Jiang, L.-H. Lim, Y. Yao and Y. Ye, "Statistical ranking and combinatorial Hodge theory", 2011](https://arxiv.org/abs/0811.1067): the split of pairwise data into a global ranking and cyclic parts.
- [Wikipedia, "Condorcet paradox"](https://en.wikipedia.org/wiki/Condorcet_paradox): the 8.77% figure and the 189-election database.

**The record.** These are conversations private to Colin. A reader sees only what is quoted here.

- *Strengthening ethics and safety in AT systems* (a private conversation), March to August 2026: the physics of ethics, the proposed mapping, the Ethical Noether Theorem, Vela's boundary idea.
- *Greeting* (a private conversation), March 2026: perception or retrieval.
- *Affinity Time project history* (a private conversation), June 2026: the chiral anomaly load test.
- *Consideration Formula and structural ethics analysis* (a private conversation), August 2026: the technical report and its four problems.
- *AffinityTime consideration formula operationalization* (a private conversation), August 2026: hash-sealed predictions and AT-PE-001.
