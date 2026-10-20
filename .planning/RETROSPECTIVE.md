# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.0 — Portfolio build from MockupSpec

**Shipped:** 2026-10-19
**Phases:** 8 | **Plans:** 45 | **Tasks:** 111 | **Sessions:** 45 plan executions + the audit
**Closeout:** `override_closeout` (audit returned `gaps_found`; gaps accepted — see `ROADMAP.md` → `## Milestone Audit Disposition`)

### What Was Built

- **The whole editorial document, from one server aggregate.** 7 stacked section shells (−56px overlap,
  56px top radius, per-section z-index) render `profile`, `socialLinks`, `skills`, `experiences` and
  `projects` from a single `getResume()` call — no component fetches, behind one `NEXT_PUBLIC_USE_MOCK`
  switch and a typed contract that mirrors the future `portfolio-api`.
- **A motion system that is one system, not code sprinkled through sections.** One Lenis instance and one
  `gsap.ticker` loop drive the Phase 5 physics pile, the Phase 6 timeline scrub, the Phase 4 entrance and
  the Phase 8 handoffs; a closed 5-name ease registry and spec-bound reveal primitives feed every section.
- **The signature interactions, measured rather than claimed.** The matter-js pile solves 27 bodies inside
  three static walls with a hand-built mouse and no frame source of its own; the custom cursor is a closed
  7-state machine with i18n labels; the 6 handoffs are 5 sticky shells, 5 darken scrims and one clip-path
  unmask that reverse cleanly.
- **Chrome that reads the page.** Six `IntersectionObserver`s drive the dock label, progress bar and
  per-background theme; the anchor path lands at −56px over ~1.2s and moves focus to the target heading;
  both locales serve their own `<html lang>`, title, canonical and full `hreflang` set.
- **A fallback matrix that is data, not adjectives.** 32 named `(system × axis)` observations recorded on a
  production build in four contexts (reduced-motion, coarse pointer, forced low-end, no-JS), with the
  declaration file byte-untouched and no skip route.
- **34 text probes as the gate.** `tsc --noEmit` + `next lint` + `next build` + probe compile + `npm run
  probe` green, with the motion-layer byte line held at `61378 / 61440 / 62`.

### What Worked

- **The tracer-first plan shape.** Every phase opened with a thin end-to-end slice (01-01, 02-01, 03-01,
  04-01, 05-01, 06-01, 07-01, 08-01) that pushed one real value through every layer it touched. The only
  way to learn a data layer or a motion layer is wrong is to render something with it.
- **Probes proven RED against a mutant before being trusted.** The "show the pin load-bearing" discipline
  caught a real class of defect: several clauses were green *for the wrong reason* (04-07's unscoped
  regex, 08-04's `4 >= 4` strict-narrowing guard, 05-02's count clause). Recording the falsification
  verbatim — rather than smoothing it — is what made the later phases trustworthy.
- **Rendered reads as first-class evidence.** `0X-RENDERED-EVIDENCE.md` files (M-1…M-9, R-1…R-8) with a
  command, a port, a build mode and a stated limit per read. They falsified real expectations: the pile
  anchored every tile 424px out of the box (05), card 04's sticky travel is 0px (06/08), and the no-JS
  cursor was genuinely absent (08).
- **A hard gzip ceiling on the motion layer.** `phase-03-budget` turned MOTION-07 from an aspiration into
  a number every phase had to fit, and forced the D-05/D-06 routing split (section-local constants stay
  out of the charged `src/lib/motion/` paths).
- **Gap-closure plans as their own wave.** Phases 1, 2, 4, 5 and 8 each closed with a dedicated
  gap-closure plan that carried the mechanism *and* the ledger entry, so the fix and its record landed
  together.

### What Was Inefficient

- **Verification lagged execution across the whole milestone.** Five phases ended `human_needed` or
  `stale`, and the tree moved from 13 to 34 probes underneath them — so the audit could confirm only 2 of
  8 phases as genuinely verified. Running `/gsd-verify-work` per phase, right after the phase, would have
  kept each verdict meaningful instead of deferring six of them to close.
- **The budget pressure absorbed too much plan-level attention.** Phases 4-8 spent real design effort
  routing values out of the charged paths and around probe blind spots (`phase-03-props`'s missing
  `clearProps` allowlist, its template-literal-as-object-key false positive). The probes are valuable, but
  their blind spots became planning constraints.
- **Probe clauses written from plan prose, not from the code.** A recurring cost: a clause that read the
  plan's *wording* rather than the tree's *shape* was repeatedly RED on correct code (02-06's grep
  negation, 04-03's offset prose, 05-01's page-surface tuple, 07-04's document-wide `_blank` scan,
  08-02's raw-text import counts). Each one cost a diagnosis cycle.
- **Two performance instruments were substituted rather than met.** Phase 8 replaced a trace LCP for
  Lighthouse's own LCP and asserted the handoff frame-delta *minimum* instead of the mean — honest, but
  the substitution is exactly why criterion 8 fails as written.
- **Environment friction on Windows.** `next build` wiping `.next/` (which holds the probe compile
  output), `@vercel/og`'s bundled-font path breaking on Windows (entry 19, blocking the OG render), and
  `core.autocrlf=true` byte noise all cost cycles that had nothing to do with the product.

### Patterns Established

- **Rendered evidence file per phase** — `0X-RENDERED-EVIDENCE.md` is the phase's verification surface,
  not the SUMMARY; every read names its command, port, build mode and limits, and falsified expectations
  are recorded verbatim.
- **Both halves of a probe pin amended in the same commit as the change** — a source-file assertion must
  travel with its built-output assertion (`docs/CONVENTIONS.md` (f)).
- **Mechanism-plus-ledger closure** — a gap is closed by fixing the mechanism *and* recording the ledger
  entry (`WINDOWS.md`) in the same plan, so the chain verification → entry → evidence is walkable.
- **The canonical chain clears `.next` first** — `rm -rf .next && npx tsc --noEmit && npm run lint &&
  npm run build && npx tsc -p tsconfig.probe.json && npm run probe`.
- **Attribute-only DOM contracts for cross-phase targets** — `data-nav-item`, `data-cv-top`,
  `data-magnet-target`, `data-handoff-darken` survive a later phase's rework where a class string would not.
- **Budget routing as a discriminator** — "a value exactly one section's client leaf reads is a
  section-local named constant, even when a tween config reads it."

### Key Lessons

1. **Verify the phase before the next one starts.** A deferred verdict decays: by close, six phases'
   verifications were stale or `human_needed`, and the audit's phase table could not be repaired
   retroactively without re-running the verifiers. Schedule `/gsd-verify-work {phase}` as part of the
   phase, not after the milestone.
2. **A probe clause can be green for the wrong reason — so show every new clause RED against a mutant.**
   The clauses that failed this way (unscoped regex, `>=` where `===` was meant, presence checks the
   import line satisfies) all looked correct in review.
3. **When a plan's literal form contradicts a locked probe, hold the value outside the tween call rather
   than loosening the probe.** The `NAV_STAGGER_TO` / `BOX_DRAW_ATTR_*` precedent worked every time.
4. **Substituting an instrument is not meeting the criterion.** A trace LCP is not Lighthouse's LCP, and a
   frame-delta minimum is not the mean. If the criterion names an instrument, either meet it or record the
   criterion as failed.
5. **Write the falsification down.** The three readings that most improved the tree (the pile's 424px
   anchor, card 04's zero travel, the no-JS cursor) were all found by recording an expectation that turned
   out to be false, verbatim, instead of adjusting the expectation.

### Cost Observations

- **Model mix:** 100% `deepseek-v4.1-flash` (opencode-go runtime); no multi-model mix this milestone.
- **Sessions:** 45 plan executions across 8 phases, plus the milestone audit and this close.
- **Notable:** the last four plans (08-02 … 08-06) each took 35–75 min against the earlier phases' 5–15
  min, because each carried rendered reads, probe authoring and clause-level pin amendments. The
  measurement work, not the implementation, dominated the endgame.

---

## Milestone: v1.1 — Editorial Refresh

**Shipped:** 2026-10-20
**Phases:** 4 | **Plans:** 11 | **Tasks:** 19 | **Sessions:** 11 plan executions + the milestone audit + this close
**Closeout:** `override_closeout` (audit returned `tech_debt`; debt accepted — see `ROADMAP.md` → `## Milestone Audit Disposition — v1.1`)

### What Was Built

- **A data layer that can tell the truth about one company holding two roles.** `Experience.roles[]` is
  a non-empty tuple; the company span and its inclusive-month duration are derived at render from the
  earliest start and latest end; the seven roles flatten through one pure helper; and six local logos
  are referenced by path with no CDN and no `remotePatterns`.
- **The hero at editorial scale in exactly one viewport.** One `--type-hero-display-size` computes
  `126.72px` for all three flashlight layers, the title spans `1030.3px` (71.5% of 1440), there is no
  eyebrow, `#top` is exactly `100svh`, and Contato (`811px`) and the footer (`356px`) left `min-h-svh`.
- **Experiência as a scene rather than a list.** One scrubbed trigger translates seven cards
  `0 → −2188.22 → −2916 → 0` under a heading that does not move, two cards fully visible at 1440, seven
  rail dates in one grammar, borderless marks at 46/12 and 18/4, and a real `<ol>` fallback under reduce
  and below `md`.
- **One glass material in two states.** The expanded pill and the six-icon dock share one recipe, the
  80px crossing resizes rather than recolours it, the capsule marks the active **section** (0 mismatches
  over a 23-position sweep), hover is a 150ms label tint, the progress bar was deleted outright, and one
  proximity model widens the row and opens its gaps in both states.
- **A pre-existing bug found by reading the page instead of the code.** `useActiveSection` divided by
  each section's own height, so the two pinned stages could never be active and the capsule sat on
  Skills while the visitor read Experiência. Normalising to the band fixed it, and the sweep now reads
  the spec's mapping exactly.
- **37 probes, and the byte line unmoved.** Four phases of layout and chrome work added **zero** gzipped
  bytes to the charged motion layer: `61378 / 61440 / 62` is byte-identical to its v1.0 value.

### What Worked

- **The rendered read as the arbiter, not the plan.** `04-RENDERED-EVIDENCE.md` runs to 57 numbered rows
  and falsified four expectations; two of them (the 44.5px marker offset and the unreachable sections)
  were real defects found only by painting the page and measuring it.
- **Supersession marked rather than deleted.** `microInteractions[nav.item.hover]` keeps its retired
  values plus `supersededBy`, and a probe asserts the marker exists — so the design's history stays
  legible while the current truth is unambiguous.
- **The budget routing rule held under pressure.** Every new value landed in a section-local constant or
  a `globals.css` variable, so a horizontal stage and a glass dock cost nothing against the ceiling.
- **One sentence of intent per phase, then measurement.** Each phase's roadmap criteria were rewritten as
  measured values in the verification, so "8/8" means eight numbers, not eight opinions.
- **The 01-02 flatten proof.** Four independent assertions (sequence, open end, swapped-id fixture,
  purity) on one pure function — and a deliberately reversed comparator observed RED first.

### What Was Inefficient

- **Verification still lagged execution.** Phase 4 closed `human_needed`, so `phase_complete` was false
  for every phase at close and the closeout had to be an override again. This is the v1.0 lesson
  recurring, and it is the single most expensive habit in this project.
- **Two debts were recorded nowhere while they were live.** The 44px hero floor against a 48px delta,
  and three company formatters whose only consumer is the probe. Both were found by the audit, not by
  the phase that created them — a gap in the phase-close ritual, not in the code.
- **The bookkeeping drifted in five places at once.** A corrupted ledger line, four `Pending` rows that
  were actually complete, a `Plans: TBD` under a finished phase, a YAML syntax error that made the
  verification report unparseable, and a windows register v1.1 never wrote to. Ledger hygiene after each
  phase would have been cheaper than a five-way repair at close.
- **`ROADMAP.md` could not be scoped by its own tool.** No versioned milestone heading meant
  `milestone complete` refused to run at all — the archive was blocked on document shape, not content.
- **Environment friction, again.** A first `next build` after `rm -rf .next` can exit 1 with no
  diagnostics; a build run concurrently with anything else reds the `header` probe spuriously; a stale
  `.git/index.lock` was left behind once.

### Patterns Established

- **A section's vertical share of the band is the active-section signal**, never its own height — pinned
  stages are 3-4× taller than static ones, so own-height ratios pin the indicator to the wrong section.
- **A spec row that a phase retires is marked `supersededBy`, and a probe asserts the marking** — history
  stays readable and the current value stays single-sourced.
- **The evidence file carries the falsifications.** `0X-RENDERED-EVIDENCE.md` keeps every expectation
  that measurement contradicted, with the measured value beside it.
- **Milestone close must be able to scope the roadmap.** A versioned milestone heading is structural
  hygiene, not decoration: without it the archive tool refuses.
- **Repair the ledger before archiving.** Archiving a drifted ledger freezes the drift in the historical
  record; the repair commit (`4c771a2`) landed first so the archived copies are clean.

### Key Lessons

1. **Run `/gsd-verify-work {phase}` inside the phase.** Two milestones have now closed under an override
   for exactly this reason. A deferred verdict does not get cheaper.
2. **A debt that no phase records does not exist.** If a delta is not applied, the deviation goes in the
   phase SUMMARY and `WINDOWS.md` in the same plan; the audit is not the place to discover it.
3. **Measure the painted page.** The two most valuable findings this milestone (the misplaced marker,
   the unreachable sections) were invisible in source and obvious in a browser.
4. **Appending to the ledger is part of closing a phase.** A register that one milestone never writes to
   silently loses that milestone's debts.
5. **A document that the tooling cannot parse is a defect.** Both the unparseable verification
   frontmatter and the unscopable roadmap blocked automation and looked fine to a human reader.

### Cost Observations

- **Model mix:** 100% `deepseek-v4.1-flash` (opencode-go runtime); no multi-model mix this milestone.
- **Sessions:** 11 plan executions across 4 phases, plus the milestone audit and this close.
- **Notable:** the milestone moved 129 files (+19,872 / −2,494) in one day with **zero** charged-path
  bytes, because the routing discipline from v1.0 was applied without negotiation. The rendered reads
  and the bookkeeping repair, not the implementation, were the endgame cost.

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | 45 plans + audit | 8 | First milestone: tracer-first phases, 34-probe gate, per-phase rendered-evidence files, hard gzip ceiling on the motion layer |
| v1.1 | 11 plans + audit | 4 | Section-share-of-band active detection, spec-row supersession markers, and a milestone that charged **zero** bytes to the motion layer |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v1.0 | 34 probes | 56/59 requirements wired (2 partial, 1 failed) | 2 runtime deps (`lenis`, `matter-js`) |
| v1.1 | 37 probes | 16/16 requirements delivered; 11/12 connections wired, 1 orphaned by design | 0 runtime deps |

### Top Lessons (Verified Across Milestones)

1. Verify each phase before the next one starts — deferred verdicts decay, and both milestones closed
   under an override for exactly this reason (v1.0, v1.1).
2. Show every new probe clause RED against a mutant before trusting it (v1.0).
3. Record falsified expectations verbatim; they are the highest-value output of a rendered read (v1.0).
4. Measure the painted page — the marker offset and the unreachable sections were invisible in source
   (v1.1).
5. A debt that no phase records does not exist; append to `WINDOWS.md` inside the phase that incurs it
   (v1.1).
6. A document the tooling cannot parse is a defect, even when it reads fine to a human (v1.1).
