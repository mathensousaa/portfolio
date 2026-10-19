---
phase: 07-header-i18n-metadata
plan: 01
subsystem: ui
tags:
  [
    header,
    dock,
    lenis,
    anchors,
    focus-management,
    css-transition,
    cva,
    i18n,
    probes,
  ]

# Dependency graph
requires:
  - phase: 06-projetos-experi-ncia-contato
    provides: the six shells and their heading ids, the eyebrow separator, the `data-nav-item` carrier set and the `--ease-ui` CSS-mirror mechanism
  - phase: 04-hero-v2-sobre
    provides: the `LENIS_ANCHOR_OFFSET` / `LENIS_ANCHOR_DURATION` tokens and the `about-cta.tsx` anchor-handler shape this plan diverges from deliberately
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the one Lenis engine, the ease registry, the plugin set-equality lock and the budget probe's byte line
provides:
  - the one shared header node — the `<header>` root carrying `data-dock-state`/`data-bg`/`data-dock-theme`/`--p`, with the `<nav>` as its morphing child
  - the always-mounted dock contents, the closed 3-key `DOCK_THEMES` cva map and the `DOCK_THEME_TWEEN` spread shape
  - the anchor path — a real anchor that scrolls through Lenis to −56 and moves focus to the target heading on a timer with `preventScroll`
  - `LENIS_CONFIG.anchors` as the two-key object form, measured and recorded in one commit
  - the six-`data-nav-item`-carrier per-file assertion no existing probe carried, and the dock probe's clause groups
affects: [07-02, 07-03, 07-04, 07-05, 08]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 23230
  tasks: 3
  commits: 4
  plan_head_before: 2a0bfd1d20f39040225f71089662e1725d2c61b3
  plan_head_after: 4f3dfcacb4f1c037fd574abe5c357c3dbaa8ac75

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "One shared DOM node with a CSS-only state morph — no Flip, no second fixed layer, no unmount"
    - "A non-allowlisted tween key held in a module with no gsap call and spread into the call"
    - "A timer-driven focus move, because the engine's own document-level handler runs second and replaces the in-flight closure"
    - "A CSS mirror asserted string-for-string against its TypeScript registry source"

key-files:
  created:
    - src/components/sections/header-constants.ts
    - src/components/sections/dock-constants.ts
    - src/components/sections/dock.tsx
    - src/lib/presentation/sections.ts
    - scripts/probe/phase-07-header.ts
    - scripts/probe/phase-07-dock.ts
    - .planning/phases/07-header-i18n-metadata/07-budget-baseline.txt
    - .planning/phases/07-header-i18n-metadata/07-RENDERED-EVIDENCE.md
  modified:
    - src/components/sections/header.tsx
    - src/components/sections/navbar.tsx
    - src/components/sections/navbar-link.tsx
    - src/components/sections/{about,skills,projects,experience,contact}.tsx
    - src/globals.css
    - messages/en.json
    - messages/pt-BR.json
    - src/lib/motion/tokens.ts
    - scripts/probe/run.cjs
    - tsconfig.probe.json
    - .planning/WINDOWS.md

key-decisions:
  - "The dock contents needed their own base-hidden and reveal rules: the plan's three stylesheet blocks describe the morph's steps but not the top state's hidden contents, so without them the dock paints over the nav and the stagger has nothing to delay"
  - "The reduced-motion override uses the belt's own `!important` idiom, because the belt is declared earlier in the stylesheet than the morph blocks and equal specificity made the morph's 380ms transition win under reduce"
  - "The five headings shed their redundant colour token so `prettier` keeps `<h2 id=\"sobre-heading\"` on one line — `phase-04-about.ts` pins that contiguous string, and the colour is inherited from the shell's own surface token"
  - "The built-output clause's quoted `[data-dock-state='docked']` regex was fixed to accept the unquoted form Lightning CSS emits, because the quoted form cannot survive minification"
  - "The dock probe reads the `DOCK_THEMES` variant map from the module's text, because `class-variance-authority@0.7.1`'s CommonJS build does not attach `.variants` to the returned function"
  - "The recorded amendment delta is 23 bytes, not the 16 measured before the commit: `prettier --write` normalised the charged file from the CRLF a `core.autocrlf=true` checkout wrote to LF, and the record was corrected rather than left flattering"

patterns-established:
  - "A per-file carrier assertion for an attribute a committed probe only logged"
  - "A rendered read split into a declaration half and a stylesheet half when the writer for a state lands in a later plan"

requirements-completed: [HEADER-02, HEADER-04]

coverage:
  - id: D1
    description: "The header root is the one shared node: `data-nav-item`, `data-dock-state=\"top\"`, `data-bg`, `data-dock-theme`, the inline `--p`, and `z-70` as its only `z-` utility — no second fixed chrome node, no `useIsMobile()` branch"
    requirement: HEADER-02
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: carriers 6, chrome z-70, tabindex 5)"
        status: pass
      - kind: other
        ref: "built-output clause over .next/server/app/{en,pt-BR}.html — the state/bg/theme attributes and the z-70 layer"
        status: pass
    human_judgment: false
  - id: D2
    description: "The `<nav>` is the root's morphing child and the morph is CSS on that one node: a 380ms transition over width/border-radius/transform at the registry's `entrance` bezier, and the docked-state geometry"
    requirement: HEADER-02
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-dock: morphEase cubic-bezier(0.16, 1, 0.3, 1), morphDuration 380ms)"
        status: pass
      - kind: e2e
        ref: ".playwright-mcp/gsd-07-r1-morph.cjs — R-1b: width 563.016px -> 320px on the state attribute, back on revert"
        status: pass
    human_judgment: false
  - id: D3
    description: "The dock's four contents are always mounted, the progress wrapper carries `role=\"progressbar\"` with `aria-valuenow`, the closed 3-key `DOCK_THEMES` is the one colour home, and the theme tween spreads `DOCK_THEME_TWEEN`"
    requirement: HEADER-02
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-dock: themes [cream,dark,green], separatorOwn true, zUtils 0)"
        status: pass
      - kind: e2e
        ref: ".playwright-mcp/gsd-07-r1-dock.cjs — R-1c: pill oklch(0.86 0.03 102) / ink, badge inverted, label 'Home', aria-valuenow 0"
        status: pass
    human_judgment: false
  - id: D4
    description: "A nav click scrolls through Lenis with the −56 offset and lands focus on the target heading via a timer, with `preventScroll`"
    requirement: HEADER-04
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: anchor handler guard order, preventScroll, delayedCall, no queue guard)"
        status: pass
      - kind: e2e
        ref: ".playwright-mcp/gsd-07-r1-morph.cjs — R-4: scrollY 2073, heading top 115.4, activeElement skills-heading, settle 1459ms"
        status: pass
    human_judgment: false
  - id: D5
    description: "The five section headings are static `tabIndex={-1}` focus targets on their existing ids, and `about-cta.tsx`'s own two-constant pin stays green unamended"
    requirement: HEADER-04
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: tabindex 5; phase-04-about unamended and green)"
        status: pass
    human_judgment: false
  - id: D6
    description: "`LENIS_CONFIG.anchors` is the two-key object form with both constants above the config object, measured and recorded in one commit"
    requirement: HEADER-04
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: anchorsObjectForm true, engines 1; phase-03-budget 61378 / ceiling 61440)"
        status: pass
    human_judgment: false
  - id: D7
    description: "The enforcement surface: two new probes registered in the runner (24 -> 26), each shown RED against a mutant before being trusted"
    verification:
      - kind: automated_ui
        ref: "npm run probe — 'all 26 probes passed'; mutants: a lost carrier, a drifted ease, a literal colour key, a dropped null index"
        status: pass
    human_judgment: false
  - id: D8
    description: "R-1 and R-4 are recorded as measurements rather than assertions, with their limits stated"
    verification: []
    human_judgment: true
    rationale: "A rendered read is evidence, not an assertion. R-1's natural samples cannot show the morph crossing because the `data-dock-state` writer is plan 07-02's, so the read was split into a declaration half and a stylesheet half whose attribute the harness writes itself — a verifier must decide whether that split is acceptable evidence for the tracer's morph claim"
  - id: D9
    description: "The `md+` pill's width is content-derived at the spec's 438px"
    verification: []
    human_judgment: true
    rationale: "Measured at 563.016px in this plan, because 07-01's own instruction keeps `<DownloadCvButton />` mounted inside `<nav>`. Plan 07-04 records the planner resolution that moves that mount up one level to a sibling of `<NavBar />`; the 438px read is 07-05's and is expected to hold only after 07-04"

duration: 30 min
completed: 2026-10-19
status: complete
---

# Phase 7 Plan 01: One Node, Two States and One Click Summary

**The header became one shared DOM node whose `<nav>` child morphs by CSS at 380ms, with an always-mounted dock, a closed 3-key theme map, and an anchor click that lands at −56 with focus moved on a timer — plus `LENIS_CONFIG.anchors` reconciled to the object form in one measured commit**

## Performance

- **Duration:** 30 min
- **Started:** 2026-10-19T01:10:23Z
- **Completed:** 2026-10-19T01:40:56Z
- **Tasks:** 3
- **Files modified:** 20 (12 source, 6 tooling/evidence, 2 planning records)

## Accomplishments

- The `<header>` root is the one shared node: it carries `data-dock-state`, `data-bg`, `data-dock-theme` and `--p`, keeps `z-70` as its only `z-` utility, and gains no second fixed chrome node. `page.tsx` needed no edit, so the page-surface tuple stays `0/0/0/0`.
- The `<nav>` is that root's morphing child. The morph is a plain CSS transition over `width`, `border-radius` and `transform` at `var(--dock-morph-duration)` (380ms) with `var(--dock-morph-ease)`, which the probe asserts is **string-for-string** `EASES.entrance.css`. `Flip` is registered nowhere.
- The dock's four contents are always mounted and never conditional on the state attribute, so the six `[data-nav-item]` carriers and the accessibility tree survive the morph. The `role="progressbar"` wrapper carries `aria-valuenow`, and the badge is the pill pair's declared inversion.
- A nav anchor click is a real `<a href>`; it scrolls through Lenis with the −56 offset and the spec's 1.2s, and the focus move rides a `gsap.delayedCall` with `preventScroll: true` because Lenis's own document-level handler runs second and replaces the in-flight closure.
- `LENIS_CONFIG.anchors` moved from the bare `true` to `{ offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION }` — the phase's one charged edit, measured, and recorded with the D-02 restatement and the `WINDOWS.md` entry-16 citation in the same commit.
- The six `[data-nav-item]` carriers are asserted **per file** for the first time — the assertion `phase-04-entrance.ts` declares but only logs, and the one `WINDOWS.md` entry 14's defect class needs.
- The suite went 24 → 26 probes, and both new probes were shown RED against a mutant before being trusted.

## Task Commits

Each task was committed atomically:

1. **Task 1: One node, both states, and one click** - `d72d836` (feat)
2. **Task 2: The one charged edit — `LENIS_CONFIG.anchors`** - `386e426` (fix)
3. **Record correction: the measured delta on the committed tree** - `f26a95a` (docs)
4. **Task 3: The enforcement surface** - `4f3dfca` (test)

**Plan metadata:** `(this commit)` (docs: complete plan)

## Files Created/Modified

- `src/components/sections/header-constants.ts` — the header's uncharged constants: the re-exported `NAV_ITEMS`, `NAV_ITEM_WIDTHS`, the dock-state attribute contract, `ANCHOR_NAV` and the five focus-target constants
- `src/components/sections/dock-constants.ts` — `DOCK_SECTIONS` (six entries), the closed 3-key `DOCK_THEMES` cva map, `DOCK_THEME_TWEEN`, the detector's verbatim contract and the label's own separator
- `src/components/sections/dock.tsx` — the always-mounted dock contents, the `progressbar` wrapper, the themed surface and the spread colour tween
- `src/lib/presentation/sections.ts` — the two non-nav shells' bilingual names, their own data-layer home
- `src/components/sections/header.tsx` — the one shared node with its four static server values
- `src/components/sections/navbar.tsx` — the pill as the morphing child, one `<ul data-dock-items>` map site, the dock mount
- `src/components/sections/navbar-link.tsx` — the real anchor, the Lenis call and the timer-driven focus move
- `src/components/sections/{about,skills,projects,experience,contact}.tsx` — `tabIndex={ANCHOR_FOCUS_TABINDEX}` on each existing heading
- `src/globals.css` — the §3a block, the morph declaration, the items' collapse, the contents' reveal and stagger, and the belt's reduced-motion override
- `messages/{en,pt-BR}.json` — the `dock.progress` chrome key
- `src/lib/motion/tokens.ts` — the one charged edit
- `scripts/probe/phase-07-header.ts`, `scripts/probe/phase-07-dock.ts`, `scripts/probe/run.cjs`, `tsconfig.probe.json` — the enforcement surface
- `.planning/phases/07-header-i18n-metadata/07-budget-baseline.txt`, `07-RENDERED-EVIDENCE.md` — the phase-start byte line and the R-1/R-4 reads
- `.planning/WINDOWS.md` — entry 16 closed with its citation and measurement

## Decisions Made

- **The dock contents needed their own hidden base state.** The plan's three stylesheet blocks describe the morph's three steps but never say what the top state does with the dock's contents; without a base `opacity: 0` / `visibility: hidden` pair (and the matching reveal) the dock paints over the nav, and the `nth-child` delays have nothing to delay.
- **The reduced-motion override uses the belt's `!important` idiom.** The belt is declared earlier in the stylesheet than the morph blocks, so at equal specificity the morph's 380ms transition won under `reduce`. Measured (`transition-duration` read `0.38s, 0.38s, 0.38s` under reduce), then fixed with the flag the belt already uses for exactly this class of override.
- **The five headings shed their redundant colour token.** `prettier` wraps a JSX opening tag once its line exceeds 100 columns, which would break `phase-04-about.ts`'s contiguous `<h2 id="sobre-heading"` pin. The colour is inherited from the shell's own `SURFACES` token, so the removal is visually inert; the `text-section-display-*` role class stays.
- **The built-output clause was fixed, not worked around.** Lightning CSS minifies `[data-dock-state='docked']` to the unquoted form, so the plan's quoted-value regex could never pass on a correct tree; it now accepts either form.
- **The dock probe reads `DOCK_THEMES` from the module's text.** `class-variance-authority@0.7.1`'s CommonJS build returns the class-name function without attaching its `variants` map, so the runtime object cannot be walked; the key-anchored regex is what keeps that read specific.
- **The recorded delta was corrected to 23 bytes.** The pre-commit measurement read 16 (the content cost); the committed tree reads 23, because `prettier --write` normalised the charged file from the CRLF a `core.autocrlf=true` checkout had written to LF. The record now carries both numbers and the decomposition.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] The dock contents had no hidden base state**
- **Found during:** Task 1 (the first built-output read)
- **Issue:** the plan's three stylesheet blocks describe the items' collapse, the pill's geometry and the children's stagger, but nothing hides the dock contents in the top state — so the dock rendered over the nav, and the `transition-delay` rules delayed nothing.
- **Fix:** added a `[data-dock-contents]` base rule (`opacity: 0`, `visibility: hidden`) with its docked reveal, and a `[data-dock-contents] > *` opacity pair the stagger delays act on.
- **Files modified:** `src/globals.css`
- **Verification:** R-1b/R-1c read `dockContentsOpacity 0` in the top state and `1` when docked, with the pill resolving to `oklch(0.86 0.03 102)`.
- **Committed in:** `d72d836`

**2. [Rule 2 - Missing Critical] The reduced-motion override lost to the morph's transition**
- **Found during:** Task 1's reduced-motion read (`transition-duration` read `0.38s, 0.38s, 0.38s` under `reduce`)
- **Issue:** the belt is declared earlier in `globals.css` than the morph blocks, and at equal specificity the later rule wins — so the dock still animated under `prefers-reduced-motion: reduce`, against §Reduced-Motion Behaviour Per Surface.
- **Fix:** the override now uses the belt's own `!important` idiom, which is order-independent.
- **Files modified:** `src/globals.css`
- **Verification:** re-read under `reducedMotion: 'reduce'` → `0s`; 26 probes green.
- **Committed in:** `d72d836`

**3. [Rule 1 - Bug] The built-output clause could never pass on a correct tree**
- **Found during:** Task 1's built-output verify
- **Issue:** the clause required `[data-dock-state='docked']` with a quoted value, while Lightning CSS emits the unquoted form for a valid identifier — so the docked-state assertion was RED on correct code.
- **Fix:** the regex now accepts `(?:'|")?docked(?:'|")?`, which is still specific to the state attribute and its value.
- **Files modified:** `.planning/phases/07-header-i18n-metadata/07-01-PLAN.md`
- **Verification:** the clause passes against the built stylesheet; no other clause changed.
- **Committed in:** `d72d836`

**4. [Rule 3 - Blocking] `prettier` would have broken a committed pin**
- **Found during:** Task 1's heading edits
- **Issue:** `phase-04-about.ts` pins the contiguous string `<h2 id="sobre-heading"`, and adding `tabIndex={ANCHOR_FOCUS_TABINDEX}` pushed the line past `printWidth: 100`, so `prettier` (run by the pre-commit hook) would have wrapped the attribute onto its own line and turned the pin RED.
- **Fix:** the five headings shed their redundant colour token, which is inherited from the shell's `SURFACES` token, so the tag fits on one line again.
- **Files modified:** the five section files
- **Verification:** the source clause and `phase-04-about` both green after the commit's `prettier --write`.
- **Committed in:** `d72d836`

**5. [Rule 1 - Bug] Two prose mentions inflated probe counts**
- **Found during:** Task 1 (the entrance probe's logged carrier count rose 6 → 7) and Task 3 (the runner's append-never-replace check)
- **Issue:** a comment in `header.tsx` contained the literal `[data-nav-item]` and a comment in `run.cjs` contained `phase-03-props.ts`; both are counted as occurrences by clauses that read raw text.
- **Fix:** both comments reworded to name the property rather than the literal.
- **Files modified:** `src/components/sections/header.tsx`, `scripts/probe/run.cjs`
- **Verification:** the carrier count reads 6 again; the runner check passes.
- **Committed in:** `d72d836`, `4f3dfca`

**6. [Rule 3 - Blocking] The plan's two constraints on `preventScroll` were mutually exclusive**
- **Found during:** Task 1 (`navbar-link.tsx`)
- **Issue:** the action mandated `node.focus(ANCHOR_FOCUS_OPTIONS)` while the task's own verify required the literal `preventScroll: true` in the file.
- **Fix:** `node.focus({ ...ANCHOR_FOCUS_OPTIONS, preventScroll: true })` satisfies both, and keeps the constant consumed.
- **Files modified:** `src/components/sections/navbar-link.tsx`
- **Verification:** both clauses green.
- **Committed in:** `d72d836`

**7. [Rule 3 - Blocking] `windows fixed` stores no reason**
- **Found during:** Task 2's record
- **Issue:** `gsd-tools windows fixed <id>` marks the entry fixed but writes an empty reason cell, so the citation the plan requires had nowhere to land.
- **Fix:** entry 16's reason was written directly into both the table row and the JSON mirror of `.planning/WINDOWS.md`.
- **Files modified:** `.planning/WINDOWS.md`
- **Verification:** the row and the mirror both carry the reason; the frontmatter counts read `open_count 5` / `fixed_count 12`.
- **Committed in:** `386e426` (the status) and `f26a95a` (the corrected reason)

---

**Total deviations:** 7 auto-fixed (3 Rule 1 bugs, 2 Rule 2 missing-critical, 2 Rule 3 blocking), plus one recorded-value correction.
**Impact on plan:** Every fix was necessary for correctness — two of them (the hidden dock base state and the belt's precedence) would have shipped visibly wrong behaviour, and one (the quoted-selector clause) would have left the plan's own gate permanently RED on correct code. No scope creep: no file outside the plan's list was touched.

## Issues Encountered

- **A stale production server produced a completely false read.** The first R-1 attempt reported every computed value at its CSS initial value (`width: 1424px`, `border-radius: 0px`, `transition-duration: 0s`) because the server had been started before a rebuild and its prerendered document referenced the previous stylesheet hash. `next start` on the same port then failed with `EADDRINUSE`, so the stale server kept answering. The read was discarded, the process terminated by PID, and every read re-taken against a server started after its build. Recorded in `07-RENDERED-EVIDENCE.md`.
- **The byte line moved twice for the same edit.** The measured delta read 16 bytes before the commit and 23 after it; the 7-byte difference is `prettier --write` normalising the charged file's line endings. Investigated by restoring the pre-amendment file from git and re-running the probe (`61363` with a restored LF copy), and recorded rather than left flattering.
- **`class-variance-authority@0.7.1` does not expose its variant map at runtime.** Found while writing the dock probe; the read moved to the module's text.

## Known Stubs

| Stub | File | Why it is intentional |
|---|---|---|
| `data-dock-state` has no writer — the attribute stays at its static `top` server value | `src/components/sections/header.tsx` | Plan 07-02's `use-scroll-progress.ts` is the writer. R-1 records this as a named limit and measures the stylesheet half directly. |
| `DOCK_STATE_ATTR`, `DOCK_NAV_ATTR`, `DOCK_ITEMS_ATTR`, `DOCK_CONTENTS_ATTR` are declared and not yet consumed | `src/components/sections/header-constants.ts` | They are the imperative write targets 07-02's hooks use; a JSX attribute name cannot read them. |
| The dock's theme is the first member of the closed alphabet, statically | `src/components/sections/dock.tsx` | 07-02 supplies the active section's `bg` as a prop; the null-index label branch is exercised statically meanwhile. |
| `--dock-theme-duration` and `--page-surface-duration` are declared and not consumed | `src/globals.css` | The plan mandates both as declared defaults; no spec row gives the `data-bg` attribute write a duration. |
| The `md+` pill measures 563.016px, not the spec's 438px | `src/components/sections/navbar.tsx` | 07-01's own instruction keeps the CV mount inside `<nav>`; 07-04 moves it to a sibling of `<NavBar />`. |

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for **07-02**, which owns the `data-dock-state` writer, the six `IntersectionObserver`s, the `quickSetter` progress write and the change-guarded theme tween. Three hand-off notes are recorded in `07-RENDERED-EVIDENCE.md`: the attribute has no writer yet; the pill's 438px read waits on 07-04's CV-mount move; and the theme tween must keep targeting the node that carries the `DOCK_THEMES` variant class rather than the header root.
- The byte line sits at **61378** with **62 bytes of headroom** (ceiling 61440). Nothing in 07-02 may touch a charged path.
- `WINDOWS.md` entry 16 is closed; `open_count` is 5, and none of the five belongs to this plan.

---

*Phase: 07-header-i18n-metadata*
*Completed: 2026-10-19*

## Self-Check: PASSED

- Every created file named in the frontmatter exists on disk: `header-constants.ts`, `dock-constants.ts`, `dock.tsx`, `sections.ts`, `phase-07-header.ts`, `phase-07-dock.ts`, `07-budget-baseline.txt`, `07-RENDERED-EVIDENCE.md`.
- Every task commit is an ancestor of HEAD: `d72d836`, `386e426`, `f26a95a`, `4f3dfca`.
- The plan-level verification re-ran green on the final tree: `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → **26 probes passed**, `phase-03-budget total 61378 ceiling 61440 headroom 62`.

