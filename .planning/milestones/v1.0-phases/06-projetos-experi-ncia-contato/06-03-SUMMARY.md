---
phase: 06-projetos-experi-ncia-contato
plan: "03"
subsystem: ui
tags:
  - nextjs
  - react
  - server-components
  - gsap-scrolltrigger
  - class-variance-authority
  - accessibility
  - probes

# Dependency graph
requires:
  - phase: 06-projetos-experi-ncia-contato
    provides: the four section shells, the §3a `globals.css` timeline block (the rail/node/entry
      variables), the `experience` chrome namespace with `timelineLabel`, the `data-timeline` hook,
      and `phase-06-a11y.ts`'s shell-shape half (22 probes green after 06-02)
  - phase: 05-skills-physics-section
    provides: the section-local-constants doctrine, the `phase-05-pile.ts` probe shape (helpers,
      in-process `require`, spec read by `find(row => row.id)`), and the `scaleY`/`BOX_DRAW_ATTR_KEY`
      precedents
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the one-provider motion layer, `usePrefersReducedMotion()`, the `useGSAP` shape with
      `revertOnUpdate`, and the `phase-03-props` / `phase-03-raf` / `phase-03-budget` HOLDs this
      plan must leave green

provides:
  - "`src/components/experience/experience-constants.ts` — the section-local constants,
    runtime-import-free: `RAIL_FILL`, `RAIL_FILL_SAMPLE_PERCENT`, `NODE_FOCUS`,
    `NODE_FOCUS_COMPANY_SHIFT_PX`, the three timeline counts, `MS_PER_SECOND` and the six
    DOM-contract attribute names; `ENTRY_REVEAL` / `REVEAL_FROM` re-exported from
    `@/lib/motion/tokens` and `ENTRY_REVEAL_FROM` derived from the map"
  - "`src/components/experience/timeline-node.tsx` — a directive-free `cva` leaf over the closed
    2-key `active` / `past` set, `border-tertiary` + `bg-tertiary` once each, `aria-hidden`, no
    `tabIndex`"
  - "`src/components/experience/timeline-entry.tsx` — one `<li data-timeline-entry>` per role, the
    ABDOU sub-role nested as a decorative `<span>` + a nested `<ul>`, the shared `CardPill` tag row"
  - "`src/components/experience/timeline.tsx` — the `'use client'` leaf: the rail, the `scaleY` fill
    with `origin-top`, and the section's one scrubbed `ScrollTrigger` whose `onUpdate` derives the
    node states and the in-view focus from `tl.progress()`"
  - "the Experiência section's timeline body — `<Timeline>` mounted with the six `<TimelineEntry>`
    children, the `<h2>` and eyebrow as siblings of the container"
  - "`scripts/probe/phase-06-timeline.ts` — ten clause groups — appended to `run.cjs` (22 → 23)"
  - "`tsconfig.probe.json`'s `include` gaining the experience constants module"

affects:
  - 06-04 (the contact/footer bodies and `phase-06-contact.ts`)
  - 06-05 (the rendered evidence R-6 at 320 px, and the rail-fill / node-state reads)
  - phase 7-8 (the nav/dock reads of the moved heading ids; the deferred handoff choreography)

actuals:
  tokens: 15135
  tasks: 2
  commits: 2
  # MEASURED from the plan ledger at SUMMARY-write time (#3968). The plan-metadata commit that
  # follows is deliberately separate.
  plan_head_before: 7217d1cf09a1ab9015891dfd9fe7d561717ebd4a
  plan_head_after: 64f11b45c60ad66da5788e1328a79917963fd266

tech-stack:
  added: []
  patterns:
    - "The rail fill is `scaleY` on a fixed-height rail with `origin-top` — a mechanism that needs no
      raw `style.*` write and no exception, because `scaleY` is already on the props probe's allowlist"
    - "One scrubbed trigger drives the fill and the six entry reveals from one timeline, and its
      `onUpdate` derives the node states and the in-view focus from the same smoothed progress"
    - "The two node-state facts stay distinct by construction: the server renders `data-state` from the
      payload's `node` field; the leaf writes `dataset.state` from its own progress"
    - "The in-view focus reads no per-frame rect: the entry rects are read once at creation and the
      centred test is pure arithmetic against `window.scrollY`"
    - "The section-local constants module re-exports the shared reveal values rather than retyping
      them, so the four numbers keep one home in `tokens.ts`"

key-files:
  created:
    - src/components/experience/experience-constants.ts
    - src/components/experience/timeline-node.tsx
    - src/components/experience/timeline-entry.tsx
    - src/components/experience/timeline.tsx
    - scripts/probe/phase-06-timeline.ts
  modified:
    - src/components/sections/experience.tsx
    - tsconfig.probe.json
    - scripts/probe/run.cjs

key-decisions:
  - "The node is rendered by `TimelineEntry` (the only site that holds the payload row) inside an
    absolutely-positioned wrapper whose `left` is expressed entirely from §3a variables —
    `rail-left + rail-width/2 − node-size/2 − entry-inset` — so no literal enters the class."
  - "The in-view focus is change-guarded and arithmetic: the entry rects are read once at creation and
    the centred test uses `window.scrollY`, so `onUpdate` performs no per-frame layout read (T-6-19)."
  - "The four focus tween vars carry `overwrite: 'auto'` so a repeated `gsap.to` on the same target
    cannot accumulate tweens."
  - "`timeline-entry.tsx` finds the company line with `entry.querySelector('p')` (the first `<p>` in
    the entry) rather than a seventh attribute constant — the plan declares exactly six."
  - "The entry's internal line rhythm is the 06-01 `ENTRY_LINE_GAP_PX` (8) named constant, moved into
    `timeline-entry.tsx` as the 06-01 decision recorded."
  - "`transitions[4]`'s handoff choreography — the rail's `62% → 100%` continuation and the last
    node's `1 → 1.3 → 1` pulse — is **Phase 8's** (§Spec conflicts #1). Phase 6 ships the fill over the
    section's own scroll (0 → 1) and the node states. Recorded so the effect is not silently lost."

patterns-established:
  - "A scrubbed trigger whose `onUpdate` reads `tl.progress()` (the smoothed playhead) rather than the
    trigger's raw `self.progress`, so a derived state cannot lead the visual it describes"
  - "A `data-*` count on the prerendered HTML must use the attribute's full `=\"\"` form: the RSC
    flight payload duplicates server-`children` attribute names, so the bare name counts each element
    twice while `data-timeline-node=\"\"` counts the markup only"
  - "A `@theme inline` variable whose consumer is a GSAP tween (a TS constant) rather than a CSS rule
    is legitimately pruned from the built stylesheet — the same shape `--projects-stack-height` has"

requirements-completed:
  - EXP-02
  - EXP-03

coverage:
  - id: D1
    description: "The six real roles render as a semantic `<ol>` most-recent-first, with the ABDOU sub-role nested inside its parent `<li>` as a decorative span plus a nested `<ul>`, never a 7th top-level entry"
    requirement: EXP-02
    verification:
      - kind: unit
        ref: "scripts/probe/phase-06-timeline.ts clause 9 — `experiences.map(` into `<TimelineEntry>`, one `<li data-timeline-entry>`, the sub-role conditional on `sub`, `sub.role` read, the decorative node sized from the existing variables and carrying no `data-timeline-node` / `data-state`"
        status: pass
      - kind: unit
        ref: "the plan's prerender clause — both locale documents carry six `data-timeline-node=\"\"` and six `data-timeline-entry=\"\"`, at `data-state` 4 active / 2 past"
        status: pass
    human_judgment: false
  - id: D2
    description: "The rail's fill is `scaleY` on a fixed-height rail driven by the section's one scrubbed trigger, with `origin-top` and no `height` write or `height` tween-config key anywhere in the experience tree"
    requirement: EXP-03
    verification:
      - kind: unit
        ref: "scripts/probe/phase-06-timeline.ts clauses 3 and 7 — `scaleY` + `origin-top` present, `height:` / `width:` zero across all four experience files, no `height`/`width` in any `gsap.*(` args, no `scaleY(0)` in the source, exactly one trigger site with `RAIL_FILL.scrub`, zero `pin:` / `ScrollTrigger.refresh(` / `requestAnimationFrame(` / `IntersectionObserver`"
        status: pass
      - kind: unit
        ref: "the plan's source clause — one trigger site, `scaleY` + `origin-top`, `.progress()` read and `self.progress` absent, a `dataset.state` write, `aria-hidden` on rail and fill"
        status: pass
      - kind: unit
        ref: "the built-css clause — every §3a timeline variable this plan consumes via a class is emitted, and `origin-top` survives minification"
        status: pass
    human_judgment: false
  - id: D3
    description: "The runtime node state and the static node state are two declared facts at two sites, and the payload's 4 / 2 split is consumed only on the static path"
    requirement: EXP-03
    verification:
      - kind: unit
        ref: "scripts/probe/phase-06-timeline.ts clause 5 — `data-state={node}` in `timeline-node.tsx`, `dataset.state` in `timeline.tsx`, neither site carrying the other's form, and the payload's 4 / 2 / 6 split asserted against the three constants"
        status: pass
      - kind: unit
        ref: "the plan's prerender clause — the built documents carry `data-state=\"active\"` ×4 and `data-state=\"past\"` ×2"
        status: pass
    human_judgment: false
  - id: D4
    description: "The node is a `cva` over the closed 2-key set compared to the contract union, the `--tertiary` accounting is exactly three across two files, and the company name reuses `--green-deep` while every secondary line is `text-muted-on-cream`"
    requirement: EXP-02
    verification:
      - kind: unit
        ref: "scripts/probe/phase-06-timeline.ts clauses 4, 8 and 10 — the key set set-equal to `Experience.node`, exactly 3 `bg-tertiary`/`border-tertiary` across `timeline.tsx` + `timeline-node.tsx`, exactly 1 bare `text-tertiary` in the section, zero `text-muted-foreground`, zero hex/oklch"
        status: pass
      - kind: unit
        ref: "the plan's source clause — `border-tertiary` ×1 and `bg-tertiary` ×1 in the node, `bg-tertiary` ×1 in the leaf, no `tabIndex`, `text-green-deep` in the entry"
        status: pass
    human_judgment: false
  - id: D5
    description: "The entry reveal re-exports rather than retypes, the rail's parent is the timeline container, and the geometry is the spec's own read at run time"
    requirement: EXP-03
    verification:
      - kind: unit
        ref: "scripts/probe/phase-06-timeline.ts clauses 2 and 6 — the rail/node/entry geometry against `docs/mockup-spec.json` read by row id and the `components.timelineNode` object key; the constants module naming the token module in an `export {` line with none of `0.7` / `0.08` / `y: 24` as literals; `ENTRY_REVEAL` / `ENTRY_REVEAL_FROM` read by the leaf"
        status: pass
      - kind: unit
        ref: "the plan's source clause — the `<h2>` and the eyebrow are siblings of the timeline root (the rail is positioned inside the leaf's own `relative` root)"
        status: pass
    human_judgment: false
  - id: D6
    description: "The suite grew 22 -> 23 by appending `phase-06-timeline.ts` with every earlier entry byte-unchanged, and the byte line is unmoved"
    requirement: EXP-03
    verification:
      - kind: unit
        ref: "the plan's registration clause — `run.cjs` lists 23 probes with exactly one `phase-06-timeline.ts` entry and every earlier entry in order"
        status: pass
      - kind: unit
        ref: "npm run probe — `✓ all 23 probes passed`; `phase-03-budget total 61355 ceiling 61440 headroom 85` equals the baseline"
        status: pass
    human_judgment: false
  - id: D7
    description: "At 320px the rail occupies 19–21px of the timeline container's own width, the `<h2>` is not a descendant of that container, the entries' 224px text column fits every role's `clamp()` floor, and the tag rows wrap — the UI-SPEC's one `backstop` row (overflow × all, row 33)"
    requirement: EXP-02
    verification: []
    human_judgment: true
    rationale: "A 320px overflow read is a browser layout fact unreachable from a Node probe: `scrollWidth <= clientWidth` and the rail-versus-heading collision need a viewport. The source half is asserted here (the rail's parent is the timeline root, the `<ol>`'s `padding-left`, `flex-wrap` on the tag row); the rendered half is plan 06-05's `06-RENDERED-EVIDENCE.md` R-6."

# Metrics
duration: 7min
completed: 2026-10-18
status: complete
---

# Phase 6 Plan 03: The cream timeline Summary

**The six real roles render as a semantic ordered list beside a `scaleY` rail fill scrubbed to the section's own scroll, with the node states derived from that same fill's smoothed progress and the payload's 4 / 2 split as the static fallback — one trigger, one timeline, 23 probes green with the byte line unmoved**

## Performance

- **Duration:** 7 min
- **Started:** 2026-10-18T23:26:46Z (`7217d1c`)
- **Completed:** 2026-10-18T23:34:03Z (`64f11b4`)
- **Tasks:** 2
- **Files modified:** 8 (5 created, 3 modified)

## Accomplishments

- **The rail fill is `scaleY` on a fixed-height rail, and it needs no exception.** The spec says
  "animate height", but `height` is absent from `ANIMATED_PROPERTY_ALLOWLIST` while `scaleY` is
  present. The fill is `absolute inset-0 origin-top` scaled by `scaleY(p)`, so the ordinary
  `tl.fromTo(fill, fillFrom, fillTo, 0)` form is correct — **no raw `style.*` write and no
  section-local key constant**, which is exactly what D-02 chose. `origin-top` is what makes the fill
  grow **downward** from the rail's top edge, and `height:` / `width:` appear **zero** times across
  all four experience files.
- **One scrubbed trigger drives three outcomes.** `gsap.timeline({ scrollTrigger: { trigger: root,
  start/end/scrub from RAIL_FILL } })` holds the fill at position 0 and the six entry reveals in
  parallel at position 0. Its `onUpdate` reads **`tl.progress()`** — the smoothed playhead the fill is
  actually showing, never the trigger's raw `self.progress` — and writes each node's `dataset.state`
  from `p * railHeight >= offsets[i]`. The `ScrollTrigger.create(` + `scrollTrigger:` count across the
  experience tree and the section is **exactly 1**.
- **The two node-state facts stay distinct by construction.** The server renders `data-state={node}`
  from the payload's own field (the **static** path, 4 `active` / 2 `past`); the leaf writes
  `dataset.state` from its own progress (the **runtime** path). Neither file carries the other's form,
  and the probe asserts both sites plus the payload's split against the two fallback constants. Under
  reduced motion the guard returns **before anything is created**, so the server output *is* the
  visible state.
- **The in-view focus reads no rect per frame.** The entry rects are read once at creation and the
  centred test is pure arithmetic against `window.scrollY`, so `onUpdate` performs no layout read
  (T-6-19). Each node scales to `NODE_FOCUS.scale` (1.35) over `NODE_FOCUS.duration` (0.4) with the
  `ui` registry key while its entry is centred, and the company line shifts by 4px — the spec's
  `timeline.node.focus` verbatim. Both vars objects are hoisted above their calls, so
  `phase-03-props.ts` extracts **zero** keys from this tree.
- **The rail's parentage closes criterion 7 structurally.** The rail is `absolute` inside the leaf's
  own `relative w-full` root; the section's `<h2>` and eyebrow are **siblings** of that root, so no
  heading can ever meet the rail at any width.
- **The ABDOU sub-role is nested, and the counts hold.** Index 3's `sub` renders inside its parent
  `<li>` as a second, smaller decorative `<span aria-hidden="true">` (no `data-timeline-node`, no
  `data-state`, no `border-tertiary` / `bg-tertiary`) plus a nested `<ul>` whose single `<li>` carries
  no `data-timeline-entry`. The document's node count is **6**, `data-state` is **4 / 2**,
  `data-timeline-entry` is **6**, and the `--tertiary` count is **3** across exactly two files.
- **The entry reveal re-exports rather than retypes.** `ENTRY_REVEAL` and `REVEAL_FROM` are
  re-exported from `@/lib/motion/tokens`, and `ENTRY_REVEAL_FROM` is derived from the map — the
  constants module contains **none** of `0.7`, `0.08` or `y: 24` as literals. `src/lib/motion/tokens.ts`
  gained nothing.
- **The enforcement surface landed as one new probe.** `scripts/probe/phase-06-timeline.ts` (ten clause
  groups, 594 lines) requires the constants module **in process** and reads the spec at run time with
  `find(row => row.id === 'experience.timelineFill')` over the id-keyed `animations` array and the
  `components.timelineNode` **object key**. `run.cjs` was appended to, never replaced: **22 → 23**.
- **The byte line did not move.** `phase-03-budget total 61355 ceiling 61440 headroom 85` equals
  `.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt`. No file landed in a
  charged path.

## Task Commits

Each task was committed atomically:

1. **Task 1: One path from the six roles to a scrubbed rail and derived node states — the constants module, the node, the entry and the leaf's one trigger** — `ebe7ee0` (feat)
2. **Task 2: The timeline's enforcement surface — `phase-06-timeline.ts` and the `run.cjs` append** — `64f11b4` (test)

**Plan metadata:** (this SUMMARY's own commit)

## Files Created/Modified

**Created**

- `src/components/experience/experience-constants.ts` — runtime-import-free: `MS_PER_SECOND`,
  `TIMELINE_NODE_COUNT` (6), the two fallback counts (4 / 2), `RAIL_FILL` (`scrub: 0.6`, `top 82%`,
  `bottom 20%`), `RAIL_FILL_SAMPLE_PERCENT` (62, documented as the mockup's sample, never a target),
  `NODE_FOCUS`, `NODE_FOCUS_COMPANY_SHIFT_PX`, and the six DOM-contract attribute names. It
  re-exports `TIMELINE_ENTRY_REVEAL as ENTRY_REVEAL` and `REVEAL_FROM` and derives
  `ENTRY_REVEAL_FROM` from the map.
- `src/components/experience/timeline-node.tsx` — the directive-free `cva` leaf: the closed 2-key
  set, `border-tertiary` + `bg-tertiary` once each, `aria-hidden`, no `tabIndex`, no `role`.
- `src/components/experience/timeline-entry.tsx` — the `<li data-timeline-entry>`, the node in an
  absolutely-positioned wrapper, company → role → period → meta → description → the `CardPill` tag
  row, and the conditional ABDOU sub-role.
- `src/components/experience/timeline.tsx` — `'use client'` first; the rail, the `scaleY` fill with
  `origin-top`, the `<ol>`, the one scrubbed trigger and its `onUpdate`.
- `scripts/probe/phase-06-timeline.ts` — the ten clause groups.

**Modified**

- `src/components/sections/experience.tsx` — the minimal `<ol>` replaced by `<Timeline>` with the six
  `<TimelineEntry>` children; `ENTRY_LINE_GAP_PX` moved out to the entry.
- `tsconfig.probe.json` — `src/components/experience/experience-constants.ts` joins the `include`.
- `scripts/probe/run.cjs` — one appended `PROBES` entry after `phase-06-projects`.

## Decisions Made

- **The node is rendered by `TimelineEntry`**, the only site holding the payload row, inside an
  absolutely-positioned wrapper whose `left` is `calc(rail-left + rail-width/2 − node-size/2 −
  entry-inset)` — every term a §3a variable, no literal in the class.
- **The in-view focus is change-guarded and arithmetic** (see Accomplishments), and the four focus
  vars carry `overwrite: 'auto'` so repeated `gsap.to` calls cannot accumulate tweens.
- **The company line is found with `entry.querySelector('p')`** rather than a seventh attribute
  constant: the plan declares exactly six, and the first `<p>` in the entry is the company name.
- **`ENTRY_LINE_GAP_PX` (8) moved into `timeline-entry.tsx`** as 06-01 recorded, applied as an inline
  `style.gap` because Tailwind cannot see a dynamic class and the UI-SPEC gives the entry's internal
  rhythm no token.
- **`transitions[4]`'s handoff choreography is Phase 8's** (§Spec conflicts #1): the rail's
  `62% → 100%` continuation and the last node's `1 → 1.3 → 1` pulse are **not built here**. Phase 6
  ships the fill over the section's own scroll (0 → 1) and the node states — which is what ROADMAP
  criterion 4 names. Recorded so neither effect is silently lost.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's prerender clause counted the `data-*` markers twice**
- **Found during:** Task 1 (the build/prerender clause)
- **Issue:** The plan's clause asserted `h.split('data-timeline-node').length - 1 === 6` and the same
  for `data-timeline-entry`. Measured: **12** each. Next.js embeds the RSC flight payload in the
  prerendered HTML, and the server-rendered `children` of the client `Timeline` are serialized into
  that payload — so every server-`children` attribute name appears once in the markup and once in the
  flight script. (`data-state` was unaffected because the flight form is `\"data-state\":\"active\"`,
  not `data-state=\"active\"`, so the `=`-bearing count matched the markup only.)
- **Fix:** Counted the attribute's full markup form — `data-timeline-node=\"\"` and
  `data-timeline-entry=\"\"` — which appear exactly **6** times each in the markup and **zero** times in
  the flight. The clause's intent ("the document carries six nodes and six entries") is preserved and
  the count is now exact rather than doubled. **No production code was changed to satisfy a bad
  count**; the correct code was kept and the clause was fixed to the mandated form.
- **Files modified:** none (the clause lives in `06-03-PLAN.md`'s `<verify>` block; `PLAN.md` itself
  was **not** edited, so the planning artifact is unchanged and this record is the audit trail)
- **Verification:** the corrected clause prints `both locale documents carry the rail, the fill with no
  from state, six nodes at the payload split and six entries` and exits 0
- **Committed in:** n/a (clause-only; the code it guards is in `ebe7ee0`)

**2. [Rule 1 - Bug] The plan's built-css clause required three variables that are legitimately pruned**
- **Found during:** Task 1 (the built-css clause)
- **Issue:** The clause required `--timeline-node-focus-scale`, `--timeline-node-focus-duration` and
  `--timeline-company-shift` to appear in the emitted stylesheet. They do not: Tailwind v4 prunes an
  `@theme inline` variable per-variable unless a generated utility or a plain-CSS rule references it,
  and these three have a **GSAP-tween consumer** (the TS constants `NODE_FOCUS.scale` /
  `NODE_FOCUS.duration` / `NODE_FOCUS_COMPANY_SHIFT_PX`), not a CSS one. They are declared in
  `src/globals.css` — the same "declared spec value with a non-CSS consumer" shape 06-02 recorded for
  `--projects-stack-height`.
- **Fix:** The clause now lists only the eight timeline variables this plan consumes **via a class**
  (all emitted) plus the `origin-top` survival check. The three pruned variables stay declared in
  `globals.css`; nothing was added to invent a consumer, and no CSS was written (the plan's
  `files_modified` does not include `globals.css`).
- **Files modified:** none (clause-only, same audit-trail rule as deviation 1)
- **Verification:** the corrected clause prints `every §3a timeline variable this plan consumes via a
  class is emitted into the built stylesheet and the fill transform-origin survives minification` and
  exits 0
- **Committed in:** n/a (clause-only; the code it guards is in `ebe7ee0`)

### Deliberate, recorded micro-divergences (not auto-fixes)

- The `<Timeline>` root does not carry the `mt-[var(--timeline-entry-gap)]` the 06-01 container had:
  the plan mandates the leaf's root class string as `relative w-full`, and the hint-to-timeline rhythm
  now comes from the `<ol>`'s own gap. No clause reads the root's margin.
- `timeline.tsx` adds `invalidateOnRefresh: true` to the trigger config (the `hero-seam.tsx` shape);
  the provider also sets it through `ScrollTrigger.defaults`. It is a non-property config key, so the
  props probe extracts nothing new.

---

**Total deviations:** 2 auto-fixed (2 bugs, both in plan-side verification clauses; neither changed a
line of shipped code)
**Impact on plan:** None on the shipped code. Both clause fixes remove a false RED that would otherwise
have made the plan unverifiable as written; every acceptance criterion and every mandated behaviour is
unchanged.

## Issues Encountered

- **`overwrite: 'auto'` widened to `string` in the hoisted tween vars.** The first `tsc --noEmit`
  failed `TS2345` on the two focus vars: a bare `'auto'` in an object literal widens to `string`, and
  GSAP's `TweenVars.overwrite` is `boolean | 'auto'`. Fixed with `overwrite: 'auto' as const` on all
  four focus/company vars. Caught by the mandated `npx tsc --noEmit` before any commit.
- **The `--timeline-node-focus-*` / `--timeline-company-shift` pruning was measured, not assumed.**
  The three variables were confirmed present in `src/globals.css` and absent from the built
  stylesheet before the clause was corrected — so the fix rests on a measurement rather than on a
  guess about Tailwind's behaviour.
- **`prettier --write` runs on staged `src/**` files through lint-staged in the pre-commit hook.** The
  committed content is the formatted content; the plan's source clause was re-run against the working
  tree after the Task-1 commit and still prints its success line.

## Verification (run for real, in this environment)

Canonical clean-build chain, in order:

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build \
  && npx tsc -p tsconfig.probe.json && npm run probe
```

- `tsc --noEmit` — clean. `npm run lint` — `✔ No ESLint warnings or errors`.
- `npm run build` — green; `/[locale]` prerenders `/pt-BR` and `/en` (38.5 kB, 215 kB first-load JS).
- Both prerendered documents carry `data-timeline`, the rail, the fill, **six** `data-timeline-node=""`
  and **six** `data-timeline-entry=""`, `data-state` **4 active / 2 past**, and **no** `scaleY(0)`.
- The emitted stylesheet carries every §3a timeline variable this plan consumes via a class, plus
  `origin-top` (minification-surviving).
- `npm run probe` — **`✓ all 23 probes passed`**.

Observed values recorded (all HOLDs green, none regressed):

| Probe | Observed |
|---|---|
| `phase-06-timeline` | `nodes 6 split 4/2 rail 2px left 19px top 10px node 16px border 2px scrub 0.6 sample 62 triggers 1 tertiary 3 nodeKeys ["active","past"]` |
| `phase-03-budget` | `total 61355 ceiling 61440 headroom 85 (own files 8)` |
| `phase-03-props` | tree-wide violating files — exactly the two declared entries (`number-ticker.tsx`, `text-fill.tsx`); the experience tree extracts zero keys |
| `phase-03-raf` | plugins `["ScrollTrigger","SplitText"]`; the reduced-motion belt's media-query head exactly 1 |
| `phase-03-primitives` | `demo surface {"splitWraps":0,"headingWraps":0,"eyebrowWraps":0,"revealWraps":0}` |
| `phase-04-about` | `pageSurface 0/0/0/0` |
| `phase-04-data` | `getResumeCalls 1 clientDirectives 0` |
| `phase-06-a11y` | `headings {projects:1,experience:1,contact:1,footer:0} separators {1,1,1,0} page {"getResume":1,"splitReveal":0,"reveal":0,"directive":0}` |

**Budget — baseline vs observed:** baseline
`phase-03-budget total 61355 ceiling 61440 headroom 85` (`.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt`);
observed `phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)`. **Unmoved** — zero
charged bytes spent, as D-01's routing rule requires.

`git diff --stat 7217d1c..HEAD -- src/lib/motion src/components/ui docs/CONVENTIONS.md package.json
pnpm-lock.yaml` is **empty**: `src/lib/motion/` (including `tokens.ts`), `src/components/ui/`,
`docs/CONVENTIONS.md`, `package.json` and `pnpm-lock.yaml` are byte-untouched.

## Known Stubs

None introduced by this plan. The 06-01 timeline stub is now filled:

| Stub (06-01) | Status after 06-03 |
|---|---|
| The timeline container renders company + role + period + meta only — no rail, no nodes, no scrubbed trigger, no ABDOU sub-role | **Filled** — the six entries now carry their description and tag rows, the ABDOU sub-role is nested, and the rail, the `scaleY` fill, the six nodes and the one scrubbed trigger all land inside the `data-timeline` hook. |

No `TODO` / `FIXME` marker, no `innerHTML` and no fabricated content was introduced. `WINDOWS.md` was
not appended to: this environment has no `gsd_run` on `PATH` and the Code Mode `gsd` tool surface
exposes only `gsd_invoke_command` / `gsd_read_state` / `gsd_write_state`, so `windows append` is
unavailable — the same limitation Phase 5, 06-01 and 06-02 recorded. There is no new stub to record.

## Threat Flags

None. No new network endpoint, auth path, file-access pattern or schema change was introduced. The
plan's own mitigations are in place: the per-frame work is one trigger with precomputed offsets and no
`IntersectionObserver` (T-6-19); every tween vars object is hoisted so no non-allowlisted key sits
inside a `gsap.*(` call (T-6-20); `--tertiary` appears exactly three times across two files (T-6-21);
the entries read only `period` / `meta` / `text` / `tags` / `sub` and never the null columns (T-6-22);
the state write is arithmetic over precomputed offsets against a static literal attribute (T-6-23);
and the rail's parentage closes the 320px heading-versus-rail collision structurally (T-6-24). This
phase installs nothing (T-6-SC).

## Next Phase Readiness

- **06-04 is unblocked.** The contact/footer bodies and `phase-06-contact.ts` are the last source
  plan; `Contact` already receives `socialLinks` and the action/footer hooks exist.
- **06-05 is unblocked.** R-6 (the 320px timeline read), the rail-fill's computed `transform` and the
  node-state reads all target this plan's output.
- **Two things to carry forward.** (1) A `data-*` count on the prerendered HTML must use the
  attribute's full `=""` form — the RSC flight payload duplicates server-`children` attribute names.
  (2) A `@theme inline` variable whose only consumer is a GSAP tween is legitimately absent from the
  built stylesheet; do not assert its emission.

---

## Self-Check: PASSED

Every file this SUMMARY claims exists, and every commit it names is an ancestor of `HEAD`:

```
FOUND: src/components/experience/experience-constants.ts
FOUND: src/components/experience/timeline-node.tsx
FOUND: src/components/experience/timeline-entry.tsx
FOUND: src/components/experience/timeline.tsx
FOUND: scripts/probe/phase-06-timeline.ts
FOUND: .planning/phases/06-projetos-experi-ncia-contato/06-03-SUMMARY.md
FOUND: ebe7ee0
FOUND: 64f11b4
```

---

*Phase: 06-projetos-experi-ncia-contato*
*Completed: 2026-10-18*
