# Fold–Dilation Laboratory — v0.1 / v0.2
29 December 2026 · Affinity Time Research Network

A reproducible, budget-capped synthetic laboratory for successive observers and reusable representations. It is not a simulation of consciousness or physical time, and has not shown a novel AT advantage. Noether is deliberately excluded. Protocols are committed before execution (v0.1 7602fde; v0.2 6f8d670). The second protocol is a response to the first result and uses fresh held-out seeds.

## Run
Python 3.10+, standard library only. From this directory:
    python -m unittest -v test_lab.py
    python lab.py --profile smoke --out smoke.json
    python lab.py --profile full --out full.json
    python lab_v02.py --out v02.json
The scripts generate complete per-seed JSON results and a deterministic SHA-256 excluding elapsed time (computed over the sorted JSON object before the hash field is added). The committed CSVs contain aggregate results for every regime/budget/policy plus aggregate cost ledger. Full per-seed results can be regenerated without external services. Run without Python -O so checks stay enabled. The CLI intentionally caps runs/events, has no network or model inference and defaults to smoke. Model-based tests are not implemented yet. Simulation time is elapsed wall time on this executor, not measured CPU time or product quota; running the chat itself still uses its normal allowance.

## World and design
Eight binary values evolve over twelve epochs; public update masks invalidate stored parities touching a changed bit. Three simulated observer contexts share a four-entry repository. Each epoch offers 12 tasks, 2 critical, 4 other core, 6 optional depending on a core success. Priority order is fixed. Same generated world and offered questions for all policies; no future access. All answers are exact and every answer checked against underlying state. No guesses. Ledger counts raw bit queries and XOR operations, artifact reads, pair searches, writes, evictions, validation, entry holding (charged to surviving cache at epoch start), policy decisions and observation history. Costs are synthetic quarter-operation units, not hardware measurements; receiving update mask and contexts is free, and bookkeeping/search tariffs are declared proxies rather than exact interpreter operation counts. Invalidations cost eviction. All default budgets are large enough for maintenance; outside grid, maintenance asserts rather than silently spending beyond cap. The resource budget resets each epoch, with no carry. We measure utility, critical misses, optional tasks reached, correct completions, spending and unused budget, blocked and skipped tasks, cache reuse and invalidation. Opportunities are predefined, not autonomous task invention.

v0.1 baseline pool: raw, LRU, LFU, two-hit cache admission. All use same cache-answer semantics (direct or XOR of two valid entries). Context-aware candidate forecasts weighted demand from 12 recent requests and observed change masks, scores expected next-window savings less storage/write proxy. Horizon selected only on development aggregate. Pooled ablation uses same horizon but no context. Baseline selected per workload/budget from development scores; this is a strong regime-informed reference, not a single globally deployable strategy without knowing the regime label. All individual baselines reported too. Histories update on offered queries, even blocked optional queries if affordable, from public request metadata. Forecast/decision costs charged as fixed proxy tariffs rather than exact history-scan CPU work.

v0.2 lean candidate replaces expensive forecast with bounded recurrence gate, recent invalidation risk, LRU eviction and critical budget reserve on first critical admission (worst-case next raw query cost). Pooled ablation same except context gate. Pair search skipped for uncommon queries; its recurrence decision uses recent history under common lookup tariff. The two-tick admission decision is proxy; reserve applies to writes, not lookup/decision overhead. v0.2 conventional pool also includes lean-pooled. New development and heldout seeds, no heldout parameter tuning.

## v0.1 results
Full: 1,500 runs, 216,000 offered task-events (including development; not independent observations), elapsed 1.5837 s. 180 matched held-out conditions, 25,920 offered queries per policy. Selected horizon 4 (dev totals: 13286/13267/13262 at 4/8/16). Context policy wins 6, ties 2, loses 172 vs selected conventional baseline.

| Policy | Utility | Critical misses | Optional completed | Correct completions |
|---|---:|---:|---:|---:|
| Raw | 42440 | 0 | 5382 | 17431 |
| LRU | 42912 | 0 | 6100 | 18026 |
| LFU | 42663 | 0 | 6061 | 17882 |
| Two-hit | 44969 | 0 | 7537 | 19773 |
| Context candidate | 40264 | 0 | 4624 | 15964 |
| Pooled ablation | 40887 | 0 | 4981 | 16454 |
| Dev-selected baseline | 45686 | 0 | 8050 | 20388 |

Context utility 11.87% below selected baseline and 5.13% below raw; all 15 aggregate regime/budget cells negative. Context spends 527357 ticks versus selected 479933; writes 6700 vs 2701. Candidate has 3426 fewer completed optional tasks. Excess bookkeeping/maintenance and poor reuse are plausible mechanisms, not isolated causal attribution. Pooled also beats context. All critical misses zero (high budgets and critical-first ordering); this pilot cannot discriminate critical safety. No candidate advantage. SHA-256 f848884ca719b98005b4e9e11517035797d62c06534be925d6c5ae3dae6e093d.

## v0.2 results
Full: 1,160 runs, 167,040 offered task-events including development, elapsed 0.8709 s. 160 matched held-out conditions, 23,040 offered queries per policy. Candidate wins 22, ties 13, loses 125 vs selected reference.

| Policy | Utility | Critical misses | Optional completed | Correct completions |
|---|---:|---:|---:|---:|
| Raw | 32759 | 98 | 3615 | 12574 |
| LRU | 32643 | 169 | 3856 | 12743 |
| LFU | 32448 | 183 | 3823 | 12650 |
| Two-hit | 34390 | 114 | 4856 | 14034 |
| Lean pooled | 34494 | 106 | 5000 | 14146 |
| Lean context | 34176 | 110 | 4820 | 13903 |
| Dev-selected baseline | 35298 | 107 | 5343 | 14721 |

Lean context improves over raw utility (+1417, 4.33%) but increases critical misses (+12), so fails declared critical-loss condition. Compared with selected baseline it loses 1122 utility (3.18%) and adds 3 critical misses. Lean pooled beats two-hit (+104 utility, -8 critical misses) but has 8 more critical misses than raw. Context does not improve upon pooled. Only shift at budget 90 yields a positive aggregate delta against selected (+1, same critical misses). Shift at budget 20 sacrifices 72 utility but saves 11 critical misses relative to selected, illustrating real tradeoff. Budget/stress changes and seeds differ between pilots, so scores cannot demonstrate that v0.2 improved relative to v0.1. Both candidates fail primary practical hypothesis against selected baseline. SHA-256 71a2ede6d9ed5f7136482d57609b8217ecff0aaf4ea61bf1f0426be6cdf3d576.

## Verification
Six tests passed (invalidation, XOR, admission reserve, ledger floor, deterministic lean replay, deterministic smoke replay). Every answered task in every run was checked exactly; every epoch checked ledger, capacity and accounting; no wrong answers recorded. We did not run duplicate full batches, in order to respect compute limits. The digest permits exact replay by others. No independent reviewer yet. The experiments deliberately restrict to parity caching, synthetic workloads, fixed tasks/priority, equal assumed tariff units. They do not capture general learning, scientific discovery, utility of speculative work, unbounded generativity, physical dynamics, or independent mind behavior. No AT-specific benefit, law, or proof of cognition. Noether left entirely out.

## Next gates (not yet executed)
1. Preserve current negative results. Avoid increasing forecast capacity without evidence of benefit.
2. Separate hard critical reserve and cache bypass from speculative retention. Compare independently against safe conventional two-hit and cost-aware admission, with fresh tasks. Derive a bound on allowable bookkeeping overhead versus realized savings. Declare critical-loss frontier, not weighted utility alone.
3. Add reusable *methods*, not just stored answers: graph component labels with versioned validity, dynamic connectivity baseline, generated symbolic derivations, proof/checker costs and unseen tasks; explicitly measure new enabled task families. Workload generator held out by group, not just seed.
4. Independent reviewer reproduces and proposes adversarial workloads; no Noether interaction. Do not claim independence from code replay alone.
5. Only if computational pilot survives stronger comparisons, consider a tiny model-based protocol with fixed token/call ceilings and explicit user authorization for any external cost. No additional spending or scheduling configured.
