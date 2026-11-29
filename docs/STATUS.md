# Status

Last updated: 29 Nov 2026.

## Where things are

- The plan and the readiness answers are approved by Emmanuel (23 Nov 2026).
- The live prototype (taupefr.ojeemma3.workers.dev) still runs the old one-page build from `main` at commit 857bdfb.
- How the live site is published is not settled. Emmanuel is checking. Don't deploy.
  - The workers.dev site appears to be published from Codex / OpenAI Sites (`.openai/hosting.json`). Nothing in the repo deploys on merge.
  - A Netlify project called "taupefr" is connected to this GitHub repo outside the repo: it built a deploy preview for PR #1 automatically (23 Nov 2026). Merging to `main` may also trigger a Netlify production deploy (taupefr.netlify.app). To confirm in Netlify's settings.

## Now (29 Nov 2026)

- PRs 1–8 (the full redesign) are open and not merged. Draft PR #9 is a preview of PRs 2–8 only (never merge it).
- PR 10 applies Emmanuel's 9 review fixes on top of PR 8 (profile travel question, housing wording and guide, simpler dashboard with topic umbrellas and a progress map). See `docs/DECISIONS.md`, 29 Nov 2026. A separate draft preview PR shows the redesign with the fixes.
- PR 12 (round 2, on top of PR 10): "My journey" sidebar with milestone actions, "I've arrived" asks where you are, an edit panel for "Update my situation", and a dashboard with only the next step and task umbrellas. A new draft preview PR shows it.
- PR 14 (round 3, on top of PR 12): one fixed umbrella set, only the top umbrella open, centred column, clickable sidebar umbrellas, real steps in every guide, "Our picks for you" on commercial tasks (prototype, no partnerships), and Community and essentials tasks by stage with a "Student community" page. A new draft preview PR shows it.
- PR 16 (round 4, on top of PR 14): back to the original layout (sidebar with My journey, Find housing, Administration, Marketplace, Community; card-based pages), with the stage engine deciding which sections and tasks show. A new draft preview PR shows it.
- PR 18 (round 5, on top of PR 16): the full original design again, with a step path in the sidebar (done ✓, current, locked), "This step: X of Y done", the personal line from real answers, and "Tell us what you're looking for" on Find housing. A new draft preview PR shows it.
- Next: Emmanuel reviews the new preview; then merge 1 → 8, then 10, 12, 14, 16 and 18, in order. Close the preview drafts after that.

## Pull request plan

Each PR is small, leaves the site working, and waits for Emmanuel's OK (with screenshots) before the next starts.

| # | Pull request | Status |
|---|---|---|
| 1 | Docs: brief, plan, handover pack, CLAUDE.md, STATUS.md, DECISIONS.md | In review (#1) |
| 2 | Honesty cleanup on today's screens, plus type and lint errors | In review (#2) |
| 3 | Stage engine and content (situation, engine, tasks, sources) with tests | In review (#3) |
| 4 | New profile (6 questions) and "Update my situation" | In review (#4) |
| 5 | New dashboard (stage card, housing block, prioritised tasks, progress, Done list, milestone confirmation) | In review (#5) |
| 6 | One reusable task guide pattern; Housing, Marketplace and Community reached from tasks | In review (#6) |
| 7 | Context-aware Taupe Assistant, clearly labelled as a prototype | In review (#7) |
| 8 | Demo mode with six sample students | In review (#8) |
| 10 | The 9 review fixes (profile, housing, simpler dashboard) | In review |
| 12 | Round 2: "My journey" sidebar, "I've arrived", edit panel | In review |
| 14 | Round 3: umbrellas, guides with picks, community | In review |
| 16 | Round 4: original layout, stage-driven sections | In review |
| 18 | Round 5: full original design with a step path | In review |

## Known issues in the current code (commit 857bdfb)

- No Arrival screen; the profile can't be edited after sign-up.
- Dead buttons, `alert()` pop-ups, "verified" housing labels, made-up numbers (readiness %, "+ 48 students", "12 verified matches"), unlabelled sample data, address "unlocks" wording, hardcoded "Emmanuel" and "University of Bordeaux". The full list with line numbers is in the readiness answers doc and is PR 2's scope.
- 5 TypeScript errors and 8 lint errors in `app/page.tsx`.
- No automated tests on `main` yet; PRs 3–10 add them (`npm test`, Node's built-in runner).
- `npm ci` reports 26 dependency vulnerabilities (build and dev tools). Out of scope unless Emmanuel asks.

## Waiting on Emmanuel

- Confirming every official link and its "last checked" date (all show "Last checked: to be confirmed" until then).
- Deciding how the redesigned version is published, and whether to keep the Netlify adapter.
