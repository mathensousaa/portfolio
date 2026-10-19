---
phase: 07-header-i18n-metadata
plan: 04
subsystem: ui
tags:
  [
    header,
    nav,
    indicator,
    magnetic,
    cv-download,
    typography,
    permit-accounting,
    probes,
  ]

# Dependency graph
requires:
  - phase: 07-header-i18n-metadata
    provides: the one shared header node, the dock's always-mounted contents and the six `data-nav-item` carriers (07-01); the `data-dock-state` writer, the six observers and the progress write (07-02); the labelled language toggle and the message sweep (07-03)
  - phase: 06-projetos-experi-ncia-contato
    provides: the `--tertiary` permit list, the `data-nav-item` carrier discipline and the `useCvDownload()` hook whose `cvConfig` this plan reads
  - phase: 04-hero-v2-sobre
    provides: the `matchMedia` capability-gate shape (`hero-pointer-overlay.tsx`), the raw `transform` write precedent and the `--pad-btn-x` token
provides:
  - the nav pill at the spec's own geometry — a 4-item `<ul>` of real anchors at 92/88/108/138 derived from `NAV_ITEMS[].width`
  - the ink sliding indicator, gated on a post-hydration `mounted` flag AND the `md+` capability read so it is absent from both prerendered documents
  - the token-driven, capability-gated item hover (a 1px `currentColor` underline plus a −1px label lift)
  - the CV affordance as a real `<a href download>` composing the exported `tertiary` variant, mounted as a sibling of the morphing nav node
  - `src/components/magnetic-button.tsx` — the section-local magnet, registry-keyed, gated, and rendering no field visual
  - `phase-07-header.ts`'s five new clause groups (the nav geometry, the indicator, the item hover and gate, the magnet, and the permit/typography/carrier group)
affects: [07-05, 08]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 19318
  tasks: 3
  commits: 3
  plan_head_before: 411b515e9c944d6500be951d252e48a156158459
  plan_head_after: d68872f5ce8561c1a61eee66f7507f425c7435f3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A two-part render gate for an element that must not exist in the prerendered document: a post-hydration `mounted` flag AND a capability read, because the capability hook is false during SSR"
    - "A behaviour-gated wrapper: the DOM node always mounts (it is a selector carrier) while only its pointer behaviour is conditional"
    - "One geometry derivation feeding both an item's box width and the indicator's `translateX`/`width` targets"
    - "A four-way ease mirror asserted equal in four places and asserted DISTINCT from `--ease-ui`"
    - "A composed primitive variant neutralised by merge-last utilities rather than forked"

key-files:
  created:
    - src/components/magnetic-button.tsx
  modified:
    - src/components/sections/header-constants.ts
    - src/components/sections/navbar.tsx
    - src/components/sections/navbar-link.tsx
    - src/components/sections/header.tsx
    - src/components/download-cv-button.tsx
    - src/components/ui/logo.tsx
    - src/globals.css
    - scripts/probe/phase-07-header.ts
    - .planning/phases/07-header-i18n-metadata/07-04-PLAN.md

key-decisions:
  - "The indicator's existence is a two-part gate. `useIsMobile()` seeds `undefined` and returns `!!isMobile`, so it is `false` during SSR — a `!isMobile` condition alone would have rendered the indicator into both prerendered documents, contradicting A2/R-2 and the built-output clause. A `mounted` flag flipped in a `useEffect` is what keeps it out, and the client's first render also has `mounted` false, so there is no hydration mismatch."
  - "The magnet wrapper always mounts and only its behaviour is gated. It is the `data-cv-top` carrier that the docked-hide rule and both built-output clauses read out of the prerendered documents; an SSR pass has no viewport and no media state, so a conditionally-mounted wrapper would leave the attribute absent and the docked rule with nothing to hide. `magnetic.button.fallback.reducedMotion` ('no magnet') is read as a statement about behaviour, not about the DOM node."
  - "The `<ul>` is `relative` so it paints above the absolutely-positioned indicator by DOM order, with no `z-` utility — the UI-SPEC's 'z-0-equivalent by DOM order'."
  - "The magnet is created in Task 1, because `header.tsx`'s mandated sibling mount cannot resolve for `tsc`/`build` without the module. Recorded as a Rule 3 blocking deviation."
  - "The item hover's reduced-motion override lives inside the existing belt block (the underline's colour survives at the reduced duration while the `scaleX` reveal and the −1px lift are dropped), because `phase-03-raf.ts` asserts the belt's media-query head exactly once."
  - "The CV affordance is a real anchor with the hook read for `cvConfig` only. `useCvDownload()`'s own `downloadCv` builds and clicks a temporary anchor, so layering it would start two downloads."
  - "Task 2's built-output clause scoped its `target` check to the CV anchor. A document-wide `target=\"_blank\"` check can never pass on this tree: the hero socials and the project cards carry seven of them, all Phase 4/6 surfaces this plan does not touch."

patterns-established:
  - "A selector carrier that must survive into the prerendered document is always mounted, and only its behaviour is conditional"
  - "A mirrored CSS value is asserted equal to its sources AND asserted distinct from the sibling token it could be collapsed into"

requirements-completed: [HEADER-01]

coverage:
  - id: D1
    description: "The nav is a 4-item `<ul>` of real anchors at the spec's own widths: one map site over `NAV_ITEMS`, no length conditional, no empty-state copy, `height: var(--nav-item-height)` (44px), `width` from `NAV_ITEM_WIDTHS` at `md+` (`flex-none`) and `width: auto` with `padding: 0 var(--nav-item-padding-x)` below, `NAV_ITEM_COUNT === 4` and equal to `NAV_ITEMS.length`"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: widths [92,88,108,138] count 4, one map site, no length conditional, no whitespace-nowrap, no hardcoded 438)"
        status: pass
      - kind: other
        ref: "built-output clause over .next/server/app/{en,pt-BR}.html — four `data-nav-link` anchors at `#top`/`#skills`/`#projetos`/`#experiencia` and the locale-resolved landmark name"
        status: pass
    human_judgment: false
  - id: D2
    description: "The sliding indicator: one absolutely-positioned `aria-hidden` element inside the pill, `height: var(--nav-item-height)`, `background: var(--primary-foreground)`, `--radius-pill`, its `width`/`translateX` derived from `NAV_ITEM_WIDTHS`, transitioning transform+width at `var(--nav-indicator-duration)` (350ms) on `var(--nav-indicator-ease)`"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: indicator rest 0, durationS 0.35, ease cubic-bezier(0.2, 0.8, 0.2, 1) equal in four places and distinct from --ease-ui)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The indicator does NOT EXIST below `md` and is ABSENT from both prerendered documents: its render condition is `mounted && !isMobile`, and the built-output clause asserts `data-nav-indicator` appears in neither locale document"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: indicatorInPrerender false, the mounted flag declared and read, `useIsMobile()` present)"
        status: pass
      - kind: other
        ref: "built-output clause over .next/server/app/{en,pt-BR}.html — zero `data-nav-indicator` occurrences"
        status: pass
    human_judgment: false
  - id: D4
    description: "Hover sets the indicator to the hovered item and `mouseleave` returns it to `NAV_INDICATOR_REST_INDEX` (0); the item hover is the spec's row verbatim (a 1px `currentColor` underline scaling from the left plus a −1px label lift, 220ms) and is attached only when `NAV_HOVER_QUERY` matches"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: hover {durationMs:220,underlineHeightPx:1,labelLiftPx:-1} deep-equal to the spec row read at run time; the matchMedia gate, origin-left/scale-x-0/currentColor and both hover tokens present)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The CV affordance is a real `<a href download>` composing `buttonVariants({ variant: 'tertiary' })` through `cn`, reading `cvConfig` from the hook, with no layered `onClick`, no `target`, no disabled state and no spinner — so it works with no JavaScript and starts exactly one download"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: tertiaryVariantSites 1, dockTertiarySites 1; phase-06-contact still reporting its hook clauses)"
        status: pass
      - kind: other
        ref: "built-output clause over .next/server/app/{en,pt-BR}.html — a `download` attribute with a PDF path on an anchor carrying no `target`"
        status: pass
    human_judgment: false
  - id: D6
    description: "The CV affordance is a sibling of the morphing nav node, not a child: `header.tsx` mounts `<MagneticButton><DownloadCvButton /></MagneticButton>` after `<NavBar />`, and the stylesheet hides the labelled form when docked (`[data-dock-state='docked'] [data-cv-top]`) rather than unmounting it"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: header.tsx mounts MagneticButton + DownloadCvButton, flex-wrap, z-70 only; navbar.tsx carries no DownloadCvButton)"
        status: pass
      - kind: other
        ref: "built-output clause — the emitted stylesheet carries a `[data-dock-state] [data-cv-top]` rule and both documents carry `data-cv-top`"
        status: pass
    human_judgment: false
  - id: D7
    description: "The magnet is section-local (`src/components/magnetic-button.tsx`; `src/components/motion/magnetic.tsx` does not exist), reads the provider's reduced-motion hook, opens exactly one `matchMedia`, writes its transform as a raw style write, releases through a GSAP tween reading the registry key `'magnetic'`, removes both pointer listeners, and renders no field visual"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: magnetStrength 0.35, magnetScale 1.03, magnetRelease magnetic, magnetTargets [\"cv-button\"] against the spec's four, charged-dir absent, no border-dashed/rounded-full/<svg)"
        status: pass
    human_judgment: false
  - id: D8
    description: "The pre-contract typography is gone and the `ms` logo declares its own three values: `logo.tsx` writes `LOGO_SIZE_PX`/`LOGO_WEIGHT`/`LOGO_TRACKING` inline with the `font-serif italic` pair and no `text-*` role class; the size/weight/tracking/leading scan over the phase's component files returns zero hits"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: font-serif + italic co-present, the three logo constants read, the banned-typography scan over nine component files clean)"
        status: pass
    human_judgment: false
  - id: D9
    description: "The permit accounting holds and the six carriers survive: `variant='tertiary'` appears exactly once, bare `bg-tertiary` exactly once (in `dock.tsx`) and never in the listed files, zero `ring-tertiary` across the phase, `text-muted-foreground` zero in the `md+` pill branch, and the carrier list deep-equals `phase-04-entrance.ts`'s `CARRIER_FILES` read as text"
    requirement: HEADER-01
    verification:
      - kind: automated_ui
        ref: "npm run probe (phase-07-header: tertiaryVariantSites 1, dockTertiarySites 1, carriers 6; phase-04-entrance unamended and green)"
        status: pass
    human_judgment: false
  - id: D10
    description: "The `md+` pill's width is content-derived at the spec's 438px and the indicator renders after hydration at `md+` with the hover moving it and `mouseleave` returning it to item 0 — all four of which are rendered behaviours, not source facts"
    verification: []
    human_judgment: true
    rationale: "The 438px pill read and the indicator's post-hydration presence/behaviour are rendered reads. 07-01 measured the pill at 563.016px precisely because the CV mount was still inside `<nav>`; this plan moves it, so the 438px read is 07-05's (R-2) and is expected to hold only on this tree. The source clauses prove the derivation and the gate, not the painted width or the slide."

# Metrics
duration: 15 min
completed: 2026-10-19
status: complete
---

# Phase 7 Plan 04: The Top Nav, the Sliding Indicator and the Magnetic CV Affordance Summary

**The nav pill rebuilt at the spec's own geometry — four real anchors at 92/88/108/138 with an ink indicator gated out of the prerendered documents, a capability-gated item hover, a real `<a href download>` CV affordance moved out of the morphing node, and a section-local 35% magnet — enforced by five new clause groups at 28 probes with the byte line unmoved**

## Performance

- **Duration:** 15 min
- **Started:** 2026-10-19T02:32:31Z
- **Completed:** 2026-10-19T02:47:09Z
- **Tasks:** 3
- **Files modified:** 10 (7 source, 2 planning, 1 tooling)

## Accomplishments

- **The pill is the spec's own geometry.** `navbar.tsx` maps `NAV_ITEMS` in one map site — no length conditional, no invented empty-state copy — and `NAV_ITEM_WIDTHS` is *derived* from `NAV_ITEMS[].width`, so the item's `md+` box width and the indicator's `translateX`/`width` targets come from one list and cannot drift. With the CV mount moved out of the node, the pill's width is content-derived at the spec's 426 + 12 = 438px and is never a hardcoded literal.
- **The indicator's existence is conditional, and the gate has two halves.** `useIsMobile()` seeds `undefined` and returns `!!isMobile`, so it is **`false` during SSR** — a `!isMobile` condition alone would have mounted the indicator into both prerendered documents, contradicting A2/R-2 and this plan's own built-output clause. A `mounted` flag flipped in a `useEffect` keeps it out, and because the client's first render also has `mounted` false there is no hydration mismatch. Verified as a measurement, not an assumption: both `.next/server/app/{en,pt-BR}.html` carry **zero** `data-nav-indicator` occurrences, and the probe asserts that fact from the built output.
- **The indicator's bezier is equal in four places and provably distinct from its neighbour.** `NAV_INDICATOR_EASE_CSS` equals `microInteractions[nav.indicator.slide].timing.css`, equals the bezier embedded in `navPill.indicator.transition`, and equals `--nav-indicator-ease`; and `--nav-indicator-ease` is asserted **different** from `--ease-ui` (`cubic-bezier(0.33, 1, 0.68, 1)`), so a future simplification cannot silently collapse the spec's own bezier into the registry member.
- **The CV affordance works with no JavaScript and starts exactly one download.** It is a real `<a href={cvConfig[locale].path} download={cvConfig[locale].filename}>` composing the exported `buttonVariants({ variant: 'tertiary' })` through `cn` — never forking `src/components/ui/button.tsx`, which stays byte-untouched. `useCvDownload()` is read for `cvConfig` **only**: the hook's own `downloadCv` builds and clicks a temporary anchor, so layering it would start two downloads. `src/hooks/use-cv-download.ts` is byte-unchanged and `phase-06-contact`'s clauses stay green.
- **The CV affordance is a sibling of the morphing nav node, and it hides rather than unmounts.** The morph animates the nav's `width`, so a labelled button inside that node would be scaled and clipped by the pill's own transition; the mount therefore lives one level up, wrapped by the magnet, and `[data-dock-state='docked'] [data-cv-top]` sets `opacity: 0; visibility: hidden` so the dock's own icon replaces it. One mount of each control — no duplicated landmark, no duplicated affordance.
- **The magnet is section-local, gated, registry-keyed, and draws nothing.** `src/components/magnetic-button.tsx` is in an **uncharged** directory (D-04) and `src/components/motion/magnetic.tsx` does not exist, so the charged motion layer stays byte-untouched. It opens exactly **one** `matchMedia` (the pointer gate — the reduced-motion reader is the provider's), writes its transform as a raw style write on `pointermove`, releases through `gsap.to` reading `EASES['magnetic'].gsap`, removes both pointer listeners, and renders no dashed circle, no dot and no SVG.
- **The `ms` logo declares its own three values.** `logo.tsx` keeps its project-local-primitive exemption (conflict #1): the three values are written inline from `LOGO_SIZE_PX`/`LOGO_WEIGHT`/`LOGO_TRACKING` with the `font-serif italic` pair, and it takes no `text-*` role class. The pre-contract utilities are gone from all four reworked files, and the size/weight/tracking/leading scan over nine component files returns zero hits.
- **The permit accounting is counted rather than trusted.** `variant="tertiary"` appears **exactly once** (the CV affordance), bare `bg-tertiary` **exactly once** (the dock's icon, permit #4's second state), zero bare `text-tertiary`/`bg-tertiary` in the other nine scoped files, zero `ring-tertiary` anywhere in the phase, and `text-muted-foreground` zero in the `md+` pill branch.
- **The six carriers survive, and the two lists cannot drift.** `phase-07-header.ts`'s carrier list is deep-equal to `phase-04-entrance.ts`'s `CARRIER_FILES` **read as text**, so a carrier that loses the attribute — or a list that is edited on one side only — fails the suite. `phase-04-entrance.ts` itself is unamended.
- **The enforcement surface grew five clause groups and the suite stayed at 28.** No `run.cjs` entry was appended or replaced, and each new group was shown **RED against a mutant** before being trusted (the four observed failures are recorded verbatim below).
- **The byte line did not move.** `phase-03-budget total 61378 ceiling 61440 headroom 62` — identical to the plan's start, and the plan's own `git diff --stat` over the six charged paths is empty. The baseline in `07-budget-baseline.txt` reads `61355 / 61440 / 85`, so the plan consumed 23 bytes of the 85-byte headroom (all of it 07-01's `anchors` amendment) and none of its own.

## Task Commits

Each task was committed atomically:

1. **Task 1: The pill, the sliding indicator and the item states** - `355b761` (feat)
2. **Task 2: The CV affordance as a real anchor with a download attribute** - `9ef8ecb` (feat)
3. **Task 3: The top nav's enforcement surface** - `d68872f` (test)

**Plan metadata:** `(this commit)` (docs: complete plan)

## Files Created/Modified

- `src/components/magnetic-button.tsx` — the section-local magnet: one `matchMedia`, a raw `pointermove` style write, a registry-keyed GSAP release, an always-mounted `data-cv-top` wrapper
- `src/components/sections/header-constants.ts` — the indicator/hover/logo/magnet constants, the magnet's `MAGNET_TARGETS` scope record, and the three DOM contract attribute names
- `src/components/sections/navbar.tsx` — the pill: the `aria-hidden` indicator derived from `NAV_ITEM_WIDTHS` and gated on `mounted && !isMobile`, one map site, the hover/leave indicator report, and no CV mount
- `src/components/sections/navbar-link.tsx` — `data-nav-link`, `aria-current`, `text-eyebrow`, the `NAV_HOVER_QUERY` gate, the token-driven underline and label lift, with 07-01's anchor handler byte-unchanged
- `src/components/sections/header.tsx` — `<MagneticButton><DownloadCvButton /></MagneticButton>` as a sibling of `<NavBar />`, the row kept `flex-wrap`/`justify-between`, `z-70` kept as its only `z-` utility
- `src/components/download-cv-button.tsx` — the real `<a href download>` composing `buttonVariants({ variant: 'tertiary' })`
- `src/components/ui/logo.tsx` — its own three inline values plus the `font-serif italic` pair, no `text-*` role class
- `src/globals.css` — the seven nav/indicator/hover/CV variables plus the four magnet variables, the `[data-dock-state='docked'] [data-cv-top]` rule, and the hover's reduced-motion override inside the one belt
- `scripts/probe/phase-07-header.ts` — five new clause groups (the nav geometry, the indicator, the item hover and gate, the magnet, the permit/typography/carrier group)
- `.planning/phases/07-header-i18n-metadata/07-04-PLAN.md` — Task 2's built-output clause scoped to the CV anchor

## Decisions Made

- **The indicator's existence is a two-part gate, not a defensive extra.** The capability read is `false` during SSR, so the `mounted` flag is the load-bearing half; without it the indicator would be in both prerendered documents and the plan's own built-output clause would be permanently RED on correct code.
- **The magnet wrapper always mounts.** It is the `data-cv-top` carrier the docked-hide rule and both built-output clauses read out of the prerendered documents; an SSR pass has no viewport and no media state, so a conditionally-mounted wrapper would leave the attribute absent and the rule with nothing to hide. `magnetic.button.fallback.reducedMotion` ("no magnet") is read as a statement about behaviour.
- **The `<ul>` is `relative`, with no `z-` utility.** A positioned sibling that follows the absolutely-positioned indicator in DOM order paints above it — the UI-SPEC's own "z-0-equivalent by DOM order".
- **The magnet leaf is created in Task 1.** `header.tsx`'s mandated sibling mount cannot resolve for `tsc`/`build` without the module, and Task 1's own verify requires both green. Recorded as a Rule 3 blocking deviation.
- **The hover's reduced-motion override lives inside the existing belt block.** `phase-03-raf.ts` asserts the belt's media-query head exactly once, so no second head may be added; the underline's colour change survives at `var(--micro-hover-duration-reduced)` while the `scaleX` reveal and the −1px lift are dropped.
- **The magnet's CSS transition and its GSAP release coexist by design.** `cvButton.magnet.transition` ("transform 200ms ease-out") is the spec's own row and is carried by `var(--magnet-duration)`/`var(--magnet-ease)`, which smooths the pointer-follow; the release is the registry-keyed GSAP tween, because D-07 gives `magnetic` no `css` member. Two mechanisms, one registry, no coined bezier.
- **Task 2's `target` clause was scoped to the CV anchor.** A document-wide check is unsatisfiable on this tree — the hero socials and the project cards carry seven legitimate `target="_blank"` attributes, all on Phase 4/6 surfaces this plan does not touch.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `magnetic-button.tsx` and its constants were created in Task 1, not Task 2**
- **Found during:** Task 1 (`header.tsx`'s sibling mount)
- **Issue:** Task 1's action mandates `<MagneticButton><DownloadCvButton /></MagneticButton>` in `header.tsx`, and Task 1's own first verify runs `npx tsc --noEmit` and `npm run build` — neither of which can pass while `@/components/magnetic-button` does not resolve. Task 2 is where the plan files the leaf.
- **Fix:** the leaf and the `MAGNET*` constants it reads were written in full in Task 1, so no throwaway stub was ever committed. Task 2 then did its substantive work (the real anchor) and re-verified every magnet clause.
- **Files modified:** `src/components/magnetic-button.tsx` (created), `src/components/sections/header-constants.ts`
- **Verification:** Task 1's `tsc`/`lint`/`build`/built-output/probe chain green; Task 2's magnet source clause and built-output clause green on the same file.
- **Committed in:** `355b761`

**2. [Rule 1 - Bug] Task 2's built-output clause could never pass on a correct tree**
- **Found during:** Task 2's built-output verify (`magnet-prerender-mismatch: en document carries target=_blank`)
- **Issue:** the clause scanned each prerendered document for `target="_blank"` anywhere. The hero's two social links and the project cards' arrow links legitimately carry seven of them (Phase 4/6 surfaces, unchanged by this plan), so the clause was RED on correct code and could not be satisfied without editing files outside the plan.
- **Fix:** the check now extracts the anchor that carries the `download` attribute and asserts **that** anchor carries no `target`. It still fails on the regression it exists to catch — adding `target="_blank"` to the CV affordance — and no longer fails on unrelated links. The plan file carries the corrected form and its `fails_when` and acceptance criterion were reworded to match.
- **Files modified:** `.planning/phases/07-header-i18n-metadata/07-04-PLAN.md`
- **Verification:** the clause passes against the built documents and was shown to be specific to the CV anchor (it names the anchor it read).
- **Committed in:** `9ef8ecb`

**3. [Rule 3 - Blocking] Two Task 3 clause forms and two literal-narrowing type errors were RED on correct code**
- **Found during:** Task 3 (`npx tsc -p tsconfig.probe.json` and the first probe run)
- **Issue:** (a) the nav-geometry clause matched `NAV_ITEMS[].id` against the spec's `sections[].id`, but the nav's ids are `home`/`skills`/`projects`/`experience` while the spec's section ids are `hero`/`sobre`/`skills`/`projetos`/`experiencia`/`contato` — the correct key is the **anchor**, which is what the plan's own wording asks for ("each `NAV_ITEMS[i].href` equals the matching `sections[]` row's `anchor`"). (b) the listener clause counted every `removeEventListener` in the magnet and read 3, because the pointer gate's own `change` removal is the third — the clause now names the two pointer events. (c) two comparisons (`NAV_INDICATOR_REST_INDEX !== 0`, `MAGNET_TARGETS.length === 0`) hit TS2367 because the constants narrow to literal types.
- **Fix:** the geometry clause asserts each nav href matches exactly one of the spec's `sections[].anchor` values; the listener clause asserts the `add`/`remove` pair per event name; the two comparisons go through widened locals. Each new group was then shown RED against the mutant the plan names.
- **Files modified:** `scripts/probe/phase-07-header.ts`
- **Verification:** `npx tsc -p tsconfig.probe.json` clean; the probe prints `header-ok`; all four mandated mutants are RED (recorded below).
- **Committed in:** `d68872f`

---

**Mutants, recorded verbatim (the plan's Task 3 requirement).**

1. `NAV_INDICATOR_EASE_CSS` changed to `--ease-ui`'s bezier → `HEADER-FAIL src/components/sections/header-constants.ts's NAV_INDICATOR_EASE_CSS is cubic-bezier(0.33, 1, 0.68, 1), not microInteractions[nav.indicator.slide].timing.css (cubic-bezier(0.2, 0.8, 0.2, 1))`
2. the `matchMedia` gate dropped from `navbar-link.tsx` → `HEADER-FAIL src/components/sections/navbar-link.tsx does not read NAV_HOVER_QUERY through a matchMedia gate — below md and on touch the underline and the lift must be absent`
3. a `border-dashed` element added to the magnet → `HEADER-FAIL src/components/magnetic-button.tsx renders part of the field visual (border-dashed) — cvButton.magnet.fieldVisual is a spec-board annotation, not a shipped layer (T-7-25)`
4. a second `variant="tertiary"` site added → `HEADER-FAIL variant="tertiary" appears 2 times across the phase's files — permit #4's one name is the top-state CV affordance (T-7-22)`

**Total deviations:** 3 auto-fixed (1 Rule 1 bug, 2 Rule 3 blocking).
**Impact on plan:** All three were necessary. Deviation 1 is a scoping consequence of the plan's own Task 1 verify; deviation 2 was a permanently-RED clause on correct code; deviation 3 covered two clause forms that could not pass as written plus two type errors. No file outside the plan's declared list was touched, and no probe, ceiling or contract was loosened.

## Issues Encountered

- **The composed `tertiary` variant overrides the role's locked weight, and that is recorded rather than smoothed.** `buttonVariants`' base string carries `font-medium`, and the emitted stylesheet places `.font-medium` (offset 44105) **after** the custom `@utility .text-body-compact` (offset 40743), so the CV label renders at 500 where the UI-SPEC's conflict #18 resolves the spec's 600 to the role's locked **400**. The plan mandates composing the variant and forbids forking `button.tsx`; `cn` cannot dedupe `font-medium` against an arbitrary-property override (measured with the project's own extended `twMerge`), and the only weight utilities that would win are the ones the UI-SPEC's own typography grep bans. Recorded as a named residual below rather than fixed by inventing a value or reaching for `!important`.
- **`.next/server/app/*.html` must exist for the probe's built-output half.** The new indicator clause reads the prerendered documents, so a bare `npm run probe` without a build now fails with a clear message rather than silently skipping the assertion. The phase's canonical chain builds before it probes, so the ordering is unchanged.
- **The windows-ledger tool is unavailable in this environment.** Neither `gsd_run` nor `gsd-tools` is on `PATH`, so no row was appended to `.planning/WINDOWS.md`; the two items below are carried in this SUMMARY's `## Known Stubs` instead, which is the same disclosure the ledger exists to produce.

## Known Stubs

| Stub | File | Why it is intentional |
|---|---|---|
| `NAV_INDICATOR_ATTR`, `NAV_LINK_ATTR` and `CV_TOP_ATTR` are declared and not consumed | `src/components/sections/header-constants.ts` | A JSX attribute name has to be written literally, so the markup spells the three names out and the module records the contract — the same shape the dock's four attribute names already use. The probe asserts both the constants and the literals. |
| The CV label's weight is the composed base's `font-medium` (500) rather than `text-body-compact`'s locked 400 | `src/components/download-cv-button.tsx` | A consequence of the mandated `buttonVariants({ variant: 'tertiary' })` composition: `.font-medium` is emitted after the custom `@utility`, and `cn` does not dedupe it against an arbitrary-property override. The plan forbids forking `button.tsx`, and every weight utility that would win is on the UI-SPEC's own banned list. Recorded for the verifier; neutralising it is a contract-level choice, not an executor one. |
| The `md+` pill's 438px width and the indicator's post-hydration slide are unmeasured here | `src/components/sections/navbar.tsx` | Both are rendered reads. 07-01 measured the pill at 563.016px because the CV mount was inside `<nav>`; this plan moves it, so R-2 (07-05) is the carrier and is expected to hold only on this tree. |

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for **07-05**, the phase's remaining rendered reads (R-2, R-3, R-5, R-6, R-7, R-8) and the phase gate. Three hand-off notes: (1) the `md+` pill's 438px read is now unblocked — the CV affordance is a sibling of the nav, so the pill's content width is 426 + 12; (2) `data-nav-indicator` is absent from both prerendered documents by construction, so R-2's read must look **after hydration** at `md+` (and should also confirm its absence at 320px); (3) the magnet's pointer behaviour is gated on `NAV_HOVER_QUERY`, so a rendered read under `reducedMotion: 'reduce'` or at 320px should find the wrapper present and no transform written.
- The byte line sits at **61378** with **62 bytes of headroom** (ceiling 61440); this plan touched no charged path, so it is identical to 07-03's end state.
- `src/components/ui/` diff over this plan's window lists **exactly one** file — `logo.tsx` — with the C9 scoping recorded in the plan's `must_haves`; the other 56 `src/components/ui/` files and `components.json` are byte-untouched.
- `WINDOWS.md` gained no row: the tool is unavailable in this environment and the two disclosed items are carried above.

---

*Phase: 07-header-i18n-metadata*
*Completed: 2026-10-19*

## Self-Check: PASSED

- Every created file named in the frontmatter exists on disk: `src/components/magnetic-button.tsx`.
- `src/components/motion/magnetic.tsx` does **not** exist (D-04's charged-dir clause).
- Every task commit is an ancestor of HEAD: `355b761`, `9ef8ecb`, `d68872f`.
- The plan-level chain re-ran green on the final tree: `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → **28 probes passed**, `phase-03-budget total 61378 ceiling 61440 headroom 62` (baseline `61355 / 61440 / 85`).
- The plan window's charged-path diff is empty (`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx`, `src/hooks/use-cv-download.ts`, `docs/CONVENTIONS.md`, `package.json`), and `git diff --stat` over `src/components/ui` lists exactly one file — `logo.tsx`.
- `data-nav-indicator` is absent from `.next/server/app/en.html` and `.next/server/app/pt-BR.html`; `data-cv-top` is present in both.
