# Engineering workflow — MPStack

Apply this workflow inside this dedicated product directory, in addition to the existing README, LAUNCH_PLAN, PROGRESS, GAMEPLAY-QA and other QA instructions. It does not change the approved catalogue, branding, release gates, deployment authorization, or branch/path restrictions.

1. Recover current branch, progress, open acceptance issues, and relevant code/tests. Keep stable root and beta untouched.
2. Define a measurable acceptance check for a bounded improvement; prioritize child-first gameplay, responsiveness, audio, accessibility, privacy and launch readiness per current user directives.
3. Make the smallest coherent implementation, with focused regression tests. Avoid unrelated refactoring, unnecessary features, dependencies and speculative abstractions.
4. Rerun affected checks and the full existing regression suite after every change. Check actual browser/mobile/offline flows where available; distinguish simulations from runtime/device evidence. Do not lower gates because a tool is blocked.
5. Review the diff for correctness, security, privacy, data integrity, lifecycle cleanup, UX, and unintended behavior. Fix regressions before promotion.
6. For tuning, establish a baseline and comparison metric, change one meaningful variable at a time, retain measured improvements only with regression guardrails, and log rejected experiments.
7. Save only authorized scoped changes. Update PROGRESS and QA documentation with exact checks/results, commit references, unresolved risks and next steps. Do not promote, merge or deploy without existing authorization and satisfied gates.

The MPStack personal skill adds detailed playbooks when available. This portable policy remains usable without that skill or any external runtime. Inspired by GStack (https://github.com/garrytan/gstack), PStack (https://github.com/cursor/plugins/tree/main/pstack), Matt Pocock (https://github.com/mattpocock/skills) and Karpathy AutoResearch (https://github.com/karpathy/autoresearch).

## MPStack 2.0 specialists

Use @mp-design for child-first interface, artwork presentation and accessibility; @mp-qa for gameplay, audio, browser, mobile, cache and regression evidence; @mp-security for child privacy, permissions and dependency checks; @mp-memory for authoritative baseline and progress/QA continuity; and @mp-orchestrator for bounded sequential or explicitly authorized coordinated work. Use only relevant modules. If unavailable, apply the equivalent core workflow above. No new runtime, agent delegation, scope, permissions, schedule or deployment authority is implied.

## Private domain boundary

Arcade One belongs exclusively to MP Studio (private ventures). Use @mp-studio when available and only authorized Arcade One data, assets, code, storage and credentials. Never import or access official institutional records, official branding or unrelated project materials. Shared MP skills supply methods only; they do not authorize data transfer, common storage, or new access. Existing project-specific release and verification gates remain unchanged.
