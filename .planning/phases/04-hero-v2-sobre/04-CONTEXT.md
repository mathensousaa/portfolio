# Phase 4: Hero v2 & Sobre - Context

**Gathered:** 2026-10-17
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous) — all four grey areas accepted as recommended.
The user was unavailable for the acceptance pause; the orchestrator accepted every
recommended answer on the user's behalf and recorded that acceptance here.

<domain>
## Phase Boundary

The first scroll reads as one continuous scene — an entrance that ignites the hero, then
Sobre rising over it as the hero yields.

This phase delivers the first *composition* of the three foundation layers built so far:
the Phase 1 architecture (7 stacked shells, tokens, type scale), the Phase 2 typed data
layer (server-only accessors), and the Phase 3 motion layer (one Lenis engine on one
`gsap.ticker` loop, the 5-name ease registry, the reveal primitives).

In scope: the reworked `src/components/sections/hero.tsx` (three masked flashlight layers,
cursor glow + 28px ring, data-driven lead + socials), the restyled entrance/loading screen
wired into the global entrance timeline, the new `src/components/sections/about.tsx`
(portrait slot, scroll-driven reveals, the "Ver experiência" CTA), and the hero→Sobre seam
(section handoff transition #1 only).

Out of scope: the remaining 5 section handoffs and `use-section-handoff.ts` (Phase 8 /
MOTION-02), the global custom cursor that supersedes the hero ring (Phase 8 / CURSOR-01),
the nav's own rework (Phase 7 / HEADER-01 — this phase only drives the nav stagger step of
the entrance against the existing header markup), and the physics pile (Phase 5).
</domain>

<decisions>
## Implementation Decisions

### Data Path & Hero Copy Ownership
- **D-01:** The hero's data arrives as **props** from `src/app/[locale]/page.tsx` (already a
  Server Component): it awaits the aggregate once and passes `profile` + `socialLinks` down.
  The hero is a thin server wrapper composing one client flashlight leaf. Phase 2's
  `getResume()` is `cache()`-wrapped and server-only (`src/lib/api/accessors.ts:17`), and
  02-CONTEXT.md D-21 keeps sections as Server Components that never fetch.
- **D-02:** The GitHub / LinkedIn socials come from `ResumeResponse.socialLinks`, filtered by
  `isVisible` and sorted by `displayOrder` in **one pure helper**. No `getSocialLinks()`
  accessor is added — `accessors.ts:20-51` projects only profile / experiences / skills /
  projects, and that frozen 5-accessor surface is a Phase 2 contract.
- **D-03:** The hero lead paragraph is **chrome** — `messages/{en,pt-BR}.json`
  `hero.description`, which already equals the spec's `sections.hero.content.lead.en`
  verbatim. `Profile` has no lead column (`src/types/entities.ts:16-28`) and 02-CONTEXT.md
  D-06 classifies section copy as chrome. This is a recorded deviation from success
  criterion 5's "from the data layer" wording, resolved in favour of the locked contract.
- **D-04:** The `<h1>` text is `Profile.name` rendered lowercase — the spec's `displayName`
  is `matheus de sousa` and the existing `h1` already carries `lowercase`
  (`src/components/sections/hero.tsx:11`). This makes the title genuinely data-driven for
  criterion 5 rather than chrome.

### Budget & Where the New Code Lands
- **D-05:** The flashlight / glow / ring logic lives in `src/components/sections/hero.tsx`
  plus section-local modules under `src/components/sections/`. The budget probe sums exactly
  three paths (`scripts/probe/phase-03-budget.ts` `MOTION_LAYER_PATHS`: `src/lib/motion`,
  `src/components/motion`, `src/providers/motion-provider.tsx`), so `sections/` is outside
  the charged set.
- **D-06:** The 487 B of headroom is **not affordable** for this code. Three masked layers +
  pointer tracking + a ring is materially more than 487 B of comment-stripped code
  (measured: `total 60953 / ceiling 61440`). The code stays in `sections/`, and the plan
  states that the probe is "a bounded measurement of the motion layer's declared inputs,
  never the shipped bundle size" (`phase-03-budget.ts` header) — never a widened ceiling.
- **D-07:** The motion layer's import allowlist is the **closed 7** (`lenis`, `gsap`,
  `gsap/ScrollTrigger`, `gsap/SplitText`, `@gsap/react`, `react`,
  `class-variance-authority`). The hero needs `next-intl`, `@/lib/api` and `@/types`, so it
  must **not** become a motion-layer module.
- **D-08:** Register `MotionPathPlugin` in `src/providers/motion-provider.tsx` for the touch
  auto-drift. 03-CONTEXT.md D-04 deferred it "to the phase that animates with it", and
  `hero.flashlight.touch` names an auto drift path (looping). This is this phase's one
  deliberate budget charge and must be measured against the probe.

### Entrance Sequence & Loading-Screen Rework
- **D-09:** "Once per session" reuses the existing `sessionStorage['portfolio_visited']` flag
  (`src/app/[locale]/entrance-screen.tsx:14-26`), but a repeat visit must **skip straight to
  the end state** — today it renders a 100 ms loading phase first (`:101-108`), which
  flashes. `sessionStorage` (not `localStorage`) honours `entranceSequence.rules`'s "once
  per session".
- **D-10:** Reduced motion replaces the whole entrance timeline with a **200 ms page fade**,
  per `entranceSequence.rules` + `fallbackMatrix.entranceSequence.reducedMotion` verbatim.
  The screen currently has zero reduced-motion handling.
- **D-11:** Phase 4 **drives** the 1.1 s nav stagger step (y 12→0, stagger 0.06) against the
  existing header markup without restyling the nav; Phase 7's rework keeps the same hook.
  Success criterion 1 lists the nav stagger inside this phase's entrance.
- **D-12:** The curtain gets **one declared layer** (`z-85`: above chrome 70, below
  instrumentation 90) recorded in `docs/CONVENTIONS.md` (e), and uses `bg-background`.
  Today it is `z-[999]` + `bg-black` (`entrance-screen.tsx:103,114`), which violates
  CONVENTIONS (b) and (e).

### Hero→Sobre Seam, Hero Ring & the −56px CTA
- **D-13:** Ship a **hero-local** scrubbed ScrollTrigger for section-handoff transition #1
  only, inside the section (uncharged), and leave `use-section-handoff.ts` to Phase 8 which
  generalizes it. `REQUIREMENTS.md:159` puts MOTION-02 in Phase 8; `:160` puts MOTION-03
  here.
- **D-14:** Honor the **6px blur cap** for the seam. `performanceBudget.rules` states it
  globally and `tokens.ts` already locks `BLUR_CAP_PX = 6` /
  `BLUR_MIN_VIEWPORT_PX = 1024`. The `transitions[1]` row's `0 -> 8px` is recorded as a
  spec conflict resolved in favour of the cap.
- **D-15:** Build the hero's **28px ring now** with the spec's geometry (28px, 1.5px cream
  border, −14px offset), mounted only under `(hover: hover) and (pointer: fine)`, never on
  touch. Record that `custom-cursor.tsx` supersedes it in Phase 8
  (`cursorSystem.$comment`: "One global cursor replacing the hero-only ring").
- **D-16:** The "Ver experiência" CTA scrolls via
  `lenis.scrollTo('#experiencia', { offset: -56, duration: 1.2, easing: handoff })` from a
  client leaf, using `LENIS_ANCHOR_OFFSET` / `LENIS_ANCHOR_DURATION`. `tokens.ts:34-40`
  explicitly defers the reconciliation with `anchors: true` to Phase 7, so Phase 4 must not
  silently pick the plain-anchor path (offset 0 would land past the seam).

### the agent's Discretion
- Exact file-internal structure of the hero's client leaf, the module split of the
  section-local flashlight/glow/ring code, the CSS mechanism for the three masked layers,
  and the precise shape of the `socialLinks` pure helper are at the agent's discretion,
  subject to CONVENTIONS (a)/(c)/(e)/(f) and the ROADMAP success criteria.
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/sections/hero.tsx` — the Phase 1 placeholder being reworked; already
  carries the lowercase `h1` and the raw Next.js `Link` for absolute external URLs (kept by
  01-05 for that reason).
- `src/app/[locale]/entrance-screen.tsx` — the existing loading screen; raw `gsap` in
  `useEffect` with no autorevert (the anti-analog for cleanup), `sessionStorage` once-per-
  session flag, `z-[999]` + `bg-black` curtain.
- `src/components/motion/{reveal,split-reveal}.tsx` — the Phase 3 reveal primitives
  (`Reveal`: `once`/`y`/`delay`/`threshold`; `SplitReveal`: the closed 5-variant `cva`
  union `heading`/`serifAccent`/`paragraph`/`eyebrow`/`timelineEntry`). The hero title is
  deliberately never split.
- `src/lib/motion/{eases,tokens,fallback-matrix,physics-registry}.ts` — the 5-name ease
  registry (`entrance`/`ui`/`handoff`/`magnetic`/`soft`), all motion numbers
  (`HERO_DISPLAY_UNMASK_MS`, `LENIS_ANCHOR_OFFSET`, `LENIS_ANCHOR_DURATION`,
  `BLUR_CAP_PX`, `BLUR_MIN_VIEWPORT_PX`, `REVEAL_DEFAULTS`), the 8×4 fallback matrix, and
  the physics-count stub.
- `src/providers/motion-provider.tsx` — one Lenis instance on one `gsap.ticker` loop, the
  reduced-motion context (`usePrefersReducedMotion`), the plugin registration site.
- `src/components/sections/section.tsx` — the shell primitive (`data-bg` union, −56px
  pull-up, 56px top radius, inline z-index 1..7); **not sticky**.
- `src/lib/api/accessors.ts` — server-only `getProfile` / `getResume` / `getExperiences` /
  `getSkills` / `getProjects`.
- `src/lib/presentation/nav.ts` — `NAV_ITEMS` with bilingual labels (Phase 2).
- `src/lib/utils.ts` — `cn` (extendTailwindMerge) + `TYPE_ROLES`.
- `scripts/probe/` — 13 probes wired via `npm run probe`; `phase-03-budget.ts` owns the
  `MOTION_LAYER_PATHS` scope and the closed import allowlist.

### Established Patterns
- Strict TypeScript, no `any`, no magic numbers (QUALITY-03).
- One component/concern per file; sections compose and never fetch (QUALITY-02).
- Server Components by default; client leaves opt in and are the only `"use client"` files.
- `cva` for every closed set (CONVENTIONS (a)); the z-index scale is a closed list
  (CONVENTIONS (e): shells 1-7, grain 60, chrome 70, cursor 80, instrumentation 90 — no
  values between the shell range and 60).
- Decorative layers are `aria-hidden`; one real heading per section (QUALITY-04).
- A built-output assertion must travel with a source assertion (CONVENTIONS (f)).
- 320px is a binding width (QUALITY-05).

### Integration Points
- `src/app/[locale]/page.tsx` — the 7-shell page; the Server Component that awaits the
  aggregate and passes hero/Sobre props.
- `src/app/[locale]/layout.tsx` — mounts `MotionProvider` + `GrainOverlay`; the entrance
  screen and the debug overlay hang off the app shell.
- `docs/CONVENTIONS.md` — (e) gains the `z-85` curtain layer.
- `docs/mockup-spec.json` `interactionArchitecture.entranceSequence` — the fixed timeline:
  curtain 700ms `expo.out` at 0.0s, ignite at 0.5s, unmask at 0.7s, nav stagger at 1.1s,
  lead+socials at 1.3s, cue at 1.6s; "one global timeline, ~2.4s".
- `public/` has no portrait asset and `next.config.ts` declares no `images.remotePatterns` —
  so ABOUT-02's honest ship is the dashed `[SUA FOTO]` placeholder (`01-UI-SPEC.md:506`)
  with `next/image` wired behind the null check.
- `docs/CONVENTIONS.md` (f) applies to the curtain layer and the budget charge.
</code_context>

<specifics>
## Specific Ideas

- Spec geometry to honour verbatim: flashlight idle mid **180px** / core **80px** with a 4s
  stillness breath; pointer midMask **300px** / coreMask **130px**; glowCursor **520px at
  0.22** with a **−260px** offset; cursorRing **28px**, **1.5px** `primary` border,
  **−14px** offset; Sobre reveal offset **12–24px**, **600ms**, stagger **80ms**; hero
  unmask **900ms**.
- Seam numbers: `containerScale 1→0.96`, `y −40px`, `incoming 60vh`, `layersFirst` stagger
  `0.04`, blur capped at 6px (D-14).
- `01-UI-SPEC.md:428-429` locks chrome 70 / cursor 80; the entrance curtain's `z-[999]` and
  `bg-black` predate that contract and are corrected by D-12.
- The `−56px` offset is shared by the section overlap and the Lenis anchor offset — the CTA
  must use the token, not the literal.
</specifics>

<deferred>
## Deferred Ideas

- The remaining 5 section handoffs and `src/lib/motion/use-section-handoff.ts` — Phase 8
  (MOTION-02).
- The global custom cursor that supersedes the hero-only ring — Phase 8 (CURSOR-01 /
  `custom-cursor.tsx`).
- The nav's own rework (top nav → Flip docked pill, active-section tracking) — Phase 7
  (HEADER-01); this phase only drives the entrance's nav-stagger step against the existing
  markup.
- The Lenis `anchors: true` vs explicit `scrollTo` reconciliation — Phase 7 (HEADER-04).
- The 16 micro-interactions sweep — Phase 8 (MOTION-05).
- The physics pile and its body count — Phase 5.
- The portrait asset and `images.remotePatterns` — not available this milestone; the dashed
  placeholder ships instead.
</deferred>
