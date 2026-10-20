# Phase 4 — Rendered Evidence

**Read:** 2026-10-20
**Reader:** `scripts/probe/render-reads-04.cjs` (committed; no dependency added, `package.json` and the lockfile byte-untouched)
**Build:** a production build produced by the canonical chain below (`rm -rf .next` first)
**Command:**

```
npx next start -p 4005
READ_BASE=http://localhost:4005 node scripts/probe/render-reads-04.cjs
node scripts/probe/render-reads-04.cjs                      # default base is :4005
```

**Viewport:** 1440 × 900, `deviceScaleFactor: 1`, one document per state (the docked read, the expanded
read and the six-anchor sweep each open a fresh page, so no reading is taken from a morph in flight).
**Machine-readable record:** `.planning/phases/04-glass-chrome/04-RENDERED-READS.json`.

## The stated limit

These are **single-pass reads on one machine**, taken once each, against one production build. A number
that is absent is evidence that the value did not happen in that read — not proof that it cannot happen.
Nothing here is averaged, retried for a prettier value, or adjusted in the page. Where a reading
disagreed with the plan it is in **Falsified expectations** at the bottom with its measured value and
what explains it; nothing was deleted.

Every sample waits until the value in question is stable across two consecutive reads (100 ms apart,
50 attempts), so a recorded number is a settled number rather than a frame mid-tween. Three readings
in the capsule's `x` are **relative** (`capsule.left − active.left`, and for the expanded marker
`indicator.left − markedItem.left`): the pill itself re-centres as its row grows, so the absolute left
legitimately moves while the relative one must not. The absolute lefts are recorded beside every
relative one, so the subtraction is visible rather than asserted.

## 1. Both pills wear one glass recipe, and zero `border-width`

`components.header.docked.variants` / `[data-dock-theme='dark']` · `borderWidth` is read from
`border-top-width` on the one `[data-dock-nav]` node.

| # | Read | Docked | Expanded (top) |
|---|------|--------|----------------|
| 1 | `backdrop-filter` | `blur(24px) saturate(1.8) brightness(1.06)` | `blur(24px) saturate(1.8) brightness(1.06)` |
| 2 | `background-color` | `oklab(0.11492 2.01050e-7 -0.00000999798 / 0.52)` | identical |
| 3 | `box-shadow` | `rgba(255, 255, 255, 0.28) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.18) 0px 10px 40px 0px` | identical |
| 4 | `border-top-width` | `0px` | `0px` |
| 5 | pill width | `349` | `438` |
| 6 | pill height | `56` | `56` |

The two states are one node, so the material is one declaration read twice. The comparison that matters
is rows 1–4: **identical in both states**, with no `border` property anywhere and the inset edge carried
by the shadow list.

## 2. The capsule marks the section and does not move on hover

`navPill.behaviour` · measured in both states, three reads each: at rest, while a **different** item is
hovered, and (expanded) with the marker's absolute left beside its item's so the subtraction is visible.

| # | Read | Value |
|---|------|-------|
| 7 | dock capsule `x` at rest (against the active icon) | `0` |
| 8 | dock capsule `width` at rest | `44` |
| 9 | dock capsule `x` while a different icon is hovered | `−0.33` |
| 10 | dock capsule `width` while a different icon is hovered | `44` |
| 11 | dock capsule absolute left, rest → other hovered | `551.5 → 535` |
| 12 | expanded marker `x` at rest | `0` |
| 13 | expanded marker `width` at rest | `92` |
| 14 | expanded marker `x` while a different label is hovered | `0` |
| 15 | expanded marker `width` while a different label is hovered | `92` |
| 16 | hovered label colour | `oklch(0.98611 0.03648 102.074)` (full cream) |
| 17 | idle label colour | `oklch(0.709 0.01 56.259)` (the theme's muted token) |

Rows 7–11: the pointer moved onto the **last** icon, to the right of the active one, so the marker's
`x` is the only thing that could have moved — and it did not (0.33 px, the sub-pixel of a box that grew
behind it). Row 11 is the honest pair: the absolute lefts differ by 16.5 px because the *row* re-centres
as it grows; the marker is on its icon in both. Rows 12–15: the expanded marker's absolute left moved by
25 px for the same reason and its relative `x` stayed at exactly `0`. Rows 16–17: the hover is a tint,
not a move.

## 3. Six icons, one `aria-current`, a tooltip on hover **and** focus, no progress bar

`docked.pillContents[0]` + D-10 · count and tooltip text read from the DOM.

| # | Read | Value |
|---|------|-------|
| 18 | `[data-dock-link]` count | `6` |
| 19 | icon box | `44 × 44` |
| 20 | tooltip opacity on hover | `1` |
| 21 | tooltip opacity on keyboard focus | `1` |
| 22 | tooltip text, hovered | `Skills` |
| 23 | tooltip text, focused | `Skills` |
| 24 | focus ring, dock anchor | `2px solid`, `outline-offset: -2px`, colour `= currentColor` |
| 25 | focus ring, expanded anchor | `2px solid`, `outline-offset: -2px`, colour `= currentColor` |
| 26 | progress surface | none — `phase-04-glass` asserts `progress 0` across the six retirement files |

Rows 24–25 are the rendered ring: `outline-style: solid`, `outline-width: 2px`,
`outline-offset: -2px` — an inset of exactly the ring's width, so it draws inside the 44 px target and
never changes the row's geometry — and `outline-color` is byte-equal to the element's own `color`, so
the ring reads the item's colour and coins no token. The reduced-motion belt removes the dock's
transitions and does not touch the ring, so it survives the preference.

## 4. Hovering magnifies the item and widens the row; the space beside the pointer opens

`header.hover.magnify` + D-05 · the gap is measured **edge to edge between two icons' glyphs** (for the
expanded state, between two labels' own boxes), not between two item boxes — a constant CSS gap cannot
pass for an opening one, because the box write moves the marks themselves.

| # | Read | Rest | Hovered | Delta |
|---|------|------|---------|-------|
| 27 | dock pill width | `349` | `395` | `+46` |
| 28 | dock gap beside the pointer | `28` | `35.09` | `+7.09` |
| 29 | dock gap after the pointer leaves | `28` | — | back to `28` |
| 30 | dock item boxes, rest | `[44, 44, 44, 44, 44, 44]` | — | — |
| 31 | dock item boxes, pointer on the third | — | `[47.91, 54.55, 59.38, 54.67, 48, 44.95]` | box 2 `+15.38` |
| 32 | expanded nav width | `438` | `487.98` | `+49.98` |
| 33 | expanded gap beside the pointer | `36.11` | `43.86` | `+7.75` |

Row 31 is what makes row 27 real: the box under the pointer (index 2) grew by 15.38 px and its two
neighbours by ~10.6 px each — the row widens because the **items** widened, not because a transform
painted outside the layout. Row 29 is the settle: the gap returns to its resting 28 px once the pointer
leaves, so the growth is not a one-way ratchet.

## 5. One model, and the item under the pointer is what grows

`header.hover.magnify` · the shape of the growth, read off the six boxes rather than asserted.

| # | Read | Value |
|---|------|-------|
| 34 | peak scale at the pointer | `59.38 / 44 = 1.3495` — the model's `1 + 0.35` at `d ≈ 0`, the lerp settled |
| 35 | scale at the nearest neighbours | `54.55 / 44 = 1.2399` and `54.67 / 44 = 1.2425` |
| 36 | scale at the row's far ends | `47.91 / 44 = 1.089` and `44.95 / 44 = 1.022` — the Gaussian's tail, not a cliff |
| 37 | dock and expanded same model | both callers read `MAGNIFY`; `phase-04-glass` prints `magnifyCallers 2` and one `gsap.ticker.add(` in one hook |

## 6. The wordmark and the language toggle do not move

D-12 · four raw `x` values and the two deltas.

| # | Read | Value |
|---|------|-------|
| 38 | logo `x`, rest → nav magnified | `16 → 16` |
| 39 | toggle `x`, rest → nav magnified | `1302.8 → 1302.8` |
| 40 | toggle right edge, rest → magnified | `1424 → 1424` |
| 41 | `logoDx` / `toggleDx` | `0` / `0` |

The nav grew 49.98 px between the two reads and neither flanking box moved by a hundredth of a pixel:
the `grid-cols-[1fr_auto_1fr]` centre absorbs the growth.

## 7. Under reduced motion nothing magnifies, and the metaphor still works

D-11 · emulated with `reducedMotion: 'reduce'` on a fresh context.

| # | Read | Value |
|---|------|-------|
| 42 | largest box delta, pointer over an icon | `0` |
| 43 | gap delta, same | `0` |
| 44 | capsule still marks the section | `true` — `capsuleLeft 647.5 = activeLeft 647.5` |
| 45 | icons whose `href` resolves to a shipped section | `6` of `6` |

Rows 42–43: all six boxes read `44` with the pointer parked on one of them — the hook attaches nothing
under the preference, so the box write never runs. Rows 44–45: the capsule is still positioned (a policy
write from the active section, not a frame write) and every anchor keeps its `href`, so navigation and
the "you are here" marker are untouched by the preference.

## 8. The page surface, and the six carriers

D-12 · `scrollWidth` vs `innerWidth`, the six named carrier roles, and the attribute total beside them.

| # | Read | Value |
|---|------|-------|
| 46 | `document.scrollWidth` | `1440` |
| 47 | `window.innerWidth` | `1440` |
| 48 | carriers present, by role | `6` of `6` — header, wordmark, nav, nav items, CV affordance, language group |
| 49 | `[data-nav-item]` elements in total | `9` (see Falsified 1) |
| 50 | dock anchors | `6` |
| 51 | page-surface tuple (`phase-08-a11y`) | `overflowXHidden 0 / shellMinWidth 0 / shellClip 0 / nonVisible 0` |

## The capsule's index, per section

`NAV_CAPSULE_SECTION_INDEX` · stepped through the six anchors (a native `#anchor` jump, then a second of
settling), reading which label the marker's own rectangle covers. `current` is the nav's `aria-current`
index, recorded beside it so the mapping and the marker cannot disagree silently.

| # | Section | Scroll | Marker index | `aria-current` | Marker left | Item lefts |
|---|---------|--------|--------------|----------------|-------------|------------|
| 52 | hero | `0` | `0` | `0` | `445.17` | `[445.17, 537.17, 625.17, 733.17]` |
| 53 | sobre | `1384` | `0` | `0` | `551.5` | `[507, 599, 687, 795]` |
| 54 | skills | `2145` | `1` | `1` | `599.5` | `[507, 599, 687, 795]` |
| 55 | projetos | `3003` | `2` | `2` | `687.5` | `[507, 599, 687, 795]` |
| 56 | experiencia | `5483` | `3` | `3` | `795.5` | `[507, 599, 687, 795]` |
| 57 | contato | `9010` | `3` | `3` | `795.5` | `[507, 599, 687, 795]` |

The table is the spec's mapping exactly — `hero 0, sobre 0, skills 1, projetos 2, experiencia 3,
contato 3` — and the dock's own capsule agrees with it in the compact state
(`capsuleLeft 791.5 = activeLeft 791.5`, delta `0`).

## Falsified expectations

Four numbers in this phase's plan did not survive contact with the page. Each is recorded with the
value that was measured and the reading that explains it; none was smoothed, retried or deleted.

1. **`surface.carriers` — the plan expected `6` elements; the attribute is on `9`.**
   The plan describes the read as "count the elements carrying the nav-item attribute" and expects 6.
   Measured: `document.querySelectorAll('[data-nav-item]').length === 9` — the header root, the
   wordmark, the nav, the four nav items, the CV anchor and the language group. The six the plan means
   are the six **carriers D-12 names**, one per file in `phase-04-entrance.ts`'s `CARRIER_FILES`, which
   is a file count and not an element count. `carriers` therefore counts the six named carrier roles and
   each is proven present (`6` of `6`, `carriersMissing: []`); the raw element total is recorded beside
   it as `carriersTotal: 9`. A reader who wants the raw count has it, and a reader who wants the six has
   them.

2. **The expanded marker painted 44.5 px right of the label it marked while docked.**
   First pass, measured: `indicatorLeft 643.5` against `itemLefts[1] = 599` for `skills` — a full item's
   offset, and the coverage walk therefore reported index `2` for a marker whose width (`88`) is
   `Skills`' own. Cause: the marker's containing block is the pill's padding box and its declared `left`
   is `var(--nav-pill-padding)`, but while docked the row is 426 px wide inside a 349 px pill and
   overflows it symmetrically by 38.5 px a side, so the row's left edge is not the padding edge. The
   marker is `opacity: 0` while docked — this was never visible — but it was wrong. **Fixed** in
   `navbar.tsx` (`placeIndicator` writes `left` from `items.offsetLeft`, which *is* the padding at the
   top state, so the painted position there is unchanged), and the table above is the post-fix read.

3. **Two of the six sections could never be marked at all.**
   First pass, measured: a 60 px scroll sweep from 0 to 10500 produced exactly four active states —
   `[[0, top], [720, sobre], [1560, skills], [8520, contato]]`. `projetos` and `experiencia` were never
   the active section at any scroll position, so the capsule and the pill's theme stayed on `Skills`
   while the visitor read them. Cause: `entry.intersectionRatio` divides by the **section's own height**,
   and the pinned stages are 2869 px and 3372 px tall against `Skills`' 846 px, so a stage that covers the
   whole 90 px reading band scored `0.031` against `0.106`. **Fixed** in `use-active-section.ts`: the map
   now stores the section's share of the band (`intersectionRect.height / rootBounds.height`), so
   "covers the band" is the unit and the existing later-wins tie rule picks the stage painted on top —
   the one being read. The table above is the post-fix read, and the fix is what makes the plan's
   expected mapping reachable at all.

4. **The first expanded-state read captured a morph in flight, not a state.**
   First pass, measured: `expanded.widthRest 438` but `expanded.widthHover 349` — the *docked* width —
   with `itemLefts` 44.5 px out of place. The document had been scrolled to the docked state and back
   inside one page, and the 380 ms width morph was still settling when the second read landed. The
   reader now opens a **fresh document per state** (docked, expanded, sweep, reduced-motion), so no
   reading is taken across a state change. This is an instrument correction, not a page change.

Two instrument corrections inside the reader, recorded for the same reason: the focus read of the
tooltip was first taken after `blur()` (text `''`), and now reads while the anchor is still focused; and
`waitForSelector` needed `state: 'attached'` because the dock's anchors are `visibility: hidden` in the
top state — an element that exists and is not visible is exactly the state the morph is built on.

## What this file does not prove

- It does not prove the blur is *perceived* on every background — one frame at one viewport on one
  machine is a reading, not a colour-science claim.
- It does not prove the magnify is smooth; it proves the model's shape at the frame the sample settled
  on. Frame timing is `phase-08-perf`'s subject.
- It does not re-read the other phases' criteria; `0/0/0/0` and the carrier counts are quoted from the
  suite's own output because they are its subject, and the gate records the suite.
