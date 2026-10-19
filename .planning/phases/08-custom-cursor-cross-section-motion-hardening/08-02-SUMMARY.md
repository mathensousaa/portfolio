---
phase: 08-custom-cursor-cross-section-motion-hardening
plan: 02
subsystem: motion / section-handoff
tags: [handoff-hook, inline-sticky, scrubbed-scrolltrigger, darken-scrim, clip-path-unmask, dom-id-bridge, probe-append, rendered-evidence]
requires:
  - 08-01 (the handoff constants surface, the DOM-id bridge, the 30-probe suite)
  - 04-02 (the shipped transition #1 in hero-seam.tsx, whose config form the five new triggers mirror)
  - 04-05 (the provider's refresh policy and the one reduced-motion reader)
provides:
  - src/hooks/use-section-handoff.ts
  - src/components/sections/section-handoffs.tsx
  - the layout mount at src/app/[locale]/layout.tsx
  - HANDOFF_CLIP_PATH_FROM / HANDOFF_CLIP_PATH_TO / HANDOFF_DARKEN_OPACITY_FROM
  - scripts/probe/phase-08-handoff.ts (clause groups 11-17)
  - 08-RENDERED-EVIDENCE.md (M-4a … M-4d)
affects:
  - 08-03 / 08-04 (the micro-interaction sweep and the a11y lattice read the same shells)
  - 08-05 (R5's handoff frame-delta read and the 32-cell fallback ledger reuse M-4a's darken-child count)
  - 08-06 (the phase gate reads this plan's byte line and probe count)
tech-stack:
  added: []
  patterns:
    - "one config site, five invocations: the hook's loop names HANDOFF_HOOK_ROWS (rows 2-6), so the invocation count is the list length and the row-1 skip is data rather than a condition in the loop body"
    - "the inline sticky written at runtime (a raw style write, the hero-seam.tsx setProperty mechanism) with both properties removed in the same useGSAP cleanup"
    - "the created scrim child: one div per outgoing shell, carrying data-handoff-darken, aria-hidden and a pointer-events: none class, removed in the cleanup"
    - "the hoist-and-spread rule: every tween vars object is assembled above its call and passed by name, so phase-03-props.ts extracts zero keys from the hook"
    - "the single declared resolution branch: getElementById(row.fromId) for the outgoing end and row.toId ? getElementById(row.toId) : querySelector('[data-index=\"' + row.toIndex + '\"]') for the incoming end"
key-files:
  created:
    - src/hooks/use-section-handoff.ts
    - src/components/sections/section-handoffs.tsx
  modified:
    - src/components/sections/handoff-constants.ts
    - src/app/[locale]/layout.tsx
    - scripts/probe/phase-08-handoff.ts
    - .planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md
  deleted: []
decisions:
  - "The hook resolves its incoming end through a module-level footerShell(slot) helper rather than an inline template literal: the one declared branch is still `row.toId ? document.getElementById(row.toId) : footerShell(row.toIndex)`, but the hoisted selector is what keeps the branch on one line under prettier's 100-column width — and prettier runs on every staged src file through lint-staged, so a branch prettier would wrap could not satisfy the probe's `row.toId ?` count."
  - "The helper's parameter is named `slot` and not `index`: the probe's vertical-only clause counts `x:` occurrences, and `index:` contains `x:`, so a parameter named `index` turned that clause red on correct code."
  - "The scrim's start opacity is read off HANDOFF_DARKEN_OPACITY_FROM (a new export of HANDOFF_MECHANICS.darkenFrom) rather than written as a literal, so the created child's inline value and the tween's `from` value have one home."
  - "The probe counts an imported identifier's *use* sites, not its import: a new stripImports helper removes each import declaration before the counts, because HANDOFF_DARKEN_ATTR and the two clip-path spread sources each appear once in the import block and once at their use site."
  - "The charged tokens.ts clause is asserted on the comment-stripped text: src/lib/motion/tokens.ts already carries the word 'handoff' in one whole-line JSDoc line (`The hero→Sobre section handoff, transition #1 only`), so the plan's raw-text form of the clause was RED on a tree that had gained nothing. The corrected form asserts zero HANDOFF_ identifiers and zero 'handoff' occurrences after comments are stripped."
  - "The projects-stack read falsifies the benign expectation and is recorded verbatim rather than smoothed: the four cards compute position: sticky with their declared tops at every offset but never reach them, and their rectTop is frozen from scrollY 4477 onward, because handoff #4's inline sticky pins #projetos itself before any card could reach its own top. No source change was made for it, exactly as the plan directs."
  - "M-4a's per-row resolution table is a DOM fact on both axes: the shells are queryable under reduce too, so the reduce table also reads five. What the reduce pass proves about the hook is the 0 darken children and 0 sticky shells — exactly five fewer than the motion-on pass — and that is recorded as the read's limit rather than restated as a DOM count."
  - "M-4b samples each seam through a swept approach (~300px steps, 900ms settle) rather than by jumping: scrub: 0.6 means a large jump reads a tween mid-flight, and the swept pass is what produces byte-identical down and up values at the same offset."
metrics:
  duration: "~75 min"
  completed: 2026-10-19
  tasks: 2
  files: 6
status: complete
actuals:
  tokens: 22349
  tasks: 2
  commits: 2
plan_head_before: 4ccc3ab0132777721c514035861edde080e5f803
plan_head_after: 6e6b8c2ffd6840e582ac8139e0b7c566443385ac
plan_commits_total: 3
---

# Phase 8 Plan 02: The Handoff Hook, the Five Scrubbed Triggers, and the Rendered Seam Reads Summary

The six section handoffs made real: one hook that writes `position: sticky; top: 0` inline on the five
outgoing shells of rows 2–6, creates five scrubbed `ScrollTrigger`s from **one** config site in the
shipped transition #1's own form, drives each outgoing shell's `scale`/`y`/`filter` and each created
darken child's `opacity` from the per-transition rows, implements the one projetos→experiência
clip-path unmask with no pin, and tears every write down symmetrically — plus the rendered reads that
measure the hook's own invocation count as exactly five, the six seams as monotonic and byte-identical
in both directions, the blur gate at two widths, and the projects stack across handoff #4.

## What was built

### Task 1 — the hook, the leaf, the mount and the two spread sources (4 files, one commit `296e84b`)

**`src/hooks/use-section-handoff.ts`** — the phase's whole substance. One `useGSAP` callback whose
first statement is `if (reducedMotion) return` (the `fallbackMatrix.sectionHandoff.reducedMotion` cell
verbatim), then `window.matchMedia(HANDOFF_BLUR_QUERY).matches` read **once** for the loop, then
`for (const row of HANDOFF_HOOK_ROWS)`. Per row: the outgoing end through
`document.getElementById(row.fromId)` (the `HANDOFF_SHELL_IDS` bridge), the incoming end through the
single declared branch `row.toId ? document.getElementById(row.toId) : footerShell(row.toIndex)`; the
inline `outgoing.style.position = 'sticky'` and `outgoing.style.top = '0'`; the created scrim
(`document.createElement('div')`, `HANDOFF_DARKEN_ATTR`, `aria-hidden`, `HANDOFF_DARKEN_CLASS`,
`row.darkenColor`, `HANDOFF_DARKEN_OPACITY_FROM`); the hoisted `blurFilter`; the one
`gsap.timeline({ scrollTrigger: { trigger: outgoing, start: HANDOFF_TRIGGER.start,
end: HANDOFF_TRIGGER.end, scrub: HANDOFF_MECHANICS.scrubS, invalidateOnRefresh: true } })`; the hoisted
`outgoingVars`, `darkenFrom`/`darkenTo`, `incomingFrom`/`incomingTo`; and the row-4 unmask through
`HANDOFF_CLIP_PATH_FROM`/`HANDOFF_CLIP_PATH_TO`. The cleanup removes every created scrim, removes both
style properties from every written shell, and kills each timeline's trigger before the timeline. The
module carries **no** `'use client'`, zero `ScrollTrigger.create(`, zero `ScrollTrigger.refresh(`,
zero `pin`/`pinSpacing`/`toggleActions`, and no `x:`/`left:`/`width:`/`height:`/`top:` key.

**`src/components/sections/section-handoffs.tsx`** — the one client leaf, calling
`useSectionHandoff()` exactly once and returning `null`.

**`src/app/[locale]/layout.tsx`** — `<SectionHandoffs />` mounted immediately after `<CustomCursor />`,
inside `<MotionProvider>`; the layout stays a Server Component and `<MotionProvider`/`<CustomCursor`
keep their exact counts.

**`src/components/sections/handoff-constants.ts`** — three additions: `HANDOFF_CLIP_PATH_FROM`,
`HANDOFF_CLIP_PATH_TO` (the two spread sources, so the descriptor's own `from`/`to` keys never reach a
tween) and `HANDOFF_DARKEN_OPACITY_FROM`. The module stays runtime-import-free and names no `gsap.` call.

### Task 2 — the probe clauses and the M-4 rendered reads (2 files, one commit `6e6b8c2`)

**`scripts/probe/phase-08-handoff.ts`** — seven appended clause groups (11–17); the ten groups 08-01
landed are untouched. A `stripImports` helper joins `stripComments` so an identifier's import is never
counted as a use site. The probe now prints a second summary line:

```
phase-08-handoff-hook configSites 1 timelineHeads 1 hookRows 1 row1Skips 0 createCalls 0 refreshCalls 0
pins 0 toggleActions 0 mediaQueries 1 stickyWrites 1 topWrites 1 removePosition 1 removeTop 1 scrims 1
scrimRemovals 1 unmaskSources 2 descriptorReaches 0 hookRowNumbers [2,3,4,5,6]
```

**`08-RENDERED-EVIDENCE.md`** — the four M-4 sub-reads, each with its command, port (3902, production
build), observed value and limits.

## Verification

Every `<verify>` block was run for real, in order.

| Command | Result |
|---|---|
| `rm -rf .next && npx tsc --noEmit && npm run lint` (Task 1) | exit 0; no `TS####`, no eslint error |
| the source-shape `node -e` (Task 1) | `handoff hook clauses green` |
| `npm run build` + the built-output `node -e` (Task 1) | exit 0; `handoff built-output clauses green` |
| the byte-line `node -e` (Task 1) | `30 probes green … phase-03-budget total 61378 ceiling 61440 headroom 62` |
| `rm -rf .next && npx tsc --noEmit && npm run lint && npx tsc -p tsconfig.probe.json` (Task 2) | exit 0 |
| the byte-line `node -e` (Task 2) | `30 probes green including handoff-ok … 61378 / 61440 / 62` |
| the evidence-file `node -e` (Task 2) | `the handoff evidence file carries M-4a … M-4b … M-4c … M-4d …` |
| final canonical chain | `rm -rf .next && tsc && lint && build && tsc -p probe && probe` — `✓ all 30 probes passed`, byte line unmoved |

**Byte line: baseline vs observed — identical.** `08-budget-baseline.txt` holds
`phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` and the same line prints after
both tasks. The hook lives in the uncharged `src/hooks/` (D-02), so a move would have meant the routing
rule was broken.

**Resolved-rows read (M-4a).** Motion-on: **5** `[data-handoff-darken]` children whose parents are
`sobre`/`skills`/`projetos`/`experiencia`/`contato`; **5** shells with inline `position: sticky` and
`top: 0px` — the same five; `#hero` (the id `top` emits) carries **neither**. Per-row resolution:
`sobre→skills`, `skills→projetos`, `projetos→experiencia`, `experiencia→contato`, `contato→[data-index="7"]`
— **all five resolved both ends**. Reduce: **0** darken children, **0** sticky shells, **0** inline
`position`/`top`/`transform` on any of the seven shells. `?debug=1` `triggers`: **19** motion-on,
**0** under reduce, recorded as absolutes with the reason its delta is not the assertion.

**Mutants — every new clause shown RED before it was trusted.** Each line is the observed message.

| Mutant | Observed |
|---|---|
| the loop names `HANDOFF_TRANSITIONS` | `iterates HANDOFF_HOOK_ROWS 0 times …; iterates HANDOFF_TRANSITIONS — that 6-row list includes row 1` |
| the incoming lookup left unguarded | `does not branch the incoming lookup on the row own toId … an unguarded getElementById(row.toId) would return null and silently skip it` |
| `pin: true` added to the config | `names a pin — the +15% pin is skipped (D-11) and sticky is the mechanism` |
| the sticky write replaced by a dataset write | `does not write the inline sticky` |
| the `reducedMotion` guard moved below a DOM lookup | `does not guard on reducedMotion before doing any work` |
| a second `gsap.timeline({ scrollTrigger: … })` site | `carries 2 "scrollTrigger:" occurrences, expected 1 — the five triggers come from ONE config site` |
| `HANDOFF_DARKEN_ATTR` dropped from `setAttribute` | `is missing HANDOFF_DARKEN_ATTR` |
| `removeProperty('top')` renamed | `carries 0 "removeProperty('top')" occurrences, expected 1 — every inline write is torn down` |
| the outgoing tween written inline | `carries 0 "timeline.to(outgoing, outgoingVars)" occurrences, expected 1 — every tween vars object must be hoisted above its call and passed by name (D-04)` |
| the unmask reaches `HANDOFF_CLIP_PATH.from` | `is missing HANDOFF_CLIP_PATH_FROM` |
| the layout loses the mount | `does not mount <SectionHandoffs exactly once` |
| the layout gains a `'use client'` | `carries a use client directive — the layout stays a Server Component` |
| the leaf stops calling the hook | `does not call useSectionHandoff exactly once` |
| the charged `tokens.ts` gains `HANDOFF_SEAM` | `src/lib/motion/tokens.ts gains a handoff identifier — the charged module must gain nothing from this plan` |
| a hook parameter named `index` | `carries a x: key — every handoff transform is vertical-only` |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 — Bug] The incoming branch could not survive prettier at the plan's literal width**
- **Found during:** Task 1
- **Issue:** The plan's inline form,
  `const incoming = row.toId ? document.getElementById(row.toId) : document.querySelector('[data-index="' + row.toIndex + '"]')`,
  is 123 characters at its real indentation. Prettier (`printWidth: 100`) breaks it across three lines,
  and `lint-staged` runs `prettier --write` on every staged `src/**` file at pre-commit — so the probe's
  `count(hook, 'row.toId ?') === 1` clause would have gone red on the committed file.
- **Fix:** The selector is hoisted into a module-level `footerShell(slot)` helper, and the branch is
  written `row.toId ? document.getElementById(row.toId) : footerShell(row.toIndex)` — 95 characters,
  prettier-stable, one declared branch, and `count(hook, '[data-index=') === 1` still holds (the
  template literal lives in the helper).
- **Files modified:** `src/hooks/use-section-handoff.ts`
- **Commit:** 296e84b

**2. [Rule 1 — Bug] The helper's parameter name turned the vertical-only clause red**
- **Found during:** Task 1
- **Issue:** `function footerShell(index: number)` contains the substring `x:` (from `index:`), which the
  probe's `for (const n of ['left:', 'width:', 'height:', 'top:', 'x:'])` clause counts. The clause
  reported `carries a x: key - every handoff transform is vertical-only` on a hook whose transforms are
  vertical-only.
- **Fix:** The parameter is named `slot`. The clause's intent is untouched — the hook still carries zero
  `x:`/`left:`/`width:`/`height:`/`top:` keys.
- **Files modified:** `src/hooks/use-section-handoff.ts`
- **Commit:** 296e84b

**3. [Rule 1 — Bug] The probe counted each imported identifier's import as a use site**
- **Found during:** Task 2
- **Issue:** `HANDOFF_DARKEN_ATTR` appears once in the hook's import block and once at its single
  `setAttribute` call, so `count(hook, 'HANDOFF_DARKEN_ATTR') === 1` measured 2 and the probe printed
  `carries 2 "HANDOFF_DARKEN_ATTR" occurrences, expected 1 — the scrim is addressable`. The same held
  for `HANDOFF_DARKEN_CLASS` and both clip-path spread sources.
- **Fix:** A `stripImports` helper removes each import declaration (walking it to its own
  `from '<specifier>'` terminator) before the counts, and the counts read that body. Presence checks
  still read the full text.
- **Files modified:** `scripts/probe/phase-08-handoff.ts`
- **Commit:** 6e6b8c2

**4. [Rule 1 — Bug] The charged-token clause was RED on a tree that had gained nothing**
- **Found during:** Task 2
- **Issue:** The plan's clause reads `count(read('src/lib/motion/tokens.ts'), 'handoff') === 0`. The file
  already carries the word in one whole-line JSDoc line — `/** The hero→Sobre section handoff,
  transition #1 only (D-13) — Phase 8 generalizes this block. */` — so the raw-text form measures 1
  before this plan touches anything.
- **Fix:** The clause is asserted on the comment-stripped text and tightened to the real property: zero
  `HANDOFF_` identifiers and zero `handoff` occurrences after comments are dropped. A mutant that
  renames `SEAM` to `HANDOFF_SEAM` reports `gains a handoff identifier`.
- **Files modified:** `scripts/probe/phase-08-handoff.ts`
- **Commit:** 6e6b8c2

**5. [Rule 1 — Bug] The plan's own evidence-file `<verify>` is not shell-safe**
- **Found during:** Task 2
- **Issue:** The verify command embeds `` indexOf('```') `` inside a `node -e "…"` double-quoted argument.
  Bash performs command substitution on backticks even inside double quotes, so the command as written
  dies with `unexpected EOF while looking for matching \``.
- **Fix:** The `node -e` payload was extracted to a `.cjs` file and run with `node <file>`, preserving
  every assertion verbatim. It printed
  `the handoff evidence file carries M-4a (…) M-4b (…) M-4c (…) M-4d (…)`. No assertion was weakened.
- **Files modified:** none (the command form only)
- **Commit:** 6e6b8c2

**6. [Rule 1 — Bug] The leaf's `data-slot` could not be rendered**
- **Found during:** Task 1
- **Issue:** The plan's Task 1 action asks the leaf to carry `data-slot="section-handoffs"` and, in the
  same sentence, to render `null` — and its own verify asserts the `null`
  (`does not render null - every node it touches already exists or is created by the hook`). A component
  that returns `null` renders no node, so there is no root element for the attribute to sit on; the two
  statements cannot both hold.
- **Fix:** The asserted half wins: the leaf returns `null` and adds no node to the shell stack, with a
  whole-line comment recording that there is deliberately no marker element and therefore no `data-slot`
  to carry. Every probe clause and acceptance bullet that names the leaf (client directive, one hook
  call, `null`, the single layout mount) is green.
- **Files modified:** `src/components/sections/section-handoffs.tsx`
- **Commit:** 296e84b

### Out-of-scope discoveries

None. Nothing was added to `deferred-items.md`.

### Recorded, not fixed (the plan's own instruction)

**The projects stack's sticky cards stop travelling under handoff #4.** The four `[data-project-card]`
nodes keep their computed `position: sticky` and their declared `top` values (`0px`/`130px`/`260px`/`390px`)
at every sampled offset and `scrollWidth` stays 1440 (no horizontal overflow), but their `rectTop` is
**frozen from scrollY 4477 onward** — their sticky travel is 0 — because `#projetos` itself is
`position: sticky; top: 0` and pins before any card could reach its own top. Phase 6's R-1 recorded the
same four cards **pinned at `0 / 130 / 260 / 390`** at scrollY 4740; on this tree that read no longer
holds. Recorded verbatim in `08-RENDERED-EVIDENCE.md`'s `## Falsified expectations`, with its limit
named (four sampled offsets, not a continuous trace) and **no source change made to accommodate it**,
exactly as the plan directs.

## Auth gates

None — no authentication surface was touched, no CLI required a login, and no package was installed
(`package.json` and `pnpm-lock.yaml` are byte-untouched).

## Known Stubs

None. No placeholder, TODO, FIXME, hardcoded-empty value or unwired component was introduced. The one
deliberately-declared-but-unrendered thing is the leaf's slot name: `section-handoffs.tsx` returns
`null` by design, so there is no root node to carry a `data-slot` attribute — recorded as deviation 6
above rather than left as a stub.

## Threat Flags

None. Every file this plan touched was already in the plan's `<threat_model>` register: the created
scrim carries `pointer-events: none`, `aria-hidden` and `data-handoff-darken` and is removed in the same
cleanup (T-08-09); both inline style writes are paired with `removeProperty` calls and `revertOnUpdate`
(T-08-10); the layout change is picked up through `invalidateOnRefresh` with no second refresh path
(T-08-11); the unmask's two spread sources are the only objects that reach the tween, so the
descriptor's `from`/`to` keys never enter GSAP's config surface (T-08-13); and the only selector inputs
are static literals declared in `handoff-constants.ts`, never derived from data or the URL. No new
endpoint, auth path, file-access pattern or schema change was introduced.

## Files

**Created (2)** — `src/hooks/use-section-handoff.ts`, `src/components/sections/section-handoffs.tsx`

**Modified (4)** — `src/components/sections/handoff-constants.ts`,
`src/app/[locale]/layout.tsx`, `scripts/probe/phase-08-handoff.ts`,
`.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md`

**Byte-untouched, asserted** — `src/components/sections/section.tsx` (the bridge mirrors its emitter:
`data-index={index}` exactly once, `anchor: undefined` exactly once, no `position`, no `sticky`),
`src/components/sections/hero-seam.tsx` (all eight `phase-04-about.ts` pins green unamended),
`src/lib/motion/tokens.ts` (no handoff identifier), `src/app/[locale]/page.tsx` (the page-surface tuple
stays `0/0/0/0`), `src/components/ui` (`git diff --stat` empty), `package.json`/`pnpm-lock.yaml`.

## Self-Check: PASSED

Every created file was found on disk and both task commits are ancestors of `HEAD`:

- FOUND: `src/hooks/use-section-handoff.ts`
- FOUND: `src/components/sections/section-handoffs.tsx`
- FOUND: `296e84b` (Task 1)
- FOUND: `6e6b8c2` (Task 2)
