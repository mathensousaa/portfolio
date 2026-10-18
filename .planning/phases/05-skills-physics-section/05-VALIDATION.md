---
phase: "5"
slug: "skills-physics-section"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-17"
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State A (seeded).** This file was written by `plan-phase` **before the plans exist**. It is keyed by
> the research's requirement/behaviour rows (`05-RESEARCH.md` §Validation Architecture) and by a
> **provisional** plan/task split derived from them — no `05-NN-PLAN.md` exists on disk yet, so the
> `5-NN-MM` keys below are the expected shape, not a shipped one. `validate-phase` re-keys every row to
> the plans that actually land and replaces every ⬜ with the assertion that actually shipped, exactly as
> it did for `04-VALIDATION.md` (draft → validated). Nothing below is asserted unrun.

**Phase goal** (`.planning/ROADMAP.md`): *The green skills section renders a dashed box, 27 tiles and a
real physics pile users can grab, throw and stack — with an honest static fallback everywhere physics
cannot run.*

**Requirements:** SKILLS-01, SKILLS-02, SKILLS-03, SKILLS-04, SKILLS-05, SKILLS-06, SKILLS-07.

**Plans:** **5** (`05-01`…`05-05`, shipped). The per-task keys below are still the **derived** `5-NN-MM` shape
from the seeded draft, not the shipped task ids — the revision note above records the rows whose
**assertion form** changed, and `validate-phase` re-keys the rest.

**Design contracts this strategy samples against:** `05-UI-SPEC.md` (the visual/interaction contract,
`status: draft`) and `05-CONTEXT.md` (D-01…D-16).

**Revision note (plan revision 1 — checker feedback).** This file was revised in the same commit as the
plans. The rows whose **assertion form** changed are updated in place; the rest are untouched:

- `5-05-02` (the hint bounce) — the assertion's owner is `phase-05-a11y` and the rendered half is now a
  **pair** (M-4's non-`none` matrix at 1440 px / 767 px plus M-7's `none` under reduce), because M-7 alone is
  satisfied vacuously by a hint with no tween at all.
- `5-04-02` (the guarded import) — gains `count(leaf, 'shouldLoadEngine(') === 1`: the impulse's live-engine
  test is the effect-local `engineApi` handle, so the load predicate stays a single call site.
- `5-06-01` — "the eight recorded reads" → the nine reads (M-1…M-9, with the M-3b / M-4c sub-reads).
- the SKILLS-04 requirement row, the cross-cutting reduced-motion row, the M-4 and M-7 rows, and the
  `phase-05-a11y` Wave 0 bullet — all updated for the same two facts.
- two clause families were swept across the five plans and are recorded in the plan set rather than here:
  (i) needles that asserted a `NAME: value` form where the plan's own acceptance criteria mandate
  `export const NAME = value` are now form-agnostic **bare identifiers** (presence), with the **values**
  asserted functionally by the probe that requires the module in process; (ii) every gate that could not
  fail — a `| tail -N` pipeline (which exits with `tail`'s status, never the build's) and a
  `git diff --stat` with no revision argument (which compares the worktree to `HEAD` and prints nothing once
  every task has committed) — is replaced by an exit-status test, a built-output manifest read, or a diff
  against the **named phase base** revision, resolved as
  `git log --format=%H -1 -- .planning/phases/05-skills-physics-section/05-01-PLAN.md`.

**Revision note (plan revision 2 — checker feedback, round 2).** Round 1's sweep rebuilt six of the seven
`| tail -N` gates and left one standing: `05-04` Task 3's build gate
(`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build 2>&1 | tail -8`), whose exit status was
`tail`'s while its `<fails_when>` still named the build's failure as a failing direction — the one form
`05-04`'s own prose already called unable to fail. The rows whose **assertion form** changed are updated in
place; the rest are untouched:

- **`5-04-03`'s build gate** — `npm run build 2>&1 | tail -8` → `{ out=$(npm run build 2>&1); status=$?;
  echo "$out" | tail -8; test $status -eq 0; }`. The `tail` is now a display step *inside* a group whose
  last command is `test`, so the gate's exit status is the build's. Proven both ways against a failing fake
  build: the old form exits **0** on a `Failed to compile`, the new form exits **1**.
- **the comment-stripper, in all 12 clauses that carry it** — the predicate narrowed from "any line whose
  first non-space char is `/` or `*`" to "lines whose trimmed prefix is `//`, `/*` or `*`"
  (`t.slice(0,2)!=='//'&&t.slice(0,2)!=='/*'&&t.charAt(0)!=='*'`). Strictly more precise, never weaker: the
  `//`-comment false-positive the hardening exists for is still suppressed, a needle in code is still
  counted, and a needle on a line starting with a lone `/` — previously hidden, a false negative — is now
  retained.
- **the estimate figures** — `estimate_accepted` records, in the frontmatter of `05-01`…`05-04`, that the
  `150000 / 120000 / 130000 / 150000` projections are **uncalibrated** (`confidence: low`, `sample_count: 0`
  — no project calibration actuals) and that the plans are **not** re-sliced. Task counts (2–3) and file
  counts (≤ 6, plus `05-01`'s plan-level 14 whose 10-file Task 1 is the indivisible tracer) sit within the
  heavier thresholds. **No wave moved.**
- **the `05-02` / `05-03` pair** — declared `coupling_justified`, each naming the other. Both are Wave 2 with
  no `depends_on` edge; `05-03` **appends** `HINT_BOUNCE_*` to `src/components/skills/skills-constants.ts`
  and `05-02`'s `gravity-box.tsx` reads them. The append is additive (the read symbols were declared in
  `05-01`) and the read is a runtime read, so both orders produce a correct result — declared rather than
  serialized, because a `depends_on` edge would push `05-03` to Wave 3 for no correctness gain.

**The "a gate that cannot fail" family is now empty.** A full sweep of all **46** `<automated>` clauses
across the five plans found no clause whose exit status is a pipeline's while its `<fails_when>` names a
direction that pipeline cannot detect. Every remaining `| tail` / `| head` is either a display step inside a
`{ … }` group that ends in `test`, or a `| node -e …` consumer that is itself the pipeline's last element and
exits non-zero on every direction it names — verified by running the probe gate against a failing probe
runner (`budget line absent`, exit 1).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **The project's probe harness — nothing else.** There is no jest/vitest/playwright config in this repo (verified: no `vitest.config.*`, `jest.config.*`, `playwright.config.*`, and no `tests/` / `test/` / `__tests__/` directory). Probes are authored as `scripts/probe/phase-05-*.ts`, compiled by `tsc -p tsconfig.probe.json` to CommonJS under `.next/gsd-probe`, and executed by `scripts/probe/run.cjs` via `npm run probe`. |
| **Config file** | `tsconfig.probe.json` (compile) + the `PROBES` array in `scripts/probe/run.cjs` (**17 entries** today; Phase 5 **appends** 3 → 20) |
| **Quick run command** | `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-05-pile.js" pile` — one probe, no build. **The path must be absolute** (`"$(pwd)/…"`): Node treats `.next/…` as a bare specifier and the child fails to resolve the module (04-01…04-04 each recorded this clause-form defect). |
| **Full suite command** | `npm run probe` — all probes; **recompiles first**, because the probe compile is inside `run.cjs`. Today it prints `✓ all 17 probes passed`; after this phase it must print `✓ all 20 probes passed`. |
| **Phase gate command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — **the canonical clean-build ordering, verbatim and binding.** Clear `.next` first, then `tsc` → `lint` → `build` → probe compile → probe run. The probe compile must come **after** `next build`, because `next build` **wipes `.next/`** (which holds the probe output), and both `next build` and `npx tsc --noEmit` are non-deterministic against a stale `.next` in this environment (`.planning/WINDOWS.md` entry 5, waived). This ordering is not cosmetic. |
| **Estimated runtime** | ~90–180 s for the full suite (build-dominated). ~20–40 s for the quick command once `.next` is warm. |
| **Rendered-read harness** | Ad-hoc Playwright scripts under the gitignored `.playwright-mcp/` (no config file). Reads used: `page.route` / network logging for the engine-chunk request count; `page.emulateMedia({ reducedMotion: 'reduce' })`; `browser.newContext({ javaScriptEnabled: false })`; `page.setViewportSize({ width: 767 \| 768 \| 320 })`; `document.documentElement.scrollWidth`; computed styles; element counts; `newCDPSession(page)` → `Emulation.setCPUThrottlingRate` for the fps read. `03-RENDERED-EVIDENCE.md` and `04-RENDERED-EVIDENCE.md` are the templates: **one command plus one observed value per read**, each read's limits stated, failures recorded verbatim. |
| **Probe inventory (17 green, none may regress)** | The seven Phase 2 probes (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`) + the six Phase 3 probes (`raf`, `budget`, `props`, `primitives`, `fallback`, `debug`) + the four Phase 4 probes (`data`, `hero`, `entrance`, `about`). Phase 5 **appends** its three labels to `PROBES`; it never replaces an entry (03-05's standing rule). |

### Budget — the phase's hard constraint, and a first-class verification concern

The motion-layer budget probe (`scripts/probe/phase-03-budget.ts`) sums exactly three paths —
`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx` — plus five pinned
third-party artifacts, and asserts the gzip-9 sum is **≤ the ceiling parsed from the spec's own
sentence**. The authoritative **rule is baseline-relative**: the probe's gzip output is
zlib-version-sensitive, so an absolute literal drifts between environments. The phase therefore captures
the byte line **once, at phase start**, into `.planning/phases/05-skills-physics-section/05-budget-baseline.txt`
(05-01 Task 1's baseline-capture clause), and every downstream clause asserts only that the `total` has
**not moved** from that captured line — plus the spec-derived `ceiling` `61440` (`60KB` × 1024, parsed from
`docs/mockup-spec.json`'s `jsBudget` sentence). The **Phase-3/4-era recorded value on the authoring
machine** was:

```text
phase-03-budget total 61358 ceiling 61440 headroom 82 (own files 8)
```

That line is **context, never an assertion target**: on the machine this fix was authored, the same frozen
charged paths print `total 61352 ceiling 61440 headroom 88`, because that Node reports a non-stock
`zlib 1.3.0.1-motley-780819f`. The `61102 / 338 B` figure `05-UI-SPEC.md` §3e quotes is even older and is
likewise context. The baseline captured at phase start is the authority — an absolute literal is the wrong
assertion form because it will drift again.

**Two consequences the verification strategy enforces:**

1. **The engine and all new section code stay out of the three charged paths.** `src/lib/physics/pile-engine.ts`,
   `src/components/skills/**` and `src/components/sections/skills.tsx` are **outside** all three paths
   (D-01). The engine must not import from `src/lib/motion`, `src/components/motion` or `src/providers/`:
   its whole configuration arrives as one injected object, so the dependency arrow points
   components → lib, never lib → motion.
2. **`matter-js` is never added to the closed 7-entry import allowlist and never to `DECLARED_ARTIFACTS`.**
   The allowlist stays the closed 7 (`lenis`, `gsap`, `gsap/ScrollTrigger`, `gsap/SplitText`,
   `@gsap/react`, `react`, `class-variance-authority`); `DECLARED_ARTIFACTS` stays the fixed 5-path list
   (`phase-03-budget.ts:56-62`). `matter-js` is recorded as an **unmeasured dependency** with its real
   cost named in prose — adding it to `DECLARED_ARTIFACTS` would blow the ceiling by an order of
   magnitude.

**Per-task gate (binding).** Any task that touches `src/lib/motion`, `src/components/motion` or
`src/providers/motion-provider.tsx` — or that adds an import to the allowlist — **must** run
`npm run probe` and record the `phase-03-budget` byte line in the task's evidence. **Its `total` must equal
the phase-start baseline** in `.planning/phases/05-skills-physics-section/05-budget-baseline.txt` (and its
`ceiling` must be the spec-derived `61440`). A moved `total` means a file landed in a charged path and
D-04's routing rule was broken. The ceiling is **never** widened to accommodate code.

### The two-probe amendment trap — a first-class verification concern

Moving the `[ skills ]` heading out of `src/app/[locale]/page.tsx` (it is inline today at `page.tsx:30-36`)
into the new `src/components/sections/skills.tsx` **moves two committed probe pins at once**, because the
new eyebrow must precede the `<h2>` in DOM order and both must live in the same component as the pills,
the box and the pile:

| # | Probe | Pin (today) | What the move does | Required correction |
|---|-------|-------------|--------------------|---------------------|
| **A1** | `scripts/probe/phase-03-primitives.ts:553-562` | page-surface tuple `5 split / 4 heading / 1 eyebrow / 0 generic` | The `<SplitReveal variant="heading">` around `[ skills ]` leaves `page.tsx`, so the counts drop by one each on split and heading | **Amend in the same commit** to `4 / 3 / 1 / 0`, keeping the assertion (a fifth wrap still fails). The `<h2>` element and its `id="skills-heading"` are **not** deleted (`05-UI-SPEC.md` §Typography). |
| **A2** | `scripts/probe/phase-04-about.ts:380-392` | the four regex literals `/splitWraps\s*!==\s*5/`, `/headingWraps\s*!==\s*4/`, `/eyebrowWraps\s*!==\s*1/`, `/revealWraps\s*!==\s*0/` — each must test **true** against `phase-03-primitives.ts`'s clause text | A1 rewrites exactly those four literals, so this clause now reads the *old* tuple and fails | **Amend in the same commit as A1** to `/splitWraps\s*!==\s*4/`, `/headingWraps\s*!==\s*3/`, and the unchanged `1` / `0` pair; also update the cosmetic log string at `phase-04-about.ts:502`. |

**Amending `phase-03-primitives.ts` alone leaves the suite RED on a correct tree.** A2 is the clause
that makes A1 a two-file amendment. **Both must land in the same commit.**

**The rule that governs both: a probe is corrected only when the change is the intended, spec-correct
one — never loosened.** A1 and A2 each *keep* the assertion (a fifth wrap, or a fourth heading, still
fails); they move the tuple to match a deliberate, contract-locked DOM change, and the change is
recorded in the SUMMARY. This is the discipline Phase 4 used for `phase-03-primitives` (`6/5/1/0 →
5/4/1/0`, commit `a3fc1a5`) and `phase-03-debug` (the CONVENTIONS declared-set comparison). Every other
Phase 3/4 pin is a **constraint to hold** (see `05-RESEARCH.md` §The Probe Lattice): in particular
`phase-04-data.ts` asserts `page.tsx` awaits `getResume()` **exactly once**, so the skills props must
arrive from the **same** single `await` — a second `await getResume()` is a RED probe.

---

## Sampling Rate

- **After every task commit:** the one probe that task owns, invoked with an absolute path, plus
  `npx tsc --noEmit && npm run lint` (the husky pre-commit hook runs both).
- **After every plan wave:** `npm run probe` (full suite) — **and the `phase-03-budget` byte line's `total`
  must equal the phase-start baseline** in `.planning/phases/05-skills-physics-section/05-budget-baseline.txt`
  (ceiling `61440`).
- **Before `/gsd-verify-work`:** the full clean-build chain must be green, with the rendered criteria
  recorded as evidence (command + observed value in `05-RENDERED-EVIDENCE.md`) rather than asserted from
  a SUMMARY.
- **Max feedback latency:** ~180 s (build-dominated — the template default of 3 s does not apply).
- **Ordering rule (binding, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` → probe
  compile → `npm run probe`.

---

## Per-Task Verification Map

*The plan/task split below is **derived** from `05-RESEARCH.md`'s per-requirement test map and the
UI-SPEC's file set, keyed `5-NN-MM` as the expected shape. No `05-NN-PLAN.md` exists yet, so a stable
split is not knowable; `validate-phase` re-keys these rows to the shipped plans and replaces every ⬜ with
the assertion that actually shipped (the `04-VALIDATION.md` precedent).*

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 5-01-01 | 01 | 1 | SKILLS-03 | — | install is the milestone's one new runtime dep; package-legitimacy checkpoint runs | unit (compile gate) | `npx tsc -p tsconfig.probe.json --noEmit` (after the `include` change) | ❌ W0 | ⬜ pending |
| 5-01-02 | 01 | 1 | SKILLS-01, SKILLS-03 | — | every new value is a named token; `tokens.ts` gains nothing | unit (source) + budget gate | `npm run probe` → `budget-ok` line unchanged | ❌ W0 | ⬜ pending |
| 5-01-03 | 01 | 1 | SKILLS-01, SKILLS-07 | — | the page-surface move is the intended change; no probe loosened | unit (source) | `npm run probe` → `primitives-ok` `4/3/1/0` + `about-ok` clause 6 green (the two amendments) | ❌ W0 | ⬜ pending |
| 5-02-01 | 02 | 2 | SKILLS-02 | — | monochrome icons: `fill: currentColor`, zero brand colours | unit (source) | `phase-05-a11y` (icon set: `fill: currentColor`, zero `fill="#…"`, 22 keys) | ❌ W0 | ⬜ pending |
| 5-02-02 | 02 | 2 | SKILLS-02, SKILLS-06 | — | 27 tiles; logo slot conditionally rendered for the 5 null-icon tiles | unit (source) + rendered | `phase-05-a11y` + a rendered read (22 logos, 27 labels, `scrollWidth ≤ clientWidth`) | ❌ W0 | ⬜ pending |
| 5-02-03 | 02 | 2 | SKILLS-06 | — | static pile identity with `TILE_PRESENTATION`; LLMs at `x 330 / y 372 / rotation −14` | unit (source) | `phase-05-fallback` (identity with `TILE_PRESENTATION`, inline-style render, seeded positions) | ❌ W0 | ⬜ pending |
| 5-03-01 | 03 | 2 | SKILLS-07 | — | 6 real `<button>`s, `aria-pressed` + `aria-controls`; no `tabindex` in the world layer | unit (source) | `phase-05-a11y` (6 buttons, 6 `aria-pressed`, 6 `aria-controls` → 6 group ids) | ❌ W0 | ⬜ pending |
| 5-03-02 | 03 | 2 | SKILLS-07 | — | hidden list carries all 27 items, grouped under 6 labels; present on every axis | unit (source) + rendered | `phase-05-a11y` (6 groups / 27 items) + a `javaScriptEnabled: false` read (27 `<li>`) | ❌ W0 | ⬜ pending |
| 5-03-03 | 03 | 2 | SKILLS-05 | — | the dim writes DOM opacity and **never** removes a body | unit (source) + rendered | `phase-05-a11y` (`TILE_DIM_OPACITY`, `data-category` match, no `Composite.remove`) + a rendered body-count read | ❌ W0 | ⬜ pending |
| 5-04-01 | 04 | 3 | SKILLS-03 | — | `MATTER_CONFIG` verbatim; walls from the inner rect minus `FLOOR_INSET_PX`; release clamp in matter units | unit (source) | `phase-05-pile` (`BODY_COUNT` 27, `BODY_SIZE_PX` 96, `MATTER_CONFIG`, wall construction, `enableSleeping: true`) | ❌ W0 | ⬜ pending |
| 5-04-02 | 04 | 3 | SKILLS-04 | — | **exactly one** dynamic-import call site, inside the single `shouldLoadEngine` guard; zero `requestAnimationFrame(` / `Matter.Runner`; the impulse's liveness test is the effect-local `engineApi` handle, **never** a second `shouldLoadEngine(` call | unit (source) + rendered | `phase-05-pile` + `phase-05-fallback` (one import site, `rootMargin: 200px`, registry 27/0, `count(leaf, 'shouldLoadEngine(') === 1`) + a rendered read (zero engine requests at 767 / reduce / no-JS) | ❌ W0 | ⬜ pending |
| 5-04-03 | 04 | 3 | SKILLS-04 (D-16) | — | the impulse flag is written **only when the impulse fires**; guard order apply-then-write | unit (source) + rendered | `phase-05-fallback` (single write site, guard order) + a rendered `sessionStorage` read before/after an exit | ❌ W0 | ⬜ pending |
| 5-05-01 | 05 | 3 | SKILLS-01 | — | exactly one new `ScrollTrigger`; the draw keys come from the constants module (no literal `attr`) | unit (source) + rendered | `phase-05-pile` (box geometry + spec sources, draw constants, `BOX_DRAW_TRIGGER.start === 'top 82%'`, one `ScrollTrigger.create`, the rect pair) + a rendered read (`stroke-dashoffset` → 0) | ❌ W0 | ⬜ pending |
| 5-05-02 | 05 (shipped: **05-02**, the hint line's owner) | 3 | SKILLS-01 | — | hint bounce is `transform`-only; **not started** under reduced motion and **running** at 1440 px / 767 px | unit (source) + rendered | `phase-05-a11y` (the hint tokens `HINT_BOUNCE_PX` / `HINT_BOUNCE_DURATION_S` / `HINT_BOUNCE_EASE`, the `EASES[HINT_BOUNCE_EASE]` lookup, `repeat: -1`, `yoyo: true`, the `[data-hint]` lookup, `.revert()`, the `reducedMotion` guard) + the **paired** rendered reads: M-4 (`transform` is a non-`none` matrix at 1440 px **and** 767 px) and M-7 (`transform: none` under reduce). The pair is required — M-7 alone is satisfied vacuously by an untweened hint | ❌ W0 | ⬜ pending |
| 5-06-01 | 06 | 4 | all seven (the reads) | — | one command plus one observed value per read; failures recorded verbatim | manual (rendered) | the nine reads (M-1…M-9, with the M-3b and M-4c sub-reads) in `05-RENDERED-EVIDENCE.md` | ❌ W0 | ⬜ pending |
| 5-06-02 | 06 | 4 | all seven | — | the evidence file exists and each read states its limits | manual (docs) | the evidence file's presence + the canonical chain re-run green | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Sampling continuity:** no three consecutive tasks lack an automated verify. The 5-06-01 / 5-06-02 rows
are the rendered-read + evidence tasks (the `04-05` precedent): their obligation is a recorded read, not a
behaviour a probe can carry.

**Threat Ref:** `05-SECURITY.md` is **not yet generated** for this phase, so every Threat Ref reads `—`.
When it lands, `validate-phase` maps each `T-5-NN` to the task whose assertion enforces it; the phase's
security-relevant invariants today are the import/allowlist constraints (budget row) and the
`aria-hidden` / no-`tabindex` structural guarantee (SKILLS-07).

---

## Requirement → assertion map

Every SKILLS id maps to a concrete automated assertion, or is explicitly marked manual-only with the
rendered evidence that confirms it. (Source: `05-RESEARCH.md` §Phase Requirements → Test Map.)

| Req ID | Behaviour the requirement demands | Automated assertion, on the shipped tree | Rendered carrier — manual half | Verdict |
|--------|----------------------------------|------------------------------------------|-------------------------------|---------|
| **SKILLS-01** | Green section: eyebrow `02`, 6 pills, hint, the dashed box + the 1200 ms draw | `phase-05-pile.ts` — the box geometry variables and their spec sources, the draw constants, `BOX_DRAW_TRIGGER.start === 'top 82%'`, exactly one new `ScrollTrigger.create`, the dash/reveal rect pair, the draw config assembled from `BOX_DRAW_ATTR_KEY`/`BOX_DRAW_ATTR_NAMES` | **M-1** (the box measures 1280 px at 1440 px; `stroke-dashoffset` reaches 0) | ✅ COVERED (structural) + manual-only draw |
| **SKILLS-02** | 27 tiles, monochrome Simple Icons, `currentColor` | `phase-05-a11y.ts` — `fill: currentColor` in the icon set, zero `fill="#…"`, exactly 22 icon keys, the logo slot conditionally rendered | **M-4** (at 1440 px: 22 logos, 27 labels, every tile `scrollWidth ≤ clientWidth`) | ✅ COVERED (structural) |
| **SKILLS-03** | matter-js pile: gravity, collisions, drag, throw, box-derived bounds | `phase-05-pile.ts` — `BODY_COUNT` 27, `BODY_SIZE_PX` 96, `MATTER_CONFIG` verbatim, the wall construction from the inner rect minus `FLOOR_INSET_PX`, the release clamp in **matter units**, `MouseConstraint.create` with `MOUSE_STIFFNESS`, `enableSleeping: true` | **M-2** (the debug overlay reads `bodies 27` with the box in view; a drag moves a tile) | ✅ COVERED (structural) + manual-only drag |
| **SKILLS-04** | lazy-loaded, desktop-only, paused off-screen / tab hidden, destroyed on unmount | `phase-05-pile.ts` + `phase-05-fallback.ts` — exactly one `import('@/lib/physics/pile-engine')` call site, inside the single `shouldLoadEngine` guard, and `count(leaf, 'shouldLoadEngine(') === 1` (the impulse's liveness test is the effect-local `engineApi` handle, never a second predicate call); zero `requestAnimationFrame(` / `Matter.Runner` / `Runner.create`; `IntersectionObserver` with `rootMargin: 200px` and `once`; `setPhysicsBodyCount(27)` on start and `0` on destroy | **M-3** (**zero** engine-chunk requests at 767 px, under `reducedMotion: 'reduce'`, and with `javaScriptEnabled: false`) · **M-6** (the once-per-session impulse) | ✅ COVERED (structural) + manual-only load |
| **SKILLS-05** | pills highlight, others dim to 40 %, bodies never removed | `phase-05-a11y.ts` — the dim writes `TILE_DIM_OPACITY` as a DOM style, `data-category` carries the match, no `Composite.remove` in the dim path | **M-3b** (`Composite.allBodies` / the overlay's `bodies` reads 27 before **and** after a pill press; non-matching tiles at `opacity: 0.4`) | ✅ COVERED (structural) + manual-only dim |
| **SKILLS-06** | static fallback: deterministic rest positions + tap-to-highlight | `phase-05-fallback.ts` — the static pile's identity with `TILE_PRESENTATION` (inheriting `phase-02-presentation.ts`), the inline-style render, LLMs at `x 330 / y 372 / rotation −14`, `getPhysicsBodyCount()` reads `0` on every non-engine axis | **M-4b** (at 767 px: 27 tiles at the seeded positions, pills operable, **no** pointer handler on a tile) · **M-5** (tap-to-highlight) | ✅ COVERED (structural) + manual-only tap |
| **SKILLS-07** | visually-hidden list, tiles `aria-hidden` | `phase-05-a11y.ts` — `aria-hidden` on every tile root and the world layer, zero `tabindex`/`<button>`/`<a>` in the world layer, 6 buttons with 6 `aria-pressed` + 6 `aria-controls` resolving to 6 group ids, the list's 6 groups and 27 items, one `<h2 id="skills-heading">` in shell 3, no `text-tertiary`/`bg-tertiary` in `src/components/skills/` | **M-4c** (with `javaScriptEnabled: false`: 27 `<li>` present) | ✅ COVERED (structural) + manual-only no-JS read |

**Cross-cutting rows (from the research's test map), asserted across every requirement:**

| Req(s) | Behaviour | Type | Assertion |
|--------|-----------|------|-----------|
| SKILLS-01/04/05/06/07 | reduced motion across every surface | rendered (manual) | one read under `page.emulateMedia({ reducedMotion: 'reduce' })`: engine-chunk requests **0**; tile count 27 with every inline `opacity: 1`; no element carries a non-zero `stroke-dashoffset`; `getPhysicsBodyCount()` reads 0; the hint's `transform` is `none`; the `sessionStorage` impulse flag is absent — **M-7**. The hint clause is only meaningful **paired with M-4's non-`none` matrix at 1440 px and 767 px**; alone it is satisfied vacuously by a hint with no tween at all |
| SKILLS-01/02/03 | no horizontal overflow at 320 px | rendered (manual) | `page.setViewportSize({ width: 320 })` → `document.documentElement.scrollWidth <= 320` and `getComputedStyle(document.documentElement).overflowX !== 'hidden'`; the box measures 280 px; the pill row wraps — **M-8** |
| QUALITY-06 / criterion 8 | ≥45 fps with 27 bodies under a 4× CPU throttle | rendered (manual) | CDP `Emulation.setCPUThrottlingRate({ rate: 4 })` + the `?debug=1` overlay's fps readout with the box in view; **the claim is main-thread capacity, not a display frame rate** — **M-9** |
| All | the two amended probe pins stay green | probe | `npm run probe` → `✓ all 20 probes passed` with no `-FAIL` line, and `phase-04-about`'s clause 6 green against the **new** tuple |

---

## Wave 0 Requirements

What must exist before task verification can run. (Source: `05-RESEARCH.md` §Wave 0 Gaps.)

- [ ] **The install.** `matter-js` + `@types/matter-js` are **absent on disk** (verified). The install
      runs the Phase 3 package-legitimacy checkpoint (the `lenis` precedent, `03-01-SUMMARY.md:160-186`).
      `@types/matter-js` keeps QUALITY-03 (no `any`) satisfiable.
- [ ] **`tsconfig.probe.json`'s `include` change.** The array gains **`src/lib/physics/pile-engine.ts`**
      and **`src/components/skills/skills-constants.ts`** (UI-SPEC C4), so a probe can require them in
      process. Today it includes only `scripts/probe/**/*.ts` and `src/lib/motion/physics-registry.ts`.
      Without this, a probe that requires the engine will not compile — and this is an **additive compile
      change, not a pin amendment**.
- [ ] `scripts/probe/phase-05-pile.ts` — SKILLS-01/03/04: the box geometry, the single guarded dynamic
      import, the wall construction, `BODY_COUNT`, the matter units, `enableSleeping`, the `TILE_ORDER`
      merge order, the draw config's key source, the `Render`/`canvas` absence that gives `DPR_CAP` its
      non-application.
- [ ] `scripts/probe/phase-05-a11y.ts` — SKILLS-02/05/07: `aria-hidden` on every tile root and the world
      layer, zero `tabindex`/`<button>`/`<a>` in the world layer, the 6 pills' `aria-pressed` +
      `aria-controls`, the hidden list's 6 groups and 27 items, one `<h2>` in shell 3, no
      `text-tertiary`/`bg-tertiary`, the icon set's `fill: currentColor`, and the **hint-bounce**
      clauses (`HINT_BOUNCE_PX` / `HINT_BOUNCE_DURATION_S` / `HINT_BOUNCE_EASE` read, the
      `EASES[HINT_BOUNCE_EASE]` lookup, `repeat: -1` / `yoyo: true`, the `'[data-hint]'` lookup,
      `.revert()`, and the tween's call site sitting inside the `reducedMotion`-guarded branch).
- [ ] `scripts/probe/phase-05-fallback.ts` — SKILLS-04/06: `FALLBACK_MATRIX.dragSystem` consumed
      unchanged, `getPhysicsBodyCount()` 0 on every non-engine axis, the impulse's single write site and
      its guard order, the static pile's identity with `TILE_PRESENTATION`, zero `requestAnimationFrame(`
      / `Matter.Runner`.
- [ ] **`scripts/probe/run.cjs` — append** the three labels (`pile`, `a11y`, `fallback`) to `PROBES`
      (**never replace the array**; 03-05 recorded this as a standing rule). 17 → 20.
- [ ] **The two probe-pin amendments, in the same commit as their cause:** `phase-03-primitives.ts:558`'s
      page-surface tuple `5/4/1/0 → 4/3/1/0` **and** `phase-04-about.ts:383-386`'s four regex literals
      (plus its cosmetic `:502` log string). See §The two-probe amendment trap above.
- [ ] The section-local constants module (`src/components/skills/skills-constants.ts`) and the §3a
      `globals.css` variables — the homes every new number must have, so `src/lib/motion/tokens.ts` gains
      nothing and the budget line cannot move.
- [ ] **`src/components/sections/skills.tsx` is created, not reworked.** It **does not exist today**
      (`05-CONTEXT.md` §Integration Points mis-describes it as "the Phase 1 placeholder being reworked";
      the placeholder is inline at `src/app/[locale]/page.tsx:30-36` and `docs/mockup-spec.json`
      `implementation.sectionComponents.skills` says `"(new)"`). Wave 0 includes **both** the new file and
      the `page.tsx` edit that mounts it.
- [ ] **No framework install.** The harness exists and is wired as `workflow.test_command`; no jest,
      vitest, jsdom or new test dependency enters.
- [ ] **The rendered reads need no new infrastructure** — Playwright 1.64.1 and Chromium are installed —
      but there is no config file, so each read is a one-off script whose command is recorded verbatim.

*No shared fixtures and no framework install: the existing probe harness is extended, not replaced.*

---

## Manual-Only Verifications

These are the requirement *behaviours* no Node probe can carry — an in-process harness has no browser, so
`gsap.ticker` has no callbacks, `matchMedia` has no media, `IntersectionObserver` has no intersection,
and there is no viewport. They are recorded as **command + observed value** in `05-RENDERED-EVIDENCE.md`,
**not asserted**. The evidence column names the read and the value it must observe.

| # | Behavior | Requirement | Why it is not probeable | Evidence (command + observed value, to be recorded) |
|---|----------|-------------|-------------------------|-----------------------------------------------------|
| M-1 | The dashed box **draws in** over 1200 ms on first view, then the dash pattern takes over | SKILLS-01 | A live `ScrollTrigger` fire and a tween's per-frame progress are browser facts. | `page.route`/mutation watch with the box scrolled into view: the reveal rect's `stroke-dashoffset` starts at the full perimeter and reaches `0`; the dash rect swaps to `opacity: 1` in one frame; the box measures **1280 px** at a 1440 px viewport. |
| M-2 | A tile can be **dragged and thrown**; the release velocity is clamped | SKILLS-03 | Needs a live pointer and the engine stepping on the shared ticker. | `?debug=1` overlay with the box in view reads `bodies 27`; a pointer drag moves a tile's `transform`; the release velocity stays ≤ `THROW_VELOCITY_CAP_PX_S` (1200 px/s in world units). |
| M-3 | The engine chunk is requested **zero** times at 767 px, under `reducedMotion: 'reduce'`, and with `javaScriptEnabled: false` | SKILLS-04 | Network requests for a lazily-imported chunk are browser facts. | Network log per axis: **0** requests for the `pile-engine` chunk on all three axes; the static pile is rendered instead. |
| M-3b | A pressed pill dims the non-matching tiles to **40 %** and removes **no** body | SKILLS-05 | A press + a DOM-opacity write + a live body count. | Press a pill: non-matching tile roots read `opacity: 0.4`; `Composite.allBodies` / the overlay's `bodies` reads **27 before and after**; 27 tiles still present; `aria-pressed` flips to `true`; a second press restores every tile to `opacity: 1`. |
| M-4 | The static pile renders at the **seeded rest positions** with **no** interaction below 768 px — and the hint bounce still runs there | SKILLS-06, SKILLS-01 | Viewport + handler-attachment + computed-transform facts. | At 767 px: 27 tiles at their seeded `left`/`bottom`/`rotate`; the pills are operable; **no** pointer handler is attached to any tile; the engine chunk is requested 0 times; the hint's computed `transform` is a **non-`none` matrix** (the bounce runs — it is not physics, so the static-pile rows do not scope it). At 1440 px: 22 logos, 27 labels, every tile `scrollWidth ≤ clientWidth`; LLMs sits at `x 330 / y 372 / rotation −14`; the hint's `transform` is likewise non-`none`. |
| M-4c | The hidden list is present with **no JS** | SKILLS-07 | Server markup vs. hydration. | `browser.newContext({ javaScriptEnabled: false })`: 27 `<li>` present in the hidden list, 6 group headings, the box drawn. |
| M-5 | **Tap-to-highlight** delivers the pill highlight on a mobile-width device | SKILLS-06 / D-15 | A touch tap and the pill's pressed state. | At 767 px a pill tap writes the same DOM opacity on the tiles as a desktop press; no tile carries a handler. (Below 768 px the tiles are non-interactive by contract — conflict #8.) |
| M-6 | The once-per-session upward **impulse** fires exactly once and writes its flag only when it fires | SKILLS-04 / D-16 | A live exit observer + `sessionStorage`. | Scroll the box out (section above the viewport top): the pile takes one upward impulse; `sessionStorage[IMPULSE_SESSION_KEY]` is written; a second exit in the same session does **not** re-impulse; a non-physics session leaves the flag **absent**. |
| M-7 | Under **reduced motion** every surface is correct | SKILLS-01/04/05/06/07 | `matchMedia` + computed visibility are browser facts. | `page.emulateMedia({ reducedMotion: 'reduce' })`: engine-chunk requests **0**; tile count 27 with every inline `opacity: 1`; no element carries a non-zero `stroke-dashoffset`; `getPhysicsBodyCount()` reads `0`; the hint's `transform` is `none`; the `sessionStorage` impulse flag is absent. **The hint clause is read as a pair with M-4** — a `none` here is only evidence when M-4 shows a non-`none` matrix at 1440 px and 767 px, otherwise an untweened hint satisfies it vacuously. |
| M-8 | At **320 px** the section wraps with no horizontal overflow | SKILLS-01/02/03 (QUALITY-05) | A viewport fact. | `page.setViewportSize({ width: 320 })`: `document.documentElement.scrollWidth <= 320`; `getComputedStyle(document.documentElement).overflowX !== 'hidden'`; the box measures **280 px**; the pill row wraps to 3–4 rows; the eyebrow / `<h2>` / hint wrap inside `--gutter`. |
| M-9 | The pile holds **≥45 fps with 27 bodies under a 4× CPU throttle** | QUALITY-06 / criterion 8 | A CDP throttle and a live frame read. | CDP `Emulation.setCPUThrottlingRate({ rate: 4 })` + the `?debug=1` overlay's fps readout with the box in view: the readout stays **≥ 45**. **This is a main-thread-capacity claim, not a display frame rate** — the throttle slows the main thread, and the number reports how much headroom the engine's per-frame `step` leaves on it. It is deliberately **not** asserted as a rendered display FPS, which a headless/CI run cannot honestly measure. |

**Also manual-only, recorded with the read that takes it:** the box draw-in (M-1), the drag/throw (M-2),
the pill 40 % dim (M-3b), the static fallback at 767 px / reduced motion / no-JS (M-3, M-4, M-4c), the
tap-to-highlight (M-5), the once-per-session impulse (M-6), the 45 fps-under-4×-CPU-throttle read (M-9),
and the 320 px wrap (M-8).

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies (the 5-06-01 / 5-06-02 rows are the
      rendered-read + evidence tasks; their obligation is a recorded read, not a behaviour to assert)
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (the install, the `tsconfig.probe.json` `include` change, the
      three probes, the `run.cjs` append, and the two probe-pin amendments in the same commit)
- [ ] No watch-mode flags
- [ ] Feedback latency < 180 s (build-dominated — the template default of 3 s does not apply)
- [ ] `nyquist_compliant: true` set in frontmatter — **not yet: this is a draft seed.** All seven SKILLS
      ids have a planned automated assertion and the rendered half is listed under Manual-Only
      Verifications, but nothing is asserted unrun; `validate-phase` sets the flag after the tree ships.

**Approval:** pending
