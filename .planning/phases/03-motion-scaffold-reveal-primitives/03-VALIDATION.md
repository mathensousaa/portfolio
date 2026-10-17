---
phase: "3"
slug: "motion-scaffold-reveal-primitives"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-17"
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State A (seeded):** `plan-phase` has not yet run for Phase 3 — `.planning/ROADMAP.md` still reads
> "Plans: TBD" and no `03-PLAN.md` exists in this directory. Every value below is therefore taken
> from `03-RESEARCH.md` §Validation Architecture (read, not invented), and the Per-Task Verification
> Map is keyed by **that section's requirement/behaviour rows** rather than by plan/task IDs, which
> cannot be known before the plans exist. Re-key each row to `3-PP-TT` when `plan-phase 3` writes
> them; the rows themselves should not change.

**Phase goal** (`.planning/ROADMAP.md`): *One scroll engine, one RAF loop, one five-name ease library
and one family of reveal primitives power the whole site — with reduced-motion honoured from the
first tween.*

**Requirements:** MOTION-01, MOTION-04, MOTION-07.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **None installed — and none should be installed.** The phase's executable evidence is the project's already-committed CommonJS probe harness: probes are authored as `scripts/probe/phase-03-*.ts`, compiled by `tsc -p tsconfig.probe.json` into `.next/gsd-probe`, and run by `scripts/probe/run.cjs` via `npm run probe`, which spawns one Node child per probe with a `Module._resolveFilename` shim mapping `@/x` → `<out>/src/x`. There is no jest, no vitest and no jsdom. |
| **Config file** | `tsconfig.probe.json` (probe program — `include: ["scripts/probe/**/*.ts"]`, `module: "commonjs"`, `outDir: ".next/gsd-probe"`, `paths: "@/*" → "./src/*"`, `resolveJsonModule: true`, `jsx: react-jsx`) + `scripts/probe/run.cjs` (the runner and its `PROBES` array) |
| **Quick run command** | `npm run probe` |
| **Full suite command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npm run probe` |
| **Estimated runtime** | ~90–180 s for the full suite (build-dominated; Phase 3 adds one `pnpm add` re-install to the first run only). ~20–40 s for the quick command once `.next` is warm. |
| **Ordering rule (binding, not cosmetic)** | Clear `.next` **first**, then `tsc` → `lint` → `build` → probe compile → `npm run probe`. `next build` wipes `.next/gsd-probe`; both `next build` and `npx tsc --noEmit` are non-deterministic against a stale `.next` in this environment (`.planning/WINDOWS.md` #5). This ordering is the repository's established clean-build order and must be used verbatim. |
| **Resolution modes** | Phase 2 split the suite into two processes (`--conditions=react-server` for probes whose import chain reaches `server-only`; no condition for `phase-02-boundary`). Phase 3's probes are **text/artifact-only and never load the motion layer**, so the split is inherited unchanged; `run.cjs` must still record a `conditions` value per new probe (research: "choose and record the `conditions` value per probe"). |

**Probe inventory (all 7 green, must not regress):** `phase-02-tracer`, `phase-02-career`,
`phase-02-presentation`, `phase-02-content`, `phase-02-criteria`, `phase-02-failure`,
`phase-02-boundary`. Phase 3 **adds** to this set; it never replaces it. `npm run probe` (unchanged)
is the regression assertion for MOTION-01's "existing suite stays green" row.

### Budget measurement design — the ≤60 KB gzip assertion (the hardest verification problem, and the reason the probe exists)

The locked decision says "a built-chunk gzip assertion". This session established that a
**whole-chunk** gzip assertion is not available, and must not be used:

- `.next/static/chunks/` carries **no source maps** (`find … -name '*.js.map' | wc -l` → 0), so
  per-module bytes cannot be attributed from the build output.
- The chunks that contain gsap also contain React and everything else. Measured:
  `0b0944fb-*.js` = 51,354 B raw / **19,582 B gz**; `729-*.js` = 59,398 B raw / **21,457 B gz**.
  Gzipping a whole chunk would charge unrelated libraries to the motion budget — a **false failure
  on correct code**, which is worse than having no assertion.

**Recommended method (deterministic, Node-only, re-runnable from a clean clone):**

```text
budgetBytes = gzip9( lenis/dist/lenis.min.js )
            + gzip9( gsap/dist/gsap.min.js )
            + gzip9( gsap/dist/ScrollTrigger.min.js )
            + gzip9( gsap/dist/SplitText.min.js )
            + gzip9( @gsap/react/dist/index.js )
            + gzip9( concat of every file under src/lib/motion/ , src/components/motion/ ,
                     src/providers/motion-provider.tsx )

assert budgetBytes <= 60 * 1024
```

Use Node's `zlib.gzipSync` with a **fixed compression level** (no external `gzip` binary in the
probe) so the number is reproducible. Pair it, per CONVENTIONS (f), with the **source assertion**
that the motion layer's third-party import set is exactly the declared allowlist:

```text
allowlist = lenis | gsap | gsap/ScrollTrigger | gsap/SplitText | @gsap/react
          | react | class-variance-authority

scope = the specifiers the motion layer's OWN source declares — every import / export-from /
        dynamic-import() specifier in the files under
        src/providers/motion-provider.tsx + src/components/motion/** + src/lib/motion/** —
        excluding relative paths, the @/ alias, and node_modules' own sources

assert scope is a SUBSET of allowlist
```

> The last two entries are **pre-existing** dependencies, not new ones: the provider's mandated
> store-subscription + effect implementation imports `react`, and the locked decision plus
> CONVENTIONS (a) require `cva` for `SplitReveal`'s closed variant set. An allowlist without them is
> red on the correct implementation. The `scope` line is part of the clause rather than a footnote: a
> transitive walk into `node_modules` would traverse React's internals and stop measuring the motion
> layer's own declarations.

That pairing is what makes the sum *mean* "the motion layer's bytes": the first clause bounds the
number, the second bounds what the number covers. **Ship it as its own plan task** — deferring it
makes A2 (the residual ~5.4 KB) an end-of-phase surprise instead of a mid-phase correction.

**Honest bound to state in the plan:** the method measures the *published* artifacts, not the
bundler's output (assumption A1). State that as the assertion's declared scope; never present the
number as the shipped bundle size.

**Probe constraints (binding):**

- **No probe may `import` the motion layer.** Probes are CommonJS-compiled and text/artifact-only:
  they read `src/**` as text and read dependency artifacts from `node_modules` — they never load
  Lenis, GSAP, React or the provider. This keeps the assertions deterministic and independent of the
  browser and of `next build`.
- **The naive negative grep for animated properties must exclude a legitimate match.** The
  `width|height|top|left` absence check would flag the ScrollTrigger start string `"top 82%, once"`
  in `src/lib/motion/tokens.ts` — a trigger position, not an animated property. The research prefers
  the **allowlist-extraction form of Pitfall 8** over a bare negative grep precisely to avoid this
  class of false positive; if a bare grep is kept anywhere, it must be scoped to exclude `tokens.ts`
  (or that literal).
- **Mutant-test both artifact assertions before trusting them.** `phase-03-budget` must be shown
  **RED** against a mutant (a sixth import, or a second registered plugin) and `phase-03-props`
  **RED** against a mutant (`width: '50%'` in a tween config), with the RED output captured in the
  plan's SUMMARY (Phase 2 plan 02-07 precedent: "showed each new rendered assertion RED against the
  unfixed component before the fix landed").
- **Do not install a test framework.** No `jest`, `vitest`, `jsdom` or `@next/bundle-analyzer`. The
  no-install posture is the phase's supply-chain control; `lenis` is the *only* new dependency, and
  it enters through the allowlist asserted above.
- **Expectations are read, not transcribed.** Any probe asserting a value the plan also changes must
  read it from `docs/mockup-spec.json` at run time (Phase 2 precedent: "expectations read from the
  spec JSON, not transcribed").
- **Occurrence counts are taken on comment-stripped text.** Any assertion that counts a call site, a
  directive or a utility must strip block and line comments before counting, and any negative check
  that bans a technique must be phrased on the **invocation form** rather than the bare name. The
  phase mandates comments by name (the split primitive's hero-rule reason, the provider's wiring note),
  and a bare line count over the raw file is red on the correct implementation: measured on a fixture
  that documents itself, a count of one becomes 2 for the engine construction, 2 for the ticker
  subscription and 3 for the lag-smoothing property. This binds the shell chains in Plans 01, 03 and 04
  as well as the probes.
- **A lag-smoothing clause counts the disable form.** The cleanup restores the ticker's documented
  defaults with a second, differently-shaped call, so `lagSmoothing(0)` is what "exactly one" applies
  to; a bare count of the property name is red on the correct provider.
- **A mask comparison uses the phrase's leading token.** The spec's only mask-bearing row is
  `lines (overflow hidden wrapper per line)`; the parenthetical describes the wrapper, so the shipped
  mask value is `lines`. A full-phrase comparison is red on the correct implementation, and the type
  phrase is normalised to the plugin's comma form by splitting on the plus sign, trimming and joining
  with a comma.

---

## Sampling Rate

- **After every task commit:** `npm run probe`
- **After every plan wave:** the full suite command above — `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npm run probe`
- **Before `/gsd-verify-work`:** the full suite must be green, with the rendered criteria recorded as
  evidence (command + observation) rather than asserted from a SUMMARY
- **Max feedback latency:** ~180 s (build-dominated)
- **Ordering rule (recorded, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` →
  probe compile → `npm run probe`. `next build` wipes `.next/gsd-probe`, and both `next build` and
  `npx tsc --noEmit` are non-deterministic against a stale `.next` in this environment
  (`.planning/WINDOWS.md` #5).

---

## Per-Task Verification Map

*Keyed by the research's requirement/behaviour rows (`R-01`…`R-17`) because `03-PLAN.md` does not yet
exist — ROADMAP says "Plans: TBD". Re-key to `3-PP-TT` at `plan-phase 3`; the expected shape is 4–6
plans of 2–3 tasks, which is why the two artifact assertions below are each called out as a
standalone task. Threat Ref names the Security Domain pattern in `03-RESEARCH.md` because this phase
has no seeded `T-3-NN` register; `—` means no applicable pattern.*

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| R-01 | TBD | TBD | MOTION-01 (c1) | — | N/A (structural): exactly one RAF loop, so no second ticker can drift the page | unit (source) | `npm run probe` → `phase-03-raf`, every count taken on **comment-stripped** text (block and line comments removed first, so a doc comment that names a call site cannot inflate a count): `grep -c 'gsap.ticker.add' src/providers/motion-provider.tsx` == 1; `grep -c 'lagSmoothing(0)' …` == 1 — the **disable** form only, because the cleanup restores the ticker's documented defaults with a second, differently-shaped call, so a bare count of the property name is red on the correct implementation; `grep -c 'new Lenis' …` == 1; `grep -c 'lenis.raf(' …` == 1; `grep -rnE 'requestAnimationFrame\(|autoRaf: true' src/` == 0 — phrased on the invocation form, not the bare name | ❌ W0 | ⬜ pending |
| R-02 | TBD | TBD | MOTION-01 (c1) | DoS (unbounded triggers) | N/A: Lenis drives ScrollTrigger, never the reverse — `lenis.on('scroll', ScrollTrigger.update)` and **no** `scrollerProxy` | unit (source) | same probe: `grep -c "lenis.on('scroll', ScrollTrigger.update)"` == 1; `grep -c 'scrollerProxy' src/` == 0 | ❌ W0 | ⬜ pending |
| R-03 | TBD | TBD | MOTION-01 (c2) | — | Reduced motion **destroys** Lenis (no smoothing left running for a reduced-motion visitor) | unit (source) | same probe: `grep -c 'lenis.destroy()' …` == 1 **and** the call is inside the `reducedMotion` branch (assert by proximity/extraction, not a bare grep) | ❌ W0 | ⬜ pending |
| R-04 | TBD | TBD | MOTION-01 (c2) | — | The OS toggle applies live and the subscription is torn down (no leaked `matchMedia` listener) | unit (source) | same probe: `grep -c "addEventListener('change'"` ≥ 1 and `grep -c "removeEventListener('change'"` ≥ 1, in the reduced-motion hook | ❌ W0 | ⬜ pending |
| R-05 | TBD | TBD | MOTION-01 (c1) | — | N/A (rendered): a demo reveal animates in lockstep with scroll, no jitter / double-tick / lag spike | manual + headless | `npm run build && npm start` then a headless read at `?debug=1` of `active ScrollTriggers` after one full scroll pass; **plus** the same read against `npm run dev` (Strict Mode double-invokes — criterion 1's double-tick failure is dev-only) | ⚠️ manual/headless | ⬜ pending |
| R-06 | TBD | TBD | MOTION-01 (c2) | Info Disclosure (nothing hidden behind motion) | N/A: under `reduce` nothing is left hidden and the toggle applies without reload | manual + headless | headless read with `page.emulateMedia` and `reducedMotion: 'reduce'`: `<html>` class contains **no** `lenis` token, `window.lenis` is `undefined`, all 7 shell headings have non-zero `getBoundingClientRect().height`; then toggle to `no-preference` and back with no reload | ⚠️ manual/headless | ⬜ pending |
| R-07 | TBD | TBD | MOTION-04 (c3) | — | N/A: the `variant` union is closed — exactly the spec's five ids (`heading`, `serifAccent`, `paragraph`, `eyebrow`, `timelineEntry`) and nothing else | unit (source) | `npm run probe` → `phase-03-primitives`: the `cva` variant key set equals the declared list (extract + set-compare, not grep) | ❌ W0 | ⬜ pending |
| R-08 | TBD | TBD | MOTION-04 (c3) | — | N/A: every variant maps to its spec `type`/`mask`/`ease` (esp. `heading` = `'lines,chars'` + `mask: 'lines'`, `paragraph` = `'lines'`, `eyebrow` = `'chars'`; the two rows that declare no split declare none) | unit (source) | same probe: the spec-id map's value set equals the rows derived from the spec by two documented predicates — every `textSystem.primitives` row minus the row whose `split` is the non-split marker, minus the row declaring an alternative implementation `tool` — and each variant's `type`/`mask` is compared against `docs/mockup-spec.json` read at run time, per-variant and only where the spec row supplies the field. Two normalisations are part of the clause and are stated in the probe header: the **type** by splitting the spec's spaced phrase on the plus sign, trimming and joining with a comma (so `lines + chars` equals `lines,chars`), and the **mask** on the phrase's **leading token**, because the spec's only mask-bearing row is `lines (overflow hidden wrapper per line)` and its parenthetical describes the wrapper rather than a mask value — a full-phrase comparison is red on the correct implementation | ❌ W0 | ⬜ pending |
| R-09 | TBD | TBD | MOTION-04 (c3) | DoS (unbounded SplitText) | N/A: `autoSplit: true` and `onSplit` both present at the single `SplitText.create` call site, and `onSplit` **returns** its tween | unit (source) | same probe, on **comment-stripped** text: exactly one text-splitting call site across `src/` — a walk over every `.ts`/`.tsx` file, comments stripped before counting, naming each offending file and its count, so the mandated hero-rule reason comment cannot turn a correct count of one into two; `autoSplit` enabled at that site; `onSplit` present; and the callback returns its animation, where the returned value may be an inline animation call or a named binding | ❌ W0 | ⬜ pending |
| R-10 | TBD | TBD | MOTION-04 (c3) | — | N/A: the hero title is never split — declared as a fact and proven by a file-scoped absence | unit (source) | same probe: the declaration surface carries the `hero.display` row with its `split: 'NONE'` marker and its reason string; **and** `grep -c 'SplitReveal\|SplitText' src/components/sections/hero.tsx` == 0 | ❌ W0 | ⬜ pending |
| R-11 | TBD | TBD | MOTION-07 (c6) | DoS (bundle growth past budget) | N/A (structural): the motion layer's bytes ≤ 60 KB gz on a low-end device, measured by the declared method, with the import allowlist asserted | unit (artifact + source) | `npm run probe` → `phase-03-budget` (see Budget measurement design). Must be shown **RED** against a mutant — a sixth import or a second registered plugin — before it is trusted | ❌ W0 | ⬜ pending |
| R-12 | TBD | TBD | MOTION-07 (c6) | — | N/A (structural): no tween animates `width` / `height` / `top` / `left`. Exclusion recorded: the trigger string `"top 82%, once"` in `src/lib/motion/tokens.ts` is **not** an animated property and must not trip the check | unit (source) | `npm run probe` → `phase-03-props`: the allowlist-extraction form of Pitfall 8 (preferred), not a bare negative grep. Must be shown **RED** against a mutant (`width: '50%'` in a tween config) | ❌ W0 | ⬜ pending |
| R-13 | TBD | TBD | MOTION-07 (c7) | — | N/A: every ScrollTrigger carries `invalidateOnRefresh: true` and **none** carries `invalidateOnRefresh: false` | unit (source) | same probe: zero occurrences of `invalidateOnRefresh: false` across `src/`; and every `scrollTrigger:` config literal includes `invalidateOnRefresh: true` | ❌ W0 | ⬜ pending |
| R-14 | TBD | TBD | MOTION-07 (c7) | — | N/A: refresh after fonts and images, so no reveal measures stale type/asset dimensions | unit (source) | same probe: `grep -c 'document.fonts.ready' src/providers/motion-provider.tsx` == 1; `grep -c 'ScrollTrigger.refresh()' …` ≥ 1; an image-load refresh path exists (assert the documented shape the plan chooses) | ❌ W0 | ⬜ pending |
| R-15 | TBD | TBD | MOTION-07 (c5) | Info Disclosure (debug surface reaching a visitor) | The overlay is flag-gated, `aria-hidden`, and read in `useEffect` so it is never in the SSR HTML; nothing derived from the URL is rendered — the flag is compared, not echoed | unit (source) + manual | `npm run probe`: the overlay reads `window.location.search` (never the App Router's search-params hook) and renders exactly the three readouts; the search-params hook appears **zero** times across `src/`, counted on comment-stripped text so a comment that names the hook it deliberately avoids cannot trip the check. Manual: `/?debug=1` shows three live values; `/` shows no overlay in the DOM | ❌ W0 | ⬜ pending |
| R-16 | TBD | TBD | MOTION-01 / MOTION-04 | — | N/A: the fallback matrix is a **typed declaration** covering all 8 systems × 4 fallback axes — a visitor on any fallback path is a declared case, not an accident | unit (source) | `npm run probe` → `phase-03-fallback`: the declared system key set equals the 8 spec systems and every row has all four axes non-empty; compared against `fallbackMatrix` **read from the spec JSON** | ❌ W0 | ⬜ pending |
| R-17 | TBD | TBD | MOTION-01 (regression) | — | N/A: the existing 7 Phase 2 probes stay green — Phase 3 adds coverage, it does not trade it away | integration | `npm run probe` (unchanged suite) | ✅ exists | ⬜ pending |
| R-18 | TBD | TBD | MOTION-01 (c4) | — | N/A: the ease registry is closed — exactly the spec's five names and nothing else, and a CSS form only on the entries the spec gives one | unit (source) | `npm run probe` → `phase-03-raf`: the registry's key set is set-equal to the keys of `interactionArchitecture.eases` read at run time (the spec's own `$`-prefixed comment key excluded), and the set of registry entries carrying a CSS form equals the spec's own CSS-bearing entry set | ❌ W0 | ⬜ pending |
| Q-01 | TBD | TBD | QUALITY-03 | — | N/A: strict TS and lint clean with the new modules (husky runs both) | static | `npx tsc --noEmit && npm run lint` | ✅ exists | ⬜ pending |
| Q-02 | TBD | TBD | QUALITY-01 | — | N/A: no new file under `src/components/ui/`; the shadcn registry stays resolvable | static | `git status --porcelain src/components/ui/ \| wc -l` == 0; `npx shadcn@latest add` still resolves (Phase 1's criterion 7 check) | ✅ pattern exists | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Tasks audited:** none — this file is **State A (seeded)**, written before `plan-phase 3`. Nothing
above is marked green: no probe is written yet, so every `❌ W0` row is pending Wave 0 by
construction, and the two `✅ exists` rows assert only the *existing* gates.

---

## Requirement → assertion map

| Req ID | Behavior the requirement demands | Test Type | Automated assertion (to be written in Wave 0) | Verdict |
|--------|----------------------------------|-----------|------------------------------------------------|---------|
| MOTION-01 | Lenis and the GSAP ticker share **one** RAF loop; reduced motion destroys Lenis and falls back to native scroll, applied live without a reload | unit (source) | `npm run probe` → `phase-03-raf`, asserting on text, with every count taken on **comment-stripped** text: exactly one `gsap.ticker.add` call site and one lag-smoothing **disable** call (`lagSmoothing(0)` — the cleanup's restore of the ticker's documented defaults is a second, differently-shaped call and is deliberately not counted); exactly one `new Lenis` and one `lenis.raf(` inside the ticker callback; zero `requestAnimationFrame(` invocations and zero `autoRaf: true` under `src/` (phrased on the invocation form, not the bare name); one `lenis.on('scroll', ScrollTrigger.update)` and zero `scrollerProxy`; one `lenis.destroy()` **inside** the reduced-motion branch; paired `addEventListener('change'` / `removeEventListener('change'` in the reduced-motion hook; **and** the ease registry's key set set-equal to the names read from `interactionArchitecture.eases` at run time — criterion 4's closed five-name library, with a CSS form only on the entries the spec gives one | ⬜ pending (blocked on Wave 0 probe `phase-03-raf`) |
| MOTION-04 | SplitText reveal primitives cover heading lines+chars, the serif italic accent, paragraph lines and eyebrow chars; the hero title is **never** split | unit (source) | `npm run probe` → `phase-03-primitives`, asserting: the `cva` variant key set is set-equal to the five spec ids; the spec-id map's value set equals the rows derived from `textSystem.primitives` by two documented predicates (drop the non-split-marker row, drop the row naming an alternative implementation `tool`), compared against `docs/mockup-spec.json` read at run time; each variant's `type`/`mask` compared per-variant and only where the spec row supplies the field, under two normalisations stated in the probe header — the type by splitting the spec's spaced phrase on the plus sign, trimming and joining with a comma, and the mask on the phrase's **leading token**, since the spec's only mask phrase carries a parenthetical description of the wrapper; exactly one `SplitText.create` with `autoSplit: true` and an `onSplit` that returns its tween; the `hero.display` row carries `split: 'NONE'` with its reason string **and** `grep -c 'SplitReveal\|SplitText' src/components/sections/hero.tsx` == 0 (a file-scoped absence on the untouched hero file, which is sound: the split primitive's mandated hero-rule reason comment lives in the primitive, never in the hero) | ⬜ pending (blocked on Wave 0 probe `phase-03-primitives`) |
| MOTION-07 | The ≤60 KB motion budget is enforced, no tween animates `width`/`height`/`top`/`left`, triggers refresh after fonts+images, none uses `invalidateOnRefresh: false`, and `?debug=1` overlays live fps + active ScrollTriggers + physics body count | unit (artifact + source) | `npm run probe` → `phase-03-budget` (pinned-artifact gzip sum via `zlib.gzipSync` ≤ `60 * 1024`, paired with the import-allowlist subset assertion) + `phase-03-props` (animated-property allowlist) + the `invalidateOnRefresh` / `document.fonts.ready` / `ScrollTrigger.refresh()` source assertions + the `?debug=1` overlay assertion (`window.location.search` read in an effect, three readouts, zero search-params-hook uses across `src/` counted on comment-stripped text). Every one of these must be shown RED against a mutant before it is trusted | ⬜ pending (blocked on Wave 0 probes `phase-03-budget` / `phase-03-props`) |

---

## Wave 0 Requirements

Wave 0 for this phase is **small but load-bearing**: nothing about the framework is missing — what is
missing is the probe surface and the modules it asserts against.

- [ ] `scripts/probe/phase-03-raf.ts` — the single-loop / `lenis.destroy()` / `matchMedia`-subscription assertions (MOTION-01, criteria 1–2)
- [ ] `scripts/probe/phase-03-primitives.ts` — the variant union, the spec-mapping comparison, `autoSplit`/`onSplit`, and the hero-title absence (MOTION-04, criterion 3)
- [ ] `scripts/probe/phase-03-budget.ts` — the artifact-sum gzip assertion plus the import-allowlist assertion (MOTION-07, criterion 6). This is the phase's hardest verification problem and is its own plan task.
- [ ] `scripts/probe/phase-03-props.ts` — the animated-property allowlist, excluding the legitimate `"top 82%, once"` trigger string in `src/lib/motion/tokens.ts` (MOTION-07, criterion 6). May be folded into `phase-03-budget.ts`.
- [ ] `scripts/probe/phase-03-fallback.ts` — the declared fallback-matrix shape read against the spec (criterion 3's declaration half)
- [ ] `scripts/probe/run.cjs` — **extend the existing `PROBES` array** (the locked decision names the existing harness); choose and record the `conditions` value per probe
- [ ] `tsconfig.probe.json` — already present and sufficient (CommonJS, `@/*` paths, `resolveJsonModule`, `outDir: .next/gsd-probe`); confirm it needs no change rather than editing it
- [ ] **Mutant tests** for `phase-03-budget` (sixth import / second plugin) and `phase-03-props` (`width: '50%'` in a tween config), with the RED output captured in the plan SUMMARY (Phase 2 plan 02-07 precedent)
- [ ] The **pinned `lenis` dependency** (exact name from the registry, `postinstall: null` re-verified at install time) — the artifact sum cannot be computed without it
- [ ] **No framework install.** Do not add `jest`, `vitest`, `jsdom` or `@next/bundle-analyzer`. The no-install posture is the phase's supply-chain control; `lenis` is the only new dependency.
- [ ] Any probe asserting a value the plan also changes must state the source boundary: expectations read from `docs/mockup-spec.json` at run time, never transcribed (Phase 2 precedent)

*No `tests/conftest.py` analogue, no shared fixtures, no framework install: the existing probe
harness is extended, not replaced.*

---

## Manual-Only Verifications

These are the criteria no Node probe can carry. Per Phase 2's precedent (plan 02-05 performed
"headless-browser reads … against `npm run dev`"), they are recorded as evidence in the plan's
SUMMARY with the exact command and observation — **not asserted**.

| # | Criterion | Requirement | Why it is not probeable | How to record it |
|---|-----------|-------------|-------------------------|------------------|
| M1 | 1 — "no jitter, double-tick or lag spike" | MOTION-01 | A frame-timing property of a live browser. With no browser, `gsap.ticker` has no callbacks and no clock. | Headless read against **both** `npm run dev` (Strict Mode: the double-tick case) and `npm run build && npm start` (production). Observation: `/?debug=1` → `active ScrollTriggers` after a full page scroll, and fps stability. |
| M2 | 2 — "every reveal appears instantly with nothing left hidden … toggling applies without a reload" | MOTION-01 | `matchMedia` and visibility are browser facts. | Headless read with `page.emulateMedia` and `reducedMotion: 'reduce'`: no `lenis` class on `<html>`, `window.lenis === undefined`, every shell heading has height > 0; then toggle to `no-preference` and back with no reload and re-assert. A **no-JS** read (JS disabled) must also show all 7 headings legible. |
| M3 | 1 — "a demo reveal animates in lockstep with scroll" | MOTION-01 | Requires a real scroll. | Headless read: scroll a known offset, sample the reveal target's `transform` at two points, assert monotonic progress. |
| M4 | 5 — the overlay's live values | MOTION-07 | Requires a live ticker. | Headless read of `/?debug=1`: three readouts present, fps in a plausible range, trigger count non-zero after scroll, physics count exactly `0`. |
| M5 | A5 — reveal not left hidden on a deep-linked / restored scroll position | MOTION-01 | Precisely the assumption flagged `[ASSUMED]`. | Headless read: load the page, scroll to the bottom, reload with scroll restoration, assert the last shell's reveal is in its `to` state. **This is the check that would falsify A5** — if it fails, criterion 2's `once: true` triggers need a start-position guard. |
| M6 | `lenis/dist/lenis.css` necessity (A7) | MOTION-01 | Stylesheet behaviour under Lenis's classes. | Load `/?debug=1`, confirm `html` carries `lenis` (with `no-preference`) and page height/scroll works with `min-h-svh` shells. |

*Every automated criterion above is carried by the probe rows; M1–M6 are the residue that only a
browser can settle, and they are closed by `/gsd-verify-work 3`.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 180s (build dominated — the template default of 3s does not apply here)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set yet: this file is draft.** All three
      requirement IDs (MOTION-01, MOTION-04, MOTION-07) have a designed automated assertion, but
      Wave 0 has not run and no probe exists; 6 criteria (M1–M6) are rendered/browser-only by
      construction

**Approval:** pending
