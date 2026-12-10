# NISHOM™ ARCADE ONE — Gameplay refinement checkpoint
10 December 2026 · game code and simulated runtime review, not a browser/mobile certification.

All 25 game-specific implementations received a gameplay refinement in cache v007. Title, catalogue and stable/beta scope are unchanged. The following records what changed and what was exercised, without implying that every possible winning strategy, level or hardware interaction was verified.

| Game | Implemented refinement | Executed check |
|---|---|---|
| Snake X | Two-turn input buffer; reverse protection | Ready, two buffered turns, movement, restart |
| Block Rush | Shuffled seven-piece bag, rotation wall kicks, ready gate | Shift, drop, lock, no movement before input |
| Maze Munch | Slower introductory pursuers, gradually faster chase | Pellet pickup; all initial pellets reachable by graph check |
| Flippy | More forgiving opening gate | Tap/flap ascent, terminal collision |
| Dino Run | Lower opening obstacle, correct airborne collision height, recovery spacing | Jump and duck |
| Brick Barrage | Four-row opening rack, later rack variation, swept paddle contact | Paddle tracking, brick hit |
| Space Defender | Safe ready gate, central introductory target, forgiving shot collision | Twenty-target win, shield loss |
| Bounce X | Reachable stars and no repeat-overlap scoring; stronger bounce | Ten-star win, missed-ball loss |
| Candy Pop | Bounded solvable opening generation, capped cascades, keyboard cursor | Valid swap, score, no initial matches with degenerate RNG |
| Bubble Blast | Nearby shot collision selection, matched opening pair, keyboard aiming | Aim cancellation, shoot, resolve |
| Merge Mania | Achievable numerical milestones; continue or stop | Valid shifts and initialized tiles |
| Minesweeper | Safe first click and deducibly solvable beginner layouts | 144 generated layouts, 30 interactive seeds |
| Sudoku | Arrow-key square navigation alongside touch/keypad | 16 independently solved unique puzzles |
| Balloon Blitz | One arrow per hit; keyboard tap protection | Fire/release, aim cancellation, ballistic trajectory and ellipse tests |
| Fruit Slash | Safe opening fruit, no offscreen fruit escape, deliberate start | First fruit, swept slice, ready gate |
| Stack Up | Forgiving early snap and primary-pointer drop | Timing, pause, reset and score |
| Pin Master | Predicted insertion marker | All three wheels completed |
| Road Rush | Contact while protected cannot count as a safe pass | Twenty-car win, collision loss |
| Sky Hopper | Correct new-height count | Twelve-height win, fall loss |
| Area Capture | Precise initial percentage, neutral tap, terminal simulation stop | 70% closed-area capture |
| Solitaire | Guaranteed-solvable easy deal, optional classic deal | 50 full 52-card beginner solutions, move legality |
| Pong | Ready on intentional input; swept paddle plane | Ready gate and paddle movement |
| Talking Milo | Reactive interactions without same-frame score farming | Sleep/wake and retained score |
| Bird Rescue | Accessible directional controls alongside touch | Five successful chick rescues |
| Mole Smash | Safe first mole, deliberate start, keyboard cursor | Opening decoy prevention, timed end |

## Shared verification

All 15 legacy controllers: launch/input/pause/resume/restart/exit, two-session state isolation. Six newer animated games: intentional first input, pause releases captured pointer, no score changes while paused, restart cancels old frame, destroy cleans up. Cache v007 precaches the game modules and shell; simulated offline cache lookup passes. Game logic assertions: 408; new game assertions: 113; legacy/caching assertions: 255 (776 total on this run; random board assertion counts can vary). All JS syntax checks pass.

The tests are executed in Node using deterministic game simulations and DOM/canvas doubles, not a graphical browser. Actual browser smoke attempted; Chromium wrapper cannot start because /usr/lib/chromium/chromium is missing. No genuine child/parent users or physical Android/iOS devices were tested. Complete browser/mobile playthroughs, screen interaction, performance, audible sounds, visual consistency, installation/offline runtime and final acceptance remain required. No verified playable milestone promoted.

## Standing continuous verification rule — approved 10 December 2026

Gameplay verification is continuous throughout development, including the art, audio, UI and release stages. After every gameplay-affecting change and every hourly development run, execute `node tests/game-logic.mjs`, `node tests/new-games.mjs`, and `node tests/legacy-cache.cjs`; run relevant targeted scenarios and syntax checks as well. Attempt the browser smoke suite when the browser runtime is available; verify portrait touch, full gameplay, pause/interruption, replay, exit, installation, offline reload and upgrade behavior with real browsers and devices when accessible. Record the exact checks, counts, outcomes, commit and blockers. Keep unresolved cases open, distinguish simulations from physical testing, and fix regressions before advancing the release. A previously passing game is not exempt from future regression tests. Never treat source refinement as final verification.
