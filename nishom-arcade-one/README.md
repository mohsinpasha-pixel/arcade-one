# NISHOM ARCADE ONE v1.0

Dedicated final product workspace. Target handover: 14 December 2026. Preserve existing root beta and stable release while developing here. Migrate reusable source into this directory, with independent game modules, assets, tests and release documentation. Follow ../LAUNCH_PLAN.md and child-first acceptance criteria. Release only after verified quality gates; report any unverified or failing requirements honestly.

## Development status — 10 December 2026
25/25 catalogue source implementations, with a separate game controller or module for every title. All 15 inherited controllers migrated into isolated session state and use a shared lifecycle host; 10 games use the newer modular screen. See PROGRESS.md. This is not a release certification.



## Source layout
- `index.html`: app shell with the exact approved brand asset.
- `runtime/`: shared legacy controller lifecycle, audio, visual styles, library and local preferences.
- `games/`: 25 game modules: ten direct modules plus 15 isolated legacy controllers in `games/legacy/`.
- `assets/`: original supplied Option B artwork (unchanged WebP), derived 192×192 and 512×512 installation icons.
- `tests/`: deterministic game tests, legacy JS lifecycle/cache simulation and browser smoke tests.

Run from this directory: `node tests/game-logic.mjs`, `node tests/new-games.mjs`, `node tests/legacy-cache.cjs`. For browser verification, serve this directory on localhost with `python -m http.server 8765` and run `node tests/browser-smoke.cjs` with Playwright and a working Chromium executable. Real browser/device verification is a release gate; simulated cache and DOM tests are not substitutes.

Gameplay changes and verification matrix: [GAMEPLAY-QA.md](GAMEPLAY-QA.md). The 10 December source refinement pass covers all 25 games; browser/device playthrough and final acceptance are pending.

Artwork: 25 original offline SVG illustrations in `assets/game-art/`, shared scene renderer in `games/scene-art.js`. Run `node tests/artwork.cjs` alongside every gameplay regression. See [ARTWORK-QA.md](ARTWORK-QA.md) for the source pass and remaining visual acceptance gates.

Audio: original 26-track procedural score and 25 effect profiles in `runtime/audio.js`. Run `node tests/audio.cjs` alongside all regressions; [AUDIO-QA.md](AUDIO-QA.md) records what is tested and the remaining real-device listening gate.

Progression: 24 games have three immediately selectable levels with different objectives and game rules; Milo remains free play. See [PROGRESSION-QA.md](PROGRESSION-QA.md) and run `node tests/progression.mjs` with all regressions.


## MPStack regression additions (12 December 2026)
Run the original Node suites and these five focused suites on **every** affected change and full hourly regression: `node tests/mp-classic.mjs`, `node tests/mp-puzzle.mjs`, `node tests/mp-casual.mjs`, `node tests/mp-action.mjs`, `node tests/mp-integration.cjs`. Also run `node tests/runtime.test.mjs` and JS syntax checks. The authoritative implementation/verification evidence and per-game status live in GAMEPLAY-QA.md and PROGRESS.md. See commit `124da2861b18855872f140636fcdb99b7e898491` for v012. Graphical managed local preview verified all 25 lifecycle and origin-stopped reload; physical installation/device and full real playthrough gates remain open.

## 16 December quality remediation (v013a)
Opening How to play panels are explicit for every game. Local level preference and cleared markers persist for the 24 levelled games, with all levels available immediately; Milo remains free play. New Road Rush and Space Defender art and compact/consistent interface are part of this tested development candidate. Run `node tests/progression-persistence.cjs` and `node --test tests/runtime.test.mjs` as well as the existing suites. See the 16 December notes in PROGRESS and GAMEPLAY-QA for verified results and remaining release gates. Final release remains on hold until those gates are met.

## Premium game-by-game sprint (16 December)
See [PREMIUM-PASS.md](PREMIUM-PASS.md) for the one-title-per-hour ledger and evidence standard. Snake X full focused pass is v014-snake; its dedicated regression is `node tests/snake-premium.mjs`. This milestone is not final release.
