# Roadmap: portfolio-2

## Milestones

- 🚧 **v1.2 — Boot, Chrome & Folders** — Phases 1-5 (in progress)
- ✅ **v1.0 — Portfolio build from MockupSpec** — Phases 1-8 (shipped 2026-10-19)
- ✅ **v1.1 — Editorial Refresh** — Phases 1-4 (shipped 2026-10-20)

## Milestone v1.2 — Boot, Chrome & Folders

**Overview.** Five owner-run corrections to the shipped site, ordered by blast radius. Two are
behaviour (the boot sequence must run every visit and actually preload; the nav must visibly collapse
and expand), one is copy and chrome (the section eyebrows go, the Projects heading is inverted in
pt-BR), and two are new visual work (one continuous pointer light across Hero + Sobre, and the project
cards rebuilt as stacking folders). Every item applies to desktop **and** mobile.

The folder card is decided by the owner's reference: a folder body with a raised tab on its top edge
carrying the card's label, the cards stacking so each successive folder sits over the last. The rest of
the milestone changes no visual language — it removes a line, reorders two words, and makes two
existing animations actually animate.

**Order.** Boot first (it gates the first paint every other change is judged against) → copy (it
touches every section component) → nav → pointer light → folder cards (the largest piece, and the one
that rewrites a card's anatomy).

| # | Phase | Requirements | Depends on |
|---|-------|--------------|------------|
| 1 | Boot on Every Visit | V12-BOOT-01…03 | — |
| 2 | Section Chrome & Copy | V12-COPY-01…03 | 1 |
| 3 | Nav Collapse & Expand | V12-NAV-01…02 | 2 |
| 4 | One Pointer Light | V12-LIGHT-01…02 | 2 |
| 5 | Folder-Tab Cards | V12-FOLDER-01…04 | 4 |

**Phase checklist**

- [x] Phase 1: Boot on Every Visit — 2/2 plans, verified 2026-11-02
- [x] Phase 2: Section Chrome & Copy — 1/1 plan, verified 2026-11-02
- [x] Phase 3: Nav Collapse & Expand — 1/1 plan, verified 2026-11-02
- [ ] Phase 4: One Pointer Light
- [x] Phase 5: Folder-Tab Cards — 1/1 plan, verified 2026-11-02

### Phase 1: Boot on Every Visit

**Status:** Complete (2/2 plans, verified 2026-11-02 — `01-VERIFICATION.md`)

**Goal**: The loading screen and the entrance choreography run on **every** page load, and the loader's hold is a real preload — the animations the entrance plays are ready before it lifts — rather than a timer.
**Why**: The boot fires once and then remembers, so a returning visitor gets a page already settled. The owner wants the preload and the entrance to be the standard experience: the loader exists so the site's animations are preloaded, and it must appear every time.
**Depends on**: Nothing (first phase)
**Requirements**: V12-BOOT-01, V12-BOOT-02, V12-BOOT-03
**Deliverable**: The first-visit session gate (`use-first-visit`, `use-first-visit-sync` and its storage key) stops gating the boot; the entrance screen holds on a readiness set (web fonts resolved, the hero's layers painted, the motion provider mounted) with a bounded ceiling so a slow asset cannot trap the page; the entrance choreography replays on every load.
**Success criteria** (what must be TRUE):

  1. Two reloads in the same browser context both show the loading screen — the second is not skipped, and nothing is read from or written to storage to decide it.
  2. The hold is gated on readiness, not on a constant: with the network throttled the screen stays up longer, and it always lifts by the bounded ceiling.
  3. `prefers-reduced-motion: reduce` still reaches the page without a choreography and without a hold.
  4. The canonical gate is green (`tsc`, `lint`, `build`, `probe`), and the byte line is unchanged.

**Plans:** 2/2 plans complete

- [x] 01-01 — the gate plays every load; the hold is a readiness wait with a ceiling
- [x] 01-02 — the committed boot reader and the five rendered runs

---

### Phase 2: Section Chrome & Copy

**Status:** Complete (1/1 plan, verified 2026-11-02 — `02-VERIFICATION.md`)

**Goal**: The sections lose their number-and-name eyebrows, and the pt-BR Projects heading reads "Projetos selecionados" in that order.
**Why**: The owner reads the eyebrows as redundant subtitles above an already-named section, and the pt-BR Projects heading is inverted — "Selecionados" carries the display line and "Projetos" the serif accent, which reads in the wrong order. English already carries the right order.
**Depends on**: Phase 1
**Requirements**: V12-COPY-01, V12-COPY-02, V12-COPY-03
**Deliverable**: The eyebrow `<p>` is removed from Skills, Projects, Experiência and Contato — and from Sobre, which carried one too (ledger corrected at execution: `about.tsx` rendered `01 — sobre`) — with its message keys and the per-section `EYEBROW_SEPARATOR` constant; the section indices survive wherever the spec still needs them. `projects.heading` / `headingAccent` swap so pt-BR reads "Projetos" + "selecionados" while English keeps "Selected" + "Projects".
**Success criteria** (what must be TRUE):

  1. No section renders an eyebrow line; the page carries zero `NN — name` strings in either locale.
  2. Every section still has exactly one heading, and each heading keeps the `id` the nav's anchor focus targets.
  3. The pt-BR Projects heading renders "Projetos" before "selecionados"; the English one is unchanged.
  4. The canonical gate is green and `docs/mockup-spec.json` matches the shipped rows.

**Plans:** 1/1 plan complete

- [x] 02-01 — the eyebrow leaves all five sections; the pt-BR heading reads in order

---

### Phase 3: Nav Collapse & Expand

**Status:** Complete (1/1 plan, verified 2026-11-02 — `03-VERIFICATION.md`)

**Goal**: The header pill's width animates between the expanded and docked widths in both directions — visibly shrinking on the way down and expanding on the way back.
**Why**: The morph is declared as a CSS `width` transition and the pill still snapped. Measured at execution: the down crossing stepped because `fitPill`'s measured width landed in the same frame as the attribute flip, and the up crossing stepped because the expanded end was `auto`, whose resolved size comes back from the element's own animating used width — keyword interpolation alone left the up crossing finishing in ~48ms while the down crossing produced 22 widths. The owner likes the capsule and wants the width to read as the same gesture.
**Depends on**: Phase 2
**Requirements**: V12-NAV-01, V12-NAV-02
**Deliverable**: Both widths are known when the transition starts — shipped as **declared** ends: `[data-dock-nav]` carries `width: max-content` for the expanded state and `interpolate-size: allow-keywords` so the keyword interpolates against the docked length (`fitPill`'s measured px / `var(--dock-width)`). The capsule keeps tracking and the magnify still suspends the transition while it runs.
**Success criteria** (what must be TRUE):

  1. Crossing 80px down and back up both interpolate: sampling the pill's width across the transition yields intermediate values, never a single step.
  2. The resting widths at both ends are unchanged from the shipped ones.
  3. Reduced motion drops the interpolation and keeps the state change instant.
  4. The canonical gate is green.

**Plans:** 1/1 plan complete

- [x] 03-01 — both ends of the width declared interpolatable; the preconditions pinned and both crossings read per frame

---

### Phase 4: One Pointer Light

**Status:** Complete (1/1 plan, verified 2026-11-02 — `04-VERIFICATION.md`)

**Goal**: The pointer-driven light that lights the hero's title also lights Sobre, as one continuous field across the two dark shells.
**Why**: Hero and Sobre share the same background and read as one surface; the effect stopping at the boundary is the only thing that separates them. It is a pointer effect only — the rest of the entrance choreography stays per-section.; measured at execution: the wash's centre already tracked the pointer 1:1, and what stopped was the *gate*, which asked whether the pointer was inside the hero `<section>`. It now asks whether it is inside the one `data-light-pair` container around the two shells — 28 of 36 sampled steps unlit before, 0 after — and the handoff's band of body background resolves to that container, so the light cannot blink in it.
**Depends on**: Phase 2
**Requirements**: V12-LIGHT-01, V12-LIGHT-02
**Deliverable**: The tracked element spans both shells (or the field is mounted once over the pair), so the gradient follows the pointer across the boundary with no seam, no second listener and no reset at the edge. Touch and reduced motion keep their fallbacks.
**Success criteria** (what must be TRUE):

  1. A pointer path that crosses from the hero into Sobre yields one continuous light: no visible jump, dip or restart at the boundary.
  2. One listener, one mount — the effect is not duplicated per section.
  3. Reduced motion still paints the resting treatment, and no pointer listener is attached there.
  4. The canonical gate is green.

**Plans:** 1/1 plan complete

- [x] 04-01 — the pair declared once, the gate widened to it, the crossing read per pointer step

---

### Phase 5: Folder-Tab Cards

**Status:** Complete (1/1 plan, verified 2026-11-02 — `05-VERIFICATION.md`)

**Goal**: Each project card reads as a folder — a body with a raised tab on its top edge carrying the card's own label — and the folders stack one over the other as the section scrolls.
**Why**: The section's icon is a folder and the stack already behaves like one; the reference shows labelled tabs with each folder's tab visible above the body beneath it. This is the milestone's one new visual language.
**Depends on**: Phase 4
**Requirements**: V12-FOLDER-01, V12-FOLDER-02, V12-FOLDER-03, V12-FOLDER-04
**Deliverable**: The card primitive gains a tab: a raised, rounded shoulder on the top edge carrying the card's number and its name, with the body below it; the stacking offsets move to the tab's height so each tab stays visible above the folder in front; each card keeps its four palette variants, its image slot, its pill row and its link. Desktop and mobile both.
**Success criteria** (what must be TRUE):

  1. Every card renders a tab above its body, with the card's label inside it, and no card's tab is covered by the card in front at rest.
  2. The stack still pins and overlaps exactly as it does today (offsets, z-order, reduced-motion fallback intact).
  3. The four variants keep their surface, title and body contrast pairs, and the cream variants stay readable.
  4. The card remains one link target with one visible affordance; no new focusable node is added.
  5. The canonical gate is green, and the rendered read confirms the tab and the stack at 1440 and at 390.

**Plans:** 1/1 plan complete

- [x] 05-01 — each card is a folder; the tabs stay visible at 1440 and at 390

---

## Phases

<details>
<summary>✅ v1.0 — Portfolio build from MockupSpec (Phases 1-8) — SHIPPED 2026-10-19</summary>

- [x] Phase 1: Foundation (5/5 plans) — completed 2026-10-17
- [x] Phase 2: Typed Data Layer & API Contract (5/5 plans) — completed 2026-10-17
- [x] Phase 3: Motion Scaffold & Reveal Primitives (5/5 plans) — completed 2026-10-17
- [x] Phase 4: Hero & Sobre (7/7 plans) — completed 2026-10-18
- [x] Phase 5: Skills (5/5 plans) — completed 2026-10-18
- [x] Phase 6: Projects, Experience, Contact & Footer (5/5 plans) — completed 2026-10-18
- [x] Phase 7: Header, i18n & Metadata (5/5 plans) — completed 2026-10-19
- [x] Phase 8: Motion Polish, Cursor, Fallbacks & Performance (6/6 plans) — completed 2026-10-19

Full phase detail, decisions and technical debt: `.planning/milestones/v1.0-ROADMAP.md`.
Requirement outcomes: `.planning/milestones/v1.0-REQUIREMENTS.md`.

</details>

<details>
<summary>✅ v1.1 — Editorial Refresh (Phases 1-4) — SHIPPED 2026-10-20</summary>

- [x] Phase 1: Experience Data Model & Logo Assets (2/2 plans) — completed 2026-10-20
- [x] Phase 2: Hero Identity & Section Heights (1/1 plan) — completed 2026-10-20
- [x] Phase 3: Horizontal Experiência (4/4 plans) — completed 2026-10-20
- [x] Phase 4: Glass Chrome (4/4 plans) — completed 2026-10-20

**Shipped:** `roles[]` per company with derived spans and durations and six local logo marks; the hero
at the editorial display scale in one viewport with a separated three-layer colour treatment;
Contato and the footer sized to content; a pinned horizontal seven-card Experiência with its dates on
the rail and a real reading list under reduce and below `md`; one glass recipe serving an expanded
labelled pill and a six-icon dock, with a capsule bound to the active **section** and one
proximity-magnify model in both states.

- 16/16 V2 requirements delivered on evidence (phase probe clause + rendered read).
- Gate: `✓ all 37 probes passed`, byte line `61378 / 61440 / 62` — **unmoved across all four phases**.
- Full phase detail, decisions and technical debt: `.planning/milestones/v1.1-ROADMAP.md`.
- Requirement outcomes: `.planning/milestones/v1.1-REQUIREMENTS.md`.
- Audit: `.planning/milestones/v1.1-MILESTONE-AUDIT.md` (`status: tech_debt`).

</details>

## Milestone Audit Disposition — v1.1

**v1.1 closed under an accepted-debt override.** The milestone audit
(`.planning/milestones/v1.1-MILESTONE-AUDIT.md`, head `bb551f8`) returned **`tech_debt`**, not
`passed`. It found **16 of 16** requirements delivered, all four phases verifying on measurement,
12 cross-phase connections with 11 WIRED and 1 ORPHANED, and a green canonical gate at 37 probes from
a removed build. What kept it out of `passed` is residue, not breakage: one phase's verification is
deferred on a perceptual item, and two debts were recorded nowhere.

**The user was unavailable at close time, and the autonomous run's objective authorized the lifecycle
step.** The orchestrator therefore took the **"continue anyway / accept the debt"** route. The debt is
**accepted and recorded, not hidden**, and this is the record.

**Accepted debt (resume commands in `STATE.md` → `## Deferred Verification`):**

1. **Phase 4 verification deferred (`human_needed`).** 8/8 criteria verified programmatically on a
   production build; one perceptual item remains — whether the glass pill's blur is *perceived* over
   moving content. Resume: `/gsd-verify-work 4`.
2. **Hero base layer contrast** — `text-tertiary/50` measures **1.76:1** at rest (mid 3.76:1, core
   19:1, reduce path 19:1), below the 3:1 large-text floor. A recorded owner decision under **D-03**:
   SC2 asks the layers be *distinct*, which they are, and changing the alpha is a design call.
   Owner's call to keep or raise (`WINDOWS.md` entry 27's sibling decision).
3. **Probe-only helpers** — `companySpan`, `formatCompanyDuration` and `formatCompanyPeriod` have no
   `src/` consumer; only `scripts/probe/phase-01-experience.ts` calls them. By design (v2 proposal row
   29: no company total is printed). `WINDOWS.md` entry 28.
4. **Hero display floor shipped at `44px`** where the delta said `48px`. **No phase recorded this.**
   Impact confined below ~545px; 390 and 360 were measured wrapping to two lines with no clipping, so
   nothing breaks. Now recorded: `WINDOWS.md` entry 27.
5. **Ledger drift — repaired at this close.** `REQUIREMENTS.md`'s corrupted first line, its four
   Phase-2 rows still reading `Pending`, `ROADMAP.md`'s `Plans: TBD` line, a YAML syntax error that
   made `04-VERIFICATION.md` unparseable, and a `WINDOWS.md` register that v1.1 never wrote to. See
   `## Bookkeeping Repairs — v1.1` below.
6. **Accepted falsifications** — card **`540px`** (correct: `612` would leave no peek, breaking the
   two-per-viewport rule) and travel **`2.40`** viewports (2.33 measured against the proposal's
   `2.4–2.8` band — a taste call, the formula is implemented as written). Two others were real bugs and
   are **fixed**: a probe pin defect, and the pre-existing active-section division bug that made
   `projetos` and `experiencia` unreachable.

**Carried v1.0 debt is not re-litigated and is unchanged:** `WINDOWS.md` entries 2, 3, 4, 15 and 19;
the Lighthouse LCP (3906.6 ms) and handoff frame delta (30.81 ms) that `phase-08-perf` still prints;
`email.copy` (POLISH-04). None is a v1.1 regression.

## Bookkeeping Repairs — v1.1

Repaired in commit `4c771a2` (`docs(v1.1): repair the requirement ledger, the phase-2 plan line and the
windows register`), before the archive was taken so that the archived copies are clean:

| Defect | Repair |
|--------|--------|
| `REQUIREMENTS.md` line 1 carried a corrupted tabular fragment (`\| V2-EXP-04 \| Phase 3 \| Complete \|\| …`) before the H1 | fragment deleted; the H1 is now line 1 |
| The four Phase-2 traceability rows still read `Pending` although `02-VERIFICATION.md` passed 7/7 | marked `Complete (02-01)` with the verification result AND the one honest caveat (the 44px floor, `WINDOWS.md` 27) |
| `ROADMAP.md:84` read `**Plans:** TBD` under a 1/1-complete phase | `1/1 plan complete` plus the plan line |
| `04-VERIFICATION.md` frontmatter was unparseable YAML (`inline ""` inside a double-quoted scalar), so `init.manager` reported `verification_status: unparseable` | quoted literal replaced with `inline style empty`; the file now parses and reports `human_needed` |
| `WINDOWS.md` was untouched by v1.1 (5 open, all carried from v1.0) — the two v1.1 debts were in no register | entries **27** and **28** added, `open_count` 5 → 7, `total_count` 26 → 28, table + JSON mirror + frontmatter reconciled |
| `ROADMAP.md` had no versioned milestone heading, so `milestone complete` refused to scope the phase window | a versioned milestone heading now opens the phase section |

**Nothing was waived.** All seven open `WINDOWS.md` entries are genuine open items, so `/gsd-ship`
still blocks at `open_count > 0`. Waiver is an owner decision and the owner was unavailable; the
orchestrator recorded instead of suppressing.

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Experience Data Model & Logo Assets | 2/2 | Complete | 2026-10-20 |
| 2. Hero Identity & Section Heights | 1/1 | Complete | 2026-10-20 |
| 3. Horizontal Experiência | 4/4 | Complete | 2026-10-20 |
| 4. Glass Chrome | 4/4 | Complete (verification deferred — `human_needed`) | 2026-10-20 |

## Milestone Audit Disposition — v1.0

**v1.0 closed under an accepted-gaps override.** The milestone audit
(`.planning/milestones/v1.0-MILESTONE-AUDIT.md`, head `39f0c19`) returned **`gaps_found`**, not
`passed`: 56 of 59 v1 requirements wired, 2 partial, 1 failed. The user was unavailable at close
time, and the autonomous run's objective authorized the lifecycle step, so the orchestrator took the
**"accept gaps"** route — the gaps are **accepted and recorded, not hidden**.

**Accepted gaps (resume commands in `STATE.md` → `## Deferred Verification`):**

1. **Phase 8 criterion 8 / QUALITY-06 — FAILED.** Lighthouse LCP 3906.6 / 3875.7 ms simulated and
   2471.3 ms devtools against the < 2.0 s target; handoff mean frame delta 30.81 ms (~32 fps) against
   the ~60 fps target, worst seam 16.6 fps. Resume: `/gsd-plan-phase 8 --gaps`.
2. **Phase 8 criterion 2 / CURSOR-02 — PARTIAL.** The green-background inversion is a `backstop`
   (~1.26:1 difference-blend crossover); the `elementFromPoint` fallback is unexercisable in
   Chromium.
3. **SEO-01 — PARTIAL.** The per-locale documents verify; the OG image route 500s on this Windows
   host (`WINDOWS.md` entry 19).
4. **Deferred phase verifications** for v1.0 phases 1, 2, 4, 6, 7 and 8 — see `STATE.md`.
5. **Accepted debt:** card 04's zero sticky travel, `WINDOWS.md` entries 2/3/4/15/19, and
   `email.copy` (POLISH-04, a v2 requirement).

The v1.0 phase detail, decisions and technical debt live in
`.planning/milestones/v1.0-ROADMAP.md`; the requirement outcomes in
`.planning/milestones/v1.0-REQUIREMENTS.md`.
