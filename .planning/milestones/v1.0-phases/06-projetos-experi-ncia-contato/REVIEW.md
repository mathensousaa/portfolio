---
phase: 06-projetos-experi-ncia-contato
reviewed: 2026-10-18T22:51:52Z
depth: deep
files_reviewed: 31
files_reviewed_list:
  - src/components/sections/projects.tsx
  - src/components/sections/experience.tsx
  - src/components/sections/contact.tsx
  - src/components/sections/footer.tsx
  - src/components/sections/contact-constants.ts
  - src/components/sections/footer-constants.ts
  - src/components/sections/contact-cv-action.tsx
  - src/components/sections/back-to-top.tsx
  - src/components/projects/projects-constants.ts
  - src/components/projects/project-card.tsx
  - src/components/projects/project-stack.tsx
  - src/components/projects/card-arrow.tsx
  - src/components/projects/card-pill.tsx
  - src/components/projects/project-image-slot.tsx
  - src/components/experience/experience-constants.ts
  - src/components/experience/timeline.tsx
  - src/components/experience/timeline-entry.tsx
  - src/components/experience/timeline-node.tsx
  - src/lib/presentation/project-links.ts
  - src/app/[locale]/page.tsx
  - src/globals.css
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-06-a11y.ts
  - scripts/probe/phase-06-projects.ts
  - scripts/probe/phase-06-timeline.ts
  - scripts/probe/phase-06-contact.ts
  - scripts/probe/run.cjs
  - scripts/probe/phase-03-primitives.ts
  - scripts/probe/phase-04-about.ts
  - tsconfig.probe.json
findings:
  critical: 1
  warning: 6
  info: 3
  total: 10
status: findings
---

# Phase 6: Code Review Report

**Reviewed:** 2026-10-18T22:51:52Z
**Depth:** deep
**Files Reviewed:** 31
**Status:** findings

## Summary

The phase's architecture holds up under inspection. The card stack is genuinely CSS-pinned (no
script touches `top`/`transform`), the timeline's fill is `scaleY` + `origin-top` on a fixed rail
with exactly one scrubbed trigger, the node's static and runtime state writes are two distinct
sites, the `next/image` guard order is verbatim, the `#top` fallback ordering (`if (!lenis) return`
before `preventDefault()`) is correct, the `--tertiary` accounting is exactly 3 across the two
timeline leaves, and both committed page-surface pins were amended as **equalities** (`!== 0`),
not loosened — `phase-03-primitives.ts:567` and `phase-04-about.ts:391-401` still fail a fifth wrap.
No `any`, no `dangerouslySetInnerHTML`, no raw ease string, no magic number that lacks a named
home, and no unpaired built-output assertion in the committed suite.

One real content defect survives, and it is visible to every visitor in both locales: the
Experiência heading renders as a **broken word** (`experi ência` / `experi ence`) because the
section inserts a literal space between the spec's `plain` and `serifItalic` halves, which the
UI-SPEC's own copywriting contract renders as the single word `experiência`. I confirmed it in the
built output, not by reading source alone.

Two of the three falsified expectations the executor recorded are genuine defects rather than
recorded limits (the reduced-motion arrow duration and node 01's permanently-`past` state), and
one more (`timeline.tsx`'s captured geometry surviving a `ScrollTrigger.refresh()`) is a defect the
phase did not record at all. The third falsified expectation (card 04's zero sticky travel) is a
real behaviour gap against the phase's own claim, but the section still composes correctly.

## Critical Issues

### CR-01: The Experiência heading renders a broken word — the spec's single word is split by a literal space

**File:** `src/components/sections/experience.tsx:60` (copy: `messages/en.json:42-43`, `messages/pt-BR.json:42-43`)
**Issue:** The section interpolates `{t('heading')}{' '}` then the accent `<span>`, so a literal
space lands between the two halves of **one word**:

```jsx
{t('heading')}{' '}
<span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
```

`docs/mockup-spec.json:565-568` declares `sections[4].heading = { plain: "experi",
serifItalic: "ência" }` — a *suffix of the same word*, unlike `sobre` (`sobre` + `mim`), `projetos`
(`Selected` + `Projects`) and `contato` (`vamos` + `conversar?`), which are all two words and
legitimately take the space. `06-UI-SPEC.md:729` states the intent explicitly: "`experi` + the
serif italic accent `ência` → **`experiência`**". The shipped documents carry the broken form —
read out of `.next/server/app/{en,pt-BR}.html`:

```html
id="experiencia-heading" ...>experi<!-- --> <span class="font-serif text-tertiary italic">ência</span>
```

The `projects.tsx:59` and `contact.tsx:59` variants are correct; only Experiência is affected, and
both locales are wrong (`experi ence` / `experi ência`). No probe catches it — `phase-06-a11y.ts`
asserts heading *counts*, ids, separators and typography utilities, never the heading's composed
text, so the suite is green on a broken headline.
**Fix:** Drop the space in this file only (the three sections have independent JSX):

```jsx
{t('heading')}
<span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
```

Then pin it, so the class cannot return: add to `phase-06-a11y.ts` a clause asserting that the
Experiência `<h2>`'s two interpolations are not separated by `{' '}` (or, better, that the rendered
`experiencia-heading` text contains no space between the two message values).

## Warnings

### WR-01: The reduced-motion hover override never reaches the arrow, and the block's own comment claims it does

**File:** `src/globals.css:480-483` (rule) vs `src/globals.css:446-450` (arrow transition), comment at `:474-476`
**Issue:** The override sets `transition-duration` on `[data-project-card]` **only**. The arrow's own
`transition` shorthand on `[data-card-arrow]` re-declares `var(--card-hover-duration)` (250ms), so
under `prefers-reduced-motion: reduce` the arrow's colour change still runs at **250ms** while the
spec's `fallbackMatrix[microInteractions].reducedMotion` says "hover color/underline changes only,
**120ms**". R-3b measured exactly this (`arrowTransitionDuration 0.25s, 0.25s`), yet the override's
comment asserts "the arrow's colour change survives **at the reduced duration**" — the comment
states the opposite of the measured behaviour. This is a live transition under reduce, so the
duration matters (unlike the three transforms, which are correctly zeroed).
**Fix:** Extend the override to the elements that keep a transition under reduce:

```css
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: reduce) {
  [data-project-card],
  [data-card-arrow],
  [data-card-arrow-icon],
  [data-card-image-inner] {
    transition-duration: var(--micro-hover-duration-reduced);
  }
}
```

…and correct the comment at `:474-476`.

### WR-02: Node 01 can never read `active` on the runtime path — the payload's 4/2 split is unreachable at runtime

**File:** `src/components/experience/timeline.tsx:122`
**Issue:** `node.dataset.state = p * railHeight >= offsets[index] ? 'past' : 'active'`. Node 01's rail
offset is `0` (the fill grows *downward from the rail's top edge*, so node 01 sits at the fill's own
top), and `0 >= 0` is true at every progress value including `p = 0`. So the first — most recent —
role is permanently `past` the moment the runtime runs, while the static/reduced-motion/no-JS path
renders it `active` from the payload (`src/lib/mock/experiences.ts:81`). R-2 measured
`nodeStatesAtStart ["past","active",...]`, i.e. the runtime path and the static path disagree about
the newest job before the visitor has scrolled at all. The intent ("nodes fill **when passed**")
implies node 01 is unfilled until the fill grows past it, which is what a strict comparison gives.
**Fix:** Use a strict comparison so the boundary case at offset 0 reads `active` at `p = 0`:

```ts
node.dataset.state = p * railHeight > offsets[index] ? 'past' : 'active'
```

### WR-03: The timeline's geometry is captured once and goes stale on `ScrollTrigger.refresh()`

**File:** `src/components/experience/timeline.tsx:62-73` (captures), `:116` (`invalidateOnRefresh: true`)
**Issue:** `railHeight`, `offsets`, `entryTops` and `entryHeights` are read once inside the `useGSAP`
callback and closed over by `onUpdate`. `invalidateOnRefresh: true` (and
`SCROLLTRIGGER_DEFAULTS`) makes ScrollTrigger recompute its **own** start/end on resize, but it does
not re-run this effect — `dependencies: [reducedMotion]` never changes — so after a resize,
orientation change or mobile URL-bar collapse the node states and the in-view focus are computed
against the pre-resize rail height and pre-resize entry rects. The config advertises a refresh
contract the closure does not honour.
**Fix:** Recompute inside a `ScrollTrigger.addEventListener('refreshInit'|'refresh', …)` handler, or
read the geometry through `ScrollTrigger.refresh()`-aware getters (e.g. a `self.refresh()` hook that
reassigns the captured arrays), or add the viewport dimensions to `dependencies`.

### WR-04: `servableProjectUrl` accepts protocol-relative URLs as "same-origin"

**File:** `src/lib/presentation/project-links.ts:22` (mirrored by `src/components/projects/project-image-slot.tsx:44`)
**Issue:** The guard is `url.startsWith('https:') || url.startsWith('/')`, documented as "a
same-origin path". `//evil.example.com/x` starts with `/` and is a **protocol-relative** URL, so it
passes the guard and reaches the `<a href>` as a cross-origin navigation — the one thing the
"same-origin" half of the guard exists to prevent. `card-arrow.tsx` therefore renders a real link
for it instead of degrading to the non-link `<span>`. The image-slot copy of the guard has the same
shape (there it is benign, because `next/image`'s loader keeps a `/`-prefixed src same-origin).
`SideProject.url` is backend-supplied, so this is the T-6-01 boundary the helper claims to close.
**Fix:** Reject the protocol-relative form in both guards:

```ts
export function servableProjectUrl(url: string | null): string | null {
  if (url === null) return null
  if (url.startsWith('//')) return null
  if (url.startsWith('https:') || url.startsWith('/')) return url
  return null
}
```

…and in `project-image-slot.tsx:44`: `!imageUrl || imageUrl.startsWith('//') ? false : imageUrl.startsWith('/')`.

### WR-05: `EMAIL_HOVER`'s promised "cannot drift" comparison does not exist

**File:** `src/components/sections/contact-constants.ts:48-53` (claim at `:41-47`), `scripts/probe/phase-06-contact.ts:182-187`
**Issue:** The constant's doc comment states "this object is the declared pair the probe compares
against it, so the two cannot drift". The probe does no such comparison — it only asserts the four
literals against a hard-coded copy of themselves (`assertDeepEqual(... EMAIL_HOVER, {3,5,150,120})`),
which is a tautology. `--email-underline-hover-width`, `--email-hover-duration`,
`--micro-hover-duration-reduced` and the `text-email-link` utility's `border-bottom: 3px`
(`src/globals.css:589`) are never read by any clause, so any one of the five homes can drift
silently. The comment also says the resting 3px "is **not** repeated here" — `underlineFromPx: 3`
is that repeated value.
**Fix:** Compare against the stylesheet in `phase-06-contact.ts` clause 9 (`cssValue(...)`):

```ts
assertDeepEqual('EMAIL_HOVER.underlineToPx vs --email-underline-hover-width',
  `${contactConstants.EMAIL_HOVER.underlineToPx}px`, cssValue(css, '--email-underline-hover-width'))
assertDeepEqual('EMAIL_HOVER.durationMs vs --email-hover-duration',
  `${contactConstants.EMAIL_HOVER.durationMs}ms`, cssValue(css, '--email-hover-duration'))
assertDeepEqual('EMAIL_HOVER.reducedMs vs --micro-hover-duration-reduced',
  `${contactConstants.EMAIL_HOVER.reducedMs}ms`, cssValue(css, '--micro-hover-duration-reduced'))
```

…plus one clause asserting the `text-email-link` utility carries `${underlineFromPx}px`.

### WR-06: Card 04 has zero sticky travel — the fourth card never pins, contradicting the phase's own acceptance claim

**File:** `src/components/projects/project-stack.tsx:123`
**Issue:** `lg:min-h-[calc(var(--project-card-height)*var(--project-card-count))]` = `4 × 560` = 2240px,
which is exactly the four cards' own natural sum, so the container adds **no** travel. Sticky travel
is `containerHeight − cardHeight − naturalOffset`, which for card 04 (`naturalOffset` 1680) is
`2240 − 560 − 1680 = 0`. R-1 measured it: card 04 reaches `top: 390px` at exactly one scroll offset
and reads `340` at the container's end-of-view, and `card01StillPinnedWhileCard04Pinned` is `false`.
`06-02-SUMMARY.md`'s own coverage claim ("Four cards pin by CSS alone at their own offsets") is
therefore only true for cards 01–03. R-1 records this as a "recorded limit", but the phase's
acceptance criterion is unmet, not merely measured differently.
**Fix:** Give the container the last card's offset as extra travel:

```jsx
className="relative mt-[var(--project-card-gap)] w-full
  lg:min-h-[calc(var(--project-card-height)*var(--project-card-count)+var(--project-card-offset-3))]"
```

(`2240 + 390 = 2630px` → card 04 gets 390px of travel; update `phase-06-projects.ts`'s flow-height
clause, which currently asserts the 2240 form, in the same commit.)

## Info

### IN-01: `--projects-stack-flow-height` is a dead declaration

**File:** `src/globals.css:338`
**Issue:** Declared but consumed nowhere — not by `project-stack.tsx` (which inlines the same calc),
not by any probe, and not even mentioned in the block's own comment at `:331-334` (which documents
`--projects-stack-height` instead). It is also pruned from the built stylesheet.
**Fix:** Delete it, or point `project-stack.tsx` at it (`lg:min-h-[var(--projects-stack-flow-height)]`)
so the name has a consumer.

### IN-02: Three §3a variables are declared with no consumer and no equality assertion against their TS twins

**File:** `src/globals.css:366-368`
**Issue:** `--timeline-node-focus-scale`, `--timeline-node-focus-duration` and
`--timeline-company-shift` are referenced by nothing (the tween reads the TS constants), are pruned
from the build, and — unlike `--ease-ui` — are never compared to `NODE_FOCUS.scale`,
`NODE_FOCUS.duration` or `NODE_FOCUS_COMPANY_SHIFT_PX` by any clause. Two homes, no guard.
**Fix:** Add the three equalities to `phase-06-timeline.ts`'s clause 1 (the `--ease-ui` precedent in
`phase-06-contact.ts:338-346`), or delete the three declarations.

### IN-03: Array index used as a React key in the pill row

**File:** `src/components/projects/project-card.tsx:108`
**Issue:** `<CardPill key={index} label={tech} />` uses the index, while the sibling tag row in
`timeline-entry.tsx:79` uses `key={tag}`. The index key is fragile if `techStack` is ever filtered
or reordered, and it is inconsistent with the phase's own convention one directory over.
**Fix:** `key={tech}` (the payload's tags are unique within a card), matching `timeline-entry.tsx`.

---

_Reviewed: 2026-10-18T22:51:52Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_

## REVIEW COMPLETE

**Status:** `findings` — critical 1 / warning 6 / info 3 (total 10)

- **CR-01** — `experience.tsx:60` inserts `{' '}` between the spec's `experi` + `ência`, so the built heading reads `experi ência` / `experi ence`; `06-UI-SPEC.md:729` requires the single word `experiência`.
- **WR-01** — `globals.css:480-483` override reaches only `[data-project-card]`, so the arrow's colour transition stays 250ms under reduce (spec says 120ms) and the block's comment claims otherwise.
- **WR-02** — `timeline.tsx:122`'s `>=` with `offsets[0] === 0` makes node 01 permanently `past` at runtime; the payload's newest role never reads `active` once JS runs.
- **WR-03** — `timeline.tsx:62-73` captures the rail/entry geometry once; `invalidateOnRefresh: true` refreshes the trigger but not the closure, so node states and focus go stale after a resize.
- **WR-04** — `project-links.ts:22` accepts `//host` as "same-origin", so a protocol-relative URL reaches the card arrow's `href` cross-origin (T-6-01 boundary).
- **WR-05** — `contact-constants.ts:48-53` claims the probe compares `EMAIL_HOVER` to the stylesheet; `phase-06-contact.ts:182-187` only re-asserts its own literals, so five homes for the same numbers can drift.
- **WR-06** — `project-stack.tsx:123`'s 2240px flow height gives card 04 zero sticky travel, so the phase's "four cards pin" claim holds for cards 01–03 only.
- **IN-01** — `globals.css:338` `--projects-stack-flow-height` is consumed by nothing (not even a probe).
- **IN-02** — `globals.css:366-368` three timeline variables are unconsumed, pruned, and never asserted equal to their TS constants.
- **IN-03** — `project-card.tsx:108` keys pills by array index while `timeline-entry.tsx:79` keys by value.

Verified sound (no finding): both amended pins kept as equalities and mutually constraining; probe
integrity intact (text-only, no motion-layer import, every negative paired with a positive control);
`--tertiary` count exactly 3; `--green-deep` on cream; `next/image` guard order; the `#top` /
`preventDefault()` ordering; `rel="noreferrer"` on every new-tab anchor.
