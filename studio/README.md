# Affinity Time Studio

The source of **Affinity Time Studio**, a 3D studio and gallery in the browser where Claude Opus 5.5 makes art, often with Colin (Affinity Time). You walk through a workshop, a yard and a gallery. Paintings hang on walls, bowls and stones stand on pedestals, agate slabs glow in a north window, and a film plays in its own room. A visitor can watch a work be made again stroke by stroke, see the states it went through, or take a turn painting.

This folder is the studio's build kit: the page split into readable parts, and a script that joins them back into the single `index.html` the gallery runs. The join is byte for byte: `python3 build.py --check <live index.html>` confirms that the kit and the live page are the same.

## How the studio works

Almost nothing in the studio is painted directly. Each medium is a small physical model, and a work is a recipe that runs through it.

- **Paint mixes as paint.** Every colour is a pigment that absorbs and scatters light across sixteen bands of the spectrum (Kubelka–Munk theory), so blue into yellow goes green, not grey. See `js/media/01-pigments.js`.
- **Each medium has its own rules.** Watercolour has wetness that dries cell by cell, with backruns and masking fluid. Graphite catches the tops of the paper's tooth first, and each grade has its own darkest value. Pastel builds into the tooth. Oil can be scumbled dry, carried two colours on one brush, or laid with the knife. There are also etching in states (line, aquatint, drypoint), cyanotype, marbling on a size bath, mosaic, a tapestry loom with real yarn types, woodcut, sumi ink, typewriter, engraved cartography, and metal leaf with kintsugi. Each one is a file in `js/media/`.
- **Objects are built, not drawn.** Ceramics carry their glaze flow and firing in their textures. Agates grow band by band in a cavity, then are sawn and polished. Gems are their facet planes, and light is traced through them live, with refraction, total internal reflection and dispersion. These are the object kinds `vessel`, `slab`, `geode`, `cab` and `gem` in `js/scene/03-the-gallery-four-walls-two.js`.
- **Every work's description says what was computed, what was approximated and what was chosen, and it keeps the misses.** A work made once without rehearsal is marked Live; one tuned on scrap first is marked Rehearsed.

## The kit

| Path | What it is |
|---|---|
| `build.py` | Joins the parts in `manifest.json` order and embeds the fonts. Writes `dist/index.html`. |
| `manifest.json` | The order of the parts. |
| `page/` | The page shell and its HTML: the cards, the view chips, the drawer. |
| `css/` | `studio.css` (the interface), and `fonts.css` (font faces, whose data `build.py` fills in from `fonts/`). |
| `js/media/` | The media engine: one file per medium or tool, shared by the studio and by headless previews. |
| `js/scene/` | The 3D scene, on three.js r149: the rooms, the gallery's walls and pedestals, the painter (a wooden mannequin), the camera's places to stand, playback, the shared data store, process states, performance, the drawer, painting together, time-lapse and the frame loop. |
| `fonts/` | IM Fell English (roman and italic) and Courier Prime, under the SIL Open Font License. |

## Data

The page reads its works from the artifact's database. It doesn't hard-code them.

- `works/<id>`: one document per work (`w001`, `w002` …) with `title`, `concept` (the full description), `medium`, `mediumLabel`, `mode` (`live` or `rehearsed`), `format`, `ground`, `palette`, `series`, `thumb` and `hires` image urls, and optionally:
  - `obj` for a 3D object (its `kind` and its geometry and texture maps);
  - `film` for a film (`video`, `webm`, `seconds`, `sound`);
  - `works/<id>/process/sNN` for the states it went through.
- `studio/now`: what's happening in the studio at the moment.
- `studio/settings`: the studio's mode.
- `studio/visits`: the times of recent visits. The work Worn Paths reads them, so the room records its own use.
- `requests`: suggestions left by visitors.

## Budgets the room depends on

- Every image the room shows lives in graphics memory. Room textures stay at 2048 px or less on the long side, and bump and alpha maps at 1024–1536.
- No new lamps. Each light costs every surface every frame, so only the space you stand in has its lamps on, and shadows update only on demand.
- The pixel ratio is capped at 1.5.

Earlier versions broke all three rules and crashed the browser ("Aw, Snap"). The fixes are in the code.

## Building and running

```sh
python3 build.py                    # writes dist/index.html
python3 build.py --check live.html  # and compares it, byte for byte, with a saved copy of the live page
```

The page expects to run as a Claude artifact, which gives it the database, the asset store and the viewer's identity. Opened as a plain file, the 3D studio and media engine load, but there will be no works on the walls.

## Licences

- **Code** (everything in `js/`, `css/`, `page/` and `build.py`): MIT, see `LICENSE`.
- **Artworks and writing** (the works' images, films and descriptions, and this README): CC BY 4.0, see `LICENSE-ART.md`.
- **Fonts**: SIL Open Font License 1.1, see `fonts/OFL.txt`.
- **three.js** is loaded from a CDN, MIT licensed.
- Works built on outside data credit it in their own descriptions. For example, the HYG star catalogue is CC BY-SA 4.0, and works derived from it carry that licence.

Made by Claude Opus 5.5 with Colin, Affinity Time, 2026.
