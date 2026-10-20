---
phase: 03-horizontal-experiencia
reviewed: 2026-10-20T00:00:00Z
depth: deep
files_reviewed: 19
files_reviewed_list:
  - src/components/experience/experience-stage.tsx
  - src/components/experience/experience-card.tsx
  - src/components/experience/experience-list.tsx
  - src/components/experience/experience-mark.tsx
  - src/components/experience/experience-rail.tsx
  - src/components/experience/experience-constants.ts
  - src/components/sections/experience.tsx
  - src/globals.css
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-03-experience.ts
  - scripts/probe/phase-03-budget.ts
  - scripts/probe/phase-03-props.ts
  - scripts/probe/phase-01-experience.ts
  - scripts/probe/phase-06-timeline.ts
  - scripts/probe/phase-06-a11y.ts
  - scripts/probe/phase-08-handoff.ts
  - scripts/probe/run.cjs
  - docs/mockup-spec.json
findings:
  critical: 0
  warning: 8
  info: 5
  total: 13
status: findings
---

# Phase 3: Code Review Report

**Reviewed:** 2026-10-20
**Depth:** deep
**Files Reviewed:** 19
**Status:** findings

## Summary

Scope was taken from the nine phase commits (`ec49150` … `f32a065`) plus the four SUMMARY files,
`03-GATE-EVIDENCE.md` and `03-RENDERED-EVIDENCE.md`. I re-ran the gate's probe half myself
(`npx tsc -p tsconfig.probe.json` → exit 0; `npm run probe` → `✓ all 36 probes passed`), so the
suite really is at 36 and the phase's own probe really runs.

What is sound: the progress math cannot produce a non-finite translate (the overflow is clamped at
zero, the zero-height viewport returns before any division, and the tween destination is a
function re-read on refresh); the travel height is written as a CSS custom property rather than
tweened, so a resize cannot leave a stale translate; `companyLogoUrl` reaches `<Image>` as a literal
prop from `src/lib/mock/experiences.ts`, is never concatenated into a selector or a `url()`, and the
probe verifies each value names a file that exists on disk; the teardown removes the refresh
listener, kills the trigger and the timeline and restores the mode attribute on a reduced-motion
flip; the heading and the `<ol>` sit outside the subtree the list mode hides, and the decoration is
`aria-hidden` while the `<ol>` stays in the accessibility tree (sr-only, not `display:none`) in
pinned mode. Of the three recorded falsified expectations, **540 vs 612 is not a product defect**
(the rendered 540px is the correct value — the plan's arithmetic divided the viewport instead of
the padded container) and **the pre-fix "never pinned" state is genuinely fixed**; the 2.33-viewport
item is a real deviation and is reported below, with the number corrected.

---

## Warnings

### WR-01: The below-`md` guard is evaluated once at mount, with no CSS counterpart — resizing below 768 leaves the track pinned

**File:** `src/components/experience/experience-stage.tsx:105` (`if (window.matchMedia(LIST_ONLY_QUERY).matches) return`), `:236` (`dependencies: [reducedMotion]`), `src/globals.css:573-597`
**Issue:** The list fallback is chosen only inside the effect, whose only dependency is
`reducedMotion`. There is no `matchMedia(...).addEventListener('change')`, and the pinned rules in
`globals.css` are keyed on `[data-experience-mode='pinned']` with **no** `@media (min-width: 768px)`
around them. So a desktop visitor who narrows the window past 768px (or a tablet that crosses the
boundary on rotation) keeps `data-experience-mode="pinned"`, keeps the 100svh sticky stage, keeps
the sr-only `<ol>`, and is served the horizontal track at 600px — exactly the state D-08 says must
render the list. `onRefresh` cannot recover: the overflow is still non-zero at 600px, so it
re-writes `pinned`.
**Fix:** Express the breakpoint in the stylesheet so CSS can win without JS:
```css
@media (max-width: 767px) {
  [data-experience-mode='pinned'].experience-travel { height: auto; }
  [data-experience-mode='pinned'] .experience-stage { position: static; height: auto; }
  [data-experience-mode='pinned'] [data-experience-pinned] { display: none; }
  [data-experience-mode='pinned'] .experience-list-slot { position: static; width: auto; height: auto; clip-path: none; white-space: normal; }
}
```
and, for the JS side, re-run the effect on a `matchMedia(LIST_ONLY_QUERY)` change (or subscribe in
the effect and tear down from the listener).

### WR-02: The shipped travel is 1.33 viewports of vertical scroll, not the approved 2.4–2.8, and the spec sentence misnames what the formula measures

**File:** `src/components/experience/experience-constants.ts:105-106`, `src/globals.css:573-577`, `docs/mockup-spec.json:573`
**Issue:** `max(2 × innerHeight, 0.72 × overflow)` is applied to the **travel wrapper's height**, but
the wrapper also contains the sticky stage, so the scroll the track actually consumes is
`wrapper − viewport`. At 1440×900 the rendered read is wrapper `2099.52` and start/end scrolls
`5595 → 6794` — **1199px, i.e. 1.33 viewports** of scroll, against the `2.4–2.8` in
`03-CONTEXT.md`'s specifics. `03-RENDERED-EVIDENCE.md:176-179` calls `2099.52` the "travel ≈ 2.33
viewport heights", comparing the wrapper to a band stated for scroll, so the recorded deviation
understates the gap by a whole viewport; `docs/mockup-spec.json:573` then restates the formula as
"…of vertical scroll drives the track". The user-visible effect is a track that moves ~2.43px per
pixel scrolled — roughly twice the approved speed.
**Fix:** Either make the wrapper `viewport + max(2 × vh, 0.72 × overflow)` in
`[data-experience-mode='pinned'].experience-travel` (keeping the CSS-only height rule), or change
the band in the spec and the evidence to state wrapper heights. In both cases change the spec
sentence to say what is being measured:
```json
"travel": "a wrapper max(2 viewports, 0.72 x the measured overflow) tall; the sticky stage consumes one viewport of it, so the track travels over the remainder"
```

### WR-03: `roles[0]` / `roles[roles.length - 1]` are unguarded — an empty payload 500s the section during SSR

**File:** `src/components/sections/experience.tsx:68-70`
**Issue:** `const first = roles[0]; const last = roles[roles.length - 1]; formatPeriod(first.role.startDate, …)`
throws a `TypeError` on an empty `experiences` array. The stage guards the same condition
(`experience-stage.tsx:112`, `if (!fill || cards.length === 0) return`) and the counter would render
`padIndex(0)` → `00`, so the section is the only unguarded consumer. This is a Server Component, so
the failure is a route-level 500, not a degraded section.
**Fix:**
```tsx
if (roles.length === 0) return null
```
before the `first`/`last` derivation (or render the eyebrow alone).

### WR-04: The card entrance plays only from `onEnter`, so a visitor arriving from below never sees it and the cards stay 16px low

**File:** `src/components/experience/experience-stage.tsx:189-194, 203`
**Issue:** `playEntrance` is wired to `onEnter` only. `onEnter` fires on the transition from
*before-start* to *in-range*; entering the section from the end (scrolling up) fires `onEnterBack`,
and loading the page already inside the range fires neither. In both cases `gsap.from(cards, { y: 16 })`
has already applied its start value at creation (`immediateRender`), so seven cards keep a permanent
`translateY(16px)` with no animation — the exact "entrance that never happened" state the probe's
clause 12 cannot see.
**Fix:** Start the entrance from the trigger's own callback set, guarded by the played flag:
```tsx
let entrancePlayed = false
const playEntrance = () => { if (entrancePlayed) return; entrancePlayed = true; gsap.from(cards, cardFrom) }
const tl = gsap.timeline({
  scrollTrigger: { …, onEnter: playEntrance, onEnterBack: playEntrance, onRefresh: (self) => { if (self.progress > 0) playEntrance() } },
  …
})
```

### WR-05: Probe clause 13 evaluates the width formula against the viewport, not the container — it cannot fail, and it is where the 612px claim came from

**File:** `scripts/probe/phase-03-experience.ts:783-797`
**Issue:** `const referenceViewportPx = 1440; const cardWidthPx = (1440 - 3 × 72) / 2` then asserts
`filledPx === 1440`. But `--experience-card-width` divides `100cqw`, the **container query width** of
the clipping viewport — the padded box, `1296px` at 1440 — so the real card is `540px` and the
identity closes at 1296, not 1440. The clause is self-consistent arithmetic on one literal: it would
pass for *any* container width, any gutter and any per-view count, because `filledPx` is defined as
the same expression that is being checked. It is also the claim that produced plan 01's printed
`612px` table, which the rendered read then falsified. A probe whose purpose is to stop the geometry
drifting currently certifies a model the DOM contradicts.
**Fix:** Replace the arithmetic with the facts that can fail:
```ts
if (!widthExpression.includes('100cqw')) fail(…)
// the closed identity at the *container* width, with the gutter resolved the way the stylesheet does
const containerPx = 1440 - 2 * referenceGutterPx  // the padded box, not the viewport
const cardWidthPx = (containerPx - (entriesPerView + 1) * referenceGutterPx) / entriesPerView
if (cardWidthPx !== 540) fail(`…${cardWidthPx}px at 1440×900, expected the measured 540px`)
```

### WR-06: The rendered evidence is not reproducible from the repository — its reader lives in `$TEMP`

**File:** `.planning/phases/03-horizontal-experiencia/03-RENDERED-EVIDENCE.md:26-33`, `03-RENDERED-READS.json`
**Issue:** The recorded command is
`NODE_PATH=./node_modules READ_BASE=http://localhost:3901 node "$TEMP/opencode/gsd-03-04-reads.cjs"`.
That script is not in the repo, so no later reviewer, CI run or `--auto` re-review can reproduce
`03-RENDERED-READS.json`, and the "rendered reads ok" verify cannot be re-run. This matters more than
usual here: the two Rule-1 defects the read found (the stage that never entered pinned mode, the
half-span tween) are exactly the class of bug no source-level probe in this suite can catch, and the
only witness to their fix is a file outside version control.
**Fix:** Commit the reader as `scripts/probe/render-reads.cjs` (or `scripts/evidence/`), with its
`READ_BASE`/`NODE_PATH` documented, and point the evidence file at the committed path.

### WR-07: Handoff clause 18's numeric loop is a tautology — it derives the section height from the wrapper height it then "verifies"

**File:** `scripts/probe/phase-08-handoff.ts:989-1008`
**Issue:** `sectionHeightPx = max(900, padTop + wrapperHeightPx + padBottom)` and the next assertion is
`wrapperHeightPx === sectionHeightPx − padTop − padBottom`. For every input where the `max` picks the
sum (all three cases printed: 588/900, 1800/2112, 2462/2774) the identity holds by construction; for
`travel 0` it holds because `900 − 112 − 200 = 588`. The claim D-11 actually rests on — that the DOM
section's box is `padTop + wrapper + padBottom` — is never measured. The `2462` literal is also
undocumented, and the `unstuckAtPx`/`handoffAtPx` pair repeats the same construction.
**Fix:** Keep the strong half (the exact `height:` declaration and the `100svh` stage rule, which do
pin the CSS) and either drop the loop or replace it with a rendered read of
`section.getBoundingClientRect()` vs `wrapper.getBoundingClientRect()`, which the phase already knows
how to take.

### WR-08: Dimming the whole card to `0.65` puts the body copy at 3.50:1 — above the 3:1 floor the comment claims, below the 4.5:1 the token exists to satisfy

**File:** `src/globals.css:385, 603-605` (`[data-experience-card][data-state='past'] { opacity: var(--experience-dim-opacity) }`), comment at `:370-371`
**Issue:** `text-muted-on-cream` is `8.91:1` on cream and `--green-deep` is `10.13:1`; compositing
either at `opacity: 0.65` over `--primary` (gamma-space, which is how the compositor does it) yields
**3.50:1** and **3.85:1**. That clears the comment's "both above the 3:1 floor", but 3:1 is the
large-text/non-text floor — the card's `text-body-compact` description and `text-mono-tiny` dates are
normal-size text, and CONVENTIONS (b) exists precisely to keep this token at AA. At rest six of the
seven cards are dimmed, so the section's readable text is mostly at 3.5:1. No probe or rendered read
measures contrast, so nothing in the phase would notice.
**Fix:** Dim the chrome (mark, rail chip, the block's edges) rather than the text box, or raise the
value to the point where the muted text clears 4.5:1 (≈0.78 by the same arithmetic) and update the
comment to state the measured ratios and the threshold it is being held to.

---

## Info

### IN-01: Four exported constants have no consumer

**File:** `src/components/experience/experience-constants.ts:48, 160, 202, 217`
**Issue:** `MS_PER_SECOND` (its vertical-node consumer went with the deleted leaves), `MARK_SIZES`
(not even the probe reads it), `EXPERIENCE_LIST_ATTR` (the list hardcodes `data-experience-list=""`),
and `EXPERIENCE_PINNED_ATTR` (the stage and `globals.css` both hardcode the attribute; only
`phase-06-timeline:291` reads the constant, to assert its own literal). The module's header claims
writer/reader pairs "can never disagree" — for these four there is no writer at all.
**Fix:** Delete `MS_PER_SECOND`, `MARK_SIZES` and `EXPERIENCE_LIST_ATTR`; make `experience-stage.tsx`
import and spread `EXPERIENCE_PINNED_ATTR` if the pair is worth keeping, or drop it and the probe line.

### IN-02: `[data-experience-mode='list']` is a dead rule — no code path writes `list`

**File:** `src/globals.css:554-556`, `src/components/experience/experience-constants.ts:194-202`
**Issue:** Only `pinned` is ever written (`EXPERIENCE_MODE_PINNED`); the resting state is the absence
of the attribute. The `list` selector is kept "for the runtimes that write it", but no runtime does,
and there is no `EXPERIENCE_MODE_LIST` constant to write it with.
**Fix:** Either remove the rule or declare the second value and have the cleanup/early-return paths
write it explicitly, so the selector has a writer.

### IN-03: The rail's container is zero-height — its 62px of dots, chips and labels are outside the flow

**File:** `src/components/experience/experience-rail.tsx:41-83`
**Issue:** `<div data-timeline-rail className="relative w-full">` contains **only** absolutely
positioned groups, so it contributes `height: 0`. The `mt-[32px]` rail slot therefore reserves 32px
for a 62px-tall object, and the stage's `justify-center` centring ignores the labels entirely. It
paints correctly today because the rail is the last child and nothing follows it, but the layout is
one sibling away from overlapping.
**Fix:** Give the rail an explicit block height from a token (dot + gap + chip + gap + line), or
render the groups in flow with `justify-between` instead of `left`/`translateX`.

### IN-04: `MARK_RENDER_PX = 46` retypes the token the same phase asserts has one home

**File:** `src/components/experience/experience-mark.tsx:15`
**Issue:** `MARK_SIZE_CARD_PX = 46` is declared in `experience-constants.ts:143` and mirrored as
`--experience-mark-size`; the probe asserts those two agree. A third copy lives in the mark, which
also makes the chip's `next/image` intrinsic box 46×46 regardless of `data-size`.
**Fix:** Import `MARK_SIZE_CARD_PX` (and use the chip constant when `size === 'chip'`), or derive
them from `MARK_SIZES`.

### IN-05: The eyebrow's section index is a bare literal

**File:** `src/components/sections/experience.tsx:78`
**Issue:** `{`04${EYEBROW_SEPARATOR}${t('eyebrow')}`}` — the `04` is the spec's
`sections[4].index`, transcribed into the template while every other number in this file comes from
a constant. `03-02`/`03-03` hold the same standard elsewhere.
**Fix:** `const SECTION_INDEX = '04'` beside `EYEBROW_SEPARATOR` (or read it from the spec at the
same place the sibling sections do).

---

## REVIEW COMPLETE

**Status:** `findings` — 0 critical / 8 warning / 5 info.

- **WR-01** below-`md` guard runs once at mount with no CSS media counterpart: narrowing past 768 keeps the staging track pinned (D-08).
- **WR-02** travel is 1.33 viewports of scroll, not 2.4–2.8; spec and evidence call the wrapper height the "travel".
- **WR-03** unguarded `roles[0]` / `roles[length-1]` → empty payload 500s the SSR section.
- **WR-04** entrance is `onEnter`-only: up-scrollers and mid-section loads leave seven cards permanently 16px low.
- **WR-05** probe clause 13 divides the viewport, not the `100cqw` container — unfalsifiable, and the origin of the 612px claim.
- **WR-06** the rendered-read script lives in `$TEMP`, so `03-RENDERED-READS.json` cannot be reproduced from the repo.
- **WR-07** handoff clause 18 derives the section height from the wrapper height, then "verifies" the identity — tautological.
- **WR-08** `opacity: 0.65` puts card body text at 3.50:1 / 3.85:1 — above the comment's 3:1, below the 4.5:1 AA the token exists for.
- **IN-01…05** four consumer-less exports; a dead `[data-experience-mode='list']` rule; a zero-height rail container; a retyped 46px; a bare `04`.

Re-verified, not taken on trust: `npx tsc -p tsconfig.probe.json` exit 0 and `npm run probe` → `✓ all 36 probes passed`.
