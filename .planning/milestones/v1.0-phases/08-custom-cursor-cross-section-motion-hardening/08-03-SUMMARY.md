---
phase: 08-custom-cursor-cross-section-motion-hardening
plan: 03
subsystem: motion / micro-interactions / stylesheet-and-probe
tags: [micro-interactions, scaleX-underline, clip-path-unmask, duration-split, outline-ring, tile-label-opacity, probe-append, rendered-evidence, ledger-11-4-1]
requires:
  - 08-01 (the phase's 30-probe suite and the byte-line baseline)
  - 08-02 (the handoff hook and the M-4 rendered-read harness)
  - 06-03 (the projects stack's one ScrollTrigger and the card-hover block it amends)
  - 05-03 (the skills leaf's dim effect and the tile root's DOM contract)
provides:
  - src/globals.css's 15 Phase 8 §3a variables and the phase's base + reduce blocks
  - LINK_UNDERLINE / IMAGE_UNMASK (with its four spread sources) / IMAGE_HOVER / IMAGE_UNMASK_TARGET_ATTR
  - TILE_HIGHLIGHT / TILE_HIGHLIGHT_ATTR / TILE_HOVER_LABEL_OPACITY / TILE_HOVER_DURATION_S / TILE_LABEL_ATTR
  - addImageUnmask (the section's existing timeline, zero new triggers)
  - the four enumerated data-link-underline carriers
  - scripts/probe/phase-08-micro.ts (the suite's 31st entry)
  - 08-RENDERED-EVIDENCE.md (M-5a … M-5d)
affects:
  - 08-04 / 08-05 (the a11y and fallback lattices read the same carriers and the same two trigger budgets)
  - 08-06 (the phase gate reads the 31-probe count and the unmoved byte line)
tech-stack:
  added: []
  patterns:
    - "five of the six owed rows are CSS, not JS: only image.unmask is a tween, because clipPath is on phase-03-props.ts's positive allowlist while backgroundSize is on neither of its lists"
    - "the hoist-and-spread rule: addImageUnmask assembles each vars object above its fromTo from one of the four IMAGE_UNMASK_* spread sources, so no literal clipPath/scale key reaches a call"
    - "the base blocks sit before the reduced-motion belt so the belt's overrides win by source order; the non-hover rows' reduce overrides sit inside the belt, and the hover rows' use the three-condition capability-first form so the belt's head stays unique"
    - "the highlight is a tap-driven state attribute: the same effect that writes the dim writes TILE_HIGHLIGHT_ATTR, with no count branch and no body removal"
    - "the persistent inner marker: data-card-image-inner on the wrapper (clip-path + hover scale) and data-card-image-content on the always-mounted inner (the unmask's scale)"
key-files:
  created:
    - scripts/probe/phase-08-micro.ts
  modified:
    - src/globals.css
    - src/components/projects/projects-constants.ts
    - src/components/skills/skills-constants.ts
    - src/components/projects/project-image-slot.tsx
    - src/components/projects/project-stack.tsx
    - src/components/skills/gravity-box.tsx
    - src/components/skills/skill-tile.tsx
    - src/components/sections/hero.tsx
    - src/components/sections/contact.tsx
    - src/components/sections/back-to-top.tsx
    - src/components/projects/card-arrow.tsx
    - scripts/probe/run.cjs
    - .planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md
  deleted: []
decisions:
  - "The image's duration split is written on the shipped Phase 6 rule itself rather than in the phase's new pre-belt block. The plan's placement would have lost the cascade: the Phase 6 `[data-card-image-inner]` rule sits at globals.css:596 — after the belt — and sets the same `transition` shorthand at the same specificity, so the earlier rule never applies. One home, not two."
  - "hero.tsx's socials lose `hover:underline hover:underline-offset-4`. The plan says change no class in the four carrier files, but its own acceptance criterion is 'no element carries two underlines': keeping the utility would paint a native underline at the text and the `::after` reveal 4px below it. The `::after` rule is the row's underline, so the utilities were removed and the reasoning is recorded at the call site."
  - "`project-stack.tsx` is edited even though the plan's `files_modified` omits it: the unmask's two tweens must be added to the timeline the section's `onEnter` already builds, and `ProjectCard` is a Server Component, so no timeline can be passed down as a prop. `project-image-slot.tsx` exports `addImageUnmask(timeline, root)` and the stack's callback calls it — the section's `ScrollTrigger.create(` count stays exactly 1."
  - "The inner scale needs its own persistent node and marker. The spec gives image.unmask a wrapper `clip-path` and an inner `scale`, so `data-card-image-inner` (the wrapper: clip-path + the hover scale) and a new `data-card-image-content` (the always-mounted inner: the unmask's `1.15 -> 1`) are two elements. `IMAGE_UNMASK_INNER_ATTR` is the extra constant that keeps the selector and the leaf from drifting."
  - "The probe strips a CSS file's block comments with a regex, not the whole-line filter. A CSS block comment's continuation lines carry no code, so the whole-line filter would have counted the `background-size` mention in the explanatory comment as a use of the property and turned the preserved-absence clause RED on a correct tree — the same mechanism `phase-06-contact.ts`'s own `--ease-ui` clause uses."
  - "The highlight's transform is a stylesheet rule and is not inert: the engine writes each tile's `transform` on the `[data-tile-slot]` wrapper, not on the `data-slot=\"skill-tile\"` root, so the matching tile's computed transform reads `matrix(1.06, 0, 0, 1.06, 0, -4)` with an empty inline `style.transform` (M-5c)."
metrics:
  duration: "~150 min"
  completed: 2026-10-19
  tasks: 3
  files: 14
status: complete
actuals:
  tokens: 18388
  tasks: 3
  commits: 3
plan_head_before: 1ca75795ef6f3f314a2258b71c126de93dc31756
plan_head_after: 287a5377b3e06b052b849f008e089de0ef64bad4
---

# Phase 8 Plan 03: The Owed Micro-Interaction Sweep Summary

The owed half of the 16-item sweep closed: the link underline's `scaleX(0 → 1)` reveal on an
enumerated four-file carrier set, the project image's in-view `clip-path` unmask riding the section's
**existing** trigger on a **persistent** marker, the image element's `600ms` duration split, the
category pill's cream `2px` outline ring with its `−4px` lift and `1.06` scale written by the same
effect that writes the `0.4` dim, and the tile label's `0.72 → 1` hover opacity — five rows, four of
them CSS, each asserted against its spec row, with the suite green at **31** probes and the charged
byte line byte-identical to the phase-start baseline.

## What was built

### Task 1 — the stylesheet and its constants (3 files, one commit `b0813aa`)

**`src/globals.css`** — the 15 Phase 8 §3a variables appended to the `@theme inline` block
(`--link-underline-*`, `--image-hover-*`, `--image-unmask-*`, `--tile-highlight-*`,
`--tile-label-hover-*`), with the comment recording which of them are consumed and which are the
declared-but-unconsumed twins of the `IMAGE_UNMASK` constants. Then the phase's base blocks, placed
**before** the reduced-motion belt: a capability-first `@media (hover: hover) and (pointer: fine)`
block carrying the `scaleX` underline (`[data-link-underline]`, its `::after` at
`1.5px`/`4px`/`300ms`/`entrance` with `pointer-events: none`, and the `:hover` end state) and the
tile label's opacity transition; a plain (no media query) block carrying the highlight's
`outline: var(--tile-highlight-ring) solid var(--primary)` rule and the tile's two-property
transition; and one three-condition capability-first reduced block for the hover rows. Inside the
belt: `[data-tile-highlight='true'] { transform: none }`, its `outline-color`, and
`[data-slot='skill-tile'] { transition-duration: var(--micro-hover-duration-reduced) }`. The shipped
Phase 6 `[data-card-image-inner]` rule's duration moved from `--card-hover-duration` (250ms) to
`--image-hover-duration` (600ms).

**`projects-constants.ts`** — `LINK_UNDERLINE` (the spec's `1.5` / `4` / `0.3` / `entrance`, with
the `backgroundSize` field deliberately not carried), `IMAGE_UNMASK` and its **four spread sources**
(`IMAGE_UNMASK_WRAPPER_FROM`/`_TO`, `IMAGE_UNMASK_INNER_FROM`/`_TO`), `IMAGE_HOVER`,
`IMAGE_UNMASK_TARGET_ATTR` and `IMAGE_UNMASK_INNER_ATTR`. Runtime-import-free.

**`skills-constants.ts`** — `TILE_HIGHLIGHT` (with `dimOpacity` re-exported from the shipped
`TILE_DIM_OPACITY`, never a second literal), `TILE_HIGHLIGHT_ATTR`, `TILE_HOVER_LABEL_OPACITY`,
`TILE_HOVER_DURATION_S` and `TILE_LABEL_ATTR`.

### Task 2 — the two JS-bearing rows (4 files, one commit `f3edff4`)

**`project-image-slot.tsx`** — `data-card-image-inner` moved onto the outer wrapper that survives
both states, with a new always-mounted inner node (`data-card-image-content`) holding the placeholder
and the `next/image`; `data-card-image` stays on the placeholder, whose `aria-hidden` and tint are
unchanged. `addImageUnmask(timeline, root)` assembles `wrapperVars` / `innerVars` above its two
`fromTo` calls from the four spread sources, so no literal `clipPath` / `scale` key reaches a call.

**`project-stack.tsx`** — `addImageUnmask(timeline, root)` called inside the existing `onEnter`,
after the card loop. No `ScrollTrigger.create(` was added.

**`gravity-box.tsx`** — the `[activeCategoryId]` effect now computes `matching` once and writes both
the shipped raw `style.opacity` and `node.setAttribute(TILE_HIGHLIGHT_ATTR, String(matching))`. No
count branch, no early return, no body removal.

**`skill-tile.tsx`** — both label branches spread `LABEL_ATTR` (`{ [TILE_LABEL_ATTR]: '' }`); the
resting `--tile-label-opacity` is untouched.

`category-pills.tsx` needed **no change at all**: the `onSelect` path already toggles
`activeCategoryId`, and the highlight's state is written on the tile roots by the leaf, so the
`Badge asChild` + `aria-pressed`/`aria-controls`/`onClick`/`min-h-[var(--touch-target)]` shape stays
byte-compatible and `phase-05-a11y`'s pill clauses stay green unamended.

### Task 3 — the carriers, the probe and the M-5 read (7 files, one commit `287a537`)

**The four carriers** — `data-link-underline` on the hero socials, the contact actions row's outline
anchors, the back-to-top link and the project card arrow's `<a>` branch, each with a whole-line
comment naming it as one of the enumerated carriers and recording the set's boundary (the nav items
keep Phase 7's underline; the email link keeps Phase 6's border-bottom; the contact CV `<button>` and
the card arrow's `<span>` branch are not text links).

**`scripts/probe/phase-08-micro.ts`** — ten clause groups: the 16-id set equality and the 11/4/1
ledger, each owed row's constants captured out of the spec's own strings, the preserved
`backgroundSize` absence, the three-way `--link-underline-ease` equality (plus `--ease-ui`
unamended), the four carriers by file, the unmask's zero new triggers, the single highlight write
site, the persistent inner marker, the runner's append-not-replace check, and both section trigger
budgets. It prints a summary line and is registered once in `run.cjs` (**30 → 31**).

**`08-RENDERED-EVIDENCE.md`** — M-5a … M-5d on port 3903 against a production build.

## Verification

Every `<verify>` block was run for real, in order.

| Command | Result |
|---|---|
| `rm -rf .next && npx tsc --noEmit && npm run lint` (all three tasks) | exit 0; no `TS####`, no eslint error |
| the source-shape `node -e` (Task 1) | `micro source clauses green` after the one corrected clause (see deviation 1) |
| `npm run build` + the built-output `node -e` (Task 1) | exit 0; `micro built-output clauses green` |
| the byte-line `node -e` (Task 1) | `30 probes green … phase-03-budget total 61378 ceiling 61440 headroom 62` |
| the source-shape `node -e` (Task 2) | `micro JS clauses green` after two corrected clauses (deviations 5, 6) |
| `npm run build` + the byte-line `node -e` (Task 2) | `30 probes green … 61378 / 61440 / 62` |
| the source-shape `node -e` (Task 3) | `micro target clauses green` |
| the byte-line `node -e` (Task 3) | `31 probes green including cursor-ok, handoff-ok and micro-ok … 61378 / 61440 / 62` |
| the evidence-file `node -e` (Task 3) | `the micro evidence file carries M-5a … M-5b … M-5c … M-5d …` |
| final canonical chain | `rm -rf .next && tsc && lint && build && tsc -p probe && probe` — `✓ all 31 probes passed`, byte line unmoved |

**Byte line: baseline vs observed — identical.** `08-budget-baseline.txt` holds
`phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` and the same line prints after
all three tasks. Every file this plan touched is outside the three charged paths
(`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx`), and
`src/lib/motion/tokens.ts` gained nothing — so a move would have meant the routing rule was broken.

**The ledger closes at 11 + 4 + 1 = 16.** `phase-08-micro` prints
`ids 16 ledger 11/4/1 owed ["link.underline.reveal","image.unmask","image.hover","skillPill.highlight"] outOfScope ["email.copy"]`.
`email.copy` is asserted to have **no** implementation site (no file under `src/` reaches a clipboard
API) — POLISH-04 is a v2 requirement and was deliberately not built.

**The M-5 rendered read (port 3903, production build, Chromium 1440×900).**

| Read | Observed |
|---|---|
| M-5a `[data-link-underline]` / `[data-card-image-inner]` / `[data-slot="skill-tile"]` / `[data-tile-label]` | **8** / **4** / **27** / **27**; `(hover: hover) and (pointer: fine)` reads `true` |
| M-5b `::after` transform before → after hover | `matrix(0, 0, 0, 1, 0, 0)` → `matrix(1, 0, 0, 1, 0, 0)`; `transition-duration 0.3s`, `height 1.5px`, `pointer-events none` |
| M-5c matching / non-matching tiles after a pill press | **5** / **22**; matching `outline-width 2px`, `outline-style solid`, `outline-color` **equal** to the resolved `--primary`, `opacity 1`, `transform matrix(1.06, 0, 0, 1.06, 0, -4)`; non-matching `opacity 0.4` |
| M-5c `?debug=1` `bodies` before / after | **`bodies 27`** / **`bodies 27`** |
| M-5d slot `clip-path` / `transition-duration` after the reveal trigger | `inset(0px)` (inline `style.clipPath` = `inset(0px)`) / **`0.6s`**; `[data-card-image-content]` count **4** |
| page errors | `errors: []` |

**Mutants — every new clause shown RED against a mutant before it was trusted.** Each line is the
observed message.

Task 2's source clauses:

| Mutant | Observed |
|---|---|
| the inner marker moved inside the `showPlaceholder` branch | `src/components/projects/project-image-slot.tsx still places the inner marker inside the showPlaceholder branch - it must survive a loaded image (conflict #24)` |
| a `length === 0` branch added to the highlight write | `src/components/skills/gravity-box.tsx carries length === in the highlight path - the write visits all 27 tiles with no count branch and removes no body` |
| the label spread dropped from **both** branches | `src/components/skills/skill-tile.tsx does not carry the label attribute on both label branches` |
| the label spread dropped from the label-only branch | same message |
| a literal `clipPath:` key inside a `fromTo` call | `src/components/projects/project-image-slot.tsx carries a literal clipPath: key inside a call - every unmask var is hoisted and spread` |
| `setAttribute(TILE_HIGHLIGHT_ATTR, …)` removed | `src/components/skills/gravity-box.tsx does not set the highlight attribute on the tile root` |
| a second `ScrollTrigger.create(` in the section | `the projects section no longer carries exactly one ScrollTrigger.create( - the unmask must ride the existing trigger` |

`phase-08-micro`'s clauses:

| Mutant | Observed |
|---|---|
| `LINK_UNDERLINE.thicknessPx` 1.5 → 2 | `LINK_UNDERLINE.thicknessPx is 2, not the spec's 1.5` |
| `IMAGE_HOVER.durationS` 0.6 → 0.25 | `IMAGE_HOVER.durationS is 0.25, not the spec's 0.6` |
| `--link-underline-ease` drifted | `src/globals.css's --link-underline-ease is "cubic-bezier(0.4, 0, 0.2, 1)", not EASES.entrance.css "cubic-bezier(0.16, 1, 0.3, 1)"` |
| a fifth file given `data-link-underline` | `src/components/sections/back-to-top.tsx carries 2 data-link-underline attributes, expected exactly one` |
| `background-size: 0% 1.5px;` added as a real declaration | `backgroundSize appears in src/globals.css — the grep-verified absence is preserved (conflict #1)` |
| `--ease-ui` drifted | `src/globals.css's --ease-ui is "cubic-bezier(0.33, 0.9, 0.68, 1)", not EASES.ui.css "cubic-bezier(0.33, 1, 0.68, 1)" — the Phase 6 mirror has drifted` |
| a second `ScrollTrigger.create(` in the projects section | `the projects section carries 2 ScrollTrigger.create( calls across src/components/projects/ + src/components/sections/projects.tsx, expected exactly 1 — image.unmask creates no trigger (C10)` |

**Clauses with no available mutant, recorded as such.** The ledger clause (group 1) is a
self-consistency check between the probe's declared `MICRO_IDS` / `OWED_IDS` / `OUT_OF_SCOPE_IDS` and
the spec's own `microInteractions[].id` read at run time — there is no wrong-tree mutant for it,
because the spec is read rather than transcribed. The label-attribute clause lives in **Task 2's**
source clause, not in the probe: `phase-08-micro`'s ten declared groups do not include one, and the
plan assigns the property to Task 2's `<behavior>` block (mutants 3 and 4 above).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 — Bug] Task 1's shadow clause was RED on the untouched tree**
- **Found during:** Task 1
- **Issue:** The clause reads `if (pj.indexOf('--shadow-') !== -1 || sk.indexOf('--shadow-') !== -1)`,
  but `projects-constants.ts:66` already ships
  `PROJECT_CARD_SHADOW_CLASS = 'lg:shadow-[var(--shadow-project-card)]'` — Phase 6's own token. The
  raw form measures 1 before this plan touches anything, so the clause could never pass.
- **Fix:** The check is scoped to the two **new** constant blocks (`LINK_UNDERLINE` onward in the
  projects module, `TILE_HIGHLIGHT` onward in the skills module). The property is unchanged and now
  correctly stated: this plan's new constants introduce no shadow token, while the shipped
  `PROJECT_CARD_SHADOW_CLASS` is untouched.
- **Files modified:** none (the command form only)
- **Commit:** `b0813aa`

**2. [Rule 1 — Bug] The plan's placement of the image duration split loses the cascade**
- **Found during:** Task 1
- **Issue:** The plan puts `[data-card-image-inner] { transition: transform var(--image-hover-duration) … }`
  in a base block **before** the reduced-motion belt. The shipped Phase 6 rule that sets the same
  `transition` shorthand at the same specificity sits at `globals.css:596` — **after** the belt — so
  the earlier rule never applies and the image would keep `card.hover`'s 250ms.
- **Fix:** The duration is changed **in the existing rule** (one home, not two), with the split
  recorded in a whole-line comment above it. The phase's new pre-belt hover block carries the
  underline and the tile-label rules only.
- **Files modified:** `src/globals.css`
- **Commit:** `b0813aa`

**3. [Rule 3 — Blocking] The unmask's timeline lives in a file the plan does not list**
- **Found during:** Task 2
- **Issue:** The unmask's two tweens must be added to the timeline `project-stack.tsx`'s `onEnter`
  already builds, and that timeline cannot be passed down as a prop: `ProjectCard` is a Server
  Component and `ProjectImageSlot` is its client leaf. The plan's `files_modified` omits
  `project-stack.tsx`, so the change had nowhere else to go.
- **Fix:** `project-image-slot.tsx` exports `addImageUnmask(timeline, root)` (which is what makes the
  four `IMAGE_UNMASK_*` spread sources reachable, as the probe requires) and
  `project-stack.tsx`'s `onEnter` calls it once, after the card loop. No `ScrollTrigger.create(` was
  added; the section's count stays exactly 1 and `phase-06-projects.ts` stays green unamended.
- **Files modified:** `src/components/projects/project-stack.tsx`
- **Commit:** `f3edff4`

**4. [Rule 1 — Bug] The hero socials would have carried two underlines**
- **Found during:** Task 3
- **Issue:** The plan says "Change no class, no size, no text and no handler in any of the four
  files", but the same plan's acceptance criterion is "no element carries two underlines". The hero
  socials shipped `hover:underline hover:underline-offset-4` from Phase 4, so leaving them would
  paint a native line at the text **and** the row's `::after` reveal 4px below it.
- **Fix:** The two utilities are removed and the `::after` rule is the element's single underline;
  the reasoning is recorded in the whole-line comment at the call site. No probe pins those
  utilities (`grep` over `scripts/probe/` finds none), and no size, text or handler changed.
- **Files modified:** `src/components/sections/hero.tsx`
- **Commit:** `287a537`

**5. [Rule 1 — Bug] Task 2's persistent-marker clause could not fire**
- **Found during:** Task 2
- **Issue:** The clause compares `indexOf('IMAGE_UNMASK_TARGET_ATTR')` with
  `indexOf('showPlaceholder ?')`, but the same constant is named by `addImageUnmask`, which sits
  **above** the component — so the first occurrence always precedes the branch and moving the marker
  into the `showPlaceholder` branch left the clause green (verified: mutant M1 stayed green).
- **Fix:** The comparison uses `lastIndexOf` (the JSX carrier, since the helper precedes it) plus a
  `count(...) >= 2` presence check, so the clause goes RED when the marker moves into the branch.
  Re-verified against the same mutant.
- **Files modified:** none (the command form only)
- **Commit:** `f3edff4`

**6. [Rule 1 — Bug] Task 2's label-attribute clause was a bare presence check**
- **Found during:** Task 2
- **Issue:** `st.indexOf('TILE_LABEL_ATTR') === -1` is satisfied by the module's own import line, so
  dropping the spread from both label branches left the clause green (verified: mutant M3 stayed
  green).
- **Fix:** The clause counts the two `{...LABEL_ATTR}` spreads (`!== 2` fails), which goes RED for
  both the "both branches" and the "label-only branch" mutants. Re-verified.
- **Files modified:** none (the command form only)
- **Commit:** `f3edff4`

**7. [Rule 2 — Missing critical functionality] The unmask's inner scale needed its own persistent node**
- **Found during:** Task 1
- **Issue:** The spec gives `image.unmask` a wrapper `clip-path` **and** an inner `scale 1.15 -> 1`,
  and conflict #24 requires both targets to survive a loaded image. A single marker cannot address
  two nodes, and the placeholder (the only inner node that existed) unmounts on `onLoad`.
- **Fix:** A new always-mounted inner node carrying `IMAGE_UNMASK_INNER_ATTR`
  (`data-card-image-content`) holds the placeholder and the `next/image`; `data-card-image-inner`
  stays on the wrapper. Both are persistent, and M-5d reads all four slots and four inner nodes in
  the shipped state.
- **Files modified:** `src/components/projects/projects-constants.ts`,
  `src/components/projects/project-image-slot.tsx`
- **Commit:** `b0813aa`, `f3edff4`

**8. [Rule 1 — Bug] The probe's `background-size` absence clause would have been RED on a correct tree**
- **Found during:** Task 3
- **Issue:** A CSS block comment's continuation lines carry no code, so the probe's whole-line comment
  filter would have counted the `background-size` mention in the stylesheet's explanatory comment as
  a **use** of the property — turning the preserved-absence clause red on a tree that uses it nowhere.
- **Fix:** The probe strips a `.css` file's block comments with a regex and keeps the whole-line
  filter for `.ts`/`.tsx` — the mechanism `phase-06-contact.ts`'s own `--ease-ui` clause uses, and the
  same one the plan's Task 1 source clause uses. Mutant X5 (`background-size: 0% 1.5px;` added as a
  real declaration) goes RED as intended.
- **Files modified:** `scripts/probe/phase-08-micro.ts`
- **Commit:** `287a537`

### Out-of-scope discoveries

None. Nothing was added to `deferred-items.md`.

### Recorded, not fixed

**The `WINDOWS.md` ledger could not be appended.** `gsd_run` is **absent** in this environment, so
`gsd_run windows append` is unavailable and the deviations above are recorded in this SUMMARY
instead. The plan's own `files_modified` does not list `.planning/WINDOWS.md` (the entry-18 closure
it names is a phase-level artifact owned by a later plan), so nothing this plan owns is left
unrecorded.

## Auth gates

None — no authentication surface was touched, no CLI required a login, and no package was installed
(`package.json` and `pnpm-lock.yaml` are byte-untouched, `src/components/ui/` is byte-untouched,
`docs/CONVENTIONS.md` is byte-untouched and `src/lib/motion/tokens.ts` gained nothing).

## Known Stubs

None. No placeholder, TODO, FIXME, hardcoded-empty value or unwired component was introduced. Two
recorded divergences are deliberately **not** stubs, and each is asserted as a divergence:

1. **Five §3a variables are declared but unconsumed** — `--image-hover-scale` (the spec's value;
   `--project-card-hover-image-scale` remains the transform's shared source, because a second `1.04`
   rule would double-apply), `--image-unmask-duration`, `--image-unmask-inner-duration` and
   `--image-unmask-inner-scale` (the `IMAGE_UNMASK` constants are their real home). Tailwind
   tree-shakes them out of the emitted stylesheet and the built-output clause deliberately requires
   only the consumed ones.
2. **`--tile-highlight-lift` / `--tile-highlight-scale` are consumed by the stylesheet, and the
   highlight's `transform` is a stylesheet rule that the engine does not fight**: the engine writes
   each tile's transform on the `[data-tile-slot]` wrapper, so the matching tile's computed transform
   is the highlight's (measured, M-5c). No `!important` and no second `scale(` write site was added
   to the leaf, which `phase-05-pile.ts`'s exactly-one-`scale(` clause requires.

## Threat Flags

None. Every file this plan touched was already in the plan's `<threat_model>` register: the
underline's `::after` carries `pointer-events: none` and is asserted so (T-08-15); the highlight's
write is a state attribute on existing nodes with no count branch, no node creation and no body
removal, and the M-5c read confirms `bodies 27` before and after (T-08-16); the persistent inner
marker means the unmask's and the hover's target exists in both the placeholder and the loaded state
(T-08-17); only the four hoisted `IMAGE_UNMASK_*` spread sources reach the tweens (T-08-18); the tile
label's change is paint-only on an `aria-hidden`, unfocusable tile, with the visually hidden list
still the accessible carrier (T-08-19). No new endpoint, auth path, file-access pattern or schema
change was introduced, and no dependency was installed (T-08-SC).

## Files

**Created (1)** — `scripts/probe/phase-08-micro.ts`

**Modified (13)** — `src/globals.css`, `src/components/projects/projects-constants.ts`,
`src/components/skills/skills-constants.ts`, `src/components/projects/project-image-slot.tsx`,
`src/components/projects/project-stack.tsx`, `src/components/skills/gravity-box.tsx`,
`src/components/skills/skill-tile.tsx`, `src/components/sections/hero.tsx`,
`src/components/sections/contact.tsx`, `src/components/sections/back-to-top.tsx`,
`src/components/projects/card-arrow.tsx`, `scripts/probe/run.cjs`,
`.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md`

**Byte-untouched, asserted** — `src/components/skills/category-pills.tsx` (no change was needed: the
highlight's state is written on the tile roots, so the pill's `Badge asChild` + `aria-pressed` /
`aria-controls` / `onClick` / `min-h-[var(--touch-target)]` shape is byte-compatible),
`src/components/ui/` (`git diff --stat` empty), `docs/CONVENTIONS.md`, `src/lib/motion/tokens.ts`,
`docs/mockup-spec.json`, `package.json` / `pnpm-lock.yaml`, and every HOLD probe.

## Self-Check: PASSED

Every created file was found on disk and all three task commits are ancestors of `HEAD`:

- FOUND: `scripts/probe/phase-08-micro.ts`
- FOUND: `b0813aa` (Task 1)
- FOUND: `f3edff4` (Task 2)
- FOUND: `287a537` (Task 3)
