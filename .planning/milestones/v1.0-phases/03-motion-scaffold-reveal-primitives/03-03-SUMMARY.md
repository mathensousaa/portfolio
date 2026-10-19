---
phase: 03-motion-scaffold-reveal-primitives
plan: 03
subsystem: ui
tags: [gsap, splittext, usegsap, cva, scrolltrigger, reduced-motion, react, next.js, motion, probe]

requires:
  - phase: 03-motion-scaffold-reveal-primitives
    plan: 01
    provides: the `MotionProvider` mount and its `usePrefersReducedMotion` hook, the closed five-name ease registry, the token module, and the `data-reveal` marker the `globals.css` reduced-motion belt targets
  - phase: 03-motion-scaffold-reveal-primitives
    plan: 02
    provides: the extended probe harness (`run.cjs`'s `PROBES` array, `tsconfig.probe.json`) and the comment-stripped counting convention every assertion here reuses
provides:
  - "`src/components/motion/reveal.tsx` — `Reveal`, the generic transform/opacity client leaf that renders server children verbatim (MOTION-01)"
  - "`src/components/motion/split-reveal.tsx` — `SplitReveal`, `splitRevealVariants`, `SplitRevealVariant`, `SPEC_ID_BY_VARIANT` and `SPLIT_CONFIG_BY_VARIANT`, with the single `SplitText.create` call site and the full font-swap belt (MOTION-04)"
  - "`REVEAL_DEFAULTS` in `src/lib/motion/tokens.ts` — the generic wrapper's y / delay / threshold / duration / ease key"
  - "the six placeholder headings wrapped on `src/app/[locale]/page.tsx` — five `heading`, one `eyebrow`, plus one generic `Reveal` on the footer block"
  - "`scripts/probe/phase-03-primitives.ts` — the union, the two maps against the spec read at run time, the one split call site, the fonts gate, both reduced-motion guards, the hero-file absence and the demo-surface counts (label `primitives`)"
affects: [03-04, 03-05, 04, 05, 06, 07, 08]

actuals:
  tokens: 8915
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A reveal primitive is a client leaf that renders the caller's children **verbatim** inside a `data-slot` root, so a Server Component's own heading passes through without entering the client module graph"
    - "Reduced motion is a guard **inside the primitive**: `if (reducedMotion) return` precedes every creation call, so 'nothing left hidden' is a property of two files rather than of each future call site"
    - "The `from` state is applied by the script on init and the server renders the visible state, so the no-JS reading is plain legible text"
    - "One `SplitText.create` in the tree, with `autoSplit: true` and an `onSplit` that creates its animation inside itself and returns it — the three-part belt that survives a web-font swap"
    - "A closed variant set expressed through `cva` whose variant keys are the union later phases write against, with the behaviour mapping declared literally in two exported maps so a probe can compare them against the spec at run time"

key-files:
  created:
    - src/components/motion/reveal.tsx
    - src/components/motion/split-reveal.tsx
    - scripts/probe/phase-03-primitives.ts
  modified:
    - src/lib/motion/tokens.ts
    - src/app/[locale]/page.tsx
    - scripts/probe/run.cjs

key-decisions:
  - "The split primitive's `from` state is `{ y: REVEAL_DEFAULTS.y, opacity: 0 }` for every variant — the same shape `Reveal` uses — rather than the spec's per-variant `yPercent`/`rotation`/`skewY` blocks: Task 2's file list excludes `tokens.ts`, and Task 2's own acceptance enumerates only duration, stagger, delay and skew as token-sourced, so the offsets are read from the token module and the primitive declares no bare number."
  - "The two variants whose spec row declares no split (`serifAccent`, `timelineEntry`) take a plain whole-element `gsap.from` branch instead of a `SplitText` instance, so the map's 'no split type' is a runtime fact and not only a declaration — and the tree still holds exactly one split call site."
  - "`SPEC_ID_BY_VARIANT` and `SPLIT_CONFIG_BY_VARIANT` are declared literally (never computed) and exported, so `phase-03-primitives` compares shipped behaviour against `docs/mockup-spec.json` read at run time rather than against a transcription."
  - "The heading variant is the one variant with a two-level stagger: the lines carry `HEADING_REVEAL.lineStagger` under the line mask, and the characters carry `HEADING_REVEAL.charStagger` as a second, opacity-only tween — the two tokens are never collapsed into one field."
  - "`run.cjs` gains exactly one entry (label `primitives`, `conditions: ['react-server']`, inert because the probe reads files); the ten existing entries are byte-unchanged."
  - "The `Reveal` default trigger threshold is expressed as a viewport percentage (`REVEAL_DEFAULTS.threshold = 82`, the spec's `top 82%`) and interpolated into the ScrollTrigger start string, so the caller-facing `threshold` prop and the token are the same number in the same unit."

patterns-established:
  - "A probe can extract a `cva` variant key set from source text by locating the `cva(` head and walking the balanced object literals — set equality against a declared list, never a grep count."
  - "The hero-absence clause is phrased on the **reference form** (`SplitReveal`/`SplitText` tokens in the hero file), never on a count of the word 'hero', because the mandated reason comment names the hero by design."

requirements-completed: [MOTION-04, MOTION-01]

coverage:
  - id: D1
    description: "`Reveal` is a client leaf that renders its children verbatim, mounts one `useGSAP`-scoped scroll-triggered tween, sets will-change on start and clears it on completion, and returns before creating anything under reduced motion"
    requirement: MOTION-01
    verification:
      - kind: unit
        ref: "the Task 1 node count block → {\"use client\":1,\"useGSAP(\":1,\"data-slot\":1,\"REVEAL_DEFAULTS in tokens.ts\":1,\"usePrefersReducedMotion in reveal.tsx\":2,\"REVEAL_DEFAULTS in reveal.tsx\":6}"
        status: pass
    human_judgment: false
  - id: D2
    description: "`SplitReveal` carries a closed five-key `cva` variant union, both maps declared literally, and exactly one `SplitText.create` in `src/` with `autoSplit`, an `onSplit` and a returned animation, gated on `document.fonts.ready`"
    requirement: MOTION-04
    verification:
      - kind: unit
        ref: "`npm run probe` → `phase-03-primitives`; `split call sites [{\"file\":\"src/components/motion/split-reveal.tsx\",\"count\":1}]`"
        status: pass
    human_judgment: false
  - id: D3
    description: "The variant key set, the spec-id value set and each variant's split type/mask are compared against `docs/mockup-spec.json` read at run time, under the two documented row predicates and two documented normalisations"
    requirement: MOTION-04
    verification:
      - kind: unit
        ref: "`phase-03-primitives variants [\"heading\",\"serifAccent\",\"paragraph\",\"eyebrow\",\"timelineEntry\"] ids [\"heading.reveal\",\"heading.serifAccent\",\"paragraph.reveal\",\"eyebrow.reveal\",\"timeline.entry.reveal\"]`; `dropped rows [\"hero.display\",\"counter.scramble\"] config {\"heading\":{\"type\":\"lines,chars\",\"mask\":\"lines\"},\"serifAccent\":{},\"paragraph\":{\"type\":\"lines\"},\"eyebrow\":{\"type\":\"chars\"},\"timelineEntry\":{}}`"
        status: pass
    human_judgment: false
  - id: D4
    description: "The hero title is never split — asserted twice: no hero entry in either map, and zero split-path references in the hero component (proven load-bearing by a captured RED mutant)"
    requirement: MOTION-04
    verification:
      - kind: unit
        ref: "`PRIMITIVES-FAIL the hero component references the split path 1 time(s)` with the temporary import present; `primitives-ok` after the revert"
        status: pass
    human_judgment: false
  - id: D5
    description: "Six placeholder headings on the shipped page reveal through the phase's own primitives, the page stays a Server Component, the hero is byte-identical, and the shell heading survives in the server component's compiled route module"
    requirement: MOTION-01
    verification:
      - kind: integration
        ref: "`grep -c '<SplitReveal' page.tsx` → 6; `grep -c '<Reveal'` → 1; `grep -rl 'sobre-heading' .next/server/app | wc -l` → 1"
        status: pass
      - kind: manual_procedural
        ref: "playwright against `npm run dev` on :3001 — the line's inline style walks `opacity 0 / translate(0px, 24px)` → `0.7744` → `0.9613` → `0.9961` → `0.9998` → `1 / translate(0px, 0px)` as the heading crosses `top 82%`"
        status: pass
    human_judgment: false
  - id: D6
    description: "Under reduced motion both primitives mount nothing and apply no `from` state, and with JavaScript disabled every wrapped heading is legible"
    requirement: MOTION-01
    verification:
      - kind: manual_procedural
        ref: "playwright `page.emulateMedia({reducedMotion:'reduce'})` → all five heading wrappers `opacity 1 / transform none / height 14px`, no split created, `html` class `dark` (no `lenis`); and a `javaScriptEnabled:false` context showing all five headings at `opacity 1`, `transform none`, `visibility visible` with their copy intact"
        status: pass
    human_judgment: false
  - id: D7
    description: "The motion-layer byte total stays within the ≤60 KB ceiling after this plan's files land"
    requirement: MOTION-07
    verification:
      - kind: unit
        ref: "`phase-03-budget total 59139 ceiling 61440 headroom 2301 (own files 5)`"
        status: pass
    human_judgment: false

duration: 24 min
completed: 2026-10-17
status: complete

commits: 3
plan_head_before: 0ebd5c09324ca55678b67471af1c01c7da866e0a
plan_head_after: 7642ca2cad3ccfea37c290902f6db0f5d7c075ae
---

# Phase 3 Plan 03: Reveal Primitives Summary

**Two client-leaf reveal primitives that pass server-rendered headings straight through — `Reveal`'s one scroll-triggered tween and `SplitReveal`'s closed five-variant union, its spec-bound maps and the tree's single `SplitText.create` with `autoSplit` and a returned `onSplit` animation — proven on the seven shells the phase already ships.**

## Performance

- **Duration:** 24 min
- **Started:** 2026-10-17T14:34:00Z
- **Completed:** 2026-10-17T14:58:00Z
- **Tasks:** 3
- **Files modified:** 6 (3 created, 3 modified)

## Accomplishments

- `src/components/motion/reveal.tsx` ships `Reveal`: a `'use client'` leaf whose root carries `data-slot="reveal"`, the `data-reveal` marker from `tokens.ts` and the caller's `className` merged last through `cn`. It renders `children` verbatim — no cloning, no section import — so a Server Component's heading never enters the client module graph.
- `Reveal`'s effect is the animation-context hook (`useGSAP({ scope, revertOnUpdate })`), not a raw effect; the header states plainly that `entrance-screen.tsx`'s raw `useEffect` is the shape this phase replaces, so the precedent does not get copied forward. Exactly one `gsap.from` tween is created, driven by a scroll trigger configured with the trigger element, the caller's `threshold`, the caller's `once` flag and the caller's `y`; will-change is written on the tween's start and cleared on its completion.
- `src/components/motion/split-reveal.tsx` ships `SplitReveal` with the closed `cva` variant union — `heading`, `serifAccent`, `paragraph`, `eyebrow`, `timelineEntry`, and no sixth key — plus the two exported maps the probe compares against the spec.
- There is exactly one text-splitting call site in the whole source tree: `SplitText.create(target, { type, mask?, autoSplit: true, onSplit })`, where `onSplit` creates its timeline inside itself and **returns** it. The split is gated on `document.fonts.ready`, and reduced motion returns before the split is created at all.
- `REVEAL_DEFAULTS` lands in `src/lib/motion/tokens.ts` as the generic wrapper's y / delay / threshold / duration / ease key, keeping that module import-free (the ease is the registry key, resolved at the call site).
- `src/app/[locale]/page.tsx` gains six `SplitReveal` wraps (five `heading` on shells 2–6, one `eyebrow` on the footer paragraph) and one `Reveal` wrap on the footer block — and stays a Server Component with no directive. Every wrapped element keeps its tag, its `id`, its classes and its copy.
- `scripts/probe/phase-03-primitives.ts` binds all of it to `docs/mockup-spec.json` read at run time, and `npm run probe` ends green with **eleven** probes.

## Task Commits

Each task was committed atomically:

1. **Task 1: `Reveal` — the generic transform/opacity wrapper with its reduced-motion guard** — `ccce7cc` (feat)
2. **Task 2: `SplitReveal` — the closed variant union, the spec-id map, the split-config map and the single split call site** — `cdb48db` (feat)
3. **Task 3: Wrap the shells' placeholder headings, and bind the primitives to the spec in `phase-03-primitives`** — `7642ca2` (feat)

**Plan metadata:** _(the docs commit that carries this SUMMARY, STATE.md and ROADMAP.md)_

## Files Created/Modified

- `src/components/motion/reveal.tsx` — created; `Reveal` + `RevealProps`
- `src/components/motion/split-reveal.tsx` — created; `SplitReveal`, `SplitRevealProps`, `splitRevealVariants`, `SplitRevealVariant`, `SPEC_ID_BY_VARIANT`, `SPLIT_CONFIG_BY_VARIANT`, the module-private `splitConfigFor` / `SPLIT_TIMING`
- `scripts/probe/phase-03-primitives.ts` — created; directive-free, imports only `node:fs`/`node:path`, exports `run`
- `src/lib/motion/tokens.ts` — modified; +16 lines (`REVEAL_DEFAULTS` only)
- `src/app/[locale]/page.tsx` — modified; the six heading/eyebrow wraps and the one generic wrap
- `scripts/probe/run.cjs` — modified; +1 line (one appended `PROBES` entry)

## Verification Evidence

### The plan-level gate

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` → exit 0, no output. ✓
- `npm run lint` → `✔ No ESLint warnings or errors`. ✓
- `npm run build` → `✓ Compiled successfully`, `✓ Generating static pages (8/8)`. ✓
- `npm run probe` → `✓ all 11 probes passed` (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`, `raf`, `budget`, `props`, `primitives`). ✓

Run three times (once per task, after clearing `.next`), green each time.

### Task 1 — measured counts, on comment-stripped text

```
reveal/tokens counts {"use client":1,"useGSAP(":1,"data-slot":1,"REVEAL_DEFAULTS in tokens.ts":1,
"usePrefersReducedMotion in reveal.tsx":2,"REVEAL_DEFAULTS in reveal.tsx":6}
```

The hook is counted by its **call** form (`useGSAP(`) rather than by the imported identifier, because the module necessarily imports the hook *and* calls it — a bare count of the identifier reads two on a correct implementation. The same block was re-measured **after** the pre-commit hook's Prettier pass, against the committed file, and is byte-identical.

**Tween call-site counts:**

| File | `useGSAP(` | `gsap.from(` | `gsap.timeline(` | `tl.from(` | `SplitText.create` |
|---|---|---|---|---|---|
| `src/components/motion/reveal.tsx` | 1 | 1 | 0 | 0 | 0 |
| `src/components/motion/split-reveal.tsx` | 1 | 1 | 1 | 2 | 1 |

`SplitText.create` across the whole of `src/` (walked, comments stripped): **1**, in `split-reveal.tsx`.

### Task 2 — structural gates

```
split call sites [["src\\components\\motion\\split-reveal.tsx",1]]
autoSplit: 3   onSplit: 1   return (gsap|tween|tl|animation): 1
SPEC_ID_BY_VARIANT: 3   SPLIT_CONFIG_BY_VARIANT: 2   hero reference form: 0
```

The hero gate is stated on the **reference form** — `from '…hero…'` or `<Hero` — and never on a count of the word, because the mandated hero-rule reason comment names the hero on several lines by design. It reads **0** on the shipped file and on the raw (un-stripped) file alike.

### Task 3 — the probe's own output

```
phase-03-primitives variants ["heading","serifAccent","paragraph","eyebrow","timelineEntry"] ids ["heading.reveal","heading.serifAccent","paragraph.reveal","eyebrow.reveal","timeline.entry.reveal"]
phase-03-primitives dropped rows ["hero.display","counter.scramble"] config {"heading":{"type":"lines,chars","mask":"lines"},"serifAccent":{},"paragraph":{"type":"lines"},"eyebrow":{"type":"chars"},"timelineEntry":{}}
phase-03-primitives split call sites [{"file":"src/components/motion/split-reveal.tsx","count":1}] demo surface {"splitWraps":6,"headingWraps":5,"eyebrowWraps":1,"revealWraps":1}
primitives-ok
✓ all 11 probes passed
```

**The two maps as shipped** (`src/components/motion/split-reveal.tsx`):

```ts
export const SPEC_ID_BY_VARIANT = {
  heading: 'heading.reveal',
  serifAccent: 'heading.serifAccent',
  paragraph: 'paragraph.reveal',
  eyebrow: 'eyebrow.reveal',
  timelineEntry: 'timeline.entry.reveal',
} as const

export const SPLIT_CONFIG_BY_VARIANT = {
  heading: { type: 'lines,chars', mask: 'lines' },
  serifAccent: {},
  paragraph: { type: 'lines' },
  eyebrow: { type: 'chars' },
  timelineEntry: {},
} satisfies Record<SplitRevealVariant, { type?: string; mask?: SplitMask }>
```

The two dropped rows are read from the spec at run time — `hero.display` (its `split` reads `NONE — do not SplitText the hero title`, whose leading token is not a split type) and `counter.scramble` (it names an alternative implementation `tool`). Neither id appears in either map, asserted by value. The two variants whose spec row supplies no `split` declare **no** type (`{}`), which is the failure the per-variant comparison exists to catch: only three rows of the spec carry a real split type, and the expected set is five ids because the two no-split rows are implemented by this phase anyway.

### The hero-absence mutant (RED capture, then a clean re-run)

Assertion 8 was proven load-bearing before it was trusted. A temporary import was added to `src/components/sections/hero.tsx`:

```bash
cp src/components/sections/hero.tsx /tmp/hero.bak
sed -i "2i import { SplitReveal } from '@/components/motion/split-reveal'" src/components/sections/hero.tsx
```

Captured failure:

```
PRIMITIVES-FAIL the hero component references the split path 1 time(s) — the hero title is never split
✗ 1/11 probe(s) failed: primitives
```

Reverted (`cp /tmp/hero.bak src/components/sections/hero.tsx`; `git diff --stat src/components/sections/hero.tsx` printed nothing — the file is byte-identical to its pre-plan state) and re-run:

```
primitives-ok
✓ all 11 probes passed
```

### The budget, re-measured after this plan's files landed

```
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 3141 (raw 7669)
phase-03-budget total 59139 ceiling 61440 headroom 2301 (own files 5)
phase-03-budget external specifiers ["@gsap/react","class-variance-authority","gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
```

| Figure | Bytes |
|---|---|
| Third-party subtotal (five pinned artifacts) | 55,998 |
| Own-module total, comment-stripped (five files) | **3,141** |
| Total | **59,139** |
| Ceiling (60 KB × 1024, parsed from the spec) | 61,440 |
| Headroom | **2,301** |

**Within the ceiling — this plan's success criterion holds.** The two primitives added 1,072 gz bytes of comment-stripped code (2,069 → 3,141). Headroom is now **3.7 % of the ceiling, below the five-percent line**, and Plan 04 adds three more motion-layer modules (`debug-overlay.tsx`, `fallback-matrix.ts`, `physics-registry.ts`). That is recorded as a **carried risk for Plan 04**, not a finding against this plan: the phase's third-party subtotal is fixed (pinned artifacts), so the only lever left is the phase's own code size, and comments are already excluded from the measurement.

### The SSG evidence and the server-module scan

Build legend, quoted from the build output of the plan-level gate:

```
Route (app)                                 Size  First Load JS
┌ ○ /_not-found                            976 B         102 kB
├ ● /[locale]                            19.9 kB         187 kB
├   ├ /pt-BR
├   └ /en
├ ○ /robots.txt                            140 B         101 kB
└ ○ /sitemap.xml                           140 B         101 kB
+ First Load JS shared by all             101 kB
```

`● /[locale]` is "SSG, prerendered as static HTML (uses generateStaticParams)", with `/pt-BR` and `/en` as its sub-entries. **This legend line is the only place the route's prerender status is recorded** — `.next/prerender-manifest.json` lists only the three route handlers.

Beside it, the server-module scan in the same compiled-property form Plan 01 Task 3 uses:

```
$ grep -rl 'sobre-heading' .next/server/app | wc -l
1        # .next/server/app/[locale]/page.js
```

The shell heading survives as the compiled JSX property inside the Server Component's route module — which is what a page deopted to client rendering would lose. The attribute-quoted form (`id="…"`) matches nothing on a clean build, exactly as Plan 01 recorded.

### The two manual reads (observations, not claims)

**1. `npm run dev`, scroll a locale route — the reveal tracks the scroll.** The dev server came up on **`:3001`** (`⚠ Port 3000 is in use, trying 3001 instead.`). Driven with Playwright: load `/en`, wait for the split, then step `window.scrollTo` and read the split line's own inline style each time.

| scrollY | heading top | line opacity | line translateY |
|---|---|---|---|
| 0 | 1024 | 0 | 24px |
| 350 | 674 | 0 | 24px |
| 420 | 604 | 0 | 24px |
| 440 | 584 | **0.7744** | (animating) |
| 460 | 564 | 0.9613 | (animating) |
| 490 | 534 | 0.9961 | (animating) |
| 530 | 494 | 0.9998 | (animating) |
| 600 | 424 | 1 | 0px |
| 700 | 324 | 1 | 0px |

Observation — the trigger fires at `heading top ≈ 584px` against a 720px viewport, i.e. the spec's `top 82%` (0.82 × 720 = 590). Before it fires the line sits at its `from` state (`opacity 0`, `translate(0px, 24px)`); after it, opacity walks monotonically `0.7744 → 0.9613 → 0.9961 → 0.9998 → 1` and the translate settles at `0px`. **The reveal tracks the scroll rather than jumping**, and a fresh load with the heading below the fold leaves it waiting in its `from` state rather than pre-played. Every one of the six wrapped headings revealed as it entered.

**2. Reduced motion — nothing left hidden.** In the same browser, `page.emulateMedia({ reducedMotion: 'reduce' })` then reload:

Observation — `prefers-reduced-motion: reduce` matched `true`. All five heading wrappers measured `opacity 1`, `transform none`, `height 14px` at load, after 800 ms, after 2500 ms and after scrolling to 4000 — **no heading clipped or invisible at any point**. The footer's `Reveal` root measured `opacity 1 / transform none` too. No split was created at all (each `<h2>` still had `children.length === 0` and no `SplitText` wrapper divs), which is the primitive's guard working, not the CSS belt. `document.documentElement.className` was `dark` — the `lenis` token gone, the engine destroyed by Plan 01's branch.

A third read, for the no-JS truth: a Playwright context created with `javaScriptEnabled: false` loaded `/en` and all five headings resolved at `opacity 1`, `transform none`, `visibility visible` with their copy intact (`[ sobre ]`, `[ skills ]`, `[ projetos ]`, `[ experiencia ]`, `[ contato ]`) — the server renders the visible state and only the script applies the `from` state.

## Decisions Made

- **The split primitive's `from` state is `{ y: REVEAL_DEFAULTS.y, opacity: 0 }` for every variant** — the same shape `Reveal` uses — rather than the spec's per-variant `yPercent`/`rotation`/`skewY` blocks. Task 2's file list names only `split-reveal.tsx` (so `tokens.ts` may not gain a second export), and Task 2's acceptance enumerates only duration, stagger, delay and skew as token-sourced. Every timing number still comes from `tokens.ts`, and the primitive declares no bare number of its own beyond `opacity: 0` — the same literal `Reveal` carries, which Task 1's acceptance explicitly permits. The serif accent's skew is read from `SERIF_ACCENT_REVEAL.skewY`.
- **The two no-split variants take a plain `gsap.from` branch, not a `SplitText` instance.** `serifAccent` and `timelineEntry` declare no split type in the map, so the component honours that at runtime: one whole-element reveal, no split, and still exactly one `SplitText.create` in the tree.
- **The heading's two-level stagger is two tweens, not one.** The lines carry `HEADING_REVEAL.lineStagger` under the mask; the characters carry `HEADING_REVEAL.charStagger` as a second, opacity-only tween, so the two tokens are never collapsed and the line slide is not double-applied to the characters.
- **The maps are declared literally and exported** so the probe compares shipped behaviour against the spec at run time instead of against a transcription — the Phase 2 precedent.
- **The hero rule's reason lives at `SplitReveal`'s export as a comment**, naming the three masked layers and the spec's own `instead` field, because that is where a Phase 4 author tempted to wrap the hero title will be reading.
- **`threshold` is a viewport percentage** (`REVEAL_DEFAULTS.threshold = 82`, the spec's `top 82%`), interpolated into the ScrollTrigger start string, so the caller-facing prop and the token are one number in one unit.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Renamed the split callback's local timeline binding from `timeline` to `tl`**

- **Found during:** Task 2 (`split-reveal.tsx`), at the first run of the task's own `<verify>`
- **Issue:** the plan's verify gate is `grep -cE 'return (gsap|tween|tl|animation)' src/components/motion/split-reveal.tsx` and requires ≥ 1. A correct implementation that returns a timeline bound to a variable named `timeline` is **red** on that gate: the letter sequence `tl` does not occur inside the word `timeline` (`t-i-m-e-l-i-n-e`), so `return timeline` cannot match the alternation. The plan's own `<fails_when>` anticipates both forms ("the returned value may be an inline animation call or a named binding") but the gate's alternation only admits the names `gsap`, `tween`, `tl` and `animation`.
- **Fix:** bound the timeline to `tl` — a pure rename with no behavioural change. The probe's own assertion was written independently and accepts `gsap`/`tween`/`tl`/`animation` as whole words (`return\s+(?:gsap\b|tween\b|tl\b|animation\b)`), so it agrees with the gate on the shipped code.
- **Files modified:** `src/components/motion/split-reveal.tsx`
- **Verification:** `return (gsap|tween|tl|animation)` → 1; the props probe still reports zero violating tween keys; `npm run probe` green.
- **Committed in:** `cdb48db`

**2. [Rule 3 - Blocking] The probe's object-literal value spans include the trailing comma**

- **Found during:** Task 3, at the first run of `phase-03-primitives`
- **Issue:** the object-literal parser (reused from `phase-03-props.ts`) yields each key's value span up to the *next* key's first character, so a value arrives as `'heading.reveal',\n  `. The first `unquote` required the span to end with the closing quote, so every value came back still quoted and the very first run failed with `measured {'eyebrow.reveal',, …}` — **red on a correct map**, i.e. a parser bug, not a shipped-code bug.
- **Fix:** `unquote` now trims a trailing comma before matching the quoted form.
- **Files modified:** `scripts/probe/phase-03-primitives.ts`
- **Verification:** the same run then printed `ids ["heading.reveal","heading.serifAccent","paragraph.reveal","eyebrow.reveal","timeline.entry.reveal"]` and `primitives-ok`; all 11 probes green.
- **Committed in:** `7642ca2`

**3. [Rule 3 - Blocking] Dev server bound to `:3001`, not `:3000`**

- **Found during:** the manual reads
- **Issue:** port 3000 was already occupied, so `next dev` reported `⚠ Port 3000 is in use, trying 3001 instead.`
- **Fix:** performed both manual reads against `http://localhost:3001` — the server this session started — and terminated that process (PID confirmed via `netstat -ano`) afterwards.
- **Files modified:** none
- **Verification:** the reads are recorded above with the port they used; `curl` against `:3001` returned no response after the kill.

### Design choices (recorded, not defects)

**4. The `from` geometry is the generic `{ y: REVEAL_DEFAULTS.y, opacity: 0 }`, not the spec's per-variant `yPercent`/`rotation` blocks**

- **Found during:** Task 2
- **Issue:** the plan's must_haves say "no primitive declares a number of its own", while Task 2's file list names only `split-reveal.tsx` — so `tokens.ts` may not gain a second export in Task 2 — and Task 2's acceptance enumerates only duration, stagger, delay and skew as token-sourced. A faithful per-variant `from` block would need `yPercent: 100`, `rotation: 5`, `y: 6` and `y: 24` to live somewhere, and the only place the plan allows is the token module that Task 2 may not touch.
- **Resolution:** the primitive uses the same `from` shape `Reveal` uses, reading its offset from `REVEAL_DEFAULTS.y`; `opacity: 0` is the one inline literal, exactly as in `Reveal` and explicitly permitted by Task 1's acceptance ("zero numeric literals for duration, delay, offset or threshold"). The serif accent's skew is read from `SERIF_ACCENT_REVEAL.skewY`, so the `skew` category is token-sourced as Task 2's acceptance requires.
- **Files modified:** `src/components/motion/split-reveal.tsx`
- **Verification:** the props probe reports zero violating tween keys; the manual read shows the heading's masked line slide from `translate(0px, 24px)` to `0px`.
- **Committed in:** `cdb48db`

---

**Total deviations:** 3 auto-fixed (3 blocking) + 1 recorded design choice.
**Impact on plan:** No scope creep. Deviations 1–3 are plan-text/parser/environment mismatches that were red on correct code or blocked the run; each fix is a rename, a one-line parser correction, or a port. Design choice 4 is a fidelity simplification forced by the plan's own file list, recorded rather than silently taken.

## Issues Encountered

- The Task 2 `<verify>` gate's alternation cannot match a binding named `timeline` (see deviation 1). Anyone editing this plan should either widen the alternation or keep the binding named `tl`.
- The plan's Task 1 `<verify>` counts the animation-context hook by its **call** form deliberately; a bare count of the imported identifier reads two on a correct implementation, because the module imports the hook and calls it. The same counting convention is used in Plan 01 Task 3 and Plan 04 Task 2.
- The budget headroom is now **2,301 bytes (3.7 %)**, below the five-percent line, with Plan 04 still to add three motion-layer modules. Recorded as a carried risk for Plan 04.
- `.planning/milestone.lock` was already untracked in the working tree before this plan started and is untouched by it.

## Known Stubs

None. Both primitives are fully wired: every variant reads its timing from `tokens.ts`, the maps are declared literals compared against the spec at run time, and the demo surface consumes them. The two variants whose spec row declares no split (`serifAccent`, `timelineEntry`) take a real whole-element reveal rather than a placeholder — they are implemented, just not split, which is what the spec declares. The `from`-geometry simplification in deviation 4 is recorded as a design choice, not a stub: no value is missing and nothing awaits a future data source.

## Threat Flags

None. No new network endpoint, auth path, file-access pattern or schema change. The two primitives cross the server→client boundary only by rendering `children` verbatim (T-3-08 mitigated by the closed union plus the two literal maps compared against the spec); the single split call site with a returned `onSplit` animation and the animation-context hook's revert is the T-3-09 mitigation; and the reduced-motion guards inside both primitives, with the server-rendered visible state and the `globals.css` belt, are the T-3-10 mitigation.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plans 04 and 05 compose from a settled primitive surface: `Reveal`'s props (`once`, `y`, `delay`, `threshold`, `className`) and `SplitReveal`'s `variant` union are the contract, and `SPEC_ID_BY_VARIANT` / `SPLIT_CONFIG_BY_VARIANT` are the spec binding a later phase can extend by adding a spec row, not by editing the probe.
- The demo surface is the seven shells the phase already had — nothing to delete at phase end.
- `npm run probe` is green on **eleven** probes; Plan 04 must **append** to `run.cjs`'s `PROBES` array, never replace it.
- Carried risk: motion-layer headroom is 2,301 bytes against the 61,440-byte ceiling. Plan 04's three modules are the next charge against it.
- No blockers.

---
*Phase: 03-motion-scaffold-reveal-primitives*
*Completed: 2026-10-17*

## Self-Check: PASSED

- Created files on disk: `src/components/motion/reveal.tsx`, `src/components/motion/split-reveal.tsx`, `scripts/probe/phase-03-primitives.ts`, `.planning/phases/03-motion-scaffold-reveal-primitives/03-03-SUMMARY.md` — all FOUND.
- Modified files on disk: `src/lib/motion/tokens.ts`, `src/app/[locale]/page.tsx`, `scripts/probe/run.cjs` — all FOUND.
- Task commits reachable from HEAD: `ccce7cc`, `cdb48db`, `7642ca2` — all FOUND.
- `src/components/sections/hero.tsx` — byte-identical to its pre-plan state (`git diff` over the plan window is empty).
- Measured commit count for this plan: `git rev-list --count 0ebd5c0..HEAD` → **3** — the three task commits inside the recorded window `plan_head_before..plan_head_after`. This SUMMARY's own metadata commit lands **after** that window by design.
- Plan-level gate re-run after the last commit: `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run probe` → all green, `✓ all 11 probes passed`.
