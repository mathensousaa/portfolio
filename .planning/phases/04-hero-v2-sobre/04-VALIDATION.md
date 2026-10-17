---
phase: "4"
slug: "hero-v2-sobre"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
# PARTIAL by construction. Every one of the phase's 9 ROADMAP criteria has a named automated assertion
# for its *structural* half, but this phase's real verification surface is rendered: the entrance
# timeline order, the flashlight pointer tracking, the touch drift, the 4s stillness breath, the live
# reduced-motion toggle, the hero→Sobre seam reversal and the 320px wrap. Those are the residue no
# in-process Node harness can reach and they are listed under Manual-Only Verifications with the exact
# browser read that will confirm each. Per the template's lifecycle comment, validated + false == PARTIAL (#2117).
# Seeded by plan-phase before the plans exist (`.planning/ROADMAP.md` Phase 4 reads `Plans: TBD`), so the
# per-task map below is keyed by the research's own requirement/behaviour rows rather than invented
# `4-PP-TT` task IDs; a later validate-phase pass re-keys it to the shipped IDs.
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-17"
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State A (seeded):** this file was seeded by `plan-phase` before the plans existed and is keyed by
> the research's requirement/behaviour rows (`MOTION-03`, `HERO-01`…`ABOUT-04`, plus the three
> cross-cutting rows). Nothing below is asserted as *run* — every `Status` is `⬜ pending`, and the
> `Wave 0` boxes are unchecked because none of the four new probes exists yet. The shape, the commands
> and the assertions are read from `04-RESEARCH.md` §Validation Architecture and the phase's committed
> precedent, `03-VALIDATION.md`.

**Phase goal** (`.planning/ROADMAP.md`): *The first scroll reads as one continuous scene — an entrance
that ignites the hero, then Sobre rising over it as the hero yields.*

**Requirements:** MOTION-03, HERO-01, HERO-02, HERO-03, HERO-04, ABOUT-01, ABOUT-02, ABOUT-03, ABOUT-04.

**Plans:** not yet authored (`ROADMAP.md` reads `Plans: TBD`). RESEARCH's primary recommendation is
five tasks in three waves — (0) the contract-and-probe reconciliation commit, (1) the hero data path +
the three-layer flashlight client leaf + the entrance timeline on the pre-paint gate, (2) `about.tsx`
+ the portrait slot + the hero-local seam, then the phase gate. Expect 5–6 plans with 2–3 tasks each;
the map below is keyed by requirement/behaviour rows until those IDs exist.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **The project's probe harness — nothing else.** There is no jest/vitest/playwright config in this repo (verified: no `vitest.config.*`, `jest.config.*`, `playwright.config.*`, and no `tests/`/`test/`/`__tests__/` directory). Probes are authored as `scripts/probe/phase-04-*.ts`, compiled by `tsc -p tsconfig.probe.json` to CommonJS under `.next/gsd-probe`, and executed by `scripts/probe/run.cjs` via `npm run probe`. |
| **Config file** | `tsconfig.probe.json` (compile — `include: ["scripts/probe/**/*.ts", "src/lib/motion/physics-registry.ts"]`, `module: "commonjs"`, `outDir: ".next/gsd-probe"`, `paths: "@/*" → "./src/*"`) + the `PROBES` array in `scripts/probe/run.cjs` (the declared list, 13 entries today) |
| **Quick run command** | `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe .next/gsd-probe/scripts/probe/phase-04-hero.js hero` — one probe, no build |
| **Full suite command** | `npm run probe` — all probes; **recompiles first**, because the probe compile is inside `run.cjs` |
| **Phase gate command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — **the canonical clean-build ordering, verbatim and binding.** Clear `.next` first, then `tsc` → `lint` → `build` → probe compile → probe run. The probe compile must come **after** `next build`, because `next build` wipes `.next/` (which holds the probe output), and both `next build` and `npx tsc --noEmit` are non-deterministic against a stale `.next` in this environment (`.planning/WINDOWS.md` entry 5, waived). This ordering is not cosmetic. |
| **Estimated runtime** | ~90–180 s for the full suite (build-dominated). ~20–40 s for the quick command once `.next` is warm. |
| **Rendered-read harness** | Ad-hoc Playwright scripts, no config file. Reads `page.emulateMedia` with a reduced-motion value, `page.setViewportSize` at width 320, `document.documentElement.scrollWidth`, computed styles and element counts. Phase 3's `03-RENDERED-EVIDENCE.md` is the template: **one command plus one observed value per read**, with the read's own limits stated. Playwright 1.64.1 and the Chromium builds are installed; a missing browser is fixed with `npx playwright install chromium`. |
| **Probe inventory (13 green, none may regress)** | The seven Phase 2 probes (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`) plus the six Phase 3 probes (`raf`, `budget`, `props`, `primitives`, `fallback`, `debug`). Phase 4 **appends** its four labels to `PROBES`; it never replaces an entry (03-05 recorded this as a standing rule). |

### Budget — the phase's hard constraint, and a first-class verification concern

The motion-layer budget probe (`scripts/probe/phase-03-budget.ts`) sums exactly three paths —
`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx` — plus five pinned
third-party artifacts, and asserts the gzip-9 sum is **≤ the ceiling parsed from the spec's own
sentence**. The authoritative line today is:

```text
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 4955 (raw 13699)
phase-03-budget total 60953 ceiling 61440 headroom 487 (own files 8)
```

*(This is the **Phase-3 baseline** — the line as measured **before** 04-01's `tokens.ts` edit. Once `SEAM`
and `NAV_STAGGER_SELECTOR` land, the live total moves to a value in the low 61100s — RESEARCH measured
`61109`, the checker's independent simulation measured `≈61135` — and the **recorded live line is the
authority**. `04-UI-SPEC.md` keeps `60953 / 487` explicitly labelled as the Phase-3 baseline with a
forward note rather than overwriting it, because 04-02 runs after 04-01 and the figure has legitimately
drifted.)*

**487 bytes of headroom — 0.79 % of the ceiling.** RESEARCH measured three variants against the same
comment-stripping rules, and all three bind this phase:

| Variant | total | headroom | Verdict |
|---|---|---|---|
| Current tree (live probe) | 60953 | **+487** | the baseline |
| The UI-SPEC's `tokens.ts` block as written | 61542 | **−102** | ✗ **over the ceiling before any phase logic exists** |
| Recommended split — only `SEAM.*` and `NAV_STAGGER_SELECTOR` stay charged | 61109 | **+331** | ✓ the required routing |
| Any variant plus the `MotionPathPlugin` artifact | 71232 | **−9792** | ✗✗ infeasible |

Two consequences the verification strategy enforces:

1. **`MotionPathPlugin` is infeasible and D-08 is superseded.** The plugin artifact is **9690 bytes
   gzipped** against 487 bytes of headroom, `phase-03-raf` separately asserts the provider's registered
   plugin set is *exactly* the pair `ScrollTrigger` and `SplitText` by set equality, and the plugin is
   outside the closed 7-entry import allowlist. The touch auto-drift must be a looping two-axis tween
   (`x` + `y` with `repeat`/`yoyo`, or `keyframes`) using the plugins the phase already registers.
2. **The UI-SPEC's routing rule 1 must be amended** with the principled discriminator: *a value that
   exactly one section's client leaf reads is a section-local named constant even when a tween config
   reads it; `tokens.ts` holds only values shared across sections or phases.* Under that rule the
   `HERO_FLASHLIGHT` / `HERO_GLOW` / `HERO_RING` / `POINTER_QUERY` / `RING_FPS_*` / `ENTRANCE` /
   `SOBRE_REVEAL` blocks move to a section-local constants module, and only `SEAM.*` and
   `NAV_STAGGER_SELECTOR` remain charged — landing at 61109 / 61440.

**Per-task gate (binding).** Any task that touches `src/lib/motion` or `src/providers` **must** run
`npm run probe` and record the `phase-03-budget` line (total, ceiling, headroom) in the task's
evidence. The ceiling is **never** widened to accommodate code; the resolution is always to shrink the
phase's own modules or to move a value out of the charged set. The probe's own header is explicit that
it is "a bounded measurement of the motion layer's declared inputs, never the shipped bundle size" —
so the number is reported as that, never as the shipped bundle size.

### The four Phase 3 probe pins this phase's changes move

Thirteen probes pass today, and Phase 4 touches four surfaces each pinned by a *different* probe, with
hard-coded expected values this phase legitimately changes. **Four pins go RED on the correct
implementation.** Each must be reconciled **in the same commit as the change it reflects**, and the
reconciliation recorded:

| Probe | Pin today | What Phase 4 does | Reconciliation |
|---|---|---|---|
| `phase-03-primitives` | `page.tsx` carries exactly 6 split wraps / 5 `heading` / 1 `eyebrow` / 0 generic | Sobre's placeholder heading is replaced by real content and the Sobre content moves into `about.tsx`, so the page surface becomes 5 / 4 / 1 / 0 | **Amend the expected tuple in place**, in the same commit, and keep the assertion (it still pins "one ScrollTrigger per section"). Sobre's reveals live in `about.tsx`, so the generic-wrap clause stays 0 |
| `phase-03-debug` | `docs/CONVENTIONS.md` contains **exactly one** distinct `z-<digits>` token | D-12 adds the `z-85` curtain layer to CONVENTIONS (e), so there are two | **Amend to a declared-set comparison** (the declared set of `z-85` and `z-90`), which preserves the assertion's value: a third, undocumented layer still fails |
| `phase-03-raf` | the provider's registered plugin set is exactly the pair `ScrollTrigger` and `SplitText`, by set equality | only if D-08 were kept | **No amendment** — D-08 is superseded. This is an *implementation constraint*, not a pin to edit |
| `phase-03-props` | the tree-wide set of files carrying a non-allowlisted tween-config key equals the closed 2-entry exception list | new tween configs land in `sections/` | **No amendment** — constraint: `maskImage`, `backgroundImage`, `webkitMaskImage` and proxy-object keys are **not** allowlisted, so masks are raw `style` writes from a ticker callback |

**The rule that governs all four: a probe is never loosened to accommodate a change.** A pin is
corrected **only** when the change is the intended, spec-correct one — and then the correction is the
minimum edit that keeps the assertion's *value* (the tuple, the declared set, the exception list), not
a weakening that would let a third undocumented layer or a fifth wrap through. Any probe that goes RED
because the implementation drifted is fixed in `src/`, not in the probe.

### Three binding constraints the new probes must encode (not discover)

- **`requestAnimationFrame(` is asserted absent across all of `src/`.** `phase-03-raf` counts it on
  comment-stripped text and must measure **0** (`"a hand-rolled frame source"`). The spec's word "rAF"
  describes a *technique* whose one home is the phase's single `gsap.ticker`; the hero leaf subscribes
  to the ticker and tears the subscription down in its `useGSAP` cleanup (one `gsap.ticker.add(` paired
  with one `gsap.ticker.remove(`). This is Pitfall P1.
- **The props probe's set-equality forbids a mask key in a tween config.** Masks and any SVG geometry
  are written as raw `style` writes from a ticker/tween callback, never as a `gsap.to`/`set` config key.
  This is Pitfall P2.
- **Every occurrence count is taken on comment-stripped text**, and negative checks are phrased on the
  **invocation form** (`requestAnimationFrame(`, `autoRaf: true`) rather than the bare name, because the
  phase mandates comments that name the call sites and techniques it avoids. Expectations are **read**
  from `docs/mockup-spec.json` and `src/lib/motion/tokens.ts` at run time, never transcribed.
- **Positive counts use the invocation form too, wherever the same task mandates both a reference and a
  call.** `useGSAP(`, `usePrefersReducedMotion(`, `gsap.ticker.add(`, `lenis.destroy()` — never the bare
  identifier, which measures 2 for import + call (`reveal.tsx` and `split-reveal.tsx` both measure
  `useGSAP = 2` / `useGSAP( = 1` and `usePrefersReducedMotion = 2` / `usePrefersReducedMotion( = 1`;
  `debug-overlay.tsx` measures `gsap.ticker.add( = 1`). A bare-name equality is RED on the correct
  implementation and is a defect class this phase has hit twice.
- **A pair of mandated literals is asserted as two separate counts**, never collapsed into one. The
  pointer listener is `addEventListener('pointermove'` **and** `removeEventListener('pointermove'` — one
  each — because T-4-09 mandates symmetric teardown; a single bare `pointermove` count of 1 is
  unsatisfiable on the correct code.
- **A count a legitimate implementation may exceed is asserted as a minimum, never an equality.**
  `getBoundingClientRect(` is `>= 1` (the ticker callback and a `resize`/refresh handler both read the
  box rect), and `data-curtain` is `>= 1` (the root's JSX attribute and, optionally, a selector). An
  equality on either is RED on correct code.
- **A numeric threshold is never carried by a bare `grep -c`.** `grep -c` exits 0 for any count ≥ 1, so
  a "below N" threshold written that way can never fail for the reason stated; the count is folded into
  a `node -e` clause (`04-05` Task 2's nine-named-commands check).
- **Animation and section expectations are resolved from the spec's arrays by `id`.**
  `docs/mockup-spec.json`'s `animations` and `sections` collections are **arrays of rows keyed by `id`**,
  so a probe resolves them with `spec.animations.find(a => a.id === 'hero.flashlight.idle')` /
  `spec.sections.find(s => s.id === 'sobre')` — never a dotted lookup (`animations['hero.flashlight.idle']`
  and `sections[sobre]` both return `undefined`, which makes a probe RED on correct code).

---

## Sampling Rate

- **After every task commit:** the one probe that task owns —
  `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe .next/gsd-probe/scripts/probe/<file>.js <label>`
  — plus `npx tsc --noEmit && npm run lint` (the husky pre-commit hook runs both).
- **After every plan wave:** `npm run probe` (full suite, all probes). The amendments to
  `phase-03-primitives` and `phase-03-debug` must be green **from the same commit** as the change they
  reflect.
- **Before `/gsd-verify-work`:** the full clean-build chain must be green, with the rendered criteria
  recorded as evidence (command + observed value in a `04-RENDERED-EVIDENCE.md`) rather than asserted
  from a SUMMARY.
- **Max feedback latency:** ~180 s (build-dominated — the template default of 3 s does not apply).
- **Ordering rule (binding, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` → probe
  compile → `npm run probe`.

---

## Per-Task Verification Map

*Keyed by the research's own requirement/behaviour rows, because the plans do not exist yet
(`ROADMAP.md` Phase 4 reads `Plans: TBD`) — a stable `4-PP-TT` split is not yet knowable. A later
validate-phase pass re-keys this table to the shipped task IDs, exactly as `03-VALIDATION.md` was
re-keyed from its seeded `R-NN` rows. Status is `⬜ pending` throughout: none of the four probes exists
yet and none of the rendered reads has been taken.*

| Row (research key) | Requirement | Wave | Test Type | Automated Command | File Exists | Status |
|---|---|---|---|---|---|---|
| entrance sequence + once-per-session | MOTION-03 | 1 | probe (structural) + rendered | `phase-04-entrance.ts` — one timeline construction, one session-flag write, the six `ENTRANCE.*AtS` positions, the `NAV_STAGGER_SELECTOR` read, and the `data-entrance` gate's presence in `globals.css` **and** the inline script in `layout.tsx` (source + built-output pair, CONVENTIONS (f)) | ❌ W0 | ⬜ pending |
| three masked layers + box-relative masks | HERO-01 | 1 | probe (structural) + rendered | `phase-04-hero.ts` — the three radius tokens, that the mask writer reads `getBoundingClientRect()`, and that **no tween config carries a mask key** | ❌ W0 | ⬜ pending |
| stillness gate + rAF tracking + touch drift | HERO-02 | 1 | probe (structural) + rendered | `phase-04-hero.ts` — the stillness-gate token, one `gsap.ticker` subscription with a paired removal, the drift's `repeat`/`yoyo` config, and **zero** `requestAnimationFrame(` in the new files | ❌ W0 | ⬜ pending |
| glow + ring + reduced-motion core | HERO-03 | 1 | probe (structural) + rendered | `phase-04-hero.ts` — the glow/ring tokens and the `POINTER_QUERY` gate | ❌ W0 | ⬜ pending |
| data-driven lead + socials | HERO-04 | 1 | probe (structural) + rendered | `phase-04-data.ts` — the `socialLinks` helper is pure (no imports beyond the type), `hero.tsx` declares no hardcoded `https://` URL and no `t('github')`/`t('linkedin')`, and `page.tsx` awaits `getResume()` | ❌ W0 | ⬜ pending |
| eyebrow + display heading with serif italic accent | ABOUT-01 | 2 | probe (structural) | `phase-04-about.ts` — the eyebrow element's text **contains `01`**, the `' — '` separator constant, one `<h2 id="sobre-heading">`, the `text-section-display-xl` role and the accent span's `font-serif italic text-tertiary` | ❌ W0 | ⬜ pending |
| `next/image` + dashed placeholder | ABOUT-02 | 2 | probe (structural) + rendered | `phase-04-about.ts` — the `next/image` import, the null check, the `onError` → placeholder path, and the SVG `stroke-dasharray`/`stroke-width`/`stroke` triple | ❌ W0 | ⬜ pending |
| paragraphs + photo reveal on scroll | ABOUT-03 | 2 | probe (structural) + rendered | `phase-04-about.ts` — four `Reveal` wraps inside `about.tsx` with `duration = SOBRE_REVEAL.durationS` and per-element delays 0 / 0.08 / 0.16 / 0.24 | ❌ W0 | ⬜ pending |
| `Ver experiência` → `#experiencia` | ABOUT-04 | 2 | probe (structural) + rendered | `phase-04-about.ts` — the `href="#experiencia"`, the `LENIS_ANCHOR_OFFSET` / `LENIS_ANCHOR_DURATION` tokens (never the literals), and `preventDefault()` inside the engine-present branch only | ❌ W0 | ⬜ pending |
| reduced motion across all five surfaces | MOTION-03 / HERO-03 / ABOUT-03 / ABOUT-04 | 3 | rendered | one read under `page.emulateMedia` with reduced motion set to reduce: zero inline zero-opacity elements; hero title cream with no mask element; glow 0, ring 0, curtain 0 after 200 ms; four Sobre reveals at `opacity: 1 / transform: none`; hero shell with no inline `transform` or `filter` — **taken at a scrolled position as well as at the top** (Pitfall P5) | ❌ W0 | ⬜ pending |
| no horizontal overflow at 320 px | HERO-01 / ABOUT-01 | 3 | rendered | `page.setViewportSize` at width 320 → `document.documentElement.scrollWidth <= 320` and `getComputedStyle(document.documentElement).overflowX !== 'hidden'` | ❌ W0 | ⬜ pending |
| **budget gate** (phase constraint, not a requirement ID) | — | any task touching `src/lib/motion` or `src/providers` | probe (artifact + source) | `npm run probe` → `phase-03-budget` line recorded: `total … ceiling 61440 headroom …`; the import allowlist stays the closed 7; no ceiling widening | ✅ exists | ⬜ pending |
| all — the four amended pins stay green | All | 3 | probe | `npm run probe` → `✓ all NN probes passed` with the new count and no `-FAIL` line | ✅ (amendments) | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Sampling continuity:** no three consecutive rows lack an automated verify — the four new probes cover
MOTION-03 and HERO-01…ABOUT-04 structurally, and the three rendered rows are the held-out visual reads
that close the criteria's behaviour halves.

---

## Requirement → assertion map

| Req ID | Behaviour the requirement demands | Test Type | Automated assertion, or the rendered read that confirms it | Verdict |
|--------|----------------------------------|-----------|-----------------------------------------------------------|---------|
| MOTION-03 | The entrance plays once per session, in the fixed order (curtain → ignite → unmask → nav stagger → lead/socials → cue), with no repeat-visit flash | probe (structural) + rendered | `phase-04-entrance.ts`: one timeline construction, one session-flag write, the six `ENTRANCE.*AtS` positions, the `NAV_STAGGER_SELECTOR` read, and the `data-entrance` gate present in **both** `globals.css` and the inline `layout.tsx` script (source + built-output pair). Rendered (M1): `data-entrance` is `play` on a fresh context and `skip` after a reload, curtain count 1 → 0 | ⬜ structural half automated; order + flash-free repeat visit are rendered (M1) |
| HERO-01 | Three masked flashlight layers (green base/mid, cream core) with 180/80 idle and 300/130 pointer radii, and masks relative to the title's own box | probe (structural) + rendered | `phase-04-hero.ts`: the three radius tokens, that the mask writer reads `getBoundingClientRect()` and subtracts its origin, and that **no tween config carries a mask key** (raw `style` writes only). Rendered (M2): 3 layer nodes, mask strings correct at a non-zero scroll offset and at 320 px | ⬜ structural half automated; the box-relative mask geometry is rendered (M2) |
| HERO-02 | After 4 s of stillness the light breathes; the pointer tracks via the shared frame source; on touch the torch auto-drifts with no ring | probe (structural) + rendered | `phase-04-hero.ts`: the stillness-gate token (a *second* 4 s fact, distinct from `breathDurationMs`), one `gsap.ticker` subscription with a paired removal, the drift's `repeat`/`yoyo` config, and **zero** `requestAnimationFrame(` in the new files. Rendered (M3, M4): the breath starts only after the gate; `pointer: coarse` → drift present and ring count 0 | ⬜ structural half automated; the stillness gate, the live breath and the touch drift are rendered (M3, M4) |
| HERO-03 | Cursor glow 520 px at 22 %, ring 28 px; under reduced motion a static cream core with no breath and no ring | probe (structural) + rendered | `phase-04-hero.ts`: the glow/ring tokens and the `POINTER_QUERY` gate. Rendered (M5): under `emulateMedia` with reduced motion set to reduce glow count 0, ring count 0, title resolves to the cream token, no mask element | ⬜ structural half automated; the reduced-motion core and the live toggle are rendered (M5) |
| HERO-04 | The lead paragraph and the GitHub/LinkedIn socials render from the Phase 2 data layer | probe (structural) + rendered | `phase-04-data.ts`: the `socialLinks` helper is pure (no imports beyond the type), `hero.tsx` declares no hardcoded `https://` URL and no `t('github')`/`t('linkedin')`, and `page.tsx` awaits `getResume()`. Rendered (M8): both labels and `href`s present, matching the mock payload | ⬜ structural half automated; the mock-swap read is rendered (M8) |
| ABOUT-01 | Sobre shows eyebrow `01` and a display heading carrying the serif italic accent | probe (structural) | `phase-04-about.ts`: the eyebrow element's text **contains `01`**, the `' — '` separator declared once as a section-local constant, one `<h2 id="sobre-heading">`, the `text-section-display-xl` role, and the accent span's `font-serif italic text-tertiary` | ⬜ automated (structural); the rendered typography is covered by M7/M9 |
| ABOUT-02 | The portrait renders through `next/image` and falls back to the dashed placeholder while empty or loading | probe (structural) + rendered | `phase-04-about.ts`: the `next/image` import, the null check, the `onError` → placeholder path, and the SVG `stroke-dasharray`/`stroke-width`/`stroke` triple. Rendered: placeholder count 1 and image count 0 with no asset in `public/` | ⬜ structural half automated; the no-asset rendered state is a held-out read |
| ABOUT-03 | Sobre's paragraphs and photo reveal on scroll | probe (structural) + rendered | `phase-04-about.ts`: four `Reveal` wraps inside `about.tsx` with `duration = SOBRE_REVEAL.durationS` and per-element delays 0 / 0.08 / 0.16 / 0.24. Rendered (M5): under reduced motion all four measure `opacity: 1 / transform: none` | ⬜ structural half automated; the reduced-motion visible state is rendered (M5) |
| ABOUT-04 | The `Ver experiência` CTA jumps to `#experiencia`, and still navigates when the engine is absent | probe (structural) + rendered | `phase-04-about.ts`: the `href="#experiencia"`, the `LENIS_ANCHOR_OFFSET` / `LENIS_ANCHOR_DURATION` tokens (never the literals), and `preventDefault()` inside the engine-present branch only. Rendered (M5): the click lands the `#experiencia` heading at the −56 px offset; under reduced motion it still navigates natively | ⬜ structural half automated; the landing offset and the reduced-motion fallthrough are rendered (M5) |

---

## Wave 0 Requirements

- [ ] `scripts/probe/phase-04-entrance.ts` — covers MOTION-03: the timeline's order, the once-per-session
      write, and the `data-entrance` gate's source + built-output pair
- [ ] `scripts/probe/phase-04-hero.ts` — covers HERO-01/02/03: the three layers, the radii tokens, the mask
      writer's rect origin, the ticker subscription pair, the stillness gate, the drift config, the
      glow/ring gates, and the src-wide zero count for `requestAnimationFrame(`
- [ ] `scripts/probe/phase-04-data.ts` — covers HERO-04: the pure helper, the absence of hardcoded URLs and
      chrome labels in `hero.tsx`, and `page.tsx`'s `getResume()` call
- [ ] `scripts/probe/phase-04-about.ts` — covers ABOUT-01/02/03/04: the eyebrow's `01`, the heading +
      accent, the portrait's SVG placeholder triple, the four reveals' timings, and the CTA's tokens +
      fallthrough
- [ ] `scripts/probe/run.cjs` — **append** the four labels to `PROBES` (never replace the array; 03-05
      recorded this as a standing rule)
- [ ] The probe-pin reconciliations, each in the same commit as its cause: `phase-03-primitives.ts`'s
      page-surface tuple (6 / 5 / 1 / 0 → 5 / 4 / 1 / 0) and `phase-03-debug.ts`'s CONVENTIONS token clause
      (single token → the declared set of `z-85` and `z-90`); plus the *constraint* rows held (no
      `MotionPathPlugin` registration, no mask key in a tween config)
- [ ] The section-local constants module the amended routing rule requires (the `HERO_FLASHLIGHT` /
      `HERO_GLOW` / `HERO_RING` / `POINTER_QUERY` / `RING_FPS_*` / `ENTRANCE` / `SOBRE_REVEAL` values) —
      without it, `tokens.ts` lands at 61542 and the budget probe goes RED
- [ ] The `04-UI-SPEC.md` one-line corrections the research requires: the stale budget figure
      (60651 / 789 → 60953 / 487) and the `noJs` row's mechanism wording (the pre-paint attribute gate)
- [ ] The `Reveal` primitive's optional `duration` prop (seconds, defaulting to `REVEAL_DEFAULTS.duration`)
      so Sobre can pass `SOBRE_REVEAL.durationS` without changing any existing call site
- [ ] **No framework install** — the harness exists and is wired as `workflow.test_command`; no jest,
      vitest, jsdom or `@next/bundle-analyzer`. No new dependency enters (D-08's plugin is rejected)
- [ ] The rendered reads need **no new infrastructure** (Playwright + Chromium are installed) but there is
      no config file, so each read is a one-off script whose command is recorded verbatim

*No `tests/conftest.py` analogue, no shared fixtures, no framework install: the existing probe harness is
extended, not replaced.*

---

## Manual-Only Verifications

These are the requirement *behaviours* no Node probe can carry — an in-process harness has no browser,
so `gsap.ticker` has no callbacks, `matchMedia` has no media, and there is no viewport. They are recorded
as **command + observed value** in `04-RENDERED-EVIDENCE.md`, **not asserted**. This phase's real
verification surface is here.

| # | Behavior | Requirement | Why it is not probeable | The read that confirms it |
|---|----------|-------------|-------------------------|---------------------------|
| M1 | The entrance timeline runs in the fixed order and is flash-free on a repeat visit | MOTION-03 | Frame timing and pre-paint state. | Fresh context → `document.documentElement.dataset.entrance` reads `play`; the six steps observed in order (curtain wipe → ignite → unmask → nav stagger → lead/socials → cue); a reload → `skip`, curtain element count 1 → 0, no un-curtained flash, and `sessionStorage['portfolio_visited']` written exactly once |
| M2 | The flashlight tracks the pointer across three layers with box-relative masks | HERO-01 | Needs a live pointer and a real scroll. | Move the pointer: 3 layer nodes present; the `mask-image`/`-webkit-mask-image` strings carry the 180/80 idle and 300/130 pointer radii and are positioned from the wrapper's own rect; re-read at a non-zero scroll offset and at 320 px and confirm the light stays on the title (Pitfall P6) |
| M3 | On a touch device the torch auto-drifts and no ring mounts | HERO-02 | `pointer: coarse` and a live loop are browser facts. | `emulateMedia` / a coarse-pointer context: the drift tween runs (`repeat`/`yoyo`, looping), the pointer mask is not written, and the ring element count is **0**; the 520 px glow count is also 0 (`POINTER_QUERY` does not match) |
| M4 | After 4 s of stillness the light breathes; any pointer move kills it | HERO-02 | A timer plus a live ticker. | Hold still for ≥ `idleStillnessGateMs`: the breath tween starts (`repeat: -1`, `yoyo: true`; radius/opacity oscillate) only after the gate, not before; move the pointer → the breath stops and the mask returns to tracking |
| M5 | Under a live reduced-motion toggle every surface is correct, at the top **and** scrolled | MOTION-03 / HERO-03 / ABOUT-03 / ABOUT-04 | `matchMedia` and computed visibility are browser facts; the CR-01 crash only reproduces at a scrolled position. | `page.emulateMedia` with reduced motion set to reduce: zero inline zero-opacity elements; hero title cream with no mask element; glow 0, ring 0, curtain 0 after 200 ms; four Sobre reveals at `opacity: 1 / transform: none`; hero shell with no inline `transform` or `filter`. **Re-taken at scroll offsets 0, 800, 1500, 3000 and the bottom of the document** — the live toggle back to `no-preference` must not render the error boundary (Pitfall P5 / CR-01) |
| M6 | Scrolling into Sobre and back reverses cleanly with no snap | ROADMAP c6 (MOTION-03 surface) | A real scroll and the seam's scrub. | Scroll through the seam: the hero scales to 0.96, translates −40 px, blurs up to 6 px (only ≥1024 px) and darkens to 0.35 while Sobre rises from 60 vh; the cue then the lead + socials fade first; the flashlight radius collapses; scroll back up → every property reverses monotonically with **no snap** and no orphaned transform |
| M7 | At 320 px the hero title and the Sobre heading wrap with no horizontal overflow | HERO-01 / ABOUT-01 (QUALITY-05) | A viewport fact. | `page.setViewportSize` at width 320: `innerWidth 320`, `document.documentElement.scrollWidth <= 320`, `getComputedStyle(document.documentElement).overflowX !== 'hidden'`, and no root-level overflow-clip rule as the fix; the title wraps to ≥2 lines and the Sobre row is a single centred column |
| M8 | Changing the mock payload changes the hero copy with no component edit | HERO-04 (ROADMAP c5) | Requires a running server and a payload swap. | Render with the shipped mock: both socials' `label` and `href` match `src/lib/mock/social-links.ts`; change the mock payload and re-render → the labels/`href`s change with no edit to `hero.tsx` |
| M9 | The entrance counter's computed letter-spacing is measured, not assumed | MOTION-03 (declared deviation, P8) | `tracking-wider` in `NumberTicker` outranks the role class. | Read the counter's computed `letter-spacing` and record the observed value as a declared deviation (a WINDOWS entry) rather than assuming the role's `-0.04em` |

*Every automated criterion above is carried by the probe rows. M1–M9 are the residue only a browser can
settle, and they are why this file is PARTIAL rather than compliant. Each is closed by
`/gsd-verify-work 4` with the recorded read.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 180 s (build-dominated — the template default of 3 s does not apply)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set: PARTIAL by construction.** All 9
      requirement IDs and all 9 ROADMAP criteria have a named automated assertion for their structural
      half, but the phase's real verification surface is rendered (M1–M9 above), and no probe in this
      repo can reach it.

**Approval:** pending

---

## Validation Audit

<!-- Metrics are appended by /gsd-validate-phase (verify:post step hook, cap: nyquist) through
     `gsd-tools verification append-audit`, which writes the dated block below. The prose trail
     here is the reasoning that block summarises. -->

**Audit trail:**

- 2026-10-17 — **State A (seeded).** This file was generated by `plan-phase` before the plans existed
  (`ROADMAP.md` Phase 4 reads `Plans: TBD`). The test framework, the per-requirement test map, the
  sampling rate, the Wave 0 gaps, the four probe-pin reconciliations and the rendered verifications are
  read from `04-RESEARCH.md` §Validation Architecture; the shape, tone and specificity follow the
  committed precedent, `03-VALIDATION.md`.
- **Not yet executed.** No probe has been authored or run for this phase, no rendered read has been
  taken, and no `04-RENDERED-EVIDENCE.md` exists. Every `Status` below is `⬜ pending` and every Wave 0
  box is unchecked — nothing in this file is asserted as run.
- **Coverage verdicts (per requirement), as planned:** MOTION-03 — structural half automated
  (`phase-04-entrance.ts`), order + flash-free repeat visit rendered (M1). HERO-01 — structural half
  automated, box-relative mask geometry rendered (M2). HERO-02 — structural half automated, stillness
  gate / live breath / touch drift rendered (M3, M4). HERO-03 — structural half automated,
  reduced-motion core + live toggle rendered (M5). HERO-04 — structural half automated, mock-swap read
  rendered (M8). ABOUT-01 — automated (structural). ABOUT-02 — structural half automated, no-asset
  rendered state held out. ABOUT-03 — structural half automated, reduced-motion visible state rendered
  (M5). ABOUT-04 — structural half automated, landing offset + reduced-motion fallthrough rendered (M5).
- **Budget carried as a first-class concern.** The probe measured `total 60953 / ceiling 61440` with
  **487 B** of headroom. RESEARCH found `MotionPathPlugin` is 9690 B gzipped (infeasible, and D-08 is
  superseded) and that the UI-SPEC's `tokens.ts` block as written lands at 61542 (−102 B) unless the
  hero/entrance/sobre values are routed section-local. The amended routing lands at 61109 (+331 B). Any
  task touching `src/lib/motion` or `src/providers` must record the `phase-03-budget` line; the ceiling
  is never widened.
- **Probe-pin reconciliations recorded.** Four Phase 3 pins move; two are amended in place in the same
  commit as the change they reflect (`phase-03-primitives`' page-surface tuple, `phase-03-debug`'s
  CONVENTIONS token clause), and two are implementation constraints held rather than amended
  (`phase-03-raf`'s plugin set — D-08 superseded; `phase-03-props`' exception list — mask keys are raw
  writes). **A probe is never loosened to accommodate a change**: a pin is corrected only when the
  change is the intended, spec-correct one, and then only by the minimum edit that keeps the
  assertion's value.
- **Residue.** The 9 Manual-Only behaviours above have no automated verdict by construction (the
  entrance timeline order, the pointer tracking, the touch drift, the stillness breath, the live
  reduced-motion toggle, the seam reversal, the 320 px wrap, the mock-payload swap, and the counter's
  measured letter-spacing). They are closed by `/gsd-verify-work 4` with the recorded read.
- **Additivity.** This pass created only `.planning/phases/04-hero-v2-sobre/04-VALIDATION.md`. No
  `src/` file, no probe, and no other `.planning/` artifact was modified.
- 2026-10-17 — **Assertion-form revision (post-checker).** The checker's first pass found the same defect
  class twice: an `<automated>` clause counting a **bare identifier** (`useGSAP`,
  `usePrefersReducedMotion`) where the same task mandates both an import and a call, so the clause exits
  non-zero on the *correct* implementation. The form rules above were added, and every clause in the five
  plans was swept for the family. The concrete measurements used: `reveal.tsx` and `split-reveal.tsx` both
  measure `useGSAP = 2` / `useGSAP( = 1` and `usePrefersReducedMotion = 2` /
  `usePrefersReducedMotion( = 1`; `debug-overlay.tsx` measures `gsap.ticker.add( = 1` /
  `gsap.ticker.remove( = 1`; `motion-provider.tsx` measures `matchMedia( = 2`. The phase's plans now
  assert `useGSAP(`, `usePrefersReducedMotion(`, `addEventListener('pointermove'` +
  `removeEventListener('pointermove'` as a pair, `getBoundingClientRect(` and `data-curtain` as minima,
  the spec's `animations`/`sections` **arrays** by `id`, and no numeric threshold behind a bare
  `grep -c`. Every changed clause was executed against a synthetic correct implementation and exited 0.
  No requirement, no wave, no probe pin and no locked decision changed in this revision.

## Validation Audit 2026-10-17

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
| Manual-only | 9 |
| Tasks audited | 0 (seeded — plans not yet authored) |
| Requirements with an automated assertion (planned) | 9 |
| ROADMAP criteria with an automated assertion (planned) | 9 |
