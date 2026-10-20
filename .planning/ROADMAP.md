# Roadmap: portfolio-2

## Overview

Milestone **v1.1 — Editorial Refresh** implements the approved v2 design. The v1.0 build shipped a
working seven-section scroll-driven portfolio, but the owner reviewed it against the mockup and the
identity that emerged later in the build, and asked for a focused set of corrections: the experience
timeline becomes horizontal, the header becomes a glass Dynamic-Island-style dock, the hero aligns
with the editorial type language, and the closing sections stop taking a full viewport.

The design is already **decided and prototyped** — `mockups/Portfólio — Matheus de Sousa v2 (hero +
experiência horizontal).html` is the visual reference and `docs/v2-proposal-hero-experience.md` holds
the 45 spec deltas with their rationale. This milestone implements those deltas in the real app; it
does not re-litigate the design.

The work is ordered by dependency: the data layer learns to express multiple roles per company
(required before the horizontal timeline can render them) → the hero and the section heights → the
horizontal timeline → the chrome. Every phase ends with the page still shipping.

## Milestones

- ✅ **v1.0 — Portfolio build from MockupSpec** — Phases 1-8 (shipped 2026-10-19)
- 🚧 **v1.1 — Editorial Refresh** — Phases 1-4 (in progress)

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Experience Data Model & Logo Assets** - `roles[]` per company, derived company dates and durations, and the six local logo assets wired through `companyLogoUrl`
- [x] **Phase 2: Hero Identity & Section Heights** - The hero name at the larger editorial scale with its colour layers, and Contato + footer sized to their content (completed 2026-10-20)
- [x] **Phase 3: Horizontal Experiência** - The pinned horizontal timeline: seven cards, two per viewport, chronological, dates on the rail, company logos (completed 2026-10-20)
- [x] **Phase 4: Glass Chrome** - The expanded nav and the Dynamic-Island dock sharing one glass language, with icon, magnify and gap-growth behaviour

## Phase Details

### Phase 1: Experience Data Model & Logo Assets

**Goal**: The data layer can express any number of roles inside one company, derives every company's span and duration from those roles, and every company carries a local logo path.
**Why**: The horizontal timeline renders one card per **role**, and ABDOU alone has two. The current `Experience` shape hardcodes exactly one role plus a single optional `sub`, so it cannot represent the LinkedIn truth (an intern role Jul 2023 – Sep 2024, then a full-stack role Sep 2024 – Sep 2025, company total 2 yrs 3 mos) without lying about the periods. Every rendering decision downstream depends on this being right first.
**Depends on**: Nothing (first phase)
**Requirements**: V2-DATA-01, V2-DATA-02, V2-DATA-03
**Deliverable**: `Experience.roles[]` replaces `role` + `sub`; company `startDate` / `endDate` / duration become **derived** (earliest role start, latest role end, inclusive-month duration) rather than stored prose; `companyLogoUrl` points at `public/logos/{ciandt,8figure,vello,ifsp,industrial-service,abdou}.jpg`; the mock data, the type contract and the accessors move together.
**Spec keys**: `data.experiences.items[]`, `data.experiences.items[3].sub`, `meta.role`, the v2 proposal's data-model delta row
**Success Criteria** (what must be TRUE):

  1. `Experience` exposes a `roles[]` array and no longer carries a singular `role` or a `sub` slot; TypeScript rejects a company with zero roles.
  2. The six companies flatten to exactly **seven** roles, in the chronological order the timeline expects.
  3. ABDOU's two roles carry their own real periods (Jul 2023 – Sep 2024 and Sep 2024 – Sep 2025) and the company resolves to one span, Jul 2023 – Sep 2025, with a duration of 2 yrs 3 mos derived inclusive — never typed by hand.
  4. Every company's `companyLogoUrl` resolves to an existing file under `public/logos/`.
  5. `tsc --noEmit`, `next lint`, `next build` and `npm run probe` all pass.

**Plans:** 2/2 plans complete

Plans:
**Wave 1**
- [x] 01-01-PLAN.md — New role-based contract, the seven roles, the spec sync, derived dates and the phase probe — `01-01-SUMMARY.md`

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 01-02-PLAN.md — The seven-role flattening order, its evidence and the canonical gate

---

### Phase 2: Hero Identity & Section Heights

**Goal**: The hero reads as the same editorial family as the six sections below it, and the closing sections stop occupying a full viewport.
**Why**: The hero was built before the identity crystallised. Every other section opens with an eyebrow and a display heading; the hero's name is comparatively small and its colour layering is barely visible at rest. Separately, Contato and the footer are forced to `min-h-svh`, so the page ends with two near-empty screens.
**Depends on**: Phase 1
**Requirements**: V2-HERO-01, V2-HERO-02, V2-LAYOUT-01, V2-LAYOUT-02
**Deliverable**: The hero title enlarged to the editorial display scale with a clearly separated three-layer colour treatment and **no eyebrow**; the hero shell held to exactly one viewport; Contato and the footer released from `min-h-svh` and sized to their content plus padding.
**Spec keys**: `sections[hero]`, `sections[contato]`, `sections[footer]`, `meta.role`
**Success Criteria** (what must be TRUE):

  1. The hero name renders at the larger display scale on one line at ≥1200px and dominates the frame (roughly 65–75% of the viewport width at 1440).
  2. The three flashlight layers are visibly distinct at rest — the base clearly deeper than the mid, the core cream — with no change to the pointer behaviour.
  3. There is no eyebrow above the hero title.
  4. `#top` measures exactly `100svh`; Sobre begins at the fold.
  5. Contato and the footer each render at their content height, with no `min-h-svh`, and the footer's line row stays intact.

**Plans:** 1/1 plan complete

Plans:
- [x] 02-01-PLAN.md — The editorial hero scale with its three colour layers, the one-viewport hero shell, and Contato + footer released from `min-h-svh` — `02-01-SUMMARY.md`

---

### Phase 3: Horizontal Experiência

**Goal**: The experience timeline becomes a pinned horizontal track — seven role cards travelling sideways under normal vertical scroll, with the dates living on the timeline itself.
**Why**: Experiência is currently the least interactive section on the page: it reads, it doesn't perform. A pinned horizontal track turns a list into a scene, which is the language the rest of the site already speaks. It also fixes the crowded vertical timeline and gives the company marks somewhere to belong.
**Depends on**: Phase 1
**Requirements**: V2-EXP-01, V2-EXP-02, V2-EXP-03, V2-EXP-04, V2-EXP-05
**Deliverable**: A sticky wrapper whose scroll progress translates the track; seven role cards, two visible per viewport, **chronological (oldest → newest)**; no card chrome; a static rail carrying the seven dates in one `MMM YYYY – MMM YYYY` grammar; per-role durations; the six official logos as borderless marks on both the cards and the rail chips; the two adjacent ABDOU cards distinguishable only by their repeated logo; and a real vertical-list fallback under reduced motion and below `md`.
**Spec keys**: `sections[experiencia]`, `animations[experience.timelineFill]`, `components.timelineNode`, `interactionArchitecture.sectionHandoff.transitions[4]`
**Success Criteria** (what must be TRUE):

  1. Scrolling vertically through the section translates the card track horizontally, bidirectionally, with the heading staying put.
  2. Exactly two cards are fully visible at a time at 1440px, and the other five are reachable.
  3. The seven dates on the rail all read `MMM YYYY – MMM YYYY` with `ATUAL` for the open end; none is year-only or month-only.
  4. Every card carries its company's real logo, borderless, and every card shows its derived duration.
  5. The cards read oldest → newest, ending on the current role, and the two ABDOU roles are adjacent with the same mark.
  6. Under `prefers-reduced-motion` and below `md`, the section renders as a vertical list with the same dates and durations — a real reading path, not hidden content.
  7. The `<ol>` remains the accessible content (the rail, chips and counter are `aria-hidden`), and the page never scrolls horizontally.
  8. The page does not jump from Experiência to Contato before the section has been scrolled through.

**Plans:** 4/4 plans complete in 4 waves

Plans:
**Wave 1**
- [x] 03-01-PLAN.md — the tracer: the sticky stage, the translating seven-card track, the rail, the reading list, the phase probe and the spec rows the change makes true

**Wave 2** *(blocked on Wave 1)*
- [x] 03-02-PLAN.md — the borderless marks, the typographic card, the period-and-duration line and the two-per-viewport geometry

**Wave 3** *(blocked on Wave 2)*
- [x] 03-03-PLAN.md — the accessible ordered list, the completed reduced-motion and below-`md` fallback, and the handoff that must not fire early

**Wave 4** *(blocked on Wave 3)*
- [x] 03-04-PLAN.md — the canonical six-command gate and the rendered evidence for all eight criteria

---

### Phase 4: Glass Chrome

**Goal**: The header's two states share one glass language — an expanded labelled nav and a compact Dynamic-Island-style icon dock, both with proximity magnify and gap growth.
**Why**: The compact state was rebuilt as glass with six icons while the expanded one stayed a solid cream pill, so the same shape meant two different things and the 80px threshold flipped the pill's colour over an unchanged background. The dock also magnified without opening its gaps, which is the half of the macOS/Magic-UI behaviour that makes it feel alive.
**Depends on**: Phase 2
**Requirements**: V2-NAV-01, V2-NAV-02, V2-NAV-03, V2-NAV-04
**Deliverable**: A shared glass recipe on both pills (blur, saturate, inset highlight, lift shadow, no border); the expanded pill dark glass with cream labels and an active capsule that never moves on hover (hover is a label tint); the compact pill as a six-icon dock with a sliding active capsule, a below-pill tooltip, the CV target inside, and the progress bar retired; one proximity-magnify model in both states that grows each item's box so the row widens and the gaps open.
**Spec keys**: `components.header.top`, `components.header.docked`, `interactionArchitecture.stateTransitions.dockMorph`, `components.header.top.navPill.behaviour`
**Success Criteria** (what must be TRUE):

  1. Both pills use the same glass recipe and show zero `border-width`; content behind each is visibly blurred.
  2. The active capsule marks the **current section** in both states and does not move when the pointer enters a different item; hovering instead tints that label to full cream.
  3. The compact pill shows six icons — one per anchored section — with `aria-current` on the active one, a tooltip on hover/focus, and no progress bar.
  4. Hovering magnifies the pointed-at item **and widens the row**: the pill's width and the gaps beside the pointer both grow measurably, then settle back on leave.
  5. The model is identical in both states (base 1, +0.35 at the pointer, 100px radius, lerped), and the item under the pointer is what grows.
  6. The `ms` logo and the language toggle do not move while the nav magnifies.
  7. Under reduced motion there is no magnification, no gap growth and no morph animation, while the capsule still tracks the active section and every icon still navigates.
  8. The page surface probe tuple stays `0/0/0/0` and the six `[data-nav-item]` carriers survive.

**Plans:** 4 plans in 4 waves

Plans:
**Wave 1**
- [x] 04-01-PLAN.md — the tracer: the six-icon glass dock end to end, the retired progress bar, and the dock's pins

**Wave 2** *(blocked on Wave 1)*
- [x] 04-02-PLAN.md — the expanded pill's glass, the capsule that marks the section, and the label tint

**Wave 3** *(blocked on Wave 2)*
- [x] 04-03-PLAN.md — one proximity model in both states, the box writes, and the row that opens its gaps

**Wave 4** *(blocked on Wave 3)*
- [x] 04-04-PLAN.md — the accessible contract, the reduced-motion fallback, the two owed pins, the rendered evidence and the gate

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Experience Data Model & Logo Assets | 2/2 | Complete    | 2026-10-20 |
| 2. Hero Identity & Section Heights | 1/1 | Complete    | 2026-10-20 |
| 3. Horizontal Experiência | 4/4 | Complete    | 2026-10-20 |
| 4. Glass Chrome | 4/4 | Complete    | 2026-10-20 |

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
