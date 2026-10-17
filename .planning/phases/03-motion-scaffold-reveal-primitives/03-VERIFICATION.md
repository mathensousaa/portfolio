---
phase: 03-motion-scaffold-reveal-primitives
verified: 2026-10-17T16:44:35Z
status: passed
score: 8/8 must-haves verified
covered_files:
  - docs/CONVENTIONS.md
  - package.json
  - scripts/probe/phase-03-budget.ts
  - scripts/probe/phase-03-debug.ts
  - scripts/probe/phase-03-fallback.ts
  - scripts/probe/phase-03-primitives.ts
  - scripts/probe/phase-03-props.ts
  - scripts/probe/phase-03-raf.ts
  - scripts/probe/run.cjs
  - src/app/[locale]/layout.tsx
  - src/app/[locale]/page.tsx
  - src/components/motion/debug-overlay.tsx
  - src/components/motion/reveal.tsx
  - src/components/motion/split-reveal.tsx
  - src/globals.css
  - src/lib/motion/eases.ts
  - src/lib/motion/fallback-matrix.ts
  - src/lib/motion/physics-registry.ts
  - src/lib/motion/tokens.ts
  - src/providers/motion-provider.tsx
  - tsconfig.probe.json
covered_digest: "v3:sha256:97aafa955fe6dcc10f984fa3db0fef12c9feec2a7e6ff43b20ea0a5261143b20"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: null
  previous_score: null
  gaps_closed: []
  gaps_remaining: []
  regressions: []
gaps: []
human_verification: []
---

# Phase 3: Motion Scaffold & Reveal Primitives — Verification Report

**Phase Goal:** One scroll engine, one RAF loop, one five-name ease library and one family of reveal
primitives power the whole site — with reduced-motion honoured from the first tween.

**Verified:** 2026-10-17T16:44:35Z
**Status:** passed
**Re-verification:** No — initial verification (no prior `*-VERIFICATION.md` in the phase directory).

## Goal Achievement

This is a **foundation/scaffold phase** by the roadmap's own framing ("Motion is a parallel system,
not code sprinkled through sections. Building it once here (and reusing it in Phases 4-8)"). Its
deliverable is infrastructure — an engine, a loop, an ease registry, two primitives, a declaration
surface and a flag-gated instrumentation overlay — with no end-user UX. The rendered criteria
(a demo reveal, the reduced-motion toggle, the debug readouts) are infrastructure behaviours, not
user-facing surfaces.

Every claim below was re-derived from the tree, not taken from a SUMMARY. The previously falsified
claim (criterion 2's live-toggle half, `03-RENDERED-EVIDENCE.md` read 3b / `WINDOWS.md` entry 11) was
**reproduced by this verifier** in `next dev` (StrictMode) and `next build && next start` and no
longer reproduces.

### Observable Truths

| # | Truth (ROADMAP success criterion) | Status | Evidence |
|---|---|---|---|
| 1 | Lenis smooths scroll and one shared RAF loop drives both Lenis and the GSAP ticker; a demo reveal animates in lockstep with scroll, with no jitter, double-tick or lag spike | ✓ VERIFIED | Probe `phase-03-raf` counts (gate output): `new Lenis(` 1, `gsap.ticker.add(` 1, `lenis.raf(` 1, `lagSmoothing(0)` 1, `requestAnimationFrame(` 0 across `src/`. Verifier browser read, dev (`:3010`) **and** prod (`:3012`): live trigger count **6 at load** (not 12 — a doubled creation pass would read 12) → 1 after a full pass; fps readout live. Lockstep read at both: the second shell's line walks `from` (5° rotation + one line-height offset) → identity monotonically across scrollY 420→600, firing at headingTop 584/720 = the spec's 82% line. Source: `src/providers/motion-provider.tsx:97-103` |
| 2 | With `prefers-reduced-motion: reduce` Lenis is destroyed (native scrolling takes over), every reveal appears instantly with nothing left hidden, and toggling the OS setting applies without a reload | ✓ VERIFIED | Source: `motion-provider.tsx:89-95` (returns before constructing) + `:113-120` (cleanup is the single teardown: ticker remove, lag-smoothing restore, scroll unsubscribe, `lenis.destroy()`). Probe asserts that teardown list. Verifier browser read, prod: under `reduce` the document element's class list drops the engine token and all five shell headings read opacity 1 / transform none / height 14px; **0** elements carry an inline zero opacity. Live toggle at scroll offsets **0 / 800 / 1500 / 3000 / bottom(4712)** — the four offsets that falsified this claim pre-fix — now all clean in prod, and 3000 / bottom clean in dev: 5 headings, 6 reveal wrappers, page title intact, no `TypeError`, no locale error boundary. No-JS: served `/en` (28,558 B) carries all five heading ids, the footer copy and **0** inline zero-opacity occurrences. |
| 3 | The reveal primitives cover heading lines+chars, the serif italic accent, paragraph lines and eyebrow chars, and the hero title is deliberately never split | ✓ VERIFIED | Probe `phase-03-primitives` (gate output): variants `[heading, serifAccent, paragraph, eyebrow, timelineEntry]`, ids mapped to the five spec rows, config `heading {type lines,chars, mask lines}`, `paragraph {lines}`, `eyebrow {chars}`, the two no-split rows `{}`; dropped rows `[hero.display, counter.scramble]` read from the spec at run time; **one** `SplitText.create` call site in `src/`. Hero half: `grep -cE 'SplitReveal|SplitText' src/components/sections/hero.tsx` → **0**; `HERO_DISPLAY_SPLIT='NONE'` + reason declared (`src/lib/motion/fallback-matrix.ts:118,126`) and asserted by `phase-03-fallback`. Per-variant `from` geometry (`REVEAL_FROM`, `tokens.ts:92-98`) matches the spec's own rows exactly. |
| 4 | The ease library exposes exactly 5 named eases, and every tween written in later phases references one of those names | ✓ VERIFIED (registry closure) | `src/lib/motion/eases.ts:14-20` — exactly five keys, no sixth. Probe `phase-03-raf` (gate output): `registry [entrance, ui, handoff, magnetic, soft]` set-equal to the spec's own ease table, and `withCss [entrance, ui]` equals the spec's CSS-bearing subset; the spec's `$comment` key is excluded. The phase's own tweens resolve by registry key (`EASES[...]`). *Stated limit:* the "later phases" clause is a forward constraint on code that does not exist yet (Phases 4-8) — it is unfalsifiable today, not unverified. |
| 5 | A `?debug=1` query flag overlays live fps, the count of active ScrollTriggers and the physics body count | ✓ VERIFIED | Verifier browser read, dev **and** prod, `?debug=1`: overlay present, `aria-hidden`, exactly three readouts (`fps` live and changing — 60.0 → 60.1 → 45.2; `triggers` 6 → 1; `bodies` 0). Without the flag: 0 overlay elements and 0 instrumentation slots — absent from the document. Probe `phase-03-debug` (gate output): one `window.location.search` read, one ticker subscription + its teardown, the documented instrumentation layer, one pointer-events declaration, search-params-hook offenders 0. Source `src/components/motion/debug-overlay.tsx:61-88` |
| 6 | The motion layer stays within the ≤60 KB gz budget, and no tween animates width, height, top or left (progress bars use scaleX on a fixed-width element) | ✓ VERIFIED | Verifier gate run: `phase-03-budget total 60953 ceiling 61440 headroom 487 (own files 8)` — ceiling parsed from the spec's `performanceBudget.jsBudget` sentence at run time (`phase-03-budget.ts:176-186`), no kilobyte literal in the probe; all five declared artifacts must exist or the probe fails. `phase-03-props`: the 8 motion-layer files carry **zero** violating animated keys. *Stated limit:* the tree-wide scan reports 2 **pre-existing** violations outside the motion layer (`src/components/ui/text-fill.tsx` → `height`, `src/components/ui/number-ticker.tsx` → `val`), declared as a closed exception list with reasons and not introduced by this phase. The `scaleX` clause is vacuous today — no progress bar exists until Phase 7. |
| 7 | ScrollTrigger refreshes after fonts and images load, and no trigger uses `invalidateOnRefresh: false` | ✓ VERIFIED | `motion-provider.tsx:106-111` — one fonts-resolved refresh plus per-pending-image load listeners; `refreshTriggers()` at `:43-45` calls the deferred/coalesced `ScrollTrigger.refresh(true)`. `SCROLLTRIGGER_DEFAULTS = { invalidateOnRefresh: true }` (`tokens.ts:125-127`) applied once via `ScrollTrigger.defaults` (`:27`). `grep -rn invalidateOnRefresh src/` → exactly one hit, the `true` default; zero `false` anywhere. Probe asserts the refresh call and the listener pair. |
| 8 | (backstop-tagged truth, plan 03-01) At 320px the motion layer introduces no horizontal overflow, and no root-level horizontal-overflow clip is used as the fix | ✓ VERIFIED | **Confirmed by direct observation**, so not abstained. Verifier browser read at 320×640 with reveals active, scrolled to the bottom: `innerWidth 320`, `documentElement.scrollWidth 320`, `overflowX false`, **0** elements extending past the viewport. Source: `grep -rn 'overflow-x-hidden|overflow-hidden' src/globals.css src/app/` → none, so no root clip is used as the fix. |

**Score:** 8/8 truths verified (0 present-behavior-unverified, 0 abstained).

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `src/providers/motion-provider.tsx` | Lenis instance + `gsap.ticker` wiring, plugin registration, reduced-motion context | ✓ VERIFIED | 128 lines; one engine, one ticker step, one destroy, symmetric cleanup |
| `src/lib/motion/eases.ts` | exactly 5 named eases | ✓ VERIFIED | 5 keys, matches the spec's ease table |
| `src/lib/motion/tokens.ts` | single home for every motion number | ✓ VERIFIED | import-free; every value a named constant |
| `src/lib/motion/fallback-matrix.ts` | fallback-matrix declaration surface (8 systems × 4 axes) | ✓ VERIFIED | `Record<FallbackSystem, FallbackRow>`; a missing/duplicated system is a compile error |
| `src/lib/motion/physics-registry.ts` | typed physics-body-count accessor | ✓ VERIFIED | `getPhysicsBodyCount` returns the declared 0; round-trips 27 (probe) |
| `src/components/motion/reveal.tsx` | `Reveal` — generic transform/opacity wrapper | ⚠️ ORPHANED | Exists, substantive (120 lines), exported — but **no consumer in `src/`** after the WR-06 fix dropped shell 7's outer `Reveal`. A delivered library primitive awaiting Phases 4-8; see Anti-Patterns |
| `src/components/motion/split-reveal.tsx` | `SplitReveal` — the five-variant split primitive | ✓ VERIFIED | Wired: 6 wraps on the demo surface; one `SplitText.create` |
| `src/components/motion/debug-overlay.tsx` | `?debug=1` instrumentation overlay | ✓ VERIFIED | Mounted once from the locale layout; `return null` when the flag is off (correct, not a stub) |
| `@media (prefers-reduced-motion: reduce)` rule in `src/globals.css` | the reduced-motion belt | ✓ VERIFIED | `src/globals.css:309-315`, scoped to the reveal marker, with the important flag |
| seven-shell demo surface in `src/app/[locale]/page.tsx` | 7 shells, reveals on the placeholder headings | ✓ VERIFIED | Sections 1-7; 5 heading + 1 eyebrow wraps; hero untouched |
| six `scripts/probe/phase-03-*.ts` probes | raf, budget, props, primitives, fallback, debug | ✓ VERIFIED | All present, compiled, 13/13 green |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| locale layout (Server Component) | `motion-provider.tsx` (client leaf) | import + mount | ✓ WIRED | `layout.tsx:15,94`; layout has no client directive |
| provider | Lenis → `gsap.ticker` → `ScrollTrigger.update` | the one-loop wiring | ✓ WIRED | `motion-provider.tsx:97-103`; probe asserts each call site |
| provider | `tokens.ts` | LENIS_CONFIG + all constants | ✓ WIRED | `motion-provider.tsx:9-15`; no retyped value |
| `page.tsx` | `split-reveal.tsx` → the caller's own heading | children passed verbatim | ✓ WIRED | `page.tsx:20-60`; probe asserts the demo-surface counts |
| primitives | `globals.css` reduced-motion belt | the `data-reveal` marker | ✓ WIRED | `reveal.tsx:114`, `split-reveal.tsx:326` → `globals.css:310` |
| `debug-overlay.tsx` | the phase's single ticker | subscribe, never start a frame source | ✓ WIRED | `debug-overlay.tsx:84-87`; probe asserts one subscription + teardown |
| `debug-overlay.tsx` | `physics-registry.ts` | third readout | ✓ WIRED | `debug-overlay.tsx:7,80` |
| `fallback-matrix.ts` | `docs/mockup-spec.json` | per-cell verbatim values | ✓ WIRED | `phase-03-fallback` compares every cell at run time |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Clean-build gate chain | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` | every stage exit 0; `✓ all 13 probes passed` | ✓ PASS |
| Probe suite is not vacuous — budget ceiling is spec-read | read `phase-03-budget.ts:176-186` | ceiling parsed from the spec sentence via one regex; no KB literal in the file | ✓ PASS |
| Probe suite is not vacuous — ease registry vs spec names | gate output `phase-03-raf eases` | registry set-equal to the spec's ease keys; CSS-bearing subset matches | ✓ PASS |
| Criterion 1 — one loop, no double-tick (dev, StrictMode) | Playwright at `:3010`, `?debug=1` | triggers 6 at load (not 12) → 1 after a pass; fps live; 0 page errors | ✓ PASS |
| Criterion 1 — one loop, no double-tick (prod) | Playwright at `:3012`, `?debug=1` | triggers 6 at load → 1 after a pass; fps live; 0 page errors | ✓ PASS |
| Criterion 1 — reveal in lockstep with scroll | Playwright, step scrollY, read the split line's computed transform | monotonic `from` → identity, fires at the 82% line (dev and prod) | ✓ PASS |
| **Criterion 2 — CR-01 reverse toggle at a scrolled position** | Playwright, prod `:3009`, offsets 0/800/1500/3000/bottom | **all clean** — 5 headings, 6 reveals, no `TypeError`, no error boundary | ✓ PASS (defect fixed) |
| **Criterion 2 — CR-01 reverse toggle, dev (StrictMode)** | Playwright, dev `:3010`, offsets 3000/bottom | **clean** | ✓ PASS (defect fixed) |
| Criterion 2 — nothing left hidden after the toggle | Playwright, prod, bottom + reverse toggle | 0 elements with an inline zero opacity; all headings opacity 1 / transform none | ✓ PASS |
| Criterion 2 — no JavaScript | `curl http://localhost:3009/en` | 0 inline zero-opacity occurrences; all 5 heading ids; footer copy present; overlay absent | ✓ PASS |
| Criterion 2 / A5 — reload at a restored scroll position | Playwright, prod: scroll to bottom, reload | offset restored to 4712; 0 hidden; 5 headings at opacity 1 | ✓ PASS |
| Criterion 5 — debug readouts, flag on/off | Playwright, dev and prod | 3 live readouts with the flag; 0 overlay elements without it | ✓ PASS |
| Backstop truth — 320px overflow | Playwright at 320×640, reveals active | `scrollWidth 320` = viewport; 0 offenders | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| MOTION-01 | 03-01, 03-02, 03-03, 03-04, 03-05 | one RAF loop; reduced motion destroys Lenis and falls back to native scroll, applied live | ✓ SATISFIED | criteria 1, 2, 5, 7 + the probe suite + the verifier's dev/prod reads |
| MOTION-04 | 03-03, 03-04 | SplitText primitives over the text variants; the hero title is never split | ✓ SATISFIED | criterion 3 + `phase-03-primitives` / `phase-03-fallback` |
| MOTION-07 | 03-01, 03-02, 03-04, 03-05 | ≤60 KB budget; no geometry tweens; refresh after fonts+images; `?debug=1` readouts | ✓ SATISFIED | criteria 5, 6, 7 + `phase-03-budget` / `phase-03-props` / `phase-03-debug` |

No ORPHANED requirements: `REQUIREMENTS.md` maps exactly MOTION-01, MOTION-04 and MOTION-07 to Phase 3,
and all three appear in the plans' `requirements` frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `src/components/motion/reveal.tsx` | 63 | exported primitive with no consumer in `src/` (ORPHANED) | ⚠️ Warning | The phase's demo surface exercised it before the WR-06 fix removed shell 7's redundant outer `Reveal` (to satisfy the spec's one-ScrollTrigger-per-section rule). `Reveal` is a delivered library primitive for Phases 4-8 and is not required by any must-have truth to be consumed; it is not a stub and not a goal failure. Flagged so a reviewer knows the generic wrapper is currently unexercised end-to-end. |
| `src/components/ui/text-fill.tsx`, `src/components/ui/number-ticker.tsx` | — | tweens animating a geometry key (`height`, `val`) | ℹ️ Info | Pre-existing (Phase 1 components), outside the motion layer, declared as a closed exception list with reasons in `phase-03-props.ts`. Not introduced or owned by this phase. |

No `TBD` / `FIXME` / `XXX` / `TODO` / `HACK` / `PLACEHOLDER` markers in any file this phase created or
modified. No hardcoded empty data flowing to a UI. The only `return null` (`debug-overlay.tsx:90`) is
the correct flag-off behaviour, verified by the no-flag browser read.

## Gaps

None. All eight must-haves (the seven roadmap success criteria plus the one `backstop`-tagged truth)
resolve to ✓ VERIFIED, all promised artifacts exist and are substantive, every key link is wired, and
the gate chain is green with no failing probe.

The one previously blocking claim — criterion 2's live-toggle half in the scrolled case
(`03-RENDERED-EVIDENCE.md` read 3b, `WINDOWS.md` entry 11) — was **re-run by this verifier** against
the fixed tree in both build modes at the exact offsets that falsified it (3000 and bottom), and at
0 / 800 / 1500. It no longer reproduces. `WINDOWS.md` entry 11 is still recorded as `open`; that
ledger row can now be closed (`gsd-tools windows fixed 11`) on the strength of this re-run.

### Advisory (New Scope, Unevidenced)

None. This was an initial verification (not re-verification), so the Step 7 evidence gate does not
apply.

## Human Verification

**N/A — infrastructure/foundation phase.** Phase 3 delivers a motion scaffold (engine, loop, ease
registry, primitives, declaration surface, instrumentation overlay) with no end-user surface; the
roadmap's own "Why" frames it as a parallel system built once and reused in Phases 4-8. No truth was
left ⚠️ PRESENT_BEHAVIOR_UNVERIFIED and no `backstop` truth abstained — the one `backstop`-tagged
truth was confirmed by direct observation (320px read) — so the infrastructure auto-pass-UAT path
applies and `human_verification` is empty.

Two scope limits are recorded rather than converted into manual steps, because the criterion names
its own failure modes and each has an explicit detector that passed:

- Criterion 1's "no jitter" — a real-display smoothness property. Its named causes are covered
  structurally: a doubled frame source would double the trigger count (it did not: 6, not 12, in dev
  StrictMode and prod), a hand-rolled loop would appear as a `requestAnimationFrame(` call site (0
  across `src/`), and a lag spike from smoothing would require lag-smoothing left enabled
  (`lagSmoothing(0)` asserted).
- Criterion 6's "progress bars use `scaleX` on a fixed-width element" — vacuous today: no progress bar
  exists until the dock lands in Phase 7.

## Evidence

### The gate chain — verbatim output (run by this verifier, `rm -rf .next` first)

```
===STAGE1_CLEAR_DONE===
===TSC_EXIT=0===
✔ No ESLint warnings or errors
===LINT_EXIT=0===
   ▲ Next.js 15.2.4
   - Environments: .env
   Creating an optimized production build ...
 ✓ Compiled successfully
   Linting and checking validity of types ...
   Collecting page data ...
   Generating static pages (0/8) ...
 ✓ Generating static pages (8/8)
   Finalizing page optimization ...

Route (app)                                 Size  First Load JS
┌ ○ /_not-found                            976 B         102 kB
├ ● /[locale]                            11.8 kB         187 kB
├   ├ /pt-BR
├   └ /en
├ ○ /robots.txt                            140 B         101 kB
└ ○ /sitemap.xml                           140 B         101 kB
+ First Load JS shared by all             101 kB
===BUILD_EXIT=0===
===PROBETSC_EXIT=0===

> portfolio-2@0.1.0 probe
> node scripts/probe/run.cjs

tracer-ok
career-ok
presentation-ok
content-ok
criteria-ok
failure-ok
boundary-ok
phase-03-raf counts {"new Lenis(":1,"gsap.ticker.add(":1,"lagSmoothing(0)":1,"lenis.raf(":1,"lenis.on('scroll', ScrollTrigger.update)":1,"document.fonts.ready":1,"ScrollTrigger.refresh(":1,"addEventListener('change'":1,"removeEventListener('change'":1,"gsap.ticker.remove(":1,"lenis.off('scroll', ScrollTrigger.update)":1,"lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)":1,"addEventListener('load'":1,"removeEventListener('load'":1}
phase-03-raf plugins ["ScrollTrigger","SplitText"]
phase-03-raf eases {"registry":["entrance","ui","handoff","magnetic","soft"],"spec":["entrance","ui","handoff","magnetic","soft"],"withCss":["entrance","ui"]}
phase-03-raf reduced-motion teardown ["gsap.ticker.remove(","lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)","lenis.off('scroll', ScrollTrigger.update)","lenis.destroy()"]
raf-ok
phase-03-budget artifact node_modules/lenis/dist/lenis.min.js 5413
phase-03-budget artifact node_modules/gsap/dist/gsap.min.js 28232
phase-03-budget artifact node_modules/gsap/dist/ScrollTrigger.min.js 17861
phase-03-budget artifact node_modules/gsap/dist/SplitText.min.js 3439
phase-03-budget artifact node_modules/@gsap/react/dist/index.js 1053
phase-03-budget spec sentence "motion layer <= 60KB gz total (Lenis 3KB + GSAP core + tree-shaken plugins)"
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 4955 (raw 13699)
phase-03-budget total 60953 ceiling 61440 headroom 487 (own files 8)
phase-03-budget external specifiers ["@gsap/react","class-variance-authority","gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
budget-ok
phase-03-props motion-layer files ["src/components/motion/debug-overlay.tsx","src/components/motion/reveal.tsx","src/components/motion/split-reveal.tsx","src/lib/motion/eases.ts","src/lib/motion/fallback-matrix.ts","src/lib/motion/physics-registry.ts","src/lib/motion/tokens.ts","src/providers/motion-provider.tsx"] — zero violating keys
phase-03-props tree-wide violating files [{"file":"src/components/ui/number-ticker.tsx","keys":["val"]},{"file":"src/components/ui/text-fill.tsx","keys":["height","height"]}]
props-ok
phase-03-primitives variants ["heading","serifAccent","paragraph","eyebrow","timelineEntry"] ids ["heading.reveal","heading.serifAccent","paragraph.reveal","eyebrow.reveal","timeline.entry.reveal"]
phase-03-primitives dropped rows ["hero.display","counter.scramble"] config {"heading":{"type":"lines,chars","mask":"lines"},"serifAccent":{},"paragraph":{"type":"lines"},"eyebrow":{"type":"chars"},"timelineEntry":{}}
phase-03-primitives split call sites [{"file":"src/components/motion/split-reveal.tsx","count":1}] demo surface {"splitWraps":6,"headingWraps":5,"eyebrowWraps":1,"revealWraps":0}
primitives-ok
phase-03-fallback axes ["reducedMotion","mobile","lowEnd","noJs"] systems ["scrollEngine","sectionHandoff","entranceSequence","textSystem","cursorSystem","dragSystem","microInteractions","dockMorph"] rows 8
phase-03-fallback hero marker "NONE" reason "the title renders as 3 pixel-aligned masked layers (base / mid / core). Splitting one layer desynchronizes the others."
phase-03-fallback physics {"declared":0,"before":0,"roundTrip":27,"restored":0}
fallback-ok
phase-03-debug overlay counts {"windowSearch":1,"tickerAdd":1,"tickerRemove":1,"layer":"z-90","pointerEvents":1}
phase-03-debug layout mounts 1 search-params-hook offenders 0
debug-ok
✓ all 13 probes passed
===PROBE_EXIT=0===
```

### CR-01 re-run — the reverse toggle at a scrolled position (this verifier)

Sequence per read 3b: `goto /en` → scroll to offset → `reducedMotion: reduce` → `reducedMotion: no-preference`, no reload. Fresh context per row.

**Production build (`next build && next start --port 3009`):**

| scroll offset before the toggle | headings after | reveal wrappers after | page title | error boundary | console |
|---|---|---|---|---|---|
| 0 | 5 | 6 | "Matheus de Sousa" | no | only the pre-existing `/en/links` 404 |
| 800 | 5 | 6 | intact | no | same 404 |
| 1500 | 5 | 6 | intact | no | same 404 |
| 3000 *(failed pre-fix)* | 5 | 6 | intact | **no** | same 404 |
| 4712 — bottom *(failed pre-fix)* | 5 | 6 | intact | **no** | same 404 |

**Development (`next dev --port 3010`, StrictMode):** offsets 3000 and bottom — 5 headings, 6 reveal wrappers, title intact, **zero** page errors.

`03-RENDERED-EVIDENCE.md` read 3b recorded, pre-fix: `TypeError: Cannot read properties of undefined (reading 'end')` at `ScrollTrigger.refresh` via `ScrollTrigger.init` from a `gsap.from`-created trigger, boundary rendered, zero headings. It does not reproduce on the fixed tree.

### Nothing-hidden after the reverse toggle (prod, at the bottom)

```
under reduce : html class list drops the engine token; hidden=0; all 5 headings opacity 1, transform none, height 14
after reverse: html class list regains the engine token; hidden=0; all 5 headings opacity 1, transform none, height 14
```

### A5 — reload at a restored scroll position (prod, post-fix)

```
before reload: scrollY 4712, hidden 0
after  reload: scrollY 4712, hidden 0, headings 5, title intact, heading opacities all "1"
```

### Backstop truth — 320px overflow (prod, reveals active, scrolled to the bottom)

```
{"innerWidth":320,"scrollWidth":320,"bodyScrollWidth":320,"overflowX":false,"offenderCount":0,"offenders":[]}
```

### Criterion 1 — lockstep read (prod, `:3012`; identical shape on dev `:3010`)

| scrollY | heading top | line transform (rotation / y) |
|---|---|---|
| 0 | 1024 | 5° / one line-height offset (the `from` state) |
| 420 | 604 | unchanged (trigger not yet fired) |
| 440 | 584 | animating — small rotation, ~3px offset |
| 460 | 564 | animating — ~0.5px |
| 490 | 534 | animating — ~0.04px |
| 600 | 424 | identity |
| 700 | 324 | identity |

Monotonic, continuous, firing at headingTop 584 against a 720px viewport = the spec's 82% line.

### Notes on evidence integrity

- The `verification.fingerprint` verb was not reachable from the verifier's own runtime
  (`gsd_invoke_command` → `sdk_unknown_command`). The orchestrator ran it afterwards and recorded the
  result as the `covered_digest` frontmatter field above; `verification.status` now reports
  `passed`.
- `.next` is a build artifact, not tracked. Both servers started by this verifier were terminated
  (`netstat` confirms no listeners on ports 30xx).
- `03-RENDERED-EVIDENCE.md` records the pre-fix trigger count as 7 at load; the shipped tree reads 6,
  because the WR-06 fix removed shell 7's redundant outer `Reveal` to satisfy the spec's
  one-ScrollTrigger-per-section rule. The evidence file was not re-run after the fix pass, so that one
  number is stale. It is not a defect — the fix is what makes the count spec-correct — but a reader
  comparing the two should know why they differ.

## VERIFICATION COMPLETE

**Status: passed** — 8/8 must-haves verified (7 roadmap success criteria + 1 backstop truth), 0 gaps,
0 human-verification items.

| Criterion | Verdict |
|---|---|
| 1 — one loop, lockstep reveal, no jitter/double-tick/lag spike | verified (explicit) |
| 2 — reduced motion destroys Lenis, nothing hidden, live toggle | verified (explicit) — CR-01 re-run and fixed |
| 3 — primitives cover the text variants; hero never split | verified (explicit) |
| 4 — exactly 5 named eases | verified (explicit) |
| 5 — `?debug=1` live readouts | verified (explicit) |
| 6 — ≤60 KB budget; no geometry tweens | verified (explicit) |
| 7 — refresh after fonts+images; no `invalidateOnRefresh: false` | verified (explicit) |
| backstop — 320px, no overflow, no root clip | verified (explicit, direct observation) |

Gate chain green: `tsc` 0, `lint` 0, `build` 0 (8/8 static pages), probe compile 0, `✓ all 13 probes
passed`. Budget 60,953 of a 61,440-byte ceiling — 487 bytes / 0.79% headroom, carried as a risk for
Phase 4, not a finding here.

Warnings (non-blocking): `Reveal` is ORPHANED (no `src/` consumer after the WR-06 fix); 2 pre-existing
geometry-tween exceptions outside the motion layer are declared debt; `03-RENDERED-EVIDENCE.md`'s
trigger-count figure is stale post-fix. `WINDOWS.md` entry 11 can be closed on this re-run's evidence.

---

_Verified: 2026-10-17T16:44:35Z_
_Verifier: the agent (gsd-verifier)_
