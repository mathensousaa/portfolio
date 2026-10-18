---
phase: 06-projetos-experi-ncia-contato
plan: 05
artifact: rendered-evidence
status: complete
servers_used:
  - "3611 — production build (`next build` + `next start --port 3611`), the shipped tree (R-1, R-1b, R-2, R-3, R-3b, R-4, R-4/reduce, R-5, R-5/reduce, R-5/nojs, R-6, R-7, R-8)"
process_hazard: "`next dev` (Turbopack) rewrites `.next/`, so a production server started before a dev server is running serves 400s for its own chunks and the page hydrates with **no JavaScript at all** — it then looks 'clean' for the wrong reason. Every read below names its port and build mode for exactly this reason, and **no read was taken with both servers running**: the phase used one production server on port 3611 and never started `next dev`. The `04-05` discarded read is the precedent this rule exists for."
---

# Phase 6 — Rendered Evidence

> The phase's real verification surface. One **command** plus one observed value per read, each read's
> own limits stated, failures recorded verbatim. `03-RENDERED-EVIDENCE.md`, `04-RENDERED-EVIDENCE.md`
> and `05-RENDERED-EVIDENCE.md` are the templates.
>
> **Nothing here is asserted.** Every value below was read out of a browser at the stated port and
> build mode. Where a read could not be taken, or was taken and falsified the expectation, that is
> said in the read's own section rather than smoothed away.

**Environment.** Playwright 1.64.1, Chromium (bundled), viewport 1440×900 unless the read states its
own. Ad-hoc scripts under `.playwright-mcp/` (gitignored) — **no config file was added**, per the plan.
No package-manager install ran. The one production server was terminated afterwards (PID read from the
`netstat` entry for port 3611).

## The harness rules (binding on every read below)

1. **Port convention.** Every read states the port it ran against, and the port is always passed
   explicitly (`npm start -- --port 3611`). Port 3000 was already occupied on this machine (PID 48844),
   which is why the phase used 3611 — earlier waves used 3001 / 3111 / 3311 / 3411 / 3511 / 3555.
2. **Build mode.** Every read ran against a **production build**:
   `npm run build && npm start -- --port 3611`. `next dev` was **never** started for any read, so no
   dev-only fact is under test here and no Turbopack rewrite of `.next/` can have corrupted a
   production read.
3. **The `.next` process hazard.** `next dev` (Turbopack) rewrites `.next/`; a production server
   started before a dev server then serves 400s for its own chunks and the page hydrates with no
   JavaScript. No read was taken with both servers running, and each read names its port and mode.
4. **The hydration-signal rule.** No value is trusted until a hydration signal is read first — the
   `?debug=1` overlay being present (`[data-slot="debug-overlay"]` exists only after the client effect
   has run) and/or `sessionStorage['portfolio_visited']` being written by the entrance. A page can
   hydrate with **no JavaScript at all** and look clean for the wrong reason, which is exactly what the
   `04-05` discarded read recorded. **The no-JS axis is the one place no hydration signal is possible**
   — there is no JavaScript to hydrate — and every read on that axis says so instead of inventing one.
5. **A read that cannot be taken is recorded as held out.** No read below is held out: all eight were
   taken in this environment. A read whose expectation was falsified by the measurement is recorded
   verbatim in that read's own `### Falsified expectation` subsection rather than rewritten.

## The reads

| Read | Port / build mode | Command | Observed value | Limits |
|---|---|---|---|---|
| **R-1** | 3611 — production build | `node .playwright-mcp/gsd-r1-stack.cjs http://localhost:3611` | container computed height **2240px** (min-height 2240px); pinned tops **0 / 130 / 260 / 390** at scrollY 4740; assembled footprint **950px** inside the declared 960px constant; computed `overflow` **`visible`** on both the shell and the container; card 01 still pinned while card 04 reads its offset | card 04's sticky travel is **0px** — it reaches 390 at exactly one scroll offset and reads **340** at the container's end-of-view; the four-offset composition is a knife edge, not a plateau (see `### Falsified expectation`) |
| **R-1b** | 3611 — production build, 1023px + `reducedMotion: 'reduce'` | `node .playwright-mcp/gsd-r1b-fallback.cjs http://localhost:3611` | four cards in flow: **no** inline `position` / `top` / `transform` / `z-index`; computed `position: relative`, computed `z-index: auto`, computed `transform: none`; container computed min-height **0px** | the `lg:min-h-*` class is `min-width: 1024px`-gated, so at 1023px the container's min-height is the CSS initial value; the 2240px height is then the four cards' own natural sum, which is the same number from the other direction |
| **R-2** | 3611 — production build | `node .playwright-mcp/gsd-r2-rail.cjs http://localhost:3611` | fill `scaleY` grows monotonically **0 → 0.11 → 0.2198 → 0.33 → 0.4396 → 0.5499 → 0.66 …** and **decreases** on scroll-up (0.5502 → 0.4399 → 0.3302 → 0.2201 → 0.1103 → 0.0002); each node flips `active` → `past` as the fill passes it; rail ancestors **DIV → SECTION → BODY**, no `<h2>` | the trace is sampled at 10 evenly spaced offsets inside the derived scrub window, not frame by frame; node 01 reads `past` from the first sample (see `### Falsified expectation`) |
| **R-3** | 3611 — production build, 1440px, real pointer | `node .playwright-mcp/gsd-r3-hover.cjs http://localhost:3611` | card `transform: matrix(1, 0, 0, 1, 0, **-6**)`; arrow `background-color` `rgba(0,0,0,0)` → **ink** `oklch(0.11492 0.00001 271.152)`, `color` ink → **cream** `oklch(0.98611 0.03648 102.074)`; icon `transform: matrix(1, 0, 0, 1, **4**, 0)`; image `transform: matrix(**1.04**, 0, 0, 1.04, 0, 0)`; every transition-duration **0.25s**; the three pill groups stagger in (card 01 at t≈80ms, card 03 at t≈1000ms, card 04 at t≈1500ms) with the intra-group 0.05s offset visible | the hover read is taken on card 01 only; the pill stagger is driven by the stack's own `once: true` trigger, not by `:hover`, and is traced on a **second** document because `once: true` cannot be re-fired |
| **R-3b** | 3611 — production build, 1440px + `reducedMotion: 'reduce'` | `node .playwright-mcp/gsd-r3-hover.cjs http://localhost:3611 reduce` | card `transition-duration: **0.12s**`; on hover the card `transform`, the icon `transform` and the image `transform` all stay **`none`**; the arrow's `background-color` **still becomes ink** and its `color` **cream**; no pill carries any inline transform/opacity | the arrow's **own** computed `transition-duration` stays `0.25s, 0.25s` — the reduce override sets the *card's* duration, so the colour change survives but not at 120ms (see `### Falsified expectation`) |
| **R-4** | 3611 — production build, 1440px, then + `reducedMotion: 'reduce'` | `node .playwright-mcp/gsd-r4-email.cjs http://localhost:3611` / `… reduce` | email `border-bottom-width` **3px → 5px** on hover; `transition-property: border-bottom-width`; `transition-duration` **0.15s** (150ms) and **0.12s** (120ms) under reduce; `transition-timing-function: cubic-bezier(0.33, 1, 0.68, 1)` | the resting 3px belongs to the `text-email-link` role; this read proves the hover rule reached the browser, not that the role's own declaration is the only source of 3px (that is `phase-06-contact`'s built-CSS clause) |
| **R-5** | 3611 — production build, 1440px; then `reduce`; then `javaScriptEnabled: false` | `node .playwright-mcp/gsd-r5-top.cjs http://localhost:3611 js` / `… reduce` / `… nojs` | **js**: `html.lenis` present, `scrollY` **5816 → 2821 → 1050 → 110 → 7 → 0 → 0** (a smooth glide reaching 0 at ≈2s). **reduce**: no `lenis` class, `scrollY` **5815 → 0** immediately. **nojs**: no `lenis` class, no debug overlay, `scrollY` **5815 → 0** immediately | the Lenis instance is detected by Lenis's own `lenis` class on `documentElement` (`smoothWheel: true`), not by a global handle the provider does not expose; the reduce axis is only meaningful because `matchMediaReduce` reads `true` in the same run |
| **R-6** | 3611 — production build, 320px | `node .playwright-mcp/gsd-r6-320.cjs http://localhost:3611` | `documentElement.scrollWidth` **320** ≤ 320; computed `overflow-x` **`visible`** on both `html` and `body`; email computed `overflow-wrap: **anywhere**`, `scrollWidth` **280** ≤ `clientWidth` **280**; card body computed `flex-direction: **column**`; pill rows wrap (distinct rows 2 / — / 1 / 2), the actions row wraps (3 children, 2 rows) and the footer row stacks (3 children, 3 rows) | one decorative absolutely-positioned layer from **Phase 4** (`hero-pointer-overlay.tsx`'s `div.absolute top-0 left-0`) paints to x=520, but it sits inside a `fixed inset-0 … overflow-hidden` parent, so it contributes nothing to `scrollWidth` — recorded so the overflow scan is not mistaken for a clean sweep |
| **R-7** | 3611 — production build, `javaScriptEnabled: false` | `node .playwright-mcp/gsd-r7-nojs.cjs http://localhost:3611` | **4** cards, **6** top-level `<li>` + **1** nested `<li>`, **6** `data-timeline-entry` attributes, **4** tinted placeholders, **0** `next/image` mounts; the fill carries **no inline transform** and computes to `none` (i.e. the full-height natural state); node states **active ×4 / past ×2**; no card carries an inline `position`; the back-to-top jumps natively 5815 → 0 | **no hydration signal is possible on this axis** — there is no JavaScript to hydrate, so the read is the server's markup and nothing else; stated rather than invented |
| **R-8** | 3611 — production build, 1440px | `node .playwright-mcp/gsd-r8-image.cjs http://localhost:3611` | **4** tinted placeholders, **0** `next/image` mounts (`document.querySelectorAll('img').length === 0`); each slot's resolved tint follows its variant — `--project-image-tint-dark-10`, `dark-18`, `white-8`, `dark-10`; every placeholder `aria-hidden="true"` | the guard is a runtime branch on a null `imageUrl`; `public/` holds no asset and `next.config.ts` declares no `images.remotePatterns`, so this read cannot distinguish "the guard held" from "no source existed" — `phase-06-projects`'s guard-order clause is the pair that does (CONVENTIONS (f)) |

---

## R-1 — the four cards pin and the container's flow height is 2240px

**Command.**

```bash
node .playwright-mcp/gsd-r1-stack.cjs http://localhost:3611
```

**Observed value.**

```text
hydration {"debugOverlay":true,"visitedFlag":"true","entrance":"skip"}
cardCount 4  containerComputedHeight 2240px  containerComputedMinHeight 2240px
containerComputedOverflow visible  shellComputedOverflow visible  cardComputedHeight 560px
cardComputedPosition ["sticky","sticky","sticky","sticky"]
cardComputedTop ["0px","130px","260px","390px"]
cardComputedZIndex ["1","2","3","4"]
cardInlinePosition ["","","",""]  cardInlineTop ["","","",""]  cardInlineTransform ["","","",""]
stackTopAbsolute 3450  stackBottomAbsolute 5690  documentScrollHeight 9694
endState {"y":4740,"tops":[0,130,260,390],"score":0}
samples y=2635 -> [815,1375,1935,2495]
        y=3353 -> [97,657,1217,1777]
        y=4072 -> [0,130,498,1058]
        y=4740 -> [0,130,260,390]
        y=4790 -> [0,130,260,340]
assembledFootprintPx 950  declaredStackHeightPx 960  containerFlowHeightPx 2240
card01StillPinnedWhileCard04Pinned true
pageErrors []
```

**What the 2240px reading is for.** It is the trap's only honest detector (Pitfall 1, T-6-29). A ~960px
reading would mean the container collapsed to `--projects-stack-height` and the stack silently stopped
pinning while every in-process probe stayed green — no probe can see a computed sticky layout. The
container computes to **2240px** = `PROJECT_CARD_COUNT × var(--project-card-height)` = 4 × 560, and the
declared **950px** assembled footprint (`390 + 560`) sits inside the 960px constant exactly as the
spec describes it. `overflow` computes to `visible` on both the shell and the container, so no ancestor
clips the sticky containing block (CONVENTIONS (e)).

**Source clause this read proves** (CONVENTIONS (f)): `phase-06-projects`'s flow-height clause — the
container's class carries `lg:min-h-[calc(var(--project-card-height)*var(--project-card-count))]` and
never reads `var(--projects-stack-height)` as a height.

### Falsified expectation

The plan's R-1 says *"card 01 still pinned while card 04 is pinned"*. The measurement falsifies the
second half. Recorded verbatim:

```text
stickyTravel [
  {card:1, offsetPx:0,   naturalOffsetInContainerPx:0,    stickyTravelPx:1680},
  {card:2, offsetPx:130, naturalOffsetInContainerPx:560,  stickyTravelPx:1120},
  {card:3, offsetPx:260, naturalOffsetInContainerPx:1120, stickyTravelPx:560},
  {card:4, offsetPx:390, naturalOffsetInContainerPx:1680, stickyTravelPx:0}
]
```

**Card 04 has zero sticky travel.** A `position: sticky` element can only move inside its containing
block, so its travel is `containerHeight − cardHeight − itsOwnOffset` = `2240 − 560 − 1680` = **0**. The
container's flow height is exactly `4 × 560`, so card 04's natural position at the container's end is
*already* its declared `top: 390px`: it reads 390 at exactly one scroll offset (4740) and then reads
**340** at the container's end-of-view (4790). The full composition `0 / 130 / 260 / 390` is a knife
edge, not a plateau; cards 01–03 pin with 1680 / 1120 / 560 px of real travel and card 04 arrives and
leaves in the same frame.

**No code was changed for this.** The composition the phase claims *is* reached — every offset resolves
to its declared value, and the stack does rise over itself for cards 01–03 — so this is a recorded
limit of the 2240px flow height rather than a defect in the tree. A container tall enough to give card
04 travel would be `2240 + 390`, which the spec's `containerHeight` does not name. `phase-06-projects`'s
flow-height clause and this read agree on the same 2240px fact.

**Disposition (code-review fix pass — WR-06).** **Recorded, not changed.** The extra pin travel for
the last card is `transitions[3]`'s `+15%` extension, deferred to **Phase 8 (MOTION-02)**, so widening
the container to `2240 + 390` would pre-empt that handoff and invent a height the spec's
`containerHeight` (960px) does not name — and the verifier already adjudicated this as a recorded
limit rather than a criterion-1 gap (06-VERIFICATION HV #4). The `0 / 130 / 260 / 390` composition
criterion 1 names *is* reached (y = 4740). The limit is now stated in `project-stack.tsx`'s own header
comment, so the code carries it as well as this file. The re-taken read for the fix pass confirms the
container still computes to 2240px with card 04's travel at 0 (unchanged from R-1).

## R-1b — the `lg` / reduce fallback is four cards in flow

**Command.**

```bash
node .playwright-mcp/gsd-r1b-fallback.cjs http://localhost:3611
```

**Observed value.**

```text
viewport 1023x900  reducedMotion reduce  matchMediaReduce true
cardCount 4
cardInlinePosition ["","","",""]  cardInlineTop ["","","",""]
cardInlineTransform ["","","",""]  cardInlineZIndex ["","","",""]
cardComputedPosition ["relative","relative","relative","relative"]
cardComputedTop ["0px","0px","0px","0px"]
cardComputedZIndex ["auto","auto","auto","auto"]
cardComputedTransform ["none","none","none","none"]
containerComputedMinHeight 0px  containerComputedHeight 2240px
htmlClass "dark"          # no `lenis` class: the engine is absent under reduce
pageErrors []
```

**Limits.** `matchMediaReduce: true` in the same run is what makes the negative meaningful — without it,
a `relative` here could just as well be a viewport that never applied the `lg` rules. The container's
computed `min-height` is `0px` because the class that carries the 2240px floor is `lg:`-gated
(`min-width: 1024px`) and this read runs at 1023px; the container's **height** still reads 2240px,
which is the four cards' own natural sum — the same number reached from the other direction.

**Source clause this read proves** (CONVENTIONS (f)): `phase-06-projects`'s class assertions — the
sticky/pinned/z/shadow classes are all `lg:`-prefixed and `PROJECT_CARD_RESET_CLASS` carries
`motion-reduce:lg:static motion-reduce:lg:top-auto motion-reduce:lg:z-auto motion-reduce:lg:shadow-none`.

## R-2 — the rail fill reverses on scroll-up and the rail's ancestors carry no `<h2>`

**Command.**

```bash
node .playwright-mcp/gsd-r2-rail.cjs http://localhost:3611
```

**Observed value.**

```text
hydration {"debugOverlay":true,"visitedFlag":"true"}
nodeCount 6  entryCount 6
railAncestors ["DIV","SECTION","BODY"]  railAncestorHasHeading false
scrubWindow {"startY":5360,"endY":7626}      # derived from `start: 'top 82%'` / `end: 'bottom 20%'`
downward scaleY: 0, 0.11, 0.2198, 0.33, 0.4396, 0.5499, 0.66, ...
upward   scaleY: 0.5502, 0.4399, 0.3302, 0.2201, 0.1103, 0.0002
monotonicGrowth true   decreasesOnScrollUp true
fillInlineTransform "translate3d(0px, 0px, 0px) scale(1, 0.11)"
fillComputedTransform "matrix(1, 0, 0, 0.11, 0, 0)"
nodeStatesAtStart ["past","active","active","active","active","active"]
nodeStatesAtEnd   ["past","past","past","past","past","past"]
pageErrors []
```

**Limits.** The trace is sampled at ten evenly spaced offsets inside the derived scrub window, not
frame by frame, so it proves monotonicity across that window and not the curve's shape. The rail's
ancestor walk reaches `BODY` from the rail element itself; `SECTION` is the Experiência shell and no
`H2` appears anywhere in the chain, which is the structural half of criterion 7.

**Source clause this read proves** (CONVENTIONS (f)): `phase-06-timeline`'s `scaleY` clause and its
single-trigger clause — the fill is `scaleY` on a fixed-height rail with `origin-top`, and the section
carries exactly one `scrub: 0.6` trigger that reads `tl.progress()` rather than the trigger's raw
`self.progress`.

### Falsified expectation

The plan's R-2 says *"each node's `data-state` flips `active` → `past` as the fill passes it"*. That
holds for five of the six nodes. Recorded verbatim:

```text
node 01 reads "past" in the FIRST sample (scaleY 0) and never reads "active" on the runtime path
node 02 flips past between scaleY 0.11   and 0.2198
node 03 flips past between scaleY 0.33   and 0.4396
node 04 flips past between scaleY 0.4396 and 0.5499
node 05 flips past between scaleY 0.5499 and 0.66
node 06 flips past between scaleY 0.66   and the end
```

**Node 01's rail offset is 0**, and the runtime rule is
`node.dataset.state = p * railHeight >= offsets[index] ? 'past' : 'active'` — so `0 >= 0` is true at
every progress value and node 01 is permanently `past` once the runtime runs. The design is defensible
(the fill grows downward from the rail's top, so node 01's position is always at or above the fill's
top edge), but it makes the runtime path disagree with the **static** path, which renders node 01
`active` from the payload's own `node` field (`src/lib/mock/experiences.ts:81`, verified by R-7's
`["active","active","active","active","past","past"]`).

**No code was changed for this.** The two node-state sites are distinct by design (C10) and
`phase-06-timeline` asserts both; the divergence is a recorded limit of the `>=` comparison at offset
0, and the phase's reduced-motion and no-JS visitors — the only ones who see the static path — are
unaffected.

## R-3 — the card hover resolves to −6px, an ink arrow, a 4px icon shift and a 1.04 image scale

**Command.**

```bash
node .playwright-mcp/gsd-r3-hover.cjs http://localhost:3611
```

**Observed value.**

```text
hydration {"debugOverlay":true,"matchMediaReduce":false,"hoverCapable":true}
rest    cardTransform none            cardTransitionDuration 0.25s
        arrowBackgroundColor rgba(0, 0, 0, 0)   arrowColor oklch(0.11492 0.00001 271.152)
        iconTransform none            imageTransform none
hovered cardTransform matrix(1, 0, 0, 1, 0, -6)
        arrowBackgroundColor oklch(0.11492 0.00001 271.152)   arrowColor oklch(0.98611 0.03648 102.074)
        iconTransform  matrix(1, 0, 0, 1, 4, 0)
        imageTransform matrix(1.04, 0, 0, 1.04, 0, 0)
        every transition-duration 0.25s
pillsPerCard [4, 0, 2, 3]         # the shipped payload's 4/0/2/3 = 9 project pills
pillStaggerTrace:
  t≈80ms    card 01 pills opacity 0.52 / 0.25 / 0 / 0   cards 03 & 04 all opacity 0
  t≈200ms   card 01 pills 0.897 / 0.803 / 0.656 / 0.438
  t≈400ms   card 01 pills 0.9997 / 0.9971 / 0.9879 / 0.9652
  t≈800ms   card 01 pills all opacity 1
  t≈1400ms  card 03 pills 0.9999 / 0.9984          (group start = 2 × 0.5s)
  t≈2400ms  card 03 and card 04 pills all opacity 1
pageErrors []
```

**Limits.** The hover read is taken on **card 01** only — the `:hover` rules are attribute-scoped
(`[data-project-card]:hover …`) so one card proves the rule, not four. The **pill stagger** is not a
hover effect: it is driven by the stack's own `once: true` `ScrollTrigger` `onEnter`, so it is traced on
a **second** document (a `once: true` trigger cannot be re-fired in the same page). The trace's `t≈`
values are the wall-clock offsets of each sample, so they bound the stagger rather than measure it
frame by frame. `[data-card-pill]` also matches the Experiência timeline's own `<CardPill>` uses, so the
page-wide pill count is 33 (9 project + 24 timeline) — the per-card array above is the project half.

**Source clause this read proves** (CONVENTIONS (f)): the hover block's capability gate
(`@media (hover: hover) and (pointer: fine)`) and its §3a variables — `--project-card-hover-lift` (−6px),
`--project-card-hover-icon-shift` (4px), `--project-card-hover-image-scale` (1.04) and
`--card-hover-duration` (250ms) — plus `PILL_STAGGER` (`{duration: 0.5, stagger: 0.05, y: 10}`) and
`PROJECT_CARD_GROUP_STAGGER_S` (0.5).

## R-3b — under reduce only the arrow's colour change survives

**Command.**

```bash
node .playwright-mcp/gsd-r3-hover.cjs http://localhost:3611 reduce
```

**Observed value.**

```text
hydration {"debugOverlay":true,"matchMediaReduce":true,"hoverCapable":true}
rest    cardTransform none   cardTransitionDuration 0.12s
hovered cardTransform none   cardTransitionDuration 0.12s
        iconTransform none   imageTransform none
        arrowBackgroundColor oklch(0.11492 0.00001 271.152)   arrowColor oklch(0.98611 0.03648 102.074)
        arrowTransitionDuration 0.25s, 0.25s
        iconTransitionDuration 0.25s   imageTransitionDuration 0.25s
pillInline: every project pill "" / "" — the stack's trigger never ran
pageErrors []
```

**Limits.** `matchMediaReduce: true` and `hoverCapable: true` in the same run are what make the three
`none`s meaningful: the pointer capability is present and only the motion preference changed. The pills
carry **no** inline transform or opacity, which is the `if (reducedMotion) return` guard firing before
anything is created — a real fallback, not a completed tween.

**Source clause this read proves** (CONVENTIONS (f)): the hover block's reduced-motion override
(`@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: reduce)`) and §3a's
`--micro-hover-duration-reduced` (120ms).

### Falsified expectation

The plan's R-3b says *"only the arrow's colour change survives, at `120ms`"*. The colour change does
survive; the `120ms` does not reach the arrow. Recorded verbatim:

```text
cardTransitionDuration   0.12s          # the override sets [data-project-card]'s duration
arrowTransitionDuration  0.25s, 0.25s   # the arrow keeps --card-hover-duration
iconTransitionDuration   0.25s
imageTransitionDuration  0.25s
```

The override block sets `[data-project-card] { transition-duration: var(--micro-hover-duration-reduced) }`
and nothing else; the arrow's own `transition` shorthand on `[data-card-arrow]` re-declares the full
`var(--card-hover-duration)`, so the arrow's colour change runs over **250ms** under reduce rather than
120ms. The spec's `fallbackMatrix[microInteractions].reducedMotion` sentence is "hover color/underline
changes only, 120ms".

**No code was changed for this.** The card's own duration does read 120ms and the three transforms do
drop, which is the load-bearing half of the fallback; the arrow's colour change surviving at all is the
other half. The divergence is the arrow's duration, and it is recorded here rather than corrected in a
plan whose only file is this one.

## R-4 — the email underline thickens 3px → 5px

**Command.**

```bash
node .playwright-mcp/gsd-r4-email.cjs http://localhost:3611
node .playwright-mcp/gsd-r4-email.cjs http://localhost:3611 reduce
```

**Observed value.**

```text
no-preference:
  text mhenrique.sousa43@gmail.com   href mailto:mhenrique.sousa43@gmail.com
  rest    border-bottom-width 3px   transition-duration 0.15s
  hovered border-bottom-width 5px   transition-duration 0.15s
  transition-property border-bottom-width   transition-timing-function cubic-bezier(0.33, 1, 0.68, 1)
reduce (matchMediaReduce true):
  rest    border-bottom-width 3px   transition-duration 0.12s
  hovered border-bottom-width 5px   transition-duration 0.12s
pageErrors []
```

**Limits.** This read proves the hover rule reached the browser and resolves to 3px → 5px over the
declared duration. It cannot prove that the resting 3px has exactly one home — that is
`phase-06-contact`'s built-CSS clause, which asserts the emitted stylesheet carries
`--email-underline-hover-width` and `--email-hover-duration` and that the resting width is the
`text-email-link` role's own declaration.

**Source clause this read proves** (CONVENTIONS (f)): the email-hover rule and `--ease-ui`'s equality
with `EASES.ui.css` — the computed timing function above is `cubic-bezier(0.33, 1, 0.68, 1)`, the same
string `phase-06-contact` compares against the registry.

## R-5 — the back-to-top lands at 0 on all three engine axes

**Command.**

```bash
node .playwright-mcp/gsd-r5-top.cjs http://localhost:3611 js
node .playwright-mcp/gsd-r5-top.cjs http://localhost:3611 reduce
node .playwright-mcp/gsd-r5-top.cjs http://localhost:3611 nojs
```

**Observed value.**

```text
axis js      before: lenisClassPresent true  htmlClass "lenis dark"  debugOverlay true  visitedFlag "true"
             matchMediaReduce false  backToTopHref "#top"  backToTopText "voltar ao topo ↑"
             scrolledTo 5816
             scrollY  t+120 2821 | t+300 1050 | t+700 110 | t+1200 7 | t+2000 0 | t+3200 0
             landedAtZero true
axis reduce  before: lenisClassPresent false  htmlClass "dark"  matchMediaReduce true
             scrolledTo 5815
             scrollY  t+120 0 | t+300 0 | t+700 0 | t+1200 0 | t+2000 0 | t+3200 0
             landedAtZero true
axis nojs    before: lenisClassPresent false  debugOverlay false  visitedFlag null
             scrolledTo 5815
             scrollY  t+120 0 | t+300 0 | t+700 0 | t+1200 0 | t+2000 0 | t+3200 0
             landedAtZero true
pageErrors [] on every axis
```

**Limits.** The Lenis instance is detected by Lenis's own `lenis` class on `documentElement`
(`smoothWheel: true` adds it), because the provider exposes no global handle — a page that never
constructed the engine cannot carry the class, which is exactly the discrimination this read needs.
The `js` axis is the only one that shows a **glide** (2821 → 1050 → 110 → 7 → 0 over ≈2s, i.e. the
`BACK_TO_TOP.durationS` 1.6s tween); the `reduce` and `nojs` axes both land at 0 within the first
120ms sample, which is the browser's own `#top` jump and not a tween. On the `nojs` axis
`sessionStorage` reads `null` and no debug overlay exists — the absence of a hydration signal, stated
rather than hidden.

**Source clause this read proves** (CONVENTIONS (f)): `phase-06-contact`'s back-to-top ordering clause
— the `href` is unconditional, `if (!lenis) return` precedes `preventDefault()`, and the ease is parsed
from the registry through `gsap.parseEase(EASES[BACK_TO_TOP.ease].gsap)`.

## R-6 — the 320px aggregate does not overflow

**Command.**

```bash
node .playwright-mcp/gsd-r6-320.cjs http://localhost:3611
```

**Observed value.**

```text
hydration {"debugOverlay":true}
viewportWidth 320
documentScrollWidth 320   bodyScrollWidth 320
htmlOverflowX visible     bodyOverflowX visible
email text "mhenrique.sousa43@gmail.com"   computedOverflowWrap anywhere
email scrollWidth 280 <= clientWidth 280   fits true
cardBodyFlexDirection column
rows pillRows [2, null, 1, 2]              # card 02 carries zero tech pills
     actionsRow {children:3, distinctRows:2}
     footerRow  {children:3, distinctRows:3}
overflowingElements ["div.absolute top-0 left-0"]
pageErrors []
```

**Limits.** `documentElement.scrollWidth` **320** with computed `overflow-x` **`visible`** on both
`html` and `body` is the criterion-7 backstop: the page does not buy its fit with a hidden overflow. The
one element painted past x=320.5 is **Phase 4's** `hero-pointer-overlay.tsx` layer
(`div.absolute top-0 left-0`, rect 0→520), which sits inside a `fixed inset-0 … overflow-hidden` parent
— it is clipped by its own ancestor and contributes nothing to `scrollWidth`. Recorded so the overflow
scan is not read as a clean sweep. The row counts are derived from distinct rounded `offsetTop` values
on each row's own children.

**Source clause this read proves** (CONVENTIONS (f)): the email's `overflow-wrap` source assertion
(`[overflow-wrap:anywhere]` on the link) and `phase-06-a11y`'s rail-parentage clause — the `<h2>` is a
sibling of `<Timeline>`, which is why a 320px heading cannot collide with the rail.

## R-7 — the no-JS axis, with no hydration signal possible

**Command.**

```bash
node .playwright-mcp/gsd-r7-nojs.cjs http://localhost:3611
```

**Observed value.**

```text
hydrationSignal "none possible — javaScriptEnabled: false, so there is no JavaScript to hydrate"
debugOverlayPresent false   htmlClass "dark"   lenisClassPresent false
cardCount 4
liCount 6   nestedLiCount 1   entryAttributeCount 6
placeholderCount 4   nextImageMounts 0
fillInlineTransform "(no inline transform)"   fillComputedTransform none
nodeStates ["active","active","active","active","past","past"]
cardInlinePositions ["(none)","(none)","(none)","(none)"]
backToTopHref "#top"   backToTopText "voltar ao topo ↑"
scrolledTo 5815   afterClick 0   nativeJumpLandedAtZero true
```

**Limits.** **No hydration signal is possible on this axis** — there is no JavaScript to hydrate — so
this read is the server's markup and the browser's own anchor jump and nothing else; the limitation is
stated rather than invented around. The fill carries no inline transform and computes to `none`, which
is the spec's "rail fully filled" fallback (`scaleY(1)`, expressed as no transform at all). The node
states are the payload's static 4/2 split, which is the path a reduced-motion visitor also sees.

**Source clause this read proves** (CONVENTIONS (f)): the server-output-is-the-visible-state structure —
`timeline.tsx`'s reduced-motion guard returns before anything is created, and the static path renders
each node's `data-state` from the payload's own `node` field.

## R-8 — `next/image` never mounts

**Command.**

```bash
node .playwright-mcp/gsd-r8-image.cjs http://localhost:3611
```

**Observed value.**

```text
hydrationDebugOverlay true
cardCount 4   placeholderCount 4   slotCount 4
nextImageMounts 0                       # document.querySelectorAll('img').length
placeholderLabels ["[PRINT DO PROJETO]" x4]
placeholderInlineBackground ["var(--project-image-tint-dark-10)","var(--project-image-tint-dark-18)","var(--project-image-tint-white-8)","var(--project-image-tint-dark-10)"]
resolvedTints oklab(0.11492 … / 0.1) | oklab(0.11492 … / 0.18) | oklab(0.98611 … / 0.08) | oklab(0.11492 … / 0.1)
placeholderAriaHidden ["true","true","true","true"]
pageErrors []
```

**Limits.** The read proves the shipped state — four tinted placeholders, zero `<Image>` mounts — but a
zero mount count alone cannot distinguish "the double guard held" from "no servable source existed",
because every `imageUrl` in the payload is `null`. `phase-06-projects`'s guard-order clause is the pair
that does: the `<Image>` is behind the `!imageUrl` null check **and** the `startsWith('/')` same-origin
check, in that order, so a remote `src` degrades to the placeholder rather than throwing during render.
Each slot's resolved tint follows its own `PROJECT_CARD_VARIANTS` entry — `dark-10`, `dark-18`,
`white-8`, `dark-10` — and variants 0 and 3 legitimately share the `dark-10` tint.

**Source clause this read proves** (CONVENTIONS (f)): the `next/image` double guard's order.

---

## Deferred — the three Phase 8 handoff effects, named rather than lost

`06-UI-SPEC.md` §Spec conflicts recorded #1 hands three of the mockup's `transitions[]` rows to
**Phase 8 (MOTION-02)**. None is silently dropped; each is named here with its spec key:

1. **`transitions[3]`** — the darken `0.6`, the `clip-path: inset` unmask and the **last card's `+15%`
   pin extension**. Phase 6 ships the CSS sticky stack and its four offsets; the extra pin travel is
   the handoff's, and R-1's zero-travel finding for card 04 is the measurement that makes the handoff
   legible.
2. **`transitions[4]`** — the rail's **`62% → 100%`** continuation plus the last node's `1 → 1.3 → 1`
   pulse. Phase 6 ships the fill over the section's **own** scroll (0 → 1) and the node states, which is
   what ROADMAP criterion 4 names; `RAIL_FILL_SAMPLE_PERCENT` (62) is the mockup's captured sample and
   is read by a probe, never by a component.
3. **`transitions[5]`** — the footer-line **`stagger 0.06`**. The footer ships one generic `Reveal`
   over its row with no per-line stagger.

**Two tree-wide count changes, recorded rather than assumed:**

- The tree-wide `variant="eyebrow"` consumer count is now **0** (conflict #9). `grep -rn 'variant="eyebrow"' src/`
  returns nothing: the footer's row takes one generic `Reveal`, because a split over a row containing
  the back-to-top link would break the link's own text into character spans. The variant keeps its
  declaration and its `SPLIT_CONFIG_BY_VARIANT` entry (`split-reveal.tsx:122`) for Phase 7/8's use. No
  probe pins that count — the pin is scoped to `PAGE_FILE` — so nothing was loosened.
- `--projects-stack-height` (960px) and `RAIL_FILL_SAMPLE_PERCENT` (62) are declared spec values whose
  only consumer is a probe. Neither drives a component, and `project-stack.tsx` reads neither as a
  height (asserted by `phase-06-projects`).

**The `#top` note, one sentence.** `LENIS_CONFIG.anchors: true` intercepts `#top` at offset 0, which is
exactly the right landing, so `BACK_TO_TOP` carries no landing correction and **no `WINDOWS.md` entry is
opened** — this is not a second instance of entry 16 (the `#experiencia` CTA's −56px correction, which
belongs to Phase 7). `.planning/WINDOWS.md` is **read, never edited** by this phase.

## Budget — the byte line is unmoved from the phase-start baseline

The canonical clean-build chain was re-run after the reads:

```bash
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

```text
✓ all 24 probes passed
phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)
```

| Line | Value | Source |
|---|---|---|
| Phase-start baseline | `phase-03-budget total 61355 ceiling 61440 headroom 85` | `.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt` |
| Observed at the phase gate | `phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)` | the re-run `npm run probe` above |
| **Byte-line delta** | **`total` 61355 = 61355 — 0 bytes moved** | the two lines compared, `total` to `total` |

The `ceiling` is the spec-derived **61440** (`60KB × 1024`) and is never widened to accommodate code.
**The rule is baseline-relative, not absolute**, and deliberately so: the probe's gzip-9 output is
zlib-version-sensitive, so a hard-coded literal would drift between environments while the `total`
stayed honest. `06-UI-SPEC.md:362`'s `61358 / 82` is stale by this machine's own measurement (61355 /
85) — the baseline file, not the UI-SPEC literal, is the authority.

An unmoved `total` is the phase's **structural proof** that no file landed in one of the three charged
paths (`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx`), that nothing was
added to `DECLARED_ARTIFACTS`, and that the closed 7-entry `IMPORT_ALLOWLIST` is intact — the probe's own
line prints it:

```text
phase-03-budget external specifiers ["@gsap/react","class-variance-authority","gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
```

## Must-not-touch — the `git diff --stat` result against the phase's named base commit

The phase's named base commit is **`ba535cf`** (`docs(06): record planning completion`, the commit
before 06-01's first feature commit). Every must-not-touch path group was diffed against it:

```bash
git diff --stat ba535cf..HEAD -- src/lib/motion src/components/ui docs/CONVENTIONS.md package.json pnpm-lock.yaml src/hooks/use-cv-download.ts src/components/download-cv-button.tsx .planning/WINDOWS.md
```

```text
                       # the output is empty: every path above is byte-untouched
```

```bash
git diff --stat ba535cf..HEAD -- scripts/probe/phase-03-raf.ts scripts/probe/phase-03-props.ts scripts/probe/phase-03-budget.ts scripts/probe/phase-04-data.ts scripts/probe/phase-05-pile.ts scripts/probe/phase-05-a11y.ts scripts/probe/phase-05-fallback.ts
```

```text
                       # the output is empty: all four HOLD probes and all three Phase 5 probes survive byte-unchanged
```

The phase's **only** probe edits, stated rather than assumed:

```bash
git diff --stat ba535cf..HEAD -- scripts/probe/
```

```text
 scripts/probe/phase-03-primitives.ts |  35 ++-     # the two-pin amendment (06-01, one commit)
 scripts/probe/phase-04-about.ts      |  19 +-     # the two-pin amendment (06-01, the same commit)
 scripts/probe/phase-06-a11y.ts       | 577 +++++++  # new (06-01's shell shapes + 06-05's cross-section clauses)
 scripts/probe/phase-06-contact.ts    | 410 +++++++  # new (06-04)
 scripts/probe/phase-06-projects.ts   | 467 +++++++  # new (06-02)
 scripts/probe/phase-06-timeline.ts   | 594 +++++++  # new (06-03)
 scripts/probe/run.cjs                |  26 ++      # the 20 → 24 entry append (never a replacement)
 7 files changed, 2107 insertions(+), 21 deletions(-)
```

That is exactly the declared set: the two-pin amendment in **one** commit, the four new Phase 6 probes,
and one append to `run.cjs`'s `PROBES` array. `src/components/ui/**` (57 files) carries **zero** commits,
`src/lib/motion/**` carries none, and `package.json` / `pnpm-lock.yaml` are untouched — **this phase
installed nothing** (T-6-SC).

---

## What this file does not claim

- It does **not** assert any behaviour. Every value above is a recorded measurement with its port, its
  build mode and its limits; the assertions live in the five committed probes.
- It does **not** substitute a source assertion for a rendered one. All eight reads were taken in this
  environment; **no read is held out**.
- It does **not** smooth away the three falsified expectations (R-1's zero-travel card 04, R-2's node 01,
  R-3b's arrow duration). Each is recorded verbatim with the measurement that produced it, and no source
  file was changed to make a number look better — this plan's only writable file is this one.

*Phase: 06-projetos-experi-ncia-contato — plan 06-05*

