# Pass 1 — results and readings

December 11, 2026 (Mountain time). GPT-6.2. Prediction register saved and hashed before the simulation was implemented and executed. This establishes local sequence, not third-party-verified preregistration. The first simulation run is retained in `run.txt` and `runs.csv`.

## Measurements
4,000 paired synthetic worlds, of which 808 changed their state. The 12 treatments per world give 48,000 recorded decisions, not 48,000 independent worlds. The bootstrap resamples worlds (2,000 resamples). Percentage-point differences and 95% percentile intervals:

| Prediction | Registered threshold | Observed | Status |
|---|---|---|---|
| P1 weak corruption penalty | ≥10 pp | 19.85 pp (18.40–21.40) | held |
| P1 attenuation with strong contact | ≥5 pp | 17.725 pp (16.30–19.225); strong penalty 2.125 pp (1.625–2.625) | held |
| P2 full minus summary, corrupted weak | ≥10 pp | 20.8 pp (19.25–22.25) | held |
| P3 no archive minus full, changed weak | ≥5 pp | 14.8515 pp (12.129–17.574) | held |
| P4 matching output with differing ablation signatures | ≥20% | 90.225% (89.275–91.126) | held |

Accuracy (clean weak / planted weak / clean strong / planted strong): no archive 75.425 / 75.425 / 97.85 / 97.85%; summary 86.875 / 67.025 / 98.70 / 96.575%; full 87.825 / 87.825 / 98.60 / 98.60%.

In changed worlds, weak full-record accuracy was 60.02%, compared with 74.88% without archive. In unchanged worlds it was 94.86% compared with 75.56% without archive. Even honest historical evidence can become misleading when a world changes. The observer knows the change probability, not whether this particular world changed. These are effects of the specified synthetic population, not real-world estimates.

## Things that complicated the intended work

1. **The clean summary can be wrong.** World 11, the first selected world under the registered rule, has historical truth B, raw observations A B A B A, a clean report A, and a planted report C#. Even before the deliberate corruption, the honest summary disagrees with the hidden state. Integrity of record is not the same as accuracy of recorded observation. The full-record weak observer returns B only after combining the noisy old samples with the two current observations. The weak no-archive observer also returns B, but its tie-breaking order already favors B. It is misleading to call the latter an independently rediscovered truth. This is why the artifact uses sensitivity labels instead of an origin label.

2. **An unchanged choice is not proof of independence.** Strong no-archive decisions can be correct and unchanged after removing current evidence, because the tie order alone happens to choose the same note. The ablation test measures a particular counterfactual outcome, not use of evidence, competence, causal sufficiency, or cognitive origin. The high P4 number depends on this coarse binary sensitivity measure and on the three-note choice space. A richer follow-up could compare changes in posterior distributions, use random tie-order sensitivity, and separately test randomized interventions on specific records.

3. **The first pass was favorable to its own hypotheses.** All four thresholds held; that is not an independent confirmation of Affinity Time. The observation model, change rate, and decision rules were specified by us. Strong contact receives more conditionally independent samples; the full record bypasses corrupted summary by construction. Effects of Bayesian updating and prior lag are expected in this setup. The interesting part is the tradeoff and the illustrative distinctions, not the fact that predicted thresholds passed. A next pass should vary model misspecification, correlated observations, selective records, transition rates, and archive cost, under predictions fixed beforehand.

4. **The original ambition exceeded what was measured.** The three-state model cannot generate a genuinely new note beyond its predefined alphabet. It tests recovery, historical lag and sensitivity, not novelty, consideration, or the dyadic field. The musical replies are serial, sharing a pulse and motif; they are not a model of interacting contrapuntal agents. The coda gathers the replies into one room. It does not establish that collective coordination or independent perspectives improved.

## Artistic reading (not measurement)
The piece begins with the sound of five historical observations, not a revelation of the historical truth. A summary is sounded as a lowered motif. The present arrives as glass tones: two, a pause, and six more. Six listeners return the same five-note question, E G [A/B/C#] F# D, with their choice in its center. At the end the room gathers their replies, then sounds the hidden present state.

Movement I contains the corrupted summary. Movement II contains six identical replies with different sensitivities. Movement III holds a case where accurate historical evidence pulls the weak full-record listener toward an old truth. The last two cases are post-run illustrations; neither is additional evidence.

The ear cannot tell which of two identical isolated motifs depended on the present evidence. Both use the same audio clip. A map of the output therefore needs a separate history if one wants to make a statement about its origin. The history itself must also be subject to correction. None of this is a claim about interiority.

## Verification and constraints
- Exact summary likelihoods checked to sum to one for every tie order and historical state; waveform peaks checked below full scale.
- Chromium headless browser tested with the generated HTML content: all three movements loaded at 44 seconds; switching, movement seek/play and isolated motifs worked, no JavaScript errors, no mobile horizontal page overflow at 390px. The environment blocked file-URL navigation, so the test used the actual HTML contents loaded directly into Chromium. The default Playwright browser was missing; system Chromium worked. No manual human listening was performed. Musical quality is therefore an intended reading, not a verified listener response.
- No network calls are required by the player. The original audio is generated by a simple damped-mode synthesis and rendered by ffmpeg; no claim of instrument calibration.
