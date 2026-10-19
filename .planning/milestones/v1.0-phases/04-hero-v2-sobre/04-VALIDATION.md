---
phase: "4"
slug: "hero-v2-sobre"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
# PARTIAL: every one of the phase's 9 requirement IDs and 8 of its 9 ROADMAP criteria have a green
# automated assertion on the shipped tree (see the two maps below). The two gaps this pass found are
# filled and RED-demonstrated. But the phase's real verification surface is rendered: the entrance
# timeline *order*, the box-relative mask geometry, the live 4s breath, the coarse-pointer drift, the
# live reduced-motion toggle, the hero→Sobre seam reversal, the 320px wrap, the mock-payload swap and
# the CTA landing are browser facts no in-process Node harness can reach. They are listed under
# Manual-Only Verifications with the recorded read that took each one. Criterion 9 (the 320px wrap)
# has no probe assertion at all and is carried by the rendered read alone — which is why this file is
# PARTIAL and not compliant. Per the template's lifecycle comment, validated + false == PARTIAL (#2117).
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-17"
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State D (audited).** This file was seeded by `plan-phase` before the plans existed and keyed by
> the research's requirement/behaviour rows. `validate-phase` has now re-keyed it to the seven shipped
> plans, replaced every "pending" with the assertion that actually shipped, executed the canonical
> chain on the shipped tree, and filled the two coverage gaps it found. Nothing below is asserted
> unrun.

**Phase goal** (`.planning/ROADMAP.md`): *The first scroll reads as one continuous scene — an entrance
that ignites the hero, then Sobre rising over it as the hero yields.*

**Requirements:** MOTION-03, HERO-01, HERO-02, HERO-03, HERO-04, ABOUT-01, ABOUT-02, ABOUT-03, ABOUT-04.

**Plans:** 7 (`04-01`…`04-07`), all executed — including the two gap-closure plans (04-06 G1, 04-07 G2).
`04-VERIFICATION.md` reads `status: human_needed`, `score: 9/9 must-haves verified`,
`behavior_unverified: 0`, `gaps: []`, `overrides_applied: 0`.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **The project's probe harness — nothing else.** There is no jest/vitest/playwright config in this repo. Probes are authored as `scripts/probe/phase-04-*.ts`, compiled by `tsc -p tsconfig.probe.json` to CommonJS under `.next/gsd-probe`, and executed by `scripts/probe/run.cjs` via `npm run probe`. |
| **Config file** | `tsconfig.probe.json` (compile) + the `PROBES` array in `scripts/probe/run.cjs` (**17 entries** today) |
| **Quick run command** | `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-04-hero.js" hero` — one probe, no build. **The path must be absolute** (`"$(pwd)/…"`): Node treats `.next/…` as a bare specifier and the child fails to resolve the module (04-01…04-04 each recorded this clause-form defect). |
| **Full suite command** | `npm run probe` — all probes; **recompiles first**, because the probe compile is inside `run.cjs` |
| **Phase gate command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — **the canonical clean-build ordering, verbatim and binding.** Clear `.next` first, then `tsc` → `lint` → `build` → probe compile → probe run. The probe compile must come **after** `next build`, because `next build` wipes `.next/` (which holds the probe output), and both `next build` and `npx tsc --noEmit` are non-deterministic against a stale `.next` in this environment (`.planning/WINDOWS.md` entry 5, waived). This ordering is not cosmetic. |
| **Estimated runtime** | ~90–180 s for the full suite (build-dominated). ~20–40 s for the quick command once `.next` is warm. |
| **Rendered-read harness** | Ad-hoc Playwright scripts, no config file. Reads `page.emulateMedia` with a reduced-motion value, `page.setViewportSize` at width 320, `document.documentElement.scrollWidth`, computed styles and element counts. Phase 3's `03-RENDERED-EVIDENCE.md` is the template: **one command plus one observed value per read**, with the read's own limits stated. Playwright 1.64.1 and the Chromium builds are installed. **Process hazard:** `next dev` (Turbopack) rewrites `.next/`, so a production server started before a dev server serves 400s for its own chunks and the page hydrates with no JavaScript — every read states its build mode and port for exactly this reason. |
| **Probe inventory (17 green, none may regress)** | The seven Phase 2 probes (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`) + the six Phase 3 probes (`raf`, `budget`, `props`, `primitives`, `fallback`, `debug`) + the four Phase 4 probes (`data`, `hero`, `entrance`, `about`). Phase 4 **appended** its four labels to `PROBES`; it never replaced an entry. |

### Budget — the phase's hard constraint, and a first-class verification concern

The motion-layer budget probe (`scripts/probe/phase-03-budget.ts`) sums exactly three paths —
`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx` — plus five pinned
third-party artifacts, and asserts the gzip-9 sum is **≤ the ceiling parsed from the spec's own
sentence**. The authoritative line **today, on the shipped tree** is:

```text
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 5360 (raw 14837)
phase-03-budget total 61358 ceiling 61440 headroom 82 (own files 8)
```

**82 bytes of headroom — 0.13 % of the ceiling.** The phase's four probes live under `scripts/probe/`,
which is **outside** the measured paths, so a probe clause costs **0 budget bytes** (the two clauses
this pass added left the line byte-identical). The charged set is only the motion layer; Phase 4's
hero/entrance/Sobre numbers live in the uncharged `src/components/sections/hero-constants.ts` (D-05,
D-06), and `tokens.ts` gained only `SEAM` + `NAV_STAGGER_SELECTOR`.

**Two consequences the verification strategy enforces:**

1. **`MotionPathPlugin` is infeasible and D-08 is superseded.** The plugin artifact is ~9.7 KB gzipped
   against 82 B of headroom; `phase-03-raf` asserts the provider's registered plugin set is *exactly*
   the pair `ScrollTrigger` and `SplitText` by set equality, and `phase-04-hero` clause 8 asserts the
   plugin is imported/registered **nowhere** under `src/`. The touch auto-drift is a looping two-axis
   `xPercent`/`yPercent` tween (`repeat: -1, yoyo: true`) using the plugins the phase already registers.
2. **The `tokens.ts` routing rule (amended).** *A value that exactly one section's client leaf reads is
   a section-local named constant even when a tween config reads it; `tokens.ts` holds only values
   shared across sections or phases.* Under that rule the `HERO_FLASHLIGHT` / `HERO_GLOW` / `HERO_RING` /
   `POINTER_QUERY` / `RING_FPS_*` / `ENTRANCE` / `SOBRE_REVEAL` blocks live in `hero-constants.ts`, and
   only `SEAM.*` and `NAV_STAGGER_SELECTOR` remain charged.

**Per-task gate (binding).** Any task that touches `src/lib/motion` or `src/providers` **must** run
`npm run probe` and record the `phase-03-budget` line (total, ceiling, headroom) in the task's
evidence. The ceiling is **never** widened to accommodate code. The probe's own header is explicit that
it is "a bounded measurement of the motion layer's declared inputs, never the shipped bundle size".

### The four Phase 3 probe pins Phase 4 moved — as reconciled

| Probe | Pin | What Phase 4 did | Reconciliation, as shipped |
|---|---|---|---|
| `phase-03-primitives` | page surface 6 split / 5 heading / 1 eyebrow / 0 generic | Sobre's placeholder moved into `about.tsx`, which owns its own reveals | **Amended in place** in the same commit (`a3fc1a5`) to `5 / 4 / 1 / 0`, keeping the assertion's value — a sixth wrap still fails (`phase-04-about` clause 6 asserts the amended tuple is present) |
| `phase-03-debug` | `docs/CONVENTIONS.md` carries exactly one distinct `z-<digits>` token | D-12 added the `z-85` curtain layer to CONVENTIONS (e) | **Amended to a declared-set comparison** `['z-85','z-90']` in `phase-03-debug.ts` — a third, undocumented layer still fails |
| `phase-03-raf` | registered plugin set == `{ScrollTrigger, SplitText}` | only if D-08 were kept | **No amendment** — D-08 is superseded; the set is unmoved and `phase-04-hero` clause 8 is the second, independent guard |
| `phase-03-props` | tree-wide non-allowlisted tween-config-key set == the closed 2-entry list | new tween configs landed in `sections/` | **No amendment** — two constraints held: masks are raw `style` writes, and `clearProps` (absent from the allowlist) is held in the section-local `NAV_STAGGER_TO` constant *outside* the tween call (04-06 deviation 1) |

**The rule that governs all four: a probe is never loosened to accommodate a change.** `phase-03-raf.ts`
and `phase-03-props.ts` were held **byte-untouched** by this phase.

### Constraints the probes encode (not discover)

- **`requestAnimationFrame(` is asserted absent across all of `src/`** (`phase-03-raf` and re-asserted by
  `phase-04-hero` clause 5, `phase-04-entrance` clause 1, `phase-04-hero` clause 9). The spec's word
  "rAF" describes a technique whose one home is the phase's single `gsap.ticker`.
- **Every occurrence count is taken on comment-stripped text**, and negative checks are phrased on the
  **invocation form** (`requestAnimationFrame(`, `autoRaf: true`) rather than the bare name, because the
  phase mandates comments that name the call sites and techniques it avoids.
- **Positive counts use the invocation form too** (`useGSAP(`, `usePrefersReducedMotion(`,
  `gsap.ticker.add(`) — never the bare identifier, which measures 2 for import + call.
- **A pair of mandated literals is asserted as two separate counts** — `addEventListener('pointermove'`
  **and** `removeEventListener('pointermove'`, one each (T-4-09's symmetric teardown).
- **A count a legitimate implementation may exceed is asserted as a minimum** — `getBoundingClientRect(`
  is `>= 1`; `data-curtain` is `>= 1`.
- **Expectations are read, not transcribed.** The spec's `animations` / `sections` collections are
  **arrays of rows keyed by `id`**, so probes resolve them with `find(a => a.id === '…')`, never a dotted
  lookup. The glow's `offset` lives in the row's `description` (not `params`) and the entrance curtain's
  duration in `steps[0].what` (not `.at`) — both read from the right field.

---

## Sampling Rate

- **After every task commit:** the one probe that task owns, invoked with an absolute path, plus
  `npx tsc --noEmit && npm run lint` (the husky pre-commit hook runs both).
- **After every plan wave:** `npm run probe` (full suite, all 17 probes).
- **Before `/gsd-verify-work`:** the full clean-build chain must be green, with the rendered criteria
  recorded as evidence (command + observed value in `04-RENDERED-EVIDENCE.md`) rather than asserted
  from a SUMMARY.
- **Max feedback latency:** ~180 s (build-dominated — the template default of 3 s does not apply).
- **Ordering rule (binding, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` → probe
  compile → `npm run probe`.

---

## Gaps found and filled by this pass

| Gap | Requirement | What was missing | Assertion added (executed, then RED-demonstrated) | Result |
|-----|-------------|------------------|---------------------------------------------------|--------|
| G-1 | HERO-01 | The **three-layer stack itself** had no committed assertion. Every `phase-04-hero` clause asserted a *value* the stack reads (the radii, the mask origin, the ticker pair); nothing asserted that `hero.tsx` renders three layers, so deleting the mid or core copy — or adding a fourth — left all 17 probes green. The rendered read M2 observes the nodes, but a static structural fact is trivially assertable as text. | `phase-04-hero.ts` clause 12: `hero.tsx` carries exactly one `data-hero-layer="base"` / `"mid"` / `"core"` node each, and exactly one `<h1>` (the accessible heading is the base layer; the two decorative copies are `aria-hidden` spans — QUALITY-04). | **GREEN** (`hero-ok`, prints `heroLayers 3`). **RED:** `data-hero-layer="mid"` → `"middle"` in an in-memory copy → clause 12 RED; no `src/` file written. |
| G-2 | ABOUT-03 | The `sobre.reveal.scroll` row's **stagger had no consumer assertion**, and the seeded validation strategy claimed these per-element delays were pinned while nothing was. `SOBRE_REVEAL.staggerS` (the spec's `80ms`) was declared and consumed by `about.tsx` but no probe asserted either — so removing every `delay=` left the suite green. The row's two offsets were likewise unasserted. | `phase-04-about.ts`: `SOBRE_REVEAL.staggerS` is consumed on exactly three of the four `Reveal` leaves, the three multiplier forms `delay={SOBRE_REVEAL.staggerS}` / `* 2` / `* 3` are present (the spec's 0 / 80 / 160 / 240 ms progression), and `paragraphOffsetPx` / `photoOffsetPx` are each consumed and lie inside the row's own declared `"12-24px"` range (parsed from the spec at run time). | **GREEN** (`about-ok`, prints `stagger 3/3 offsets 12-24`). **RED:** `delay={SOBRE_REVEAL.staggerS * 3}` → `delay={0.24}` in an in-memory copy → RED (consumer count 2, expression absent); no `src/` file written. |

**Not a gap, deliberately:** both added clauses live in `scripts/probe/`, which is **outside** the budget
probe's measured paths, so the 82-byte headroom is untouched — the line re-measured byte-identical at
`61358 / 61440` after the change. **No `src/` file was modified by this pass.**

**Recorded as covered-but-not-by-a-probe (a stated limit, not a gap):** the provider's `useLenis()`
export and `about-cta.tsx`'s import of it are asserted by `npx tsc --noEmit` in the canonical chain (an
unresolved import fails the build), not by a probe clause. `phase-04-about`'s CTA clause pins the guard
shape (`if (!lenis) return` before `preventDefault()`), which is the behaviour that matters.

---

## Per-Plan Verification Map

*Keyed by the shipped plan, because this pass audited the committed probe assertions and the rendered
reads rather than each plan's inline `<automated>` clause. Status is what the committed assertion
reports today, on the tree this audit ran against.*

| Plan | Wave | Requirement(s) | Test Type | Automated Command | Status |
|------|------|----------------|-----------|-------------------|--------|
| 04-01 | 1 | HERO-01, HERO-04, MOTION-03 | unit (source + artifact) | `npm run probe` → `data-ok` (`helperImports 1, schemeGuards 2, heroLiterals 0, getResumeCalls 1, clientDirectives 0`) + `hero-ok` (constants, `tickerPairs 1/1`, `maskKeyOffenders 0`, `frameSources 0`) + `debug-ok` (the amended declared-set clause) | ✅ green |
| 04-02 | 2 | MOTION-03 | unit (source) | `npm run probe` → `entrance-ok` (positions `[0,0.5,0.7,1.1,1.3,1.6]`, `carriers 6`, `layer z-85`, built-css gate) | ✅ green |
| 04-03 | 2 | HERO-01, HERO-02, HERO-03 | unit (source) | `npm run probe` → `hero-ok` clauses 6–11 (glow/ring tokens, `driftLoop ["repeat","yoyo"]`, `pointerPair 1/1`, `supersededPlugin 0`, `overlay`, `layoutMounts 1`) | ✅ green |
| 04-04 | 3 | ABOUT-01, ABOUT-02, ABOUT-03, ABOUT-04 | unit (source) | `npm run probe` → `about-ok` (two lines) + `primitives-ok` (`demo surface 5/4/1/0`) | ✅ green |
| 04-05 | 4 | all nine (the reads) | unit (source) + manual (rendered) | `npm run probe` → `hero-ok` clause 11 (the CR-01 `breath.revert()` teardown) + the nine recorded reads in `04-RENDERED-EVIDENCE.md` | ✅ green (structural) · reads recorded |
| 04-06 | 5 | MOTION-03 (G1) | unit (source) | `npm run probe` → `entrance-ok` clause 7 (the explicit-end `fromTo` + `NAV_STAGGER_TO` completion guarantee), shown RED against two mutants | ✅ green |
| 04-07 | 6 | ABOUT-04 (G2) | manual (one-off instrument + docs) | no committed probe — the deferral is a ledger entry (`WINDOWS.md` 16) plus the additive evidence section; its consistency check was a one-off `node -e` (04-07 deviations 1–2) | ✅ documented (no code shipped) |

**Sampling continuity:** no three consecutive plans lack an automated verify. The 04-07 row is a docs-only
plan (0 chars outside `.planning/`) whose obligation is a recorded deferral, not a behaviour to assert.

---

## Requirement → assertion map

| Req ID | Behaviour the requirement demands | Automated assertion, on the shipped tree | Verdict |
|--------|----------------------------------|------------------------------------------|---------|
| MOTION-03 | The entrance plays once per session, in the fixed order (curtain → ignite → unmask → nav stagger → lead/socials → cue), with no repeat-visit flash | `phase-04-entrance.ts` clauses 1–8: one `useGSAP(` + one `gsap.timeline(`, no self-started frame source, one `setItem(` invoked from the timeline callback, the six `ENTRANCE.*AtS` positions read from the spec at run time, the `NAV_STAGGER_SELECTOR` read (never inlined), `z-85` once with `bg-background`/`data-curtain` and zero removed violations, the `data-entrance` gate as a source + built-output pair with its `ENTRANCE_GATE_SAFETY_MS` self-heal, clause 7 (the nav-stagger `fromTo` with `autoAlpha: 1` + `clearProps: NAV_CLEAR_PROPS` + the non-ancestor leaf filter), and clause 8 (`hasVisited()` → `dataset.entrance = ENTRANCE_SKIP`) | ✅ COVERED (structural); the **order** and the flash-free repeat visit are rendered (M1, M1-re-take) |
| HERO-01 | Three masked flashlight layers (green base/mid, cream core) with 180/80 idle and 300/130 pointer radii, and masks relative to the title's own box | `phase-04-hero.ts` clause 1 (the three radius tokens + two opaque stops from the spec), clause 2 (the mask writer reads `getBoundingClientRect()`, subtracts `rect.left`/`rect.top`, writes `.style.maskImage`/`.style.webkitMaskImage`), clause 3 (**no tween config anywhere carries a mask key**), clause 12 (the three-layer stack: one node per `data-hero-layer` name, one `<h1>`) | ✅ COVERED (structural); the box-relative mask geometry is rendered (M2) |
| HERO-02 | After 4 s of stillness the light breathes; the pointer tracks via the shared frame source; on touch the torch auto-drifts with no ring | `phase-04-hero.ts` clause 4 (one `gsap.ticker.add(` + one `gsap.ticker.remove(`), clause 5 (zero frame sources under `src/`), clause 6 (`idleStillnessGateMs` and `breathDurationMs` are two distinct tokens each declared once, from two different sources; the `RING_FPS_*` gates read from the spec's `fallbackMatrix`), clause 7 (the `pointermove` add/remove pair, one `matchMedia(`, one `usePrefersReducedMotion(`), clause 8 (the drift's `repeat`/`yoyo` loop, `MotionPathPlugin` nowhere), clause 11 (`breath.revert()`, no bare `kill()`, the gate fires from `idle`) | ✅ COVERED (structural); the stillness gate, the live breath and the touch drift are rendered (M3, M4) |
| HERO-03 | Cursor glow 520 px at 22 %, ring 28 px; under reduced motion a static cream core with no breath and no ring | `phase-04-hero.ts` clause 6 (glow/ring tokens from the spec incl. the offset from the row's `description`), clause 9 (the overlay carries `pointer-events-none`, `aria-hidden`, `POINTER_QUERY`, both `RING_FPS_*` tokens, `usePrefersReducedMotion(`, `HERO_GLOW`, `HERO_RING`, a paired ticker subscription and no frame source), clause 10 (mounted once from the app root, which stays a Server Component) | ✅ COVERED (structural); the reduced-motion core and the live toggle are rendered (M5) |
| HERO-04 | The lead paragraph and the GitHub/LinkedIn socials render from the Phase 2 data layer | `phase-04-data.ts` clauses 1–4: the one pure helper (one type-only import, `export function visibleSocialLinks(`, the `https:`/`mailto:` scheme guards), `hero.tsx` declares no `https://` and calls neither `t('github')` nor `t('linkedin')`, `page.tsx` awaits `getResume()` exactly once and passes both `profile` and `socialLinks`, and neither file carries a client directive | ✅ COVERED (structural); the mock-swap read is rendered (M8). **Recorded deviation D-03:** the *lead* is chrome (`messages.hero.description`) — a locked discuss-time decision |
| ABOUT-01 | Sobre shows eyebrow `01` and a display heading carrying the serif italic accent | `phase-04-about.ts` clause 1: the eyebrow's text starts with the spec's `index` literal + `EYEBROW_SEPARATOR` (declared once, the literal `' — '`), exactly one `<h2 id="sobre-heading">`, the `text-section-display-xl` role, and an accent span carrying `font-serif` + `italic` + `text-tertiary` together | ✅ COVERED (structural); the rendered typography is covered by M7/M9 and the verifier's read K |
| ABOUT-02 | The portrait renders through `next/image` and falls back to the dashed placeholder while empty or loading | `phase-04-about.ts` clause 2: the `next/image` import, the null guard, both `onLoad` and `onError`, the SVG placeholder triple, no `innerHTML`, the label from chrome copy, the `startsWith('/')` same-origin gate (WR-03), the three `@theme inline` tokens with `--dash-photo: 6 6`, and **no** `images.remotePatterns` in `next.config.ts` | ✅ COVERED (structural); the no-asset rendered state was read by 04-04 and by the verifier (read K): placeholder 1, `#sobre img` 0 |
| ABOUT-03 | Sobre's paragraphs and photo reveal on scroll | `phase-04-about.ts` clause 1 (four `Reveal` leaves each at `SOBRE_REVEAL.durationS`) **+ the clause this pass added**: `SOBRE_REVEAL.staggerS` consumed on three of the four leaves, the `delay={SOBRE_REVEAL.staggerS}` / `* 2` / `* 3` progression present, and both offset tokens consumed and inside the spec row's declared `12-24px` range | ✅ COVERED (structural, G-2 closed); the reduced-motion visible state is rendered (M5) |
| ABOUT-04 | The `Ver experiência` CTA jumps to `#experiencia`, and still navigates when the engine is absent | `phase-04-about.ts` clause 3: `href` read from the spec's `content.cta.href`, the `LENIS_ANCHOR_OFFSET`/`LENIS_ANCHOR_DURATION` tokens (never the literals), the guard-before-`preventDefault()` ordering, `EASES.handoff.gsap` (never a raw ease string) | ✅ COVERED (structural); the landing and the reduced-motion fallthrough are rendered (M5 / read N / read L). **Recorded warning G2:** the −56 px token is inert (effective offset 0) — `WINDOWS.md` entry 16, owner Phase 7 / HEADER-04 |

---

## ROADMAP success criteria → assertion map

| # | Criterion | Req | Automated assertion (probe + clause) | Rendered carrier — taken? | Verdict |
|---|-----------|-----|--------------------------------------|---------------------------|---------|
| 1 | Loading runs the full entrance in order and it plays once per session, never replaying on scroll | MOTION-03 | `phase-04-entrance` clauses 1–8 (positions from the spec, one flag write, the gate pair, the nav-stagger completion guarantee, the play/skip decision) | M1 (`play`/`skip`, one `setItem`, curtain `display: none`) + M1-re-take (all 5 leaves at rest, both locales, prod). **The step *order* is NOT carried by M1's first-change metric** — a limit of the metric, carried to Human Verification 1 | **PARTIAL** — structural half green (incl. the G1 nav-stagger closure); the *order* is perceptual |
| 2 | The pointer moves the flashlight across three layers at 180/80 and 300/130, with the 520 px glow and the 28 px ring; after 4 s of stillness it breathes | HERO-01, HERO-02, HERO-03 | `phase-04-hero` clauses 1, 2, 6–9, 12 | M2 (mask strings + box-relative origin at four states) + M4 (no breath 0→3.5 s, breathing 4.0→5.5 s, tracking resumed on a move) — taken | ✅ PASS |
| 3 | On a touch device the torch auto-drifts instead of following a pointer, and no ring is mounted | HERO-02, HERO-03 | `phase-04-hero` clauses 7–9 (drift loop, `POINTER_QUERY`, the ring gates) | M3 (coarse context: `fineMatches false`, drift loops, glow 0, ring 0, overlay 0) — taken | ✅ PASS |
| 4 | Under reduced motion the hero renders a static cream core at centre with no breathing and no ring | HERO-03, MOTION-03 | `phase-04-hero` clauses 6, 9, 11 + `phase-04-entrance` clause 6 | M5 (offsets 0/800/1500/3000/bottom, dev **and** prod: cream `oklch(0.98611 0.03648 102.074)`, mid/core `display: none`, glow 0, ring 0, no title-box mask) — taken, incl. the verifier's re-take (`boundary 0, h1 1, reveals 10`, `errors []`) | ✅ PASS — two UI-SPEC *counting* clauses read 1 not 0 (the curtain node), recorded |
| 5 | The lead and the GitHub/LinkedIn socials render from the Phase 2 hooks; a payload change changes the copy with no component edit | HERO-04 | `phase-04-data` clauses 1–4 | M8 (dev: labels + `href`s follow a swapped mock with `hero.tsx` untouched) — taken | ✅ PASS |
| 6 | Scrolling into Sobre scales, blurs and darkens the hero while Sobre rises; the fade group leaves first, the flashlight collapses; scrolling back reverses cleanly with no snap | MOTION-02 surface (D-13/D-14) | `phase-04-about` clause 4 (one `scrollTrigger:`, `scrub: SEAM.scrubS`, `revertOnUpdate`, one `style.setProperty`, zero `ScrollTrigger.refresh(`, zero `pin:`, zero `overflow-hidden`, no `--`-prefixed tween key, the blur-cap reference, `SEAM.incomingFromVh`) + clause 5 (`blurToPx: BLUR_CAP_PX`, `darkenTo: 0.35`) + the four `data-hero-*` carriers once each | M6 (fade group first; four channels monotonic; byte-identical reversal) + the verifier's read J (scrollY 800: exact endpoints) — taken | ✅ PASS — identity-matrix residue at 0 recorded |
| 7 | Sobre shows eyebrow `01` and the serif italic accent; the portrait uses `next/image` with the dashed fallback | ABOUT-01, ABOUT-02 | `phase-04-about` clauses 1, 2 | read K (both locales: eyebrow `01 — sobre`, one `<h2>`, the accent resolving to `Source Serif 4` italic, placeholder 1 / `#sobre img` 0, `stroke-dasharray: 6px, 6px`) — taken by the verifier | ✅ PASS |
| 8 | Sobre's paragraphs and photo reveal on scroll, and the CTA jumps to `#experiencia` | ABOUT-03, ABOUT-04 | `phase-04-about` clauses 1, 3 + the stagger/offset consumer clause added this pass | M5 (all five `#sobre [data-reveal="true"]` nodes at `opacity: 1 / transform: none` under `reduce`) + the verifier's read N (CTA: `scrollY 0 → 3393`, rect top `0`, `hash ""`) and read L (reduced-motion native fallthrough) — taken | ✅ PASS (WARNING) — the −56 px offset is inert (G2 → `WINDOWS.md` 16) |
| 9 | At 320 px the hero title and the Sobre heading wrap without horizontal overflow | HERO-01, ABOUT-01 (QUALITY-05) | **none — no probe asserts this** | M7 + the verifier's re-read (prod, both locales, 320×800: `innerWidth 320`, `scrollWidth 320`, `overflowX "visible"`, title 256×88 → 2 lines, Sobre row `flex-direction: column`) — taken | **MANUAL-ONLY** — the criterion's only carrier |

**Rendered-covered criteria, and whether the verifier took them:** criteria 1, 2, 3, 4, 5, 6, 7, 8 all
have a rendered carrier that **was taken** (see the carrier column and `04-VERIFICATION.md`'s re-takes:
the entrance nav read in dev and prod, the stillness/breath read, the live reduced-motion toggle at five
offsets in dev and prod, the curtain self-heal, the CTA landing, and the 320 px wrap). Criterion 9 is
carried by the rendered read **alone**.

---

## Wave 0 Requirements

- [x] `scripts/probe/phase-04-entrance.ts` — MOTION-03: the timeline shape, the once-per-session write,
      the six spec-derived positions, the selector read, the `z-85` curtain, the gate's source +
      built-output pair, clause 7 (the nav-stagger completion guarantee) and clause 8 (the play/skip
      decision)
- [x] `scripts/probe/phase-04-hero.ts` — HERO-01/02/03: the spec geometry, the box-relative origin, the
      absent mask keys, the ticker pair, the tree-wide frame-source ban, the stillness/breath tokens,
      the pointer pair, the drift loop, the plugin ban, the overlay, the layout mount, the `breath.revert()`
      teardown, **and clause 12 (the three-layer stack — added this pass)**
- [x] `scripts/probe/phase-04-data.ts` — HERO-04: the pure helper, the absent hardcoded URLs and chrome
      labels, `page.tsx`'s single `getResume()` call
- [x] `scripts/probe/phase-04-about.ts` — ABOUT-01/02/03/04: the eyebrow + heading + accent, the portrait's
      SVG triple and same-origin gate, the four reveals' duration, the CTA's tokens + fallthrough, the
      seam's structural shape, the page-surface amendment, **and the stagger/offset consumer clause
      (added this pass)**
- [x] `scripts/probe/run.cjs` — the four labels **appended** to `PROBES` (17 total); no entry replaced
- [x] The probe-pin reconciliations, each in the same commit as its cause: `phase-03-primitives`'s
      page-surface tuple (`6/5/1/0` → `5/4/1/0`, `a3fc1a5`) and `phase-03-debug`'s CONVENTIONS declared-set
      clause; plus the two constraint rows held (`phase-03-raf.ts` and `phase-03-props.ts` byte-untouched)
- [x] The section-local constants module (`hero-constants.ts`) the amended routing rule requires —
      without it `tokens.ts` would land over the ceiling
- [x] The `04-UI-SPEC.md` corrections (the budget figure labelled as the Phase-3 baseline with a forward
      note; the `noJs` row's pre-paint-attribute mechanism) — reconciled in `e6496ba`
- [x] The `Reveal` primitive's optional `duration` prop (seconds, defaulting to `REVEAL_DEFAULTS.duration`)
      — additive, so no existing call site changed (`c8563bd`)
- [x] **No framework install** — no jest, vitest, jsdom or `@next/bundle-analyzer`; no new dependency entered
- [x] The rendered reads needed no new infrastructure (Playwright + Chromium installed) and were taken as
      one-off scripts with the command recorded verbatim

*No `tests/conftest.py` analogue, no shared fixtures, no framework install: the existing probe harness was
extended, not replaced.*

---

## Manual-Only Verifications

These are the requirement *behaviours* no Node probe can carry — an in-process harness has no browser, so
`gsap.ticker` has no callbacks, `matchMedia` has no media, and there is no viewport. They are recorded as
**command + observed value** in `04-RENDERED-EVIDENCE.md`, **not asserted** — and they were **taken**,
not deferred. The evidence column names the read that took each one and the value it observed.

| # | Behavior | Requirement | Why it is not probeable | Evidence (recorded, read — taken) |
|---|----------|-------------|-------------------------|-----------------------------------|
| M1 | The entrance timeline runs in the fixed order and is flash-free on a repeat visit | MOTION-03 | Frame timing and pre-paint state. | **Read M1** (prod `:3213`): `data-entrance` `play` at commit, `setItemCalls 1`, curtain `display: none` on reload, `setItemCallsOnReload 0`, no un-curtained flash. **PARTIAL** — the step *order* is **not** carried by the first-change metric (it ranks the unmask before the ignite); a limit of the metric, not evidence against the implementation. **Verifier re-took the nav-carrier half** (M1-re-take, prod `:3311`, both locales): all 5 leaves at `opacity: 1 / visibility: visible`, inline `""`, `hiddenAfterEntrance: []` — **G1 closed**. The **order** remains → Human Verification 1 |
| M2 | The flashlight tracks the pointer across three layers with box-relative masks | HERO-01 | Needs a live pointer and a real scroll. | **Read M2** (prod `:3213`): 3 layer nodes; idle `radial-gradient(180px at 576px 43.5234px…)`, pointer `300px at 40px 29.75px`, scrolled-200 `225px at 60px 209.75px` against box rect `x 64, y 19`, 320 px `300px at 8px −64.4375px`; `-webkit-mask-image` byte-identical. **PASS** with the 1500 px `0px` caveat (the seam's collapse, not a coordinate bug) |
| M3 | On a touch device the torch auto-drifts and no ring mounts | HERO-02 | `pointer: coarse` and a live loop are browser facts. | **Read M3** (coarse context, prod `:3213`): `fineMatches false`, `coarseMatches true`, glow **0**, ring **0**, overlay **0**; mid-layer transform drifts `matrix(1,0,0,1,64.88,4.90)` → `…163.05,12.32`; the mask stays at the idle centre. **PASS** |
| M4 | After 4 s of stillness the light breathes; any pointer move kills it | HERO-02 | A timer plus a live ticker. | **Read M4** (prod `:3213`): 0 → 3.5 s opacity `1,1,1,1,1,1,1` (**no breath**); 4.0 → 5.5 s `0.8751, 0.908, 0.9358, 0.9587` with scale `0.9734 → 1.018` (**breathing**); a new move → `300px at 400px 199.75px` (tracking resumed). **PASS** |
| M5 | Under a live reduced-motion toggle every surface is correct, at the top **and** scrolled | MOTION-03 / HERO-03 / ABOUT-03 / ABOUT-04 | `matchMedia` and computed visibility are browser facts; the CR-01 crash only reproduced at a scrolled position. | **Read M5** (prod `:3213`) at offsets 0 / 800 / 1500 / 3000 / bottom, plus `gsd-cr01-repro.cjs` on `next dev` (`:3214`, StrictMode): 1 element with inline `opacity: 0` (the curtain root), hero base `oklch(0.98611 0.03648 102.074)`, mid/core `display: none`, title-box mask `null`, glow 0, ring 0, five Sobre reveals `1/none`, shell `transform`/`filter` `null`; after the reverse toggle `errorBoundary 0, h2 5, revealWrappers 10, scrollY preserved, errors []`. **Verifier re-took it** in prod **and** dev at all five offsets — `boundary 0, h1 1, reveals 10`, `errors []` at all ten. **PASS / PARTIAL** — two counting clauses read **1** not 0 (the curtain is un-painted, not removed). **Also carries the CTA landing** (read N: `scrollY 0 → 3393`, rect top `0`, `hash ""`) and the reduced-motion fallthrough (read L) |
| M6 | Scrolling into Sobre and back reverses cleanly with no snap | ROADMAP c6 (MOTION-02 surface) | A real scroll and the seam's scrub. | **Read M6** (prod `:3213`): cue `1 → 0` and lead `1 → 0.283 → 0.0041 → 0` before any shell transform; then `scale(0.9877)/blur(1.8467px)/darken 0.1077` at 480 px; reversal **byte-identical** at 540 and 480; 0 restores every channel. **Verifier's read J** (scrollY 800): exact endpoints `translate(0px,−40px) scale(0.96)`, `blur(6px)`, darken `0.35`, Sobre `translate(0px,0px)`, collapse `0`. **PASS** — identity-matrix residue at 0 recorded |
| M7 | At 320 px the hero title and the Sobre heading wrap with no horizontal overflow | HERO-01 / ABOUT-01 (QUALITY-05) | A viewport fact. | **Read M7** (prod `:3213`, top and bottom) + **the verifier's re-read** (prod, both locales, 320×800): `innerWidth 320`, `documentElement.scrollWidth 320`, `body.scrollWidth 320`, `overflowX "visible"`, title `256×88` at 44 px line-height → **2 lines**, Sobre row `flex-direction: column`, `#sobre` width 320. The one "offender" is the `overflow-hidden` decorative glow node, which does not widen the document. **PASS** — and this is **criterion 9's only carrier** |
| M8 | Changing the mock payload changes the hero copy with no component edit | HERO-04 (ROADMAP c5) | Requires a running server and a payload swap. | **Read M8** (`next dev` `:3217`): shipped mock → `Github → https://github.com/mathensousaa`, `Linkedin → https://www.linkedin.com/in/matheus-de-sousa`; after editing `src/lib/mock/social-links.ts` (restored with `git checkout --`) → `Github Swapped → https://github.com/swapped-handle`, `Linkedin Swapped → …/swapped-handle`; `hero.tsx` untouched. **PASS** |
| M9 | The entrance counter's computed letter-spacing is measured, not assumed | MOTION-03 (declared deviation, P8) | `tracking-wider` in `NumberTicker` outranks the role class. | **Read M9** (prod `:3213`): counter `letter-spacing` **`1.92px`** (`0.05em` at 38.4 px) vs the sibling role node's `−1.536px`; `extendTailwindMerge` extends only the font-size group, so the primitive's class wins. Recorded as **`WINDOWS.md` entry 15** (deviation). **PASS (deviation)** |

*Every automated criterion above is carried by the probe rows. M1–M9 are the residue only a browser can
settle; each was closed by a recorded read, and they are the reason this file is PARTIAL rather than
compliant. Criterion 9 is carried by M7 alone.*

### Falsified or superseded seeded claims (recorded so a reader is not misled)

- **"Zero inline zero-opacity elements under `reduce`"** (the UI-SPEC's verification shape) reads **1**,
  not 0 — the node is the curtain root, which the 200 ms fade leaves at `opacity: 0; visibility: hidden`.
  It *must* be invisible, so this is the intended end state; the clause was written for the *reveal*
  population, and the curtain is a new member of it. Recorded in M5, not smoothed.
- **"The curtain element count is 0 after the fade"** reads **1**, not 0 — the node is un-painted
  (`display: block`, `visibility: hidden`, inline `opacity: 0`), never removed. The honest statement is
  "1 node, 0 painted".
- **"No mask applied to any hero node"** holds for the title box but not for the layers: the mid/core
  layers retain the last raw `maskImage` write, because a raw `style` write is not something a GSAP
  context revert can undo. Both layers are `display: none` under `reduce`, so there is no rendered effect.
- **"The click lands the `#experiencia` heading at the −56 px offset"** is falsified: the effective offset
  is **0** (`LENIS_CONFIG.anchors: true` installs Lenis's own document-level interception at offset 0).
  Criterion 8 still holds (the CTA *jumps*); the offset is `WINDOWS.md` entry 16, owner Phase 7 / HEADER-04.
- **"No orphaned transform after the seam round trip"** is falsified: the shell ends at
  `matrix(1, 0, 0, 1, 0, 0)` (the identity matrix), not `none`. Visually inert; recorded in M6.
- **The seeded budget line `60953 / 487` is the Phase-3 baseline.** The live line is `61358 / 82`
  (04-04's `Reveal` prop + 04-05's CR-01 fix are the charged changes).
- **The seeded "13 green probes" is now 17.** Phase 4 appended `data`, `hero`, `entrance`, `about`.
- **The seeded per-requirement map claimed the Sobre per-element delays were asserted.** They were not —
  that was gap G-2, filled by this pass.
- **One production read was discarded, not reported clean** (M5): a post-fix production pass ran while a
  Turbopack dev server was rewriting `.next/`; the served chunks returned 400, the page never hydrated,
  and the entrance never ran. It was re-taken on a clean build with the chunks verified at 200. Recorded
  because a silent clean result from a broken server is exactly the failure the evidence file exists to
  prevent.

---

## Validation Sign-Off

- [x] All plans have an automated verify or Wave 0 dependency (the 04-07 docs-only plan's obligation is a
      recorded deferral, not a behaviour to assert)
- [x] Sampling continuity: no 3 consecutive plans without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180 s (build-dominated — the template default of 3 s does not apply)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set: PARTIAL.** All 9 requirement IDs and 8 of
      the 9 ROADMAP criteria have a green automated assertion on the shipped tree, and the two gaps this
      pass found (G-1, G-2) are filled and RED-demonstrated — but **criterion 9 (the 320 px wrap) has no
      probe assertion**, and the phase's real verification surface (the entrance order, the mask geometry,
      the live breath, the touch drift, the live reduced-motion toggle, the seam reversal, the mock swap,
      the CTA landing) is rendered. They are listed under Manual-Only Verifications with the evidence that
      each was actually taken.

**Approval:** validated 2026-10-17 (PARTIAL — automated coverage complete for MOTION-03, HERO-01…HERO-04
and ABOUT-01…ABOUT-04's structural behaviours; 9 rendered behaviours manual-only with recorded evidence;
criterion 9's 320 px wrap manual-only; 2 coverage gaps found and filled with RED-demonstrated assertions).

---

## Validation Audit

<!-- Metrics are appended by /gsd-validate-phase (verify:post step hook, cap: nyquist) through
     `gsd-tools verification append-audit`, which writes the dated block below. The prose trail
     here is the reasoning that block summarises. -->

**Audit trail:**

- 2026-10-17 — **State D** (this file existed as a `plan-phase` seed keyed by research rows; all seven
  PLAN + seven SUMMARY artifacts, `04-VERIFICATION.md`, `04-RENDERED-EVIDENCE.md` and the four probes are
  present). Re-keyed the map to the seven shipped plans, re-read all four `scripts/probe/phase-04-*.ts`
  probes, `run.cjs`, the two amended Phase-3 probes (`phase-03-primitives.ts`, `phase-03-debug.ts`) and
  `REQUIREMENTS.md`, and re-executed the canonical chain on the shipped tree.
- **Executed this pass (all green):** `rm -rf .next` · `npx tsc --noEmit` exit 0 · `npm run lint`
  `✔ No ESLint warnings or errors` · `npm run build` exit 0 (`✓ Compiled successfully`,
  `✓ Generating static pages (8/8)`, `/[locale]` 20.1 kB / 195 kB First Load JS) ·
  `npx tsc -p tsconfig.probe.json` exit 0 · `npm run probe` → `tracer-ok, career-ok, presentation-ok,
  content-ok, criteria-ok, failure-ok, boundary-ok, raf-ok, budget-ok, props-ok, primitives-ok,
  fallback-ok, debug-ok, data-ok, hero-ok, entrance-ok, about-ok` then **`✓ all 17 probes passed`**.
  Budget re-measured: `total 61358 ceiling 61440 headroom 82 (own files 8)` — **byte-identical before and
  after this pass**, because the two added clauses live in `scripts/probe/` (outside the measured paths).
- **Coverage verdicts (per requirement):** MOTION-03 — **COVERED** for its structural behaviours (the
  timeline shape, the flag write, the spec positions, the selector read, the gate pair, the nav-stagger
  completion guarantee, the play/skip decision); the *order* + the flash-free repeat visit are
  manual-only (M1). HERO-01 — **COVERED** (radii, the box-relative origin, the absent mask keys, and now
  the three-layer stack). HERO-02 — **COVERED** (the ticker pair, the two 4 s tokens, the pointer pair,
  the drift loop, the `breath.revert()` teardown); the live breath and drift are manual-only (M3, M4).
  HERO-03 — **COVERED** (the glow/ring tokens, the gates, the overlay mount); the reduced-motion core is
  manual-only (M5). HERO-04 — **COVERED** (the pure helper, zero hero literals, one `getResume()` call);
  the mock swap is manual-only (M8). ABOUT-01 — **COVERED**. ABOUT-02 — **COVERED** (incl. the WR-03
  same-origin gate). ABOUT-03 — **COVERED** (duration + the stagger/offset consumers, G-2 closed).
  ABOUT-04 — **COVERED** (the href, the tokens, the guard ordering); the landing is manual-only
  (M5 / read N / read L) and the inert −56 px offset is a recorded warning.
- **Coverage verdicts (per ROADMAP criterion):** 1 PARTIAL (order perceptual) · 2 PASS · 3 PASS · 4 PASS ·
  5 PASS · 6 PASS · 7 PASS · 8 PASS (WARNING) · **9 MANUAL-ONLY (no probe asserts the 320 px wrap)**.
  **8 of 9 criteria have a green automated assertion**; all nine have a rendered carrier that was taken.
- **Gap G-1 (HERO-01, the three-layer stack) — FILLED.** Nothing asserted that `hero.tsx` renders the
  three layers every other clause reads values from. New clause 12 in `scripts/probe/phase-04-hero.ts`:
  exactly one node per `data-hero-layer` name (`base` / `mid` / `core`) and exactly one `<h1>`.
  **GREEN** (`hero-ok`, `heroLayers 3`). **RED demonstrated:** `data-hero-layer="mid"` → `"middle"` in an
  in-memory copy → clause 12 RED. No `src/` file written.
- **Gap G-2 (ABOUT-03, the spec row's stagger + offsets) — FILLED.** The seeded map claimed the Sobre
  per-element delays were pinned; only the duration and the `staggerS` *declaration* were. New clause in
  `scripts/probe/phase-04-about.ts`: `SOBRE_REVEAL.staggerS` consumed on three of the four `Reveal`
  leaves, the `delay={SOBRE_REVEAL.staggerS}` / `* 2` / `* 3` progression present (the spec's
  0 / 80 / 160 / 240 ms), and `paragraphOffsetPx` / `photoOffsetPx` consumed and inside the row's own
  declared `"12-24px"` range (parsed from the spec at run time). **GREEN** (`about-ok`,
  `stagger 3/3 offsets 12-24`). **RED demonstrated:** `delay={SOBRE_REVEAL.staggerS * 3}` → `delay={0.24}`
  in an in-memory copy → RED. No `src/` file written.
- **Debug iterations:** 0 assertion failures. Both added clauses passed on the correct tree at their first
  run; the two RED captures were in-memory mutations of the file text, so **no `src/` file was modified**
  by this pass. No implementation defect was found, so nothing was escalated.
- **Not a gap, recorded as a limit:** the provider's `useLenis()` export and `about-cta.tsx`'s import of it
  are asserted by `npx tsc --noEmit` in the canonical chain, not by a probe clause. Adding a probe clause
  would duplicate the compiler.
- **Residue.** The 9 Manual-Only behaviours above have no automated verdict by construction (the entrance
  order, the mask geometry, the live breath, the touch drift, the live reduced-motion toggle, the seam
  reversal, the 320 px wrap, the mock swap, the CTA landing). Each was taken and recorded; the order
  judgement remains for the owner (Human Verification 1).
- **Additivity.** This pass created/modified only `.planning/phases/04-hero-v2-sobre/04-VALIDATION.md`,
  `scripts/probe/phase-04-hero.ts` and `scripts/probe/phase-04-about.ts`. `src/`, `04-VERIFICATION.md`,
  `04-RENDERED-EVIDENCE.md`, `04-SECURITY.md`, `phase-03-raf.ts` and `phase-03-props.ts` were not modified.

## Validation Audit 2026-10-17

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |
| Manual-only | 9 |
| Plans audited | 7 (19 task commits) |
| Requirements with an automated assertion | 9 |
| ROADMAP criteria with a green automated assertion | 8 (criterion 9 — the 320 px wrap — is manual-only) |
