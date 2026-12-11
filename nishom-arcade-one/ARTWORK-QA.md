# Artwork source pass — 10 December 2026

- The supplied Option B NISHOM lockup is unchanged; the existing SHA-256 acceptance test still passes.
- Each of the 25 games has its own original self-contained SVG catalogue illustration (44,280 bytes combined). No external imagery, fonts, network image calls, emoji tile icons or additional games.
- Visual language: warm retro, woodland, confectionery pastels, summer fruit, dreamy aquatic and cosy amber/cream. The home catalogue retains three columns and text labels.
- 22 canvas games use scene painting or an original Milo character renderer; three DOM puzzle boards use distinct surface styles. Existing gameplay geometry and rules are unchanged.
- Milo has an expressive original cat design with animated blinking, breathing, sleeping and talking; no microphone permission or recording.
- Service worker v008 precaches every SVG and the shared scene renderer; simulated requests verify artwork while offline.
- All 25 SVGs parsed as XML and rasterized with Inkscape. This validates individual illustration rendering, not browser composition or phone readability.
- Automated result: 408 gameplay logic, 113 newer gameplay, 307 legacy lifecycle/physics/cache, 119 artwork source assertions. Real browser smoke could not launch because the Chromium executable is absent; phone layout, true offline install and final art acceptance remain open.
- Continuous regression: rerun gameplay suites after each visual or audio change, and repeat browser/device testing when a usable executable is available. No release promotion until the gates pass.
