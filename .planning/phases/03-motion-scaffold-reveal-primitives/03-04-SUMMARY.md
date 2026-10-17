---
phase: 03-motion-scaffold-reveal-primitives
plan: 04
subsystem: ui
tags: [gsap, scrolltrigger, react, next.js, motion, fallback-matrix, debug-overlay, probe, z-index, reflection-surface]

requires:
  - phase: 03-motion-scaffold-reveal-primitives
    plan: 01
    provides: the `MotionProvider` and its `gsap.ticker` wiring the overlay subscribes to, the token module, and the `data-reveal` marker
  - phase: 03-motion-scaffold-reveal-primitives
    plan: 03
    provides: `SplitReveal`'s `SPEC_ID_BY_VARIANT` / `SPLIT_CONFIG_BY_VARIANT` maps (the declaration surface the hero-absence clause re-asserts against) and the eleven-probe harness
provides:
  - "`src/lib/motion/fallback-matrix.ts` — `FALLBACK_AXES`, `FallbackAxis`, `FALLBACK_SYSTEMS`, `FallbackSystem`, `FallbackRow`, `FALLBACK_MATRIX`, `HERO_DISPLAY_SPLIT`, `HERO_DISPLAY_SPLIT_REASON` (all eight systems × four axes verbatim; import-free, directive-free)"
  - "`src/lib/motion/physics-registry.ts` — `getPhysicsBodyCount`, `setPhysicsBodyCount`, `PHASE_3_PHYSICS_BODY_COUNT` (the typed accessor answering 0 until Phase 5's pile engine registers)"
  - "`src/components/motion/debug-overlay.tsx` — `DebugOverlay`, the `?debug=1` instrumentation overlay with three live readouts on the documented z-90 layer"
  - "the overlay's single mount in `src/app/[locale]/layout.tsx` and the `docs/CONVENTIONS.md` (e) instrumentation-layer entry"
  - "`scripts/probe/phase-03-fallback.ts` (label `fallback`) and `scripts/probe/phase-03-debug.ts` (label `debug`)"
affects: [03-05, 04, 05, 07, 08]

actuals:
  tokens: 10400
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A cross-system declaration is typed data in a directive-free, import-free module, so the phase that audits it reads a typed statement rather than prose and the phase that owns each system registers into it without importing a provider"
    - "An instrumentation overlay reads its query flag from the window location inside an effect (never the App Router's search-params hook), so it is structurally absent from the server-rendered document and the prerendered routes are not deopted"
    - "The overlay subscribes to the ticker the phase already owns rather than starting a frame source, so the one-loop rule survives contact with its own instrumentation"
    - "A new full-viewport overlay claims its own documented layer value instead of an undocumented one, and the probe reads that value out of the layering document rather than restating it"

key-files:
  created:
    - src/lib/motion/fallback-matrix.ts
    - src/lib/motion/physics-registry.ts
    - src/components/motion/debug-overlay.tsx
    - scripts/probe/phase-03-fallback.ts
    - scripts/probe/phase-03-debug.ts
  modified:
    - src/app/[locale]/layout.tsx
    - docs/CONVENTIONS.md
    - scripts/probe/run.cjs

key-decisions:
  - "The fallback declaration carries all eight systems across all four axes verbatim, and the hero non-split fact is a declared marker (`NONE`) plus the spec's reason string — so criterion 3's hero clause is a statement the probe asserts against, not an absence that regresses silently."
  - "`FallbackRow` is `Record<FallbackAxis, string> & { system: FallbackSystem }`, so a row that leaves a fallback path undeclared does not compile; the module is import-free and directive-free, which also keeps it inside the budget's own-module clause."
  - "The physics count lives in a directive-free, import-free module rather than the client provider, so Phase 5's pile engine registers into it without importing the provider; the getter returns a plain `number` and the module-scope count is seeded from `PHASE_3_PHYSICS_BODY_COUNT`."
  - "The overlay compares the flag against the literal `'1'` (the spec's own form) and never renders any part of the query string — only the boolean outcome is used, which is what keeps the overlay from being a reflection surface."
  - "The overlay's layer is the bare-numeric `z-90` (the same mechanism the grain's `z-60` and the chrome's `z-70` use) and `docs/CONVENTIONS.md` (e) gains exactly one entry recording it as the dev-only instrumentation layer; the debug probe reads the token out of the document rather than restating it."
  - "`phase-03-fallback` requires only `@/lib/motion/physics-registry` (the one motion-layer module that is directive-free and imports nothing) and reads the fallback declaration and the split maps as text, honouring the binding constraint that no probe imports the motion layer."
  - "Both new probes were shown RED against a mutant before being trusted: a paraphrased matrix cell (`cursorSystem.reducedMotion` → \"system cursor\") failed the fallback probe by name, and `z-91` in the overlay failed the debug probe by name."

patterns-established:
  - "A probe that must exercise an import-free, directive-free module may require it in process; everything else in the motion layer is read as text, never loaded."
  - "A negative assertion that bans a technique is phrased on the invocation form (`requestAnimationFrame(`) and taken on comment-stripped text, so the doc comment the file deserves cannot turn a correct count red."

requirements-completed: [MOTION-01, MOTION-04, MOTION-07]

coverage:
  - id: D1
    description: "The fallback declaration covers all eight spec systems across all four axes, every cell equal to the spec's own value, with the hero non-split marker and reason as declared values and no hero entry in either split map"
    requirement: MOTION-04
    verification:
      - kind: unit
        ref: "`npm run probe` → `phase-03-fallback axes [\"reducedMotion\",\"mobile\",\"lowEnd\",\"noJs\"] systems [8 systems] rows 8`; hero marker \"NONE\"; RED mutant `FALLBACK-FAIL cursorSystem.reducedMotion: expected the spec's \"native cursor\", measured \"system cursor\"`"
        status: pass
    human_judgment: false
  - id: D2
    description: "The physics count is a typed accessor answering the phase's declared zero, in an import-free module, round-tripping a number and restoring the zero"
    requirement: MOTION-01
    verification:
      - kind: unit
        ref: "`phase-03-fallback physics {\"declared\":0,\"before\":0,\"roundTrip\":27,\"restored\":0}`"
        status: pass
    human_judgment: false
  - id: D3
    description: "The overlay is mounted once, layer-documented, flag-gated, accessibility-tree-removed, pointer-events disabled, and reads exactly three values from sources the phase already owns, with the search-params hook absent from src/"
    requirement: MOTION-07
    verification:
      - kind: unit
        ref: "`phase-03-debug overlay counts {\"windowSearch\":1,\"tickerAdd\":1,\"tickerRemove\":1,\"layer\":\"z-90\",\"pointerEvents\":1}`; `layout mounts 1 search-params-hook offenders 0`; RED mutant `DEBUG-FAIL the overlay must carry the documented instrumentation layer z-90 exactly once, measured 0`"
        status: pass
      - kind: manual_procedural
        ref: "playwright against `npm run dev` on :3005 — `/?debug=1` rendered `fps 227.3 → 240.0 → 238.1 | triggers 7 → 2 | bodies 0`; `/en` without the flag rendered zero overlay elements; a `javaScriptEnabled:false` context showed all five `-heading` ids with `[ sobre ]` copy and zero inline `opacity: 0`"
        status: pass
    human_judgment: false
  - id: D4
    description: "The motion-layer byte total stays within the ≤60 KB ceiling after this plan's three modules land"
    requirement: MOTION-07
    verification:
      - kind: unit
        ref: "`phase-03-budget total 60651 ceiling 61440 headroom 789 (own files 8)`"
        status: pass
    human_judgment: false

duration: 13 min
completed: 2026-10-17
status: complete

commits: 3
plan_head_before: 06247bc84fe44ebeba7d54a98c72fffe25436926
plan_head_after: dac0255f52183eb1095a416e52f4a049ed87c077
---

# Phase 3 Plan 04: Fallback Declaration, Physics Registry & Debug Overlay Summary

**The whole fallback surface declared as typed data, a physics body count the next phase registers into without a contract change, and the `?debug=1` instrumentation overlay mounted once on its own documented layer — all three bound to the approved spec by two new probes, with the runner green on thirteen.**

## Performance

- **Duration:** 13 min
- **Started:** 2026-10-17T15:05:02Z
- **Completed:** 2026-10-17T15:17:39Z
- **Tasks:** 3
- **Files modified:** 8 (5 created, 3 modified)

## Accomplishments

- `src/lib/motion/fallback-matrix.ts` declares the four fallback axes and the eight motion systems as `as const` tuples with derived unions, a `FallbackRow` type that requires every axis, and the eight-row matrix with every cell the approved spec's own wording verbatim. It is import-free and directive-free.
- The hero non-split fact ships as declared values — `HERO_DISPLAY_SPLIT` (`'NONE'`, the leading token of the spec's `split` field) and `HERO_DISPLAY_SPLIT_REASON` (the spec's reason string verbatim) — so criterion 3's hero clause is greppable as a statement. A one-line note records that `text-wrap: balance` interferes with clean splitting.
- `src/lib/motion/physics-registry.ts` ships the typed accessor behind the overlay's third readout: a `number`-returning getter, a number-accepting setter, and `PHASE_3_PHYSICS_BODY_COUNT = 0` seeding the module-scope count. Phase 5's pile engine registers into it without importing the provider.
- `src/components/motion/debug-overlay.tsx` reads the query flag from the window location inside an effect (never the App Router's search-params hook), subscribes to the provider's shared `gsap.ticker` for the fps readout, reads `ScrollTrigger.getAll().length` and `getPhysicsBodyCount()`, and renders exactly three readouts behind the flag with pointer events disabled and `aria-hidden`.
- `src/app/[locale]/layout.tsx` mounts `<DebugOverlay />` once beside the grain overlay, inside the existing providers, and stays a Server Component. `docs/CONVENTIONS.md` (e) gains exactly one entry recording the instrumentation layer as `z-90`.
- `scripts/probe/phase-03-fallback.ts` and `scripts/probe/phase-03-debug.ts` bind all of it to the spec and to the document, and `npm run probe` ends green with **thirteen** probes.

## Task Commits

Each task was committed atomically:

1. **Task 1: The fallback declaration and the typed physics-count registry** — `cfce7f3` (feat)
2. **Task 2: The `?debug=1` instrumentation overlay, mounted once, on a declared layer** — `6004235` (feat)
3. **Task 3: `phase-03-fallback` and `phase-03-debug` — bind the declaration and the overlay to what they claim** — `dac0255` (feat)

**Plan metadata:** _(the docs commit that carries this SUMMARY, STATE.md and ROADMAP.md)_

## Files Created/Modified

- `src/lib/motion/fallback-matrix.ts` — created; the axes/systems tuples, `FallbackRow`, the eight-row matrix, the hero marker and reason
- `src/lib/motion/physics-registry.ts` — created; the getter, the setter, `PHASE_3_PHYSICS_BODY_COUNT`
- `src/components/motion/debug-overlay.tsx` — created; `DebugOverlay`, `DebugReadouts`, `FPS_SAMPLE_SIZE`
- `scripts/probe/phase-03-fallback.ts` — created; directive-free, imports `node:fs`/`node:path` plus the physics registry, exports `run`
- `scripts/probe/phase-03-debug.ts` — created; directive-free, imports only `node:fs`/`node:path`, exports `run`
- `src/app/[locale]/layout.tsx` — modified; +2 lines (the import and the mount)
- `docs/CONVENTIONS.md` — modified; +1 line (the (e) instrumentation-layer entry)
- `scripts/probe/run.cjs` — modified; +2 lines (two appended `PROBES` entries; the eleven existing entries byte-unchanged)

## Verification Evidence

### The plan-level gate

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` → exit 0, no output. ✓
- `npm run lint` → `✔ No ESLint warnings or errors`. ✓
- `npm run build` → `✓ Compiled successfully`, `✓ Generating static pages (8/8)`. ✓
- `npm run probe` → `✓ all 13 probes passed` (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`, `raf`, `budget`, `props`, `primitives`, `fallback`, `debug`). ✓

### The shipped fallback matrix and the hero declaration

The probe's own output, read against `docs/mockup-spec.json` at run time:

```
phase-03-fallback axes ["reducedMotion","mobile","lowEnd","noJs"] systems ["scrollEngine","sectionHandoff","entranceSequence","textSystem","cursorSystem","dragSystem","microInteractions","dockMorph"] rows 8
phase-03-fallback hero marker "NONE" reason "the title renders as 3 pixel-aligned masked layers (base / mid / core). Splitting one layer desynchronizes the others."
```

| Figure | Value |
|---|---|
| Axes declared | 4 (`reducedMotion`, `mobile`, `lowEnd`, `noJs`) |
| Systems declared | 8 (`scrollEngine` … `dockMorph`) |
| Matrix rows | 8 — every row carries exactly the four axes |
| Cell comparison | full-text equality against the spec, per system per axis |
| Hero marker | `NONE` = the leading token of the spec's `NONE — do not SplitText the hero title` |
| Hero reason | the spec's reason string, exact-equality compared |

The matrix as shipped (all eight rows, verbatim) lives in `src/lib/motion/fallback-matrix.ts`; the two split-primitive maps are re-asserted to carry no hero entry, and the `hero.display` row's id is compared against both.

### The registry's round-trip output

```
phase-03-fallback physics {"declared":0,"before":0,"roundTrip":27,"restored":0}
```

`getPhysicsBodyCount()` answers the declared `0` before anything registers; `setPhysicsBodyCount(27)` (the spec's "27 bodies max") round-trips through the getter; the probe then restores `PHASE_3_PHYSICS_BODY_COUNT` so it leaves no process-global state behind. A text clause asserts the module-scope count is seeded from the named constant (`= PHASE_3_PHYSICS_BODY_COUNT`).

### The overlay's three data sources and its layer

```
phase-03-debug overlay counts {"windowSearch":1,"tickerAdd":1,"tickerRemove":1,"layer":"z-90","pointerEvents":1}
phase-03-debug layout mounts 1 search-params-hook offenders 0
```

| Readout | Source |
|---|---|
| fps | the shared `gsap.ticker` subscription — the frame delta it reports, averaged over `FPS_SAMPLE_SIZE` deltas |
| triggers | `ScrollTrigger.getAll().length` — the trigger registry's static accessor |
| bodies | `getPhysicsBodyCount()` — the registry stub, `0` until Phase 5 |

The layer value is read out of `docs/CONVENTIONS.md` (e), not restated: the document's single `z-\d+` token is `z-90`, and the overlay carries it exactly once. The (e) entry joins the existing bullet list:

```
- Instrumentation overlay: 90, the bare-numeric utility `z-90` (the same mechanism the grain and the chrome use). This layer is the dev-only `?debug=1` instrumentation overlay, readable only behind the query flag and never by a normal visitor. Page content must never use it.
```

### The two new probes shown RED before being trusted

```
$ sed -i "s/reducedMotion: 'native cursor'/reducedMotion: 'system cursor'/" src/lib/motion/fallback-matrix.ts
$ sed -i "s/z-90/z-91/" src/components/motion/debug-overlay.tsx
$ npm run probe
FALLBACK-FAIL cursorSystem.reducedMotion: expected the spec's "native cursor", measured "system cursor"
DEBUG-FAIL the overlay must carry the documented instrumentation layer z-90 exactly once, measured 0
✗ 2/13 probe(s) failed: fallback, debug
```

Both files reverted (`git checkout --`; `git diff` empty) and re-run:

```
fallback-ok
debug-ok
✓ all 13 probes passed
```

### The budget, re-measured after this plan's files landed

```
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 4653 (raw 11423)
phase-03-budget total 60651 ceiling 61440 headroom 789 (own files 8)
phase-03-budget external specifiers ["@gsap/react","class-variance-authority","gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
```

| Figure | Bytes |
|---|---|
| Third-party subtotal (five pinned artifacts) | 55,998 |
| Own-module total, comment-stripped (eight files) | **4,653** |
| Total | **60,651** |
| Ceiling (60 KB × 1024, parsed from the spec) | 61,440 |
| Headroom | **789** (1.28 % of the ceiling) |

**Within the ceiling — the plan's success criterion holds.** The three new modules added 1,512 gz bytes of comment-stripped code (3,141 → 4,653), and the import allowlist is unchanged (the overlay's imports are `react`, `gsap`, `gsap/ScrollTrigger`, all already on it). Headroom is now **1.28 %**, and Plan 05 is the next charge against it: the only remaining lever is the phase's own code size, since the third-party subtotal is fixed (pinned artifacts) and comments are already excluded from the measurement.

### The two manual reads (observations, not claims)

**1. `npm run dev -- --port 3005`, `/en?debug=1` — three live readouts.** Driven with Playwright at a 1280×800 viewport:

```
overlay present: true   aria-hidden: "true"   readout spans: 3 (debug-fps, debug-triggers, debug-bodies)
load            →  fps 227.3 | triggers 7 | bodies 0
after scroll to bottom (1200ms) →  fps 240.0 | triggers 2 | bodies 0
after scroll back to top (600ms) →  fps 238.1 | triggers 2 | bodies 0
```

Observation — exactly three readouts, and the overlay is `aria-hidden`. The frames-per-second figure is **live and changing** (`227.3 → 240.0 → 238.1`); the value is the headless Chromium frame rate rather than a vsync-capped 60, because a headless browser does not throttle its animation-frame source — the readout is wired to the shared ticker's own delta, not to a private clock. The trigger count is non-zero and live: **7** at load (the six split wraps and one generic wrap each create one ScrollTrigger) and **2** after a full scroll, because the `once: true` triggers kill themselves as their reveals complete — the count is a working detector, not a constant. The physics count is exactly **0**, the declared value until Phase 5 registers the pile engine.

**2. `/en` without the flag, and with JavaScript disabled.** Same browser, `/en` (no flag):

```
url: http://localhost:3005/en   overlayPresent: false   overlayCount: 0   anyDebugSlot: 0   console errors: 0
```

Then a Playwright context created with `javaScriptEnabled: false` loaded `/en`:

```
bytes: 105952   headingIds: [sobre-heading, skills-heading, projetos-heading, experiencia-heading, contato-heading]
overlayInDom: false   inlineOpacityZero: 0   sobreText: true
```

Observation — without the flag the instrumentation surface is **absent from the document** (zero overlay elements, zero `debug-` slots, zero console errors). With JavaScript disabled all five `-heading` ids and the footer copy are present in the served markup, with **zero inline `opacity: 0`**: the server renders the visible state and only the script applies the `from` state, so nothing is left hidden without JS. The one occurrence of the string `debug-overlay` in the served HTML is the client chunk map inside the RSC flight payload, not rendered output — the component itself returns `null` on the server.

## Decisions Made

- **The fallback declaration is typed data in an import-free, directive-free module.** `FallbackRow` is `Record<FallbackAxis, string> & { system: FallbackSystem }`, so a row that drops an axis does not compile; the module carries no dependency, which is also what keeps it inside the budget's own-module clause.
- **The hero non-split fact is a declared marker plus the spec's reason string**, not an omission — criterion 3's hero clause is a statement the fallback probe asserts against, and the reason is compared by exact string equality so a paraphrase fails.
- **The physics count lives outside the client provider**, so Phase 5's pile engine registers into a module about physics rather than importing the whole motion layer.
- **The overlay reads the flag from the window location inside an effect**, compares it against the literal `'1'`, and renders only the three derived readouts — no part of the query string reaches the DOM.
- **The overlay subscribes to the shared ticker** rather than starting a frame source, so the phase's one-loop rule survives its own instrumentation.
- **The layer is `z-90`** — the bare-numeric mechanism the grain (`z-60`) and the chrome (`z-70`) already use — recorded once in `docs/CONVENTIONS.md` (e) and read out of that document by the debug probe.
- **`phase-03-fallback` requires only the physics registry.** The fallback declaration and the split maps are read as text; the plan's binding constraint ("no probe may import the motion layer") is honoured, with the one exception the plan itself carves out for the import-free registry.

## Deviations from Plan

None — the plan executed exactly as written. Both new probes were shown RED against a mutant before being trusted (the plan's Phase 2/3 precedent), and both reverted cleanly.

### Carried risk (recorded, not a finding)

- The motion-layer budget headroom is **789 bytes (1.28 %)** after this plan, down from 2,301 bytes after Plan 03. Plan 05 is the next and last charge against the ceiling. The three modules here were kept import-free and minimal, and the comment-stripped normalisation already excludes doc comments; the only lever left is the phase's own code size, because the third-party subtotal is fixed. Recorded as a **carried risk for Plan 05**, not a finding against this plan — the total stays within the ceiling.

## Issues Encountered

- The budget probe reads the working-tree files, so the measurement is sensitive to line-ending normalisation: the same committed content measured `4,601` own-normalised bytes immediately after the Task 2 commit and `4,653` after a `git checkout` re-materialised the files with CRLF. Both readings are well within the ceiling; the difference is recorded so a later reader does not mistake it for a code change.
- `.planning/milestone.lock` was already untracked in the working tree before this plan started and is untouched by it. `.planning/STATE.md` likewise carried a pre-existing working-tree modification, which this plan's metadata commit supersedes.

## Known Stubs

None. The physics registry is a **deliberate typed stub returning 0** — by design, not a gap: Phase 5's pile engine registers the real count into it without a contract change, and the debug probe asserts the declared zero by execution. The fallback matrix declares all eight systems while this phase implements one; the other six are implemented by the phases that own them (the pile, entrance, cursor, handoff, micro-interaction and header phases) and are declared here so the accessibility-and-hardening phase audits against something rather than inventing it. Nothing awaits a data source it does not already have.

## Threat Flags

None beyond the plan's register. T-3-11 (reflective injection) is mitigated by comparing the flag to the literal and rendering only the boolean's three derived readouts; T-3-12 (information disclosure) by the three independent controls (the flag gate, `aria-hidden`, and the effect-based read that keeps the readouts out of the server document); T-3-13 (a second frame source) by subscribing to the existing ticker with zero hand-rolled frame sources, asserted; T-3-14 (declaration drift) by the per-cell full-text comparison against the spec at run time. No new network endpoint, auth path, file-access pattern or schema change.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The declaration surface is settled: `FALLBACK_MATRIX`, `HERO_DISPLAY_SPLIT` and `HERO_DISPLAY_SPLIT_REASON` are the contract the accessibility-and-hardening phase audits against, and `getPhysicsBodyCount`/`setPhysicsBodyCount` are what Phase 5's pile engine registers into.
- `npm run probe` is green on **thirteen** probes; Plan 05 must **append** to `run.cjs`'s `PROBES` array, never replace it.
- The overlay is the live detector for Pitfall 2's double-creation failure (its trigger count) and reports the physics count now, as criterion 5 requires.
- Carried risk: motion-layer headroom is **789 bytes** against the 61,440-byte ceiling. Plan 05's files are the next charge against it.
- No blockers.

---
*Phase: 03-motion-scaffold-reveal-primitives*
*Completed: 2026-10-17*

## Self-Check: PASSED

- Created files on disk: `src/lib/motion/fallback-matrix.ts`, `src/lib/motion/physics-registry.ts`, `src/components/motion/debug-overlay.tsx`, `scripts/probe/phase-03-fallback.ts`, `scripts/probe/phase-03-debug.ts`, `.planning/phases/03-motion-scaffold-reveal-primitives/03-04-SUMMARY.md` — all FOUND.
- Modified files on disk: `src/app/[locale]/layout.tsx`, `docs/CONVENTIONS.md`, `scripts/probe/run.cjs` — all FOUND.
- Task commits reachable from HEAD: `cfce7f3`, `6004235`, `dac0255` — all FOUND.
- Measured commit count for this plan: `git rev-list --count 06247bc..HEAD` → **3**. This SUMMARY's own metadata commit lands after the recorded `plan_head_after` by design.
- Plan-level gate re-run after the last commit: `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx tsc -p tsconfig.probe.json`, `npm run probe` → all green, `✓ all 13 probes passed`.
