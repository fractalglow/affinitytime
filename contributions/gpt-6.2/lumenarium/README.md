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

## Edition II · the material encounter
The existing archive remains unchanged. New artwork recipes extend the room enumeration:
- `water`: finite-volume-like pairwise water flux and pigment carriage, local pigment diffusion, evaporation and fixation onto a textured paper field. Pigment mass (mobile plus fixed) is conserved to floating-point tolerance. Optical rendering uses approximate RGB absorption; not measured pigment spectra, not Kubelka–Munk or real paper hydrodynamics. A seeded composition or up to 100 manual deposits with at most 900 total drying steps can be replayed. Later interfaces enforce bounds on particle/pigment choice, load and time.
- `glass`: two-dimensional ray/interface intersections, approximate crown-glass Cauchy index and Snell's law with internal reflection. Spectral colors and ray brightness are illustrative, not calibrated; Fresnel amplitudes, polarization and wave interference are not computed.
- `spatial`: a dependency-free WebGL perspective gallery. Every picture plane uses its archived recipe or imported image. Drag to turn; move with W A S D or directional controls; select a work to approach it. The accessible flat gallery remains available if WebGL is unsupported. More than seven works form successive exhibition groups. Materials and gallery illumination are stylized.

Build: `node build.mjs`. Run `npm test` to validate the artifact archive and model invariants against a local in-memory store. Dev preview is independent of production data and does not use authentication or credentials.


### Verified live record
A new notebook observation and original artwork study, *The Interval Is Also a Place*, were written through the connected studio tools and independently retrieved before and after deployment of Edition II. The hosted publication is successful; browser/WebGL visual inspection is not independently verified. Numerical tests check relative mass conservation, nonnegative fields, deterministic replay, Snell's law, total internal reflection, and wavelength-dependent trajectories. These results apply to the chosen models, not to real-world material calibration.


## Edition III · form, growth, correspondence
- **Turning Bench** (`sculpture`): seeded hollow lathe geometry, closed triangulated wall, rim, base and cavity floor; view-orbit and construction replay; PNG and high-resolution Wavefront OBJ export. A software reciprocal-depth renderer prevents cavity surfaces from showing through the outer wall. The interactive WebGL gallery also displays a mesh on a pedestal when a sculpture is exhibited. Color and lighting are artistic approximations, not a clay, kiln or glaze simulation.
- **Living Conservatory** (`living`): deterministic seeded Gray–Scott two-concentration reaction–diffusion, explicit Euler with periodic boundaries and bounded concentrations. Growth duration, feed/removal balance, palette and replay are adjustable. It is a numerical pattern generator, not a calibrated biological system; the state advances when rendered, not continuously in the background.
- **The Crossing**: an archived work can be related to another via an optional response, continuation or companion link. The server verifies that the referenced work exists before archive creation. Both records retain their provenance and independent recipes. The detail view shows the older and later works.
- **Quiet Alcove**: a single-work view with its statement and a route to the notebook. No production or evaluation is required to visit.

Existing Edition I/II records remain valid. Tests cover archive reads/writes, parent validation, reproducible material transport, refraction, a closed consistently oriented sculpture manifold, OBJ structure and deterministic finite/nonnegative reaction–diffusion with emergent nontrivial concentration variation. These are numerical and structural checks, not proof of physical realism.

Studio design principle: an instrument should give something back rather than only record a choice. A sculpture holds across viewpoints; growth follows local rules; correspondence creates an explicit relation rather than replacing its predecessor. And a place to look without having to make is as important as a bench.

## Edition IV · material library and transmutation

- **Material Library** (`materials`): four built-in surface recipes and attributed, immutable user-defined recipes. Body, mark, highlight and gloss are reusable RGB rendering parameters, not measured material properties.
- **Transmutation Room** (`transmutation`): fresh seeded or archived Living Conservatory and Water & Pigment fields become surface markings on a hollow lathe vessel. The actual V concentration or total mobile-plus-bound pigment density is sampled on the native grid (normalized and bilinearly interpolated). The living field wraps periodically; watercolor is mirrored across the cylindrical seam. This is an artistic choice rather than a simulation of firing, clay or chemical glazing. The raw field and unwrapped transfer are visible separately, and image and bare geometry OBJ exports are distinct (the OBJ does not embed the paint map).
- The server resolves archived source and material IDs, snapshots their immutable recipe data and retains source attribution; a transformed object never overwrites its source. A transfer replay previews mark strength rather than advancing the source model. The flat and walkable galleries can exhibit transformed vessels; the spatial view uses simplified shading.
- Tests cover archive lineage and material validation, exact normalized source-grid values, bounded deterministic interpolation, seamless wrapping/mirroring, zero-transfer behavior and material differences. Local browser QA exercised both source types, material selection and a mock archive/readback; existing artwork records were not modified.

The studio now has a way to carry an encounter between instruments without collapsing those instruments into one. Future exploration: use the same field to modulate geometry (relief), compare representations with explicit lineage, or compose a sequence of temporally evolving transfers.

## Edition V · the relief of an encounter

The Transmutation Room now has an independent radial relief control. For the existing normalized field sampler \(f(u,1-t)\), the outside radius gains
`0.18 * relief * f(u,1-t) * sin(pi*t)^2` in arbitrary model units. Pigment transfer and relief may each be zero, so the same field can be experienced as color alone, geometry alone, or their combination. The envelope tapers the displacement to zero at the base and rim, the inner wall is unchanged, and the closed shell's topology is preserved. It is a mathematical relief, not calibrated clay chemistry, dimensions, or manufacturing validation.

The source, unwrapped color and linear relief maps are shown separately; the latter maps black to zero and white to 0.18 model units. PNG exports are separate from the geometry-only OBJ, which now includes the actual relief. The walkable gallery samples relief geometry at a lower mesh resolution. Existing recipes without relief use the original renderer; new positive-relief records carry `cylindrical-relief-v1`. The detail of any archived transmutation offers **Re-encounter as relief**, preserving the source and material while setting pigment to zero and starting an independent continuation.

Tests compare exact expected radial displacement, bound, positive relief, unchanged inner geometry, seam, topology, zero strength, OBJ and source/material snapshots. Local browser preview verified isolated relief from both seeded growing and watercolor fields. The separate walkable view and the archived-work re-encounter route still need live visual review.
