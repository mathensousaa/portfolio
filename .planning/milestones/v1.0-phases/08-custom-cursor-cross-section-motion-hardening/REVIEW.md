---
phase: 08-custom-cursor-cross-section-motion-hardening
reviewed: 2026-10-19T09:58:17Z
depth: deep
files_reviewed: 38
files_reviewed_list:
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-04-hero.ts
  - scripts/probe/phase-07-header.ts
  - scripts/probe/phase-07-i18n.ts
  - scripts/probe/phase-07-metadata.ts
  - scripts/probe/phase-08-a11y.ts
  - scripts/probe/phase-08-cursor.ts
  - scripts/probe/phase-08-fallback.ts
  - scripts/probe/phase-08-handoff.ts
  - scripts/probe/phase-08-micro.ts
  - scripts/probe/phase-08-perf.ts
  - scripts/probe/run.cjs
  - src/app/[locale]/layout.tsx
  - src/components/cursor/cursor-constants.ts
  - src/components/cursor/cursor-glow.tsx
  - src/components/cursor/custom-cursor.tsx
  - src/components/download-cv-button.tsx
  - src/components/language-switcher.tsx
  - src/components/magnetic-button.tsx
  - src/components/projects/card-arrow.tsx
  - src/components/projects/project-image-slot.tsx
  - src/components/projects/project-stack.tsx
  - src/components/projects/projects-constants.ts
  - src/components/sections/back-to-top.tsx
  - src/components/sections/contact.tsx
  - src/components/sections/handoff-constants.ts
  - src/components/sections/header-constants.ts
  - src/components/sections/header.tsx
  - src/components/sections/hero-constants.ts
  - src/components/sections/hero-flashlight.tsx
  - src/components/sections/hero.tsx
  - src/components/sections/section-handoffs.tsx
  - src/components/skills/gravity-box.tsx
  - src/components/skills/skill-tile.tsx
  - src/components/skills/skills-constants.ts
  - src/globals.css
  - src/hooks/use-section-handoff.ts
  - tsconfig.probe.json
findings:
  critical: 2
  warning: 9
  info: 5
  total: 16
status: issues_found
---

# Phase 8: Code Review Report

**Reviewed:** 2026-10-19T09:58:17Z
**Depth:** deep
**Files Reviewed:** 38 (+ 1 deletion)
**Status:** issues_found

## Summary

Scope was derived from the phase's six `08-0*-SUMMARY.md` files and `git diff --name-status
65ec6d5..HEAD`, which returns exactly the expected set: the three cursor files, the handoff hook and
its constants, the six new probes, the two amended probes, `globals.css`, the two message files,
`layout.tsx`, `tsconfig.probe.json`, and the fourteen touched section/chrome leaves. Two scope notes:
`src/components/sections/hero-pointer-overlay.tsx` is deleted as declared, and
`src/components/experience/timeline.tsx` — named in the expected set — is **byte-unchanged** by this
phase (`git diff --stat 65ec6d5..HEAD -- src/components/experience/` is empty), so it has nothing to
review.

The engineering craft here is unusually high. Every new constant has one home and is asserted against
the spec read at run time; the six new probes carry positive controls so their negative clauses cannot
pass by the tree being silent; the two amended probes were amended in a direction that is *not* looser
(`phase-07-header.ts`'s strict-narrowing guard became an equality because the widening made the old
form fail on correct code); `ScrollTrigger.refresh(` and `pin:` are pinned to zero in the hook;
`overflow-x: hidden` is absent from `html`/`body`; no `any`, no `console.log`, no `debugger`; and
`section.tsx` stayed byte-untouched while the footer was reached through `data-index`.

The two Critical findings are both reachability defects — machinery that is correct in isolation and
never runs. **CR-01 is the headline**: `data-cursor` is declared *nowhere in the application*, so six
of the seven cursor states, all three i18n labels and the `view` disc are dead at runtime, and neither
the probe lattice nor the rendered read covers the gap (the evidence file says so explicitly at
`08-RENDERED-EVIDENCE.md:70-73`). The rest of the report is calibration: two clauses in the
performance probe that measure the best case rather than the bar, one duplicated source of truth, and
five smaller quality items.

## Critical Issues

### CR-01: The 7-state cursor machine is unreachable — no element in the app declares `data-cursor`

**File:** `src/components/cursor/custom-cursor.tsx:170-177` (resolver), `src/components/cursor/cursor-constants.ts:89-92`, `src/components/cursor/cursor-constants.ts:64-72`
**Issue:** `stateForTarget` resolves a state through two chained `closest` calls, and the *second* one
reads the attribute:

```ts
target?.closest(CURSOR_TARGET_SELECTOR)?.closest('[' + CURSOR_STATE_ATTR + ']')?.getAttribute(...)
```

A repo-wide search (`grep -rn "data-cursor" src/`) returns **two hits, both in
`cursor-constants.ts` itself** — the attribute name and the selector string. No component, shell,
card, tile, nav item, image slot or link carries `data-cursor`. Consequences, all verifiable by
reading the tree:

- `CURSOR_TARGET_SELECTOR` (`"a, button, [data-cursor='link']"`) matches the hovered anchor or button,
  but that element carries no `data-cursor`, and no ancestor does either, so `declared` is `''`,
  `isCursorStateName('')` is false, and **every target resolves to the `default` row**. The `link`
  state's own declared behaviour (ring `1.7`, dot `0`, 300 ms `magnetic`) never runs on any link on
  the site.
- `nav` (nav items), `drag` (skills pile), `view` (project card), `media` (portrait / project image)
  and `text` (email link) have no declaring surface at all.
- `CURSOR_LABEL_KEYS`' three message keys are therefore never rendered: `applyState` only sets
  `label.textContent` on a state *change* into a row that declares `labelKey`, and no such transition
  can occur. `drag`/`view`/`media`'s labels are shipped-but-unreachable.
- `row.fill` exists only on `view`, so `discAlpha(1)` is never called and the `view` disc is dead too.

`REQUIREMENTS.md:38` reads "**CURSOR-01**: Custom cursor (dot + trailing ring) with the 7 context
states and i18n labels", and `08-UI-SPEC.md:574` states the contract as "A `data-cursor='<state>'`
attribute **on targets** plus one delegated `pointerover`/`pointerout` pair". The probe lattice cannot
catch this: `phase-08-cursor.ts` asserts the *map* (`CURSOR_STATES`' keys and numbers) and the
*selector string*, but has no clause asserting the attribute exists on any element in `src/`, and
`08-RENDERED-EVIDENCE.md:70-73` records that the per-state ring scales and the label reveal were
"asserted at source level" and not observed. A correct-looking component, a green 34-probe suite and a
green rendered read all coexist with a cursor that has exactly one visual state.

**Fix:** declare the attribute on the real targets and assert it. Minimum set, per the spec's own
`states[].trigger` values: the four `data-nav-item` carriers → `nav`; the skills box
(`data-physics-box`) → `drag`; the project card root / image slot → `view`; the portrait and the
project image slot → `media`; the email anchor (`data-email-link`) → `text`; every remaining link →
`link`. Then add a source clause to `phase-08-cursor.ts` (a non-empty `data-cursor=` count per target
file, in the shape of `phase-08-micro.ts:644-663`'s carrier enumeration) and a rendered read that
asserts the ring's computed width changes on `view`. If the two-stage resolution is also to be fixed,
see WR-01.

### CR-02: `gravity-box.tsx`'s dynamic import is not guarded against effect teardown — a late resolve starts an orphan engine and ticker

**File:** `src/components/skills/gravity-box.tsx:372-812` (the engine effect), specifically `:775-806` and `:809-811`
**Issue:** The engine is loaded by a promise whose resolution is never cancelled:

```ts
observer.observe(box)
attachViewport()
return () => { destroy() }
```

and, inside the observer callback:

```ts
void import('@/lib/physics/pile-engine')
  .then((mod) => startEngine(mod))
  .catch(() => {})
```

`destroy()` runs from the effect's cleanup. If the chunk resolves **after** that cleanup (an unmount, or
a `reducedMotion` flip while the chunk is in flight — `reducedMotion` is the effect's own dependency, so
a preference change tears the effect down and re-runs it), `startEngine` executes against a dead
closure:

- `engineApi = api` builds a live matter-js `Composite` that nothing can ever destroy — the cleanup has
  already run and the new closure cannot reach this handle.
- `attachPointer()`, `attachPointerMove()`, `attachPointerUp()`, `attachPointerCancel()`,
  `attachPointerLeave()` attach five listeners to `box` with no owner left to detach them.
- `if (onScreen && !document.hidden) startLoop()` — and `onScreen` is `true` in the stale closure,
  because the observer set it in the same callback that kicked off the import — so `startLoop()`
  subscribes `step` to the shared `gsap.ticker` **permanently** and calls `setPhysicsBodyCount(27)`.

The result is a per-frame physics loop that runs for the rest of the session for a pile that is no
longer mounted, plus a `?debug=1` body count of `27` for a destroyed surface — which is precisely the
observable this phase uses as its lifecycle evidence (`gravity-box.tsx:355-361`). It contradicts the
codebase's own stated invariant ("Every listener and every DOM write is torn down symmetrically"),
which this phase restates as a rule for its own hook and cursor.

This effect is Phase 5's and is **not introduced by this phase** — but `gravity-box.tsx` is one of this
phase's modified files, the phase is the milestone's hardening gate, and a leaked ticker would ship.
**Fix:** add an effect-local liveness flag and check it at both the resolve and the loop start:

```ts
let alive = true
// …
void import('@/lib/physics/pile-engine')
  .then((mod) => { if (alive) startEngine(mod) })
  .catch(() => {})
// …
return () => {
  alive = false
  destroy()
}
```

(and guard `startLoop()` on `alive` as well, since the observer's `onScreen` branch can fire in the
same window).

## Warnings

### WR-01: The two-stage `closest` requires the declaring element to itself be an `a`, a `button` or `[data-cursor='link']`

**File:** `src/components/cursor/custom-cursor.tsx:170-177`
**Issue:** Even once CR-01 is fixed, `closest(CURSOR_TARGET_SELECTOR)` runs *first* and narrows the
walk to interactive elements before the attribute is read. Four of the spec's six non-default triggers
name **containers**, not controls — `skills pile`, `project card`, `portrait / project image`,
`email link` (the `<a href="mailto:">` is an anchor, so `text` happens to work; the other three do
not). A `data-cursor="drag"` on the skills box would be resolved from the hovered tile, whose nearest
`a`/`button` ancestor is `null`, so the state collapses to `default`. The chain therefore encodes a
requirement the spec does not make, and it is invisible in review because the constant is quoted
"verbatim" from `states[link].trigger`.
**Fix:** read the attribute directly and let the *target selector* be the thing the delegation already
gives you:

```ts
const declared =
  target?.closest('[' + CURSOR_STATE_ATTR + ']')?.getAttribute(CURSOR_STATE_ATTR) ?? ''
```

which also makes `CURSOR_TARGET_SELECTOR` either redundant (drop it) or, better, the selector used to
decide *whether* a state applies at all.

### WR-02: The dot and the ring paint at the viewport origin until the first `pointermove`

**File:** `src/components/cursor/custom-cursor.tsx:195`, `:305-312`, `:360-381`
**Issue:** `pointerRef.current` starts as `null` and is written only by `onPointerMove`. The tick's
position block is guarded on `at !== null`, so on mount — before the visitor moves the pointer — the
dot (`8px`, `background: var(--primary)`, no `opacity: 0`) and the ring (`28px`, `1.5px solid
currentColor`) render at their declared `absolute top-0 left-0` with **no transform**. The label and
the disc are hidden by `LABEL_STYLE.opacity: 0` / `DISC_STYLE.opacity: 0`; the dot and ring are not.
On a dark hero the cream dot is plainly visible in the top-left corner of the viewport, and it stays
there for as long as the visitor does not move the mouse.
**Fix:** hide the layer until a position exists, or seed it. Cheapest: give the root
`opacity`/`autoAlpha` a `0` start and set it to `1` on the first tick that has `at !== null`; or seed
`pointerRef` from the first `pointerover` event's `clientX/clientY` (the delegated pair already fires
on entry).

### WR-03: The `view` state's ink colour never reaches the label

**File:** `src/components/cursor/cursor-constants.ts:150`, `src/components/cursor/custom-cursor.tsx:374-394`
**Issue:** `CURSOR_VIEW_CLASS` carries the spec's `color: ink` as `text-[var(--primary-foreground)]`,
and it is applied to the **disc** (`:378`). The label is a **sibling of the ring**, not a child of the
disc (`:382-394`), so the disc's `text-*` declaration is inert — the disc has no text child. The label
therefore inherits its colour from the cursor root, hence from `body` (`text-foreground`, near-white in
the forced dark theme), and it is drawn over the 92 %-cream disc *inside* the `mix-blend-difference`
group: on a dark panel both the label pixel and the disc pixel difference-blend to near-white, so the
spec's `view` label ("ver projeto") reads as near-white on near-white. The spec's `color: ink` exists
precisely to make that label legible against the disc.
**Fix:** move the label span inside the disc element (it is already centred by the wrapper's flex, so
this is a nesting change, not a geometry change), or give the label its own per-state colour driven by
the same `applyState` writer that sets `label.textContent`.

### WR-04: The inversion fallback's guard uses `in`, not `Object.hasOwn`

**File:** `src/components/cursor/custom-cursor.tsx:321-323`
**Issue:** `if (behind !== null && behind !== undefined && behind in CURSOR_FALLBACK_BG)` walks the
prototype chain. The module's own doc for this map says "the hit-test result is only ever a **key**
into this map" (`cursor-constants.ts:140-142`), and the sibling guard on the same surface
(`isCursorStateName`) is built on `Object.hasOwn` precisely to keep a lookup closed — a rule
`phase-08-cursor.ts:517-520` asserts for `cursor-constants.ts`. A `data-bg` value naming a prototype
member (`constructor`, `toString`) satisfies `in`, and `ring.style.color` is then assigned a function
rather than a colour. `data-bg` is only ever written from `section.tsx`/`header.tsx`'s closed unions
today, so this is defence-in-depth rather than a live exploit — but it is the weaker of two guards on
one file, and the comment above it claims closure.
**Fix:** `if (behind !== undefined && Object.hasOwn(CURSOR_FALLBACK_BG, behind))`.

### WR-05: `CURSOR_LABEL_KEYS` duplicates `CURSOR_STATES[].labelKey`, and the probe validates the copy the runtime does not read

**File:** `src/components/cursor/cursor-constants.ts:64-72`, `:106-111`; `scripts/probe/phase-08-cursor.ts:394-418`
**Issue:** The three label keys live in two places: `CURSOR_STATES.drag|view|media.labelKey` (which is
what `applyState` actually reads at `custom-cursor.tsx:256-257`) and the standalone `CURSOR_LABEL_KEYS`
map. `grep -rn CURSOR_LABEL_KEYS src/` returns **no consumer in `src/`** — the map is read only by the
probe. So the probe's clause 5 (values equal the spec's `labels.i18nKeys`; every key resolves to a
non-empty string in both message files) validates the **unused** copy, while the runtime copy is
asserted only for the *presence* of `labelKey` on the three rows (`phase-08-cursor.ts:301-310`). A typo
in `CURSOR_STATES.view.labelKey` would ship a missing-translation error on the one state that reaches
`t(...)` and stay green everywhere.
**Fix:** make one the source of truth — `labelKey: CURSOR_LABEL_KEYS.view` in the rows — or add a
one-line clause asserting `CURSOR_STATES[n].labelKey === CURSOR_LABEL_KEYS[n]` for all three.

### WR-06: The performance probe's LCP clause asserts a trace value against the Lighthouse threshold while the recorded Lighthouse LCP is above it

**File:** `scripts/probe/phase-08-perf.ts:120-124`, `:163-180`; `08-RENDERED-EVIDENCE.md:697-704`
**Issue:** The threshold is parsed out of the spec's own "Lighthouse targets" sentence
(`LCP < 2.0 s`), and the value it is compared against is `R1-lcp-en-ms: 1336` / `R1-lcp-pt-br-ms: 1368`
— a `PerformanceObserver largest-contentful-paint` trace. The same evidence table records
Lighthouse's own numbers: **3906.6 ms** simulated and **2471.3 ms** under
`--throttling-method=devtools`. Both are above the 2.0 s target the criterion names, and the probe
asserts neither. `08-CONTEXT.md` D-16 states the bar as "Lighthouse **LCP < 2.0 s**", so the criterion
is being claimed as met on a different instrument than the one the criterion names, and a probe that
reads only the trace cannot detect the breach.
**Fix:** either assert `R1-lighthouse-lcp-*-simulated-ms` against the Lighthouse threshold and record
the result honestly (a breach, with the trace value as the supporting read), or restate the criterion
as the field-trace metric in the UI-SPEC and record the Lighthouse figure as a known breach rather
than leaving it in the evidence file as an unasserted number.

### WR-07: The handoff frame-delta clause asserts the best frame, not the bar — three of six seams read 16.6–29 fps

**File:** `scripts/probe/phase-08-perf.ts:228-236`; `08-RENDERED-EVIDENCE.md:737-750`
**Issue:** `R2-handoff-min-frame-delta-ms: 16.64` is the **minimum** frame delta, i.e. `1000 / 60.1` —
the *fastest* frame observed. The clause fails only if the minimum exceeds `1000 / HANDOFF_FPS_FLOOR`
(16.67 ms), so it passes whenever a single frame anywhere in the six-seam pass hit 60 fps; it is
therefore not a performance bar at all. The same evidence table records the per-seam fps as
`51.8, 60.1, 60.0, 29.0, 21.1, 16.6` — three of six seams are at 16.6–29 fps against the roadmap's
"handoffs **~60 fps**" clause — and the mean frame delta is 30.81 ms, above the budget, which the
prose attributes to the headless compositor. The evidence is honest; the *assertion* is not, and it is
the assertion the suite reports as green.
**Fix:** assert the worst case as well as the best — e.g. add
`R2-handoff-min-seam-fps` and compare it to `HANDOFF_FPS_FLOOR`, or compare the **maximum** frame delta
to `1000 / HANDOFF_FPS_FLOOR` and record the compositor caveat as a named `not-taken`-style exception
rather than a silent pass on the minimum.

### WR-08: Card 04 has zero sticky travel, so the four-card stack only stacks three deep

**File:** `src/components/projects/project-stack.tsx:39-48`, `:141`; `src/globals.css:335-344`
**Issue:** The stack container's flow height is
`calc(var(--project-card-height) * var(--project-card-count))` = `560 × 4` = **2240px**, and card 04's
declared offset is `--project-card-offset-3: 390px`. Its sticky travel is therefore
`2240 − 560 − 1680 = 0`: the card reaches its pinned `top` at exactly one scroll offset and leaves in
the same frame, so the fourth card never rises over the third. The container height is what the file
says it is *deliberately* — the four cards' own sum — because widening it would "pre-empt" the
`transitions[3].extra` `+15%` pin, and that pin was skipped by D-11. The net delivered behaviour is
that the spec's card-stack choreography is realised for three of four cards, and the phase records it
as a "recorded limit" rather than as a shortfall against the row.
**Fix:** the pin and the container height are separable — a container of
`calc(var(--project-card-height) * var(--project-card-count) + var(--project-card-offset-3))` gives card
04 its 390px of travel without adding a pin, a trigger, or any change to D-11's sticky mechanism. If the
height is to stay, record the delivered behaviour as three-of-four in the requirement ledger rather than
as a composition that "is reached".

### WR-09: The low-end cursor gate samples the heaviest second of the page's life and never recovers

**File:** `src/components/cursor/custom-cursor.tsx:185`, `:291-303`
**Issue:** `sampledMs`/`sampledFrames` start counting at the effect's mount — immediately after
hydration — and the decision is taken once, at 1000 ms, from `gsap.ticker` deltas. That window covers
the entrance curtain timeline (1.6 s per `hero.tsx`'s sequence), full-tree hydration, font application
and the first paint of every section. A capable device that dips below `CURSOR_FPS_FLOOR` (50) during
that second loses the custom cursor for the whole session: `lowEndOk` is set once and never re-read, so
there is no recovery path, and the failure is silent (the layer simply never mounts, which is
indistinguishable from the touch/reduced-motion gates). The evidence's own `lowEnd` observation was
produced by *forcing* the condition with a 1300 ms main-thread block, which is the opposite end of the
distribution from a cold start.
**Fix:** start the sample on the first `pointermove` rather than at mount (the visitor is looking at the
cursor by then), or take a second sample and only latch `lowEndOk` to `false` on two consecutive
sub-floor windows.

## Info

### IN-01: `download-cv-button.tsx` passes both `cvTop` and `data-cv-top`

**File:** `src/components/download-cv-button.tsx:67`, `src/components/magnetic-button.tsx:127`
**Issue:** `<MagneticButton cvTop data-cv-top>` sets the opt-in prop *and* spreads the literal
attribute. `MagneticButton` spreads `props` last, so the caller's `data-cv-top={true}` wins and the
rendered value is `"true"` rather than the `""` the conditional spread produces. Attribute-presence
selectors still match, so nothing breaks, but the "exactly one site opts in" claim is now expressed
twice on the same line.
**Fix:** drop the literal `data-cv-top` and keep `cvTop`.

### IN-02: A block `<div role="group">` is nested inside `MagneticButton`'s `<span>`

**File:** `src/components/sections/contact.tsx:98-105`
**Issue:** `MagneticButton`'s root is a `<span>` (CONVENTIONS (a)'s wrapper shape), and the contact
actions row inside it is a `<div role="group">`. A `div` is flow content and a `span` is phrasing
content, so the content model is invalid; it renders and hydrates correctly (the HTML parser does not
auto-close spans) but the markup no longer validates and the wrapper's `inline-flex` is doing layout
work it was not designed for.
**Fix:** let `MagneticButton` accept an `asChild`-style element, or wrap the row in a `<span>` with
`display: flex` / `role="group"`.

### IN-03: The cursor imports `MS_PER_SECOND` from a hero-named module

**File:** `src/components/cursor/custom-cursor.tsx:31`
**Issue:** `MS_PER_SECOND` is imported from `@/components/sections/hero-constants`, coupling the global
cursor to the hero section. The repo's own rule for exactly this case is stated in
`skills-constants.ts:37-43` — "declared locally rather than reused from another section's constants:
importing a hero or skills section's constants into the skills section would couple two unrelated
sections" — and `projects-constants.ts:21-27` does the same. The cursor is a third consumer with no
relation to the hero.
**Fix:** declare `MS_PER_SECOND` in `cursor-constants.ts` (or promote it to `src/lib/motion/tokens.ts`
and let all three read it).

### IN-04: An icon-only 48px ring is an enumerated `link.underline.reveal` carrier

**File:** `src/components/projects/card-arrow.tsx:41-54`; `08-UI-SPEC.md:678`, `:776`
**Issue:** The UI-SPEC describes row 4 as "**text link hover**" and resolves it as "a 1.5px `scaleX(0 →
1)` underline **inside the link's own line box**". `card-arrow.tsx`'s anchor branch is a 48px circular
icon ring with `border-current`; `[data-link-underline]::after` is `left: 0; right: 0; bottom: -4px`,
so hovering it paints a 48px-wide rule 4px below the circle — not an underline inside a line box.
`phase-08-micro.ts:200-204` then locks this file into the enumerated carrier set, so the divergence
becomes a pinned contract.
**Fix:** either drop `card-arrow.tsx` from the carrier set (the arrow already has its own
`data-card-arrow` hover rule in `globals.css:719-728`) or record the extension of row 4's scope to
icon-only links as an explicit conflict entry.

### IN-05: The row-4 unmask leaves `clip-path: inset(0)` on the incoming shell for the rest of the session

**File:** `src/hooks/use-section-handoff.ts:154-155`; `08-RENDERED-EVIDENCE.md:399-406`
**Issue:** The clip-path branch never clears its `to` state, so the experiência shell keeps an inline
`clip-path: inset(0px)` after the handoff completes (the evidence read confirms the inline value). A
`clip-path` is not the identity for *painting*: it clips descendants' outlines, shadows and any
overflow at the border box and it creates a stacking/clip context on a 100vh-class section for the rest
of the session. Nothing in the phase breaks today — no descendant of that shell overflows and no
sticky descendant exists — but it is a permanent structural change to a shell, applied by a
choreography, and it is not in the cleanup's paired teardown (`:172-182` removes only the scrim and the
two sticky properties).
**Fix:** clear the property in the cleanup (`incoming.style.removeProperty('clipPath')`) and/or add a
`clipPath` reset to the reduce path, so the "every write is paired" claim in the hook's own doc comment
is literally true for all three writes.
