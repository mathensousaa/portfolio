---
phase: 07-header-i18n-metadata
plan: 02
subsystem: ui
tags:
  [
    header,
    dock,
    intersection-observer,
    scroll-progress,
    quickSetter,
    gsap-tween,
    probes,
  ]

# Dependency graph
requires:
  - phase: 07-header-i18n-metadata
    provides: the one shared header node with its four static server values, the always-mounted dock contents, the closed 3-key `DOCK_THEMES` map, the `DOCK_THEME_TWEEN` spread shape and the detector's verbatim constants
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the one Lenis engine, the ease registry, the plugin set-equality lock, the tree-wide `requestAnimationFrame(` ban and the budget probe's byte line
  - phase: 04-hero-v2-sobre
    provides: the `usePrefersReducedMotion()` reader and the per-frame-write-on-the-shared-ticker precedent
provides:
  - the six-observer active-section detector writing `data-active`/`data-bg`/`data-dock-theme`/`--p` in one task
  - the passive `window` scroll writer that flips `data-dock-state` at the 80px crossing
  - the `scaleX`-only `quickSetter` path on the fixed 96px bar, with the accessible value on the wrapper
  - the change-guarded theme tween that spreads `DOCK_THEME_TWEEN` onto the node carrying the variant class
  - `phase-07-dock.ts`'s four new clause groups, each shown RED against a mutant
affects: [07-03, 07-04, 07-05, 08]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 15965
  tasks: 2
  commits: 3
  plan_head_before: 5f9113404596222740f8e43aedad884b887d4b57
  plan_head_after: 6d2351fbc7c1a1736680a5a2fb3ddf93b9a359b4

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A per-index ratio map resolved to one active index, with the later-section tie rule"
    - "A callback and a cleanup that both call `disconnect()`, so Strict Mode leaves six observers"
    - "A type-level pin (`const ACTIVE_ATTR: 'data-active' = ACTIVE_SECTION_WRITES.active`) that fails `tsc` if the constants file drifts from the DOM's spelling"
    - "A probe clause that reads another probe's own allowlists as text, so the two cannot drift"
    - "A mutation-tested clause: the `passive` needle was tightened after a mutant proved the loose form satisfiable"

key-files:
  created:
    - src/hooks/use-active-section.ts
    - src/hooks/use-scroll-progress.ts
  modified:
    - src/components/sections/header.tsx
    - src/components/sections/dock.tsx
    - src/components/sections/navbar.tsx
    - scripts/probe/phase-07-dock.ts

key-decisions:
  - "The detector owns a passive scroll listener for `--p`: an `IntersectionObserver` fires when a section crosses the 45/45 band, not while it travels through it, so the IO-only shape would freeze the bar between crossings and the active section's own progress could not be shown"
  - "`DockProps` are optional with the hero's static defaults, so `mobile-header-content.tsx`'s `<NavBar />` keeps rendering the dock instead of gaining a mount/unmount pair the design forbids"
  - "The hook's effect dependency list is empty, not `[DOCK_SECTIONS]`: the repo's own linter rejects an outer-scope value as a dependency, and an empty list states the same fact — the six observers are built once"
  - "The theme tween targets the dock's own surface node and uses the header root only for the attribute write: the two custom properties resolve on the node carrying the `DOCK_THEMES` variant, and tweening the header root would paint a full-width bar"
  - "The four write targets are literals pinned at the type level against `ACTIVE_SECTION_WRITES`/`DOCK_THEME_OUTPUT`, because `setAttribute` and `style.setProperty` take the attribute's own spelling while the constants stay the declared contract"

patterns-established:
  - "A committed clause that mirrors another probe's allowlists by reading them as text"
  - "A mutant-tested needle: a declaration that satisfies a presence check is not a wiring check"

requirements-completed: [HEADER-03]

coverage:
  - id: D1
    description: "Six `IntersectionObserver`s — one per `DOCK_SECTIONS` entry — at `rootMargin: ACTIVE_SECTION_ROOT_MARGIN`, with `disconnect()` in both the callback and the cleanup"
    requirement: HEADER-03
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-dock: observers 1 construction site inside the loop, disconnects 2, rootMargin \"-45% 0px -45%\")"
        status: pass
      - kind: other
        ref: "the group-9 mutant (the callback disconnect removed) fails with 'calls disconnect() 1 time(s)'"
        status: pass
    human_judgment: false
  - id: D2
    description: "The per-index ratio map with the later-section tie rule, writing `data-active` on exactly one section plus `data-bg`, `data-dock-theme` and `--p` on the header root in one task"
    requirement: HEADER-03
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-dock: the four write targets present, the `ratios.current` map and the `ratio > 0` / `ratio >= best` tie rule asserted)"
        status: pass
      - kind: other
        ref: "both locale documents still carry the dock's static `data-dock-state=\"top\"` and `aria-valuenow=\"0\"`"
        status: pass
    human_judgment: false
  - id: D3
    description: "The `data-dock-state` writer is one passive `window` scroll listener flipping at `DOCK_TRIGGER_PX`, and the bar is written only through `gsap.quickSetter(fill, 'scaleX')`"
    requirement: HEADER-03
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-dock: scrollListeners 1, no `width` passed to the setter, no `ui/progress`, no `lenis.on('scroll'`, no `ScrollTrigger`)"
        status: pass
      - kind: other
        ref: "the group-10 mutant (the options object dropped from the call) fails with 'without a passive options object'"
        status: pass
    human_judgment: false
  - id: D4
    description: "The theme swap is one change-guarded GSAP tween whose own extracted key set is a subset of `phase-03-props.ts`'s two allowlists"
    requirement: HEADER-03
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-dock: tweenKeys [\"duration\",\"ease\"]; phase-03-props names no `dock.tsx` violation and still reports exactly its two declared entries)"
        status: pass
      - kind: other
        ref: "the group-11 mutants (an un-allowlisted `borderRadius` key; the change guard removed) each fail on their own clause"
        status: pass
    human_judgment: false
  - id: D5
    description: "Both hooks live in the uncharged `src/hooks/` and in neither charged path, so the byte line does not move"
    requirement: HEADER-03
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-03-budget total 61378 ceiling 61440 headroom 62 — 23 bytes over the pre-charged-edit baseline, all of it 07-01's `anchors` amendment)"
        status: pass
      - kind: other
        ref: "`git diff --stat` over `src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx`, `src/components/ui`, `docs/CONVENTIONS.md` and `package.json` is empty for this plan's commits"
        status: pass
    human_judgment: false
  - id: D6
    description: "The label tracks the active section with its index prefix and separator gated on one conditional, and the accessible value sits on the progressbar wrapper"
    requirement: HEADER-03
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-dock: the index branch carries both `padStart(` and `DOCK_LABEL_SEPARATOR`, the wrapper carries `aria-valuenow`, the badge and the indicator are `aria-hidden`)"
        status: pass
      - kind: other
        ref: "the group-12 mutant (the null-index conditional dropped) fails with 'does not gate the index prefix on entry.index === null'"
        status: pass
    human_judgment: false

duration: 21 min
completed: 2026-10-19
status: complete
---

# Phase 7 Plan 02: The Detector, the Progress Write and the Theme Swap Summary

**Six `IntersectionObserver`s now read the page — writing `data-active`/`data-bg`/`data-dock-theme`/`--p` in one task — while one passive scroll listener flips the dock state at 80px, one `scaleX`-only `quickSetter` drives the fixed 96px bar, and one change-guarded tween spreads `DOCK_THEME_TWEEN` onto the node that owns the variant class**

## Performance

- **Duration:** 21 min
- **Started:** 2026-10-19T01:45Z
- **Completed:** 2026-10-19T02:06Z
- **Tasks:** 2
- **Files modified:** 6 source (2 created, 3 edited, 1 extended probe)

## Accomplishments

- `src/hooks/use-active-section.ts` builds **one `IntersectionObserver` per `DOCK_SECTIONS` entry — six, not seven** — at `rootMargin: ACTIVE_SECTION_ROOT_MARGIN` (the constant, never the inlined string), keeps a per-index ratio map, and resolves the active index with the **later-section tie rule**. `disconnect()` runs in the callback *and* in the cleanup, so a React 19 Strict Mode double-invoke leaves six observers rather than twelve.
- The four writes land in **one task**: `data-active` on the sections, and `data-bg`, `data-dock-theme` and `--p` on the header root — `--p` as a **unitless number**, the active section's own progress, narrowed through the closed `SECTION_BG_VALUES` alphabet by a literal lookup.
- `src/hooks/use-scroll-progress.ts` attaches **one passive `window` scroll listener** that writes `data-dock-state` **only on a crossing change**, and owns the bar's single write path: `gsap.quickSetter(fill, 'scaleX')`. No `width`, no `ui/progress`, no second engine subscription, no `ScrollTrigger`, no frame source.
- `dock.tsx` resolves its label from the active entry through `resolveLocalized(` with `NAV_ITEMS` for the four nav-backed shells and `SECTION_LABELS` for the two `navId: null` shells, renders the `{index} · ` prefix and the separator **together** behind one null check, writes `aria-valuenow` from the same progress the setter receives, and attaches the fill ref.
- The theme tween is **one change-guarded GSAP tween** that **spreads `DOCK_THEME_TWEEN`** — its extracted key set measures `["duration","ease"]`, both allowlisted — and targets the node carrying the `DOCK_THEMES` variant, with the header root taking only the attribute write.
- `phase-07-dock.ts` grew **four clause groups** (9–12) and the suite stayed at **26** entries. **Every new group was shown RED against a mutant**; one of those mutants exposed a clause weakness that was then fixed (see deviations 4 and 5).
- The byte line is **unmoved by this plan**: `total 61378 ceiling 61440 headroom 62`, the same 61378 07-01 left, with 23 bytes over the pre-charged-edit baseline of 61355 — all of it 07-01's charged `anchors` amendment.

## Task Commits

Each task was committed atomically:

1. **Task 1: The detector, the progress write and the theme swap** - `8fff89b` (feat)
2. **Correction: the detector's effect dependency list** - `30a00a1` (refactor)
3. **Task 2: The enforcement surface — four new clause groups** - `6d2351f` (test)

**Plan metadata:** `(this commit)` (docs: complete plan)

## Files Created/Modified

- `src/hooks/use-active-section.ts` — the six-observer detector, the ratio map and tie rule, the four writes, and the active section's own progress on a passive listener
- `src/hooks/use-scroll-progress.ts` — the dock-state writer at the 80px crossing and the one `scaleX` setter
- `src/components/sections/header.tsx` — both hook calls, the root and fill refs (merged with any caller ref), and the `dockProps` forward
- `src/components/sections/dock.tsx` — the active-entry label, the `bg`-keyed variant, `aria-valuenow`, the fill ref and the change-guarded tween
- `src/components/sections/navbar.tsx` — the `dockProps` pass-through to the dock, which is its overlay child
- `scripts/probe/phase-07-dock.ts` — clause groups 9–12, the mirrored allowlist reader, the object-key extractor and the extended summary line

## Decisions Made

- **The detector owns the `--p` recomputation, on a passive listener.** An `IntersectionObserver` at `-45% 0px -45%` fires when a section *crosses* the 10% band, not while it travels through it — measured as roughly two callbacks per section. An IO-only progress write would therefore leave `--p` frozen between crossings, and §The progress bar requires the bar to reflect the active section's own progress. The listener recomputes only for the active index, writes `--p` and updates the React value, and the same `apply()` function still performs all four writes in one task.
- **`DockProps` are optional, defaulting to the hero's static state.** `mobile-header-content.tsx` renders `<NavBar />` with no detector; making the props required would have needed either a third file edit or a conditional mount, and a conditional mount is the mount/unmount pair the always-mounted invariant forbids. The defaults are the values 07-01 shipped.
- **The effect's dependency list is `[]`.** The plan's must_have asks for the module constant `DOCK_SECTIONS` as the list; the repo's own linter rejects an outer-scope value as a dependency (`react-hooks/exhaustive-deps`), and an empty list states the same fact — the six observers are built once and never re-created per render. Attempted with `[DOCK_SECTIONS]` first, measured as a warning, then corrected.
- **The write targets are literals pinned at the type level.** `const ACTIVE_ATTR: 'data-active' = ACTIVE_SECTION_WRITES.active` and its three siblings: `setAttribute` and `style.setProperty` take the attribute's own spelling, and the type annotation makes a drift in `dock-constants.ts` a `tsc` error rather than a silently unwritten attribute.
- **The theme tween targets the dock's surface, not the header root.** The plan's action named `rootRef.current` as the tween target while the wave-1 hand-off (`07-RENDERED-EVIDENCE.md` note 3) mandates the node carrying the `DOCK_THEMES` variant class, because that is where the two custom properties resolve. Implemented as the hand-off requires; `rootRef` is still used for the `data-dock-theme` write the same action mandates.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The dock is mounted by `NavBar`, not by `header.tsx`**
- **Found during:** Task 1's wiring
- **Issue:** the plan's action says `header.tsx` renders `<Dock rootRef={…} … />`, but `<Dock />` is mounted inside `src/components/sections/navbar.tsx` as the nav pill's absolutely-positioned overlay. Moving the mount into the header root would make `absolute inset-0` fill the whole chrome.
- **Fix:** `NavBar` gained a `dockProps?: DockProps` prop forwarded to `<Dock {...dockProps} />`, and `header.tsx` passes the five values as one object.
- **Files modified:** `src/components/sections/navbar.tsx`, `src/components/sections/header.tsx`
- **Committed in:** `8fff89b`

**2. [Rule 2 - Missing Critical] An IO-only `--p` write cannot show the active section's progress**
- **Found during:** Task 1's detector design
- **Issue:** the observer fires only at band crossings, so the bar would jump between two values per section instead of tracking. The plan's own must_have requires the bar to reflect the active section's own progress.
- **Fix:** the hook's `apply()` measurement also rides a passive `scroll` listener scoped to the active index; the state updates only when the rounded value moves.
- **Files modified:** `src/hooks/use-active-section.ts`
- **Verification:** the four writes still happen in one `apply()` call; group 9's frame-source and `matchMedia` clauses stay green; the suite is at 26.
- **Committed in:** `8fff89b`

**3. [Rule 3 - Blocking] Required dock props broke a second, compiled caller**
- **Found during:** Task 1's first `tsc --noEmit`
- **Issue:** `mobile-header-content.tsx` (exported, unused) renders `<NavBar />` with no detector values, so a required `dockProps` failed the type check.
- **Fix:** `DockProps` are optional and default to the hero's static state, so the dock stays always-mounted for that caller.
- **Files modified:** `src/components/sections/dock.tsx`, `src/components/sections/navbar.tsx`
- **Verification:** `npx tsc --noEmit` green; both locale documents still carry the dock's four contents.
- **Committed in:** `8fff89b`

**4. [Rule 1 - Bug] The `passive` clause was satisfiable without wiring the listener**
- **Found during:** Task 2's mutant run — dropping the options object from `addEventListener` left the clause green
- **Issue:** the clause asserted `passive: true` anywhere in the file, and the options constant's own declaration satisfied it.
- **Fix:** the clause is now a regex over the call's own argument list (`addEventListener('scroll',[^)]*(SCROLL_LISTENER_OPTIONS|passive: true)`), so the options must reach the listener.
- **Files modified:** `scripts/probe/phase-07-dock.ts`
- **Verification:** the mutant now fails with `attaches the scroll listener without a passive options object`; the correct tree stays green.
- **Committed in:** `6d2351f`

**5. [Rule 1 - Bug] The separator count counted the import**
- **Found during:** Task 2's first probe run
- **Issue:** `count(dock, 'DOCK_LABEL_SEPARATOR') !== 1` read 2 on correct code, because the import list also names the constant.
- **Fix:** the count is scoped to the markup region (`dock.slice(dock.indexOf('return ('))`), which is where a second render site would appear.
- **Files modified:** `scripts/probe/phase-07-dock.ts`
- **Verification:** the correct tree passes; the group-12 mutant still fails on the index-conditional clause.
- **Committed in:** `6d2351f`

**6. [Rule 1 - Bug] The indicator's `aria-hidden` window was too short**
- **Found during:** Task 2's first probe run
- **Issue:** the 400-character window from `data-dock-progress` ended inside the wrapper's long class string, before the fill's `aria-hidden`.
- **Fix:** the indicator is now located by its own `ref={fillRef}` marker with a 200-character window.
- **Files modified:** `scripts/probe/phase-07-dock.ts`
- **Verification:** the correct tree passes; the mutant set is unaffected.
- **Committed in:** `6d2351f`

### Recorded, not smoothed

**The plan's `total === baseline.total` assertion is stale.** `07-budget-baseline.txt` holds the **pre-charged-edit** value (61355, headroom 85); 07-01's `LENIS_CONFIG.anchors` amendment moved the line to **61378**. This plan touched no charged path, so the observed line is 61378 with 62 bytes of headroom and 23 bytes over the baseline. The plan's own verify script asserts the meaningful form — `delta <= baseline headroom` — and that holds; the prose claim that the two totals are identical does not, and is recorded here rather than passed over.

## Issues Encountered

- **The theme tween's cross-fade is a no-op on this tree.** The `DOCK_THEMES` variant class flips in the same React commit that runs the effect, so GSAP reads its start values *after* the new colours have landed and the tween's two endpoints are equal. The spread shape is what D-08 mandates and what keeps `phase-03-props.ts` green, so the tween is implemented exactly as specified; the visible cross-fade is 07-05's rendered read to test, and it is expected to show the colours changing instantly rather than over 0.3s.
- **`--p` starts at ≈0.5 on the hero.** The plan's formula is `(viewportCentre − sectionTop) / sectionHeight`, which reads 0.5 when a section's top sits at the viewport's top. Implemented verbatim; the dock is hidden until 80px, so this only shows in the bar's fallback `scaleX(var(--p))` state before the setter's first call.
- **`DOCK_TRIGGER_PX` and the two `DOCK_STATE_*` values live in `header-constants.ts`, not `dock-constants.ts`.** The plan's action names `dock-constants` as their home; they were imported from where 07-01 declared them, and `dock-constants.ts` gained **nothing** (it already carried every constant the two hooks read).

## Known Stubs

| Stub | File | Why it is intentional |
|---|---|---|
| The theme tween's start values are read after the variant class has flipped, so the swap renders instantly rather than over 0.3s | `src/components/sections/dock.tsx` | The spread shape is the spec's mandate and the only allowlist-safe form; a real cross-fade would need either a literal colour key (banned) or a two-phase class application (a design change). Recorded for 07-05's rendered read. |
| `DOCK_STATE_ATTR`, `DOCK_NAV_ATTR`, `DOCK_ITEMS_ATTR`, `DOCK_CONTENTS_ATTR` remain declared and unconsumed | `src/components/sections/header-constants.ts` | Carried over from 07-01: a JSX attribute name cannot read them, and the probe asserts their values. |
| The `md+` pill still measures 563.016px, not the spec's 438px | `src/components/sections/navbar.tsx` | Unchanged by this plan; 07-04 moves the CV mount to a sibling of `<NavBar />`. |

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for **07-03** (the i18n sweep and per-locale metadata). The dock's label now resolves from the active entry at runtime, so a locale switch re-renders it through `resolveLocalized` with no further wiring.
- Two hand-off notes for **07-05**: the theme tween's endpoints are equal on this tree (see Known Stubs), and `--p`'s formula reads ≈0.5 while a section's top sits at the viewport's top — both are rendered-read questions, not source questions.
- The byte line sits at **61378** with **62 bytes of headroom** (ceiling 61440). This plan touched no charged path; the `git diff --stat` over the five charged paths is empty for all three commits.
- `WINDOWS.md` gained no entry from this plan: no stub, skipped test or unrun `<verify>` was left behind.

---

*Phase: 07-header-i18n-metadata*
*Completed: 2026-10-19*

## Self-Check: PASSED

- Every created file named in the frontmatter exists on disk: `src/hooks/use-active-section.ts`, `src/hooks/use-scroll-progress.ts`.
- Every task commit is an ancestor of HEAD: `8fff89b`, `30a00a1`, `6d2351f`.
- The plan-level chain re-ran green on the final tree: `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → **26 probes passed**, `phase-03-budget total 61378 ceiling 61440 headroom 62`.
