# Milestones

## v1.1 Editorial Refresh (Shipped: 2026-10-20)

**Phases completed:** 4 phases, 11 plans, 19 tasks

**Key accomplishments:**
- `Experience` became `roles[]` — a non-empty tuple carrying seven real roles across six companies — with the company span and inclusive-month duration **derived** from those roles at render (ABDOU: Jul 2023 – Sep 2025, `2 anos 3 meses` / `2 yrs 3 mos`) and six local logo paths behind `companyLogoUrl`, no CDN and no `remotePatterns`
- One pure `flattenExperienceRoles` returns the seven roles oldest-first with `role.id` as the tiebreak, proven four ways — the exact seven-row sequence, the open CI&T end, a swapped-id fixture where the lower id wins whatever the input order, and a `JSON.stringify` purity check — with a deliberately reversed comparator observed RED before the clause was trusted
- The hero now speaks the sections' type language: one `--type-hero-display-size` computes `126.72px` for all three layers, the title measures `1030.3px` (71.5% of 1440), the base/mid/core read as three distinct weights, the shell is exactly `100svh` with zero eyebrow candidates, and Contato (`811px`) and the footer (`356px`, 3 lines) left `min-h-svh` for their content height
- Experiência became a scene: one scrubbed `ScrollTrigger` translates a seven-card track (`x 0 → −2188.22 → −2916 → 0`) under a heading that holds at `200.72px` (delta `0`), exactly two cards fully visible at 1440 with the third peeking `144px`, seven rail dates in one `MMM YYYY – MMM YYYY` grammar ending `JUN 2026 – ATUAL`, borderless marks at 46/12 on the card and 18/4 on the rail, and a real `<ol>` reading path with the same dates and durations under reduce and below `md`
- The chrome became one material: a single glass recipe (`blur(24px) saturate(1.8) brightness(1.06)`, inset highlight, lift shadow, `border-width 0px`) on the node both states share, the six-icon dock with six anchored targets, a tooltip on hover **and** focus, one `aria-current`, the CV behind a hairline, and the progress bar and its `--p` write deleted outright rather than hidden
- The capsule marks the **section**, not the pointer: one declared table (`NAV_CAPSULE_SECTION_INDEX`) feeds it, a 23-position wheel sweep produced **0** mismatches across `hero 0, sobre 0, skills 1, projetos 2, experiencia 3, contato 3`, and hovering another item changes the label's tint in 150ms instead of moving the marker — while one proximity model (`amplitude 0.35`, `radius 100`, `lift 3`) widens the pill (`349 → 395`, `438 → 487.98`) and opens its gaps (`28 → 35.09`) in both states
- The header can finally reach every section: `useActiveSection` had divided by each section's own height, so the 2869px and 3372px pinned stages could **never** be active and the capsule sat on Skills while the visitor read them; it now stores the section's share of the **band**, and the same sweep reads the spec's mapping exactly

**Known verification overrides:** 0 newly acknowledged, 0 carried forward from this milestone's close — the pre-close artifact audit reported **all artifact types clear** (15 items acknowledged at the v1.0 close are still suppressed; see `STATE.md` → `## Deferred Items`). Closeout type: **`override_closeout`** — Phase 4 reports `human_needed`, so no phase satisfies `phase_complete === true` with `verification_status === 'passed'`.

**Known Gaps / accepted technical debt (recorded, not hidden):**

- **Phase 4 verification deferred (`human_needed`).** 8/8 criteria verified programmatically on a production build; one perceptual item remains — whether the glass pill's blur is *perceived* over moving content. Resume: `/gsd-verify-work 4`.
- **Hero base layer `text-tertiary/50` = 1.76:1 at rest** (mid 3.76:1, core 19:1, reduce path 19:1), below the 3:1 large-text floor — a recorded owner decision under **D-03**, not a defect against SC2, which asks the layers be distinct.
- **Hero display floor shipped `44px`** where the delta said `48px`, unrecorded by any phase; impact confined below ~545px and nothing breaks at 390/360. Now `WINDOWS.md` entry 27.
- **Probe-only helpers** — `companySpan`, `formatCompanyDuration`, `formatCompanyPeriod` have no `src/` consumer (proposal row 29: no company total is printed); `formatCompanyPeriod` has no caller at all. Now `WINDOWS.md` entry 28.
- **Accepted falsifications** — card `540px` (correct; `612` would break the two-per-viewport rule), travel `2.40` viewports (2.33 measured, below the proposal's `2.4–2.8` band). Two others were real bugs and are **fixed**: a probe pin defect, and the pre-existing active-section division bug.
- **`WINDOWS.md` open_count 7** (2, 3, 4, 15, 19 carried from v1.0; 27 and 28 added here), none waived — `/gsd-ship` blocks until the owner decides. Carried v1.0 debt is unchanged and is not a v1.1 regression.

**Disposition:** the milestone audit returned **`tech_debt`** — 16/16 requirements delivered, 11 of 12 cross-phase connections wired, one orphaned by design, gate green at 37 probes with the byte line unmoved. **The user was unavailable** at close time and the autonomous run's objective authorized this lifecycle step, so the **autonomous orchestrator accepted the debt** rather than leaving the milestone open. See `ROADMAP.md` → `## Milestone Audit Disposition — v1.1` and `STATE.md` → `## Deferred Verification`.

**Tag:** `v1.1` (annotated) — created, **not pushed** (the user was unavailable to authorize a remote push).

---

## v1.0 Portfolio build from MockupSpec (Shipped: 2026-10-19)

**Phases completed:** 8 phases, 45 plans, 111 tasks

**Key accomplishments:**
- `cn` extended with a 13-name type-role `font-size` class group via `extendTailwindMerge({ extend })`, the 7 duplicate `cc` call sites migrated, and the byte-identical twin `src/libs/classes-combine.ts` retired — one canonical class-merge helper, type/lint gate green
- `src/globals.css` became the phase's complete token surface — 13 editorial type-role `@utility` classes with a name safelist, the 4 derived mockup colours, 6 radii, 3 shadows and 11 rhythm variables — with the duplicate font import, the self-referential font lines and the grain rule removed
- `Section` primitive owning the −56px pull-up, 56px top-only radius, surface and z-index per shell, composing the page as 7 stacked panels in spec order with the existing hero wrapped as shell 1 and mono placeholder headings in shells 2–6 plus a footer landmark
- One mounted-once server-rendered grain overlay, a dark-pinned runtime with no escape hatch, the retired broken filter component removed, and `docs/CONVENTIONS.md` recording the standard every later phase inherits
- Chrome lifted above the grain at the locked z-index 70, green-shell placeholders moved onto the green surface's own 5.03:1 text token, locale-aware nav links, and the `[ experiencia ]` character-bound reconciliation recorded — closing CR-01/CR-02/CR-03, WR-01 and gap 2.
- One real CV profile travels `NEXT_PUBLIC_USE_MOCK` → the 12-entity contract → the mock aggregate → the `server-only` fetch client → a `cache()`-wrapped accessor → a rendered Server Component, asserted in process by a retained probe.
- The career half of the mock dataset ships real: the CV-backed profile and two approved social links, the spec's six bilingual roles with the ABDOU sub-role nested and their bullets derived from tags through one shared mapper, and four project cards where three are the CV's real projects and the fourth is an openly declared `metadata.stub` — proven in process by a probe that compares the cards against `docs/mockup-spec.json` itself.
- The 27 tiles' `fill`/`x`/`y`/`rotation` live in one UI-only module keyed off the approved spec behind a single failing-loud merge helper, beside the one pure `Localized<T>` resolver and the spec's four bilingual nav items — every value compared to `docs/mockup-spec.json` in process, and the layout proven absent from both the dataset and the contract.
- The mock dataset is now complete against `ResumeResponse`: the spec's six categories carrying all 27 approved tiles with the spec's slugs and global order, the CV's education/languages/volunteering rows, a typed empty `githubMetrics` that says why it is empty, and an executed comparator that proves the whole payload against the spec and the CV — including the merge over the real 27 skills that could previously only be probed with a fixture.
- The accessor layer is complete — one `cache`-wrapped aggregate request with four zero-argument selectors projected out of it — a temporary Server Component rendered all five accessors, the merged 27-tile view model and the localized nav labels on two locales, every one of the phase's six success criteria was given a command and a stated evidence boundary, and then the route was deleted and the whole gate re-run on a tree that no longer contains it.
- Both halves of criterion 2's failure path ship and execute — a dead base URL makes the live branch reject with a typed `DataLayerError` naming the requested URL, and the locale segment's boundary renders that failure as markup carrying `data-error-boundary` — alongside the type-only barrel that makes `@/types` the contract's single import surface and a tracked `.env.example` documenting the switch.
- `lenis` 1.3.27 pinned as the only new dependency, with one GSAP-ticker-driven scroll engine mounted from the Server Component locale layout, a closed five-name ease registry, a single-home motion token module, and a reduced-motion branch that destroys the engine instead of neutralising it.
- Three text-only probes turn the phase's prohibitions into falsifiable assertions — the one-loop wiring and the closed five-name ease registry, the ≤60 KB artifact-sum budget with its seven-entry import allowlist, and the animated-property allowlist with a closed two-entry exception list — and every new probe is shown RED against a mutant before it is trusted.
- Two client-leaf reveal primitives that pass server-rendered headings straight through — `Reveal`'s one scroll-triggered tween and `SplitReveal`'s closed five-variant union, its spec-bound maps and the tree's single `SplitText.create` with `autoSplit` and a returned `onSplit` animation — proven on the seven shells the phase already ships.
- The whole fallback surface declared as typed data, a physics body count the next phase registers into without a contract change, and the `?debug=1` instrumentation overlay mounted once on its own documented layer — all three bound to the approved spec by two new probes, with the runner green on thirteen.
- One aggregate request resolved on the server into a data-driven three-layer hero whose mid/core layers carry a real box-relative mask on the shared ticker, behind a pre-paint-gated curtain that writes its session flag exactly once.
- The entrance's nav-stagger step now has six declared attribute-only targets, the whole entrance surface is pinned by a committed probe shown RED against a mutant, and the design contract is reconciled so no row contradicts what the phase ships.
- The hero's flashlight now tracks the pointer across three layers at the spec's radii, breathes after 4s of stillness, drifts on coarse pointers without paying for a plugin artifact, and carries a 520px glow plus a 28px ring that mount on fine pointers only — all on the phase's one shared ticker.
- Sobre now rises over a yielding hero: its eyebrow, accent heading, dashed portrait slot, four scroll reveals and engine-driven CTA ship as one section that owns its own reveals, and the first scroll runs the phase's single hero-local scrubbed `ScrollTrigger` — scale, −40px, the 6px-capped blur and the 0.35 ink scrim on one side, Sobre from 60vh on the other.
- The inherited CR-01 crash class got a scoped fix on the re-creation path, the phase's nine rendered behaviours were read out of a real browser and recorded as command-plus-value evidence, and the ledger closed entry 11 while opening two honest new entries — one a pre-existing invisible CTA and one a measured typography deviation.
- The entrance's nav-stagger step is now an explicit-end `fromTo` with a completion `clearProps`, so the header's `Download CV` control can no longer be left hidden — proven by a probe clause shown RED against two mutants and by a clean production read recording all five nav leaves at rest.
- The `Ver experiência` CTA's `−56px` anchor offset is inert at runtime, and that is now legible rather than silent — recorded as `WINDOWS.md` entry 16 with Phase 7 (HEADER-04) named as the owner, and cited by an additive `Deferred` section in the phase's own rendered evidence, with no source file touched.
- The green shell's `[ skills ]` placeholder became a real section: 27 tiles merged once from the aggregate and server-rendered at their seeded positions inside a dashed SVG box that draws itself plugin-free over 1200 ms — with both committed probe pins amended in the same commit as the page move.
- The section's content surface landed: 22 monochrome Simple Icons logos behind a prototype-safe lookup, six real buttons composing the shadcn `Badge` in a labelled group, a reversible 40 % dim that writes DOM opacity and removes no body, the 27-item `sr-only` list the pills point at, and the hint's one looping transform-only bounce — with the byte line unmoved and the suite green at 19 probes.
- The milestone's one new runtime dependency landed and the pile engine was built as a pure, config-injected, DOM-free module: `matter-js` 0.20.0 solves 27 bodies inside three static walls with a hand-built mouse and no frame source of its own, the committed probe constructs a real engine in process and reports `bodies 27`, and the motion-layer byte line did not move.
- The pile became real: one guarded dynamic import loads the engine at 200px on a `≥768px` non-reduced-motion viewport, it steps from the provider's existing ticker through a fixed-delta accumulator, it takes the static pile over without a visible jump and drops the 27 tiles 30ms apart, it can be grabbed, thrown and hovered, it pauses off-screen and when the tab hides, it destroys cleanly and restores the server-rendered state, and the once-per-session exit impulse fires only when the engine was live — with the byte line unmoved and the suite green at 20 probes.
- Every rendered behaviour the phase claims is now a recorded measurement: the box draws itself plugin-free in ~1194 ms, the engine chunk is requested
- Four real Server Component sections replace the page's last three placeholders and its footer, with both mutually-constraining probe pins amended to `0/0/0/0` in a single commit and the suite green at 21 probes
- Four bespoke cards pin by CSS `position: sticky` inside a container whose flow height gives them travel — the pill stagger is the section's one trigger, the hover is capability-gated CSS, and the suite is green at 22 probes with the byte line unmoved
- The six real roles render as a semantic ordered list beside a `scaleY` rail fill scrubbed to the section's own scroll, with the node states derived from that same fill's smoothed progress and the payload's 4 / 2 split as the static fallback — one trigger, one timeline, 23 probes green with the byte line unmoved
- The header became one shared DOM node whose `<nav>` child morphs by CSS at 380ms, with an always-mounted dock, a closed 3-key theme map, and an anchor click that lands at −56 with focus moved on a timer — plus `LENIS_CONFIG.anchors` reconciled to the object form in one measured commit
- Six `IntersectionObserver`s now read the page — writing `data-active`/`data-bg`/`data-dock-theme`/`--p` in one task — while one passive scroll listener flips the dock state at 80px, one `scaleX`-only `quickSetter` drives the fixed 96px bar, and one change-guarded tween spreads `DOCK_THEME_TWEEN` onto the node that owns the variant class
- Every chrome string the phase introduces now lives in both message trees with provably equal key sets, the language toggle is a labelled group of two real buttons with one shared active pill, `DEFAULT_LOCALE` aligns to the spec's `pt-BR`, and each locale serves its own `<html lang>`, title, canonical, full `hreflang` set and a `next/og` OG route — enforced by two new probes at 28, with the byte line unmoved
- The nav pill rebuilt at the spec's own geometry — four real anchors at 92/88/108/138 with an ink indicator gated out of the prerendered documents, a capability-gated item hover, a real `<a href download>` CV affordance moved out of the morphing node, and a section-local 35% magnet — enforced by five new clause groups at 28 probes with the byte line unmoved
- The phase closed the way 04/05/06 closed: six rendered reads taken on one production server (the indicator slide and its absence below `md`, the dock across three surfaces, the focus move under reduced motion, the 320px contract, the no-JS axis and both locales' share preview), R-1 and R-4 re-taken with every moved value recorded verbatim, all 46 UI-consideration rows and all 15 C-rows named with a carrier, the canonical chain green at 28 probes with the byte line +23 bytes against its baseline, and `WINDOWS.md` showing the one entry this phase resolves and the one it deliberately leaves open

**Known verification overrides:** 15 newly acknowledged, 0 carried forward from a prior close (see
`STATE.md` → `## Deferred Items`). Closeout type: `override_closeout` — no phase reported
`phase_complete === true` with `verification_status === 'passed'`.

**Known Gaps (accepted at close — recorded, not hidden):**

- **QUALITY-06 / Phase 8 criterion 8 — FAILED.** Lighthouse LCP 3906.6 / 3875.7 ms simulated and
  2471.3 ms devtools (target < 2.0 s); handoff mean frame delta 30.81 ms (~32 fps) against the ~60 fps
  target; worst seam 16.6 fps. Resume: `/gsd-plan-phase 8 --gaps`.
- **CURSOR-02 / Phase 8 criterion 2 — PARTIAL.** The green-background inversion is a `backstop`
  (~1.26:1 difference-blend crossover); the `elementFromPoint` fallback is unexercisable in Chromium.
- **SEO-01 — PARTIAL.** Per-locale documents verify; the OG image render 500s on this Windows host
  (`WINDOWS.md` entry 19).
- **Deferred / stale phase verifications** — phases 1, 2, 4, 6, 7, 8 (resume commands in `STATE.md` →
  `## Deferred Verification`).
- **Accepted debt** — card 04's zero sticky travel (→ next milestone); `WINDOWS.md` entries 2, 3, 4, 15,
  19; `email.copy` → v2 (POLISH-04).

**Disposition:** the milestone audit returned `gaps_found`; **the user was unavailable** at close time
and the autonomous run's objective authorized this lifecycle step, so the **autonomous orchestrator
accepted the gaps** to let the milestone close. See `ROADMAP.md` → `## Milestone Audit Disposition`.

**Tag:** `v1.0` (annotated) — created, **not pushed** (the user was unavailable to authorize a remote
push).

---
