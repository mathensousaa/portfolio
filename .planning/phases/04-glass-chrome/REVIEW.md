---
phase: 04-glass-chrome
reviewed: 2026-10-20T15:30:25Z
depth: deep
files_reviewed: 18
files_reviewed_list:
  - src/components/sections/header.tsx
  - src/components/sections/header-constants.ts
  - src/components/sections/navbar.tsx
  - src/components/sections/navbar-link.tsx
  - src/components/sections/dock.tsx
  - src/components/sections/dock-constants.ts
  - src/components/language-switcher.tsx
  - src/hooks/use-active-section.ts
  - src/hooks/use-scroll-progress.ts
  - src/hooks/use-proximity-magnify.ts
  - src/globals.css
  - messages/en.json
  - messages/pt-BR.json
  - docs/mockup-spec.json
  - scripts/probe/phase-04-glass.ts
  - scripts/probe/phase-07-header.ts
  - scripts/probe/phase-07-dock.ts
  - scripts/probe/phase-07-i18n.ts
  - scripts/probe/phase-08-a11y.ts
  - scripts/probe/phase-08-cursor.ts
  - scripts/probe/phase-04-entrance.ts
  - scripts/probe/render-reads-04.cjs
findings:
  critical: 1
  warning: 4
  info: 4
  total: 9
status: findings
---

# Phase 4: Code Review Report

**Reviewed:** 2026-10-20T15:30:25Z
**Depth:** deep
**Files Reviewed:** 18 (plus the four SUMMARY files, both evidence files and `docs/CONVENTIONS.md` as context)
**Status:** issues_found

## Summary

The phase's core architecture holds up under tracing. One glass recipe declared once and read by
`[data-dock-nav]`; the theme attribute written by the detector with no second writer, so the 80px
crossing is structurally a resize and not a recolour; the capsule derived from live rectangles;
the label tint unable to reach the marker's transform; the proximity hook with exactly one
`gsap.ticker.add`/`remove` pair, a settle path that releases before the caller's `onFrame`, and a
teardown that mirrors the attach. `useActiveSection`'s band-normalised division is sound — a
section's *share of the band* is the right unit for "which stage is being read", and the
later-wins tie rule then picks the painted-on-top stage. That bug was **pre-existing** (Phase 7's
`entry.intersectionRatio`), not introduced here; the fix is correct and it is the one commit in
this phase that changes user-visible behaviour beyond the glass.

I re-ran the gates rather than trusting the evidence files: `npx tsc --noEmit` → 0, `npm run probe`
→ `✓ all 37 probes passed`, `phase-04-glass` prints the recorded line, budget `61378/61440/62`.
The six amended pins are re-pinned, not loosened — `phase-07-dock` gained border/backdrop/gsap
negatives, and `phase-04-entrance`'s carrier clause turned a log line into three assertions. No
`any`, no `ts-ignore`, no inline trailing comments, no `eval`/`innerHTML`, no user input reaching a
style or an attribute, and every listener/ticker/observer I traced has a matching teardown.

The one blocking defect is a **responsive regression**: the dock's surface became `md+`-only.

## Critical Issues

### CR-01: The docked pill has no surface at all below 768px — six bare icons over the page

**File:** `src/globals.css:1105-1111` (the only surface rule), `src/globals.css:1135-1139` (docked
width, not gated), `src/components/sections/dock.tsx:239-247` (the contents paint nothing)

**Issue:** Phase 4 removed `DOCK_THEMES({ theme })` — which painted
`bg-[var(--dock-pill-background)]` on the dock's contents at **every** width — and moved the surface
onto `[data-dock-nav]` *inside* `@media (min-width: 768px)`. The docked **state**, however, is not
gated: `useScrollProgress` writes `data-dock-state='docked'` at any viewport, and
`[data-dock-state='docked'] [data-dock-contents]` flips `opacity: 1; visibility: visible` while
`[data-dock-items]` goes `visibility: hidden`. So on a phone (or any window under 768px) scrolled
past 80px the visitor sees the six 44×44 icon anchors, the hairline and the CV icon floating
directly over the hero / experience content with **no background, no `backdrop-filter` and no
shadow**. The built stylesheet confirms it — the only `[data-dock-nav]` background rule is wrapped
in `@media (min-width:768px)`. The CSS comment justifies the gate with "below `md` the same `<nav>`
is the wrapping link row", which is true of the *top* state only; the docked state below `md` was
never considered, and the rendered evidence was taken at 1440×900 only.
Secondary consequence in the same place: `[data-dock-state='docked'] [data-dock-nav] { width:
var(--dock-width); max-width: 100% }` (`globals.css:1135`) still applies at 375px, so the nav is
clamped to ~351px while `[data-dock-contents]`'s natural width is 349px plus the header's `px-3` —
the row has no room to centre in and visibly overflows its own box below ~360px.

**Fix:** keep the surface on the state that owns it instead of on the breakpoint. Either paint the
glass on the docked contents (which is what the pre-Phase-4 code did), or move `width`/
`max-width` into the same gate as the surface:

```css
/* the surface follows the STATE, not the breakpoint */
[data-dock-state='docked'] [data-dock-nav] {
  background-color: var(--pill-surface);
  color: var(--pill-content);
  -webkit-backdrop-filter: var(--glass-filter);
  backdrop-filter: var(--glass-filter);
  box-shadow: var(--glass-edge), var(--glass-lift);
}

@media (max-width: 767px) {
  [data-dock-state='docked'] [data-dock-nav] {
    width: 100%;
    max-width: 100%;
  }
}
```

Then add a rendered read at 375×812 to `render-reads-04.cjs`, because the phase's own criterion 1
is currently only proved where the bug cannot appear. (If the intent really is "no dock below
`md`", then `[data-dock-contents]` must also be `display: none` there — right now it is neither
filled nor hidden, which is the worst of the three options.)

## Warnings

### WR-01: The dock's CV anchor is the only interactive target in the pill with no focus ring

**File:** `src/components/sections/dock.tsx:293-301` (contrast with the ring at `:274`)

**Issue:** `data-dock-cv` is a real `<a>` in the tab order (the labelled `[data-cv-top]` button is
`display: none` while docked, so this icon *is* the CV affordance in that state), and it carries no
`focus-visible:[outline:…]` utility. `globals.css` no longer has a `[data-dock-link]:focus-visible`
rule either — it was retired in 04-04 on the grounds that "each anchor declares its own ring". That
claim is false for this anchor: only the six icon anchors and the four nav links declare one, so
the CV icon falls back to the UA ring, which paints outside the 44px box, at a different weight and
colour, against its six inset 2px neighbours. A keyboard visitor cannot tell which control has
focus by the site's own vocabulary.

**Fix:** add the same two utilities to the CV anchor (it already sits on `bg-tertiary` with an
`--tertiary-foreground` glyph, so `currentColor` gives a readable ring):

```tsx
className="... focus-visible:[outline:var(--dock-focus-ring-width)_solid_currentColor] focus-visible:[outline-offset:calc(-1*var(--dock-focus-ring-width))] ..."
```

and extend `phase-04-glass` clause 12 to walk all seven `[data-dock-contents] > a` targets rather
than the two files.

### WR-02: One `hovered` index serves both hover and focus, so losing the pointer erases the tooltip a focused anchor still owns

**File:** `src/components/sections/dock.tsx:177`, `:268-271`

**Issue:** `hovered` is set by `onMouseEnter`/`onFocus` and cleared by `onMouseLeave`/`onBlur` with no
provenance. Reproduce: Tab to the `mail` icon (tooltip "Contact", `hovered = 5`), then move the
pointer across a *different* icon (`onMouseEnter` → `hovered = 2`) and off the pill (`onMouseLeave`
→ `hovered = null`). The tooltip disappears while `mail` is still focused, which is exactly the
path D-10 requires to work ("the tooltip also on `:focus-visible`"). The reverse — hovering after a
focus — also points the tooltip at the wrong icon for the focused element. The rendered read only
measures each trigger in isolation, so the suite cannot see it.

**Fix:** track the two sources separately and derive the label, or clear only when neither applies:

```tsx
const [hovered, setHovered] = useState<number | null>(null)
const [focused, setFocused] = useState<number | null>(null)
const shown = hovered ?? focused
```

with `onMouseLeave={() => setHovered(null)}` and `onBlur={() => setFocused(null)}`.

### WR-03: Two of the new probe's "spec" assertions are circular or re-typed, not read from the spec

**File:** `scripts/probe/phase-04-glass.ts:112-115`, `:515-519`, and `docs/mockup-spec.json`

**Issue:** The file's header states "Every expectation about copy and geometry is read out of
`docs/mockup-spec.json` at run time". Two clauses do not:
1. `components.header.hover.magnify` was **added to the spec in this same phase**, so "MAGNIFY is
   deep-equal to the spec's magnify row" proves only that one authored file agrees with another
   authored file. SUMMARY 04-03 presents it as conformance ("deep-equal to the spec row"), and the
   probe's docblock repeats the framing. The real authority for those four numbers is D-05 in
   `04-CONTEXT.md` (`1 + 0.35·exp(-(d/100)²)`, lerp `0.18`, lift `3`), which the constants *do*
   match — so the values are right and the evidence is what is overstated. Same for
   `GLASS_FILTER`/`GLASS_EDGE`/`GLASS_LIFT` (`:113-115`), re-typed as literals with a comment that
   acknowledges it ("re-typed here only to assert them verbatim") without saying why the spec row
   cannot be read instead.
2. `assertDeepEqual({ ...capsuleTable }, { hero: 0, sobre: 0, … })` (`:515-519`) pins the mapping
   to a literal repeated in the probe. If the spec's v12 mapping and the constant both changed,
   the probe stays green while the spec and the code silently diverge.

This is not a vacuous probe — nothing here loosens — but it is weaker evidence than the phase
claims, and a future reader will over-trust it.

**Fix:** read the magnify row and the capsule mapping out of `docs/mockup-spec.json` (the row
exists now), and either delete the four re-typed literals or assert them *against* the spec row
rather than against a comment claiming they came from it. If a spec row genuinely does not carry a
value, say so in the clause instead of re-typing it.

### WR-04: `useActiveSection` returns a `bg` state that nothing reads, re-rendering the header on every section change for nothing

**File:** `src/hooks/use-active-section.ts:84-87`, `:91`, `:121`; `src/components/sections/header.tsx:78`

**Issue:** `apply()` writes `data-bg` and `data-dock-theme` imperatively *and* calls
`setBg(...)`; `Header` destructures only `{ activeIndex }`, and Phase 4 deleted the last consumer
(`DockProps.bg`) on the grounds that "a forwarded `bg` would have been a dead parameter" (SUMMARY
04-01). The dead parameter went; the dead state that fed it stayed. Every background change now
costs a `Header` → `NavBar` → `Dock` render whose only product is a field nobody reads — and it is
the kind of leftover the phase deleted ten constants for.

**Fix:** drop `bg` from the return type and the `setBg` call, leaving
`useActiveSection(): { activeIndex: number }`. `resolveBg` stays — it is what the attributes need.

## Info

### IN-01: Four exported constants still have no consumer anywhere in `src/` or `scripts/`

**File:** `src/components/sections/dock-constants.ts:68` (`DOCK_THEME_INPUT`),
`src/components/sections/header-constants.ts:46-48` (`DOCK_NAV_ATTR`, `DOCK_ITEMS_ATTR`,
`DOCK_CONTENTS_ATTR`)

**Issue:** `grep` across `src/`, `scripts/` and `docs/` finds each name exactly once — its own
declaration. Three are pre-existing Phase 7 leftovers, but this phase's stated standard is that
"nine constants were deleted rather than left dead", and `DOCK_THEME_INPUT`'s docstring calls itself
"the theme lookup's key" when `use-active-section` reads `ACTIVE_SECTION_WRITES.bg` instead.
**Fix:** delete them, or make the markup read them (`{...{ [DOCK_NAV_ATTR]: '' }}`) so the contract
is real. `DOCK_ABSOLUTE_SELECTORS` already re-types its two attribute names, so the "one home" story
is not currently true either.

### IN-02: Two adjacent docblocks, one of them orphaned

**File:** `src/components/sections/dock.tsx:109-118`

**Issue:** `/** The two absolutely-positioned parts of the dock, which take no room in the row's own
width. */` sits immediately above a *second* `/**` describing `naturalWidth`, so it documents
nothing — the constant it once described moved to `header-constants.ts` as
`DOCK_ABSOLUTE_SELECTORS`.
**Fix:** delete the orphaned block.

### IN-03: `restRef` is not re-captured when the active section changes while the pointer is on the row

**File:** `src/components/sections/dock.tsx:197-204`

**Issue:** `restRef` is only refreshed when the pointer is *not* over the active anchor **and**
`[data-magnify]` is absent. Scroll with the pointer resting on the dock and the section changes:
the new active anchor is not under the pointer but the attribute is present, so `restRef` keeps the
*previous* anchor's box and `width` falls back to it. Harmless today only because all six dock
icons are the same 44×44; the comment above `sync` claims the size comes "from the resting box
captured at rest", which is not what the guard does. Key the capture by index (or capture on
`activeIndex` change before the frame write) so the invariant is local rather than accidental.
**Fix:** store `{ index, width, height }` and refuse a resting box whose index differs.

### IN-04: `phase-04-glass`'s link-site clause asserts 1 while its message says "one per mapped row"

**File:** `scripts/probe/phase-04-glass.ts:387-389`

**Issue:** `count(dock, 'data-dock-link') !== 1` is correct for a single mapped site, but the
failure string reads "expected one per mapped row", which describes six. A future editor reading
only the message will "fix" the assertion in the wrong direction.
**Fix:** `expected exactly one mapped site for the six icons` — the wording `phase-04-entrance.ts`
already uses for the same check.

---

## Notes on the four falsified expectations

- **Active-section division (04-04 deviation 2)** — pre-existing, not introduced here: Phase 7
  shipped `entry.intersectionRatio`. The band-normalised replacement is correct; `rootBounds` under
  `-45% 0px -45%` *is* the band, `intersectionRect` is already clipped to it, and the `>=` tie rule
  then selects the topmost stage. The `band === 0` fallback to `intersectionRatio` is dead in
  practice but harmless.
- **`carriers` 6 vs 9** — the falsification is recorded, the raw total is kept beside it, and the
  clause now fails on both directions (six files, zero `data-nav-item` in `dock.tsx`). Accepted.
- **Capsule relative-vs-absolute `x`** and **the expanded marker's `items.offsetLeft`** — both are
  genuine fixes to a measurement, and both keep the failing value in the record. Accepted.

---

_Reviewed: 2026-10-20T15:30:25Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_
