# Phase 3: Motion Scaffold & Reveal Primitives - Context

**Gathered:** 2026-10-17
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous) — all four grey areas accepted as recommended

<domain>
## Phase Boundary

One scroll engine, one RAF loop, one five-name ease library and one family of reveal
primitives power the whole site — with reduced-motion honoured from the first tween.

This phase delivers the motion *infrastructure*, not section choreography:
`src/providers/motion-provider.tsx` (Lenis instance + `gsap.ticker` wiring, plugin
registration, reduced-motion context), `src/lib/motion/eases.ts` (exactly 5 named eases),
`src/lib/motion/tokens.ts` (the spec's motion numbers), `src/components/motion/reveal.tsx`
and `src/components/motion/split-reveal.tsx`, the fallback-matrix declaration surface, and
the `?debug=1` instrumentation overlay.

Out of scope: the section handoffs (6 transitions, Phase 8 / MOTION-02), the 16
micro-interactions (Phase 8 / MOTION-05), the physics pile (Phase 5), and the custom cursor
(Phase 8). Sticky/pinned ScrollTriggers are Phase 8's `use-section-handoff.ts`; Phase 1
deliberately kept the −56px overlap as `margin-top` (never a transform) to preserve the
sticky containing block those depend on.
</domain>

<decisions>
## Implementation Decisions

### Scroll Engine, Lenis & the Single RAF Loop
- **D-01:** Add the framework-agnostic `lenis` **core** package (not `lenis/react`). Spec
  `interactionArchitecture.scrollEngine.lib` is literally `"lenis"`, and only the core
  package can honour `autoRaf: false` with the RAF handed to `gsap.ticker`.
  `lenis/react` ships its own RAF and would fight the one-loop rule; native CSS
  `scroll-behavior` would drop success criterion 1.
- **D-02:** Lenis config is the spec's values verbatim, as named constants (CONVENTIONS (c) bans
  magic numbers): `lerp 0.09`, `wheelMultiplier 1`, `touchMultiplier 1.5`,
  `smoothWheel true`, `syncTouch false`, `anchors true`, `autoRaf false`.
  `syncTouch: false` is what preserves native touch scrolling (battery + a11y).
- **D-03:** The single RAF loop is the spec's wiring verbatim:
  `lenis.on('scroll', ScrollTrigger.update)` then
  `gsap.ticker.add(t => lenis.raf(t * 1000))` then `gsap.ticker.lagSmoothing(0)`.
  Lenis drives ScrollTrigger; ScrollTrigger does not drive Lenis.
- **D-04:** Register **only** the plugins Phase 3 tweens with — `ScrollTrigger`, `SplitText` —
  inside `src/providers/motion-provider.tsx` (the file `implementationFiles` names).
  Defer `Draggable`, `InertiaPlugin`, `Flip`, `ScrollToPlugin`, `DrawSVGPlugin` and
  `MotionPathPlugin` to the phases that animate with them (Phase 5 pile, Phase 6 rail,
  Phase 7 dock). Registering plugins with no tween pays bundle cost against the ≤60KB gz
  `performanceBudget.jsBudget` with zero function. The spec's `wiring[0]` line is a
  full-milestone register list, not a Phase-3 register list.

### Ease Registry & Motion Constants
- **D-05:** `src/lib/motion/eases.ts` exports **exactly the spec's 5 names** as a single `as const`
  registry: `entrance` (`expo.out`), `ui` (`power3.out`), `handoff` (`power2.inOut`),
  `magnetic` (`power3.out`), `soft` (`power1.out`). Criterion 4 then reads as a closed
  union that is greppable, not a convention. No 6th `scrub`/`linear` entry.
- **D-06:** Use **built-in GSAP ease strings**, not registered `CustomEase`: all five spec values
  are stock GSAP eases and none needs a custom curve. Zero extra plugin weight.
- **D-07:** Each ease carries a paired `css` string **only where the spec gives one** — `entrance`
  `cubic-bezier(0.16, 1, 0.3, 1)` and `ui` `cubic-bezier(0.33, 1, 0.68, 1)`.
  `handoff`, `magnetic` and `soft` have no `css` key in the spec; inventing a bezier for
  them would be coining a spec value.
- **D-08:** Durations, staggers and thresholds live in a sibling named-constant module
  `src/lib/motion/tokens.ts`, holding the spec's real numbers: `heading.reveal`
  duration 1 / char stagger 0.02 / line stagger 0.08 / trigger "top 82%, once";
  `serifAccent` 1.1 / 0.035 / +0.15s delay; `paragraph.reveal` 0.9 / 0.06;
  `eyebrow.reveal` 0.5 / 0.02; `timeline.entry.reveal` 0.7 / 0.08; hero display unmask
  900ms; blur cap 6px; redraw thresholds. QUALITY-03 + CONVENTIONS (c) require no magic
  numbers, and Phases 4-8 must read these, not retype them. Not in `globals.css` — CSS
  vars are unusable from GSAP tween configs.

### Reveal Primitive API & Reduced Motion
- **D-09:** Component shape is the spec's two files, exactly: `src/components/motion/reveal.tsx`
  (generic transform/opacity wrapper taking `once`, `y`, `delay`, `threshold`) and
  `src/components/motion/split-reveal.tsx` (the `SplitText` wrapper).
  `implementationFiles` names both; Phase 2's D-21 keeps leaves client-only.
- **D-10:** The spec's `textSystem` variants are expressed as a **closed `variant` union** on
  `SplitReveal`, mapped through `cva` to the spec's own ids — `heading` (lines + chars,
  mask lines), `serifAccent`, `paragraph` (lines), `eyebrow` (chars), `timelineEntry`.
  `cva` is already the CONVENTIONS (a) shape for closed sets, and each spec row's
  `from`/`timing` block then has exactly one home.
- **D-11:** Reduced motion is resolved **once**, provider-owned: `usePrefersReducedMotion()` as
  context from `motion-provider.tsx` (per `implementationFiles` "reduced-motion +
  motion-toggle context"), backed by `matchMedia` **with a change listener**, because
  criterion 2 requires the OS toggle to apply without a reload. Content renders
  **visible** and JS applies the `from` state on init, so `fallbackMatrix.textSystem.noJs`
  ("plain text") holds and nothing is ever left hidden. A
  `@media (prefers-reduced-motion: reduce)` CSS rule is the no-JS belt. Criterion 3 keeps
  the hero title out of the split path entirely.
- **D-12:** `SplitText` lifecycle uses `@gsap/react`'s `useGSAP({ scope, revertOnUpdate })` with
  `SplitText.create(el, { type: 'lines,chars', mask: 'lines', autoSplit: true, onSplit })`,
  gated behind `document.fonts.ready`. `useGSAP`'s automatic revert on unmount satisfies
  the spec rule "revert splits on route change / unmount; never split the same node twice".
  `@gsap/react` ^2.1.2 is installed and currently unused anywhere in `src/`.

### Verification Surface, `?debug=1` & Budget Enforcement
- **D-13:** Criterion 1's demo reveal goes on the 7 shells Phase 1 already ships
  (`src/app/[locale]/page.tsx`, each `min-h-svh`, `src/components/sections/section.tsx`),
  reusing their existing placeholder headings. Seven viewports of real scroll already
  exist, so no new route is needed and nothing has to be deleted at phase end (avoids the
  temporary-scratch-route churn of Phase 2's D-18).
- **D-14:** `?debug=1` is **one client component** driven by the same `gsap.ticker` the phase
  already owns: fps from the ticker delta, active trigger count from
  `ScrollTrigger.getAll().length`, physics body count from a typed registry that returns
  `0` until Phase 5 registers the pile engine (spec `performanceBudget.instrumentation`;
  roadmap criterion 5 requires the physics count now, so it cannot be deferred).
  Kept behind the query flag and `aria-hidden` so it never ships to a normal visitor.
- **D-15:** The budget is **structurally enforced** by extending the existing probe harness
  (`scripts/probe/run.cjs` via `npm run probe`, which is also `workflow.test_command`):
  (a) a built-chunk gzip assertion against the ≤60KB motion budget, and (b) a negative
  source grep for `width`/`height`/`top`/`left` inside tween configs. Each built-output
  assertion travels with a source assertion, per CONVENTIONS (f).
- **D-16:** ScrollTrigger refresh policy is implemented in the provider: refresh after
  `document.fonts.ready` and after images load, `invalidateOnRefresh: true` on every
  trigger, plus an assertion that no trigger carries `invalidateOnRefresh: false`.
  SplitText mis-measures lines before fonts resolve.

### the agent's Discretion
- Exact file-internal structure of `motion-provider.tsx` (sub-hooks vs. inline effects),
  the precise shape of the physics-body-count registry stub, the debug overlay's visual
  treatment, and the probe module's internal helper layout are at the agent's discretion,
  subject to CONVENTIONS (a)/(c)/(e)/(f) and the ROADMAP success criteria.
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/sections/section.tsx` — the Phase 1 shell primitive (`data-bg` union,
  −56px pull-up, 56px top radius, inline z-index 1..7); `min-h-svh`; **not sticky**.
  The 7 shells are the plugin demo surface for this phase.
- `src/app/[locale]/page.tsx` — the 7-shell page carrying placeholder headings.
- `src/app/[locale]/layout.tsx:79-97` — currently mounts only `ThemeProvider` →
  `NextIntlClientProvider` → `children` + `<GrainOverlay/>`. Phase 2's D-21 deliberately
  left it unmodified ("there is no provider to mount") — Phase 3 is the first provider
  mount, so the motion provider slots here.
- `src/app/[locale]/entrance-screen.tsx` — existing GSAP usage via raw `useEffect` (no
  autorevert). The precedent this phase replaces with `useGSAP`.
- `src/lib/utils.ts` — `cn` (extendTailwindMerge) and `TYPE_ROLES` from Phase 1.
- `scripts/probe/run.cjs` + `phase-02-*.ts` probes, wired as `npm run probe`.
- `docs/CONVENTIONS.md` — (a) `cva` for closed sets, (c) no magic numbers, (e) z-index
  scale (shells 1-7, grain 60, chrome 70, cursor 80), (f) a built-output assertion must
  travel with a source-file assertion.

### Established Patterns
- Strict TypeScript, no `any`, no magic numbers (QUALITY-03).
- One component/concern per file; sections compose and never fetch (QUALITY-02).
- Server Components by default; client leaves opt in (Phase 2 D-21).
- Verification asserts **structure** (greppable module shape), not harness-dependent
  runtime measurements, where the runtime cannot be measured deterministically
  (Phase 2's request-count and projection precedents).
- Probes pair a source assertion with a built-output assertion on the same claim.

### Integration Points
- `src/app/[locale]/layout.tsx` — the `MotionProvider` mount point (first provider).
- `package.json` — add `lenis` (core). GSAP `^3.12.7` resolves to **3.13.0** on disk
  (SplitText is free from 3.13) and `@gsap/react` `^2.1.2` is already installed.
- `docs/mockup-spec.json` `interactionArchitecture` — scrollEngine, eases, textSystem,
  implementationFiles, performanceBudget, fallbackMatrix are the binding spec keys.
- `01-UI-SPEC.md:677-679` — Phase 1 ships **zero animation**; the design contract records
  `prefers-reduced-motion: reduce` as a binding axis for Phases 3-8.
  `01-UI-SPEC.md:117` — ScrollArea "Never on the page root — Lenis owns window scroll".
- `.planning/config.json` — `workflow.use_worktrees: false`, `test_command: npm run probe`.
</code_context>

<specifics>
## Specific Ideas

- The spec's Lenis anchor offset is −56 and its duration is 1.2 — the same −56px as the
  section overlap; anchors use `lenis.scrollTo`.
- `performanceBudget`: 8ms/frame; ≤60KB gz (Lenis ~3KB + GSAP core + tree-shaken plugins);
  blur desktop-only (≥1024px) capped at 6px; `will-change` only during the tween; one
  ScrollTrigger per section; `?debug=1` overlays fps + active ScrollTriggers + physics body
  count; Lighthouse LCP < 2.0s / CLS < 0.05 / INP < 200ms.
- `01-UI-SPEC.md:113` — `ui/progress` animates width and is disqualified for the dock;
  progress bars use `scaleX` on a fixed-width element.
</specifics>

<deferred>
## Deferred Ideas

- Sticky/pinned ScrollTrigger handoffs — Phase 8 (`use-section-handoff.ts`, MOTION-02).
- The 16 micro-interactions — Phase 8 (MOTION-05).
- Physics body count becomes non-zero only when Phase 5 registers the pile engine; the
  Phase 3 registry stub returns `0` by design.
- `Draggable`, `InertiaPlugin`, `Flip`, `ScrollToPlugin`, `DrawSVGPlugin`,
  `MotionPathPlugin` registration — deferred to Phases 5-7 that tween with them.
</deferred>
