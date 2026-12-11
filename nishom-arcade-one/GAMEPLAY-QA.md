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


## 11 December 2026 — separate playable preview published
- 25/25 existing games; copied all 83 files from the dedicated directory and verified every Git blob hash against branch tree 8383f475d6f809d76df0957ea197e83ef503f3f0. No game source edits, stable-root or beta changes.
- Fresh full regression: 408 game logic + 113 new games + 313 legacy/cache + 119 artwork + 153 audio + 204 progression = 1,310 assertions passed; five additional runtime tests passed; all JS syntax checks passed.
- Local Chromium executable is still absent. Recovered real graphical browser access using the cloud browser and the managed preview: all 25 catalogue tiles were clicked, corresponding game screens and exit controls appeared, and all returned to the catalogue. Snake X directional input was attempted; pause button changed to Resume and restart returned to the ready state. Browser displayed Offline ready; actual disconnected reload, fresh installation, upgrades, full game success/failure, touch hardware and performance not yet verified. No actual child/parent testing.
- Owner-private hosted testing preview (not a stable or beta promotion): https://nishom-arcade-one-preview.fearlesslinden1.chatgpt.site — hosting confirmed succeeded. Site packaging commit 937f8db684c4fab7060bcb6f4c4f03f84229e581, deployment appgdep_6b1c3bafdf2c81919e84cceb6bcc2647. Preview was tested before publication, not a full live-site acceptance run. All previous per-game findings and continuous regression gates remain open until independently resolved.


## 11 December 2026 — public no-login PWA access and graphical QA
User explicitly approved public no-login access. Updated the separate hosted preview audience to public (revision 2), not stable root or beta. Live HTTPS URL https://nishom-arcade-one-preview.fearlesslinden1.chatgpt.site/ verified without login after propagation; all 25 games launched and returned to the catalogue on this live URL; service-worker status displayed Offline ready. The complete 25-game browser lifecycle matrix (launch/pause/resume/restart/exit) passed on managed local preview. Minesweeper first reveal increased score to 8; Sudoku number entry, complete 4x4 starter solution, success message, Next level and 6x6 challenge transition verified in actual browser. Fresh full regression: 408 game logic + 113 new games + 313 legacy/cache + 119 art + 153 audio + 204 progression = 1,310 assertions; 5 runtime tests passed; JS syntax checks passed. No new gameplay source modifications; existing hosting source commit 937f8db684c4fab7060bcb6f4c4f03f84229e581. Browser readiness signal is not actual disconnected reload or installation; mobile portrait/touch hardware, installs/upgrades, comprehensive success/failure and interruption scenarios, performance and audible audio, and final release acceptance remain outstanding. No real child/parent testers. Public PWA is a separate release candidate, not certification or stable promotion.


## 11–12 December 2026 PKT — user playtest rejection; correction pass v011
User reports volume too low and overall games feel incomplete. Do not treat catalogue implementation or launch checks as acceptance. 25/25 remain implemented; no new games. Source commit 7d1c945f86db3e70fda0d8563972b51d2eefc55c improves audio: music bus 0.55→1.65 (+9.54 dB before compression), FX bus 1→2 (+6.02 dB before compression), default master/music/effects 85/75/80 for new users, existing preferences preserved, master output dynamics compressor (-9 dB threshold, 20:1 ratio, short attack). This is electrical gain, not measured sound pressure or subjective listening quality. Flippy: score once only after gate fully clears the bird, return on collision before awarding points, bounded successive gap drift, wider introductory gap, ignore unrelated key. Snake, Block Rush, Maze Munch, Mole Smash now show active instructions after input; Pong expert correctly announces nine points. Cache v011. Fresh regression: 408 game logic + 113 new games + 348 legacy/cache + 119 artwork + 156 audio + 204 progression = 1,348 assertions; five runtime tests and JS syntax checks PASS. Added deterministic Flippy input-driven clear of all three level targets and full-clear score assertions, plus mix/limiter and feedback checks. Real graphical local preview: all 25 launch/pause/resume/restart/exit PASS; audio test UI reported Sound test played; Flippy input changed ready message and deliberate inactivity resulted in loss/replay. Physical device loudness, audible experience, touch/portrait, all-game actual win/loss/interruptions, offline reload, installation, upgrade and final product acceptance remain open. No authentic child/parent testing. Product is not final quality; all previous findings retained. Stable and beta untouched.

Deployment addendum: separate public testing site version 2 deployed successfully (hosting commit 191e6e1b154e819477b0fa427a69d682fb587f5c, deployment appgdep_6b1c47af7d9481918a41727f4399f698). URL unchanged. Post-deploy cloud browser navigation returned net::ERR_FAILED and subsequently tab access was blocked by its URL policy; no live v011 UI or upgraded existing installation confirmation claimed. Managed local preview passed as above. No stable or beta promotion. Keep user feedback open; focus subsequent passes on game substance and finish, not just launchability.


## 12 December 2026 PKT — dedicated GitHub Pages release candidate
User requested GitHub Pages as in the preceding edition and authorized feasible isolated publication. Published exactly the dedicated subtree `79b776feffa5d450bab7eb02eb34d59737458d9d` from development snapshot `285faff9b9a34d0643ea36438e353b31a3178435` to main in commit `8f4ff6893c6be33ee0c376962ebed0ec773e29ad`. All pre-existing main tree entries are byte-identical by SHA and mode; stable and beta remain untouched. GitHub Actions Pages run 48856010176 completed successfully. Initial URL returned 404 during build; after deployment, public no-login HTTPS page https://mohsinpasha-pixel.github.io/arcade-one/nishom-arcade-one/ loaded. Real cloud browser: **all 25/25** catalogue tiles launched, correct game titles displayed, Pause changed to Resume, Resume and Restart operated, and Exit returned to catalogue. Offline ready status displayed; audio settings showed fresh defaults 85/75/80 and Test sound produced 'Sound test played' status (not actual listening measurement). Fresh regression from runtime/test files matched to Git blobs: 408 game logic + 113 new games + 348 legacy/cache + 119 art + 156 audio + 204 progression = 1,348 assertions; 5 runtime tests and all JS syntax checks passed. No further gameplay source changes in this deployment-only pass. Existing per-game findings retained; actual disconnected reload, fresh install and upgrade, physical mobile portrait and touch, audible quality, full input/success/failure/interruption coverage per game, user acceptance and real child/parent testing remain unverified. Public candidate is not final certification; return to substantive gameplay and continuous QA on development-v0.22, not stable promotion. No paid services or extra games.


## 12 December 2026 PKT — MPStack engineering pass, cache v012
Authorised coordinated work on all 25 existing games (four non-overlapping game-engineering lanes plus shared design, QA, security and integration). Baseline `2527e5784f0c6cdbd489f2fd7d198bc7dc8affef`; implementation commit `124da2861b18855872f140636fcdb99b7e898491` (42 changed source/test files, no new games or dependencies, original Option B assets unchanged). 25/25 source implementations remain. User's 14 December birthday target remains; this is not final release certification.

**Confirmed production defect:** on public v011, selecting Expert in Block Rush immediately reverted to Starter. The library wrapper discarded the second `start(id,level)` argument. Forwarded level arguments, tested with the actual production wrapper, and verified in graphical v012 preview that Expert persisted and showed the seven-row goal. All 24 levelled games accepted selections 2, 3 and 1 in the preview. Shared host now protects native form keys, focuses the board and resets scroll on launch, restores catalogue focus, shows pause/restart above the board, restores paused status, and gives a clear Play again action on modular terminal states. Opening sound settings pauses the round; explicit audition uses a dedicated compressed bus while gameplay music and FX stay silent. New dedicated volume/speed preference keys migrate previous values without writing old edition keys. Milo's free play no longer displays/persists a competitive score. PWA registration watches its own scoped worker rather than an ancestor; waiting updates are disclosed without disrupting play; fetches for the new precache bypass stale HTTP cache.

**Final integrated execution:** node tests/game-logic.mjs 405; new-games.mjs 113; legacy-cache.cjs 426; artwork.cjs 119; audio.cjs 164; progression.mjs 204; mp-classic.mjs 54; mp-puzzle.mjs 5,670; mp-casual.mjs 93; mp-action.mjs 402; mp-integration.cjs 32. Total 7,682 assertions PASS + 5 runtime.test.mjs tests PASS; all JS/module/worker/test syntax checks PASS. The game-logic count is seed-dependent. The 6,251 new specialist/integration assertions include repeated seeded/model checks, not 6,251 human playthroughs. All 25 game module files changed; no claiming new implementation count beyond 25.

**Graphical browser evidence on matching managed local preview:** all 25 launch, pause, resume, restart and exit; all 24 with levels accept all three; one or more actual UI control actions exercised per title (some were input attempts, not full win or loss). Block Rush expert + hard drop, automatic pause on Sound settings and Test sound played state verified; Maze and Mole actual score +10, Mines first reveal score 22, Stack first drop score 1; actual 4×4 Sudoku starter puzzle completed score 8, Next level showed 36 cells at level 2; deliberate Flippy collision produced game over and Play again restored ready state. No app-origin errors in the inspected browser console sample; unrelated browser extension logs present. Fresh local preview showed Preparing offline games then Offline ready. Stopped the local server with sites-preview stop, confirmed origin unreachable (curl exit 7), reloaded the page in the same graphical browser, then launched and exited **all 25 games** while origin remained stopped. This is actual origin-unavailable cached reload, not a physical device airplane-mode or installed-PWA test. No actual audio listening, physical Android/iOS portrait or touch hardware, installed fresh/upgrade behaviour, comprehensive real-game win/loss/interruption playthroughs, user acceptance or actual child/parent testing claimed. Local Chromium wrapper still lacks /usr/lib/chromium/chromium; standalone Playwright mobile test unavailable. Retain all earlier findings until resolved. Stable root and beta untouched; live v011 remains the prior verified candidate until separate publication is recorded.

### Per-game v012 coverage supplement
Every row: real graphical preview launch, input action as described, pause/resume/restart/exit, origin-stopped reload launch/exit PASS; all three level selections PASS except Milo (free play). Model tests are deterministic simulation/DOM doubles, not actual device/user runs. Real end-to-end wins/losses are only noted where actually observed. Previous gaps remain.

| Game | Concrete implementation | Targeted simulation coverage | Actual preview input |
|---|---|---|---|
| Snake X | Safe first direction and visible opening apple; buffered reverse rejection | All 3 apple targets; direct opening fruit | Left correctly rejected with guidance |
| Block Rush | Next piece shown, hard drop, board-scaled drag and tap thresholds | 3 targets; lock/cancel and terminal loss | Hard drop; Expert bug fixed |
| Flippy | Bounds win/loss precedence, explicit gate metric | 3 target clears in legacy suite; collision terminal | Flap, real collision and replay |
| Candy Pop | Hint, move/match/reshuffle feedback, deselection | 3 target simulations, invalid move/hint | Show hint |
| Dino Run | Intentional start, buffered late jump, terminal scoring | 3 targets; duck and loss | Jump |
| Maze Munch | Valid-direction start, chaser cooldown and wraparound distance | 3 maze completions; power pellet | Left, score 10 |
| Bird Rescue | Precise arrival, highlighted destination, wing and chick feedback | All 3 rescue goals, keyboard arrival | Direction button |
| Balloon Blitz | Aim gate, natural first hit, earliest swept collision, final-arrow victory | All 3 ballistic goals; exhaustion/cancel/boundary | Fire arrow |
| Talking Milo | Cat-only touch, sleep/wake/feed/play animation, keyboard free play | Reactions, no terminal goal; no score farming | Feed; no competitive score |
| Fruit Slash | Visible trajectory, keyboard slice, feedback particles, ordered hits | All 3 fruit goals; bomb/miss loss | Slice |
| Bubble Blast | Reflected exact aim/landing preview, symbols, fair opening and clear target | 36 seeded openers; 3 goals, cancellation | Aim left |
| Mole Smash | Stable response windows, no cursor row wrap, clear decoys | All 3 goals; decoy/timeout | Board tap, score 10 |
| Pong | Swept paddle contact, fair alternating serves, anti-axis rallies | 3 match wins; valid returns/serve changes | Left |
| Merge Mania | Move/no-op/merge feedback | Valid shifts, no-op and earlier milestones | Direction button |
| Brick Barrage | Smaller starter rack, wider paddle, swept rebound and anti-axis | 3 rack completions; multiple returns | Paddle left |
| Minesweeper | Correct numbered-cell chording and contextual hints | 30 chord cases; 3 safe-cell wins, loss/restart | Reveal: 22 squares |
| Sudoku | Native keyboard navigation, actionable incorrect-value feedback | All levels' keyboard/error logic; existing uniqueness tests | Actual 4×4 solution + Next level to 6×6 |
| Stack Up | Stationary aligned first block and alignment feedback | 3 tower goals; loss/cleanup | First drop: score 1 |
| Space Defender | Swept relative projectile collision and exact terminal shields | 3 goal wins, seeded paths and loss | Move left |
| Bounce X | Reflected landing predictions, steering and adjusted stars | 3 goal wins and loss; seeded paths | Move left |
| Pin Master | Safe/unsafe forecast check/cross marker | 3 wheel goals; unsafe collision | Launch pin |
| Road Rush | Correct car-body collision and spacing (reproduced unavoidable trap) | 3 seeded wins; true collision and loss | Move lane |
| Sky Hopper | Centered starter platform, bounded jumps | 9 seeded level chains; goal/loss | Move left |
| Area Capture | Safe stop after a claim with next-direction guidance | 3 capture goals, claim stop, trail loss | Direction button |
| Solitaire | Legal-move hints, focus retention, guarded moves | 40 practice decks solved; full 52-card simulated UI path | Draw stock |

Classic Solitaire random decks may be unsolvable by design; hints are legal moves, not guaranteed winning strategies. Bird Rescue and Milo have no compulsory loss. Physical device contacts, real performance, full viewports and audible sound are still open on each game. Child-first assessment was an engineering simulation, not an observed seven-year-old. No paid service or additional game introduced.
