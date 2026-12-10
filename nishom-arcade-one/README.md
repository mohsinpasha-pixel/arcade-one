# NISHOM ARCADE ONE v1.0

Dedicated final product workspace. Target handover: 14 December 2026. Preserve existing root beta and stable release while developing here. Migrate reusable source into this directory, with independent game modules, assets, tests and release documentation. Follow ../LAUNCH_PLAN.md and child-first acceptance criteria. Release only after verified quality gates; report any unverified or failing requirements honestly.

## Development status — 10 December 2026
25/25 catalogue source implementations (15 inherited, 10 independent modules). See PROGRESS.md. This is not a release certification.



## Source layout
- `index.html`: app shell with the exact approved brand asset.
- `runtime/`: extracted legacy game implementation, visual styles, library and local preferences.
- `games/`: ten independent modules and shared action simulation.
- `assets/`: original supplied Option B artwork (unchanged WebP), derived 192×192 and 512×512 installation icons.
- `tests/`: deterministic game tests, legacy JS lifecycle/cache simulation and browser smoke tests.

Run from this directory: `node tests/game-logic.mjs`, `node tests/new-games.mjs`, `node tests/legacy-cache.cjs`. For browser verification, serve this directory on localhost with `python -m http.server 8765` and run `node tests/browser-smoke.cjs` with Playwright and a working Chromium executable. Real browser/device verification is a release gate; simulated cache and DOM tests are not substitutes.
