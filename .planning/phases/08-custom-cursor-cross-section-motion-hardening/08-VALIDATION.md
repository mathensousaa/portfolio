---
phase: "8"
slug: "custom-cursor-cross-section-motion-hardening"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-19"
---

# Phase 8 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State B (seeded).** This file is seeded by `plan-phase` from the research's Validation
> Architecture (`08-RESEARCH.md` §Validation Architecture) and keyed by the research's
> per-requirement rows. Every status below is `⬜ pending` — nothing here has been run against a
> Phase 8 tree yet, because no Phase 8 plan has executed. `validate-phase` re-keys it to the shipped
> plans and replaces every `⬜` with the assertion that actually shipped.

**Phase goal** (`.planning/ROADMAP.md`): *The cross-section layer — the global custom cursor, the 6
section handoffs and the 16 micro-interactions — plus the fallback, accessibility, responsive and
performance bar the whole site must clear.*

**Requirements:** CURSOR-01, CURSOR-02, CURSOR-03, MOTION-02, MOTION-05, MOTION-06, QUALITY-04,
QUALITY-05, QUALITY-06 (9 ids).

**Plans:** **TBD** — the roadmap records `Plans: TBD`. The Per-Task Verification Map below is seeded
from the research's recommended structure (**five waves**, W1–W5, twenty tasks) and is re-keyed by
`validate-phase` to whatever ships.

**Design contracts this strategy samples against:** `08-UI-SPEC.md` (`status: approved`, the
visual/interaction contract — reconciled this session against the UI checker and the research, with
conflicts #20–#25 added), `08-CONTEXT.md` (D-01…D-16) and `08-RESEARCH.md`.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **The project's probe harness — nothing else.** There is **no jest/vitest/playwright-test** config in this repo. Probes are authored as `scripts/probe/phase-08-*.ts`, compiled by `npx tsc -p tsconfig.probe.json` to CommonJS under `.next/gsd-probe`, and executed by `scripts/probe/run.cjs` via `npm run probe`. The rendered half is ad-hoc Playwright scripts whose output is recorded in `08-RENDERED-EVIDENCE.md`. |
| **Config file** | `tsconfig.probe.json` (compile; `include` **gains** `src/components/cursor/cursor-constants.ts` and `src/components/sections/handoff-constants.ts`) + the `PROBES` array in `scripts/probe/run.cjs` (**28 → 34 entries**) |
| **Quick run command** | `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-08-cursor.js" cursor` — one probe, no build. **The path must be absolute**: Node treats `.next/…` as a bare specifier and the child fails to resolve the module (the recorded defect across 04-01…04-04). |
| **Full suite command** | `npm run probe` — all 34 probes; **recompiles first**, because the probe compile is inside `run.cjs`. It prints `✓ all 34 probes passed`. |
| **Phase gate command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — **the canonical clean-build ordering, verbatim and binding.** Clear `.next` first (a stale cache made `next build` and `tsc --noEmit` non-deterministic; `.planning/WINDOWS.md` entry 5, waived), and the probe compile must come **after** `next build` because `next build` wipes `.next/` — which holds the probe output. The order is not cosmetic. |
| **Estimated runtime** | ~120–200 s for the full suite (build-dominated, +6 probes). ~20–40 s for the quick command once `.next` is warm. |
| **Rendered-read harness** | Ad-hoc Playwright scripts under the gitignored `.playwright-mcp/` (no config file). Required APIs for this phase: `browser.newContext` with the **top-level** `reducedMotion: 'reduce'` option (the `emulateMedia` form of `newContext` is a silent no-op — 05-05 deviation 2); `browser.newContext` with `javaScriptEnabled: false`; `page.setViewportSize` at width 1440 / 768 / 320; `page.mouse.move()` and `page.hover()` for the cursor, the magnet and the tile highlight; `page.click()` plus a `PerformanceObserver` `event` trace for the INP read; `getComputedStyle` for `mix-blend-mode`, `border-color`, `opacity`, `transform`, `clip-path`, `transition-duration`, `overflow-x`; `document.elementFromPoint`; `ScrollTrigger.getAll().length` sampling — recorded as an **absolute** figure, never as a motion-on↔reduce delta assertion (every trigger-creating site is `if (reducedMotion) return`-guarded, so the reduce pass creates zero triggers and that delta equals the whole motion-on population); the `[data-handoff-darken]` child count as the hook's own invocation count; `document.documentElement.scrollWidth`. `04-RENDERED-EVIDENCE.md` and `07-RENDERED-EVIDENCE.md` are the templates: **one command plus one observed value per read**, each read's limits stated, failures recorded verbatim. |
| **Probe inventory (28 green today, none may regress)** | The seven Phase 2 probes (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`) + the six Phase 3 probes (`raf`, `budget`, `props`, `primitives`, `fallback`, `debug`) + the four Phase 4 probes (`data`, `hero`, `entrance`, `about`) + the three Phase 5 probes (`pile`, `a11y`, `pile-fallback`) + the four Phase 6 probes (`projects`, `timeline`, `contact`, `a11y`) + the four Phase 7 probes (`header`, `dock`, `i18n`, `metadata`). Phase 8 **appends** its six labels (`cursor`, `handoff`, `micro`, `a11y`, `fallback`, `perf`) after Phase 7's `metadata`; it never replaces an entry (03-05's standing rule). |

**Today's measured baseline (read this session):**

```text
✓ all 28 probes passed
phase-03-budget total 61378 ceiling 61440 headroom 62
```

### The byte line is baseline-relative, and this phase touches **no charged path**

The motion-layer budget probe (`scripts/probe/phase-03-budget.ts`) sums exactly three paths —
`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx` — plus five pinned
third-party artifacts, and asserts the **gzip-9** sum is **≤ the ceiling parsed from the spec's own
sentence**. The rule is **baseline-relative**: the probe's gzip output is zlib-version-sensitive, so an
absolute literal drifts between environments.

**This phase captures its own baseline** into
`.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-budget-baseline.txt` (the
`06-budget-baseline.txt` / `07-budget-baseline.txt` precedent), **and it must be captured BEFORE the
first edit.** Phase 7's `anchors` amendment moved the line to **61378 / 61440 / 62**; **Phase 8
inherits 62 bytes of charged headroom and must not spend one of them.**

**Two consequences the verification strategy enforces:**

1. **Every §3b value lands in an uncharged module.** `src/components/cursor/cursor-constants.ts`,
   `src/components/sections/handoff-constants.ts`, `src/components/projects/projects-constants.ts`,
   `src/components/skills/skills-constants.ts` and `src/components/sections/header-constants.ts` are
   all outside the three charged paths; the cursor leaves live in `src/components/cursor/`, the handoff
   hook in `src/hooks/`, the magnet in `src/components/magnetic-button.tsx` — all uncharged.
2. **`src/lib/motion/tokens.ts` gains nothing** (D-01/D-02). Transition #1's values are already in
   `SEAM` and `hero-seam.tsx` already reads them, so the charged module needs **no edit at all**.

**Per-task gate (binding).** `npm run probe` is run after every task, and the `phase-03-budget` byte
line is recorded **before and after**: it must read the **same value** both times. Phase 8 has **no
task that is allowed to move it** — unlike Phase 7's `anchors` amendment. A move anywhere means a file
landed in a charged path and the D-01/D-02 routing rule was broken (C1). The ceiling is **never**
widened to accommodate code.

---

## Sampling Rate

- **After every task commit:** the one probe that task owns, invoked with an absolute path
  (`npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs
  --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-08-<x>.js" <x>`), plus `npx tsc --noEmit &&
  npm run lint` (the husky pre-commit hook runs both).
- **After every plan wave:** `npm run probe` (all 34). Confirm the `phase-03-budget` byte line is
  **identical** to `08-budget-baseline.txt`, that `phase-03-props` reports exactly the two declared
  exception entries, that `phase-03-raf` reports the two-name plugin set and a belt head count of 1,
  and that `phase-03-fallback` compares all 32 cells unamended.
- **Before `/gsd-verify-work`:** the canonical clean-build chain
  (`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json
  && npm run probe`) **plus** the rendered reads in `08-RENDERED-EVIDENCE.md` **plus** the Lighthouse
  run (or its recorded `not-taken`) **plus** the 32-cell ledger complete, all green at 34 probes.
- **Max feedback latency:** ~200 s (build-dominated — the template default of 3 s does not apply).
- **Ordering rule (binding, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` → probe
  compile → `npm run probe`.
- **Every new probe is shown RED against a mutant before it is trusted** (the Phase 3/6 precedent:
  *"every new probe is shown load-bearing, not only the two the plan named"*).

---

## The five load-bearing concerns this strategy binds

### (a) The two pin amendments at CLAUSE level — six clause groups and two clauses, each in ONE commit

**File-level, exactly two committed probe files change:** `scripts/probe/phase-04-hero.ts` and
`scripts/probe/phase-07-header.ts`. **Clause-level the width is larger**, and this is the phase's
single largest risk.

| Probe | What the contract once claimed | What the file actually carries | Disposition |
|---|---|---|---|
| `phase-04-hero.ts` | three bullets | **SIX clause groups** — (A1) `OVERLAY_FILE` `:63`; (A2) clause 9's overlay-file needle list `:609-622` (four of its eight needles vanish with the file); (A3) clause 9's ticker pair `:623-627`; (A4) clause 6's `ringGateTokens` `:540-546`; (A5) clause 6's `surfaceTokens` `:498-508`; (A6) clause 10's `<HeroPointerOverlay` layout-mount count `:632-643` | A1/A2/A3 **repoint** to `src/components/cursor/custom-cursor.tsx` and `cursor-glow.tsx`; A4 **retires** and re-lands in `phase-08-cursor.ts` as `CURSOR_FPS_FLOOR` 50 / `CURSOR_FPS_SAMPLE_MS` 1000 / `CURSOR_RING.borderPx` 1.5; **A5 is SPLIT, not deleted** — the four glow needles (`sizePx: 520`, `alpha: 0.22`, `offsetPx: -260`, `stopPercent: 70`) **repoint** to `cursor-constants.ts`, the three ring needles retire; A6 repoints to `<CustomCursor`, the `<MotionProvider>` half held |
| `phase-07-header.ts` | one clause | **TWO clauses** — (B1) the `assertDeepEqual(…, ['cv-button'])` pin `:735-739`; (B2) the strict-narrowing guard `if (magnetTargetCount === 0 \|\| magnetTargetCount >= specTargets.length)` `:746-751` | B1 becomes the closed 4-name set; **B2 is replaced by an EQUALITY clause** (`length !== specTargets.length` fails), because with `specTargets.length === 4` and `MAGNET_TARGETS.length === 4` the old condition `4 >= 4` is **true** and the probe fails with *"the narrowing must be strict and non-empty"*. B3 (`specTargets.length !== 4` → `fail`) **stays green** and is not touched |

**Rules binding both amendments:**

- **Each travels in ONE commit** — A1–A6 with `phase-08-cursor.ts`; B1/B2 with `phase-08-micro.ts`.
  Amending one side alone leaves the suite **RED on a correct tree** — the exact failure C9 exists to
  prevent. `git show --stat` on each commit lists both sides.
- **Never loosened.** No pinned literal is turned into a looser form to make an assertion pass; no
  capture is deleted because it is now zero; no tree-wide scope (`src/components/**`, `src/`) is
  widened instead of **scoping the new assertion**.
- **Grep before amending.** `grep -n "MAGNET_TARGETS" scripts/probe/phase-07-header.ts` returns five
  lines across **two** clauses; `grep -n "HERO_GLOW\|HERO_RING\|RING_FPS" scripts/probe/phase-04-hero.ts`
  returns the `ringGateTokens` and `surfaceTokens` arrays as well as the needle list. Name **every**
  occurrence before writing the edit.

### (b) The sticky mechanism — inline at runtime, and the reduce clause scoped to position/top/transform

The contract says *"`position: sticky; top: 0` per section"* **and** *"the shells stay `position:
relative`"*, and requires **zero** inline `zIndex` under reduce — while `section.tsx:67` writes
an inline `zIndex` style (its own `shell.index`) on every shell, unconditionally, today. Three of those four
statements cannot all be true of the same element, so a literal reduce clause is RED on the current,
correct tree.

**Resolved (conflicts #20/#21):** the handoff hook writes `position: sticky; top: 0` **inline at
runtime** on the five outgoing shells (2–6), only when `reducedMotion` is false, removing it on
cleanup/revert — the `hero-seam.tsx:96-99` raw-style-write mechanism. This is the only reading that
keeps the `noJs` cell (*"static stack"*), the reduce clause and `section.tsx`'s contract all true.
**The reduce verification clause is therefore scoped to `position` / `top` / `transform`** — the
pre-existing inline `zIndex` 1–7 is not new and is not asserted against. A CSS class on the shell (sticky
would apply **with JS disabled**) and a sticky wrapper inside each shell (7 new DOM nodes, changed
`section[id]` ancestry) are named and **not taken**.

**Two operational consequences:** (i) the sticky write and the trigger creation happen in the **same**
`useGSAP` callback with `revertOnUpdate: true`, so the provider's `invalidateOnRefresh` recomputation
picks up the layout change — the phase **never** calls `ScrollTrigger.refresh()` (`phase-03-raf.ts:110`
pins the call to exactly one, in the provider); (ii) the **refresh-ordering risk is a rendered-read
target**, not a source assertion (a handoff that starts a viewport late on first load but is correct
after a resize is the warning sign).

**The `HANDOFF_TRIGGER` gaps (conflict #22):** no `end` was given and `start: 'top 82%'` is the
*reveal* threshold, which contradicts a scrub. Resolved to **`start: 'top top'` / `end: '+=100%'`**
(`HANDOFF_SCROLL_SPAN_VH` = 100), mirroring the shipped #1 exactly.

### (c) The props-probe positive allowlist — every new tween key hoisted and spread

`phase-03-props.ts` is **not** a four-name negative grep. `isViolatingKey(key)` is
`!ANIMATED_PROPERTIES.has(key) && !NON_PROPERTY_KEYS.has(key)` (`:423-425`), and the tree-wide clause
asserts **set equality** against the two-entry `EXCEPTIONS` list. `backgroundSize`, `backgroundColor`
and `color` are on **neither** list, while `clipPath` **is** allowlisted (`:101`). So:

- a `gsap.to` call naming a literal `backgroundSize` key for `link.underline.reveal` would add a **third** violating
  file and turn the suite RED on correct code — hence the underline is a `scaleX` CSS rule (conflict #1);
- `image.unmask`'s `clipPath` is a **legal** tween, so it needs no substitution — but its key is still
  **hoisted and spread** (`CURSOR_TWEEN_KEYS` / `IMAGE_UNMASK`, D-04), never a literal;
- the cursor's `x` / `y` / `scale` / `autoAlpha` keys are drawn from `CURSOR_TWEEN_KEYS` and spread
  into every `quickTo`/`to` call — the `hero-seam.tsx:31-37` precedent.

`phase-08-cursor.ts` and `phase-08-micro.ts` assert the spread **and** that `phase-03-props` reports
exactly the two declared exception entries.

### (d) The Lighthouse / INP hazard — the `not-taken` route or a Playwright interaction trace

**`lighthouse` is NOT installed** on this host (`npx --no-install lighthouse --version` → *"npx canceled
due to missing packages"*); Chrome and Edge **are** present, and Playwright 1.64.1 ships Chromium. More
importantly, **INP is normally absent from a Lighthouse *lab* run on a static page** — it needs field
data (CrUX, unavailable for `localhost`) or an observable interaction in the trace — so the "all three
metrics for both locales" row likely **cannot hold**.

**Two honest routes, both named in the plan:**

1. **LCP and CLS from the Lighthouse run** (`npx --yes lighthouse@12 http://localhost:<PORT>/<locale>
   --only-categories=performance --output=json`), and **INP from a scripted Playwright interaction
   trace** — `page.click()` on a nav item, then read the `PerformanceObserver` `event` entries carrying
   an `interactionId` and take the worst. This is the **more truthful** measurement of the phase's own
   surfaces, all of which are interaction-driven.
2. **Record `not-taken: <reason>`** — the contract's own route (row 40): *"`phase-08-perf` requires each
   read to carry either a value **or** an explicit `not-taken: <reason>` field, and rejects an empty
   string."* The Phase 7 precedent is exactly this (the OG-image read, `WINDOWS.md` entry 19).

**Do NOT invent a number.** An INP of `0` or `null`, or a metric present for one locale and not the
other, is the warning sign (Pitfall 9). And `WINDOWS.md` entry 19 means **any** read touching
`/en/opengraph-image` or `/pt-BR/opengraph-image` is still blocked — the Lighthouse run must not treat
the OG 500 as a page failure (a separate route, not a page asset).

**The two fps numbers are carried as FRAME-DELTA budgets**, not fps figures: **≤ 16.7 ms** mean frame
delta for the handoffs (`1000/60`, `HANDOFF_FPS_FLOOR`) and **≤ 22.2 ms** for the physics (`1000/45`,
`FPS_FLOOR`), per the Phase 5 M-9 lesson that a fps figure on a cadence-capped headless Chromium is a
statement about the display, not the page.

### (e) The 32-cell matrix — asserted with NO cell changed

`phase-03-fallback.ts` reads `docs/mockup-spec.json` at run time and compares each of the 8 systems × 4
axes **full-text** against the spec. Phase 8 adds an **audit** clause and edits **no cell** (D-15).

- The 32 cells are named: `scrollEngine` (4), `sectionHandoff` (4), `entranceSequence` (4),
  `textSystem` (4), `cursorSystem` (4), `dragSystem` (4), `microInteractions` (4), `dockMorph` (4).
- `phase-08-fallback.ts` requires **32 named observations** in `08-RENDERED-EVIDENCE.md`, one per cell,
  each carrying the axis, the cell text and the observed behaviour — so *"every effect's declared
  fallback matches what actually happens"* (criterion 5) is a **ledger**, not an adjective. A missing
  row fails **by name**.
- `FallbackRow` is a `Record` over the axis union, so an empty or absent cell **does not compile**; and
  the `phase-03-fallback` verbatim comparison must stay **green and unamended**.
- **Assertion, not edit:** the reduced-motion read confirms **zero** cursor elements, **no** `cursor:
  none`, **zero** elements at inline `opacity: 0`, **zero** shells carrying an inline `position:
  sticky` / `top` / `transform` (scoped — see (b)), the rail at `scaleY(1)`, the image slots at
  `clip-path: inset(0)` / `scale(1)`, and the hook's own artifact count **5 lower** than the motion-on pass — **zero** `[data-handoff-darken]` children under reduce against five on the motion-on pass (the loop's five invocations create them, and the callback returns before the first). The clause is **not** `ScrollTrigger.getAll().length`: every trigger-creating site in the tree is `if (reducedMotion) return`-guarded, so the reduce pass creates zero triggers and that delta is the whole motion-on population, not the five this phase adds.

---

## Per-Task Verification Map

*Seeded from the research's per-requirement rows and its recommended five-wave structure. Keys are
`8-NN-MM` (plan `NN`, task `MM`); `validate-phase` re-keys them to the plans that actually ship. Threat
Ref is `—` throughout because `08-SECURITY.md` is authored in the security pass, not yet present; the
security-relevant behaviours (the cursor never swallows a click; the mount gate never leaks a listener;
no `catch` path performs IO) are named so that pass can pin them.*

**The authoritative wave and dependency assignment is the frontmatter of the plans, not the seeded
`Wave` column below.** The seeded shape: 08-01 (W1, foundations) → 08-02 (W2, the cursor + the
overlay retirement + the A1–A6 amendment) → 08-03 (W3, the handoffs) → 08-04 (W4, the
micro-interactions + the B1/B2 amendment) → 08-05 (W5, the hardening bar). Same-wave file disjointness
holds by construction: the two constants modules are owned by W1, the two amended probes are owned by
W2 and W4 respectively, and the layout is owned by W2.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 8-01-01 | 08-01 | 1 | CURSOR-01 | — | N/A — named constants only | unit (in-process require) | `npx tsc -p tsconfig.probe.json` + `… phase-08-cursor.js cursor` (`CURSOR_DOT` 8 / lerp 1, `CURSOR_RING` 28 / 0.14 / 1.5, the closed 7-key `CURSOR_STATES` vs `cursorSystem.states` read at run time, `CURSOR_LABEL_KEYS` 3, `CURSOR_FPS_FLOOR` 50 / `CURSOR_FPS_SAMPLE_MS` 1000, `POINTER_QUERY` present, `HERO_GLOW` moved byte-verbatim) | ❌ W0 | ⬜ pending |
| 8-01-02 | 08-01 | 1 | MOTION-02 | — | N/A — named constants only | unit (in-process require) | `… phase-08-handoff.js handoff` (`HANDOFF_TRANSITIONS` deep-equal vs `sectionHandoff.transitions` with the two recorded clamps, `HANDOFF_COUNT` 6 / `HANDOFF_NEW_COUNT` 5, `HANDOFF_BLUR_CAP_PX` 6 and row 1's `8px` clamped, `HANDOFF_CLIP_PATH` and the **absence** of any `+15%` pin, `HANDOFF_TRIGGER`'s `start`/`end`, `HANDOFF_FPS_FLOOR` 60, `HANDOFF_SCROLL_SPAN_VH` 100) | ❌ W0 | ⬜ pending |
| 8-01-03 | 08-01 | 1 | CURSOR-01 | — | N/A — message files only | unit (in-process require) | `npm run probe` → `i18n-ok` + `… phase-08-cursor.js cursor` (`cursor.drag` / `cursor.view` / `cursor.open` present in **both** locales, the key set **exactly** 3, each a non-empty string) | ❌ W0 | ⬜ pending |
| 8-01-04 | 08-01 | 1 | harness | — | N/A | unit (source) | `npm run probe` prints `✓ all 34 probes passed`; `run.cjs` carries the 6 appended labels (`cursor`, `handoff`, `micro`, `a11y`, `fallback`, `perf`); `tsconfig.probe.json` `include` gains the two constants modules | ❌ W0 | ⬜ pending |
| 8-01-05 | 08-01 | 1 | all (the byte line) | — | N/A — no charged path is touched | unit (source) + **the byte line** | `npm run probe 2>&1 \| grep phase-03-budget` recorded as `08-budget-baseline.txt` **before** the first edit, and **identical after every task** — Phase 8 has no task allowed to move it | ❌ W0 | ⬜ pending |
| 8-02-01 | 08-02 | 2 | CURSOR-01, CURSOR-02 | — | The blend path is the primary inversion; the cursor never swallows a click (`pointer-events: none`) | unit (source) | `… phase-08-cursor.js cursor` (`mix-blend-difference` on the root and **zero** per-section cursor CSS; one delegated `pointerover`/`pointerout` pair; one shared ticker; no `setState` on `mousemove`; the label renders iff `labelKey` and the fill iff `fill`, as two independent conditionals) | ❌ W0 | ⬜ pending |
| 8-02-02 | 08-02 | 2 | CURSOR-03 | — | The mount gate is effect-resolved; `cursor: none` is applied only inside the media query; every listener is torn down in the same cleanup | unit (source) | `… phase-08-cursor.js cursor` (returns `null` unless the gate passes; `usePrefersReducedMotion()`; `POINTER_QUERY`; the low-end gate on the shared ticker; **zero** `fetch(`/`await`/`catch`) | ❌ W0 | ⬜ pending |
| 8-02-03 | 08-02 | 2 | CURSOR-01, CURSOR-03 | — | N/A — a probe-side amendment, in ONE commit | unit (source) + **ONE commit** | `npm run probe` green; `phase-04-hero`'s overlay clause names `src/components/cursor/custom-cursor.tsx`, its layout clause names `<CustomCursor`, and `surfaceTokens` is **split** (four glow needles → `cursor-constants.ts`, three ring needles retired) — **six clause groups**, not three; `git show --stat` lists `phase-04-hero.ts` **and** `phase-08-cursor.ts` | ❌ W0 | ⬜ pending |
| 8-02-04 | 08-02 | 2 | CURSOR-01 | — | N/A — a token retirement; layer 80 keeps exactly one owner | unit (source) | `… phase-04-hero.js hero` green with the amended clauses; the probe's `stripComments`-first counts over `src/components/sections/hero-constants.ts` are **0** for `HERO_RING` and **0** for `RING_FPS_`, and the same stripped count for `z-80` over `src/` is **exactly one** (never a bare `grep -c`/`grep -rn`, which would also count a comment naming the token); `cursor-glow.tsx` contains **zero** `z-` utilities; `git diff --stat -- docs/CONVENTIONS.md` empty | ❌ W0 | ⬜ pending |
| 8-03-01 | 08-03 | 3 | MOTION-02 | — | The sticky is written inline at runtime; with no JS the shells are a static stack | unit (source) | `… phase-08-handoff.js handoff` (sticky inline on the 5 outgoing shells only when not reduced and removed on cleanup; exactly one `scrollTrigger:` config site invoked once per row of `HANDOFF_HOOK_ROWS` (rows 2–6, row 1 excluded) inside a `useGSAP` callback with `revertOnUpdate`, with each row resolving both ends on the shipped DOM — the outgoing id through the `HANDOFF_SHELL_IDS` bridge and row 6's footer through its declared `[data-index]` handle; and zero `ScrollTrigger.create(`; no tween names `x`/`left`/`width`; zero `ScrollTrigger.refresh(`; `hero-seam.tsx` unchanged) | ❌ W0 | ⬜ pending |
| 8-03-02 | 08-03 | 3 | MOTION-02 | — | N/A — a scrubbed trigger is inherently reversible | unit (source) | `… phase-08-handoff.js handoff` (the 5 triggers carry `start: 'top top'` / `end: '+=100%'`; the blur gate `HANDOFF_BLUR_QUERY`; row 5's ink darken + the rail `62% → 100%` and the last-node pulse; no `toggleActions` play/reverse pair) | ❌ W0 | ⬜ pending |
| 8-04-01 | 08-04 | 4 | MOTION-05 | — | N/A — CSS rules plus one allowlisted tween; no new trigger | unit (source) | `… phase-08-micro.js micro` (`backgroundSize` absent from every tween config; the `--link-underline-*` set and its `scaleX` rule; `IMAGE_UNMASK`'s tweens added to the **existing** `STACK_REVEAL_TRIGGER` timeline; `IMAGE_HOVER`'s 600ms duration split with no second `1.04`; `data-card-image-inner` on a **persistent** node) | ❌ W0 | ⬜ pending |
| 8-04-02 | 08-04 | 4 | MOTION-05 | — | N/A — the highlight is a tap-driven state, not a hover state | unit (source) | `… phase-08-micro.js micro` (`TILE_HIGHLIGHT`'s ring 2 / lift −4 / scale 1.06 / 0.35; `TILE_HOVER_LABEL_OPACITY` 1 with the resting 0.72 re-exported; zero `ScrollTrigger.create(` under `src/components/projects/**` and unchanged under `src/components/skills/**`; `--link-underline-ease` equals `EASES.entrance.css` equals `--dock-morph-ease`) | ❌ W0 | ⬜ pending |
| 8-04-03 | 08-04 | 4 | MOTION-05 | — | `data-cv-top` is a prop, so the three unrelated magnet targets are never hidden when the dock is docked | unit (source) + **ONE commit** | `npm run probe` green; `phase-07-header`'s deep-equal pin is the closed 4-name set **and** its guard is an **equality** (never `>=`); `git show --stat` lists `header-constants.ts`, `phase-07-header.ts` **and** `phase-08-micro.ts`; the prerendered documents still carry exactly one `data-cv-top` | ❌ W0 | ⬜ pending |
| 8-04-04 | 08-04 | 4 | MOTION-05 | — | N/A — the magnet's own probe shape is held | unit (source) | `… phase-08-micro.js micro` (the 16-id closed set equal to `microInteractions[].id`; the 11-shipped / 4-owed / 1-out-of-scope ledger; `MAGNET_TARGETS`' closed 4-name set vs the spec's `targets`; `email.copy` has no implementation site; `phase-07-header`'s magnet-shape clause stays green) | ❌ W0 | ⬜ pending |
| 8-05-01 | 08-05 | 5 | QUALITY-04 | — | Decorative layers carry `aria-hidden`; the cursor adds zero tab stops; no focus ring uses `--tertiary` | unit (source) | `… phase-08-a11y.js a11y` (the 5 `aria-hidden` in the cursor files; zero tab stops in `src/components/cursor/**`; zero `ring-tertiary`; zero `text-muted-foreground` in the phase's new files; each new reduced-motion selector's line number falls inside `globals.css:476`'s block; the 9 decorative layer kinds `aria-hidden`; the 5 darken overlays `pointer-events: none`) | ❌ W0 | ⬜ pending |
| 8-05-02 | 08-05 | 5 | MOTION-06 | — | Nothing is left hidden on any axis; the `data-reveal='true'` belt is the backstop | unit (source) + rendered | `… phase-08-fallback.js fallback` (the 32-cell ledger present and complete in `08-RENDERED-EVIDENCE.md`, one named observation per cell; **no cell edited** — `phase-03-fallback`'s verbatim comparison stays green; 5 fewer `ScrollTrigger`s under reduce; zero elements at inline `opacity: 0` on all four axes; `FALLBACK_MATRIX` imported by no display component) | ❌ W0 + rendered | ⬜ pending |
| 8-05-03 | 08-05 | 5 | QUALITY-06 | — | N/A — the evidence file is parsed, never executed | unit (source) | `… phase-08-perf.js perf` (R1–R7 each carry a value or an explicit `not-taken: <reason>`; **LCP and CLS** vs `performanceBudget.instrumentation` per locale; **INP from the Playwright interaction trace or a named `not-taken`**; the handoff frame-delta minimum vs `HANDOFF_FPS_FLOOR` (60 → ≤ 16.7 ms); the physics frame-delta minimum vs **`FPS_FLOOR`** (45 → ≤ 22.2 ms); the recorded darken-child count (5 motion-on / 0 under reduce) and the `HANDOFF_HOOK_ROWS` row-set length vs `HANDOFF_NEW_COUNT` — the five rows being the five that resolve both ends through the `HANDOFF_SHELL_IDS` bridge and row 6's `[data-index]` footer handle — never a `ScrollTrigger.getAll().length` motion-on↔reduce delta; the budget line vs `08-budget-baseline.txt`; zero elements holding a non-`auto` computed `will-change` at rest) | ❌ W0 | ⬜ pending |
| 8-05-04 | 08-05 | 5 | QUALITY-05 | — | `overflow-x` stays `visible`; `overflow-x: hidden` is never the fix | unit (source) + rendered | `… phase-08-a11y.js a11y` reads the source twin; Playwright reads the computed `overflow-x` of `html` and `body` (the literal `visible` at 320 / 768 / 1440) and `document.documentElement.scrollWidth <= 320` with the cursor mounted, the highlight active, the magnet engaged and each of the 6 seams sampled | ❌ W0 + rendered | ⬜ pending |
| 8-05-05 | 08-05 | 5 | all (cross-cutting) + criteria 1–8 | — | N/A | manual (rendered) + the gate | R1–R7 and the 32-cell ledger recorded in `08-RENDERED-EVIDENCE.md` + the canonical chain green at **34** probes with the byte line equal to `08-budget-baseline.txt` | ❌ W0 + rendered | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Sampling continuity:** no three consecutive tasks lack an automated verify. `8-05-05` is the
rendered-read + evidence task (the `04-05` / `05-05` / `06-05-02` / `07-04-04` precedent): its
obligation is a recorded read, not a behaviour a probe can carry.

---

## Requirement → assertion map

| Req ID | Behaviour the requirement demands | Automated assertion (probe) | Rendered carrier — manual half | Verdict (seeded) |
|--------|----------------------------------|-----------------------------|-------------------------------|------------------|
| **CURSOR-01** | The dot + trailing ring with the closed 7 context states and the 3 i18n labels | `phase-08-cursor` — the closed 7-key `CURSOR_STATES` vs `cursorSystem.states[].name` read at run time; `CURSOR_DOT` 8 / lerp 1; `CURSOR_RING` 28 / lerp 0.14 / border 1.5; `CURSOR_LABEL_KEYS`' 3 keys resolving in **both** locales; `CURSOR_LABEL_TRACKING` declared-but-unapplied; every tween call spreading `CURSOR_TWEEN_KEYS` | **M-1** (the ring measures `28 / 47.6 / 36.4 / 67.2 / 89.6 / 56 / 16.8px` within 1px across the 7 states; each label renders iff `labelKey`) | ⬜ pending |
| **CURSOR-02** | The cursor inverts correctly over dark, green and cream with no unreadable seam | `phase-08-cursor` — the root's `className` contains `mix-blend-difference`; **zero** per-section cursor CSS; `CURSOR_BLEND === 'difference'`; the closed 3-key `CURSOR_FALLBACK_BG` map | **M-2** — the three-assertion inversion check at three scroll positions (one per `data-bg`), including the blend **forced off** so the `elementFromPoint` fallback branch is exercised and not dead code | ⬜ pending |
| **CURSOR-03** | The cursor mounts only on `(hover: hover) and (pointer: fine)`, never on touch, and is removed under reduced motion | `phase-08-cursor` — `POINTER_QUERY` present; the component returns `null` unless the resolved gate passes; the low-end tokens are 50 / 1000; `usePrefersReducedMotion()` is the one source | **M-3** — under `reducedMotion: 'reduce'`: zero `[data-slot^="cursor-"]` nodes and **no** `cursor: none`; with `javaScriptEnabled: false`: the native cursor; at 320px touch: the cursor root does not exist | ⬜ pending |
| **MOTION-02** | 6 section handoffs (sticky + scrubbed ScrollTrigger, scale/blur/darken) that reverse cleanly on scroll-up | `phase-08-handoff` — `HANDOFF_TRANSITIONS` deep-equals `sectionHandoff.transitions` with the two recorded clamps, compared **through the `HANDOFF_SHELL_IDS` bridge** so each row's `fromId`/`toId` names an id the DOM emits (`top` for the hero, `null` + `toIndex` 7 for the footer); `HANDOFF_COUNT` 6 / `HANDOFF_NEW_COUNT` 5; `HANDOFF_BLUR_CAP_PX` 6 and row 1's `8px` clamped; row 4's `HANDOFF_CLIP_PATH` and the **absence** of any `+15%` pin; `HANDOFF_MECHANICS` vs `mechanics.outgoing`; `HANDOFF_TRIGGER`'s `start: 'top top'` / `end: '+=100%'`; exactly one `scrollTrigger:` config site invoked once per row of `HANDOFF_HOOK_ROWS` (rows 2–6) in a `useGSAP` callback, with each row resolving both ends on the shipped DOM; no tween naming `x`/`left`/`width`; `hero-seam.tsx` unchanged | **M-4** — the hook's own invocation count is **exactly 5** (five `[data-handoff-darken]` children and five sticky shells on rows 2–6, `#hero` carrying neither; zero of each under reduce), with the per-row resolution table recorded and the `?debug=1` `triggers` figures recorded as absolutes and their delta **not** asserted; 3 samples inside each seam show monotonic, fully reversible progress with no unmounted node; the fast scroll-up has no snap and no stuck pin | ⬜ pending |
| **MOTION-05** | All 16 micro-interactions from the spec (nav underline, magnetic buttons, image unmask, card hover, pill highlight, …) | `phase-08-micro` — the 16-id closed set equals `microInteractions[].id`; the 11-shipped / 4-owed / 1-out-of-scope ledger; `MAGNET_TARGETS`' closed 4-name set vs the spec's `targets`; each owed row's constants vs its spec row; `backgroundSize` absent from every tween config; `--link-underline-ease` equals `EASES.entrance.css` equals `--dock-morph-ease`; `image.unmask` creates no trigger; `email.copy` has no implementation site | **M-5** — each row's target selector resolves to **≥ 1** element at 1440px; the highlight writes opacity for every non-matching tile with **no** count branch; `bodies 27` before and after | ⬜ pending |
| **MOTION-06** | Every effect declares its reduced-motion / mobile / low-end / no-JS behaviour and the fallback matrix is honored | `phase-08-fallback` — the 32-cell ledger present and complete in `08-RENDERED-EVIDENCE.md`, one named observation per cell; **no cell edited**; the hook's own artifact count 5 lower under reduce (five `[data-handoff-darken]` children on the motion-on pass, zero under reduce — never a `ScrollTrigger.getAll().length` delta); zero elements at inline `opacity: 0` on all four axes; `FALLBACK_MATRIX` imported by no display component | **M-7** — the four axes observed and recorded (reduce / mobile / lowEnd / noJs) against the cells they claim | ⬜ pending |
| **QUALITY-04** | Semantic headings per section, decorative layers `aria-hidden`, 44px targets, keyboard-reachable nav and cards, visible focus | `phase-08-a11y` — the 5 `aria-hidden` in the cursor files; zero tab stops in `src/components/cursor/**`; zero `ring-tertiary`; zero `text-muted-foreground` in the phase's new files; each new reduced-motion selector inside `globals.css:476`'s line range | **M-6** — the full tab sequence nav → sections → cards → contact; `*[tabindex]:not([tabindex="-1"])` count identical before/after; every interactive element ≥ 44px at 320 and 1440; 1 `h1` / 5 `h2`; a click at the cursor's own coordinates reaches the element beneath it | ⬜ pending |
| **QUALITY-05** | No horizontal overflow at 320px and headings never collide with the timeline rail | `phase-08-a11y` — the source twin of the `overflow-x: visible` clause; the phase's files set no `min-height` and no shell `min-width` | **M-8** — `document.documentElement.scrollWidth <= 320` with the cursor mounted, the highlight active, the magnet engaged and each of the 6 seams sampled; every text node's `scrollWidth <= clientWidth`; computed `overflow-x` is the literal `visible` on `html` and `body` at 320 / 768 / 1440 | ⬜ pending |
| **QUALITY-06** | LCP < 2.0s, CLS < 0.05, INP < 200ms; physics holds ≥45fps under 4× CPU throttle | `phase-08-perf` — R1–R7 each present with a value or a `not-taken` reason; LCP/CLS vs `performanceBudget.instrumentation` per locale; INP from the Playwright trace or a named `not-taken`; the handoff frame-delta minimum vs `HANDOFF_FPS_FLOOR`; the physics frame-delta minimum vs **`FPS_FLOOR`**; the recorded darken-child count and the `HANDOFF_HOOK_ROWS` row-set length vs `HANDOFF_NEW_COUNT`; the budget line vs `08-budget-baseline.txt` | **M-9** — the Lighthouse run (or its recorded limit); the six handoff frame-delta samples; the physics frame-delta samples; the INP interaction trace | ⬜ pending |

**Cross-cutting rows (asserted across every requirement):**

| Req(s) | Behaviour | Type | Assertion |
|--------|-----------|------|-----------|
| all | reduced motion across every surface | rendered (manual) | one read under `reducedMotion: 'reduce'`: **zero** cursor elements; no `cursor: none`; zero elements at inline `opacity: 0`; zero shells with an inline `position`/`top`/`transform` (scoped — see (b)); the rail at `scaleY(1)`; the image slots at `clip-path: inset(0)` / `scale(1)`; the hook's own artifact count 5 lower (five `[data-handoff-darken]` children on the motion-on pass, zero under reduce, with the per-row resolution table recorded on the motion-on pass) — **M-7** |
| all | no horizontal overflow at 320px | rendered (manual) | `page.setViewportSize` at width 320 → `documentElement.scrollWidth <= 320`; computed `overflow-x` **`visible`** on `html` and `body`; **no** `overflow-x: hidden` anywhere — **M-8** |
| all | the invariants hold | probe | `phase-03-budget` (the byte line vs `08-budget-baseline.txt`), `phase-03-raf` (set equality of the two-name plugin set; belt head count 1), `phase-03-props` (the two-entry exception list), `phase-03-primitives` + `phase-04-about` (the page-surface tuple stays `0/0/0/0`) — all already exist and must stay green |
| the lattice | the held pins are green and the two amendments are recorded at CLAUSE level | probe | `phase-04-hero` carries the six repointed/retired/split clause groups (A1–A6); `phase-07-header` carries both amended clauses (B1 equality pin, B2 equality guard); `phase-03-fallback`, `phase-03-primitives`, `phase-04-about`, `phase-06-projects`, `phase-05-pile`, `phase-06-contact` unamended |
| the charged paths | no task moves the byte line | probe | `npm run probe 2>&1 \| grep phase-03-budget` before and after each task; the value must be **identical** — Phase 8 touches no charged path |

---

## ROADMAP success criteria → assertion map

| # | Criterion | Req | Automated assertion (probe) | Rendered carrier | Verdict (seeded) |
|---|-----------|-----|-----------------------------|------------------|------------------|
| 1 | The native cursor is replaced by a dot with a trailing ring that scales and labels itself per context; mounts only on `(hover: hover) and (pointer: fine)`, never on touch, removed under reduced motion | CURSOR-01, CURSOR-03 | `phase-08-cursor` (the 7-state map, the dot/ring geometry, the 3 label keys, the mount gate, the low-end gate) | **M-1**, **M-3** | ⬜ pending |
| 2 | Scrolling through dark, green and cream the cursor stays visible and inverts correctly, with no unreadable moment at any seam | CURSOR-02 | `phase-08-cursor` (the blend declaration, zero per-section CSS, `CURSOR_FALLBACK_BG`) | **M-2** (three positions, incl. the blend forced off) | ⬜ pending |
| 3 | All 6 handoffs play and reverse perfectly on a fast scroll-up; the projetos→experiência handoff reads as a clip-path unmask and the skills exit impulse fires once | MOTION-02 | `phase-08-handoff` (the 6 rows keyed on the ids the DOM emits through `HANDOFF_SHELL_IDS` — `top` for the hero, `null` + `toIndex` 7 for the footer — the 5 new triggers each resolving both ends, the clamps, row 4's clip-path, the absence of the `+15%` pin) | **M-4** (both directions, 3 samples per seam, plus the per-row resolution table) | ⬜ pending |
| 4 | All 16 micro-interactions fire on their targets | MOTION-05 | `phase-08-micro` (the 16-id closed set, the ledger, the 4-target magnet, each owed row's constants) | **M-5** (each target selector resolves) | ⬜ pending |
| 5 | Under `prefers-reduced-motion: reduce` the page is a clean static stacked document, and every declared fallback cell matches what happens | MOTION-06 | `phase-08-fallback` (the 32-cell ledger, no cell edited, 5 fewer hook-created darken children — the hook's own invocation count over the five rows that resolve, never a trigger-readout delta — zero inline `opacity: 0`) | **M-7** (the four axes observed) | ⬜ pending |
| 6 | Keyboard tabbing runs nav → sections → project cards → contact with a visible focus ring and no trap, ≥44px targets, every decorative layer `aria-hidden`, one real heading per section | QUALITY-04 | `phase-08-a11y` (the 5 `aria-hidden`, zero tab stops in the cursor, zero `ring-tertiary`, the belt mapping) | **M-6** (the tab sequence, the computed boxes, the heading counts) | ⬜ pending |
| 7 | At 320px there is no horizontal overflow on any section and no heading collides with the timeline rail | QUALITY-05 | `phase-08-a11y` (the source twin; no shell `min-width`) | **M-8** (the 320px read with every surface engaged) | ⬜ pending |
| 8 | On a throttled slow-4G / 4× CPU profile, Lighthouse reports LCP < 2.0s, CLS < 0.05 and INP < 200ms, the handoffs hold ~60fps and the physics stays ≥45fps | QUALITY-06 | `phase-08-perf` (R1–R7 parsed and asserted; the two frame-delta minima) | **M-9** (the Lighthouse run or its recorded limit; the frame-delta samples; the INP trace) | ⬜ pending |

**Rendered-covered criteria, and whether the reads are taken:** none yet — every criterion carries a
rendered half, and all nine reads (`08-RENDERED-EVIDENCE.md`, M-1…M-9) are **Wave 0/execution artifacts
to be taken**, not taken. This is why `nyquist_compliant: false` is the honest seeded value.

---

## Wave 0 Requirements

- [ ] `scripts/probe/phase-08-cursor.ts` — CURSOR-01/02/03's source halves: the closed 7-key
      `CURSOR_STATES` vs `cursorSystem.states` read at run time; `CURSOR_DOT` 8 / `CURSOR_RING` 28 /
      `borderPx` 1.5 / the two lerps; `CURSOR_LABEL_KEYS`' 3 keys resolving in both locales;
      `CURSOR_LABEL_TRACKING` declared-but-unapplied; `CURSOR_FPS_FLOOR` 50 / `CURSOR_FPS_SAMPLE_MS`
      1000; `POINTER_QUERY` present; the blend declaration and **zero** per-section cursor CSS; every
      tween call spreading `CURSOR_TWEEN_KEYS`; zero `fetch(`/`catch`/`tabIndex`/`z-` beyond the root's
      `z-80`; `HERO_GLOW` byte-identical to its pre-move form; **and the A1–A6 replacement clauses**
- [ ] `scripts/probe/phase-08-handoff.ts` — MOTION-02's source half: `HANDOFF_TRANSITIONS` deep-equal
      to `sectionHandoff.transitions` with the two recorded clamps, compared **through the `HANDOFF_SHELL_IDS`
      bridge** so each row's `fromId`/`toId` names an id the DOM emits (`top` for the hero; `null` + `toIndex` 7
      for the footer, which emits no id), with the bridge itself proven against `section.tsx`'s own
      `anchor: '#<value>'` literals and its `data-index={index}` attribute; `HANDOFF_COUNT` 6 /
      `HANDOFF_NEW_COUNT` 5; `HANDOFF_BLUR_CAP_PX` 6 and row 1's `8px` clamped; row 4's
      `HANDOFF_CLIP_PATH` and the **absence** of any `+15%` pin; row 5's ink darken and its rail/pulse
      extras; `HANDOFF_MECHANICS` vs `mechanics.outgoing`; `HANDOFF_TRIGGER`'s `start: 'top top'` /
      `end: '+=100%'`; `HANDOFF_FPS_FLOOR` 60; `HANDOFF_SCROLL_SPAN_VH` 100; exactly one
      `ScrollTrigger.create(` inside a `useGSAP` callback; no tween naming `x`/`left`/`width`;
      `hero-seam.tsx` unchanged
- [ ] `scripts/probe/phase-08-micro.ts` — MOTION-05's source half and the **B1/B2** replacement
      clauses: the 16-id closed set equal to `microInteractions[].id`; the per-row ledger
      (11 shipped / 4 owed / 1 out-of-scope); `MAGNET_TARGETS`' closed 4-name set vs the spec's
      `targets`; `LINK_UNDERLINE` / `IMAGE_UNMASK` / `IMAGE_HOVER` / `TILE_HIGHLIGHT` / `TILE_HOVER_*`
      vs their spec rows; `backgroundSize` absent from every tween config;
      `--link-underline-ease === EASES.entrance.css === --dock-morph-ease`; `--ease-ui` unchanged;
      `image.unmask` creates no trigger; `email.copy` has no implementation
- [ ] `scripts/probe/phase-08-a11y.ts` — QUALITY-04/05's source halves: the 5 `aria-hidden` in the
      cursor files; zero tab stops in `src/components/cursor/**`; `overflow-x: visible` on
      `html`/`body` at 320/768/1440; the 1 `h1` / 5 `h2` counts; every interactive element's computed
      box ≥ 44px; the 9 decorative layer kinds `aria-hidden`; the 5 darken overlays
      `pointer-events: none`; the belt's head count 1 and each new selector inside that block's line
      range; zero `ring-tertiary`; zero `text-muted-foreground` in the phase's new files
- [ ] `scripts/probe/phase-08-fallback.ts` — MOTION-06's ledger assertion: the 32-cell ledger present
      and complete in `08-RENDERED-EVIDENCE.md`; each cell's observed behaviour named; **no cell
      edited**; the reduced-motion read's four axes; the hook's own darken-child count 5 lower under
      reduce; zero elements at inline `opacity: 0` on every axis; `FALLBACK_MATRIX` imported by no
      display component
- [ ] `scripts/probe/phase-08-perf.ts` — QUALITY-06's evidence-file assertion and **`FPS_FLOOR`'s first
      consumer**: R1–R7 each present with a value or an explicit `not-taken` reason; LCP and CLS vs
      `performanceBudget.instrumentation` per locale; INP from the Playwright trace or a named
      `not-taken`; the handoff frame-delta minimum vs `HANDOFF_FPS_FLOOR` (60); the physics
      frame-delta minimum vs `FPS_FLOOR` (45); the darken-child count and the `HANDOFF_HOOK_ROWS` length vs `HANDOFF_NEW_COUNT`; the budget line
      vs `08-budget-baseline.txt`; zero elements holding a non-`auto` computed `will-change` at rest
- [ ] `scripts/probe/run.cjs` — **append** six entries carrying `file`, `label` and
      `conditions: ['react-server']` (`cursor`, `handoff`, `micro`, `a11y`, `fallback`, `perf`) after
      Phase 7's `metadata` (**never replace the array**; 03-05's standing rule). 28 → 34
- [ ] `tsconfig.probe.json` — `include` gains `src/components/cursor/cursor-constants.ts` and
      `src/components/sections/handoff-constants.ts`, each in the same commit as the module it
      compiles; both stay runtime-import-free
- [ ] `src/components/cursor/cursor-constants.ts` and `src/components/sections/handoff-constants.ts` —
      **must exist before the probe compile**, so they land in the phase's first plan
- [ ] `messages/en.json` + `messages/pt-BR.json` — the three `cursor.*` keys (`drag`, `view`, `open`)
- [ ] `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-budget-baseline.txt` —
      the phase-start byte line (the `06-`/`07-budget-baseline.txt` precedent; expected
      its **shape** expected — `phase-03-budget total <n> ceiling <n> headroom <n>` — with the total captured from this host and **never** asserted as a literal, because the probe's gzip output is zlib-version-sensitive), **captured BEFORE the first edit**
- [ ] `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md` —
      M-1…M-9 and the 32-cell ledger, each as one command plus one observed value, with port, build
      mode and limits stated; **starts empty**
- [ ] **The two pin amendments, each in ONE commit with its sibling probe:**
      `scripts/probe/phase-04-hero.ts`'s six clause groups (A1–A6) with `phase-08-cursor.ts`; and
      `scripts/probe/phase-07-header.ts`'s two clauses (B1, B2) with `phase-08-micro.ts`
- [ ] Framework install: **none** — the probe suite and Playwright are already installed

*No shared fixtures and no framework install: the existing probe harness is extended, not replaced.*

---

## Manual-Only Verifications

These are the requirement *behaviours* no Node probe can carry — an in-process harness has no browser,
so a CSS transition has no computed style over time, `:hover` has no pointer, `matchMedia` has no media,
a `mix-blend-mode` has no compositor, and a Lighthouse number has no lab. They are recorded as **command
+ observed value** in `08-RENDERED-EVIDENCE.md`, **not** asserted.

| # | Behavior | Requirement | Why Manual | Test Instructions |
|---|----------|-------------|------------|-------------------|
| **M-1** | **The cursor's 7 states and its labels.** Triggering each state measures the ring at `28 / 47.6 / 36.4 / 67.2 / 89.6 / 56 / 16.8px` within 1px; the label renders **iff** `labelKey`, the fill **iff** `fill`; the longest label (`view project`) fits its disc | CURSOR-01, criterion 1 | needs a real pointer and a composited ring | 1440px, production: `page.mouse.move()` over the pile, a project card, an image, the email link and a nav item; read the ring's computed `width`/`border-width` and the label's `textContent`/`scrollWidth`/`clientWidth` |
| **M-2** | **The cursor across the three backgrounds** — the phase's highest-value cursor read. At one sampled scroll position per `data-bg` value, the cursor root's computed `mix-blend-mode` is `difference`, the ring's `border-color` is non-transparent and its `opacity` is `1`, and `elementFromPoint` returns an element whose `closest('[data-bg]')` is the expected surface; then **with `mix-blend-mode: normal` written inline** the ring's computed `border-color` equals the `CURSOR_FALLBACK_BG` value — proving the fallback is a real, exercised branch | CURSOR-02, criterion 2 | needs a compositor and a real hit-test | 1440px, production: sample dark (shells 1/2/4/7), green (3/6) and cream (5); repeat each with the blend forced off; **no sampled position leaves the ring at `opacity: 0` or `visibility: hidden`** |
| **M-3** | **The cursor's absence.** Under `reducedMotion: 'reduce'`: zero `[data-slot^="cursor-"]` nodes and **no** `cursor: none` on the document element; at 320px with a touch profile: the cursor root does not exist; with `javaScriptEnabled: false`: the native cursor | CURSOR-03, criteria 1 and 5 | needs the media preference and a touch profile | `reducedMotion: 'reduce'` + `page.emulateMedia`; then a 320px touch context; then `javaScriptEnabled: false`; count the cursor nodes and read the computed `cursor` |
| **M-4** | **The 6 handoffs, both directions.** Sampling 3 positions inside each seam finds monotonic, fully reversible progress with **no unmounted node**; the hook's own invocation count is **exactly 5** — five `[data-handoff-darken]` children and five sticky shells on rows 2–6 with `#hero` carrying neither, zero of each under reduce, **and the per-row resolution table recorded** (the five outgoing ids `sobre`/`skills`/`projetos`/`experiencia`/`contato` through the `HANDOFF_SHELL_IDS` bridge, and the five incoming resolutions `skills`/`projetos`/`experiencia`/`contato`/`[data-index="7"]`, row 6's being the footer's declared fallback because the footer shell emits no id — so a row that fails to resolve fails by name instead of reading as five) (the `?debug=1` `triggers` figures are recorded as absolutes; their delta is **not** asserted, because every trigger-creating site is reduced-motion-guarded and the reduce pass creates zero triggers); a fast scroll-up shows no snap and no stuck pin; the blur is present only at ≥ 1024px and clamped to 6px | MOTION-02, criterion 3 | needs real scroll and the live engine | 1440px, production: scroll through all 6 seams sampling progress; then a fast scroll-up; read the shell's computed `position`/`top`/`transform`/`filter`, the `[data-handoff-darken]` child count, each row's resolved outgoing/incoming node and the `?debug=1` `triggers` figures at the top and the bottom |
| **M-5** | **The 16 micro-interactions fire on their targets.** Each row's target selector resolves to **≥ 1** element at 1440px; the highlight writes opacity for every non-matching tile with **no** count branch; `bodies 27` before and after; the magnet's 4 targets each respond to `page.mouse.move()` | MOTION-05, criterion 4 | needs hover, a pointer and the physics engine | 1440px, production: hover each row's target; read the computed `transform`/`opacity`/`clip-path`/`transition-duration`; drag a magnet target; read the bodies count from the overlay |
| **M-6** | **The a11y floor.** The full tab sequence runs nav → sections → project cards → contact with a visible focus ring and no trap; `*[tabindex]:not([tabindex="-1"])` count is **identical** before and after the cursor's mount; every interactive element computes ≥ 44px at 320 and 1440; 1 `h1` / 5 `h2`; a click at the cursor's own coordinates reaches the element beneath it | QUALITY-04, criterion 6 | needs real tabbing and computed boxes | 1440px and 320px, production: tab through the page reading `document.activeElement` and the focus ring; measure each interactive box; dispatch a click at the cursor's coordinates and read the element that received it |
| **M-7** | **The fallback axes and the 32-cell ledger.** Under reduce: zero cursor elements, no `cursor: none`, zero elements at inline `opacity: 0`, zero shells with an inline `position`/`top`/`transform` (scoped), the rail at `scaleY(1)`, the image slots at `clip-path: inset(0)` / `scale(1)`, and the hook's own artifact count **5 lower** (five `[data-handoff-darken]` children on the motion-on pass, zero under reduce); with `javaScriptEnabled: false`: the 7 shells stack statically, the rail is full, the images are unmasked, the native cursor is present — **32 rows, one per cell, each with the axis, the cell text and the observed behaviour** | MOTION-06, criterion 5 | needs the media preference, no-JS and a rendered page | `reducedMotion: 'reduce'` and `javaScriptEnabled: false` contexts at 1440px; read each of the four axes; write the 32-row ledger into `08-RENDERED-EVIDENCE.md` |
| **M-8** | **The 320px wrap.** `document.documentElement.scrollWidth <= 320` with the cursor mounted, the highlight active, the magnet engaged and each of the 6 seams sampled; every text node's `scrollWidth <= clientWidth`; computed `overflow-x` is the literal **`visible`** on `html` and `body` at 320 / 768 / 1440; `overflow-x: hidden` is **not** used as the fix | QUALITY-05, criterion 7 | a layout fact | 320px, production: read `scrollWidth`, the computed `overflow-x`, each text node's `scrollWidth`/`clientWidth`; repeat at 768 and 1440 for the `overflow-x` clause |
| **M-9** | **The performance bar (R1–R7).** R1: the Lighthouse run's **LCP** and **CLS** for both locales, and **INP** from a scripted Playwright interaction trace or a recorded `not-taken: <reason>`; R2: the handoff frame-delta minimum (≤ 16.7 ms); R3: the physics frame-delta minimum (≤ 22.2 ms); R4: the pointer loop shows no measurable dip and zero state writes on `mousemove`; R5: the hook's own invocation count is exactly 5 (five `[data-handoff-darken]` children and five sticky shells on rows 2–6; the `?debug=1` `triggers` figures are recorded as absolutes and their delta is **not** asserted); R6: ≤ 8 ms main-thread per frame; R7: the budget line is unchanged | QUALITY-06, criterion 8 | runtime numbers, not probe-able | production build: `npx --yes lighthouse@12 http://localhost:<PORT>/<locale> --only-categories=performance --output=json --chrome-flags="--headless=new --no-sandbox"` for LCP/CLS; a Playwright `page.click()` + `PerformanceObserver` trace for INP; `?debug=1` for the fps figures, converted to frame deltas. **A read that cannot be taken is recorded as a falsification with its limit named — never smoothed into a pass** (`WINDOWS.md` entry 19) |

**Also manual-only, recorded with the read that takes it:** the visual quality of the cursor's trail and
of each handoff is a judgement, not a measurement — it lifts as `human_judgment: true` on the wave's
coverage block.

---

## Validation Sign-Off

- [ ] All tasks have an `<automated>` verify or Wave 0 dependency (the `8-05-05` row is the
      rendered-read + evidence task; its obligation is a recorded read, not a behaviour to assert)
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (the six probes, the `run.cjs` append, the
      `tsconfig.probe.json` `include` change, the two constants modules, the three `cursor.*` keys, the
      baseline file, the evidence file, and **the two pin amendments each in one commit with its
      sibling probe**)
- [ ] No watch-mode flags
- [ ] Feedback latency < 200 s (build-dominated — the template default of 3 s does not apply)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set: seeded PARTIAL.** Every requirement has a
      green automated assertion for its **structural** half, but CURSOR-01/02/03, MOTION-02, MOTION-05,
      MOTION-06, QUALITY-04, QUALITY-05 and QUALITY-06 each have a **rendered** half that no in-process
      harness can reach (and QUALITY-06's Lighthouse/INP half may be recorded as a named `not-taken`).
      That is the same shape Phases 5–7 recorded as PARTIAL, and the reason this file is seeded
      `nyquist_compliant: false`.

**Approval:** pending

---

## Validation Audit

<!-- Metrics are appended by /gsd-validate-phase (verify:post step hook, cap: nyquist) through
     `gsd-tools verification append-audit`, which writes the dated block below. The prose trail
     here is the reasoning that block summarises. -->

**Audit trail:**

- 2026-10-19 — **State B** (seeded). This file was created by `plan-phase` from `08-RESEARCH.md`
  §Validation Architecture and the completed-shape precedents `07-VALIDATION.md` / `06-VALIDATION.md`,
  matching `gsd-core/templates/VALIDATION.md`'s section order and frontmatter keys. No Phase 8 plan has
  executed, so the Per-Task Verification Map is keyed by the research's recommended structure (five
  waves, twenty tasks) and every status is `⬜ pending`. The budget line is the measured live line
  (`61378 / 61440 / 62`); unlike Phase 7, **no Phase 8 task may move it** — the phase touches no charged
  path. `nyquist_compliant: false` and `wave_0_complete: false` are the honest seeded values: the six
  probes, the `run.cjs` append, the `include` change, the two constants modules, the three `cursor.*`
  keys, the baseline file, the evidence file and the two clause-level pin amendments do not yet exist.
  The UI-SPEC this strategy samples against was reconciled the same day
  (`docs(08): reconcile the UI contract with the checker and research findings`) — the `phase-04-hero.ts`
  amendment is recorded at **six clause groups** (A1–A6, with `surfaceTokens` **split** rather than
  deleted), the `phase-07-header.ts` amendment at **two clauses** (B1 and the arithmetic B2 guard), the
  sticky mechanism is resolved as an **inline runtime write** with the reduce clause **scoped to
  position/top/transform**, `HANDOFF_TRIGGER` carries `start: 'top top'` / `end: '+=100%'`, the five
  owed micro-interactions are recorded as **CSS rather than JS**, the Lighthouse/INP hazard names the
  `not-taken` route or a Playwright interaction trace, and the 32-cell matrix is asserted with **no cell
  changed**.

- 2026-10-19 — **Revision iteration 1** (checker feedback). The **trigger-count model** was re-scoped
  across the whole phase. The former assertion — a `ScrollTrigger.getAll().length` delta of exactly 5
  between the motion-on and `reducedMotion: 'reduce'` passes — **could not be green on a correct tree**:
  every trigger-creating site in the repo is `if (reducedMotion) return`-guarded (`hero-seam.tsx:66`,
  `project-stack.tsx:68`, `timeline.tsx:61`, `gravity-box.tsx:830`, `reveal.tsx:83`,
  `split-reveal.tsx:213`), so the reduce pass creates **zero** scroll triggers and the delta equals the
  whole motion-on population (Phase 5 measured 11 page-wide; Phase 3 measured 7 at load), never 5. The
  assertion is now **the hook's own invocation count**, which isolates exactly what this phase adds:
  (i) source — the constants module declares `HANDOFF_HOOK_ROWS = HANDOFF_TRANSITIONS.filter((row) => row.n !== 1)`
  (rows 2–6, length 5, so `HANDOFF_COUNT` stays 6 while `HANDOFF_NEW_COUNT` stays 5), the hook's loop names
  **that** array (`count(hook, 'of HANDOFF_HOOK_ROWS') === 1`, `count(hook, 'of HANDOFF_TRANSITIONS') === 0`),
  and the row set is asserted as data; (ii) rendered — the motion-on pass carries **exactly five**
  `[data-handoff-darken]` children and exactly five sticky shells on rows 2–6 while `#hero` carries
  neither, and the reduce pass carries zero of each. A hook that iterated the 6-row list would create a
  sixth child and a sixth hero→sobre trigger, double-driving the shell `hero-seam.tsx` already drives —
  the second blocker this revision closes. The `?debug=1` `triggers` readout is still **recorded**, as an
  absolute figure, with its delta explicitly **not** asserted. M-4a, R5, M-7 and `phase-08-perf.ts`'s
  clause (6) were all restated against the new property; the clause **can fail** (0, 4, 5 or 6 children
  are all distinguishable).
  The UI-SPEC's R5 row (`08-UI-SPEC.md:840`), its `WINDOWS.md` entry-18 row (`:961`) and its C4 row
  (`:1004`) still carry the superseded "grows by exactly 5 across a full pass" wording; those rows are
  **design statements** in an approved contract, and the binding assertion form is the plans' — recorded
  here rather than edited there.
  Three smaller corrections landed in the same revision: `messages/{en,pt-BR}.json` carry **fourteen**
  top-level keys today, so the new `cursor` block is the **15th** sibling (the ordinal was wrong, and
  `phase-08-cursor.ts` clause (5) now asserts the count as *the shipped fourteen plus one*, derived);
  the `blur(` requirement was dropped from 08-02's acceptance bullet and its `<verification>` block,
  because `globals.css` carries no `blur(` — the handoff blur is a **runtime inline `filter` string** the
  hook writes; and A5's amendment now names the **nine** `surfaceTokens` entries, preserving the two
  hero-flashlight needles (`breathDurationMs`, `idleStillnessGateMs`) alongside the four glow needles.
  Every `estimate_accepted` gained the word **indivisible**, and the four bare `grep -c` / `grep -rn`
  thresholds (`HERO_RING`/`RING_FPS_`, `z-80`) were restated as the probes' `stripComments`-first counts.
  Four substring needles that a longer string satisfied (`port` ← `viewport`, `44` ← `1440`, `forced` ←
  `enforced`, `opacity: 0` ← `opacity: 0.72`) were replaced with boundary-tested forms, and the
  UI-considerations 50-row count is now region-scoped to its own section instead of scanning the file.

- 2026-10-19 — **Revision iteration 2** (checker feedback: 2 blockers, 1 warning, 2 infos). The
  **DOM-id keying** was the first blocker and it is the same defect class the strategy's own
  `key_links_planned` dimension exists to catch: `HANDOFF_TRANSITIONS`' rows were keyed on
  `SHELLS[].id` (`hero` … `footer`) while the DOM ids come from `SHELLS[].anchor`, because
  `section.tsx:54` writes `id={shell.anchor?.slice(1)}`. `SHELLS[0].anchor` is `'#top'`, so the hero
  shell's id is **`top`**, never `hero`; `SHELLS[6].anchor` is `undefined`, so the **footer shell
  emits no id at all**. `document.getElementById('footer')` was therefore `null` and the hook's
  per-row guard (`if (!outgoing || !incoming) continue`) silently skipped row 6 — **four** handoffs
  while every list length still read 5, contradicting M-4a, `HANDOFF_NEW_COUNT === 5`,
  `phase-08-perf.ts` clause (6) and ROADMAP criterion 3. **Resolution (one coherent route, and
  `section.tsx` stays byte-untouched):** the constants module now declares the bridge
  `HANDOFF_SHELL_IDS = { hero: 'top', sobre: 'sobre', … }` plus `HANDOFF_FOOTER_SHELL_INDEX = 7`;
  every row's `fromId`/`toId` is keyed on **the id the shell actually emits**, row 6's `toId` is
  `null` with its `toIndex` carrying the footer handle, and the hook resolves the incoming end with
  exactly one declared branch — `row.toId ? getElementById(row.toId) : querySelector('[data-index="' + row.toIndex + '"]')`
  — keyed on the `data-index={index}` attribute `section.tsx:55` already writes. Row 1's `hero` →
  `top` correction is carried even though `HANDOFF_HOOK_ROWS` excludes it, so the descriptor table
  is internally truthful. New probe clause (10) proves every bridge value against `section.tsx`'s own
  `anchor: '#<value>'` literal, its single `anchor: undefined`, its single `data-index={index}` and
  its single `id={shell.anchor?.slice(1)}`; clause (1) compares the id fields **through** the bridge;
  and M-4a now records the **per-row resolution table** (five outgoing ids, five incoming
  resolutions) so a count of four fails by name. The second blocker was a **path that does not
  resolve**: `phase-08-micro.ts`'s trigger-budget clause read `src/components/skills/skills.tsx`,
  which does not exist — the section file is `src/components/sections/skills.tsx` — so `readFileSync`
  would throw `ENOENT` and the clause would red on a correct tree; the path is corrected in **both**
  the verify clause and the plan's `must_haves.truths`, and a full `test -f` sweep of every path in
  every clause and every `read_first` across the six plans found no other unresolvable path. The
  warning was the `\b320\b` needle, which cannot match the `320px` form the plan's own M-8
  instruction uses; it is now `\b320(?:px)?\b`, matching its `\b44(?:px)?\b` sibling. The two infos
  are disposed of without re-slicing: the over-budget `estimate-check` figures stay **accepted** as
  uncalibrated projections (ADR-2629 forbids failing on over-budget), and 08-05's `?debug=1`
  key_link was rephrased so the `triggers` readout reads as **recorded-as-an-absolute** with its
  motion-on↔reduce delta **explicitly not asserted**.
