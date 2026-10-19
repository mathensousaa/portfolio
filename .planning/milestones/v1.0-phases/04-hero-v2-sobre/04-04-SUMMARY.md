---
phase: 04-hero-v2-sobre
plan: 04
subsystem: ui
tags:
  [
    react-server-components,
    client-leaf,
    gsap-scrolltrigger,
    scrub,
    lenis,
    next-image,
    next-intl,
    svg-placeholder,
    probe-harness,
    motion-budget,
    dom-attribute-contract,
  ]

# Dependency graph
requires:
  - phase: 04-hero-v2-sobre
    plan: 01
    provides: the flashlight spine (`writeMasks(at?)`, `data-hero-title-box`, `HERO_COLLAPSE_VAR` as an inline-style multiplier), the uncharged `hero-constants.ts` with `SOBRE_REVEAL` / `ENTRANCE` / `HERO_*`, the pre-paint gate, and the 15-probe harness
  - phase: 04-hero-v2-sobre
    plan: 02
    provides: the reconciled `04-UI-SPEC.md` (F4(2)/F4(3) now name the darken mechanism and the SVG placeholder), the 16-probe harness, and the attribute-only DOM-contract idiom
  - phase: 04-hero-v2-sobre
    plan: 03
    provides: the flashlight's `HERO_COLLAPSE_VAR` read and the pointer/breath surface the seam now drives
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the `Reveal` / `SplitReveal` primitives, the one Lenis engine on one `gsap.ticker`, the 5-name ease registry, `usePrefersReducedMotion`, the closed 7-entry import allowlist, the props probe's allowlist and the raf probe's plugin set equality
provides:
  - "`src/components/sections/about.tsx` — the Sobre section: the `01 — sobre` eyebrow as a `<p>`, one `<h2 id=\"sobre-heading\">` with the serif italic accent, four `Reveal` leaves and the lg+-only two-column row"
  - "`src/components/sections/about-portrait.tsx` — the 16/10 token-driven slot, the SVG dashed placeholder triple with its `<text>` label, and `next/image` behind the null check"
  - "`src/components/sections/about-cta.tsx` — the always-present `#experiencia` anchor whose `preventDefault()` runs only when the provider's engine handled the scroll"
  - "`src/components/sections/hero-seam.tsx` — the phase's ONE hero-local scrubbed ScrollTrigger (D-13), with the 6px blur cap (D-14) and the raw `HERO_COLLAPSE_VAR` write"
  - "`useLenis()` and a second context in `src/providers/motion-provider.tsx`; the additive optional `duration` prop on `Reveal`"
  - "`scripts/probe/phase-04-about.ts` + the `about` label appended to `run.cjs` (17 probes)"
  - "the amended `phase-03-primitives.ts` page-surface tuple (`5 / 4 / 1 / 0`)"
  - "the `about.*` chrome block plus `hero.cue` in both message files"
affects: [04-05, 07-header-rework, 08-section-handoff, 08-custom-cursor]

# Actuals (#2632) — pairs with the plan's `estimate` (135000 tokens, confidence low).
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
# Measured over the changed lines of `git diff -U0 <ledger>..HEAD` excluding `.planning/`.
actuals:
  tokens: 10355
  tasks: 3
  commits: 3
  plan_head_before: e8ae1fb9ec79f36d3666f89011bea9c53ac72ef9
  plan_head_after: 9c410d9a8e1c480a9419e5d764832c72e92a012b

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A tween-config value that is a ternary with a template-literal true-branch is hoisted into a named `const` above the config: `phase-03-props.ts` reads a backtick string followed by `:` as an object key, so the ternary shape reports a phantom animated property"
    - "A raw SVG declaration is expressed as a Tailwind arbitrary-property utility (`[stroke-dasharray:var(--x)]`), which is what makes Tailwind v4 emit the `@theme inline` variable for a consumer that is not a class"
    - "A provider-owned engine is surfaced through a second context read (never a module-level mutable), set immediately after construction and nulled in the effect's cleanup so a reduced-motion transition leaves no stale handle"
    - "A scrubbed section-local trigger takes its collapse factor from the ScrollTrigger's own `onUpdate` (`self.progress`) rather than from a self-referenced timeline, which avoids the temporal-dead-zone read during creation"
    - "A darken/scrim child carries its OFF state as a class (`opacity-0`) so no-JS and reduced motion drop it, while the tween owns the only non-zero number"

key-files:
  created:
    - src/components/sections/about.tsx
    - src/components/sections/about-portrait.tsx
    - src/components/sections/about-cta.tsx
    - src/components/sections/hero-seam.tsx
    - scripts/probe/phase-04-about.ts
  modified:
    - src/app/[locale]/page.tsx
    - src/components/sections/hero.tsx
    - src/components/motion/reveal.tsx
    - src/providers/motion-provider.tsx
    - messages/en.json
    - messages/pt-BR.json
    - scripts/probe/phase-03-primitives.ts
    - scripts/probe/run.cjs

key-decisions:
  - "`closest('section[id]')`, not the plan's `closest('section')`: the leaf mounts inside hero.tsx's own inner container (which carries no `id`), so the nearest `section[id]` ancestor is the shell the UI-SPEC requires the transform on — and the one the darken child's `absolute inset-0` resolves against"
  - "The darken child carries `opacity-0` as its off state. The ink colour itself carries no alpha suffix, so `SEAM.darkenTo` stays the only home for 0.35 (F4(2)); the class is what keeps the hero legible with no JS and under reduced motion, where no trigger exists to tween it back to 0"
  - "The portrait slot is a plain `aspect-[var(--sobre-photo-ratio)]` div rather than the Radix `AspectRatio`: that component's only ratio mechanism is a numeric `ratio` prop, which CONVENTIONS (c) forbids, and the UI-SPEC §320px prescribes the token-driven utility. `src/components/ui/` stays byte-untouched"
  - "The blur ternary is hoisted into `const blurFilter` above the tween config, because `phase-03-props.ts` reads the ternary's template literal as an object key. The probe is byte-untouched (critical_notes 3)"
  - "The collapse factor comes from the ScrollTrigger's `onUpdate` (`self.progress`) rather than a self-referenced timeline, so no `onUpdate` can read its own `const` before initialisation"
  - "The CTA's ease is `gsap.parseEase(EASES.handoff.gsap)` — the registry's name, parsed into the function Lenis expects, never a raw ease string"
  - "`hero.cue` was added to both message files so the cue's label is chrome copy rather than a hardcoded literal"
  - "Executed and committed Task 2's files before Task 1's, because the pre-commit hook typechecks the whole tree (see Deviations 1). All three tasks are committed atomically; only the commit order differs from the plan's"

patterns-established:
  - "A scrubbed section-local trigger whose four channels (shell transform/filter, ink scrim, incoming shell) are tweened in parallel from one position, with the fade group strictly first"
  - "A probe whose clause group (d) was shown RED against the plan's mandated mutant (`ScrollTrigger.refresh()` added to the seam) before being trusted"
  - "A spec-derived probe that reads the `sections` / `animations` rows out of `docs/mockup-spec.json` by `find(row => row.id === …)` and compares the message files' copy against them"

requirements-completed: [ABOUT-01, ABOUT-02, ABOUT-03, ABOUT-04]

coverage:
  - id: D1
    description: "Sobre renders the spec's eyebrow `01 — sobre` as a `<p>` (never a heading), one `<h2 id=\"sobre-heading\">` reading `sobre` plus the serif italic accent `mim` in `text-tertiary`, and it owns its own four `Reveal` leaves at `SOBRE_REVEAL.durationS` — so `page.tsx` drops to five split wraps and the page-surface pin is amended, not loosened"
    requirement: ABOUT-01
    verification:
      - kind: unit
        ref: "npm run probe → phase-04-about (about-ok): about {h2:1,reveals:4}; phase-03-primitives demo surface {splitWraps:5,headingWraps:4,eyebrowWraps:1,revealWraps:0}"
        status: pass
      - kind: e2e
        ref: "playwright (dev :3111, Chromium): eyebrow text `01 — sobre`, tag `P`; `#sobre h2` count 1, text `sobre mim`"
        status: pass
    human_judgment: false
  - id: D2
    description: "The portrait slot renders the documented dashed SVG placeholder as its shipped state — 16/10 at `--radius-photo`, `--card` fill, `--border` stroke with `var(--dash-photo)` dasharray and `var(--border-width-hairline)` stroke-width, carrying `[SUA FOTO]` as a text node inside `<text>` — with `next/image` wired behind the null check and `onError` returning to the same node"
    requirement: ABOUT-02
    verification:
      - kind: unit
        ref: "npm run probe → phase-04-about: portrait {image:1,placeholder:3}; next.config.ts declares no images.remotePatterns"
        status: pass
      - kind: e2e
        ref: "playwright: placeholder count 1, `#sobre img` count 0 (avatarUrl is null), computed rect `stroke-dasharray 6px, 6px` / `stroke-width 1px` / `stroke oklch(1 0 0 / 0.1)`, label text `[SUA FOTO]`"
        status: pass
    human_judgment: false
  - id: D3
    description: "Sobre's two paragraphs, its portrait and its CTA each reveal on scroll through the Phase 3 `Reveal` primitive at 0.6s with per-element delays 0 / 0.08 / 0.16 / 0.24, and the primitive gained only an additive optional `duration` prop so no existing call site changes"
    requirement: ABOUT-03
    verification:
      - kind: unit
        ref: "npm run probe → phase-04-about: four `<Reveal` wraps each passing SOBRE_REVEAL.durationS; SOBRE_REVEAL carries 0.6s / 80ms against the spec's own row; `Reveal` keeps exactly one `useGSAP(` and defaults to REVEAL_DEFAULTS.duration"
        status: pass
      - kind: e2e
        ref: "playwright: `#sobre [data-reveal=\"true\"]` count 5 (four Reveal leaves + the SplitReveal heading root)"
        status: pass
    human_judgment: true
    rationale: "The four reveals' measured `opacity: 1 / transform: none` under `prefers-reduced-motion: reduce`, and the stagger's perceptual order, are 04-05's rendered reads (the plan's `<verification>` assigns them there)."
  - id: D4
    description: "The `Ver experiência` CTA carries `href=\"#experiencia\"` always and calls `preventDefault()` only inside the branch where the engine handled the scroll, using the anchor tokens and the registry's `handoff` ease; scrolling from the hero into Sobre runs ONE hero-local scrubbed trigger that scales, translates, blurs to the 6px cap and darkens the hero while Sobre rises from 60vh, reversing cleanly"
    requirement: ABOUT-04
    verification:
      - kind: unit
        ref: "npm run probe → phase-04-about: cta {href:#experiencia}, guard-before-preventDefault, no `-56`/`1.2` literal; seam {triggers:1,scrub:\"SEAM.scrubS\",refresh:0,pin:0} carriers 4 blurCap true darken 0.35"
        status: pass
      - kind: unit
        ref: "clause group (d) shown RED against the plan's mandated mutant (`ScrollTrigger.refresh()` added to `hero-seam.tsx`) → `ABOUT-FAIL src/components/sections/hero-seam.tsx must carry \"ScrollTrigger.refresh(\" exactly 0 time(s), measured 1` (exit 1), then restored; `git diff` empty"
        status: pass
      - kind: e2e
        ref: "playwright: at progress 1.0 the hero shell is `translate3d(0, -39.9997px, 0) scale(0.96, 0.96)` with `filter: blur(5.9999px)` and `transform-origin: 50% 0%`, Sobre is at `translate3d(0, 0, 0)`, the darken is `opacity: 0.35`, and the title box's `--hero-flashlight-scale` is ~0; mid-span the four channels move together; scrolling back to 0 restores every one (collapse 1, cue visible, Sobre back at 60vh)"
        status: pass
    human_judgment: false

# Metrics
duration: 35min
completed: 2026-10-17
status: complete
---

# Phase 4 Plan 04: Hero v2 & Sobre — the Sobre section and the hero→Sobre seam Summary

**Sobre now rises over a yielding hero: its eyebrow, accent heading, dashed portrait slot, four scroll reveals and engine-driven CTA ship as one section that owns its own reveals, and the first scroll runs the phase's single hero-local scrubbed `ScrollTrigger` — scale, −40px, the 6px-capped blur and the 0.35 ink scrim on one side, Sobre from 60vh on the other.**

## Performance

- **Duration:** ~35 min
- **Completed:** 2026-10-17T20:11Z
- **Tasks:** 3 / 3
- **Files modified:** 13 (5 created, 8 modified)
- **Commits:** 3 (measured — `git rev-list --count e8ae1fb..HEAD`)

## Accomplishments

- `page.tsx` renders `<About avatarUrl={profile.avatarUrl} />` in shell 2 and keeps zero generic `Reveal` wraps; the page-surface pin moved from `6 / 5 / 1 / 0` to `5 / 4 / 1 / 0` in the **same commit**, and the assertion is kept, so a sixth wrap still fails.
- The eyebrow is a `<p>` reading `01 — sobre` from the spec's `index` literal and the locked `' — '` constant; Sobre carries exactly one heading, with `mim` in `font-serif italic text-tertiary`.
- The portrait slot ships its documented dashed placeholder — an SVG rect whose `stroke-dasharray`/`stroke-width` come from the declared variables, with `[SUA FOTO]` as a text node inside `<text>` — and `next/image` sits behind the null check with `onLoad`/`onError` swapping one box, so no layout shift.
- `Reveal` gained exactly one additive optional `duration` prop; every existing call site is byte-unchanged and the 0.9s default stands.
- The provider surfaces its one Lenis engine through a second context (`useLenis()`), set right after construction and nulled in the cleanup, so a `false -> true` reduced-motion transition leaves no stale handle. The engine construction count, the cleanup's teardown sequence and the plugin set are all unchanged.
- The seam is one hero-local scrubbed trigger: the cue fades, then the lead + socials, then the shell takes `scale 0.96` / `y −40px` / `blur(6px)` and the ink child `opacity 0.35`, while Sobre rises from `60vh` and the flashlight collapses through a raw `style.setProperty` write. No `ScrollTrigger.refresh()`, no `pin`, no `overflow-hidden`, no `--`-prefixed tween key.
- The harness grew from 16 to **17** probes with nothing replaced: `✓ all 17 probes passed`.
- The budget moved to **`total 61204 / ceiling 61440 / headroom 236`** — the only charged change this plan made is the `Reveal` prop and its doc comment (`src/components/motion/**`).

## Task Commits

Each task was committed atomically. **The order differs from the plan's** — see Deviations 1.

1. **Task 2: The portrait slot, the CTA leaf, the provider's Lenis handle, and the `Reveal` duration prop** — `c8563bd` (feat)
2. **Task 1: Sobre's section and copy, with the page-surface pin amended** — `a3fc1a5` (feat)
3. **Task 3: The hero→Sobre seam, its carriers, and the Sobre probe** — `9c410d9` (feat)

**Plan metadata:** this summary's own docs commit (`docs(04-04): complete … plan`)

## Files Created/Modified

- `src/components/sections/about.tsx` — **created**: the eyebrow `<p>`, the one `<h2 id="sobre-heading">` inside `SplitReveal variant="heading"`, four `Reveal` leaves and the `lg+`-only two-column row (`EYEBROW_SEPARATOR` exported)
- `src/components/sections/about-portrait.tsx` — **created**: the 16/10 `aspect-[var(--sobre-photo-ratio)]` box, the SVG placeholder triple with its `<text>` label, and `next/image` behind the null check
- `src/components/sections/about-cta.tsx` — **created**: the outline anchor, `href` always present, `preventDefault()` only in the engine-handled branch
- `src/components/sections/hero-seam.tsx` — **created**: one scrubbed `ScrollTrigger`, the four channels, the raw collapse write
- `scripts/probe/phase-04-about.ts` — **created**: six clause groups reading their expectations out of the spec at run time
- `src/app/[locale]/page.tsx` — the Sobre shell's markup replaced by `<About avatarUrl={profile.avatarUrl} />`
- `src/components/sections/hero.tsx` — `<HeroSeam />` mounted once; `data-hero-cue` and `data-hero-darken` declared
- `src/components/motion/reveal.tsx` — one optional `duration` prop, added to the `useGSAP` dependencies
- `src/providers/motion-provider.tsx` — the `LenisContext` and `useLenis()`, the engine held in state and nulled in the cleanup
- `messages/{en,pt-BR}.json` — the `about.*` block (paragraphs verbatim from the spec in pt-BR) and `hero.cue`
- `scripts/probe/phase-03-primitives.ts` — the page-surface tuple amended to `5 / 4 / 1 / 0`
- `scripts/probe/run.cjs` — the `about` label appended

## Decisions Made

- **The hero shell, not the inner container.** The plan's `closest('section')` resolves to `hero.tsx`'s own container, which carries no `id`; the UI-SPEC's "transform-only on the shells" and the darken child's `absolute inset-0` both point at the shell, so the seam resolves `closest('section[id]')` (`#top` — shell 1's anchor is `#top`, not `#hero`).
- **The darken child's off state is a class.** `opacity-0` on the ink child, `fromTo({ opacity: 0 })` in the tween: the ink colour keeps no alpha suffix, so `SEAM.darkenTo` is the only home for 0.35, and no-JS/reduced-motion drop the scrim instead of blacking the hero out.
- **The slot is a plain div.** Radix `AspectRatio`'s only ratio mechanism is a numeric prop, which CONVENTIONS (c) forbids; the token-driven aspect utility is what the UI-SPEC §320px prescribes and what makes `--sobre-photo-ratio` emit.
- **The blur ternary is hoisted.** `phase-03-props.ts` reads a backtick string followed by `:` as an object key, so `filter: cond ? \`blur(...)\` : 'none'` reported a phantom animated property. `const blurFilter` above the config keeps the probe byte-untouched.
- **The collapse factor rides the ScrollTrigger's `onUpdate`.** `self.progress` avoids the self-referenced-timeline read that a `const timeline = gsap.timeline({ onUpdate: () => timeline.progress() })` would risk during creation.
- **The CTA's ease is parsed.** `gsap.parseEase(EASES.handoff.gsap)` — the registry's name, converted to the function Lenis expects.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The plan's task order is not committable — the pre-commit hook typechecks the whole tree**

- **Found during:** the Task 1 commit
- **Issue:** husky's `pre-commit` runs `tsc --noEmit` over the project. Task 1's `about.tsx` imports `@/components/sections/about-cta` and `about-portrait` and passes `duration={SOBRE_REVEAL.durationS}` to `Reveal` — all three of which Task 2 creates. Committing Task 1 first failed with `TS2307` twice and `TS2322` four times, and `--no-verify` is forbidden.
- **Fix:** executed Task 2's source changes first and committed them as the Task 2 commit (`c8563bd`), then committed Task 1's files (`a3fc1a5`), then Task 3 (`9c410d9`). Each commit compiles and each task's work is in exactly one commit; only the history order differs. No file's content changed because of the reorder.
- **Files modified:** none (ordering only)
- **Verification:** all three commits passed the hook; `npm run probe` → `✓ all 17 probes passed` after each
- **Committed in:** n/a

**2. [Rule 3 - Blocking] `phase-03-props.ts` misreads a ternary whose true-branch is a template literal as an object key**

- **Found during:** the first full `npm run probe` after Task 3
- **Issue:** `PROPS-FAIL … measured {hero-seam.tsx, number-ticker.tsx, text-fill.tsx} — unexpected hero-seam.tsx`. `objectEntries()` treats a backtick string at brace depth zero followed by `:` as a string key, and `filter: blurPermitted ? \`blur(${SEAM.blurToPx}px)\` : 'none'` is exactly that shape — the reported "key" was `blur(${SEAM.blurToPx}px)`. The implementation was correct; the probe's key extraction has a documented blind spot (critical_notes 3 forbids editing it).
- **Fix:** hoisted the ternary into `const blurFilter = blurPermitted ? \`blur(${SEAM.blurToPx}px)\` : 'none'` above the tween config (the probe only walks tween-config arguments), and recorded the misread shape in a comment at the call site so the next implementer does not re-introduce it. `scripts/probe/phase-03-props.ts` is **byte-untouched**.
- **Files modified:** `src/components/sections/hero-seam.tsx`
- **Verification:** `props-ok` with the tree-wide exception set back to its two declared entries; `npm run probe` → `✓ all 17 probes passed`
- **Committed in:** `9c410d9`

**3. [Rule 2 - Missing Critical] The darken child's default state would have blacked the hero out with no JS**

- **Found during:** the Task 3 rendered smoke read
- **Issue:** the plan says the darken overlay "carries no alpha class — the tween owns the number". Taken literally the child's CSS opacity is 1, so with JavaScript disabled — and under reduced motion, where the seam creates no trigger at all — the hero panel is covered in full-strength ink and never lightens. That contradicts the UI-SPEC's `noJs` and `reduced-motion` rows, which both require the darken to be dropped.
- **Fix:** the child carries `opacity-0` as its off state, and the tween is a `fromTo({ opacity: 0 }, { opacity: SEAM.darkenTo })` so its start value is explicit and refresh-safe. The ink colour itself keeps **no** alpha suffix, so `SEAM.darkenTo` remains the single home for 0.35 (F4(2)).
- **Files modified:** `src/components/sections/hero.tsx`, `src/components/sections/hero-seam.tsx`
- **Verification:** `darkenOpacity: 0` at rest and `0.35` at full progress; `phase-04-about`'s seam clause asserts the `fromTo` pair
- **Committed in:** `9c410d9`

**4. [Rule 3 - Blocking] `closest('section')` resolves to hero.tsx's inner container, not the shell**

- **Found during:** the Task 3 rendered smoke read (`#top` had no transform while the collapse factor was moving)
- **Issue:** the leaf mounts inside `hero.tsx`'s own `<section className="container …">`, which carries no `id`, so the plan's `closest('section')` returns that container. The UI-SPEC requires the transform on the **shell** ("transform-only on the shells"), and the darken child's `absolute inset-0` resolves against the shell — scaling only the container would have left the panel's scrim and background un-yielded.
- **Fix:** `root.closest('section[id]')` — the inner container carries no `id`, so the nearest `section[id]` ancestor is shell 1 (whose anchor is `#top`).
- **Files modified:** `src/components/sections/hero-seam.tsx`
- **Verification:** the shell now takes `translate3d(0, -39.9997px, 0) scale(0.96, 0.96)` with `filter: blur(5.9999px)` at full progress, and reverses to `none`
- **Committed in:** `9c410d9`

**5. [Rule 3 - Blocking] The cue's label had no home in Task 3's file set**

- **Found during:** Task 3 (declaring `data-hero-cue`)
- **Issue:** the UI-SPEC requires the cue's label to come from `messages`, and no existing key fits — but `messages/*.json` is Task 1's file set while the cue element is Task 3's. A hardcoded label would have been a CONVENTIONS breach.
- **Fix:** added `hero.cue` (`scroll` / `role`) to both message files in Task 3's commit, and read it through the hero's existing `useTranslations('hero')`.
- **Files modified:** `messages/en.json`, `messages/pt-BR.json`, `src/components/sections/hero.tsx`
- **Verification:** `phase-04-data` still reports `heroLiterals 0` and the two message files stay valid JSON; the cue renders `role` at `/pt-BR`
- **Committed in:** `9c410d9`

**6. [Rule 2 - Missing Critical] `AspectRatio` cannot express the ratio without a bare number**

- **Found during:** Task 2 (the portrait slot)
- **Issue:** the plan asks for an "`AspectRatio`-wrapped 16/10 box (`aspect-[var(--sobre-photo-ratio)]` …)". Radix's `AspectRatio` computes its box from a numeric `ratio` prop, so `ratio={16 / 10}` would have put a bare-number computation in a component (CONVENTIONS (c)) and left `--sobre-photo-ratio` without a consumer, while the UI-SPEC §320px prescribes the token-driven utility.
- **Fix:** the slot is a plain div carrying `aspect-[var(--sobre-photo-ratio)]`, `--radius-photo` and `bg-card`. The token has a real utility consumer and is emitted; `src/components/ui/` stays byte-untouched.
- **Files modified:** `src/components/sections/about-portrait.tsx`
- **Verification:** `--sobre-photo-ratio:16/10` present in the emitted stylesheet; the rendered box measures 16/10 with `border-radius: 4px`
- **Committed in:** `c8563bd`

**7. [Rule 1 - Bug] A `<h2>` mention in a doc comment tripped the plan's own `h2 count` clause**

- **Found during:** the Task 1 clause run (`h2 count 2`)
- **Issue:** the plan's clause counts raw text (`c(a,'<h2')`), and my `about.tsx` doc comment named the section heading in angle brackets. The comment was correct prose; the count was reading it as markup. Same family as 04-03's deviation 5.
- **Fix:** reworded the comment to "the section heading below" with no angle brackets. The plan's clause is left verbatim.
- **Files modified:** `src/components/sections/about.tsx`
- **Verification:** `page surface 5/0, about owns 4 reveals and one h2`
- **Committed in:** `a3fc1a5`

**8. [Rule 3 - Blocking] The plan's quick-command clauses invoke the probe runner with an unresolvable relative path**

- **Found during:** Task 1 and Task 3
- **Issue:** `node … scripts/probe/run.cjs --run-probe .next/gsd-probe/scripts/probe/phase-03-primitives.js primitives` — Node treats `.next/…` as a **bare specifier** (neither absolute nor `./`-prefixed), so it searches `node_modules` and the child cannot resolve the module. `run.cjs`'s own `main()` never hits this because it passes an absolute `path.join(PROBE_DIR, …)`. The same clause-form defect 04-01, 04-02 and 04-03 each recorded.
- **Fix:** invoked the same child with an absolute path (`"$(pwd)/.next/gsd-probe/scripts/probe/phase-04-about.js"`), the form `run.cjs` itself uses. No probe logic changed — a clause bug, not an implementation bug (critical_notes 9).
- **Files modified:** none (verification-only change)
- **Verification:** `primitives-ok` and `about-ok` with their printed summaries
- **Committed in:** n/a

**9. [Rule 1 - Bug] My own new probe asserted the spec's pt-BR copy against `messages/en.json`**

- **Found during:** the first `phase-04-about` run
- **Issue:** `ABOUT-FAIL messages/en.json's about.eyebrow is not the spec's "sobre"` — the spec's `sections[sobre]` row is the pt-BR copy, and the plan explicitly has `en` mirror the *shape* rather than the strings.
- **Fix:** the spec-verbatim assertions now apply only to `messages/pt-BR.json`; `en` is asserted for key presence and a two-element `paragraphs` array.
- **Files modified:** `scripts/probe/phase-04-about.ts`
- **Verification:** `about-ok`
- **Committed in:** `9c410d9`

---

**Total deviations:** 9 auto-fixed (2 missing critical, 3 bugs, 4 blocking)
**Impact on plan:** No scope creep and no contract loosened. Deviation 1 changes only the commit order; deviations 3, 4, 5 and 6 are the four places where following the plan's wording literally would have shipped a defect or a CONVENTIONS breach, each resolved in the direction the UI-SPEC already points; deviations 2, 7, 8 and 9 are probe-form and source-shape repairs that keep every mandated assertion byte-intact.

## Issues Encountered

- **Shell 1's anchor is `#top`, not `#hero`.** `section.tsx`'s `SHELLS[0]` carries `anchor: '#top'`, so `document.getElementById('hero')` is null. The seam's `closest('section[id]')` resolves correctly regardless; recorded so a future reader does not "fix" the smoke read's selector.
- **Chromium snaps `border-width: 1.5px` to `1px` at DPR 1.** The CTA's computed `border-top-width` reads `1px` even though the emitted rule is `border-width: var(--border-width-strong)` and `--border-width-strong` resolves to `1.5px` on the element. The same snap happens for a literal `.border-[1.5px]` class, so it is the renderer, not the token plumbing. Same family as 04-01's `radial-gradient` normalisation note.
- **`--dash-photo` and `--border-width-hairline` now emit.** The placeholder's `<rect>` carries them as Tailwind arbitrary-property utilities (`[stroke-dasharray:var(--dash-photo)]`, `[stroke-width:var(--border-width-hairline)]`), which are real utilities referencing the variables — so Tailwind v4 emits both. Post-build read of `.next/static/css/*.css`: `--dash-photo:6 6`, `--border-width-hairline:1px`, `--sobre-photo-ratio:16/10`, `--radius-photo`, `--radius-pill`, `--touch-target`, `--pad-btn-x` and every `--sobre-*` row all present.
- **The seam's fade group occupies roughly the first half of the scroll span.** At progress 0.5 the hero shell is still untouched and only the cue/lead/socials have faded; the scale/blur/darken/rise then run together to 1.0. The contract pins only the *order* ("layers fade before the scale begins"), which holds; recorded so the split is not read as a regression.
- **`phase-03-props`'s key extraction has a blind spot** (see Deviations 2) — a template literal in a ternary's true-branch inside a tween config is read as an object key. Any Phase 5-8 tween that wants a conditional template literal must hoist it, or the tree-wide set-equality clause turns RED on correct code.
- **`.planning/phases/03-motion-scaffold-reveal-primitives/03-VERIFICATION.md` was already modified in the working tree** before this plan started. It is not this plan's file and is deliberately left uncommitted.

## Known Stubs

None introduced. Every value this plan adds is wired: the portrait's populated path is deliberately unexercised because `public/` ships no asset and `next.config.ts` declares no `images.remotePatterns` — that is the shipped state the UI-SPEC's `empty` row specifies, not an unwired stub. `hero.title`, `hero.github` and `hero.linkedin` remain unused in both message files (Phase 7's i18n sweep owns message-file hygiene).

**Both carried-forward entries are now closed.** `.planning/WINDOWS.md` entry **12** (`--dash-photo` tree-shaken for its raw-SVG consumer) is **fixed** by routing both raw-SVG declarations through Tailwind arbitrary-property utilities on the placeholder's `<rect>`; verified in the post-build stylesheet read above. Entry **13** (the `[data-hero-cue]` element the entrance's 1.6s step targets) is **fixed** — `hero.tsx` now declares `data-hero-cue` on the scroll cue, so the entrance's step has a real target and the seam fades it first.

## Verification Evidence

**Canonical clean-build chain** (order matters — `next build` wipes `.next/`, which holds the probe output):

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` — clean
- `npm run lint` — `✔ No ESLint warnings or errors`
- `npm run build` — `✓ Compiled successfully`; both `/[locale]` entries prerendered (`/pt-BR`, `/en`), 19.9 kB
- `npx tsc -p tsconfig.probe.json` — clean
- `npm run probe` — **`✓ all 17 probes passed`**, no `-FAIL` line

**Probe lines (the two new ones):**

```
phase-04-about about {h2:1,reveals:4} portrait {image:1,placeholder:3} cta {href:#experiencia}
phase-04-about seam {triggers:1,scrub:"SEAM.scrubS",refresh:0,pin:0} carriers 4 blurCap true darken 0.35 pageSurface 5/4/1/0
```

**RED capture for the seam clause (the plan's mandated mutant):**

```
ScrollTrigger.refresh()                     # added inside hero-seam.tsx's onUpdate
→ ABOUT-FAIL src/components/sections/hero-seam.tsx must carry "ScrollTrigger.refresh(" exactly 0 time(s), measured 1   (exit 1)
→ restored; `git diff --stat src/components/sections/hero-seam.tsx` empty
```

**Budget (D-06) — the only charged change is the `Reveal` prop:**

```
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 5206 (raw 14294)
phase-03-budget total 61204 ceiling 61440 headroom 236 (own files 8)
phase-03-budget external specifiers ["@gsap/react","class-variance-authority","gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
```

**Emitted-stylesheet read (the WINDOWS 12/13 pairing, CONVENTIONS (f)):**

```
--dash-photo:6 6   --border-width-hairline:1px   --border-width-strong:1.5px
--sobre-photo-ratio:16/10   --touch-target:44px   --pad-btn-x:22px
```

**Rendered smoke read** (`npx next dev -p 3111` + Playwright, Chromium, viewport 1280×720 — an extra read beyond the plan's clauses, because the seam is the phase's only new `ScrollTrigger`):

| Observation | scroll 0 | 180 (p 0.25) | 360 (p 0.50) | 480 (p 0.67) | 540 (p 0.75) | 719 (p ≈1.0) |
|---|---|---|---|---|---|---|
| hero shell `#top` transform | `none` | `none` | `translate(0px, 0px)` | `translate3d(0, -20.77px, 0) scale(0.9792)` | `translate3d(0, -29.184px, 0) scale(0.9708)` | `translate3d(0, -39.9997px, 0) scale(0.96, 0.96)` |
| hero shell `filter` | `none` | `none` | `none` | `blur(3.1157px)` | `blur(4.3776px)` | `blur(5.9999px)` |
| `[data-hero-darken]` opacity | `0` | `0` | `0` | — | `0.2554` | `0.35` |
| `#sobre` transform | `translate(0, 60vh)` | `translate(0, 60vh)` | `translate(0, 60vh)` | — | `translate3d(0, 240.897px, 0)` | `translate3d(0, 0, 0)` |
| title box `--hero-flashlight-scale` | `1` | `0.75` | `0.5` | `0.333` | `0.25` | `≈0` |
| cue visibility/opacity | `visible/1` | — | `hidden/0` | — | — | — |
| lead opacity | `1` | — | `0` | — | — | — |

`—` = not sampled at that offset. The four channels move monotonically and together once the fade group has finished; the fade group's share of the span is noted under Issues.

| Observation | `/pt-BR` at rest |
|---|---|
| eyebrow text / tag | `01 — sobre` / `P` |
| `#sobre h2` count / text | 1 / `sobre mim` |
| placeholder count / `#sobre img` count | 1 / 0 |
| placeholder rect `stroke-dasharray` / `stroke-width` / `stroke` | `6px, 6px` / `1px` / `oklch(1 0 0 / 0.1)` |
| placeholder label | `[SUA FOTO]` |
| CTA text / `min-height` / `border-radius` / `padding-left` | `Ver experiência` / `44px` / `999px` / `22px` |
| `#sobre [data-reveal="true"]` | 5 (four leaves + the heading root) |
| page errors / console errors | none |

Scrolling back to 0 restored every channel (shell transform and filter `none`, darken `0`, Sobre back at 60vh, collapse `1`, cue visible) — the scrubbed trigger reverses with no snap.

## Next Phase Readiness

- **04-05 has every hook it needs.** `[data-slot="about-portrait-placeholder"]` is on the placeholder node, the four reveals are the only `#sobre [data-reveal="true"]` leaves beyond the heading root, the CTA is `a[href="#experiencia"]`, and the seam's four channels are readable from inline styles at any scroll offset.
- **Two reduced-motion facts 04-05 should read against what ships** (both carried from 04-03 and unchanged here): the flashlight's raw mask string survives its own revert behind the pure-CSS belt, and the curtain root carries an inline `opacity: 0` from the 200 ms fade. The seam adds a third: under reduced motion no trigger is created, so the shell keeps `transform: none` and the ink child keeps `opacity: 0` — which is exactly the `fallbackMatrix.sectionHandoff.reducedMotion` row.
- **The seam's split is not pinned by a probe.** The fade group's share of the scroll span is a judgement call the contract does not fix; if 04-05's read judges the first half too inert, the lever is an explicit `duration` on the three parallel tweens (no new token needed — `SEAM.layersStaggerS` is already the fade group's own duration).
- **Phase 7's CTA reconciliation is untouched and still owed.** `tokens.ts:33-36` still defers the `anchors: true` reconciliation to HEADER-04; this plan took the D-16 path (an explicit `lenis.scrollTo` with the −56px token) and did not silently fall back to a plain anchor.
- **Phase 8's `use-section-handoff.ts` was not built.** `SEAM` and the seam's trigger shape are the local precedent it generalizes; `tokens.ts`'s `SEAM` block and the probe's `pageSurface` clause both stay as Phase 8 will find them.

---

*Phase: 04-hero-v2-sobre*
*Completed: 2026-10-17*

## Self-Check: PASSED

- FOUND: `src/components/sections/about.tsx`
- FOUND: `src/components/sections/about-portrait.tsx`
- FOUND: `src/components/sections/about-cta.tsx`
- FOUND: `src/components/sections/hero-seam.tsx`
- FOUND: `scripts/probe/phase-04-about.ts`
- FOUND: `c8563bd` (Task 2 commit, ancestor of HEAD)
- FOUND: `a3fc1a5` (Task 1 commit, ancestor of HEAD)
- FOUND: `9c410d9` (Task 3 commit, ancestor of HEAD)
- MEASURED: `commits: 3` via `git rev-list --count e8ae1fb..HEAD` (ledger base `plan_head_before: e8ae1fb`)
