# Phase 3: Nav Collapse & Expand - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-02
**Phase:** 03-nav-collapse-expand
**Areas discussed:** The measured cause, The expanded end's width, The interpolation switch, Whether
`dock.tsx` moves, Resting-width parity, Magnify suspension, Reduced motion, Probe design, Rendered
evidence form, Spec row disposition, Fallback

---

## The measured cause

The brief's suspected cause was `fitPill` writing the measured width in the same frame the state
attribute flips. That is true of the **down** crossing only.

| Option | Description | Selected |
|--------|-------------|----------|
| Trust the brief | Blame the inline write; move it behind a forced reflow | |
| Measure both directions first | Sample `getComputedStyle(nav).width` per frame and read the transition off `getAnimations()` | ✓ |

**User's choice:** none — the owner was unavailable; the phase brief requires the cause be verified.
**Notes:** Baseline, 46 frames per crossing, **one distinct width each**: down `536.172px → 349px` in
one frame; up `349px → 536.172px` in one frame. With `interpolate-size: allow-keywords` injected and
`auto` still the top width, down interpolated (22 widths) but up did not (3 widths, done by ~48ms) —
`auto` resolves from the element's own animating used width. Recorded as D-03.

---

## The expanded end's width

| Option | Description | Selected |
|--------|-------------|----------|
| `width: max-content` | A content keyword whose resolved size does not feed back from the used width → stable interpolation end, still fits the labels | ✓ |
| Keep `auto` + `interpolate-size` | Measured: up snaps within ~48ms | |
| Write the measured px inline in both states | Needs a measurement every sync, a clear-after-transition path and a reduce branch; pins the pill between locale/resize changes | |
| JS `nav.animate()` with two measured widths | Works everywhere but adds an animation manager and a second source of truth for the width | |

**User's choice:** none — resolved from the measurements and from the owner's "a largura tem que estar
animada".
**Notes:** After injecting the candidate rule, up produced 22 distinct widths over the full 380ms and
down 22 — with the shipped duration and ease untouched. Recorded as D-01/D-02.

---

## The interpolation switch

| Option | Description | Selected |
|--------|-------------|----------|
| `interpolate-size: allow-keywords` on `[data-dock-nav]` | Scoped to the pill; enables keyword↔length interpolation for it alone | ✓ |
| On `:root` | Enables keyword↔length transitions site-wide — a blast radius this phase does not own | |
| `calc-size()` in the width declaration | Same engine support, more expression to explain, no extra benefit | |

**User's choice:** none. **Notes:** `calc-size()` and `interpolate-size` ship together; the narrower
selector is what keeps the change local.

---

## Whether `dock.tsx` moves

| Option | Description | Selected |
|--------|-------------|----------|
| No change | `fitPill`'s top-state `''` clearance is what hands the width to the stylesheet keyword | ✓ |
| Capture a `from` value and force a reflow | Correct, but a second reader of the same geometry and a new failure mode (a stale pin) | |
| Always write an inline width | Pins the resting top width; stale after a locale switch | |

**User's choice:** none. **Notes:** The measured post-change series shows the stylesheet alone driving
both directions, with `fitPill` still writing only the docked end. Recorded as D-04.

---

## Resting-width parity

| Option | Description | Selected |
|--------|-------------|----------|
| Accept the keyword's own resolution | Measured 536.172px top / 349px docked at 1440, 1024 and 768, identical before and after | ✓ |
| Pin the measured px to guarantee parity | Unnecessary: the keyword resolves to the same number and the header rects did not move | |

**User's choice:** none. **Notes:** Header children (`[16, 48.39] [390.08, 659.83] [1302.8, 121.2]` at
1440) identical before and after; 390's tab bar 366px both ways. Recorded as D-05.

---

## Magnify suspension

| Option | Description | Selected |
|--------|-------------|----------|
| Keep the existing `:has([data-magnify])` override | Measured: a flip under the pointer shows no width animation | ✓ |
| Drop the override in favour of the new keywords | Would make the pill trail its own boxes — the defect the override exists for | |

**User's choice:** none. **Notes:** `phase-04-glass`'s ordering clause (override after the morph rule,
no `!important`, no `width var(`) stays green. Recorded as D-07.

---

## Reduced motion

| Option | Description | Selected |
|--------|-------------|----------|
| Use the existing belt | It already removes `[data-dock-nav]`'s transitions with `!important`; measured 0 animations, instant change | ✓ |
| Add a `matchMedia` branch in `dock.tsx` | A second reader of the same preference and a new code path for nothing | |

**User's choice:** none. Recorded as D-08.

---

## Probe design

| Option | Description | Selected |
|--------|-------------|----------|
| Static preconditions + committed rendered read | The static clause names the two declarations; the read records the per-frame series | ✓ |
| A static clause asserting "a transition is declared" | Already exists in `phase-07-dock`; proves nothing about intermediate values | |
| Source-grep for `getAnimations()` in app code | The app writes no animation; a grep would assert the opposite of the design | |

**User's choice:** none. **Notes:** New probe `phase-nav-morph.ts`, label `nav-morph`, appended to
`run.cjs` (39 → 40). Recorded as D-09/D-10.

---

## Rendered evidence form

| Option | Description | Selected |
|--------|-------------|----------|
| A committed `render-reads-nav.cjs` writing a JSON read | Re-runnable from a clean clone, the `render-reads-04.cjs` precedent | ✓ |
| A markdown table of pasted numbers | Not reproducible | |
| Only the static probe | Cannot see an intermediate value | |

**User's choice:** none. Recorded as D-10.

---

## Spec row disposition

| Option | Description | Selected |
|--------|-------------|----------|
| Amend `dockMorph.mechanism` and `steps` | Records how both ends became interpolatable; `duration`/`ease`/`trigger` unchanged | ✓ |
| Leave the spec | The row would describe a morph the code no longer implements literally | |
| Amend `duration` to match the spec's 300ms elsewhere | Out of scope; the 380ms is pinned by `phase-07-dock` and is the shipped gesture | |

**User's choice:** none. Recorded as D-12.

---

## Fallback

| Option | Description | Selected |
|--------|-------------|----------|
| Document `interpolate-size` as a progressive enhancement | Without it the widths and every other property are unchanged; the morph steps as today | ✓ |
| Add a JS fallback animation | Two animation engines for one gesture, and a new code path to keep in sync | |

**User's choice:** none. Recorded as D-13.

---

## the agent's Discretion

The owner was unavailable for the whole discussion. Every grey area above was resolved from
`ROADMAP.md` § Phase 3, `REQUIREMENTS.md` `V12-NAV-01/02`, the owner's recorded words and the
measurements — each recorded as a numbered decision in `03-CONTEXT.md`.
