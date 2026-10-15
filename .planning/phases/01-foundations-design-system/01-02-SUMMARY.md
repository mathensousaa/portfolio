---
phase: 01-foundations-design-system
plan: 02
subsystem: ui
tags: [tailwind-v4, css-tokens, type-scale, oklch, design-tokens, @utility, @source-inline, safelist]

# Dependency graph
requires:
  - phase: 01-foundations-design-system
    provides: "`TYPE_ROLES` (13 names) in `src/lib/utils.ts` — plan 01-01; the CSS `@utility text-{role}` suffixes in this plan are byte-identical to it by contract"
provides:
  - "The 13-name editorial type scale: 13 `--type-{role}-*` token sets plus 13 top-level `@utility text-{role}` classes in `src/globals.css`, each reading its five size/weight/tracking/leading/family variables"
  - "The `@source inline(...)` safelist enumerating all 13 role class names, so Tailwind emits every utility even when no consumer currently references it (FOUND-02)"
  - "The 4 derived mockup colours as `:root`/`.dark` primitives + `--color-*` theme mappings: `--nav-pill-surface`, `--nav-idle-text`, `--green-deep`, `--muted-on-cream` (D-10…D-13, D-12 — no fifth colour)"
  - "6 spec radii, 3 spec shadows, and 11 layout-rhythm variables in `@theme inline` — theme declarations only, no duplicated `@utility` block (CC-2)"
  - "Three removals: the duplicate Google Fonts `@import` (D-18), the self-referential `--font-*` lines inside `@theme inline` (D-20 per CC-3), and the `body::before` grain rule from `@layer base` (D-05)"
affects: [01-03, 01-04, phase-4-hero, phase-5-skills, phase-6-projects, phase-7-header, phase-8-cursor]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 2401
  tasks: 3
  commits: 3
  plan_head_before: 7dc6ceb65610861ba4d76422789d06d28f3d4945
  plan_head_after: d963332cb12b0ad0031ae646e2240e76d724cc6d

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Spec literals live exactly once: the token set in `@theme inline` holds the literal, the `@utility text-{role}` body reads only `var(...)` — no spec number is typed twice"
    - "Reusable type roles are emitted as top-level `@utility` classes (not `@layer components`) plus an explicit `@source inline(...)` safelist, so unused-name pruning cannot silently drop a role"
    - "Derived-but-not-declared colours follow the `:root` + `.dark` primitive → `--color-*` theme mapping shape, keeping Tailwind's `bg-*`/`text-*`/`border-*` colour utilities working"

key-files:
  created: []
  modified:
    - src/globals.css

key-decisions:
  - "Declared `--type-{role}-*` token sets then exposed each role as a top-level `@utility text-{role}` — the plan's contract fixes the 13 suffixes to `TYPE_ROLES`"
  - "Added every role name to `@source inline(...)` rather than relying on usage scanning, so all 13 utilities survive Tailwind's unused-name pruning (FOUND-02)"
  - "Authored radii and shadows as `@theme inline` values only — no matching `@utility rounded-*`/`shadow-*` block, because Tailwind already generates those utilities from the theme namespace and a duplicate block would double the rule (CC-2)"
  - "Implemented D-20 as a deletion: the self-referential `--font-sans: var(--font-sans)` lines (and their `-mono`/`-serif` twins) inside `@theme inline` are removed; the literal font stacks in `:root`/`.dark` stay, and the built stylesheet emits zero self-references (CC-3)"
  - "Never declared `--photo-placeholder` — it would be byte-identical to `--card`; the derived colour set is exactly four (D-12)"

patterns-established:
  - "Single source of truth for a spec literal: `@theme inline` token set holds it, `@utility` reads the variable"
  - "Order-independent cross-plan string contract: `TYPE_ROLES` (TS) and the `@utility text-{role}` suffixes (CSS) are authored independently and asserted equal by plan 01-04 task 3"
  - "Layout rhythm (`--section-overlap`, `--gutter*`, `--pad-*`, `--hero-min-height`, `--touch-target`) published as theme variables the shell primitives read through arbitrary-value brackets"

requirements-completed: [FOUND-01, FOUND-02]  # QUALITY-03 is shared with plans 01-01/01-03/01-04 and stays Pending until the last declaring plan (01-04) finishes (#2388 shared-ID gate — `requirements.ready-ids` returned 2/3 ready)

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "All 13 type roles emit as `@utility text-{role}` classes in the built stylesheet, each backed by a `--type-{role}-*` token set, and the 13-name safelist is present"
    verification:
      - kind: other
        ref: "npm run build && find .next -name '*.css' | cat → all 13 role utilities present"
        status: pass
    human_judgment: true
    rationale: "Presence of the emitted utility is automated, but ROADMAP success criterion 2 (each role renders at its locked size/weight/tracking/leading in the browser) is a visual check reserved for the end-of-phase manual pass — the plan records it as non-blocking here."
  - id: D2
    description: "The 4 derived colours are declared in both `:root` and `.dark` with byte-identical spec literals, mapped to `--color-*`; `--photo-placeholder` (the fifth colour) returns 0 hits in source and built CSS"
    requirement: "FOUND-01"
    verification:
      - kind: other
        ref: "grep -c -- '--photo-placeholder' src/globals.css (0) && grep -c -- '--photo-placeholder' .next/verify-built.css (0)"
        status: pass
    human_judgment: false
  - id: D3
    description: "6 radii and 3 shadows declared as theme values with no duplicate `@utility rounded-*`/`shadow-*` block; 11 layout-rhythm variables published; the Google Fonts `@import`, the self-referential font lines, and the `body::before` grain rule are gone"
    requirement: "QUALITY-03"
    verification:
      - kind: other
        ref: "grep -oE '^\\s*--radius-(section-top|project-card|tile|project-image|photo|pill): ' (6) && grep -oE '^\\s*--shadow-(tile|tile-hard|project-card): ' (3) && grep -c -E '@utility +(rounded|shadow)' src/globals.css (0) && grep -c 'fonts.googleapis.com' src/globals.css (0) && grep -o -- '--font-sans:var(--font-sans)' .next/verify-built.css | wc -l (0)"
        status: pass
    human_judgment: false

# Metrics
duration: 9min
completed: 2026-10-15
status: complete
---

# Phase 1 Plan 02: Token surface Summary

**`src/globals.css` became the phase's complete token surface — 13 editorial type-role `@utility` classes with a name safelist, the 4 derived mockup colours, 6 radii, 3 shadows and 11 rhythm variables — with the duplicate font import, the self-referential font lines and the grain rule removed**

## Performance

- **Duration:** 9 min
- **Started:** 2026-10-15T21:40:43Z
- **Completed:** 2026-10-15T21:49:02Z
- **Tasks:** 3
- **Files modified:** 1 (`src/globals.css`)

## Accomplishments
- The 13-name editorial type scale is now complete in CSS: `--type-{role}-{size,weight,tracking,leading,family}` token sets feed 13 top-level `@utility text-{role}` classes, and every role name is enumerated in `@source inline(...)` so Tailwind's unused-name pruning cannot drop a role whose consumer lands in a later phase (FOUND-02).
- The four derived mockup colours (`--nav-pill-surface`, `--nav-idle-text`, `--green-deep`, `--muted-on-cream`) are declared in both `:root` and `.dark` with byte-identical spec literals and mapped to `--color-*`, so the standard Tailwind colour utilities resolve against them; `--photo-placeholder` (the forbidden fifth, byte-identical to `--card`) is declared zero times in source and in the built stylesheet (D-12).
- Spec radii (6), shadows (3) and layout rhythm (11 vars) now live in `@theme inline` as values only — no duplicated `@utility rounded-*`/`shadow-*` block — which is the CC-2 shape that avoids emitting each rule twice.
- Three cleanups landed: the duplicate Google Fonts `@import` (D-18), the self-referential `--font-*` lines inside `@theme inline` (D-20 per CC-3, a deletion — not a literalisation), and the `body::before` grain rule (D-05) all left the token layer. The built stylesheet emits zero `--font-sans:var(--font-sans)` self-references.
- `npm run build`, `npx tsc --noEmit` and `npx next lint` are all green on the resulting tree.

## Task Commits

Each task was committed atomically:

1. **Task 1: Prove one type role and one derived colour end-to-end** - `bc1d161` (feat) — *tracer*
2. **Task 2: Emit all 13 type roles as safelisted `@utility` classes** - `e93b4ea` (feat)
3. **Task 3: Purge the unused font import and add the spec radii/shadows/rhythm tokens** - `d963332` (feat)

**Plan metadata:** (this commit) (docs: complete plan)

_Note: all three tasks edit the single deliverable `src/globals.css`; each carries an independent, passing `<automated>` verification._

## Files Created/Modified
- `src/globals.css` - added the 13 `--type-{role}-*` token sets + 13 top-level `@utility text-{role}` classes + the 13-name `@source inline(...)` safelist; added the 4 derived colours (primitives in `:root`/`.dark`, `--color-*` mappings in `@theme inline`); added 6 radii, 3 shadows, 11 rhythm variables; removed the Google Fonts `@import`, the self-referential `--font-*` lines, and the `body::before` grain rule

## Decisions Made
- Each role is exposed as a top-level `@utility text-{role}` reading its `--type-{role}-*` variables, so no spec literal is typed twice — the theme block is the only place a number appears.
- Radii and shadows were authored as `@theme inline` values only (no `@utility rounded-*`/`shadow-*` twin), because Tailwind already generates those utilities from the theme namespace; a twin would double the emitted rule (CC-2).
- D-20 was implemented as a deletion of the self-referential font lines rather than literalising the stacks — the built stylesheet must contain zero `--font-sans:var(--font-sans)`, and the literal stacks in `:root`/`.dark` remain the source.
- `--photo-placeholder` was never declared; the derived colour set stays at exactly four (D-12).

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- **SDK `commit` verb timeout on the metadata commit (documented in plan 01-01, encountered again here).** The husky pre-commit hook (`lint-staged` + `next lint --fix` + `tsc --noEmit`) routinely runs past the 10 s SDK `commit` verb budget. Resolved the same way as plan 01-01: each task is committed with plain `git commit` (hooks ON, never `--no-verify`), which waits for the hook instead of being killed. No hook was skipped and no `--no-verify` was used.
- **Three lightningcss "Unexpected token Delim('.')" warnings during `npm run build`.** Pre-existing and unrelated to this plan's edits — they come from a generated `var(...)` placeholder rule (`.mt-\[var\(\.\.\.\)\]` / `.rounded-t-\[var\(\.\.\.\)\]`) already present in the tree. The build still reports `✓ Compiled successfully`. Out of scope for a CSS-token plan; noted, not fixed.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- The token surface is complete and single-sourced: `@theme inline` holds every spec literal, and later phases (shell primitives, sections, header, cursor) read type, colour, radius, elevation and rhythm from here.
- The 13 `@utility text-{role}` suffixes are ready for plan 01-04 task 3 to compare against `TYPE_ROLES` in `src/lib/utils.ts` — the byte-identical cross-plan contract.
- `--section-overlap` and `--radius-section-top` are published for the shell primitive in plan 01-03; their numbers appear exactly once, here.

---
*Phase: 01-foundations-design-system*
*Completed: 2026-10-15*

## Self-Check: PASSED

- `src/globals.css` — FOUND
- `.planning/phases/01-foundations-design-system/01-02-SUMMARY.md` — FOUND
- Task commits `bc1d161`, `e93b4ea`, `d963332` — FOUND (ancestors of HEAD)
- Measured commits since ledger base `7dc6ceb` — 4 (3 task + 1 summary)
