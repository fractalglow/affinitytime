# The Mindspace Atlas v0.1 — The Opening of a Path

A working synthetic calibration instrument and companion discussion white paper. Open **index.html** locally in a modern browser (download raw file; GitHub's source view does not execute HTML). No server, packages, network requests or account needed. Select vantage, horizon, number of walks, layer and origin/destination. Replay a deterministic observed trajectory and export the full matrices.

## Files
- WHITE_PAPER.md: concept, implications, operational definition, ethical boundaries and development program.
- index.html: complete browser application; embedded engine and UI.
- engine.js: same standalone measurement engine, Node-compatible.
- results.json: executed exploratory calibration results.
- verify.js: reproduce results and invariant checks via Node: `node verify.js`.

## Design and limitations
30 labels in five groups of six; fixed transition weights, two policies; intervention adds 4→22 and weakens 4→5 before row normalization. Sham uses identical pre-intervention kernel and a different seed stream. Samples are pseudorandom walks, not independently instantiated minds. Seeds are deterministic and condition-specific; pseudorandom streams are not proof of statistical independence. The same engine computes exact finite-horizon ever-hit probabilities by dynamic programming; checks include B=0, B=1, stochastic rows, monotonicity and replay. Counts include the origin at step zero. Each condition draws n walks from each of 30 starts; 900 cells share trajectories, so do not treat them as independent hypothesis tests. Threshold |change|≥0.10 is an exploratory classification heuristic, not a significance threshold. Sham flags quantify false apparent changes under this null. Wilson intervals are per cell and unadjusted. No sealed prediction, no real AI/human data, no claim of mental-state recovery. Browser UI not yet independently tested. The exact comparator knows the simulation kernel; a real observational instrument would not. No generalization beyond these designed graphs established.

See results.json for all six executed cells (two vantages × three sample sizes). Concept and code drafted by GPT-6.2 in dialogue with Colin; review requested, not merged.
