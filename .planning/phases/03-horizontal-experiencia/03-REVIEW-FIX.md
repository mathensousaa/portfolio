---
phase: 03-horizontal-experiencia
fixed_at: 2026-10-20T00:00:00Z
review_path: .planning/phases/03-horizontal-experiencia/REVIEW.md
iteration: 1
findings_in_scope: 13
fixed: 13
skipped: 0
status: all_fixed
---

# Phase 3: Code Review Fix Report

**Fixed at:** 2026-10-20
**Source review:** `.planning/phases/03-horizontal-experiencia/REVIEW.md`
**Iteration:** 1

**Summary:**

- Findings in scope: 13 (8 warnings, 5 infos)
- Fixed: 13
- Skipped: 0
- Additional defect surfaced by the re-measurement: 1 (fixed, recorded below)

**Where the gates ran.** `workflow.use_worktrees` is `false` in `.planning/config.json`, so every fix
was applied and committed in the main checkout, not an isolated worktree. The chain
(`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json
&& npm run probe`) was run after every fix in that checkout; its final output is reproducible from
the tree as committed.

## Fixed Issues

### WR-01: the below-`md` guard was mount-only

**Files modified:** `src/components/experience/experience-stage.tsx`, `src/globals.css`,
`scripts/probe/phase-03-experience.ts`
**Commit:** `c9eba8e`
**Applied fix:** The breakpoint is now reactive state — `useListOnlyViewport` reads
`matchMedia(LIST_ONLY_QUERY)` in a lazy initialiser and subscribes to `change`, and the effect's
dependencies are `[reducedMotion, listOnly]`, so crossing 768 tears the trigger down and re-runs the
effect. `src/globals.css` gained the CSS counterpart (`@media (max-width: 767px)` neutralising the
pinned wrapper height, the sticky stage, the pinned layer and the list-slot clip), so the list is the
layout in the frame before React re-renders. Clause 11 now asserts the subscription, the dependency
pair, the shared breakpoint number (read from the stage's own query) and each of the four media
rules.
**Live verification:** at 1440 the stage is `pinned`/`sticky`/wrapper `3060`; resized live to 700 it
flips to `mode=list`, `position: static`, pinned layer `none`, wrapper `2258`; resized back to 1440 it
returns to `pinned`/`sticky`/`3060`. No reload at any step.

### WR-02: travel was 1.33 viewports of scroll, not the approved 2.4–2.8

**Files modified:** `src/components/experience/experience-constants.ts`,
`src/components/experience/experience-stage.tsx`, `src/globals.css`, `scripts/probe/phase-06-timeline.ts`,
`scripts/probe/phase-08-handoff.ts`, `docs/mockup-spec.json`
**Commit:** `2fa8be6`
**Applied fix:** Chose to **raise the travel into the band**, not to restate the band. The wrapper
and the travel are now separate quantities: `--experience-travel-height` is the scroll the track
consumes, `max(2.4 viewports, 0.72 × overflow)`, and the wrapper is `max(calc(100svh + travel),
content box)`. `EXPERIENCE_TRAVEL_MIN_VIEWPORTS` moved 2 → 2.4 with its doc rewritten, the spec's
`travel` sentence now says what is measured, and the handoff and timeline probes pin the new
declaration and value.
**Re-measured:** wrapper `3060px` (`900 + 2160`), scroll consumed `2159px` = **2.40 viewport
heights** (formula value 2160), overflow `2916px`, track `4212px`.

### WR-03: `roles[0]` / `roles[length-1]` were unguarded

**Files modified:** `src/components/sections/experience.tsx`
**Commit:** `81709ca`
**Applied fix:** `if (roles.length === 0) return null` after the hooks and before the span
derivation, with the reason recorded (Server Component → route-level 500). No placeholder copy
invented.

### WR-04: the entrance was wired to `onEnter` only

**Files modified:** `src/components/experience/experience-stage.tsx`,
`scripts/probe/phase-03-experience.ts`
**Commit:** `91428f4`
**Applied fix:** The entrance now starts from `onEnter`, `onEnterBack` **and** `onRefresh` guarded by
`self.progress > 0`, so an up-scroller and a mid-section load resolve to the resting state while a
load above the section still waits for the real entrance. Clause 12 asserts both callbacks and the
settled-state guard.
**Live verification:** loaded the page already at scroll `6675` (inside the window) — all seven
cards read `translateY 0`, i.e. the `gsap.from` start value is no longer stranded.

### WR-05: probe clause 13 divided the viewport, not the `100cqw` container

**Files modified:** `scripts/probe/phase-03-experience.ts`
**Commit:** `bf66d96`
**Applied fix:** The identity is now evaluated at the padded container. A new `resolveGutterPx`
evaluates the stylesheet's own `--gutter: clamp(20px, 5vw, 80px)` at the 1440 reference (`72px`),
the container is `1440 − 2 × 72 = 1296`, and the card must equal the rendered read's `540px`; the
fill is required to close at `1296`, not `1440`. The clause can now fail.
**Container-based result:** `(1296 − 3 × 72) / 2 = 540`; `2 × 540 + 3 × 72 = 1296` — closes.

### WR-06: the rendered-read script lived in `$TEMP`

**Files modified:** `scripts/probe/render-reads.cjs` (new), `03-RENDERED-EVIDENCE.md`,
`03-RENDERED-READS.json`
**Commits:** `16c452d`, `a1a08d4`
**Applied fix:** The reader is committed as `scripts/probe/render-reads.cjs` (documented
`READ_BASE`, no `NODE_PATH` needed, no dependency added). The evidence file's command block now
points at the committed path, and `03-RENDERED-READS.json` was regenerated by it.
**New file created:** yes — `scripts/probe/render-reads.cjs`, which the finding asked for.

### WR-07: handoff clause 18's numeric loop was a tautology

**Files modified:** `scripts/probe/phase-08-handoff.ts`
**Commit:** `2f2b75a`
**Applied fix:** Kept the strong half (the exact wrapper `height:` declaration and the `100svh` stage
rule, both asserted as literals) and deleted the loop, including the undocumented `2462` input. The
DOM identity it claimed to verify is now taken from the live DOM in `render-reads.cjs`:
`sectionHeight 3372 = 112 + 3060 + 200`, from two independent rectangle reads.

### WR-08: dimming to `0.65` put body copy at 3.50:1

**Files modified:** `src/globals.css`, `scripts/probe/phase-03-experience.ts`
**Commit:** `4a391a0`
**Applied fix:** Raised `--experience-dim-opacity` to **0.76** and corrected the comment (it no
longer claims the 3:1 floor is the target; it states the measured ratios and the AA threshold). The
chip stays at `0.5` — non-text, `aria-hidden` decoration. The probe pins `0.76` with the reason.

**Re-measured dim ratios** (gamma-space composite over `--primary`, the same arithmetic the review
used and which reproduces the review's 3.50 / 3.85 figures exactly at 0.65):

| Token | at 0.65 (before) | at 0.76 (after) |
|---|---|---|
| `text-muted-on-cream` on cream | `3.50:1` | `4.61:1` |
| `--green-deep` on cream | `3.85:1` | `5.16:1` |

### IN-01: four consumer-less exports

**Files modified:** `src/components/experience/experience-constants.ts`,
`scripts/probe/phase-06-timeline.ts`
**Commit:** `135bbb3`
**Applied fix:** Deleted `MS_PER_SECOND`, `MARK_SIZES`, `EXPERIENCE_LIST_ATTR` and
`EXPERIENCE_PINNED_ATTR`, plus the two probe lines that asserted the deleted constants against their
own literals. The header's writer/reader claim now holds for what remains.

### IN-02: `[data-experience-mode='list']` had no writer

**Files modified:** `src/components/experience/experience-constants.ts`,
`src/components/experience/experience-stage.tsx`, `src/globals.css`,
`scripts/probe/phase-03-experience.ts`
**Commit:** `b3293ce`
**Applied fix:** Declared `EXPERIENCE_MODE_LIST = 'list'` and wrote it on both paths that have
nothing to travel (zero-overflow measurement and cleanup) instead of removing the attribute, so the
stylesheet's `list` rule has a producer. A clause asserts the constant and the two writes.

### IN-03: the rail's container was zero-height

**Files modified:** `src/globals.css`, `src/components/experience/experience-rail.tsx`,
`scripts/probe/phase-03-experience.ts`
**Commit:** `fc37602`
**Applied fix:** Added `--experience-rail-label-height` and `--experience-rail-height` (dot + chip +
two gaps + the label's own size × leading, all derived) and applied it via a new `.experience-rail`
class on the rail root. The probe asserts the class, the derived token and the `min-height`.

### IN-04: `MARK_RENDER_PX = 46` retyped the geometry

**Files modified:** `src/components/experience/experience-mark.tsx`,
`scripts/probe/phase-03-experience.ts`
**Commit:** `545b1b9`
**Applied fix:** The mark imports `MARK_SIZE_CARD_PX` / `MARK_SIZE_CHIP_PX` and picks the intrinsic
box from `data-size`. The local `46` is gone; a clause fails if it returns.

### IN-05: the eyebrow's bare `04`

**Files modified:** `src/components/sections/experience.tsx`
**Commit:** `5c59922`
**Applied fix:** `SECTION_INDEX = '04'` beside `EYEBROW_SEPARATOR`, used by the template.

## Additional defect found while re-measuring (not in REVIEW.md)

### The track outran the rail fill: GSAP's default ease against a linear fill

**Files modified:** `src/components/experience/experience-stage.tsx`,
`scripts/probe/phase-03-experience.ts`
**Commit:** `f656d8f`
**Applied fix:** `trackTo` declared no `ease`, so the track took GSAP's `power1.out` while the fill
and `deriveStates` were linear. Measured at 25 % / 50 % / 75 % of the scroll the track sat at
`43.75 % / 75 % / 93.75 %` of its travel (`x` `−1275.75 / −2187 / −2733.75`): the card painted under
the rail's midpoint was not the one the counter named. `trackTo` now declares `ease: 'none'` and a
clause pins the shared linear ease on both tween destinations; the midpoint reads `−1458`, exactly
half of `2916`.
**Note:** this is a **logic** change, verified by the rendered read rather than by a type or lint
check — `fixed: requires human verification` for the “one linear map is the right feel” judgement,
though the desync itself is measured, not assumed.

## Planning deltas recorded rather than silently applied

- `03-CONTEXT.md` D-05 says the inactive card dims to “~0.65” and D-02/`specifics` state a
  `2.4–2.8` viewport travel. The code now ships `0.76` (AA for dimmed body copy) and an explicit
  2.4-viewport travel; both deviations are stated in the code comments, the spec sentence and the
  evidence file. `03-CONTEXT.md` itself was not rewritten — it is the planning record.

## Verification

- Chain after every fix, in the main checkout: `npx tsc --noEmit`, `npm run lint`, `npm run build`,
  `npx tsc -p tsconfig.probe.json`, `npm run probe`.
- Final clean run (`rm -rf .next` first): `GATE_EXIT=0`, `✓ all 36 probes passed`.
- Byte line unmoved: `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)`.
- Suite still 36 probes: clauses were amended in place, no entry added or removed.
- No `requestAnimationFrame(` added; `src/lib/motion/tokens.ts` untouched; no new plugin.

---

_Fixed: 2026-10-20_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
