---
phase: 05-skills-physics-section
reviewed: 2026-10-18T04:35:00Z
depth: deep
files_reviewed: 19
files_reviewed_list:
  - src/components/skills/skills-constants.ts
  - src/components/skills/skill-tile.tsx
  - src/components/skills/gravity-box.tsx
  - src/components/skills/category-pills.tsx
  - src/components/skills/tile-icons.ts
  - src/components/sections/skills.tsx
  - src/lib/physics/pile-engine.ts
  - src/app/[locale]/page.tsx
  - src/globals.css
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-05-pile.ts
  - scripts/probe/phase-05-a11y.ts
  - scripts/probe/phase-05-fallback.ts
  - scripts/probe/run.cjs
  - scripts/probe/phase-03-primitives.ts
  - scripts/probe/phase-04-about.ts
  - tsconfig.probe.json
  - package.json
findings:
  critical: 1
  warning: 4
  info: 4
  total: 9
status: findings
---

# Phase 5: Code Review Report

**Reviewed:** 2026-10-18T04:35:00Z
**Depth:** deep
**Files Reviewed:** 19
**Status:** issues_found

## Summary

The phase's architecture holds up under adversarial reading. The engine is genuinely pure and config-injected (`pile-engine.ts` owns no number, no DOM, no frame source, no `@/lib/motion`); the load predicate is exactly one function read by exactly one call site, and the call site is syntactically inside its braces; the fixed-delta accumulator clamps the frame delta before it accumulates, so a tab-hidden gap cannot spiral and the first frame simply contributes no step; the observer's teardown, the four pointer pairs and the `visibilitychange`/`resize` pair are all symmetric; the once-per-session impulse is written **after** it fires and defaults to "already fired" when storage throws; the `startEngine` position write and `restoreTile` agree exactly (`bottom`/`top` swap and back, `left`, `rotate()`, `zIndex`); and the dim never names a composite, so no body can be removed. The two amended Phase-3/4 probe pins were amended **consistently and in the same commit**, and neither assertion was loosened (a fifth wrap still fails; `phase-04-about.ts`'s four meta-regexes and its cosmetic log string both moved `5/4/1/0 → 4/3/1/0`).

Four defects are worth fixing. The load-bearing one is a **drag that cannot be released** when the pointer comes up outside the box — the release listeners live on the box and no pointer capture is taken, so `mouse.button` stays `0` and the tile stays glued to matter-js's constraint. Three warnings follow: `startEngine` starts the loop without consulting the on-screen/visibility state (the engine can run — and report `bodies 27` — while the box is off-screen); the grabbed tile's stacking value is keyed off the *hovered* tile rather than the body matter-js actually grabbed; and one `phase-05-a11y` clause cannot fail for the property it claims because it searches for the *first* reduced-motion guard in the file.

Security: nothing found. The dynamically imported engine is a static string literal (no user input reaches the loader); the SSR'd inline styles derive from the sealed `TILE_PRESENTATION` table plus a clamped `getBoundingClientRect().width`; `sessionStorage` reads and writes are both `try`-wrapped and the read defaults to "already fired"; the icon lookup and the presentation lookup both use `Object.hasOwn`; there is no `dangerouslySetInnerHTML`/`innerHTML`, no `eval`, no injection surface. `pnpm-lock.yaml` is in sync with `package.json` (`matter-js@0.20.0`, `@types/matter-js@0.20.2`, both installed at those versions) — verified and excluded from the reviewed-file list as a lockfile.

WINDOWS.md entries 2, 3, 4, 15, 16 and 18 were read and are **not** re-reported.

## Critical Issues

### CR-01: A drag released outside the box is never released — the tile stays grabbed

**File:** `src/components/skills/gravity-box.tsx:451-454` (attach), `:432-441` (`onPointerRelease`), `:400-412` (`onPointerDown`)

**Issue:** `pointerup` and `pointercancel` are bound to **`box` only**, and nothing calls `setPointerCapture`. For a mouse pointer the browser sets no implicit pointer capture (that is touch/pen only), so `pointerup` is dispatched to whatever element is under the pointer at release time. Dragging a tile to the box edge and releasing outside the box therefore never reaches `onPointerRelease`, so:

- `api.mouse.button` stays `0`;
- `MouseConstraint.update` never takes its `mouse.button !== 0` branch, so the constraint stays attached to the body;
- the release clamp (`clampReleaseVelocities`) never runs, and the grabbed tile is never restored to `TILE_Z.rest`;
- `pointermove` is also box-scoped, so `mouse.position` freezes at the last in-box sample and the body is held there.

The tile then stays glued through the pause/resume cycle (the constraint survives `stopLoop`/`startLoop`) and only clears on the next `pointerdown` + `pointerup` pair inside the box. This is the phase's signature interaction failing on a normal gesture; the M-2 rendered read dragged *within* the box, so it does not cover this path.

**Fix:** take pointer capture on grab so the release always routes back to the box (and/or bind the release pair to `window`):

```tsx
const onPointerDown = (event: PointerEvent): void => {
  const api = engineApi
  if (api === null) return
  // Implicit pointer capture does not exist for mouse pointers: without this, a release
  // outside the box never reaches onPointerRelease and the tile stays grabbed forever.
  if (box.hasPointerCapture?.(event.pointerId) === false) box.setPointerCapture(event.pointerId)
  writeMousePosition(event)
  ...
}
```

`pointerup`/`pointercancel` then fire on `box` regardless of where the pointer is, and the capture is released implicitly on `pointerup`. If capture is undesirable, declare the pair as `window.addEventListener('pointerup'|'pointercancel', onPointerRelease)` and keep the symmetric `removeEventListener` calls (the add/remove counts stay equal, so `phase-05-fallback` clause 8 still passes).

## Warnings

### WR-01: `startEngine` starts the loop without consulting the on-screen or hidden state

**File:** `src/components/skills/gravity-box.tsx:525-560` (`startEngine`), `:463-471` (`startLoop`), `:666-695` (observer)

**Issue:** `startEngine` ends with `attachPointer*(); startLoop()`. `startLoop` guards only on `running` and `engineApi === null` — it does **not** consult `onScreen` or `document.hidden`. The engine effect's own docstring and `05-04-SUMMARY.md` make `bodies 27` the observable for "the pile is actually running and `0` the moment the box leaves the viewport, the tab hides, or the engine is destroyed".

The import is asynchronous, so the sequence *box enters → import kicked off → user flicks past the box (or hides the tab) → chunk resolves* leaves `onScreen === false` while `startEngine` sets `running = true`, subscribes `step` to `gsap.ticker`, writes `will-change: transform`, and calls `setPhysicsBodyCount(BODY_COUNT)`. The observer does not fire again until the next threshold crossing, so the engine keeps simulating off-screen (or while hidden) until a `resize` or a `visibilitychange` — and the `?debug=1` readout reports 27 bodies for a pile that is not on screen, which is exactly the read the phase uses as its lifecycle evidence.

**Fix:** make the start conditional on the same facts the resume path uses:

```tsx
attachPointer()
attachPointerMove()
attachPointerUp()
attachPointerCancel()
if (onScreen && !document.hidden) startLoop()
```

`startLoop` already early-returns when `engineApi === null`, so the observer's `onScreen` branch and `onVisibilityChange` will start the loop at the first legitimate opportunity.

### WR-02: The grabbed tile's stacking value is keyed off the hovered tile, not the grabbed body

**File:** `src/components/skills/gravity-box.tsx:400-412`, `:414-422`, `:432-441`, `:367-380`

**Issue:** `onPointerDown` computes `hoveredKey = tileKeyAt(event.target)` (the topmost **DOM** element under the pointer) and raises `slotFor(hoveredKey)` to `TILE_Z.dragged`. `onPointerRelease` restores `slotFor(hoveredKey)` to `TILE_Z.rest`. Two problems follow from that single key:

1. **Drift on release.** `onPointerMove` keeps reassigning `hoveredKey` for the whole gesture, and `onPointerRelease` reads whatever it holds at release time. The dragged tile follows the pointer through a spring of `stiffness: 0.1`, so it lags; on a fast drag the pointer can be over a different tile (or the box background, giving `hoveredKey === null`) when the button comes up. The restore then targets the wrong node (or nothing), and the tile that was actually grabbed keeps `zIndex: 2` until a teardown restores it.
2. **Wrong tile raised in a stack.** matter-js's `MouseConstraint.update` picks the grabbed body by scanning `Composite.allBodies(engine.world)` in **creation order** and taking the first whose bounds and vertices contain the point. `event.target` is resolved by **paint order** (highest `z-index`, last painted). Where tiles overlap — which is the point of a pile — the raised tile and the dragged body can be different tiles, so the tile the user is dragging can sit underneath another.

**Fix:** track the grabbed node separately from the hover key, and prefer the body matter-js actually grabbed:

```tsx
let grabbedNode: HTMLElement | null = null

// onPointerDown, after writeMousePosition:
grabbedNode = slotFor(hoveredKey)
if (grabbedNode !== null) grabbedNode.style.zIndex = String(TILE_Z.dragged)

// onPointerRelease:
if (grabbedNode !== null) grabbedNode.style.zIndex = String(TILE_Z.rest)
grabbedNode = null
```

For the paint-order/creation-order mismatch, the robust source of truth is the constraint's own `startdrag` event (`MouseConstraint` emits `{ mouse, body }`); resolving `grabbedNode` from `event.body.label` on `startdrag` removes both halves of the mismatch. Note that `phase-05-fallback` clause 11 pins `count(leaf, 'String(TILE_Z.dragged)') === 1` and `count(leaf, 'String(TILE_Z.rest)') >= 2`, so both forms keep the probe green.

### WR-03: `phase-05-a11y` clause 11's guard assertion cannot fail for the property it claims

**File:** `scripts/probe/phase-05-a11y.ts:432-438`

**Issue:**

```ts
const guardAt = leaf.indexOf('if (reducedMotion) return')
const bounceAt = leaf.indexOf('gsap.to(hint')
if (guardAt === -1) fail(...)
if (bounceAt === -1) fail(...)
if (guardAt > bounceAt) fail(`${LEAF_FILE}'s reducedMotion guard does not precede the hint tween — it would start under reduce`)
```

`leaf.indexOf('if (reducedMotion) return')` returns the **first** occurrence in the file, which is the engine effect's guard at `gravity-box.tsx:331` — three occurrences exist (`:331`, `:722`, `:822`). Deleting the bounce effect's own guard at `:822` leaves `guardAt === 331 < bounceAt`, so the clause still passes and the tween would start under `reduce` with the suite green. The clause's log string (`loop:…, reverted:…`) also never reports the guard, so nothing else catches it. The 05-02 SUMMARY claims this clause proves "the guard preceding the call site"; it does not.

**Fix:** scope the search to the bounce effect rather than the whole file — e.g. take the last guard before the tween, or count the guards and require exactly three with one between the hint lookup and the tween:

```ts
const hintAt = leaf.indexOf("'[data-hint]'")
const guardAt = leaf.lastIndexOf('if (reducedMotion) return', bounceAt)
if (guardAt === -1 || hintAt === -1 || guardAt < hintAt || guardAt > bounceAt) {
  fail(`${LEAF_FILE}'s hint bounce is not guarded on reducedMotion before its tween`)
}
if (count(leaf, 'if (reducedMotion) return') !== 3) {
  fail(`${LEAF_FILE} carries ${count(leaf, 'if (reducedMotion) return')} reducedMotion guards, expected 3`)
}
```

### WR-04: The drawn box retypes the world constants as SVG literals, unasserted

**File:** `src/components/skills/gravity-box.tsx:863`, `:869-871`, `:877-880`

**Issue:** The leaf imports `BOX_WIDTH` and `BOX_HEIGHT` and then writes the box's own geometry as literals: `viewBox="0 0 1280 520"`, `x="0" y="-2" width="1280" height="522"` on both rects. `BOX_HEIGHT` is `520` and `BOX_WIDTH` is `1280` — the same numbers, retyped, in the one place that draws the box (CONVENTIONS (c); `05-UI-SPEC.md` §3b's "never retyped" rule for `BOX_WIDTH`/`TILE_SIZE`). No probe covers the viewBox or the rect dimensions (`phase-05-pile` clause 4 asserts only the CSS variables and the arbitrary utilities), so changing `BOX_HEIGHT` would silently desync the drawn stroke from the world the engine builds its walls from — the box would clip or float with the suite green.

**Fix:** derive the geometry from its single home:

```tsx
const boxStrokePx = 2 // or a named constant, e.g. BOX_STROKE_PX in skills-constants.ts

<svg viewBox={`0 0 ${BOX_WIDTH} ${BOX_HEIGHT}`} …>
  <rect data-box-reveal x="0" y={-boxStrokePx} width={BOX_WIDTH} height={BOX_HEIGHT + boxStrokePx} … />
  <rect data-box-dash   x="0" y={-boxStrokePx} width={BOX_WIDTH} height={BOX_HEIGHT + boxStrokePx} … />
</svg>
```

and add a `phase-05-pile` clause asserting the leaf consumes `BOX_WIDTH`/`BOX_HEIGHT` in the SVG rather than a literal.

## Info

### IN-01: `run.cjs` carries two `PROBES` entries labelled `fallback`

**File:** `scripts/probe/run.cjs:70` (`phase-03-fallback.ts`), `:87` (`phase-05-fallback.ts`)

**Issue:** Both entries use `label: 'fallback'`, and the runner reports failures by label (`failed.push(probe.label)`), so a Phase-5 fallback failure prints an ambiguous `✗ 1/20 probe(s) failed: fallback` and the child prints `fallback-ok` twice. No probe asserts the `PROBES` array at all, so the append (19 → 20) is only observable from the runner's stdout — a label-based retention check could not have proved it either, since the label already existed.

**Fix:** give the appended entry a distinct label (`label: 'pile-fallback'`), and optionally add a small clause asserting `run.cjs` contains `phase-05-pile.ts`, `phase-05-a11y.ts` and `phase-05-fallback.ts` so the append is source-asserted rather than stdout-only.

### IN-02: The `resize` subscription exists twice, so `writeScale` runs twice per resize

**File:** `src/components/skills/gravity-box.tsx:289-293` (mount effect), `:595-626` (`attachViewport` / `onResize`)

**Issue:** The mount effect adds `window.addEventListener('resize', onResize)` whose body is `writeScale(box, world)`; the engine effect adds a second `resize` listener whose `onResize` calls `writeScale(box, world)` and then `setBounds`. Both are removed symmetrically, so this is not a leak — but every resize performs the same `getBoundingClientRect()` + transform write twice, and two same-named `onResize` closures coexist in the file (one per effect scope), which is easy to misread. The 05-04 SUMMARY records this as deliberate; it is still redundant.

**Fix:** drop the mount effect's listener and let the engine effect's handler own the write (it already runs before the engine loads, since it is attached in the same effect), or rename the two closures (`onViewportResize` / `onEngineResize`) and note in one place which one owns `k`.

### IN-03: `hoveredKey` is never cleared on release, so the hover lift can persist off-box

**File:** `src/components/skills/gravity-box.tsx:432-441`

**Issue:** `writeTransform` composes `TILE_HOVER_LIFT_PX` from `hoveredKey`, and `onPointerRelease` does not clear it. Moving the pointer out of the box does not necessarily produce a `pointermove` whose `event.target` is the box background, so the last hovered tile can keep its `-2px` lift after the pointer has left — a small visual residue on a pile the user is no longer interacting with.

**Fix:** clear the key on release and on pointer-leave: `hoveredKey = null` in `onPointerRelease`, plus a `pointerleave` handler on the box that sets `hoveredKey = null` (and, if the pair is added, keep the `addEventListener`/`removeEventListener` counts equal so `phase-05-fallback` clause 8 stays green).

### IN-04: The draw's `perimeter` is 4px short of the reveal rect's real perimeter

**File:** `src/components/skills/gravity-box.tsx:730`, `:866-883`

**Issue:** `perimeter = 2 * (BOX_WIDTH + BOX_HEIGHT)` is `3600`, but the rect the tween actually draws is `1280 × 522` (it is lifted by the stroke width), so its perimeter is `2 * (1280 + 522) = 3604`. The `stroke-dasharray`/`stroke-dashoffset` pair therefore starts 4px ahead of the true path length — a sub-pixel-per-edge offset at the 1440px scale (M-1 read `3600 → 0`), invisible in practice but not the geometry the code claims.

**Fix:** derive the length from the rect itself (`revealRect.getTotalLength()`) or from the same expression that builds its dimensions, so the dash maths and the rect cannot diverge.

---

_Reviewed: 2026-10-18T04:35:00Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_

## REVIEW COMPLETE
