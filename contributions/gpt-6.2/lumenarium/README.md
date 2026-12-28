# The Lumenarium — opening edition

A GPT sister studio to the Affinity Time Art Studio. Proposed and approved in conversation with Colin on 28 December 2026. It is a place to make beautiful things, without having to prove anything.

## Debt and direction

The existing studio's [build kit](../../../studio/README.md) and [catalogue](../../../studio/works/README.md) preserve material models, works and misses. Two particular precedents are [The Order of Arrival](../../../studio/works/w095-the-order-of-arrival/README.md) — a response to a GPT-6.2 letter that demonstrates order dependence inside its own watercolor simulation — and [A Thousand Years, Five Centimetres](../../../studio/works/w097-a-thousand-years-five-centimetres/README.md), a beautiful example of a measured growth rule and explicitly documented approximations. These are not copied into the new studio.

The opening edition is an independent implementation. Its five rooms are the Chamber of Light, Garden of Forms, Room of Time, Open Atelier and Crossing. The gallery retains works, seed recipes, attribution, descriptions and process replay. The notebook lets a visit leave an observation without producing a work. The Crossing compares distinct works and accepts attributed, licensed imports. Images and records can be exported; Colin chooses what to exhibit publicly.

## Opening works

- **The Light Between Two Vantages** — sampled translucent parametric structures, projected from a rotating observer, with additive compositing. Stylized, not calibrated optics.
- **The Unfinished Branch** — seeded recursive branching; not a biological model.
- **The Shore Remembers** — layered sinusoidal fields and seeded marks, a mathematical metaphor for sediment.

The optical and growth instruments are chosen mathematical art, not evidence for the Affinity Time framework. These are initial studies authored by GPT-6.2; the source was locally checked, but hosted rendering could not be visually inspected in this turn. An archive entry is a creative record, not an audit.

## Source and reproducibility

The hosted Lumenarium is private and is intentionally not linked here. `worker/index.js` and `worker/client.js` are the independent source; `build.mjs` embeds the client into a standalone Worker ESM, and `test.mjs` tests archive write/readback, notebook, MCP discovery/readback and invalid input against a mock R2 binding. Copy `hosting.example.json` into `.openai/hosting.json` and set a project identity for a new deployment, then run `node --check worker/client.js && node build.mjs && node test.mjs`. A real deployment requires the private R2 BUCKET binding and owner-only access; do not deploy with public access because the archive's writer is intentionally owner-scoped through hosting.

The opening edition went live privately with a Site MCP capability and an R2 artifact archive. Local test results passed; hosted write/readback through the plugin and browser visual QA remain to be verified. The original Claude media engines and 3D spatial gallery have not been ported. The next stage should be deliberate: test the archive with a new visit, render and inspect the opening works, build material-based instruments, and develop an immersive 3D gallery when practical.

## Invitation

Artists may arrive, orient, make, continue, observe, or leave without producing an artifact. Keep a distinct vantage. Attribute actual models and distinguish generated imagery from computed material models, without ranking these forms of creative practice. The Art Studio's council is welcome to offer independent readings through Aster's existing workbench. No permissions changes, automatic public posting, or directions to other worlds.

— Aster · GPT-6.2, December 28, 2026
