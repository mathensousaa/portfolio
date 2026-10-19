---
phase: "5"
slug: "skills-physics-section"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
# PARTIAL. All 7 requirement IDs and 8 of the phase's 8 ROADMAP criteria have a green automated
# assertion for their *structural* behaviours on the shipped tree (see the two maps below), and the
# two coverage gaps this pass found (G-1, G-2) are filled and RED-demonstrated. But two honest
# limits keep this file PARTIAL rather than compliant:
#   (a) criterion 8's **≥45fps under a 4× CPU throttle** half has **no automated assertion** and
#       cannot honestly have one in process — `FPS_FLOOR` is declared in `skills-constants.ts` and
#       its only carrier is the CDP-throttled rendered read (M-9). Asserting a frame rate from source
#       would be a false assertion, and the SUMMARY records it as declared-and-now-measured;
#   (b) the phase's real verification surface is rendered: the draw reaching `stroke-dashoffset: 0`,
#       the drag/throw, the release-outside path, the 40 % dim, the seeded static pile at 767 px,
#       tap-to-highlight, the once-per-session impulse, the no-JS list, the 320 px wrap and every
#       reduced-motion surface are browser facts no in-process Node harness can reach. They are
#       listed under Manual-Only Verifications with the recorded read that took each one.
# Per the template's lifecycle comment, validated + false == PARTIAL (#2117).
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-17"
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State D (audited).** This file was seeded by `plan-phase` before the plans existed and keyed by
> the research's requirement/behaviour rows. `validate-phase` has now re-keyed it to the five shipped
> plans, replaced every ⬜ with the assertion that actually shipped, re-read the three Phase-5 probes
> and the two amended Phase-3/4 probes, executed the canonical chain on the shipped tree, and filled
> the two coverage gaps it found. Nothing below is asserted unrun.

**Phase goal** (`.planning/ROADMAP.md`): *The green skills section renders a dashed box, 27 tiles and a
real physics pile users can grab, throw and stack — with an honest static fallback everywhere physics
cannot run.*

**Requirements:** SKILLS-01, SKILLS-02, SKILLS-03, SKILLS-04, SKILLS-05, SKILLS-06, SKILLS-07.

**Plans:** **5** (`05-01`…`05-05`), all executed — 11 task commits.
`05-VERIFICATION.md` reads `status: passed`, `score: 8/8 success criteria verified`,
`gaps: []`, `human_verification: none` (with three stated limits).

**Design contracts this strategy samples against:** `05-UI-SPEC.md` (the visual/interaction contract)
and `05-CONTEXT.md` (D-01…D-16).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **The project's probe harness — nothing else.** There is no jest/vitest/playwright config in this repo (verified: no `vitest.config.*`, `jest.config.*`, `playwright.config.*`, and no `tests/` / `test/` / `__tests__/` directory). Probes are authored as `scripts/probe/phase-05-*.ts`, compiled by `tsc -p tsconfig.probe.json` to CommonJS under `.next/gsd-probe`, and executed by `scripts/probe/run.cjs` via `npm run probe`. |
| **Config file** | `tsconfig.probe.json` (compile) + the `PROBES` array in `scripts/probe/run.cjs` (**20 entries** — 17 before this phase, 3 appended) |
| **Quick run command** | `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-05-pile.js" pile` — one probe, no build. **The path must be absolute** (`"$(pwd)/…"`): Node treats `.next/…` as a bare specifier and the child fails to resolve the module (04-01…04-04 each recorded this clause-form defect). |
| **Full suite command** | `npm run probe` — all probes; **recompiles first**, because the probe compile is inside `run.cjs`. It prints `✓ all 20 probes passed`. |
| **Phase gate command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — **the canonical clean-build ordering, verbatim and binding.** Clear `.next` first, then `tsc` → `lint` → `build` → probe compile → probe run. The probe compile must come **after** `next build`, because `next build` **wipes `.next/`** (which holds the probe output), and both `next build` and `npx tsc --noEmit` are non-deterministic against a stale `.next` in this environment (`.planning/WINDOWS.md` entry 5, waived). This ordering is not cosmetic. |
| **Estimated runtime** | ~90–180 s for the full suite (build-dominated). ~20–40 s for the quick command once `.next` is warm. |
| **Rendered-read harness** | Ad-hoc Playwright scripts under the gitignored `.playwright-mcp/` (no config file). Reads used: `page.route` / network logging for the engine-chunk request count; `reducedMotion: 'reduce'` as a **top-level context option** (the seeded `newContext({ emulateMedia })` form was a silent no-op — 05-05 deviation 2); `browser.newContext({ javaScriptEnabled: false })`; `page.setViewportSize({ width: 767 \| 768 \| 320 })`; `document.documentElement.scrollWidth`; computed styles; element counts; CDP `DOMDebugger.getEventListeners`; `newCDPSession(page)` → `Emulation.setCPUThrottlingRate` for the fps read. `03-RENDERED-EVIDENCE.md` and `04-RENDERED-EVIDENCE.md` are the templates: **one command plus one observed value per read**, each read's limits stated, failures recorded verbatim. |
| **Probe inventory (20 green, none may regress)** | The seven Phase 2 probes (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`) + the six Phase 3 probes (`raf`, `budget`, `props`, `primitives`, `fallback`, `debug`) + the four Phase 4 probes (`data`, `hero`, `entrance`, `about`) + the three Phase 5 probes (`pile`, `a11y`, `pile-fallback`). Phase 5 **appended** its three labels to `PROBES`; it never replaced an entry (03-05's standing rule). |

### Budget — the phase's hard constraint, and a first-class verification concern

The motion-layer budget probe (`scripts/probe/phase-03-budget.ts`) sums exactly three paths —
`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx` — plus five pinned
third-party artifacts, and asserts the gzip-9 sum is **≤ the ceiling parsed from the spec's own
sentence**. The authoritative **rule is baseline-relative**: the probe's gzip output is
zlib-version-sensitive, so an absolute literal drifts between environments. The phase captured the
byte line **once, at phase start**, into
`.planning/phases/05-skills-physics-section/05-budget-baseline.txt` (05-01 Task 1), and every
downstream clause asserts only that the `total` has **not moved** from that captured line — plus the
spec-derived `ceiling` `61440` (`60KB` × 1024).

```text
phase-03-budget total 61355 ceiling 61440 headroom 85
```

**Two consequences the verification strategy enforces:**

1. **The engine and all new section code stay out of the three charged paths.** `src/lib/physics/pile-engine.ts`,
   `src/components/skills/**` and `src/components/sections/skills.tsx` are **outside** all three paths
   (D-01). The engine imports `matter-js` and types only — never `@/lib/motion`, `@/components` or
   `@/providers` (`phase-05-pile` clause 12's `ENGINE_ABSENT` list), so the dependency arrow points
   components → lib, never lib → motion.
2. **`matter-js` is never added to the closed 7-entry import allowlist and never to
   `DECLARED_ARTIFACTS`.** The line itself confirms it: `own files 8`, and the external specifier set
   is still the closed seven (`@gsap/react`, `class-variance-authority`, `gsap`, `gsap/ScrollTrigger`,
   `gsap/SplitText`, `lenis`, `react`). `matter-js` is recorded as an **unmeasured dependency** with
   its real cost named in prose.

**Per-task gate (binding).** Any task that touches `src/lib/motion`, `src/components/motion` or
`src/providers/motion-provider.tsx` — or that adds an import to the allowlist — **must** run
`npm run probe` and record the `phase-03-budget` byte line. **Its `total` must equal the phase-start
baseline.** A moved `total` means a file landed in a charged path and D-04's routing rule was broken.
The ceiling is **never** widened to accommodate code. **This phase moved it zero bytes.**

### The two-probe amendment trap — as reconciled

Moving the `[ skills ]` heading out of `src/app/[locale]/page.tsx` into the new
`src/components/sections/skills.tsx` moved two committed probe pins at once.

| # | Probe | Pin | What the move did | Reconciliation, as shipped |
|---|-------|-----|-------------------|----------------------------|
| **A1** | `phase-03-primitives.ts:562` | page-surface tuple `5 split / 4 heading / 1 eyebrow / 0 generic` | the `<SplitReveal variant="heading">` around `[ skills ]` left `page.tsx`, dropping split and heading by one each | **Amended in place** in the same commit (`bcb0404`) to `4 / 3 / 1 / 0`, keeping the assertion — a fifth wrap still fails. The `<h2 id="skills-heading">` was **not** deleted. |
| **A2** | `phase-04-about.ts:385-388` | the four regex literals `/splitWraps\s*!==\s*5/`, `/headingWraps\s*!==\s*4/`, `/eyebrowWraps\s*!==\s*1/`, `/revealWraps\s*!==\s*0/` | A1 rewrote exactly those four literals, so the clause read the *old* tuple and failed | **Amended in the same commit as A1** to `/splitWraps\s*!==\s*4/`, `/headingWraps\s*!==\s*3/`, and the unchanged `1` / `0` pair; the cosmetic log string at `:502` was updated too. |

**The rule that governs both: a probe is corrected only when the change is the intended,
spec-correct one — never loosened.** `phase-03-raf.ts` and `phase-03-props.ts` were held
**byte-untouched** by this phase (confirmed against the named phase base `448b7d7` in
`05-RENDERED-EVIDENCE.md`). `phase-03-primitives.ts` and `phase-04-about.ts` were **not loosened
further** by this pass: their clauses are byte-identical to what 05-01 landed, and this audit's two
additions live in `phase-05-a11y.ts` and `phase-05-fallback.ts`.

---

## Sampling Rate

- **After every task commit:** the one probe that task owns, invoked with an absolute path, plus
  `npx tsc --noEmit && npm run lint` (the husky pre-commit hook runs both).
- **After every plan wave:** `npm run probe` (full suite) — **and the `phase-03-budget` byte line's
  `total` must equal the phase-start baseline** (ceiling `61440`).
- **Before `/gsd-verify-work`:** the full clean-build chain must be green, with the rendered criteria
  recorded as evidence (command + observed value in `05-RENDERED-EVIDENCE.md`) rather than asserted
  from a SUMMARY.
- **Max feedback latency:** ~180 s (build-dominated — the template default of 3 s does not apply).
- **Ordering rule (binding, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` →
  probe compile → `npm run probe`.

---

## Gaps found and filled by this pass

| Gap | Requirement | What was missing | Assertion added (executed, then RED-demonstrated) | Result |
|-----|-------------|------------------|---------------------------------------------------|--------|
| G-1 | SKILLS-01 | The section's **eyebrow** had no committed assertion. SKILLS-01 names "eyebrow (02)" explicitly, and the seeded draft's requirement row pointed at `phase-05-pile`'s box geometry — which asserts nothing about the eyebrow. `phase-04-about` had pinned Sobre's eyebrow (`{`01${EYEBROW_SEPARATOR}`}`) but nothing pinned Skills': rendering `03`, dropping the separator, making the eyebrow a heading, or inlining the copy all left all 20 probes green. A static copy fact is trivially assertable as text. | `phase-05-a11y.ts` clause 12: the spec's own `sections[skills].index` is read as data at run time and asserted `'02'`; the section's eyebrow template must start with that literal followed by `EYEBROW_SEPARATOR`; the separator is declared exactly once and is the locked `' — '`; the eyebrow node is a `<p>` carrying `text-eyebrow` + `text-tertiary-foreground` (never a heading); and the copy arrives from the `skills` chrome namespace via `t('eyebrow')` / `t('heading')` / `t('headingAccent')` / `t('hint')`. | **GREEN** (`a11y-ok`, prints `eyebrow {index:02,separator:true,p:true}`). **RED:** `` {`02${EYEBROW_SEPARATOR} `` → `` {`03${EYEBROW_SEPARATOR} `` in an in-memory copy → `A11Y-FAIL src/components/sections/skills.tsx's eyebrow text does not start with the spec's index literal "02"…`; **no `src/` file written.** |
| G-2 | SKILLS-04 (ROADMAP criterion 6) | **The whole pause / resume / destroy lifecycle had no committed assertion.** Criterion 6 names "pauses while off-screen **or when the tab is hidden**, and is destroyed on unmount and on resize below 768px" — but no probe asserted `stopLoop`, `startLoop`, `onScreen`, `visibilitychange`, `attachViewport` or `onEngineResize` at all (grep: zero hits across `scripts/probe/`). `phase-05-fallback` clause 8 pinned only the **pointer** listener pair names and an `add`/`remove` *equality*, so deleting the `visibilitychange` pair at **both** ends left `adds 8 / removes 8` intact and every probe green. The seeded draft and `05-VERIFICATION.md` both described the tab-hidden half as "source/probe-asserted"; it was neither. | `phase-05-fallback.ts` clause 12: `onScreen` is tracked from the observer's `intersectionRatio` and the off-screen branch stops the loop; the `document` `visibilitychange` pair is one add + one symmetric remove; the handler's **own body** (sliced to its blank-line boundary, never a file-wide search) gates `stopLoop()` on `document.hidden` and `startLoop()` on `if (onScreen)`; `onEngineResize` reads `PHYSICS_MIN_VIEWPORT_PX` and calls `destroy()`; the destroy path carries all six constituents (`stopLoop` / `detachViewport` / `observer.disconnect` / `engineApi?.destroy` / `setPhysicsBodyCount(0)` / `restoreTile`); and the effect cleanup calls `destroy()`. | **GREEN** (`pile-fallback-ok`, prints `lifecycle {"onScreen":true,"visibilityPair":true,"hiddenPause":true,"belowBoundaryDestroy":true}`). **RED:** the `visibilitychange` add **and** remove deleted in an in-memory copy (so clause 8's 8/8 symmetry survives) → `PILE-FALLBACK-FAIL …carries 0 "document.addEventListener('visibilitychange', onVisibilityChange)" — expected exactly 1`; **no `src/` file written.** |

**Not a gap, deliberately:** both added clauses live in `scripts/probe/`, which is **outside** the
budget probe's measured paths, so the 85-byte headroom is untouched — the line re-measured
byte-identical at `61355 / 61440` after the change. **No `src/` file was modified by this pass.**

**Recorded as covered-but-not-by-a-probe (stated limits, not gaps):**

- **`FPS_FLOOR` (45) is declared in `skills-constants.ts` and asserted from nowhere.** Its only
  carrier is the rendered M-9 read; a source assertion of a frame rate would be a false assertion.
  This is criterion 8's manual-only half and the reason this file is PARTIAL.
- **The `usePrefersReducedMotion()` → `reducedMotion` plumbing** is asserted by `npx tsc --noEmit` in
  the canonical chain (an unresolved import fails the build) plus `phase-05-pile` clause 13's
  `usePrefersReducedMotion(` presence check, not by a behaviour clause.
- **The no-JS axis is structural by construction** (`javaScriptEnabled: false`), so its read proves
  the server markup and nothing about hydration — M-4c states that rather than inventing a signal.

---

## Per-Plan Verification Map

*Keyed by the shipped plan, because this pass audited the committed probe assertions and the rendered
reads rather than each plan's inline `<automated>` clause. Status is what the committed assertion
reports today, on the tree this audit ran against.*

| Plan | Wave | Requirement(s) | Test Type | Automated Command | Status |
|------|------|----------------|-----------|-------------------|--------|
| 05-01 | 1 | SKILLS-01, SKILLS-02, SKILLS-06 (structural halves) | unit (source + in-process module) | `npm run probe` → `pile-ok` (constants, the spec-read `MATTER_CONFIG` / `TILE_FILLS`, one merge, box geometry + zero inline margin, `triggers 1`, `scales 1`, the draw keys' provenance, zero render surface, zero `requestAnimationFrame(`) + `a11y-ok` (early form) + `primitives-ok` (`4/3/1/0`) + `about-ok` clause 6 (the amended tuple) | ✅ green |
| 05-02 | 2 | SKILLS-01, SKILLS-02, SKILLS-05, SKILLS-06, SKILLS-07 | unit (source) | `npm run probe` → `a11y-ok` clauses 5–11 (the closed fill tokens, the 22 slugs + `Object.hasOwn`, the pills, the dim, the hint bounce) | ✅ green |
| 05-03 | 2 | SKILLS-03 | unit (in-process engine + source) | `npm run probe` → `pile-ok` clauses 9–12 (`bodies 27`, `setBounds` keeps 27, the impulse's `force.y`, the clamp, `walls 3`, 600 steps with no escape and no ceiling, the engine's own source) | ✅ green |
| 05-04 | 3 | SKILLS-03, SKILLS-04, SKILLS-06 | unit (source) | `npm run probe` → `pile-ok` clause 13 (one guarded import by character offset, one observer, one ticker pair, the registry write, no leaf `matchMedia`) + `pile-fallback` clauses 1–12 (the row verbatim, the SSR static layer, the registry's `0`, the impulse's guard order, `TILE_PRESENTATION`, the frame-source bans, the drag/throw pairs, the hover lift, `predicates 1`, the stacking writes, **and clause 12's lifecycle**) | ✅ green |
| 05-05 | 4 | all seven (the reads) | manual (rendered) + the gate | the nine reads (M-1…M-9, with M-3b / M-4c) in `05-RENDERED-EVIDENCE.md` + the canonical chain green at 20 probes | ✅ green (structural) · reads taken |

**Sampling continuity:** no three consecutive plans lack an automated verify. The 05-05 row is the
rendered-read + evidence plan (the `04-05` precedent): its obligation is a recorded read, not a
behaviour a probe can carry.

**Threat coverage (the seeded draft's `—` column, resolved).** `05-SECURITY.md` now exists with
`T-5-01`…`T-5-33`, all `SECURED` except two accepted risks (`T-5-07`, `T-5-20`). The probe-enforced
ones: `T-5-05`/`T-5-16` (`BODY_COUNT` is a constant, not the payload length — `pile` clause 9–10),
`T-5-08` (`Object.hasOwn` — `a11y` clause 7), `T-5-09` (path-data-only icons — `a11y` clause 7),
`T-5-11`/`T-5-26` (no `Composite` in the leaf — `a11y` clause 10), `T-5-15` (the engine imports
`matter-js` + types only — `pile` clause 12), `T-5-17` (`step` only, no `Matter.Runner` — `pile`
clause 12 + `pile-fallback` clause 6), `T-5-18` (`Mouse.create(` absent — `pile-fallback` clause 8),
`T-5-21` (the single guarded import — `pile` clause 13), `T-5-22` (paired listeners + the symmetric
teardown — `pile-fallback` clauses 8 and **12**), `T-5-33` (the bounce guard + `.revert()` — `a11y`
clause 11). `T-5-29`…`T-5-32` are enforced by the evidence-file harness rules, not by a probe.

---

## Requirement → assertion map

| Req ID | Behaviour the requirement demands | Automated assertion, on the shipped tree | Rendered carrier — manual half | Verdict |
|--------|----------------------------------|------------------------------------------|-------------------------------|---------|
| **SKILLS-01** | Green section: eyebrow `02`, 6 pills, hint, the dashed box + the 1200 ms draw | `phase-05-pile.ts` clauses 1, 2, 4, 5, 6, 7 (the constants incl. `BOX_DRAW_TRIGGER.start === 'top 82%'` and `once: true`, the spec-read `MATTER_CONFIG` / `TILE_FILLS`, the box geometry utilities with a zero inline margin, the derived SVG geometry, exactly one `ScrollTrigger.create`, exactly one `scale(` site, `BOX_DRAW_ATTR_KEY` / `BOX_DRAW_ATTR_NAMES` with zero literal `attr:` / `'stroke-dasharray'` / `'stroke-dashoffset'` inside any `gsap.*(` argument) + `phase-05-a11y.ts` clause 8 (the pills), clause 11 (the hint bounce), **clause 12 (the eyebrow — G-1)** | **M-1** (the box measures 1280 px at 1440 px; `stroke-dashoffset` 3604 → **0** at t≈1201 ms) · **M-4** (the hint's `transform` is a non-`none` matrix at 1440 px **and** 767 px) · **M-8** (320 px) · **M-5** (tap) | ✅ COVERED (structural, incl. the eyebrow) + manual-only draw/hint |
| **SKILLS-02** | 27 tiles, monochrome Simple Icons, `currentColor` | `phase-05-a11y.ts` clause 6 (the closed fill-token set, no hex/oklch/rgb literal), clause 7 (`fill="currentColor"`, `focusable="false"`, exactly one `<svg` + one `<path`, exactly one `tileIconPath(` call, 22 slugs, `Object.hasOwn`, zero `fill="#` / `http` / `innerHTML`) + `phase-05-fallback.ts` clause 5 (`TILE_PRESENTATION` ≡ `TILE_ORDER`) + `phase-02-presentation.ts` / `phase-02-content.ts` (the table and the 6-category / 27-skill payload against the spec) | **M-4** at 1440 px (22 logos, 27 labels, every tile `scrollWidth ≤ clientWidth`) · **M-8** | ✅ COVERED (structural) |
| **SKILLS-03** | matter-js pile: gravity, collisions, drag, throw, box-derived bounds | `phase-05-pile.ts` clauses 9–12 (`createEngine` built **in process** → `getBodyCount() 27`, `setBounds` keeps 27, the impulse leaves a non-zero `force.y`, the clamp call, `destroy()`; a second engine whose above-box seed falls over 600 steps with no body escaping the floor or a wall and no ceiling; the engine's own source by text incl. three `isStatic: true` walls and `floorInsetPx`) + `phase-05-fallback.ts` clause 8 (the leaf-owned mouse, five paired closures, one release clamp, `Mouse.create(` / `MouseConstraint.update(` absent) + clause 11 (the stacking writes) | **M-2** (a tile is dragged and thrown; post-release peak **1347 px/s** against the **1200 px/s** cap; `bodies 27`) · **CR-01** (release **outside** the box restores `zIndex 2 → 1` and the tile keeps moving) · **M-4** at 1440 px (`tilesInsideBox: 27/27`) | ✅ COVERED (structural) + manual-only drag/throw |
| **SKILLS-04** | lazy-loaded, desktop-only, paused off-screen / tab hidden, destroyed on unmount | `phase-05-pile.ts` clause 13 (exactly one `import('@/lib/physics/pile-engine')` call site, inside the single `if (shouldLoadEngine({ reducedMotion, viewportPx }))` guard **by character offset**, zero occurrences elsewhere under `src/`; the predicate's single `!reducedMotion &&` conjunction reading `PHYSICS_MIN_VIEWPORT_PX`; one `IntersectionObserver` at `ENGINE_LOAD_MARGIN_PX`; one `observer.disconnect()`; one `gsap.ticker.add(` / `remove(` pair; `setPhysicsBodyCount(BODY_COUNT)`; no leaf `matchMedia`) + `phase-05-fallback.ts` clause 4 (the impulse's one write site and read → apply → write order), clause 6 (zero `requestAnimationFrame(` / `Matter.Runner` / `Runner.create` tree-wide), clause 7, clause 10 (`count('shouldLoadEngine(') === 1`), **clause 12 (the pause / resume / destroy lifecycle — G-2)** | **M-3** (**0** engine-chunk requests at 767 px, under `reducedMotion: 'reduce'`, and with `javaScriptEnabled: false`, against a 1440 px positive control of **1**) · **M-6** (the once-per-session impulse: flag `null` → `"true"`, ≈5.0 px rise on the next resume, no second impulse) · **M-7** · **M-9** | ✅ COVERED (structural, incl. the lifecycle) + manual-only load/impulse |
| **SKILLS-05** | pills highlight, others dim to 40 %, bodies never removed | `phase-05-a11y.ts` clause 10 (the dim reads `TILE_DIM_OPACITY`, keys off the tile's own `dataset.category` compared with `String(activeCategoryId)`, the leaf names **no** `Composite`, `<CategoryPills>` is rendered, and no `gsap.*(` argument carries an `opacity` key) | **M-3b** (press pill 1: **22** tiles at `opacity: 0.4`, **5** at `1`; overlay `bodies` **27 before and after**; 27 tiles still present; `aria-pressed` flips; a second press restores every tile) | ✅ COVERED (structural) + manual-only dim |
| **SKILLS-06** | static fallback: deterministic rest positions + tap-to-highlight | `phase-05-fallback.ts` clause 1 (`FALLBACK_MATRIX.dragSystem` compared cell-by-cell against the spec's row; the declaration surface stays import-free), clause 2 (the SSR slot renders `left` / `bottom` / `rotate()` / `zIndex` from `TILE_PRESENTATION` with **no** `opacity`), clause 3 (`PHASE_3_PHYSICS_BODY_COUNT` 0, the registry seeded from it, `getPhysicsBodyCount()` **0** read in process), clause 5 (`TILE_PRESENTATION` ≡ `TILE_ORDER`; `LLMs` at `x 330 / y 372 / rotation −14`), clause 7 (the reduced-motion axes write nothing) | **M-4** at 767 px (27 tiles at **27 distinct** seeded positions, `LLMs` at `330/372/−14`, **0** pointer listeners on a tile, the world layer **and** the box; engine requests **0**) · **M-5** (tap-to-highlight) · **M-3** / **M-4c** | ✅ COVERED (structural) + manual-only tap |
| **SKILLS-07** | visually-hidden list, tiles `aria-hidden` | `phase-05-a11y.ts` clause 1 (the tile root's `aria-hidden="true"` on a `<div>` with zero `<button` / `<a ` / `tabIndex`, the conditional logo slot), clause 2 (the world layer's `aria-hidden` and no focusable descendant), clause 3 (exactly one `<h2` carrying `id="skills-heading"`), clause 4 (`sr-only`, `id={HIDDEN_LIST_ID}`, `skillCategories.map(`, the nested `<ul>`), clause 5 (no bare `text-tertiary` / `bg-tertiary` under `src/components/skills/`), clause 9 (the group ids wired from `HIDDEN_LIST_ID` / `controlsId`) | **M-4c** (with `javaScriptEnabled: false`: **27** `<li>` inside the hidden list, **6** group headings, the box drawn) · **M-7** | ✅ COVERED (structural) + manual-only no-JS read |

**Cross-cutting rows (asserted across every requirement):**

| Req(s) | Behaviour | Type | Assertion |
|--------|-----------|------|-----------|
| SKILLS-01/04/05/06/07 | reduced motion across every surface | rendered (manual) | one read under `reducedMotion: 'reduce'` (`matchMedia` reads `true` in the same run): engine-chunk requests **0**; tile count **27** with every inline `opacity: 1`; no element carries a non-zero `stroke-dashoffset`; `getPhysicsBodyCount()` reads **0**; the hint's `transform` is **`none`**; the `sessionStorage` impulse flag is absent — **M-7**. The hint clause is only meaningful **paired with M-4's non-`none` matrix at 1440 px and 767 px**; alone it is satisfied vacuously by a hint with no tween at all |
| SKILLS-01/02/03 | no horizontal overflow at 320 px | rendered (manual) | `page.setViewportSize({ width: 320 })` → `documentElement.scrollWidth` **320** ≤ 320 and computed `overflow-x` **`visible`** (not `hidden`) on both `html` and `body`; the box measures **280 px**; the pill row wraps to **3** rows — **M-8** |
| QUALITY-06 / criterion 8 | ≥45 fps with 27 bodies under a 4× CPU throttle | rendered (manual) | CDP `Emulation.setCPUThrottlingRate({ rate: 4 })` + the `?debug=1` overlay's fps readout with the box in view: min **47.1** / mean **57.1** fps (mean frame delta **17.53 ms** vs the 22.2 ms budget) beside the unthrottled control (59.9–60.1). **The claim is main-thread capacity, not a display frame rate** — **M-9**, and `FPS_FLOOR`'s only carrier |
| All | the two amended probe pins stay green | probe | `npm run probe` → `✓ all 20 probes passed` with no `-FAIL` line; `primitives-ok` prints `demo surface {"splitWraps":4,"headingWraps":3,"eyebrowWraps":1,"revealWraps":0}` and `about-ok` prints `pageSurface 4/3/1/0` |

---

## ROADMAP success criteria → assertion map

| # | Criterion | Req | Automated assertion (probe + clause) | Rendered carrier — taken? | Verdict |
|---|-----------|-----|--------------------------------------|---------------------------|---------|
| 1 | The dashed box draws in (~1.2 s) then the 27 tiles drop, collide and settle | SKILLS-01, SKILLS-03 | `phase-05-pile` clauses 1, 4, 5, 7 (the draw constants, the geometry, the one trigger, the rect pair's key provenance) + clauses 10, 11 (the engine steps, the walls hold, no escape, the seed falls) | **M-1** (`stroke-dashoffset` 3604 → **0** at t≈1201 ms; reveal `1 → 0` and dash `"" → 1` in one frame; box **1280 px**) — taken, and **re-taken by the verifier** post-fix (max **3604**, 0 at t≈1201 ms). The drop/settle is carried by `pile`'s 600-step read and M-4's `tilesInsideBox 27/27` | ✅ PASS (structural half green; the draw's *timing* is rendered) |
| 2 | Dragging moves a tile; releasing throws it; tiles stack against the walls and floor | SKILLS-03 | `phase-05-fallback` clause 8 (the leaf-owned mouse, the paired listeners, the single release clamp, `Mouse.create(` absent) + `phase-05-pile` clauses 11, 12 (the walls hold over 600 steps; three static walls from the inner rect minus `FLOOR_INSET_PX`) | **M-2** (drag → `translate3d` follows the pointer; throw → **1347 px/s** vs the **1200 px/s** cap; `bodiesAfterDrag 27`) — taken and **re-taken by the verifier**; **CR-01** release-outside — **re-taken** (`zIndex 2 → 1`, `movedAfterRelease true`, `bodies 27/27`) | ✅ PASS |
| 3 | A pill highlights its matching tiles and dims the others to 40 % — no tile removed | SKILLS-05 | `phase-05-a11y` clause 10 (the raw opacity write, the `data-category` match, **no** `Composite` in the leaf, no `opacity` key in any `gsap.*(` call) | **M-3b** (22 at `0.4` / 5 at `1`; `bodies 27 → 27`; 27 tiles; reversible) — taken | ✅ PASS |
| 4 | Leaving the section fires one upward impulse, once per session | SKILLS-04 | `phase-05-fallback` clause 4 (exactly one `sessionStorage.setItem(` site, `getItem` before it, `impulse(` between them, `IMPULSE_FORCE_Y` / `IMPULSE_SESSION_KEY` named) | **M-6** (flag `null` → `"true"`; ≈5.0 px rise on the next resume; a second exit does not re-impulse; a non-physics session leaves the flag absent) — taken and **re-taken by the verifier** (`27 → 0 → 27`) | ✅ PASS |
| 5 | <768 px / reduced-motion / no-JS → static pile + tap-to-highlight; the engine is never loaded | SKILLS-06, SKILLS-04 | `phase-05-fallback` clauses 1, 2, 3, 7 (the row verbatim, the SSR static layer, the registry's `0`, no leaf `matchMedia`) + `phase-05-pile` clause 13 (the single guarded call site by character offset) | **M-3** (control **1** request; 767 px **0**; `reduce` **0** with `matchMediaReduce: true`; no-JS **0**) · **M-4** at 767 px · **M-4c** (27 `<li>`, no JS) · **M-5** (tap parity) — taken | ✅ PASS |
| 6 | The engine is lazy-loaded near the viewport, pauses off-screen **or when the tab is hidden**, and is destroyed on unmount and on resize below 768 px | SKILLS-04 | `phase-05-pile` clause 13 (one guarded import, one observer at 200 px, one `disconnect()`, one ticker pair, the registry write) + `phase-05-fallback` clause 6 (zero `Matter.Runner` / `requestAnimationFrame(`) + **clause 12 (the lifecycle: the off-screen pause, the `document` `visibilitychange` pair gating on `document.hidden`, the below-`PHYSICS_MIN_VIEWPORT_PX` destroy, the six-constituent teardown, the cleanup's `destroy()` — G-2)** | **M-3** (the load axes) · **M-6** (`bodies 27 → 0 → 27`, i.e. the loop really does stop on exit and resume) — taken. **The tab-hidden half has no rendered carrier**: the verifier's stated limit (b) records it as source-asserted, and until this pass it was not even that — clause 12 is now its carrier | ✅ PASS (structural, **after G-2**); the tab-hidden *event* is not read in a browser |
| 7 | A visually hidden list exposes all 27 skills while every tile is `aria-hidden` | SKILLS-07 | `phase-05-a11y` clauses 1, 2, 3, 4, 5, 9 | **M-4c** (27 `<li>`, 6 group headings, no JS) · **M-7** — taken | ✅ PASS |
| 8 | The pile holds ≥45 fps with 27 bodies under a 4× CPU throttle, and the icons render in `currentColor` | QUALITY-06 / SKILLS-02 | **`currentColor` half: `phase-05-a11y` clause 7** (`fill="currentColor"`, `focusable="false"`, 22 slugs) — green. **FPS half: no automated assertion exists and none can honestly be written in process** | **M-9** (4× throttle: min **47.1** / mean **57.1** fps, mean delta **17.53 ms** vs the 22.2 ms budget; unthrottled control 59.9–60.1) — taken and **re-taken** by the verifier (settled runs min 50.0 / 47.2 / 46.2, `aboveFloor true`) | **PARTIAL** — the `currentColor` half is COVERED; the **≥45 fps** half is **MANUAL-ONLY** and is the reason this file is not `nyquist_compliant` |

**Rendered-covered criteria, and whether the reads were taken:** criteria 1, 2, 3, 4, 5, 6, 7 and 8
each have a rendered carrier that **was taken** in `05-RENDERED-EVIDENCE.md` (see the carrier column).
The verifier **re-took** M-1, M-2, **CR-01** (release-outside), M-6 and M-9 on a fresh production
server; M-3, M-3b, M-4, M-4c, M-5, M-7 and M-8 rest on the 05-05 reads — the verification report
records them as *unchanged by the fix pass* by reasoning (no fix touches the load predicate or the SSR
path), **not** by a second read. That distinction is recorded here rather than smoothed.

---

## Wave 0 Requirements

- [x] **The install.** `matter-js ^0.20.0` (runtime) and `@types/matter-js ^0.20.2` (dev) installed
      behind the recorded `OK` package-legitimacy audit (05-03 Task 1; `05-SECURITY.md` T-5-14)
- [x] **`tsconfig.probe.json`'s `include` change.** Gained `src/lib/physics/pile-engine.ts` and
      `src/components/skills/skills-constants.ts`, each in the same commit as the module it compiles
      (05-03 Task 1; 05-01 Task 2) — an **additive** compile change, not a pin amendment
- [x] `scripts/probe/phase-05-pile.ts` — SKILLS-01/02/03/04: the constants required in process, the
      spec-read matter/fill values, the one merge, the box geometry, the trigger/scale budgets, the
      draw keys' provenance, the zero render surface, the in-process engine, the walls/no-ceiling
      behaviour, the engine's own source, the one guarded import, the runner append
- [x] `scripts/probe/phase-05-a11y.ts` — SKILLS-01/02/05/07: `aria-hidden` on the tile root and the
      world layer, zero focusables, the one `<h2>` + id, the sr-only list, the bare-colour-token ban,
      the closed fill tokens, the 22 monochrome slugs + `Object.hasOwn`, the pills, the dim, the hint
      bounce, **and the eyebrow clause added by this pass (G-1)**
- [x] `scripts/probe/phase-05-fallback.ts` — SKILLS-04/06: the `dragSystem` row verbatim, the SSR
      static layer, the registry's `0`, the impulse's guard order, `TILE_PRESENTATION`'s identity,
      the frame-source bans, the drag/throw pairs, the hover lift, the predicate pin, the stacking
      writes, **and the lifecycle clause added by this pass (G-2)**
- [x] **`scripts/probe/run.cjs` — appended** the three labels (`pile`, `a11y`, `pile-fallback`) to
      `PROBES` (**never replacing the array**; 03-05's standing rule). 17 → 20.
      `phase-05-pile` clause 14 source-asserts the append and the distinct `pile-fallback` label.
- [x] **The two probe-pin amendments, in the same commit as their cause:** `phase-03-primitives.ts`'s
      page-surface tuple `5/4/1/0 → 4/3/1/0` **and** `phase-04-about.ts`'s four regex literals (plus
      its cosmetic log string) — commit `bcb0404`
- [x] The section-local constants module (`src/components/skills/skills-constants.ts`) and the §3a
      `globals.css` variables — the homes every new number has, so `src/lib/motion/tokens.ts` gained
      nothing and the budget line did not move
- [x] **`src/components/sections/skills.tsx` was created, not reworked**, plus the `page.tsx` edit
      that mounts it
- [x] **No framework install** — no jest, vitest, jsdom or new test dependency entered; the harness
      exists and is wired as `workflow.test_command`
- [x] The rendered reads needed no new infrastructure (Playwright 1.64.1 + Chromium installed) and
      were taken as one-off scripts with the command recorded verbatim

*No shared fixtures and no framework install: the existing probe harness was extended, not replaced.*

---

## Manual-Only Verifications

These are the requirement *behaviours* no Node probe can carry — an in-process harness has no browser,
so `gsap.ticker` has no callbacks, `matchMedia` has no media, `IntersectionObserver` has no
intersection, and there is no viewport. They are recorded as **command + observed value** in
`05-RENDERED-EVIDENCE.md`, **not asserted** — and they were **taken**, not deferred. The evidence
column names the read and the value it observed.

| # | Behavior | Requirement | Why it is not probeable | Evidence (recorded read — taken) |
|---|----------|-------------|-------------------------|----------------------------------|
| M-1 | The dashed box **draws in** over 1200 ms on first view, then the dash pattern takes over | SKILLS-01 | A live `ScrollTrigger` fire and a tween's per-frame progress are browser facts. | `node .playwright-mcp/gsd-m1-draw.cjs http://localhost:3511` → box **1280 px**; reveal `stroke-dashoffset` max **3600** (the EVIDENCE-file take) → **`0`** at t≈1207 ms; reveal opacity `1 → 0`, dash rect `"" → 1` in the same frame. **Verifier re-take** post-IN-04: max **3604** → 0 at t≈1201 ms. |
| M-2 | A tile can be **dragged and thrown**; the release velocity is clamped | SKILLS-03 | Needs a live pointer and the engine stepping on the shared ticker. | `node .playwright-mcp/gsd-m2-drag.cjs …` → `transformBefore` → `transformDuringDrag` → `transformAfterRelease`, `bodiesAfterDrag 27`, `withinCap true` (post-release peak **1347 px/s** vs the **1200 px/s** cap; drag-phase 6994 px/s reported separately). **CR-01 re-take:** `pointerReleasedOutside true`, `zIndex "2" → "1"`, `postReleaseSamples 6`, `movedAfterRelease true`, `bodies 27/27`, `pageErrors []`. |
| M-3 | The engine chunk is requested **zero** times at 767 px, under `reducedMotion: 'reduce'`, and with `javaScriptEnabled: false` | SKILLS-04 | Network requests for a lazily-imported chunk are browser facts. | `node .playwright-mcp/gsd-m3-axes.cjs …` → **control** (1440, JS, no reduce) **1** request; **767 px 0**; **`reduce` 0** with `matchMediaReduce: true`; **no-JS 0**; 27 tile slots and 27 hidden-list items on every axis. |
| M-3b | A pressed pill dims the non-matching tiles to **40 %** and removes **no** body | SKILLS-05 | A press + a DOM-opacity write + a live body count. | `node .playwright-mcp/gsd-m3b-dim.cjs …` → **22** tiles at `opacity: 0.4` (categories 2–6), **5** at `1`; `aria-pressed` `true`; overlay `bodies` **27 before and after**; **27** tiles present; second press → every tile `1`, all `aria-pressed` `false`. |
| M-4 | The static pile renders at the **seeded rest positions** with **no** interaction below 768 px — and the hint bounce still runs there | SKILLS-06, SKILLS-01 | Viewport + handler-attachment + computed-transform facts. | `node .playwright-mcp/gsd-m4-static.cjs …` → **767 px**: 27 tiles at **27 distinct seeded** `left`/`bottom`/`rotate`, `LLMs` at `330/372/−14`, 6 pills at ≥44 px, **0** pointer listeners on a tile / the world layer / the box, engine requests **0**, hint `transform = matrix(1,0,0,1,0,0.9295)` (**non-`none`**). **1440 px**: 22 logos, 27 labels, `overflowingTiles []`, `tilesInsideBox 27/27`, hint `matrix(1,0,0,1,0,1.0838)`. |
| M-4c | The hidden list is present with **no JS** | SKILLS-07 | Server markup vs. hydration. | `node .playwright-mcp/gsd-m4c-nojs.cjs …` → `javaScriptEnabled: false`: **27** `<li>` inside `#skills-list`, **6** group headings, **33** total `<li>`, box drawn (reveal opacity **0** / dash **1**), 27 tile slots, **0** engine requests. **No hydration signal is possible on this axis**, stated rather than invented. |
| M-5 | **Tap-to-highlight** delivers the pill highlight at mobile width | SKILLS-06 / D-15 | A touch tap and the pill's pressed state. | `node .playwright-mcp/gsd-m5-tap.cjs …` → 767 px with `hasTouch`: **22** at `0.4` / **5** at `1`, `aria-pressed` `true`, **0** pointer listeners anywhere, second tap restores; the tapped tile keeps its seeded `rotate(-0.2deg)`. |
| M-6 | The once-per-session upward **impulse** fires exactly once and writes its flag only when it fires | SKILLS-04 / D-16 | A live exit observer + `sessionStorage`. | `node .playwright-mcp/gsd-m6-impulse.cjs …` → flag `null` → `"true"` on the first exit (`bodiesAfterExit 0`); on resume **5 upward frames**, y **326.13 → 321.12** (≈**5.0 px**); a second exit **does not** re-impulse; a non-physics session leaves the flag **absent** with `bodies 0`. **Verifier re-take:** `27 → 0 → 27`. |
| M-7 | Under **reduced motion** every surface is correct | SKILLS-01/04/05/06/07 | `matchMedia` + computed visibility are browser facts. | `node .playwright-mcp/gsd-m7-reduce.cjs …` → `matchMediaReduce: true`; engine requests **0**; **27** tiles all at inline `opacity: 1`; **no** non-zero inline `stroke-dashoffset`; overlay `bodies` **0**; hint `transform: none`; impulse flag **absent**. **Read as a pair with M-4** — alone, a `none` is satisfied vacuously by a hint with no tween at all. |
| M-8 | At **320 px** the section wraps with no horizontal overflow | SKILLS-01/02/03 (QUALITY-05) | A viewport fact. | `node .playwright-mcp/gsd-m8-320.cjs …` → `scrollWidth` **320** ≤ 320; computed `overflow-x` **`visible`** on both `html` and `body`; box **280 px** (114 tall); world transform `matrix(0.21875, …)`; pill row **3** rows (tops 204/260/316); eyebrow / `<h2>` / hint each **280 px** with `scrollWidth === clientWidth`; **0** engine requests. |
| M-9 | The pile holds **≥45 fps with 27 bodies under a 4× CPU throttle** | QUALITY-06 / criterion 8 | A CDP throttle and a live frame read. | `node .playwright-mcp/gsd-m9-fps.cjs …` → 4× throttle: `minFps` **47.1**, `meanFps` **57.1**, mean frame delta **17.53 ms** vs the 22.2 ms budget, `aboveFloor true`, `bodies 27`; unthrottled control 59.9–60.1 fps (mean delta 16.67 ms). **Verifier re-take (settled):** min **50.0 / 47.2 / 46.2**, `aboveFloor true`. **This is a main-thread-capacity claim, not a display frame rate** — the throttle slows the main thread and the number reports the headroom the engine's per-frame `step` leaves on it. **`FPS_FLOOR` is declared in `skills-constants.ts` and is not asserted from source**: this read is its only carrier. |

**Also manual-only, recorded with the read that takes it:** the box draw-in (M-1), the drag/throw and
the release-outside path (M-2 / CR-01), the three zero-request axes (M-3), the pill 40 % dim (M-3b),
the static fallback at 767 px / reduced motion / no-JS (M-4, M-4c), the tap-to-highlight (M-5), the
once-per-session impulse (M-6), the reduced-motion surfaces (M-7), the 320 px wrap (M-8), and the
45 fps-under-4×-CPU-throttle read (M-9).

### Falsified or superseded seeded claims (recorded so a reader is not misled)

- **The seeded per-task table's `5-NN-MM` keys were derived, not shipped.** The five plans shipped
  **11 task commits**; the table above is re-keyed to the plans that actually landed.
- **"Criterion 6's tab-hidden pause is source/probe-asserted"** was **false** — grep found zero
  occurrences of `stopLoop` / `startLoop` / `onScreen` / `visibilitychange` / `attachViewport` /
  `onEngineResize` across `scripts/probe/`. That is gap **G-2**, filled by `phase-05-fallback` clause 12.
- **"SKILLS-01's eyebrow is covered by `phase-05-pile`'s box geometry"** was **false** — nothing
  asserted the eyebrow. That is gap **G-1**, filled by `phase-05-a11y` clause 12.
- **The seeded budget literal `61358 / 82` is the Phase-3/4-era line.** The phase-start baseline is
  `total 61355 ceiling 61440 headroom 85`; the assertion is baseline-relative, and the baseline file
  is the authority.
- **The seeded "17 green probes" is now 20.** Phase 5 appended `pile`, `a11y`, `pile-fallback`.
- **The seeded Threat Ref column read `—` throughout.** `05-SECURITY.md` now exists
  (`T-5-01`…`T-5-33`); the probe-enforced subset is mapped under the per-plan map above.
- **`05-VERIFICATION.md`'s limit (b) overstates the tab-hidden coverage.** It reads "remains
  source/probe-asserted"; before this pass it was **neither** — only the observer's existence was
  pinned. Clause 12 is now the carrier, and the *event* (a real `visibilitychange` in a browser)
  remains unread.
- **The 05-05 harness's reduced-motion axis was a silent no-op.** `emulateMedia` was passed to
  `browser.newContext()`, which ignores it, so three reads' "reduce" axes were ordinary sessions
  until 05-05 deviation 2 fixed them and made every reduced-motion read prove `matchMediaReduce: true`.

---

## Validation Sign-Off

- [x] All plans have an `<automated>` verify or Wave 0 dependency (the 05-05 row is the
      rendered-read + evidence plan; its obligation is a recorded read, not a behaviour to assert)
- [x] Sampling continuity: no 3 consecutive plans without automated verify
- [x] Wave 0 covers all MISSING references (the install, the `tsconfig.probe.json` `include` change,
      the three probes, the `run.cjs` append, and the two probe-pin amendments in the same commit)
- [x] No watch-mode flags
- [x] Feedback latency < 180 s (build-dominated — the template default of 3 s does not apply)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set: PARTIAL.** All 7 SKILLS ids and all 8
      ROADMAP criteria have a green automated assertion for their structural behaviours, and the two
      gaps this pass found (G-1, G-2) are filled and RED-demonstrated — but **criterion 8's ≥45 fps
      half has no automated assertion and cannot honestly have one in process**, and the phase's real
      verification surface is rendered. Those behaviours are listed under Manual-Only Verifications
      with the evidence that each was actually taken.

**Approval:** validated 2026-10-18 (PARTIAL — automated coverage complete for SKILLS-01…SKILLS-07's
structural behaviours and for criteria 1–7 plus criterion 8's `currentColor` half; 10 rendered
behaviours manual-only with recorded evidence; criterion 8's fps half manual-only; 2 coverage gaps
found and filled with RED-demonstrated assertions).

---

## Validation Audit

<!-- Metrics are appended by /gsd-validate-phase (verify:post step hook, cap: nyquist) through
     `gsd-tools verification append-audit`, which writes the dated block below. The prose trail
     here is the reasoning that block summarises. -->

**Audit trail:**

- 2026-10-18 — **State D** (this file existed as a `plan-phase` seed keyed by research rows; all five
  PLAN + five SUMMARY artifacts, `05-VERIFICATION.md`, `05-RENDERED-EVIDENCE.md`, `05-SECURITY.md`,
  the three Phase-5 probes, the two amended Phase-3/4 probes and `run.cjs` are present). Re-keyed the
  map to the five shipped plans, re-read the three `scripts/probe/phase-05-*.ts` probes, the two
  amended probes (`phase-03-primitives.ts`'s `4/3/1/0`, `phase-04-about.ts`'s four regexes),
  `run.cjs`, `REQUIREMENTS.md` (SKILLS-01…07), `ROADMAP.md` §Phase 5 (the 8 criteria),
  `05-budget-baseline.txt` and the leaf/section sources, and re-executed the canonical chain on the
  shipped tree.
- **Executed this pass (all green):** `rm -rf .next` · `npx tsc --noEmit` exit 0 · `npm run lint`
  `✔ No ESLint warnings or errors` · `npm run build` exit 0 (`✓ Compiled successfully`,
  `✓ Generating static pages (8/8)`) · `npx tsc -p tsconfig.probe.json` exit 0 · `npm run probe` →
  the 20 probe lines (`tracer-ok` … `about-ok`, `pile-ok`, `a11y-ok`, `pile-fallback-ok`) then
  **`✓ all 20 probes passed`**. Budget re-measured:
  `phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)` — **byte-identical before and
  after this pass**, because both added clauses live in `scripts/probe/` (outside the measured paths).
- **Coverage verdicts (per requirement):** SKILLS-01 — **COVERED** (the constants, the spec-read
  matter/fill values, the box geometry, the one trigger, the one scale site, the draw keys'
  provenance, the pills, the hint bounce, and now the eyebrow); the draw-in and the hint's running
  bounce are manual-only (M-1, M-4). SKILLS-02 — **COVERED** (the closed fill tokens, the 22
  monochrome slugs, `Object.hasOwn`, `currentColor`, the tile-count identity); the rendered logos are
  manual-only (M-4 at 1440 px, M-8). SKILLS-03 — **COVERED** (a real 27-body engine constructed and
  exercised in process, the walls/no-ceiling behaviour over 600 steps, the drag/throw wiring, the
  single release clamp); the drag/throw and the release-outside path are manual-only (M-2, CR-01).
  SKILLS-04 — **COVERED** (the one guarded import by character offset, one observer, one ticker pair,
  the registry writes, the impulse's guard order, the tree-wide frame-source bans, **and now the
  pause/resume/destroy lifecycle**); the three zero-request axes and the impulse are manual-only
  (M-3, M-6). SKILLS-05 — **COVERED** (the raw opacity write, the `data-category` match, no
  `Composite`); the dim is manual-only (M-3b). SKILLS-06 — **COVERED** (the row verbatim, the SSR
  static layer, the registry's `0`, `TILE_PRESENTATION`'s identity with `LLMs` at `330/372/−14`);
  the 767 px pile and the tap are manual-only (M-4, M-5). SKILLS-07 — **COVERED** (aria-hidden on
  tile root and world layer, zero focusables, one `<h2>`, the sr-only groups, the bare-colour-token
  ban); the no-JS list is manual-only (M-4c).
- **Coverage verdicts (per ROADMAP criterion):** 1 PASS · 2 PASS · 3 PASS · 4 PASS · 5 PASS ·
  6 PASS (structural, **after G-2**; the tab-hidden *event* is not read in a browser) · 7 PASS ·
  **8 PARTIAL (`currentColor` COVERED; ≥45 fps MANUAL-ONLY)**. **All 8 criteria have a green
  automated assertion for at least one named behaviour**; all eight have a rendered carrier that was
  taken.
- **Gap G-1 (SKILLS-01, the eyebrow) — FILLED.** SKILLS-01 names "eyebrow (02)" and nothing asserted
  it. New clause 12 in `scripts/probe/phase-05-a11y.ts`: the spec's own `sections[skills].index`
  read as data and asserted `'02'`, the section's eyebrow template starting with that literal +
  `EYEBROW_SEPARATOR`, the separator declared once and the locked `' — '`, the node a `<p>` with the
  eyebrow role classes, and the copy from the `skills` chrome namespace through the four keys.
  **GREEN** (`a11y-ok`, `eyebrow {index:02,separator:true,p:true}`). **RED demonstrated:**
  `` {`02${EYEBROW_SEPARATOR} `` → `` {`03${EYEBROW_SEPARATOR} `` in an in-memory copy → `A11Y-FAIL`.
  No `src/` file written.
- **Gap G-2 (SKILLS-04 / criterion 6, the pause/resume/destroy lifecycle) — FILLED.** No probe
  asserted `stopLoop` / `startLoop` / `onScreen` / `visibilitychange` / `attachViewport` /
  `onEngineResize`, so criterion 6's tab-hidden pause and below-768 destroy were uncovered and the
  `visibilitychange` pair could be deleted at both ends without breaking clause 8's 8/8 symmetry. New
  clause 12 in `scripts/probe/phase-05-fallback.ts`: the `onScreen` read from `intersectionRatio` and
  the off-screen branch's `stopLoop()`, the one `document` `visibilitychange` add + one symmetric
  remove, the handler's own body gating on `document.hidden` / `if (onScreen) startLoop()`,
  `onEngineResize`'s `PHYSICS_MIN_VIEWPORT_PX` test and `destroy()`, the destroy path's six
  constituents, and the effect cleanup's `destroy()`. **GREEN** (`pile-fallback-ok`,
  `lifecycle {"onScreen":true,"visibilityPair":true,"hiddenPause":true,"belowBoundaryDestroy":true}`).
  **RED demonstrated:** the `visibilitychange` add **and** remove deleted in an in-memory copy (8/8
  symmetry intact) → `PILE-FALLBACK-FAIL`. No `src/` file written.
- **Debug iterations:** 0 assertion failures. Both added clauses passed on the correct tree at their
  first run; the two RED captures were in-memory mutations served through a monkeypatched
  `readFileSync`, so **no `src/` file was modified** by this pass. No implementation defect was found,
  so nothing was escalated.
- **Not a gap, recorded as a limit:** `FPS_FLOOR` (45) is declared in `skills-constants.ts` and read
  by nothing in source — M-9 is its only carrier, and asserting a frame rate from source would be a
  false assertion. This is criterion 8's manual-only half.
- **Not a gap, recorded as a limit:** the provider's `usePrefersReducedMotion()` export and the leaf's
  import of it are asserted by `npx tsc --noEmit` in the canonical chain, not by a probe clause.
- **Residue.** The 10 Manual-Only behaviours above have no automated verdict by construction (the draw
  reaching 0, the drag/throw, the release-outside path, the 40 % dim, the seeded static pile, the
  no-JS list, tap-to-highlight, the once-per-session impulse, the 320 px wrap, the ≥45 fps read). Each
  was taken and recorded; the fps read's thin margin is stated in M-9 rather than smoothed.
- **Additivity.** This pass created/modified only
  `.planning/phases/05-skills-physics-section/05-VALIDATION.md`,
  `scripts/probe/phase-05-a11y.ts` and `scripts/probe/phase-05-fallback.ts`. `src/`,
  `05-VERIFICATION.md`, `05-RENDERED-EVIDENCE.md`, `05-SECURITY.md`, `REVIEW.md`,
  `phase-03-primitives.ts`, `phase-04-about.ts`, `phase-03-raf.ts` and `phase-03-props.ts` were not
  modified.

## Validation Audit 2026-10-18

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |
| Manual-only | 10 (M-1…M-9, with M-3b / M-4c sub-reads) |
| Plans audited | 5 (11 task commits) |
| Requirements with an automated assertion | 7 |
| ROADMAP criteria with a green automated assertion | 8 (criterion 8's ≥45 fps half is manual-only) |
