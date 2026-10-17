---
phase: "3"
slug: "motion-scaffold-reveal-primitives"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
# PARTIAL: every one of the phase's 7 ROADMAP criteria has a green automated assertion, and the two
# gaps this pass found are filled and RED-demonstrated (see Validation Audit) — but 8 requirement
# *behaviors* are rendered/interaction facts no in-process harness can reach (frame timing, a live
# matchMedia toggle, a real scroll, a live ticker, the no-JS page, the 320px viewport). They are
# listed under Manual-Only Verifications with the recorded browser read that took each one.
# Per the template's lifecycle comment, validated + false == PARTIAL (#2117).
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-17"
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State C (audited):** this file was seeded by `plan-phase` before the plans existed and keyed by
> the research's behaviour rows (`R-01`…`R-18`). `validate-phase` has now re-keyed it to the real
> `3-PP-TT` task IDs, replaced every "pending" with the assertion that actually shipped, and executed
> the canonical chain on the shipped tree. Nothing below is asserted unrun.

**Phase goal** (`.planning/ROADMAP.md`): *One scroll engine, one RAF loop, one five-name ease library
and one family of reveal primitives power the whole site — with reduced-motion honoured from the
first tween.*

**Requirements:** MOTION-01, MOTION-04, MOTION-07.

**Plans:** 5 (`03-01`…`03-05`), 14 tasks, all executed. `03-VERIFICATION.md` reads `status: passed`,
8/8 must-haves, `behavior_unverified: 0`.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **None installed — and none should be.** The phase's executable evidence is the project's already-committed CommonJS probe harness: probes are authored as `scripts/probe/phase-03-*.ts`, compiled by `tsc -p tsconfig.probe.json` into `.next/gsd-probe`, and run by `scripts/probe/run.cjs` via `npm run probe`, which spawns one Node child per probe with a `Module._resolveFilename` shim mapping `@/x` → `<out>/src/x`. No jest, no vitest, no jsdom. |
| **Config file** | `tsconfig.probe.json` (probe program — `include: ["scripts/probe/**/*.ts"]` plus `src/lib/motion/physics-registry.ts`, `module: "commonjs"`, `outDir: ".next/gsd-probe"`, `paths: "@/*" → "./src/*"`, `resolveJsonModule: true`, `jsx: react-jsx`) + `scripts/probe/run.cjs` (the runner and its `PROBES` array) |
| **Quick run command** | `npm run probe` |
| **Full suite command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` |
| **Estimated runtime** | ~90–180 s for the full suite (build-dominated). ~20–40 s for the quick command once `.next` is warm. |
| **Ordering rule (binding, not cosmetic)** | Clear `.next` **first**, then `tsc` → `lint` → `build` → probe compile → `npm run probe`. `next build` wipes `.next/gsd-probe`; both `next build` and `npx tsc --noEmit` are non-deterministic against a stale `.next` in this environment (`.planning/WINDOWS.md` #5). This ordering is the repository's established clean-build order and must be used verbatim. |
| **Resolution modes** | Phase 2 split the suite into two processes (`--conditions=react-server` for probes whose import chain reaches `server-only`; no condition for `phase-02-boundary`). Every Phase 3 probe is **text/artifact-only and never loads the motion layer** (the single exception is `phase-03-fallback`'s `require` of the directive-free, import-free `physics-registry`), so the split is inherited unchanged and each new entry records its `conditions` value. |

**Probe inventory (13 green, none may regress):** the seven inherited Phase 2 probes (`tracer`,
`career`, `presentation`, `content`, `criteria`, `failure`, `boundary`) plus the six this phase adds
(`raf`, `budget`, `props`, `primitives`, `fallback`, `debug`). `npm run probe` is the regression
assertion for MOTION-01's "the existing suite stays green" clause. Phase 3 **appends** to the
`PROBES` array; it never replaces an entry.

### Probe constraints (binding, as shipped)

- **No probe loads the motion layer.** They read `src/**` as text and read dependency artifacts from
  `node_modules`. The one carve-out is `phase-03-fallback` requiring `@/lib/motion/physics-registry`
  — directive-free and import-free, declared in `tsconfig.probe.json`'s `include` so the coupling is
  visible in the configuration rather than inferred.
- **Every occurrence count is taken on comment-stripped text**, and negative checks are phrased on the
  **invocation form** (`requestAnimationFrame(`, `autoRaf: true`) rather than the bare name, because
  the phase mandates comments that name the call sites and techniques it avoids.
- **Expectations are read, not transcribed.** The ease table, the budget ceiling, the text-primitive
  rows and the fallback matrix are read from `docs/mockup-spec.json` at run time; the reduced-motion
  query and the reveal marker are read from `tokens.ts` at run time (the clause this pass added).
- **Mutant-proven before trusted.** `budget` (sixth import), `props` (`width` in a tween config),
  `fallback` (a paraphrased cell), `debug` (a renamed layer), `primitives` (a hero import) and now
  `raf`'s two added clauses were each shown RED against a mutant before being trusted.

### Budget measurement — the ≤60 KB gzip assertion

A **whole-chunk** gzip assertion is not available and must not be used: `.next/static/chunks/` carries
no source maps, and the chunks that contain the engine also contain React, so gzipping a chunk charges
unrelated libraries to the motion budget. The shipped method is a pinned-artifact sum:

```text
budgetBytes = gzip9( lenis.min.js + gsap.min.js + ScrollTrigger.min.js + SplitText.min.js
                   + @gsap/react/dist/index.js )                 # third-party subtotal 55998
            + gzip9( comment-stripped concat of every file under src/lib/motion/ ,
                     src/components/motion/ , src/providers/motion-provider.tsx )   # own 4955
assert budgetBytes <= ceiling        # ceiling parsed from the spec's own sentence: 61440
```

paired with the **source assertion** that the motion layer's own declared third-party specifiers are a
subset of the seven-entry allowlist (`lenis`, `gsap`, `gsap/ScrollTrigger`, `gsap/SplitText`,
`@gsap/react`, `react`, `class-variance-authority` — the last two are *pre-existing* deps, not new
ones). **Declared scope (A1):** the method measures the *published* artifacts, not the bundler's
output; the number is never presented as the shipped bundle size. **Measured today: 60953 of 61440 —
487 B / 0.79 % headroom**, carried as a risk for Phase 4.

---

## Sampling Rate

- **After every task commit:** `npm run probe`
- **After every plan wave:** the full suite command above
- **Before `/gsd-verify-work`:** the full suite must be green, with the rendered criteria recorded as
  evidence (command + observation) rather than asserted from a SUMMARY
- **Max feedback latency:** ~180 s (build-dominated — the template default of 3 s does not apply)
- **Ordering rule (recorded, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` →
  probe compile → `npm run probe`.

---

## Per-Task Verification Map

*Re-keyed from the seeded `R-NN` research rows to the shipped `3-PP-TT` task IDs. Status is what the
committed assertion reports today, on the tree this audit ran against.*

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 03-01-T1 | 03-01 | 1 | MOTION-01 | manual (checkpoint) | `grep -ciE 'mitigation[[:space:]]+(a\|b)' 03-01-SUMMARY.md` → 8, mitigation **A** recorded with the four registry checks | ✅ | ✅ green (human gate, recorded) |
| 03-01-T2 | 03-01 | 1 | MOTION-01 | unit (artifact) | `node -e` → `lenis 1.3.27 gsap 3.13.0`; adapters subpackage rejected; the 5 artifact paths exist | ✅ | ✅ green |
| 03-01-T3 | 03-01 | 1 | MOTION-01, MOTION-07 | unit (source) + integration | `phase-03-raf` counts (engine/ticker/raf/lagSmoothing/scroll-sub/fonts/refresh), the teardown clause, the **new** belt clause, the **new** layout-mount clause; plus the build scans (`lenis` in `.next/static/chunks`; `sobre-heading` in `.next/server/app`) | ✅ | ✅ green |
| 03-02-T1 | 03-02 | 2 | MOTION-01 | unit (source) | `npm run probe` → `raf-ok`: one-loop counts, positional reduced-motion teardown, two listener pairs, two-name plugin allowlist, single `ScrollTrigger.defaults(SCROLLTRIGGER_DEFAULTS)`, src-wide zero counts, closed ease registry vs the spec | ✅ | ✅ green |
| 03-02-T2 | 03-02 | 2 | MOTION-07 | unit (artifact + source) | `npm run probe` → `budget-ok`: artifact-sum gzip ≤ spec ceiling + import-allowlist subset | ✅ | ✅ green |
| 03-02-T3 | 03-02 | 2 | MOTION-07 | unit (source) | `npm run probe` → `props-ok`: zero violating animated keys in the motion layer; tree-wide violating set == the closed 2-entry exception list | ✅ | ✅ green |
| 03-03-T1 | 03-03 | 3 | MOTION-01 | unit (source) | task gate: `use client` 1, `useGSAP(` 1, `data-slot` 1, `REVEAL_DEFAULTS` in tokens 1; then `phase-03-primitives` clause 8 (both primitives read the hook and `if (reducedMotion) return`) | ✅ | ✅ green |
| 03-03-T2 | 03-03 | 3 | MOTION-04 | unit (source) | task gate: exactly 1 `SplitText.create` under `src/`; `autoSplit`, `onSplit`, a returned animation; both maps declared+used; no hero reference form | ✅ | ✅ green |
| 03-03-T3 | 03-03 | 3 | MOTION-04, MOTION-01 | unit (source) + integration | `npm run probe` → `primitives-ok`: cva key set, spec-id value set vs the two predicates, per-variant type/mask vs the spec, `REVEAL_FROM`/timing vs the spec, hero-file absence, demo surface 6/5/1/0; `sobre-heading` in `.next/server/app` | ✅ | ✅ green |
| 03-04-T1 | 03-04 | 4 | MOTION-04, MOTION-01 | unit (source) | task gate: both new modules import-free; `FALLBACK_MATRIX`, `HERO_DISPLAY_SPLIT`, `getPhysicsBodyCount` present; then `phase-03-fallback` | ✅ | ✅ green |
| 03-04-T2 | 03-04 | 4 | MOTION-07 | unit (source) | task gate: `window.location.search` 1, `pointer-events-none` 1, layer 1, `gsap.ticker.add` 1; search-params-hook offenders 0; `aria-hidden`; mounted once; layer recorded once in `docs/CONVENTIONS.md` | ✅ | ✅ green |
| 03-04-T3 | 03-04 | 4 | MOTION-01, MOTION-04, MOTION-07 | unit (source) | `npm run probe` → `fallback-ok` + `debug-ok`: axes/systems/cells vs the spec, hero marker+reason, physics round-trip, overlay structure | ✅ | ✅ green |
| 03-05-T1 | 03-05 | 5 | MOTION-01, MOTION-04, MOTION-07 | manual (rendered) | `test -f 03-RENDERED-EVIDENCE.md` + ≥7 sections + A5 addressed → PASS (`sections=9`, `A5=7`) | ✅ | ✅ green (evidence recorded) |
| 03-05-T2 | 03-05 | 5 | MOTION-07 | integration | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → every stage exit 0, `✓ all 13 probes passed` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Tasks audited:** 14 across five plans. Every row's command was re-run on the shipped tree by this
pass; none is marked green from a SUMMARY's claim. **Sampling continuity:** no three consecutive
tasks lack an automated verify.

---

## ROADMAP success criteria → assertion map

| # | Criterion | Req | Automated assertion (probe + clause) | Verdict |
|---|-----------|-----|--------------------------------------|---------|
| 1 | Lenis smoothed by a single shared RAF loop; a demo reveal animates in lockstep with scroll, with no jitter, double-tick or lag spike | MOTION-01 | `phase-03-raf`: `new Lenis(` 1, `gsap.ticker.add(` 1, `lenis.raf(` 1, `lagSmoothing(0)` 1, `lenis.on('scroll', ScrollTrigger.update)` 1, `gsap.ticker.remove(` 1, `lenis.off('scroll', …)` 1, `requestAnimationFrame(` **0** across `src/`, `autoRaf: true` **0**; `assertReducedMotionTeardown` (the branch returns early and creates no engine/ticker entry; the cleanup carries all four teardowns); **new** layout provider mount 1 | **PARTIAL** — structural half automated; live jitter / lockstep are rendered facts (M1, M2) |
| 2 | With `reduce`, Lenis is destroyed (native scroll takes over), every reveal appears instantly with nothing left hidden, and the OS toggle applies without a reload | MOTION-01 | `phase-03-raf`: the teardown list incl. `lenis.destroy()` exactly once, `addEventListener('change'`/`removeEventListener('change'` pair; **new** belt clause — one `@media <REDUCED_MOTION_QUERY>` block, scoped to `[<REVEAL_ATTRIBUTE>='<REVEAL_ATTRIBUTE_VALUE>']`, carrying transform/opacity/filter `!important` (query + selector read from `tokens.ts`); `phase-03-primitives`: both primitives `if (reducedMotion) return` | **PARTIAL** — structural half automated; the live toggle, nothing-hidden and the no-JS page are rendered facts (M3, M4) |
| 3 | The reveal primitives cover heading lines+chars, the serif italic accent, paragraph lines and eyebrow chars; the hero title is deliberately never split | MOTION-04 | `phase-03-primitives`: cva variant key set == the five spec ids; `SPEC_ID_BY_VARIANT` value set == the spec's `textSystem.primitives` rows minus the two documented predicates; per-variant `type`/`mask` vs the spec; `REVEAL_FROM` + timing vs the spec; exactly one `SplitText.create` with `autoSplit`/`onSplit`/returned animation; hero file references 0; demo surface 6 split / 5 heading / 1 eyebrow / 0 generic. `phase-03-fallback`: hero marker `NONE` + the spec's reason verbatim; no hero entry in either map | **COVERED** (automated; corroborated by rendered read M2) |
| 4 | The ease library exposes exactly 5 named eases, and every tween written in later phases references one of those names | MOTION-01 | `phase-03-raf`: registry key set set-equal to `interactionArchitecture.eases` read at run time (`$`-comment key excluded); the CSS-bearing subset equals the spec's CSS-bearing set | **COVERED** (automated). *Stated limit:* the "later phases" clause is a forward constraint on code that does not exist yet — unfalsifiable today, not unverified |
| 5 | A `?debug=1` query flag overlays live fps, the active-ScrollTrigger count and the physics body count | MOTION-07 | `phase-03-debug`: `window.location.search` read once **inside an effect** and compared to the literal `'1'`; exactly three readouts (`gsap.ticker.add(` + teardown, `ScrollTrigger.getAll()`, `getPhysicsBodyCount()`); `aria-hidden`; `pointer-events-none` 1; layer read out of `docs/CONVENTIONS.md`; mounted once; `useState(false)` + `if (!enabled) return null`; `useSearchParams` **0** across `src/` | **PARTIAL** — structure automated; the three *live* values need a running ticker (M5) |
| 6 | The motion layer stays within the ≤60 KB gz budget, and no tween animates width, height, top or left (progress bars use `scaleX` on a fixed-width element) | MOTION-07 | `phase-03-budget`: gzip-9 sum of the five declared artifacts + the comment-stripped motion layer ≤ the ceiling parsed from the spec (`60953 ≤ 61440`) **and** the import-allowlist subset clause. `phase-03-props`: zero violating animated keys in the 8 motion-layer files; the tree-wide violating-file set **equals** the closed 2-entry exception list | **COVERED** (automated). *Stated limits:* the `scaleX` progress-bar clause is vacuous until Phase 7 ships a progress bar; 2 pre-existing geometry tweens outside the motion layer are declared debt |
| 7 | ScrollTrigger refreshes after fonts and images load, and no trigger uses `invalidateOnRefresh: false` | MOTION-07 | `phase-03-raf`: `document.fonts.ready` 1, `ScrollTrigger.refresh(` 1, `ScrollTrigger.defaults(SCROLLTRIGGER_DEFAULTS)` 1 (whole form, so an inline literal cannot satisfy it), `addEventListener('load'`/`removeEventListener('load'` pair, `invalidateOnRefresh: false` **0** across `src/` | **COVERED** (automated). *Note:* the seeded per-trigger clause is superseded — the behaviour is a single global default, which is what the assertion pins |
| backstop | At 320px the motion layer introduces no horizontal overflow, and no root-level horizontal-overflow clip is used as the fix | MOTION-01 | **none** — no probe asserts this | **MANUAL-ONLY** (M8; verified by direct observation) |

---

## Requirement → assertion map

| Req ID | Behavior the requirement demands | Test Type | Automated assertion (all green on the shipped tree) | Verdict |
|--------|----------------------------------|-----------|-----------------------------------------------------|---------|
| MOTION-01 | Lenis and the GSAP ticker share **one** RAF loop; reduced motion destroys Lenis and falls back to native scroll, applied live without a reload | unit (source) | `npm run probe` → `phase-03-raf` (all counts on comment-stripped text): one `new Lenis(`, one `gsap.ticker.add(`, one `lagSmoothing(0)` (**disable** form only — the cleanup's restore is a second, differently-shaped call), one `lenis.raf(`, one `lenis.on('scroll', ScrollTrigger.update)`, zero `requestAnimationFrame(` and zero `autoRaf: true` under `src/`; the reduced-motion branch returns early and creates no engine/ticker entry; the effect's cleanup carries all four teardowns incl. `lenis.destroy()` exactly once; paired `addEventListener('change'` / `removeEventListener('change'`; **added this pass:** the `globals.css` reduced-motion belt and the locale layout's single provider mount | ✅ COVERED for the structural behaviours (gaps G-1, G-2 closed this pass); 6 rendered behaviours are Manual-Only (M1–M4, M6, M8) |
| MOTION-04 | SplitText reveal primitives cover heading lines+chars, the serif italic accent, paragraph lines and eyebrow chars; the hero title is **never** split | unit (source) | `npm run probe` → `phase-03-primitives` + `phase-03-fallback`: the cva variant key set is set-equal to the five spec ids; the spec-id map's value set equals the spec rows derived by the two documented predicates (drop the non-split-marker row, drop the row naming an alternative implementation `tool`), compared against `docs/mockup-spec.json` read at run time; each variant's `type`/`mask` compared per-variant under the two documented normalisations (type split on `+` → comma; mask by **leading token**); `REVEAL_FROM` and each variant's timing token vs the spec; exactly one `SplitText.create` with `autoSplit` and an `onSplit` that returns its animation; the hero marker + reason declared and the hero file references the split path **0** times; demo surface 6/5/1/0 | ✅ COVERED (fully automated) |
| MOTION-07 | The ≤60 KB motion budget is enforced, no tween animates `width`/`height`/`top`/`left`, triggers refresh after fonts+images, none uses `invalidateOnRefresh: false`, and `?debug=1` overlays live fps + active ScrollTriggers + physics body count | unit (artifact + source) | `npm run probe` → `phase-03-budget` (pinned-artifact gzip sum ≤ the spec ceiling, paired with the import-allowlist subset clause) + `phase-03-props` (animated-property allowlist with a closed exception list) + `phase-03-raf`'s refresh/`invalidateOnRefresh` clauses + `phase-03-debug` (flag read in an effect, three readouts, zero search-params-hook uses across `src/`) | ⚠️ PARTIAL — criteria 5/6/7 behaviours are automated; the overlay's live values (M5) are rendered-only, and the milestone wording's "8 ms frame target" and "blur effects desktop-only" clauses have **no assertion in this phase** and no Phase-3 criterion behind them (deferred to the phases that implement blur / measure frame time) |

### Gaps found and closed by this pass

| Gap | Requirement | What was missing | Test added (executed, then RED-demonstrated) | Result |
|-----|-------------|------------------|----------------------------------------------|--------|
| G-1 | MOTION-01 (criterion 2's backstop) | The `globals.css` reduced-motion belt had **no committed assertion**. Plan 01 verified it with an inline task-level `node -e` count that never survived into the harness, so deleting the media block — or renaming the marker attribute it is scoped to — left all 13 probes green. | `assertReducedMotionBelt()` in `scripts/probe/phase-03-raf.ts`: exactly one `@media <REDUCED_MOTION_QUERY>` block, scoped to `[<REVEAL_ATTRIBUTE>='<REVEAL_ATTRIBUTE_VALUE>']`, carrying `transform: none !important`, `opacity: 1 !important`, `filter: none !important`. The query and the marker are read out of `tokens.ts` at run time, so drift between the module and the stylesheet fails by name. | **GREEN** (`raf-ok`, prints `belt {"query":"(prefers-reduced-motion: reduce)","selector":"[data-reveal='true']"}`). **RED:** `data-reveal='true'` → `data-reveal='yes'` in `src/globals.css` → `RAF-FAIL the reduced-motion belt scoped to the reveal marker: expected the source to contain "[data-reveal='true']"` (exit 1); reverted with `git checkout --` (`git diff` empty) |
| G-2 | MOTION-01 (criterion 1's mount clause) | The locale layout's `MotionProvider` mount had **no committed assertion** either — `phase-03-raf` asserts on the provider *file* while nothing asserted that the provider is *rendered*, so unmounting it left the suite green. | One added clause in `phase-03-raf`: the locale layout carries `<MotionProvider` exactly once. | **GREEN** (`raf-ok`, prints `layout provider mounts 1`). **RED:** `<MotionProvider>` deleted from `src/app/[locale]/layout.tsx` → `RAF-FAIL the locale layout's provider mount: expected 1 occurrence of "<MotionProvider" on comment-stripped text, measured 0` (exit 1); reverted with `git checkout --` (`git diff` empty) |

**Not a gap, deliberately:** the two added clauses live in `scripts/probe/`, which is **outside** the
budget probe's measured paths (`src/lib/motion/`, `src/components/motion/`,
`src/providers/motion-provider.tsx`), so the 487-byte headroom is untouched — measured unchanged at
`60953 / 61440` after the change. No `src/` file was modified by this pass.

### Superseded seeded claims (recorded so a reader is not misled)

- **R-03** seeded "the destroy is *inside* the `reducedMotion` branch". Superseded (WR-03): the branch
  returns early and creates nothing, and the destroy lives in the effect's **cleanup**, which is the
  path React actually runs on a `false → true` transition. The probe asserts both halves.
- **R-06** seeded "`window.lenis` is `undefined` under reduce". **Falsified** by the read: the handle
  is a version-metadata namespace the library populates at construction and never clears. The honest
  destroyed-state signal is the engine's class token leaving `<html>`, which is what the read uses.
- **R-13** seeded "every `scrollTrigger:` literal includes `invalidateOnRefresh: true`". Superseded:
  the behaviour is applied once as a **global default** (`ScrollTrigger.defaults(SCROLLTRIGGER_DEFAULTS)`),
  which the probe pins whole, plus zero `invalidateOnRefresh: false` across `src/`.

---

## Wave 0 Requirements

- [x] `scripts/probe/phase-03-raf.ts` — one-loop / reduced-motion teardown / listener pairs / plugin
  allowlist / closed ease registry (**+ the belt and mount clauses added this pass**)
- [x] `scripts/probe/phase-03-budget.ts` — artifact-sum gzip + import-allowlist subset
- [x] `scripts/probe/phase-03-props.ts` — animated-property allowlist + closed exception list
- [x] `scripts/probe/phase-03-primitives.ts` — variant union, spec mapping, split call site, hero absence
- [x] `scripts/probe/phase-03-fallback.ts` — fallback declaration vs the spec + physics round-trip
- [x] `scripts/probe/phase-03-debug.ts` — overlay structure, flag gate, layer, mount
- [x] `scripts/probe/run.cjs` — the `PROBES` array extended (appended, never replaced); the
  `conditions` value recorded per probe
- [x] `tsconfig.probe.json` — confirmed sufficient; the one explicit `include` of
  `physics-registry.ts` documents `phase-03-fallback`'s single `require`
- [x] **Mutant tests** captured for `budget`, `props`, `fallback`, `debug`, `primitives`, `raf`
- [x] The pinned `lenis` dependency (1.3.27, `postinstall: null`, verified by a human at the Task 1
  checkpoint) — without it the artifact sum cannot be computed
- [x] **No framework install** — no jest, vitest, jsdom or `@next/bundle-analyzer`; `lenis` is the
  phase's only new dependency and it enters through the asserted allowlist
- [x] Expectations read from `docs/mockup-spec.json` (and, for the belt, `tokens.ts`) at run time

*No `tests/conftest.py` analogue, no shared fixtures, no framework install: the existing probe harness
was extended, not replaced.*

---

## Manual-Only Verifications

These are the requirement *behaviours* no Node probe can carry — an in-process harness has no browser,
so `gsap.ticker` has no callbacks, `matchMedia` has no media, and there is no viewport. Per Phase 2's
precedent they are recorded as **command + observed value** in
`03-RENDERED-EVIDENCE.md`, **not asserted** — and they were **taken**, not deferred. The evidence
column names the read that took each one.

| # | Behavior | Requirement | Why it is not probeable | Evidence (recorded, read) |
|---|----------|-------------|-------------------------|---------------------------|
| M1 | One loop in a live browser: no jitter, no double-tick, no lag spike | MOTION-01 (c1) | Frame timing. The ticker's callback list is not reachable from page scope (the library exposes only a version namespace), so the detector is the live trigger count. | **Read 1** — dev `:3007` and prod `:3008`: triggers **7 at load → 2 after a pass → 2 at the top**, i.e. not 14; fps live; 0 console errors (dev). Re-confirmed by the verifier at `:3010`/`:3012` (6 → 1, the spec-correct count after the WR-06 fix) |
| M2 | A demo reveal animates in lockstep with scroll | MOTION-01 (c1) | Needs a real scroll. | **Read 2** — the split line's opacity walks `0 → 0.7791 → 0.9626 → 0.9964 → 0.9998 → 1` and its offset settles `24 px → 0`, monotonic, firing at heading-top 584 px of a 720 px viewport = the spec's 82 % line |
| M3 | Under `reduce` the engine is destroyed live, nothing is left hidden, and both toggle directions apply without a reload | MOTION-01 (c2) | `matchMedia` and computed visibility are browser facts. | **Read 3** — the engine class token leaves `<html>` under `reduce` and returns on toggle, split created/reverted live, elements with an inline zero opacity `0 → 11 → 0`. **Read 3b** found and recorded CR-01 (the reverse toggle at a scrolled position threw); the verifier re-ran offsets 0/800/1500/3000/bottom post-fix — all clean, no `TypeError`, no error boundary |
| M4 | With JavaScript disabled every shell heading is legible | MOTION-01 (c2) | Whether the server renders the *visible* state is only observable with scripts off. | **Read 6** — dev (105,952 B) and prod (28,583 B): all five heading ids, the footer copy, 7 shells, 6 split + 1 generic wrapper, **0** inline zero-opacity occurrences, no instrumentation surface |
| M5 | The `?debug=1` readouts are *live* values | MOTION-07 (c5) | Requires a running ticker. | **Read 5** — dev and prod: three readouts, `aria-hidden`; fps live and changing; triggers 7 → 2; bodies exactly 0; without the flag the overlay element count and instrumentation-slot count are both 0 |
| M6 | A5 — a reload at a restored scroll position leaves no reveal hidden | MOTION-01 (c2) | The only check that could falsify A5. | **Read 7a/7b** — the offset restored to 4712 of 5512 px, last shells' lines and the footer wrapper all in their finished state, **0** hidden; plus a second, deterministic variant that does not depend on browser restoration. **A5 CONFIRMED on the load path**; no start-position guard required |
| M7 | The engine stylesheet's necessity (A7) | MOTION-01 | Stylesheet behaviour under the engine's classes. | **Read 4** — removing the engine class token from the document element changed **no** measurement (same shell heights, same 5512 px total). A7's *necessity* wording is partially falsified; the import is kept (cheap, removes a latent trap). Recorded as an observation, not smoothed |
| M8 | At 320 px there is no horizontal overflow and no root-level overflow clip is the fix | MOTION-01 (backstop) | A viewport fact. | Verifier browser read at 320×640 with reveals active, scrolled to the bottom: `innerWidth 320`, `documentElement.scrollWidth 320`, `overflowX false`, **0** offenders; and no root-level overflow-clip rule in the stylesheet or the app tree |

*Every automated criterion above is carried by the probe rows. M1–M8 are the residue only a browser
can settle; each was closed by a recorded read, and they are the reason this file is PARTIAL rather
than compliant.*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180 s (build dominated — the template default of 3 s does not apply)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set: PARTIAL by design.** All three
      requirement IDs and all 7 ROADMAP criteria have a green automated assertion for their
      structural behaviours, and the two gaps this pass found (G-1, G-2) are filled and
      RED-demonstrated — but **8 requirement behaviours are rendered/interaction facts no in-process
      harness can reach** (M1–M8 above). They are listed with the evidence that each was actually
      taken, and are closed by `/gsd-verify-work 3`.

**Approval:** validated 2026-10-17 (PARTIAL — automated coverage complete for MOTION-01's structural
behaviours, MOTION-04 in full, and MOTION-07's criteria 5/6/7; 8 behaviours manual-only with recorded
evidence; 2 coverage gaps found and filled with RED-demonstrated assertions)

---

## Validation Audit

<!-- Metrics are appended by /gsd-validate-phase (verify:post step hook, cap: nyquist) through
     `gsd-tools verification append-audit`, which writes the dated block below. The prose trail
     here is the reasoning that block summarises. -->

**Audit trail:**

- 2026-10-17 — **State C** (this file existed as a `plan-phase` seed keyed by research rows; all five
  PLAN + five SUMMARY artifacts and the verifier's report are present). Re-keyed the map to the real
  `3-PP-TT` task IDs, re-read all six `scripts/probe/phase-03-*.ts` probes and `run.cjs`, and
  re-executed the canonical chain on the shipped tree.
- **Executed this pass (all green):** `rm -rf .next` · `npx tsc --noEmit` exit 0 · `npm run lint`
  `✔ No ESLint warnings or errors` · `npm run build` exit 0 (`✓ Generating static pages (8/8)`, route
  legend unchanged) · `npx tsc -p tsconfig.probe.json` exit 0 · `npm run probe` →
  `tracer-ok, career-ok, presentation-ok, content-ok, criteria-ok, failure-ok, boundary-ok, raf-ok,
  budget-ok, props-ok, primitives-ok, fallback-ok, debug-ok` then **`✓ all 13 probes passed`**.
  Budget re-measured: `total 60953 ceiling 61440 headroom 487 (own files 8)` — **unchanged** by this
  pass, because the two added clauses live in `scripts/probe/` (outside the measured paths).
- **Coverage verdicts (per requirement):** MOTION-01 — **PARTIAL** (structural behaviours automated:
  one-loop counts, reduced-motion teardown, listener pairs, belt, mount, ease registry; 6 rendered
  behaviours manual-only). MOTION-04 — **COVERED** (fully automated). MOTION-07 — **PARTIAL**
  (criteria 5/6/7 automated; the overlay's live values manual-only; the milestone wording's
  "8 ms frame target" and "blur effects desktop-only" clauses have no assertion in this phase and no
  Phase-3 criterion behind them — recorded as a scope limit, deferred to the phases that implement
  blur / measure frame time).
- **Gap G-1 (MOTION-01, criterion 2's backstop) — FILLED.** The `globals.css` reduced-motion belt had
  no committed assertion (Plan 01's task-level `node -e` count did not survive into the harness). New
  clause `assertReducedMotionBelt()` in `scripts/probe/phase-03-raf.ts` reads the media query and the
  marker out of `tokens.ts` at run time and asserts one block, the scoped selector, and the three
  `!important` declarations. **GREEN** (`raf-ok`). **RED demonstrated:** marker value `true` → `yes`
  → `RAF-FAIL the reduced-motion belt scoped to the reveal marker …` (exit 1); reverted, `git diff`
  empty.
- **Gap G-2 (MOTION-01, criterion 1's mount clause) — FILLED.** The layout's `MotionProvider` mount
  had no committed assertion either. New clause in `phase-03-raf`: `<MotionProvider` exactly once in
  `src/app/[locale]/layout.tsx`. **GREEN** (`raf-ok`, `layout provider mounts 1`). **RED
  demonstrated:** the mount tag deleted → `RAF-FAIL the locale layout's provider mount: expected 1
  occurrence of "<MotionProvider" … measured 0` (exit 1); reverted, `git diff` empty.
- **Debug iterations:** 0 assertion failures. Both added clauses passed on the correct tree at their
  first run; the two RED captures were deliberate mutations, each reverted with `git checkout --` and
  confirmed with an empty `git diff --stat`. No implementation defect was found, so nothing was
  escalated and **no `src/` file was modified**.
- **Seeded-claim corrections recorded:** R-03 (the destroy is in the effect cleanup, not the branch —
  WR-03), R-06 (`window.lenis` is a version-metadata namespace, not an instance reference — the class
  token is the signal), R-13 (one global `ScrollTrigger.defaults` application, not a per-trigger
  literal). Each is recorded above so a later reader is not misled by the seed.
- **Residue.** The 8 Manual-Only behaviours above have no automated verdict by construction (frame
  timing, a live `matchMedia` toggle, a real scroll, a live ticker, the no-JS page, the 320 px
  viewport, and A7's stylesheet necessity). They are closed by `/gsd-verify-work 3`. `03-VERIFICATION.md`
  already records the one that was falsified mid-phase (CR-01) as **re-run and no longer
  reproducing**, so `WINDOWS.md` entry 11 can be closed on that evidence.
- **Additivity.** This pass created/modified only `.planning/phases/03-motion-scaffold-reveal-primitives/03-VALIDATION.md`
  and `scripts/probe/phase-03-raf.ts`. `src/`, `03-VERIFICATION.md`, `03-RENDERED-EVIDENCE.md`,
  `STATE.md` and `ROADMAP.md` were not modified.

## Validation Audit 2026-10-17

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |
| Manual-only | 8 |
| Tasks audited | 14 |
| Requirements with an automated assertion | 3 |
| ROADMAP criteria with a green automated assertion | 7 |
