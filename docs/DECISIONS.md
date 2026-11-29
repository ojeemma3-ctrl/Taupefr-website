# Decisions

Newest first. Each entry says what was decided, by whom and why. Don't reopen a decision without asking Emmanuel.

## 29 Nov 2026 (round 5): the full original design with a step path (Emmanuel)

- Step path with done/current/locked; unlock by confirmed milestone or Update my situation.
- The full original design from `main` is the base again: the same cards, colours, sidebar and personal details. Only these things changed.
- **Sidebar step path:** Admission → Find housing → Administration → Settling in (with the marketplace) → Community.
  - Done steps show a green ✓ and stay clickable to look back. The current step is highlighted.
  - Later steps are greyed with a lock and can't be opened. On hover or tap they show "Opens when you finish <current step>" and one line on what's inside.
  - Once the current step's tasks are ticked, "I've done this step: unlock the next one" asks the matching milestone question first. Yes moves on; "Not yet" changes nothing.
- **How steps are worked out:**
  - Steps come from the same situation facts as the stage engine (`app/lib/steps.ts`): admission accepted, a place secured, first days in Bordeaux done, feeling settled. The current step is the first one not done.
  - "Update my situation" always moves the student to their real place. A student who already has housing starts with Find housing ✓.
  - The stage engine is unchanged and still sets the stage and the priorities. A step shows only tasks from the current stage (or the housing overlay).
- **Dashboard:**
  - Only the current step: the original journey rail with done ✓ and current → only, and later steps folded into "+ N more steps" with no names.
  - "This step: X of Y done" replaces the readiness percentage.
  - The original "Next recommended action" card, with no milestone buttons, and "Personalised for you". Then the current step's tasks. "Next / Coming up / Later" is gone.
- **Greeting and personal line:** the greeting is "Hi [Name]", capitalised properly. The personal line under it comes from the student's real answers: where they'll study, arrival month and budget.
- **Find housing:** opens with "Tell us what you're looking for": budget, type of home, flatmates, arrival month and where you'll study.
  - Every answer is optional and editable there or in "Update my situation".
  - The answers reorder "Our picks for you" (real platforms only, "best for" labels, partner-link disclosure, prototype label) and add lines to the rental file and scam signs. They also personalise the "Coming with partners" concept card and the "Personalised for you" panel.
  - They never set the stage.
- **Path order:** this follows the order Emmanuel asked for. A student without housing (Ada, Ben) sees Administration locked until a place is secured or they update their situation.

## 29 Nov 2026 (round 4): back to the original layout (Emmanuel)

- Returned to the original layout; stage logic decides which sections and tasks show.
- The one rule (supervisor's correction): the student only sees what fits their current stage.
- Sidebar in the original style: My journey, then only the sections that fit the stage. Find housing shows while there's no secured place, or when the stage has housing tasks. Administration shows when the stage has admin tasks. Marketplace shows from Stage 3. Community shows from Stage 3, and earlier only for "Connect with students heading to Bordeaux". The student's own name only (no institution), and "Stage X of 5 · X of Y done" instead of a percentage.
- My journey: "Hi [Name]", "Stage X of 5 · stage name" and "Update my situation"; "Stage progress: X of Y done"; the "Next recommended action" card from the engine; "This stage" cards grouped by section, each linking to its page; a small "Done so far" line with the milestone quick checks (each asks to confirm first, including "I've arrived"). The 8-step rail and the "Bordeaux readiness" percentage are gone.
- Administration keeps the original card grid ("Your next step", cards with time, "You'll usually need", the step-by-step guide and the official source), for this stage's tasks only. "You'll need" is hedged: requirements vary and the official source decides.
- Find housing: "Our picks for you" (real platforms, "best for" labels, disclosure, prototype label), the rental file checklist, scam signs, the "Coming with partners" concept card, and "I've found a temporary place" / "I've secured a place" (both ask to confirm). No listings and no "verified".
- Marketplace and Community keep the original design, all labelled "Sample, for demonstration", built around the give/swap loop. No "+48 students", no faces, no dead buttons.
- The phone number task sits under Administration (it was under Community and essentials in round 3). The topic umbrellas from rounds 1–3 are no longer shown; the engine underneath is unchanged.

## 29 Nov 2026 (round 3): structure, guides and community (Emmanuel)

**Business model**
- Revenue model: referral and partnership links on recommended providers, always disclosed and chosen for student fit.
- Student marketplace loop: outgoing students pass items to new students.

**Dashboard and sidebar (fixes 14–17)**
- Only the top-priority umbrella (the one holding the next step) is open. The others are one-line rows ("Money · 0 of 1 ›") that open on click.
- The main column (heading, next step, umbrellas) has one width and is centred.
- The "My plan" button is gone; "My journey" is the sidebar title. The logo, and a "← Back to my plan" link on other pages, return to the plan.
- Sidebar umbrellas are clickable: they scroll to that umbrella and open it.

**One fixed umbrella set (fix 18)**
- Home · Papers · Studies · Money · Health · Getting around · Community and essentials, in that order, in every stage. Only those with tasks in the current stage show. "Daily life" is gone.
- CVEC and the university welcome/registration are in Studies. "Plan your first week" is now "Plan your arrival week", in Getting around. The phone number task is in Community and essentials. A "Get home insurance (assurance habitation)" task appears in Stage 3 once housing is secured.

**Guides (fix 19)**
- Every guide has real steps (or a checklist). "Plan your arrival week" covers accommodation, phone number, the university welcome desk, a transport pass and the bank.
- "TaupeFR doesn't recommend or partner with any provider" is removed everywhere.
- Commercial choices (SIM, bank, money transfer, home insurance, housing platforms, guarantor services) get an "Our picks for you" block: 2–3 real, well-known providers with "Best for" labels, a route to compare all options, the disclosure "Some links may be partner links. We only recommend what fits your situation." and the label "Prototype: example recommendations, no partnerships yet." Non-commercial tasks get no provider section. Picks live in `app/content/picks.ts`; links in `sources.ts`, all "Last checked: to be confirmed". There are no partnerships yet.

**Community and essentials (fix 20)**
- Sample tasks, labelled "Sample, for demonstration": Stages 1–2 "Connect with students heading to Bordeaux"; Stage 3 "Get essentials from students leaving Bordeaux"; Stage 4 "Join student groups" (replaces the separate association and language exchange tasks); Stage 5 "Pass on your items to new students" and "Become a guide for newcomers".
- One sidebar link, "Student community", opens a single community and marketplace page (sample content, labelled). The separate marketplace screen is merged into it.

## 29 Nov 2026 (round 2): one place for the situation (Emmanuel)

**"My journey" sidebar (fixes 10 and 12)**
- The sidebar is the one place for the student's situation. At the top, "My journey" lists their milestones with a status: Admission (Accepted ✓), Visa (Received ✓ / Waiting / Not started / Not sure yet; hidden when no visa is needed), Housing (Secured ✓ / Temporary / None yet), Travel (Booked ✓ / Not yet), Arrival (Arrived ✓ / In France / Not yet). Once in Bordeaux it adds First days and Settled, because those milestones move Stages 3 → 4 → 5.
- A milestone that isn't done has a small action: "I've applied", "I've got my visa", "I've secured a place", "I've booked my travel", "I've arrived", "My first days are done", "I feel settled". Each asks for confirmation first; "Not yet" changes nothing. "I've booked my travel" follows the profile rule: only once the visa is sorted.
- Below: "Now · Stage X of 5", this stage's umbrellas with counts, and "Stages 1 to X completed". Future stages are never listed.
- On phones the sidebar becomes a top bar with a collapsible "My journey".
- The dashboard's main area shows only the next step and the task umbrellas. The "Your situation" and "Has something changed?" cards are gone. When every task in the stage is done, the next step card offers the suggested milestone (for example "I've arrived").

**Arrival (fix 13)**
- "Have you arrived in France?" and "Have you arrived in Bordeaux?" are replaced in the interface by one "I've arrived" action that asks "Where are you now?": "In Bordeaux" / "In France, not Bordeaux yet". The engine's two arrival milestones are unchanged underneath.
- The Stage 2 task is now "Book your travel to Bordeaux", matching the profile wording.

**Update my situation (fix 11)**
- It no longer restarts the sign-up questions. It opens an edit panel with every answer on one screen, pre-filled, as rows of option buttons. The same rules as sign-up decide which rows show (visa status only when a visa is needed; travel hidden until the visa is received, and in Bordeaux).
- A live line previews the result: "Your plan: Stage X · <name>", plus "housing moves to the top" when there's no housing.
- "Cancel" or "Save changes". After saving, a short message says what changed, for example "You're now in Stage 3 · Arriving in Bordeaux · 4 new tasks".
- The sign-up questions are only for first-time students. Demo "Reset" still returns a sample student to the start.

## 29 Nov 2026: review fixes after the full redesign preview (Emmanuel)

Emmanuel reviewed PRs 2–8 in the preview and asked for 9 fixes in one PR on top of PR 8.

**Profile**
- "Have you booked your travel to Bordeaux?" is only asked when the student has their visa or doesn't need one. It's skipped when the visa isn't started, is pending, or the student isn't sure; travel then counts as not booked. The step counter counts only the questions the student sees. Rule: `asksTravel` in `app/lib/situation.ts`.
- Helper: "For example, your flight or train ticket. This helps us show what to prepare before you leave." Options: "Yes, it's booked" / "Not yet". The matching milestone question uses the same words.

**Housing wording**
- No more "TaupeFR doesn't list homes" / "doesn't list, check or rent homes". Positive wording instead: task "Find your home: where to look"; intro "We'll show you where to look and help you prepare your application."
- One small line, only next to the platform links: "You apply directly with each platform or landlord. TaupeFR isn't the landlord or guarantor."

**Housing guide**
- "Your best places to search": six real platforms (CROUS, Studapart, HousingAnywhere, ImmoJeune, La Carte des Colocs, Leboncoin), each with a "Best for" label. Platforms that work from abroad come first for students not yet in Bordeaux. Links live in `app/content/sources.ts` and stay "Last checked: to be confirmed". The "Best for" labels are our description, not an endorsement or partnership.
- A rental file checklist the student can tick (not saved), and five "Signs of a housing scam".
- One concept card: "Coming with partners: homes from partner platforms, matched to your budget and arrival date. (Concept, not live yet.)" No listings, real or fake.

**Dashboard**
- The name is capitalised ("Hi Janet") and the greeting shows once, on the dashboard only.
- One highlighted "Your next step" card: title, time estimate, where it's done, one-line why, "Start this step". Every task now has a rough `time` and `where` (estimates, written as "About …").
- Tasks are grouped under topic umbrellas: Housing, Visa and papers, Health, Money, Getting around, Daily life. Only umbrellas with tasks in the current stage (plus Housing once secured, on the map) appear. Umbrellas are display only: the stage engine is unchanged.
- Each row has a tick circle (ticks, crosses out, updates counts, with Undo) and opens the guide when clicked. A task tied to a milestone still asks its question instead of ticking. Each umbrella shows 3 rows, then "+ See all".
- The left sidebar is now a progress map of this stage's umbrellas with their status (✓ Done / Secured / "1 of 3"), the current one highlighted, and one line "Stages 1 to X completed". Future stages are never listed. On phones the map sits under the next step card.
- Removed duplicates: the sidebar progress box and the stage progress card, the second Ask Taupe button ("Need help?"), the "Useful links" card and the "Last checked" lines on the dashboard (they stay inside the guides). The Done list is replaced by crossed-out rows.
- All milestone questions (including housing ones and the "ready to move on" suggestion) sit in one compact "Has something changed?" card.

## 23 Nov 2026: redesign plan approved (Emmanuel)

**Scope and process**
- Build the stage-based redesign described in `docs/PRODUCT_PLAN.md` (v2) and `docs/REDESIGN_BRIEF.md`, inside the existing project. Don't rebuild from scratch.
- Work in 8 small pull requests, in the order in `docs/STATUS.md`. Send each summary with screenshots and wait for Emmanuel's OK before the next.
- Never deploy. Don't touch the Netlify adapter or any hosting or deploy config until Emmanuel has checked how publishing works.

**Stage rules**
- Anyone already in France but not yet in Bordeaux is in Stage 2 (Getting ready to travel), whatever their visa status.
- Students who answer "In Bordeaux" get a follow-up, "How long have you been in Bordeaux?" (Just arrived / I've been here a while), so they can start at Stage 3 or 4.
- Visa "applied" is recorded when the student confirms they've submitted their application. It doesn't change the stage.
- "Do you feel settled?" is not asked at sign-up. It's suggested once Stage 4's routine tasks are done, and is always available in "Update my situation".

**Profile**
- Six situation questions as in the plan, plus an optional first name for the "Hi [name]" welcome (otherwise "Hi there").

**Progress and housing**
- Housing tasks count toward progress only in Stage 1. In Stages 2 to 5 they sit in their own housing block and don't count.
- Remove the sample homes and the fake map. Keep housing guidance with links to the real platforms (TaupeFR never lists housing).

**Tasks**
- CVEC (student life fee) goes in Stage 2, hedged ("if it applies to you"). Emmanuel asked for Stage 1 or 2. The official site (cvec.etudiant.gouv.fr, read 23 Nov 2026) says the certificate must be shown at enrolment, payment can be made online, and it advises paying close to your actual enrolment. It also says some students are exempt but still need the certificate. That fits Stage 2 better than Stage 1. Link still needs Emmanuel to check.

**Content and links**
- Every official link lives in `app/content/sources.ts`. Each one shows "Last checked: to be confirmed" until Emmanuel confirms the link and date himself.

**Saving**
- Profile and progress are saved in the browser so a refresh keeps them. Demo mode has a "Reset" button.

**Demo mode and test students**
- Use the five test students from the brief, which cover all five stages:
  1. Admission, still outside France, needs a visa, no housing: Stage 1, strong housing block.
  2. Visa received, preparing to travel, housing secured: Stage 2, no housing block.
  3. Just arrived in Bordeaux, temporary place: Stage 3, soft housing block.
  4. In Bordeaux for a while, first days done, no accommodation: Stage 4, strong housing block at the top.
  5. Several tasks done, confirmed "I feel settled", housing secured: Stage 5, no housing block, Done list visible.
- Add a sixth demo student, "Ben": outside France, not sure whether a visa is needed, no housing (Stage 1, with "Check whether you need a visa" first).

**Docs**
- `docs/REDESIGN_BRIEF.md` and `docs/PRODUCT_PLAN.md` are committed to the repo, with the original handover pack in `docs/handover/` kept separate as background.

## Earlier (from the handover pack)

- TaupeFR is a guidance layer, not a housing provider, guarantor or replacement for official services. See `docs/handover/PRODUCT_AND_BUSINESS_RULES.md`.
- Business model ideas (partnerships, referrals, marketplace fees, premium help) are hypotheses, never presented as signed or earning.
