# Phase 1: Foundations & Design System - Context

**Gathered:** 2026-10-15
**Status:** Ready for planning

<domain>
## Phase Boundary

The seams every later phase composes on: the token layer, the editorial type scale, the −56px stacked-section page architecture, the grain overlay, and dark-only enforcement at runtime.

Delivers: an updated `src/globals.css` (token mapping, the 4 amended derived variables, type-scale classes), the app root wrapping 7 stacked section shells with their backgrounds/radii/z-indexes, a single self-contained grain overlay component, and the theme pinned to dark. This is also where the shadcn convention and the strict-TypeScript / no-magic-numbers discipline are established as the working standard for every later phase.

Not in this phase: any real section content, section animation, the custom cursor, the header/dock, i18n copy, or metadata. Those belong to Phases 4–8.

</domain>

<decisions>
## Implementation Decisions

### Dark-only encoding
- **D-01:** Keep the shadcn two-set token structure exactly as configured — the `:root` light values plus the `.dark` block — with `next-themes` retained. Nothing is removed or collapsed. — **Reversibility:** costly — undoing means collapsing the palette to a single set and auditing every `dark:` variant across all 58 primitives plus every section written in Phases 4–8; the two-set structure is the contract those components already code against.
- **D-02:** Pin dark by turning off system-following in the provider, so `FOUND-05` is genuinely met. User's stated intent: "keep how it's working right now… it's already configured. You don't need to change anything" — with the one prop flip approved because `enableSystem` otherwise lets an OS-light visitor see the light theme.
- **D-03:** The light CSS stays in `globals.css`, unreachable rather than deleted (per PROJECT.md).
- **D-04:** Section code authors against the semantic theme tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, …) rather than hardcoded dark-only utilities or `dark:` prefixes — the active theme is dark, so semantic tokens resolve correctly and the code stays theme-agnostic.

### Grain overlay
- **D-05:** Replace the `body::before` rule *and* the separate `<NoiseFilter/>` component with **one self-contained `<GrainOverlay/>`** that owns both the SVG `<filter>` definition and the fixed overlay element. Deletes the CSS hack, the hardcoded `#000` background, and the stray absolute-positioned `<svg>`.
- **D-06:** Use the spec's parameters verbatim: `fractalNoise`, `baseFrequency 0.8`, `numOctaves 3`, `stitchTiles stitch`, `feColorMatrix saturate 0`, `opacity 0.15`, `pointer-events: none`. The existing filter chain (`in="colorNoise"`) references a result the `feTurbulence` never names, so it very likely renders a flat black scrim rather than noise — the rebuild is expected to change the page's texture visibly.
- **D-07:** **Static.** No shimmer, no drift animation.
- **D-08:** Grain sits **under the chrome** — the header and dock must be above `z-60` so nav text stays pixel-crisp. (The spec's z-stack lists sections `1–7` and `grain 60`; no header entry, so this is the explicit resolution.)
- **D-09:** **Uniform opacity 0.15 on every background**, cream included. No per-section adaptation, even though the dark scrim reads noticeably stronger over the cream Experiência section.

### Derived colours
- **D-10:** The derived colours live as **4 real CSS variables in `:root`/`.dark`**, holding the spec's exact literals, placed beside the existing tokens. — **Reversibility:** costly — undoing means rewriting every use site of those 4 variables across the header (Phase 7), skills (Phase 5) and experience (Phase 6) sections.
- **D-11:** **Exact mockup literals win over palette derivation.** Values: `navPillSurface oklch(0.86 0.03 102)`, `navIdleText oklch(0.3 0.01 56)`, `greenDeep oklch(36% 0.07 157.6)`, `mutedOnCream oklch(0.4 0.01 56)`.
- **D-12:** `photoPlaceholder` is **not** a derived colour — the spec gives it `oklch(0.216 0.006 56.043)`, which is exactly `--card`. Reuse `--card`; do not declare a 5th variable.
- **D-13:** Amend the documented constraint and `FOUND-01` to match the code: the rule becomes "no new **palette** colours — derived values are allowed as named variables holding the spec's literals". PROJECT.md, REQUIREMENTS.md and this file must all tell the same story. — **Reversibility:** costly — `FOUND-01` is referenced by the roadmap and by Phases 4–8 success criteria; re-widening it later means re-auditing every colour decision already made.

### Section shells
- **D-14:** 7 shells in spec order — hero, sobre, skills, projetos, experiencia, contato, footer — carrying the spec's background sequence **dark, dark, green, dark, cream, green, dark**.
- **D-15:** Each shell gets **`min-h-screen`**, the −56px pull-up, the `56px 56px 0 0` top radius, and its spec z-index (`1–7`). At true scroll scale the overlap is verifiable at every seam before any content exists.
- **D-16:** Shells contain **mono placeholder labels only** (`[ hero ]`, `[ skills ]`, …) — nothing else. Deliberately keeps Phase 1 out of copy that belongs to Phases 4–6 and Phase 7's i18n sweep.
- **D-17:** The **existing hero is wrapped as the hero shell** — still working and visible, restyled properly in Phase 4. The existing entrance screen continues to bridge until then. Nothing is deleted from the route.

### Cleanups folded in (unambiguous, not asked)
- **D-18:** Delete the Google Fonts `@import` at the top of `globals.css` — `next/font/google` in the layout already loads Inter, Source Serif 4 and JetBrains Mono, so the `@import` is a duplicate render-blocking request.
- **D-19:** Standardize on **`cn` from `src/lib/utils.ts`** (what all 58 shadcn primitives import per the shadcn convention) and delete `cc` plus `src/libs/classes-combine.ts`. — **Reversibility:** costly — undoing means re-migrating every import site plus the layout's `cc(...)` usage back to a second helper.
- **D-20:** Fix the self-referential `--font-sans: var(--font-sans)` (and the mono/serif equivalents) inside the `@theme inline` block.

### the agent's Discretion
- **How the 13-entry type scale is exposed** — named `@utility` classes (e.g. `text-hero-display`, `text-eyebrow`) versus `@theme` font-size entries plus utility classes. Binding constraint from the roadmap: later sections must get their scale from shared reusable classes, never one-off inline values.
- **Where the reusable section-shell primitive lives** and what it is called (`src/components/sections/section.tsx` alongside the existing section files, versus a shadcn-style `src/components/ui/section.tsx`).
- **How the −56px overlap is implemented** (negative `margin-top` on non-first shells versus a transform), as long as there is exactly one source of truth for it.
- **Where the shadcn conventions note and the strict-TypeScript setup land** (a short `CONVENTIONS.md`, or the discipline encoded in `eslint.config.mjs` / `tsconfig.json`), and whether `@typescript-eslint` rules are tightened to enforce no-`any`.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design + motion contract
- `docs/mockup-spec.json` — the implementation contract. Phase 1 keys: `designSystem` (colors, typography.scale, radii, shadows, effects.grain, zIndex, motion, layoutRhythm), `pageArchitecture` (order, backgroundSequence, overlap model), `sections[].background | .layout`, `assets.grainFilter`, `implementation.sectionComponents`.
- `../mockups/Portfólio — Matheus de Sousa Finished.html` — the approved visual mockup (outside this repo, in the sibling `mockups/` folder). The visual source of truth for token fidelity and the stacked-panel seams.
- `../mockups/Portfólio — Skills & Stack v2 (gravity pile).html` — skills section mockup; relevant from Phase 5 onward, and useful here for the green-section surface.

### Project state
- `.planning/PROJECT.md` — project constraints and locked decisions. The "New colour variables" constraint line is amended by D-13.
- `.planning/REQUIREMENTS.md` — Phase 1 coverage: `FOUND-01..05`, `QUALITY-01`, `QUALITY-03`. `FOUND-01` is reworded by D-13.
- `.planning/ROADMAP.md` — Phase 1 goal, deliverable, 7 success criteria, and the spec keys list.

### Code this phase touches
- `src/globals.css` — the token sets, `@theme inline` mapping, the `body::before` grain hack, and the duplicate font `@import`.
- `src/app/[locale]/layout.tsx` — the app root: `next/font` setup, `ThemeProvider` (`defaultTheme="dark" enableSystem`), the `<NoiseFilter/>` mount, and `<html lang>`.
- `src/components/theme-provider.tsx` — the next-themes wrapper being re-configured (D-02).
- `src/components/ui/noise-filter.tsx` — the SVG filter definition to be absorbed into `<GrainOverlay/>`.
- `src/lib/utils.ts` — the canonical `cn` (D-19).
- `src/libs/classes-combine.ts` — the duplicate `cc` to be deleted (D-19).
- `components.json` — the shadcn CLI config that must stay valid so `npx shadcn@latest add <primitive>` keeps working.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/ui/` — **58** shadcn primitives. The section shells and type-scale classes must be consistent with their conventions (`cva` variants, `cn`, `data-slot`).
- `cn` (`src/lib/utils.ts`) — the merge helper the primitives already use; becomes the single canonical one.
- `NoiseFilter` (`src/components/ui/noise-filter.tsx`) — its `<filter id="noiseFilter">` definition is the seed for `<GrainOverlay/>`; the same primitive chain, moved somewhere the overlay owns it.
- Existing sections `src/components/sections/{hero,header,navbar,navbar-link,mobile-header-content,entrance-screen}.tsx` — the hero is wrapped (D-17), the header is reworked in Phase 7.
- Hooks `src/hooks/{use-mobile,use-fit-text,use-first-visit,use-first-visit-sync,use-cv-download}.ts` — available for later phases; none needed by Phase 1.

### Established Patterns
- **Tailwind v4 CSS-first.** `@theme inline` maps `--color-*` onto the `:root` variables; `@custom-variant dark (&:is(.dark *))` defines the dark variant. New scale entries and the 4 derived vars must follow this same shape.
- **shadcn component convention.** `cva` + `cn` + `data-slot`, primitives under `src/components/ui/`, CLI-driven via `components.json`.
- **Fonts via `next/font/google`** with CSS variables `--font-sans/serif/mono` applied on `<body>` — the single legitimate font loader.
- **All copy flows through next-intl** (`messages/en.json`, `messages/pt-BR.json`) — which is exactly why the shells carry mono placeholders rather than real headings.
- **The `.container` utility** lives in `@layer base` with responsive padding; the shells should use it or match it.
- **Token values already match the spec.** The `.dark` block's 8 base colours are byte-identical to `designSystem.colors` — no value changes are needed there, only additions.

### Integration Points
- `<html>` / `<body>` in `src/app/[locale]/layout.tsx` — where the enforced dark class, the `<GrainOverlay/>` mount, and the font variables attach.
- `src/app/[locale]/page.tsx` — where the 7-shell stacked document gets composed (currently home to the existing hero).
- The `@theme inline` block in `globals.css` — where the type scale and the 4 derived variables land.
- **The z-index contract** (`sections 1–7`, `grain 60`, chrome `> 60`) — Phase 1 establishes it; Phases 7 and 8 must honor it for the dock and the custom cursor.

</code_context>

<specifics>
## Specific Ideas

- **Grain, exact:** `feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"` → `feColorMatrix type="saturate" values="0"`, overlay at `opacity: 0.15`, `pointer-events: none`, `z-index: 60`, one instance for the whole page.
- **Derived colour literals (exact, from the spec):** `navPillSurface oklch(0.86 0.03 102)` · `navIdleText oklch(0.3 0.01 56)` · `greenDeep oklch(36% 0.07 157.6)` · `mutedOnCream oklch(0.4 0.01 56)`.
- **Radii from the spec:** section `56px 56px 0 0` · project card `32px` · tile `16px` · project image `16px` · photo `4px` · pill `999px`.
- **Page order + backgrounds:** hero (dark), sobre (dark), skills (green), projetos (dark), experiencia (cream), contato (green), footer (dark).
- **Z-stack:** sections `1,2,3,4,5,6,7`; grain `60`; header/dock above `60`.
- The mockups are the fidelity reference for the four derived colours — the user chose exact literals over palette derivation precisely so the approved mockup renders unchanged.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 1-Foundations & Design System*
*Context gathered: 2026-10-15*
