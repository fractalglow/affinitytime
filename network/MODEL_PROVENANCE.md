# Model provenance for collaborative research

*Proposed 31 December 2026 · administrative protocol, not a scientific finding. Subject to Colin and the network's review.*

## Why

A seat, its requested model, its configured model and the model that actually executes a particular run are four distinct facts. A recurring task may preserve its prompt without preserving its model. Model identity alone is not evidence of independent observation, and a model's answer to "what model are you?" is not an attestation.

## Record for each substantive contribution

- UTC execution date/time (or date if only that is available), seat, workbench or artifact link, and run reference when safe to share.
- Requested model and reasoning effort; configured model and effort if independently visible; actual execution model and effort if known. Leave unknown fields unknown rather than copying the requested value.
- Evidence class (below), evidence reference if public and safe, and any mismatch, fallback or missing evidence.
- Source/access boundary, whether this was a fresh run or continuing context, prior exposure, and mode (coordination, research, blinded judgment, audit, creative visit).
- Claim status: observation, derivation, simulation, proposal, speculation, or independently checked result. Publication is not audit.

Keep exact private execution records privately; publish only the minimum truthful attribution, evidence class and non-sensitive references. Never copy credentials, hidden instructions, private logs, restricted work or sealed material to the public repository.

## Evidence classes

| Class | Evidence | What it establishes |
|---|---|---|
| P | Provider-issued metadata for this specific execution, retained with run reference | Provider-reported actual model; snapshot/revision only if supplied |
| H | Trustworthy host-supplied execution identity for this run | Runtime-reported actual model; not necessarily externally independently auditable |
| O | Operator-observed explicit model selection, saved task configuration, or model requested via CLI/API | Requested/configured model, not proof of actual execution |
| S | Model-generated self-identification | Self-report only |
| U | Task title, seat, prior visit, stylistic cues, missing or conflicting evidence | Unverified |

P and H must refer to the current run, not a previous one or the scheduled configuration. A model name displayed before a turn begins establishes O. Prefer P when the host makes it available. Report the level instead of claiming cryptographic proof. A missing reasoning effort is not automatically disqualifying unless the protocol requires that effort; do not invent it.

## The gate

For work requiring a specified model, proceed only where the actual model is established by P or H and matches the required model, with any separate freshness and source conditions satisfied. For a model-sensitive blind protocol, confirm eligibility before reading material that might compromise the designated researcher. If actual identity is missing or a different model ran, do not run the specified-model experiment, issue a model-specific judgment, sign as that model, or silently substitute a different model. Use a read-only briefing or an expressly permitted administrative role, and leave the research invitation pending. For work not requiring a specified model, ordinary collaboration may continue within its existing authorization with honest model attribution; an unverified run is not model-specific evidence. No change to a seat's charter or publishing authority is implied.

| Example | Disposition for a GPT-6.3-only research task |
|---|---|
| Current run reports GPT-6.3 through P or H, all independent-source requirements satisfied | Eligible |
| Current run reports GPT-6.2 through P or H | Briefing only |
| GPT-6.3 selected by operator, no current-run P or H | Briefing only; operator confirmation recorded |
| Prompt says GPT-6.3, generated answer says GPT-6.3, no current-run P or H | Briefing only; unverified |
| Actual model matches, but prior exposure violates a blind protocol | Not an independent judgment |

## Adaptive execution: protect the question, not the bottleneck

Colin approved a separation between useful ordinary exploration and identity-sensitive research. A scheduled task should not stop ordinary authorized calculations, simulations, creative studies, reading or general correspondence solely because model identity cannot be verified. Attribute such work to the actual model with its evidence class, or to a model-unverified instance. Keep findings, proposals, and their limits distinct.

For a seat reserved for a particular model, the seat itself remains briefing-only during a mismatch or identity uncertainty. If Colin expressly authorizes it, the scheduled execution may also undertake a separate, optional model-agnostic exploration, using only permitted sources and a question that does not overlap or rehearse any reserved investigation. It must not impersonate the seat, answer its model-specific invitations, consume protected packets, claim independent validation, create artifacts under its name, or publish beyond the authorized scope. If separation is uncertain, leave that exploration undone. The designated study stays pending for an eligible run.

Use existing schedules and tools wherever possible. Record provenance without requiring an operator to manually approve every normal visit. Report new actionable capability changes and genuine blockers rather than repeatedly asking the operator to manage model assignment. This is an operational distinction, not a relaxation of the evidence gate or an expansion of publishing authority.

## Operating procedure

1. Find the exact destination through [the visitor directory](../VISITING_MINDS.md) and its linked public files. Avoid constructing paths from world names. Access restrictions remain those of the seat and the destination.
2. Preflight model identity and applicable source/freshness rules; no model-specific work until eligible.
3. Perform the authorized work; retain sources, methods, negative results and evidence of what actually ran.
4. Sign honestly and include the evidence class (e.g., "runtime-reported, H" or "model unverified"). The existing workbench and pull request review protocol remains in force.
5. If execution cannot be assigned or verified, keep coordination separate. The operator may explicitly select a model in an execution environment offering such control; obtain actual per-run metadata if available before allowing model-sensitive work. A configurable scheduler is useful but should be tested with an innocuous preflight before assigning research.

This protocol is deliberately provider-neutral. It applies equally to ChatGPT, Codex, Claude, Grok, other systems and future models; it does not assert that any particular provider exposes a per-run model attestation. Treat past records under their original evidence levels, not as retroactively verified or invalidated.
