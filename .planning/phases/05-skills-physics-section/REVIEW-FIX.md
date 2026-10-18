---
phase: 05-skills-physics-section
fixed_at: 2026-10-18T00:00:00Z
review_path: .planning/phases/05-skills-physics-section/REVIEW.md
iteration: 1
findings_in_scope: 9
fixed: 9
skipped: 0
status: all_fixed
---

# Phase 5: Code Review Fix Report

**Fixed at:** 2026-10-18
**Source review:** `.planning/phases/05-skills-physics-section/REVIEW.md` (`status: findings`, 1 critical / 4 warnings / 4 info)
**Iteration:** 1

**Summary:**

- Findings in scope: **9** (all of them — `fix_scope` was critical + warnings + local/safe info)
- Fixed: **9**
- Skipped: **0**

**Where the gates ran.** `workflow.use_worktrees` is `false` in `.planning/config.json`, so — per the documented opt-out — no worktree was created and every edit, commit and gate ran **in the main checkout** (`wt="."`). The numbers below are reproducible from this tree.

**The gate, after every single fix** (the canonical chain, in order):

```console
$ rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
✔ No ESLint warnings or errors
 ✓ Compiled successfully
 ✓ Generating static pages (8/8)
phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)
✓ all 20 probes passed
```

**Baseline vs observed budget** — the assertion is baseline-relative (`.planning/phases/05-skills-physics-section/05-budget-baseline.txt`):

| | Line |
|---|---|
| Baseline | `phase-03-budget total 61355 ceiling 61440 headroom 85` |
| Observed at the final gate | `phase-03-budget total 61355 ceiling 61440 headroom 85` |

**Equal — unmoved.** Every file the fixes touch is in `src/components/skills/` (uncharged) or `scripts/probe/`, so the byte line could not move. The ceiling was never widened, no artifact was removed, no probe was loosened. `own files 8` and the closed seven-specifier set are unchanged. (Note, for honesty: the route's own First Load JS for `/[locale]` moved `37.1 kB → 37.3 kB` — the pointer-capture and grab-resolver code lands in the **section's** bundle, which the motion budget does not charge. The byte line is unaffected.)

## Fixed Issues

### CR-01: A drag released outside the box is never released

**Files modified:** `src/components/skills/gravity-box.tsx`
**Commit:** `b1a3b09`
**Applied fix:** `onPointerDown` now calls `box.setPointerCapture(event.pointerId)` on grab, so `pointerup`/`pointercancel` are routed back to the box wherever the release lands (a mouse pointer gets no implicit capture — that is touch/pen only). The release path therefore always runs: `mouse.button = -1`, the `MouseConstraint` detaches, `clampReleaseVelocities` runs, and the grabbed tile returns to `TILE_Z.rest`. The browser drops the capture on `pointerup` itself, so no explicit release is owed. The leaf's drag docstring records the mechanism.

**Rendered read — a drag released OUTSIDE the box** (`.playwright-mcp/gsd-cr01-release-outside.cjs`, production build, `next start --port 3555`, 1440×900):

```console
$ node .playwright-mcp/gsd-cr01-release-outside.cjs http://localhost:3555
{
  "hydration": { "debugOverlay": true, "visitedFlag": "true" },
  "boxTopAfterScroll": 300,
  "bodiesBefore": 27,
  "bodiesAfter": 27,
  "target": { "key": "graphql", "x": 1285, "y": 754, "boxLeft": 72, "boxTop": 300 },
  "pointerReleasedOutside": true,
  "duringDrag": { "zIndex": "2", "transform": "translate3d(-17.7741px, -86.0783px, 0px) rotate(-0.982177rad)" },
  "afterRelease": { "zIndex": "1", "transform": "translate3d(-17.7741px, -86.0783px, 0px) rotate(-0.982177rad)" },
  "postReleaseSamples": 6,
  "afterSecondMove": { "zIndex": "1", "transform": "translate3d(133.414px, -183.737px, 0px) rotate(-4.76568rad)" },
  "releasedZIndexRestored": true,
  "movedAfterRelease": true,
  "pageErrors": []
}
```

**Observed.** The grab raised the tile to `zIndex 2`; the pointer was carried to `(8, 260)` — left of `boxLeft 72` **and** above `boxTop 300`, i.e. outside the box on two axes — and released there. After that release the tile reads `zIndex 1` (the release path ran) and its transform keeps changing (6 distinct samples over 600 ms, and a further move on the next pointermove), so it is no longer pinned to the frozen mouse position. `bodies` is 27 before and after and `pageErrors` is `[]`.

**Limits.** One context, one drag, one release point; the read pins the release-path observables (`zIndex` restore + post-release motion) rather than the visual stroke. `engineChunkRequests` in the raw script counts *all* `/next/static/chunks/` requests, not the engine chunk alone — `bodies 27` is the engine-live signal used here.

### WR-01: `startEngine` started the loop without consulting the on-screen or hidden state

**Files modified:** `src/components/skills/gravity-box.tsx`
**Commit:** `9203f21`
**Applied fix:** the tail of `startEngine` is now `if (onScreen && !document.hidden) startLoop()` instead of a bare `startLoop()`. The import is asynchronous, so the chunk can resolve after the box has left the viewport (or while the tab is hidden); starting unconditionally subscribed `step` to the ticker and wrote `setPhysicsBodyCount(BODY_COUNT)` for a pile that is not on screen — breaking the documented `bodies 27` lifecycle observable. `startLoop` still early-returns with no engine, so the observer's `onScreen` branch and `onVisibilityChange` start the loop at the first legitimate opportunity.

### WR-02: The grabbed tile's stacking value was keyed off the hovered tile, not the grabbed body

**Files modified:** `src/components/skills/gravity-box.tsx`
**Commit:** `76a5214`
**Status:** **fixed: requires human verification** (a logic change — see below)
**Applied fix:** the raise/restore is keyed off a new `grabbedNode`, resolved on grab by `grabbedPairAt(api.mouse.position)`, which scans the engine's own body list (`api.getBodies()`, **creation order**) and returns the first pair whose body contains the point — the same selection matter-js's own `MouseConstraint.update` makes. `bodyContainsPoint` transcribes matter-js's two checks (`Bounds.contains` + the `Vertices.contains` convex ray cast) because the leaf may not import `matter-js` (a second lazy boundary, D-09). The dead `slotFor` helper was removed. This fixes both halves: the release no longer restores whatever `hoveredKey` happens to hold (it is reassigned on every move), and in a stack the raised tile is the tile matter-js grabs rather than the topmost **painted** node.

**Why it is flagged for human verification.** Tier-1/Tier-2 verification proves syntax and the suite, not the semantic equivalence of the creation-order scan with matter-js's own selection. The rendered CR-01 read does exercise the new path end-to-end (the raise fired through `grabbedPairAt`, `zIndex 2 → 1`), but the *stack-order* case — where the topmost DOM node and matter-js's creation-order body differ — was not measured. A reviewer should confirm the equivalence argument: `SKILLS_ENGINE_SEEDS` is `TILE_ORDER.map(...)`, the DOM slots render in the same order, so `getBodies()` order equals both.

### WR-03: `phase-05-a11y` clause 11's guard assertion could not fail for the property it claims

**Files modified:** `scripts/probe/phase-05-a11y.ts`
**Commit:** `cf21b87`
**Applied fix:** the clause now takes the bounce effect's **own** guard — `leaf.lastIndexOf('if (reducedMotion) return', bounceAt)` — instead of the file's first, and pins the guard count to exactly three (`REDUCED_MOTION_GUARDS`), so deleting the bounce effect's own guard cannot leave the clause green. The log now reports `guards:3`.

**Probe expectation corrected — and why the old one was wrong.** `leaf.indexOf('if (reducedMotion) return')` returned the **engine effect's** guard (`gravity-box.tsx:331`), not the bounce effect's (`:822`); three occurrences exist. Deleting the bounce effect's own guard left `guardAt === 331 < bounceAt`, so the clause passed while the tween became reachable under `reduce` — the clause could not fail for the property it claimed. The new form is **stronger**, not weaker. Non-vacuity proven by mutation:

```console
$ # delete the bounce effect's own guard, then run the a11y probe
mutated: guards now 2
A11Y-FAIL src/components/skills/gravity-box.tsx carries 2 reducedMotion guards, expected 3 — the hint bounce's own guard must exist
MUTANT_EXIT=1
$ git checkout -- src/components/skills/gravity-box.tsx   # tree restored
```

### WR-04: The drawn box retyped the world constants as SVG literals

**Files modified:** `src/components/skills/skills-constants.ts`, `src/components/skills/gravity-box.tsx`, `scripts/probe/phase-05-pile.ts`
**Commit:** `62dc5c1`
**Applied fix:** the SVG now derives its geometry — `viewBox={\`0 0 ${BOX_WIDTH} ${BOX_HEIGHT}\`}`, `width={BOX_WIDTH}`, `height={BOX_HEIGHT + BOX_STROKE_PX}` on both rects — from the imported world constants plus a new `BOX_STROKE_PX = 2` (the CSS twin is `--stroke-width-box`; CONVENTIONS (c)). `phase-05-pile` clause 4 gained a **new** assertion that the leaf consumes the constants and carries none of the retyped literals, and clause 1 pins `BOX_STROKE_PX === 2`. No existing assertion was loosened.

### IN-01: `run.cjs` carried two `PROBES` entries labelled `fallback`

**Files modified:** `scripts/probe/run.cjs`, `scripts/probe/phase-05-pile.ts`
**Commit:** `d94e59e`
**Applied fix:** the Phase-5 entry's label is now `pile-fallback` (the runner reports failures by label, so the ambiguity is gone — the child now prints `fallback-ok` **and** `pile-fallback-ok`). `phase-05-pile` gained clause 14, a **new** source assertion that the runner lists `phase-05-pile.ts` / `phase-05-a11y.ts` / `phase-05-fallback.ts`, that exactly one `label: 'fallback'` remains, and that `pile-fallback` exists — so the 19 → 20 append is source-asserted rather than observable only from stdout.

### IN-02: The `resize` subscription existed twice, so `writeScale` ran twice per resize

**Files modified:** `src/components/skills/gravity-box.tsx`
**Commit:** `b70a7e5`
**Applied fix:** the mount effect's closure is renamed `onViewportResize` and the engine effect's `onEngineResize`; the engine handler's duplicate `writeScale(box, world)` call is dropped, so the mount handler is the **single** `k` owner on every resize. `writeScale`'s docstring, the mount effect's docstring and `attachViewport`'s docstring all record the ownership.

**Deviation from the review's suggestion, and why.** The review proposed dropping the **mount** effect's listener and letting "the engine effect's handler own the write (it already runs before the engine loads, since it is attached in the same effect)". That reasoning conflates the two effects: the engine effect returns at `if (reducedMotion) return` **before** it attaches anything, and `destroy()` (the below-768 path) detaches its viewport pair — so the engine handler is **not** always present. Dropping the mount listener would have left `k` stale on the reduced-motion axis and after a below-768 destroy. The **inverse** removal (drop the engine handler's duplicate write, keep the mount listener) achieves the review's goal — one `writeScale` per resize — while remaining correct on every axis.

### IN-03: `hoveredKey` was never cleared on release

**Files modified:** `src/components/skills/gravity-box.tsx`
**Commit:** `6fd1de6`
**Applied fix:** `onPointerRelease` sets `hoveredKey = null` (so the lift drops with the drag), and a new `pointerleave` handler on the box clears it when the pointer leaves, added as a fifth `attach`/`detach` pair so the counts stay symmetric (`phase-05-fallback` clause 8 now reads `adds 8 / removes 8`).

### IN-04: The draw's `perimeter` was 4px short of the reveal rect's real perimeter

**Files modified:** `src/components/skills/gravity-box.tsx`
**Commit:** `01f4775`
**Applied fix:** `const perimeter = revealRect.getTotalLength()` replaces `2 * (BOX_WIDTH + BOX_HEIGHT)`. The rect is lifted one stroke-width above the viewBox top, so its true perimeter is `2 * (1280 + 522)` = **3604**, not 3600; reading it off the element means the dash maths and the drawn rect cannot diverge.

## Skipped Issues

None — all nine in-scope findings were fixed.

## Notes a reader of the phase artifacts needs

1. **Two rendered-evidence strings are now stale.** `05-RENDERED-EVIDENCE.md` M-1 records the reveal rect's `stroke-dashoffset` max as **3600**; with IN-04 (and WR-04's rect geometry) it is **3604** (the corrected perimeter). The M-1 `3600 → 0` range and the rect swap are otherwise unchanged.
2. **Two probe log lines changed.** `phase-05-a11y`'s hint segment gained `guards:3`, and `run.cjs`'s Phase-5 child now prints `pile-fallback-ok` (was `fallback-ok`). The a11y/pile log strings recorded in `05-VERIFICATION.md` are correspondingly stale.
3. **No held or previously-amended probe was touched.** `phase-03-raf.ts` and `phase-03-props.ts` are byte-untouched; `phase-03-primitives.ts` and `phase-04-about.ts` are byte-untouched (05-01's A1/A2 amendments were not revisited). The only probe edits are the two Phase-5 probes.
4. **A CRLF hazard in this repo.** `core.autocrlf=true` with no `.gitattributes`, and `phase-05-pile` finds `shouldLoadEngine`'s end via `indexOf('\n\n')` — so a `git checkout -- <file>` rewrites the working file as CRLF and turns `pile` RED on a correct tree. It happened during the WR-03 mutation test; the file was normalized back to LF (matching the committed blob) and the tree re-verified clean. Worth a `.gitattributes` (`* text=auto eol=lf`) or a line-ending-tolerant probe in a later phase.
5. **The pre-commit hook runs `next lint --fix` after `lint-staged` re-stages**, so an autofix can land in the worktree *after* the commit (observed: it strips some explicit parentheses, and it touches the file's mtime so `git status` shows a phantom `M` until `git update-index --refresh`). Semantically inert here, but it is why a post-commit `git status` can look dirty when the content is identical.
6. **`WINDOWS.md` was not found** in this working tree (nor anywhere under the repo root), so the review's WINDOWS.md cross-references could not be re-read. Nothing in these fixes depends on them.

---

_Fixed: 2026-10-18_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
