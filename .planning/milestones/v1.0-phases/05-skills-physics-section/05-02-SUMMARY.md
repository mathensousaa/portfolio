---
phase: 05-skills-physics-section
plan: "02"
subsystem: ui
tags:
  - nextjs
  - react
  - gsap
  - tailwind-v4
  - server-components
  - accessibility
  - simple-icons
  - probes

requires:
  - phase: 05-skills-physics-section
    provides: 05-01's section shell, the `cva` tile leaf, the one client island, `skills-constants.ts` (including the unread `HINT_BOUNCE_*` trio and `PILL_GROUP_LABEL_ID`), `data-category` on every tile root, the `sr-only` group ids, and the phase-start byte-line baseline
  - phase: 02-motion-scaffold-reveal-primitives
    provides: the typed data layer, `TILE_PRESENTATION`, the prototype-safe lookup precedent at `tiles.ts:138-148`
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the one-provider reduced-motion read, the ease registry, the probe runner and the props/budget/raf probes
  - phase: 01-foundations-design-system
    provides: the shadcn `Badge` primitive, `--touch-target`, `--radius-pill`, `--ring`, the six `--tertiary` permits

provides:
  - `src/components/skills/tile-icons.ts` — the 22 monochrome Simple Icons v15 paths, keyed by slug, plus the `Object.hasOwn` lookup (`TILE_ICONS`, `tileIconPath`)
  - `src/components/skills/category-pills.tsx` — the six controlled pills composing the exported `Badge` primitive (`CategoryPills`, `CategoryPill`)
  - the conditional logo slot in `src/components/skills/skill-tile.tsx`
  - the `activeCategoryId` state, the raw per-tile dim write, the `<CategoryPills>` mount and the **hint bounce** (`animations[skills.hint.bounce]`) in `src/components/skills/gravity-box.tsx`
  - the `categoryGroups` array, the `data-hint` hook and the completed `sr-only` list in `src/components/sections/skills.tsx`
  - the `skills.categoriesLabel` chrome key in both message files
  - the icon / pill / list / dim / hint-bounce clauses in `scripts/probe/phase-05-a11y.ts` (now eleven clause groups)

affects:
  - 05-03 / 05-04 (the engine, the guarded dynamic import, the lifecycle, the impulse — the pill row and the dim are now the leaf's neighbours, not its structure)
  - 05-05 (the rendered reads: the logos at 1440 px and 320 px, the visible bounce, the visible dim)
  - phases 6-8 (any later phase touching the skills shell, the pill row or the motion budget)

actuals:
  tokens: 17153
  tasks: 2
  commits: 2
  # MEASURED from the plan ledger at SUMMARY-write time (#3968): the two per-task commits
  # (`2ff8f69`, `9b7eda1`). The plan-metadata commit that follows is deliberately separate.
  plan_head_before: 4a8e5543afc167ceee8e5a35350feb1b990ad6a4
  plan_head_after: 9b7eda1f70c3ea836f4defd6b3af9fbe4944c184

tech-stack:
  added: []
  patterns:
    - "A keyed static data module for a closed icon set: path data only, `fill: currentColor` at the render site, and an `Object.hasOwn` membership test so a prototype-named key cannot resolve to an inherited function"
    - "A controlled client leaf that composes an existing shadcn primitive through `Badge asChild` + Radix `Slot`, so `src/components/ui/` stays byte-untouched while the button remains a real `<button>`"
    - "One server-built descriptor array feeding two consumers (the pill row's `aria-controls` and the hidden list's group ids), so the two sides cannot drift"
    - "A raw `style.opacity` write as the dim mechanism, keyed off the tile's own `data-category` — a declaration rather than a recomputation"
    - "A cross-subtree `document.querySelector('[data-hint]')` lookup for a tween whose target is a sibling of the client leaf's root"

key-files:
  created:
    - src/components/skills/tile-icons.ts
    - src/components/skills/category-pills.tsx
  modified:
    - src/components/skills/skill-tile.tsx
    - src/components/skills/gravity-box.tsx
    - src/components/sections/skills.tsx
    - scripts/probe/phase-05-a11y.ts
    - messages/en.json
    - messages/pt-BR.json

key-decisions:
  - "The pill row's accessible name is chrome and comes from `messages` (`skills.categoriesLabel`), while the six pill labels are the payload's own bilingual `SkillCategory.label` — the one distinction UI-SPEC §Copywriting Contract draws between data and chrome. `src/components/ui/` stays byte-untouched."
  - "The dim writes **DOM opacity only**, from `String(TILE_DIM_OPACITY)` or `'1'` — two fixed literals, never an interpolated payload string. Nothing in the leaf names the engine's composite, so a press cannot tear the pile down (D-14, T-5-11)."
  - "The hint bounce is a **second, independent effect** whose only dependency is `reducedMotion`, resolved through `document.querySelector('[data-hint]')` (the `hero-pointer-overlay.tsx:112` / `entrance-screen.tsx:207` precedent) and reverted with `.revert()` rather than `.kill()`, so a Strict Mode double-invoke, a preference flip or an unmount leaves no ticker entry and no residual `translateY`."
  - "Conflict #9 is resolved in code as `HINT_BOUNCE_EASE = 'handoff'` read through `EASES[HINT_BOUNCE_EASE].gsap` — the spec's `ease-in-out` maps to the registry's only symmetric in-out curve (`power2.inOut`), and the constant stays a **registry key**, never a raw ease string."
  - "The logo slot is keyed off the **resolved** path (`logoPath === null`) rather than off `skill.icon` directly, so the lookup is the single source of truth for both the logo and the label's type role — a prototype-named slug renders label-only rather than crashing."

patterns-established:
  - "A closed icon set is a keyed record of path data plus one `Object.hasOwn` lookup; the render site owns `fill: currentColor` and nothing else"
  - "A controlled pill row can compose a shadcn primitive without forking it: `Badge asChild` + a real `<button>`, with `cn` merging the pill's utilities last so `text-eyebrow` drops the base's `text-xs`"
  - "One server-built descriptor array is the single home of an id format that two components must agree on"
  - "A looping tween's guard, its registry-resolved ease and its `.revert()` cleanup are all asserted from the source, so a declared-but-unread token cannot survive a plan"

requirements-completed:
  - SKILLS-01
  - SKILLS-02
  - SKILLS-05
  - SKILLS-06
  - SKILLS-07

coverage:
  - id: D1
    description: "The 22 logo tiles render a monochrome Simple Icons v15 path with `fill: currentColor`; `tile-icons.ts` is path data only (zero colour literal, zero remote reference, zero markup-injection form) and resolves membership with `Object.hasOwn`"
    requirement: SKILLS-02
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-a11y.ts — clause 7 (slugs 22, hasOwn true, one `<svg` + one `<path`, `fill=\"currentColor\"`, `focusable=\"false\"`)"
        status: pass
      - kind: unit
        ref: "the plan's icon-set inline clause — `22 monochrome slugs present, the lookup uses Object.hasOwn, and the logo slot is conditional`"
        status: pass
    human_judgment: false
  - id: D2
    description: "The five `icon: null` tiles (`AWS`, `RAG`, `Agents`, `CI/CD`, `LLMs`) render label-only with **no logo slot at all**, and a prototype-named slug cannot render an inherited function"
    requirement: SKILLS-02
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-a11y.ts — the `logoPath === null` conditional plus zero `=== undefined` comparisons in the icon module (T-5-08)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Six real `<button type=\"button\">` elements rendered through `Badge asChild variant=\"outline\"` in a labelled `role=\"group\"`, each with a boolean `aria-pressed` and an `aria-controls` resolving to its category's group id; the pressed state is a reversible toggle"
    requirement: SKILLS-01
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-a11y.ts — clause 8 (badge true, group true, buttons 1, pressed 1, controls 1, touch-target, radius-pill, text-eyebrow, currentColor, `? null :`)"
        status: pass
      - kind: unit
        ref: "the plan's pills-list inline clause — `six controlled pills, a reversible dim that never touches the world, the hidden list wired from the server-built group ids, and the hint rendered`"
        status: pass
      - kind: integration
        ref: "the plan's C5 check — `git diff --stat <05-01-PLAN revision> -- src/components/ui` is empty (57 files, zero commits this phase)"
        status: pass
    human_judgment: false
  - id: D4
    description: "A press writes DOM opacity per tile — matching tiles keep `opacity: 1`, every other tile is written to `TILE_DIM_OPACITY` (0.4) — and no body is ever removed; the tile count stays 27 in every state"
    requirement: SKILLS-05
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-a11y.ts — clause 10 (`TILE_DIM_OPACITY` read, `dataset.category`, `String(activeCategoryId)`, `composite:false`, and no `opacity` key inside any `gsap.*(` call)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The section carries a visually-hidden `<ul id={HIDDEN_LIST_ID}>` with six labelled groups carrying all 27 `Skill.name` values as `<li>` — server-rendered markup hidden by `sr-only`, present on every axis including no-JS"
    requirement: SKILLS-07
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-a11y.ts — clause 9 (`HIDDEN_LIST_ID`, `controlsId`, `sr-only`, `category.skills`, `t('hint')`)"
        status: pass
    human_judgment: false
  - id: D6
    description: "The hint line renders `skills.hint` at `text-serif-lead` / `text-tertiary-foreground` with a `data-hint` hook, and `animations[skills.hint.bounce]` runs as one `repeat: -1` / `yoyo: true` transform-only tween assembled from `HINT_BOUNCE_PX` / `HINT_BOUNCE_DURATION_S` / `EASES[HINT_BOUNCE_EASE].gsap`, created only inside the `reducedMotion`-guarded branch and reverted on cleanup"
    requirement: SKILLS-01
    verification:
      - kind: unit
        ref: "scripts/probe/phase-05-a11y.ts — clause 11 (hook, the three constants, the registry lookup, `repeat: -1`, `yoyo: true`, `.revert()`, and the guard preceding the call site)"
        status: pass
      - kind: unit
        ref: "the plan's hint-bounce inline clause — `the hint bounce is a looping transform-only tween on [data-hint] …`"
        status: pass
    human_judgment: false
  - id: D7
    description: "The motion-layer byte line's `total` equals the phase-start baseline with the ceiling at the spec-derived `61440`, and no bare `text-tertiary` / `bg-tertiary` class exists under `src/components/skills/`"
    requirement: SKILLS-01
    verification:
      - kind: unit
        ref: "scripts/probe/phase-03-budget.ts — `total 61355 / ceiling 61440 / headroom 85`, equal to `.planning/phases/05-skills-physics-section/05-budget-baseline.txt`"
        status: pass
      - kind: unit
        ref: "scripts/probe/phase-05-a11y.ts — clause 5 (the `indexOf` trailing-boundary count) and the plan's bare-tertiary inline clause"
        status: pass
    human_judgment: false
  - id: D8
    description: "Tap-to-highlight below 768px is delivered by the 44px pills and no pointer handler is attached to a tile below the boundary; the six pills wrap inside 280px at 320px"
    requirement: SKILLS-06
    verification: []
    human_judgment: true
    rationale: "The 767px / 768px / 320px reads are rendered-browser observations (UI-SPEC A6, conflict #8). The source assertions prove the 44px floor (`min-height: var(--touch-target)`) and the wrap (`flex-wrap` + token gap), but only a rendered read can observe that no tile carries a handler at 767px and that six pills wrap to 3-4 rows inside 280px. That read is plan 05-05's `05-RENDERED-EVIDENCE.md` (M-8)."

duration: 14 min
completed: 2026-10-18
status: complete
---

# Phase 5 Plan 02: Skills Physics Section Summary

**The section's content surface landed: 22 monochrome Simple Icons logos behind a prototype-safe lookup, six real buttons composing the shadcn `Badge` in a labelled group, a reversible 40 % dim that writes DOM opacity and removes no body, the 27-item `sr-only` list the pills point at, and the hint's one looping transform-only bounce — with the byte line unmoved and the suite green at 19 probes.**

## Performance

- **Duration:** 14 min
- **Started:** 2026-10-17T22:44:00Z
- **Completed:** 2026-10-17T22:58:00Z
- **Tasks:** 2 (both `auto`)
- **Files modified:** 8 (2 created, 6 modified)

## Accomplishments

- **The icon set is data, and the lookup is prototype-safe.** `src/components/skills/tile-icons.ts` holds the 22 Simple Icons v15 `d` attributes keyed by the spec's own slug, authored from `simple-icons@15` (every source document carries `viewBox="0 0 24 24"` and exactly one `<path>`). It is directive-free, import-free and path-data-only — zero `fill="#…"`, zero remote reference, zero `dangerouslySetInnerHTML` / `innerHTML`. `tileIconPath(slug)` resolves membership with **`Object.hasOwn`**, so a payload slug of `constructor` / `toString` / `valueOf` returns `null` rather than handing an inherited *function* to React as a child (T-5-08, the `tiles.ts:138-148` precedent).
- **The five concept tiles stay label-only, structurally.** `skill-tile.tsx` renders the logo off the **resolved** path — `{logoPath === null ? null : (<svg …/>)}` — so `AWS`, `RAG`, `Agents`, `CI/CD` and `LLMs` get no logo slot at all: never an empty 40px box, never a fallback glyph. `fill="currentColor"` is the only colour the logo carries, which bars brand colours *and* `--tertiary` by construction (criterion 8).
- **Six real buttons, one primitive, no fork.** `category-pills.tsx` composes the **exported** `Badge` primitive through `Badge asChild variant="outline"`, so Radix's `Slot` merges the badge base onto a genuine `<button type="button">` and `src/components/ui/` stays byte-untouched (C5 verified empty). The row is a `role="group"` named by `PILL_GROUP_LABEL_ID`; each pill carries a boolean `aria-pressed` and an `aria-controls`; `text-eyebrow` drops the base's `text-xs` through `cn`'s registered `font-size` group; `min-height: var(--touch-target)` holds the 44px floor; and the focus ring is the base's `--ring`, never `--tertiary`.
- **The dim removes nothing.** `gravity-box.tsx` holds `activeCategoryId` and, in one effect over `[activeCategoryId]`, writes a raw `node.style.opacity` of `'1'` or `String(TILE_DIM_OPACITY)` keyed off the tile's own `data-category` against `String(activeCategoryId)`. No tween, no colour change, and **no `Composite` anywhere in the leaf** — so a press cannot tear the pile down. The pressed state is a toggle (a second press passes `null`), so the control is never a trap.
- **One id format, two consumers.** `skills.tsx` builds a single `categoryGroups` array and feeds it to both `<GravityBox categories={…}>` and the `sr-only` list, so the pills' `aria-controls` and the list's `id={group.controlsId}` cannot drift. The list is server-rendered markup hidden by `sr-only` — present with JavaScript disabled — and carries all 27 `Skill.name` values under the six bilingual labels.
- **The hint bounce has a reader.** `animations[skills.hint.bounce]` is implemented, not deferred: one `gsap.to(hint, { y: HINT_BOUNCE_PX, duration: HINT_BOUNCE_DURATION_S, ease: EASES[HINT_BOUNCE_EASE].gsap, repeat: -1, yoyo: true })` in its own effect, guarded on the provider's `usePrefersReducedMotion()` **before** the tween is created, and reverted on cleanup. The three `HINT_BOUNCE_*` constants and `PILL_GROUP_LABEL_ID` — declared in 05-01 and read by nothing — each gained their consumer and their assertion.
- **The budget did not move.** Every new file landed outside the three charged paths, `src/lib/motion/tokens.ts` gained nothing, no plugin was registered and no package was installed. The suite is green at **19** probes with the byte line equal to the phase-start baseline.

## Task Commits

Each task was committed atomically:

1. **Task 1: The 22 monochrome logos and the conditional logo slot** - `2ff8f69` (feat)
2. **Task 2: The six pills, the reversible 40 % dim, the hidden 27-item list and the hint bounce** - `9b7eda1` (feat)

**Plan metadata:** (this SUMMARY + STATE.md + ROADMAP.md — the following docs commit)

## Files Created/Modified

- `src/components/skills/tile-icons.ts` — **new (31,937 B).** The 22 Simple Icons v15 `d` attributes keyed by slug, plus `tileIconPath` and its `Object.hasOwn` membership test. Path data only; the header pins `@15` so the provenance is checkable.
- `src/components/skills/category-pills.tsx` — **new.** The controlled pill row: `'use client'` first, six `Badge asChild variant="outline"` buttons in a `role="group"` named by `PILL_GROUP_LABEL_ID`, `aria-pressed` / `aria-controls` per pill, `min-height: var(--touch-target)`, `rounded-[var(--radius-pill)]`, `text-eyebrow`, and an explicit `[border-color:currentColor]` so the spec's `1px solid currentColor` is visible in the source.
- `src/components/skills/skill-tile.tsx` — **modified.** The logo slot is now conditional on the resolved `logoPath`; `fill="currentColor"` / `focusable="false"` on the logo; the label keeps `text-mono-tiny` and the five `icon: null` tiles keep `text-eyebrow` with no logo slot.
- `src/components/skills/gravity-box.tsx` — **modified.** Takes `{ tiles, categories }`, holds `activeCategoryId`, renders `<CategoryPills>` **above** the box (the box carries `overflow: hidden` and would clip the row), adds the dim effect and the hint-bounce effect, and leaves the draw and the world-layer scale untouched.
- `src/components/sections/skills.tsx` — **modified.** Builds `categoryGroups` once (id, label, `controlsId`, `labelId`, skills) and feeds it to both the leaf and the `sr-only` list; the hint `<p>` gains the `data-hint` hook. Still exactly one `<h2>`.
- `scripts/probe/phase-05-a11y.ts` — **modified.** Grows from six to eleven clause groups: the icon set, the pills, the list wiring, the dim, and the hint bounce — plus a `gsapCallArguments` balanced-paren reader and a `bareOccurrences` trailing-boundary counter. Clause 1 is re-pinned to the `logoPath`-conditional form and clause 5 re-expressed as an `indexOf` loop.
- `messages/en.json`, `messages/pt-BR.json` — **modified.** The `skills` block gains `categoriesLabel` ("Filter skills by category" / "Filtrar skills por categoria"), the row's accessible name. Kept in sync across both locales.

## Baseline vs observed budget

| | Line |
|---|---|
| **Baseline** (`.planning/phases/05-skills-physics-section/05-budget-baseline.txt`, captured in 05-01) | `phase-03-budget total 61355 ceiling 61440 headroom 85` |
| **Observed at each task's gate** (final `npm run probe`) | `phase-03-budget total 61355 ceiling 61440 headroom 85` |

**Unmoved.** The `total` is asserted **relative to the phase-local baseline**, never against an absolute literal (the probe's gzip output is zlib-version-sensitive), and the `ceiling` is the spec-derived constant (`60KB` × 1024). The byte line's own detail confirms the routing rule held: `own files 8` and the external-specifier set is still the closed seven (`@gsap/react`, `class-variance-authority`, `gsap`, `gsap/ScrollTrigger`, `gsap/SplitText`, `lenis`, `react`) — `matter-js` is not in it, and this plan installed nothing.

## Decisions Made

- **Conflict #8 — tap-to-highlight is the 44px pills, not per-tile handlers.** Below 768px the tile renders at 21px at 320px (the world layer's `k = 280/1280`), so a per-tile tap target would breach `--touch-target: 44px` at every width under the boundary. The pills are therefore `min-height: var(--touch-target)` and `flex-wrap: wrap`, and **no pointer handler is attached to a tile below 768px** — recorded here because "tap-to-highlight" reads like a per-tile feature.
- **Conflict #13 — no horizontal swipe-to-scatter.** `FALLBACK_MATRIX.dragSystem.mobile` is `'static pile + tap-to-highlight'`; a swipe gesture would be a second, undeclared mobile interaction. The matrix wins and no swipe path exists.
- **Conflict #9 — the hint's `ease-in-out` is the registry's `handoff` key.** `HINT_BOUNCE_EASE = 'handoff'` resolved through `EASES[HINT_BOUNCE_EASE].gsap` (`power2.inOut`, the registry's only symmetric in-out curve). The constant is a **registry key**, never a raw ease string, and the registry lookup is asserted.
- **The hint bounce's axis matrix.** Runs at 767px and on low-end; **never** under `prefers-reduced-motion: reduce` (the guard returns before the tween exists) and **never** with no JS (the server output is the rest state, `translateY(0)`). The bounce is **not physics**, so `fallbackMatrix.dragSystem`'s static-pile rows — which are scoped to the pile — do not reach it (UI-SPEC §The Hint Line, §Reduced-Motion Behaviour Per Surface).
- **The icon set's source cost, named in prose.** `tile-icons.ts` is **31,937 B of raw source** (~31 KB) — an in-repo, tree-shakeable module, so unlike `matter-js` it *is* part of the shipped bundle and is **not** measured by `phase-03-budget` (which sums only declared artifacts plus the three charged motion-layer paths). It is recorded here rather than claimed to be inside the 60 KB, exactly as `matter-js` is.
- **The dim reads `TILE_DIM_OPACITY` at least once, not exactly once.** The plan's action text says "writes `TILE_DIM_OPACITY` exactly once"; the module import and the write are two occurrences, so the clause asserts `>= 1` — matching the plan's own mandated inline clause (`c(box,'TILE_DIM_OPACITY') < 1`). Tightening it to `=== 1` would be RED on correct code.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical functionality] The pill row's accessible name needed a `messages` key**
- **Found during:** Task 2 (`category-pills.tsx`)
- **Issue:** The plan mandates a `role="group"` with an accessible name (`PILL_GROUP_LABEL_ID`) but the `skills` messages block carried only `eyebrow` / `heading` / `headingAccent` / `hint`. UI-SPEC §Copywriting Contract rule 3 is explicit that "if a surface needs a word, it comes from `messages` or from the payload", and no payload field names the *row* — only the six categories. A group with no accessible name is a WCAG 4.1.2 defect, not a cosmetic one.
- **Fix:** Added `skills.categoriesLabel` to **both** locale files (`"Filter skills by category"` / `"Filtrar skills por categoria"`), kept in sync, and rendered it in a `sr-only` `<span id={PILL_GROUP_LABEL_ID}>` inside the group. The plan explicitly offers "an `aria-label` composed from a `messages` key" as an acceptable route. The six *pill* labels remain the payload's own bilingual `SkillCategory.label` — no `messages` key names a category.
- **Files modified:** `messages/en.json`, `messages/pt-BR.json`, `src/components/skills/category-pills.tsx`
- **Verification:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, and all 19 probes green; `phase-05-a11y` clause 8 asserts the `role="group"` and the `PILL_GROUP_LABEL_ID` reference.
- **Committed in:** `9b7eda1` (Task 2 commit)

**2. [Rule 1 - Bug] `phase-05-a11y` clause 1 was RED on the mandated tile form**
- **Found during:** Task 1 (`skill-tile.tsx`)
- **Issue:** Clause 1 asserted the logo slot with `/skill\.icon\s*(\?|&&)/`, but the plan's mandated form resolves the lookup first and then tests `logoPath === null` — so the clause would have gone RED on correct code, and its log string would have printed `conditionalLogo:false`.
- **Fix:** Re-pinned clause 1 (and its log string) to the mandated `logoPath === null` form, and moved the "carries a conditional logo slot" assertion into the new clause 7, which also asserts the single `tileIconPath(` call site. No assertion was loosened — the new clauses are strictly stronger (the prototype-safe lookup and the exactly-one logo element are both new).
- **Files modified:** `scripts/probe/phase-05-a11y.ts`
- **Verification:** the probe runs green and logs `conditionalLogo:true`, `icons {slugs:22,hasOwn:true}`.
- **Committed in:** `2ff8f69` (Task 1 commit)

**3. [Rule 3 - Blocking] The hint tween's cleanup returned a `Tween`, which React's `EffectCallback` rejects**
- **Found during:** Task 2 (`gravity-box.tsx`), first `npx tsc --noEmit` after the effect was written
- **Issue:** `return () => bounce.revert()` type-checks as `() => Tween`, and `EffectCallback` requires `void | Destructor` — `TS2345: Argument of type '() => (() => gsap.core.Tween) | undefined' is not assignable to parameter of type 'EffectCallback'`.
- **Fix:** The cleanup is a block body (`return () => { bounce.revert() }`), matching the draw effect's existing shape. `.revert()` is still called; only the implicit return changed.
- **Files modified:** `src/components/skills/gravity-box.tsx`
- **Verification:** `npx tsc --noEmit` green; clause 11's `.revert()` needle still present.
- **Committed in:** `9b7eda1` (Task 2 commit)

**4. [Rule 3 - Blocking] `gsd_run` is not on this shell's PATH; state handlers reached through the SDK tool**
- **Found during:** setup (state load) and again at SUMMARY time.
- **Issue:** Every `gsd_run query …` invocation in the plan's and executor's contracts returns nothing in this environment (`command -v gsd_run` → not found), so the named state verbs could not be run as written. The `windows append` ledger verb is unavailable for the same reason.
- **Fix:** Used the equivalent `tools.gsd.gsd_invoke_command` route for the state/roadmap handlers, and plain `git` for the commits the SDK's `commit` verb would have made. No file content was affected. Identical to 05-01's third deviation.
- **Verification:** `gsd_run`-free, the same handlers reported `state_exists=true` / `roadmap_exists=true` / `commit_docs=true`.
- **Committed in:** n/a (process only)

---

**Total deviations:** 4 (2 auto-fixed by Rule 1/2, 2 blocking by Rule 3)
**Impact on plan:** All four are correctness- or environment-level. One added two locale keys and one component's accessible name; one corrected a probe clause that would have been RED on the mandated form; two are mechanical/environmental. None changed the plan's architecture, its file set, or a locked decision. No scope creep — the engine, the guarded dynamic import, the drag, the impulse and the lifecycle remain 05-03/05-04's work.

### Recorded, not a deviation

- **`skills-constants.ts` is listed in Task 2's `<files>` and was deliberately left unchanged.** Every constant this plan needed (`HINT_BOUNCE_PX` / `HINT_BOUNCE_DURATION_S` / `HINT_BOUNCE_EASE` / `TILE_DIM_OPACITY` / `PILL_GROUP_LABEL_ID` / `HIDDEN_LIST_ID`) already existed from 05-01 — §3b's "one home now" rule is exactly why. Adding anything would have been a second declaration.
- **`SKILL_ICON_SLUGS` remains read by nothing.** The 22 slugs are now also the keys of `TILE_ICONS`, so the two lists describe the same set. `tile-icons.ts` is the runtime home (it must carry the path data anyway) and `SKILL_ICON_SLUGS` is the declarative one; the plan does not ask for a derivation edge between them, and inventing one would couple the data module to the constants module for no observable gain. Recorded so a later phase can collapse them if it wants to.
- **The `sr-only` group count the probe logs is `groups:1`, not 6.** That is the count of the nested `<ul` **map site** in the source (`count(section, '<ul') - 1`), which is what the 05-01 probe already logged. The rendered list carries six groups; the rendered read of all 27 `<li>` is plan 05-05's M-5.
- **Prettier reformatted the staged files.** `lint-staged`'s `prettier --write` ran in both pre-commit hooks (LF → CRLF on Windows). Formatting only; the probe suite was re-run after each commit and every probe-visible count is unchanged.

## Issues Encountered

- **Commits land on `main`, by design.** `workflow.use_worktrees: false` and every prior phase's task commit (04-01 … 05-01) is on `main`; the orchestrator dispatched this plan as a sequential executor on the main working tree. The worktree-only protected-branch assertion does not apply — no worktree exists and the project's own history establishes `main` as the sequential target.
- **The 22 Simple Icons paths were fetched live, not recalled.** `curl` against `cdn.jsdelivr.net/npm/simple-icons@15/icons/<slug>.svg` for each of the 22 slugs, asserting per document `viewBox="0 0 24 24"` and exactly one `<path>` before the `d` was extracted. The extraction script rejected any path containing a quote, backslash, `http` or `fill="#` — so a malformed fetch would have failed loudly rather than writing a broken module.
- **Two pre-existing modified files were left untouched.** `.planning/phases/03-…/03-VERIFICATION.md` and `.planning/phases/04-…/04-VERIFICATION.md` were already dirty in the working tree before this plan started; they are outside this plan's scope and were deliberately not staged (scope boundary), exactly as in 05-01.
- **`$(pwd)` inside the probe invocation resolves under MSYS.** The plan's `node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/…"` form works as written in this shell — the argument is path-converted before Node sees it. No change was needed.

## Known Stubs

| Stub | File | Reason |
|---|---|---|
| The engine configuration is still declared and not yet consumed — `FIRST_DROP_STAGGER_MS`, `ENGINE_LOAD_MARGIN_PX`, `PHYSICS_MIN_VIEWPORT_PX`, `BODY_COUNT`, `BODY_SIZE_PX`, `MATTER_CONFIG`, `THROW_VELOCITY_CAP_PX_S`, `MOUSE_STIFFNESS`, `FPS_FLOOR`, `DPR_CAP`, `TILE_HOVER_LIFT_PX`, `IMPULSE_*`, `MATTER_BASE_DELTA_MS`, `MAX_FRAME_DELTA_MS`, `MAX_UPDATES_PER_FRAME`, `TIME_BUFFER_MARGIN`, `DEGREES_TO_RADIANS`, `SKILL_ICON_SLUGS` | `src/components/skills/skills-constants.ts` | Deliberate and plan-authorized: §3b requires every number and key the phase introduces to have **one home** now, so 05-03/05-04 (the engine, the lifecycle, the impulse) read them rather than re-declaring them. `HINT_BOUNCE_PX` / `HINT_BOUNCE_DURATION_S` / `HINT_BOUNCE_EASE` and `PILL_GROUP_LABEL_ID` **left this list** in this plan — they now have both a consumer and an assertion. |

**No stub in this plan prevents its goal from being achieved.** Every deliverable the plan names is wired and asserted; the table above lists only the engine's forward-declared configuration, which is 05-03/05-04's work by design.

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| threat_flag: none-new | — | No security-relevant surface beyond the plan's `<threat_model>` was introduced. T-5-08 is exercised by the `Object.hasOwn` clause and the zero-`=== undefined` clause; T-5-09 by the zero-`fill="#` / zero-`http` clauses and `fill="currentColor"`; T-5-10 by the absence of any `dangerouslySetInnerHTML` / `innerHTML` (every label renders as a text node); T-5-11 by the two fixed opacity literals and the zero-`Composite` clause; T-5-12 by the list carrying proper nouns only; T-5-33 by the `.revert()`, `'[data-hint]'` and guard-precedes-call-site clauses. T-5-SC is `accept` with no artifact: this plan installs nothing. |

## User Setup Required

None — no external service configuration required. This plan installs nothing: `package.json` and the lockfile are untouched (the phase's one install, `matter-js` + `@types/matter-js`, is plan 05-03's and carries the recorded package-legitimacy audit). The only outbound network use was the build-time fetch of the 22 Simple Icons documents, whose path data is now committed in-repo.

## Traceability note (read before trusting the requirement checkboxes)

`requirements.mark-complete` marks **SKILLS-01**, **SKILLS-02**, **SKILLS-05**, **SKILLS-06** and
**SKILLS-07** complete because this plan's frontmatter declares them. Read literally that is now
accurate for SKILLS-02 (the 22 logos), SKILLS-05 (the dim removes nothing) and SKILLS-07 (the
labelled group, the reversible toggle, the 27-item list) — all three are fully delivered here.

**SKILLS-01 and SKILLS-06 are closed only in part.** SKILLS-01 spans the whole phase (the box, the
draw, the hint, the pills, the budget); this plan delivers the hint line and the pills, while the
box draw-in landed in 05-01 and the **pile's own** interaction — the grab, the throw, the impulse —
is 05-03/05-04's. SKILLS-06's **tap-to-highlight** half is delivered here as the 44px pills, but its
*rendered* verification at 767 / 768 / 320 px is D8 above and belongs to plan 05-05. If the project
prefers a stricter reading, re-open SKILLS-01 and SKILLS-06 until 05-04 and 05-05 land.

## Next Phase Readiness

- **Ready for 05-03 / 05-04** (the pile engine, the guarded dynamic import, the lifecycle, the
  impulse): `src/lib/physics/` does not exist yet and `phase-05-pile` already proves zero rendering
  surface and zero `requestAnimationFrame(` under `src/`. The leaf's ticker and observer seams are
  intact, the pill row now sits *above* the box so the engine's own DOM is untouched by it, and
  `skills-constants.ts` still holds the whole engine configuration. **The dim is engine-agnostic**:
  it writes opacity on the tile roots and never touches the world, so the engine can take the same
  nodes over without the two mechanisms colliding.
- **Owed to 05-05:** the rendered reads — 27 logos visible and monochrome at 1440 px, the five
  concept tiles label-only, the pill press visibly dimming non-matching tiles while the count stays
  27, the bounce animating, and the 767 / 768 / 320 px aggregate read (D8). All are
  `05-RENDERED-EVIDENCE.md`'s.
- **No blockers.**

---

*Phase: 05-skills-physics-section*
*Completed: 2026-10-18*

## Self-Check: PASSED

- `src/components/skills/tile-icons.ts` — FOUND
- `src/components/skills/category-pills.tsx` — FOUND
- `src/components/skills/skill-tile.tsx` — FOUND
- `src/components/skills/gravity-box.tsx` — FOUND
- `src/components/sections/skills.tsx` — FOUND
- `scripts/probe/phase-05-a11y.ts` — FOUND
- commit `2ff8f69` — FOUND (ancestor of HEAD)
- commit `9b7eda1` — FOUND (ancestor of HEAD)
