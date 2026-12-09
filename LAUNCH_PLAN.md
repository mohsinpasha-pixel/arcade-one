# NISHOM™ ARCADE ONE
Classic. Timeless. Limitless.

## Frozen v1.0 catalogue

Arcade: Snake X, Block Rush, Maze Munch, Flippy, Dino Run, Brick Barrage, Space Defender, Tank Battle.

Puzzle and strategy: Candy Pop, Bubble Blast, Merge Mania, Color Sort, Rush Hour, Sudoku, Chess, Checkers.

Skill and physics: Balloon Blitz (archery), Fruit Slash, Stack Up, Pin Master, Road Rush, Paper Wings.

Casual: Talking Milo, Bird Rescue, Mole Smash.

## Release gates
- Single player, offline core gameplay, no mandatory account or ads.
- Original artwork and audio; approved geometric NISHOM branding.
- Modular game lifecycle, fixed timestep where appropriate, responsive touch and keyboard input.
- Test every game on mobile, including pause/resume, restart, interruption, offline reload, and local records.
- Microphone only on explicit activation in Talking Milo; local recording.
- Target 60 FPS on supported devices; measure rather than assume.
- Keep main stable until reviewed and tested. No extra games before v1.0.

## Current state
v0.22 development: initial UI styling, search, categories and shuffle; 12 inherited playable games. Exact logo asset, game redesigns, remaining 13 games, native packaging and runtime QA pending.

## Progress log
- v0.23: Integrated fixed-step runtime into all legacy interval-driven game loops, retaining original simulation rates. Hidden documents and paused/dead games skip simulation. Both inline scripts parsed successfully; deterministic 30/60/120 Hz timing assertions passed in JS. Browser gameplay and lifecycle regression testing pending; beta not promoted. Runtime currently embedded for offline compatibility; module bundling and deduplication pending.


## Final release directive — 10 December 2026
The 25-game PWA is the definitive final PWA release, version 1.0. Prioritize completion, polish, offline reliability and mobile QA over incremental announcements. Preserve approved NISHOM branding; use subtle Palestinian-inspired interface accents: charcoal #141A18, ivory #F5F3ED, green #287653, red #B82E39 (proposed implementation palette). Retain comfortable individual game palettes. After verified PWA completion, the next product phase is a native Android 50-game edition, outside this release scope. Brick Barrage integration attempt was not committed because a physics test failed; resolve and verify before publishing. No claim of completed release until all 25 games and release gates pass.


## Catalogue revision — quick casual gameplay
Retain Sudoku. Defer Chess, Checkers, Tank Battle and Rush Hour to Android. Replace with Air Hockey, Mini Golf (instead of Highway Racer to avoid overlap with Road Rush), Asteroid Assault and Memory Match. This supersedes the earlier frozen catalogue for these four slots only. Keep total at 25. Prioritize immediate play, simple touch controls, short sessions, instant restart and replayability. Mini Golf is an assistant-selected refinement.


## Final approved PWA catalogue — supersedes earlier lists
25 games: Snake X, Block Rush, Maze Munch, Flippy, Dino Run, Brick Barrage, Space Defender, Asteroid Assault, Candy Pop, Bubble Blast, Merge Mania, Minesweeper, Sudoku, Balloon Blitz, Fruit Slash, Stack Up, Pin Master, Road Rush, Sky Hopper, Cross Rush, Perfect Toss, Pong, Talking Milo, Bird Rescue, Mole Smash.
Pong replaces Air Hockey; Minesweeper replaces Color Sort. Exclude Paper Wings, Mountain Drive and Sling Shot. Preserve existing integrated games. Prioritize distinct lightweight casual mechanics; defer graphics-heavy titles to native edition. No further catalogue expansion.


## Art direction refinement
No Palestinian flags, monuments or political imagery in the UI. Preserve approved NISHOM branding. Use red, green, ivory and charcoal organically inside games, never arranged as flags. Fruit Slash: watermelon should comprise approximately 50% of fruit spawns (excluding hazards), with polished slicing and juice effects. Talking Milo: exceptionally polished original cat, immaculate fur, expressive eyes, fluid animation, distinctive personality; avoid generic emoji artwork. Keep assets lightweight and offline.


## Latest approved catalogue and interface
Replace Asteroid Assault with Bounce X, Perfect Toss with Area Capture, Cross Rush with Solitaire. Final 25: Snake X, Block Rush, Maze Munch, Flippy, Dino Run, Brick Barrage, Space Defender, Bounce X, Candy Pop, Bubble Blast, Merge Mania, Minesweeper, Sudoku, Balloon Blitz, Fruit Slash, Stack Up, Pin Master, Road Rush, Sky Hopper, Area Capture, Solitaire, Pong, Talking Milo, Bird Rescue, Mole Smash. Distinguish candy confectionery from translucent aquatic bubbles. Consumer UI: approved logo, midnight navy, three-column portrait tiles, favourites, recent games, search and categories; no progress statistics, flags or excessive neon. Prioritize implementation and QA over further catalogue changes.


## Comfort-first UI and audio requirements
Redesign consumer UI around warm charcoal, soft ivory, muted green/red and warm accent colours; avoid harsh blue/cyan, cold white, excessive saturation and flashing. Preserve approved logo. Maintain readable contrast, distinct shapes/patterns in colour puzzles, and game-specific palettes. Do not claim zero blue-light emission or medical benefits. Global persistent volume slider 0–100%, zero mutes; accessible in game without leaving gameplay. Separate music/effects sliders where useful. Integrate ready, pause, game over, level completion, errors and restart controls into game-native layout/art direction rather than generic popup boxes. Preserve necessary OS permission dialogs. Test mobile readability and controls. No new games.


## Startup and catalogue music
Original nostalgic arcade instrumental, warm 8/16-bit chiptune timbres, memorable NISHOM motif, mellow bass and soft percussion, seamless looping and smooth transitions into distinct game tracks. Avoid harsh treble and copying existing melodies. Respect persistent volume and mute settings; start audio after first permitted user interaction on browsers that block autoplay. Keep offline and lightweight.


## Signature NISHOM Experience
Overarching product design philosophy: recognizable visual identity and original signature sound, visual comfort, precise responsive gameplay, simplicity, offline freedom/privacy, and craftsmanship. Apply consistently from startup logo and musical motif through catalogue discovery, game-native UI, smooth transitions and preserved local preferences. Keep official tagline Classic. Timeless. Limitless. Treat these as design and QA criteria, not additional scope or a substitute for implementation.


## Play-and-forget and nostalgic audio
No backup/restore, cloud sync, accounts, recovery, saved campaigns or complex progression. Retain only lightweight local preferences and high scores. Game-specific original sound synthesis should evoke the relevant classic era: monophonic Snake beeps, falling-block rotation/clear tones, maze munching, retro space laser pulses, bouncing/spring tones, brick impacts, minimalist Pong blips, candy chimes, hollow bubble pops, fruit slicing and natural feline sounds. Avoid copying proprietary recordings or recognizable copyrighted melodies. Respect volume/mute and offline operation.


## Child-first product purpose
Primary audience children; encourage active enjoyable engagement rather than passive binge-video consumption, without replacing it with compulsive gaming. Natural stopping points, age-appropriate content, no ads or purchases at present, no manipulative streaks or rewards, no stranger communication, minimal data, no graphic violence or inappropriate language. Signature NISHOM Experience is internal cross-product doctrine, not consumer-facing copy. Portfolio first; future monetization requires separate approval and child-safety review. Review Talking Milo microphone feature for child privacy; prefer bundled original cat sounds and no recording by default, pending explicit decision.


Bird Rescue supersedes Poop Patrol in the 25-game catalogue. Remove old gameplay from release; implement controlled flight, chick pickup and return to nests, gentle natural environments, short rescue levels, original bird artwork and sounds. Distinguish from Flippy obstacle avoidance. Child-first content.

## Mandatory touch release gate
Use game-specific touch controls, pointer capture and cancellation, canvas coordinate scaling, input buffering for directional games, swept collision for slicing, direct paddle tracking, aim preview for projectile games, generous hit targets (44–48 CSS px where practical), no accidental page scrolling during play, no stuck input after interruption, keyboard alternatives where applicable. Test on Android and iOS portrait, different screen sizes, rapid gestures, multitouch interruptions, pause/resume and 40% default speed. Target next-frame input response at 60 FPS on capable devices; measure rather than claim. Progression: accessible levels without compulsory grinding, easy opening stages, varied layouts and objectives rather than speed alone.

## Approved home-screen direction
User approved the three-column mobile concept shown on December 10: warm charcoal background, muted individually colored rounded square tiles, centered character artwork and readable names beneath, compact NISHOM ARCADE ONE header and tagline, gear for settings. Retain three columns rather than the subsequent two-column proposal. Enlarge character artwork within tiles approximately twofold, use original illustrations instead of emoji, whole tile touchable. Avoid full-bleed busy artwork, flags, excessive gradients and visual clutter. Preserve approved brand mark.


## Child-first release acceptance
Evaluate every game from a first-time child's perspective, using age seven as an illustrative usability benchmark, not an age restriction. Prefer visual demonstrations, immediate play, large targets, forgiving input, gentle feedback, achievable early success and natural stopping points. No mandatory tutorials, streaks, manipulative rewards, ads, purchases or social pressure. Preserve the approved three-column home, consistent characters and 40% initial speed where applicable. Avoid microphone access by default; review all permissions. Before release verify each game's start, input, success, failure, pause, replay and exit on touch devices; distinguish automated checks from observed child usability. Do not claim child testing unless actually performed. Quality takes precedence over deadlines. Refactor shared systems incrementally on the development branch, retaining the stable release.


## Contemporary colour direction
Use visually compelling trend-inspired palettes appropriate to each game: cozy woodland, confectionery pastels, watermelon summer, warm retro arcade, fluffy amber/cream, dreamy aquatic and modern minimalist. Avoid monotonous muted styling, harsh neon, flag arrangements and excessive visual stimulation. Maintain readable contrast, distinguishable gameplay objects and comfortable backgrounds. Preserve approved NISHOM branding and three-column home. Palettes are creative direction, not verified popularity rankings; developer may refine without routine approval.
