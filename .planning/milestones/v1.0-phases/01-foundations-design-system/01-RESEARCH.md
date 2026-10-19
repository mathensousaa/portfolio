# Phase 1: Foundations & Design System - Research

**Researched:** 2026-10-15
**Domain:** Tailwind CSS v4 CSS-first design tokens, stacked-panel page architecture, SVG grain overlay, next-themes dark pinning (Next.js 15 App Router / React 19)
**Confidence:** HIGH

> **How this research was verified.** Tailwind and `tailwind-merge` claims below are not recall — they were
> produced by compiling the **installed** `tailwindcss@4.1.14` / `@tailwindcss/postcss@4.1.14` and running the
> **installed** `tailwind-merge@3.3.1` against candidate source in a throwaway probe directory (since deleted).
> Compiled-output line numbers are quoted verbatim. Where a claim rests on the UI-SPEC's prose alone it is
> tagged `[ASSUMED]`; where the UI-SPEC is contradicted by a compile, that is called out in
> **Contract Corrections** below.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Dark-only encoding**
- **D-01:** Keep the shadcn two-set token structure exactly as configured — the `:root` light values plus the `.dark` block — with `next-themes` retained. Nothing is removed or collapsed. — **Reversibility:** costly — undoing means collapsing the palette to a single set and auditing every `dark:` variant across all 58 primitives plus every section written in Phases 4–8; the two-set structure is the contract those components already code against.
- **D-02:** Pin dark by turning off system-following in the provider, so `FOUND-05` is genuinely met. User's stated intent: "keep how it's working right now… it's already configured. You don't need to change anything" — with the one prop flip approved because `enableSystem` otherwise lets an OS-light visitor see the light theme.
- **D-03:** The light CSS stays in `globals.css`, unreachable rather than deleted (per PROJECT.md).
- **D-04:** Section code authors against the semantic theme tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, …) rather than hardcoded dark-only utilities or `dark:` prefixes — the active theme is dark, so semantic tokens resolve correctly and the code stays theme-agnostic.

**Grain overlay**
- **D-05:** Replace the `body::before` rule *and* the separate `<NoiseFilter/>` component with **one self-contained `<GrainOverlay/>`** that owns both the SVG `<filter>` definition and the fixed overlay element. Deletes the CSS hack, the hardcoded `#000` background, and the stray absolute-positioned `<svg>`.
- **D-06:** Use the spec's parameters verbatim: `fractalNoise`, `baseFrequency 0.8`, `numOctaves 3`, `stitchTiles stitch`, `feColorMatrix saturate 0`, `opacity 0.15`, `pointer-events: none`. The existing filter chain (`in="colorNoise"`) references a result the `feTurbulence` never names, so it very likely renders a flat black scrim rather than noise — the rebuild is expected to change the page's texture visibly.
- **D-07:** **Static.** No shimmer, no drift animation.
- **D-08:** Grain sits **under the chrome** — the header and dock must be above `z-60` so nav text stays pixel-crisp. (The spec's z-stack lists sections `1–7` and `grain 60`; no header entry, so this is the explicit resolution.)
- **D-09:** **Uniform opacity 0.15 on every background**, cream included. No per-section adaptation, even though the dark scrim reads noticeably stronger over the cream Experiência section.

**Derived colours**
- **D-10:** The derived colours live as **4 real CSS variables in `:root`/`.dark`**, holding the spec's exact literals, placed beside the existing tokens. — **Reversibility:** costly — undoing means rewriting every use site of those 4 variables across the header (Phase 7), skills (Phase 5) and experience (Phase 6) sections.
- **D-11:** **Exact mockup literals win over palette derivation.** Values: `navPillSurface oklch(0.86 0.03 102)`, `navIdleText oklch(0.3 0.01 56)`, `greenDeep oklch(36% 0.07 157.6)`, `mutedOnCream oklch(0.4 0.01 56)`.
- **D-12:** `photoPlaceholder` is **not** a derived colour — the spec gives it `oklch(0.216 0.006 56.043)`, which is exactly `--card`. Reuse `--card`; do not declare a 5th variable.
- **D-13:** Amend the documented constraint and `FOUND-01` to match the code: the rule becomes "no new **palette** colours — derived values are allowed as named variables holding the spec's literals". PROJECT.md, REQUIREMENTS.md and this file must all tell the same story. — **Reversibility:** costly — `FOUND-01` is referenced by the roadmap and by Phases 4–8 success criteria; re-widening it later means re-auditing every colour decision already made.

**Section shells**
- **D-14:** 7 shells in spec order — hero, sobre, skills, projetos, experiencia, contato, footer — carrying the spec's background sequence **dark, dark, green, dark, cream, green, dark**.
- **D-15:** Each shell gets **`min-h-screen`**, the −56px pull-up, the `56px 56px 0 0` top radius, and its spec z-index (`1–7`). At true scroll scale the overlap is verifiable at every seam before any content exists.
- **D-16:** Shells contain **mono placeholder labels only** (`[ hero ]`, `[ skills ]`, …) — nothing else. Deliberately keeps Phase 1 out of copy that belongs to Phases 4–6 and Phase 7's i18n sweep.
- **D-17:** The **existing hero is wrapped as the hero shell** — still working and visible, restyled properly in Phase 4. The existing entrance screen continues to bridge until then. Nothing is deleted from the route.

**Cleanups folded in (unambiguous, not asked)**
- **D-18:** Delete the Google Fonts `@import` at the top of `globals.css` — `next/font/google` in the layout already loads Inter, Source Serif 4 and JetBrains Mono, so the `@import` is a duplicate render-blocking request.
- **D-19:** Standardize on **`cn` from `src/lib/utils.ts`** (what all 58 shadcn primitives import per the shadcn convention) and delete `cc` plus `src/libs/classes-combine.ts`. — **Reversibility:** costly — undoing means re-migrating every import site plus the layout's `cc(...)` usage back to a second helper.
- **D-20:** Fix the self-referential `--font-sans: var(--font-sans)` (and the mono/serif equivalents) inside the `@theme inline` block.

### the agent's Discretion
- **How the 13-entry type scale is exposed** — named `@utility` classes (e.g. `text-hero-display`, `text-eyebrow`) versus `@theme` font-size entries plus utility classes. Binding constraint from the roadmap: later sections must get their scale from shared reusable classes, never one-off inline values.
- **Where the reusable section-shell primitive lives** and what it is called (`src/components/sections/section.tsx` alongside the existing section files, versus a shadcn-style `src/components/ui/section.tsx`).
- **How the −56px overlap is implemented** (negative `margin-top` on non-first shells versus a transform), as long as there is exactly one source of truth for it.
- **Where the shadcn conventions note and the strict-TypeScript setup land** (a short `CONVENTIONS.md`, or the discipline encoded in `eslint.config.mjs` / `tsconfig.json`), and whether `@typescript-eslint` rules are tightened to enforce no-`any`.

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FOUND-01 | Every design token in the spec maps to a declared CSS variable — the spec's 8 base colours to the existing palette, and the 4 mockup-only values (nav pill surface, nav idle text, deep green, muted-on-cream) to named variables holding the spec's exact literals. No new *palette* colours are invented (amended in Phase 1, D-10..D-13) | Standard Stack § "Token mapping"; Code Examples § "4 derived colour variables"; verified the 8 base `.dark` literals are already byte-identical (`src/globals.css:72-118` vs `docs/mockup-spec.json:122-182`). Only additions are needed. |
| FOUND-02 | Full type scale implemented as reusable classes (display sizes, eyebrows, serif lead, body, mono) | Architecture Patterns § Pattern 1 (`@theme inline` var sets + `@utility text-{role}` + `@source inline(...)` safelist). Compile-verified that all 13 roles can emit as real utilities and be grepped out of the built CSS. |
| FOUND-03 | Page architecture is 7 stacked sections with −56px overlap, 56px top radius, and per-section z-index | Architecture Patterns § Pattern 2 (the shell primitive as single source of truth); Contract Corrections § CC-1 (`min-h-svh`, not `min-h-screen`). |
| FOUND-04 | Grain overlay mounted once at the app root (feTurbulence, opacity 0.15, z-60, `pointer-events: none`) | Architecture Patterns § Pattern 3; Common Pitfalls § P-3 (the existing filter chain is broken and must be replaced, not patched). |
| FOUND-05 | Dark-only at runtime — theme provider forced to dark, no theme toggle in the UI | Architecture Patterns § Pattern 4 (`enableSystem={false}` + server-rendered `className="dark"`); Open Questions § Q-1 (`forcedTheme="dark"` closes the stale-`localStorage` edge case). |
| QUALITY-01 | New primitives follow the shadcn convention (`src/components/ui/`, cva + `cn` + `asChild` + `data-slot`) and `components.json` stays valid for the CLI | Standard Stack § "Convention location"; the shell primitive deliberately lands **outside** `src/components/ui/` so no registry-shaped file is added and `components.json` is untouched. |
| QUALITY-03 | Strict TypeScript, no `any`, no magic numbers; `next lint` and `tsc --noEmit` are green on every commit | Environment Availability (toolchain proven green-run-capable); empirically confirmed `@typescript-eslint/no-explicit-any` already fires as an **error** under the existing flat config — no new dependency needed. |
</phase_requirements>

## Summary

Phase 1 is a pure-CSS-plus-markup foundations phase on an already-scaffolded Next.js 15 / React 19 / Tailwind v4 project. Nothing is installed, nothing is fetched, and no new `src/components/ui/` file is added. The whole phase is four edits — `src/globals.css`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, plus `cn` migration — and two new files (`src/components/grain-overlay.tsx`, `src/components/sections/section.tsx`).

The good news is that the hard parts are **already solved in the repo**: the `.dark` token block is byte-identical to the spec's 8 base colours (`src/globals.css:72-118` against `docs/mockup-spec.json:122-182`), the 58 shadcn primitives already import `cn`, and `next/font` already loads all three families. Phase 1 is a *mapping and architecture* phase, not a redesign.

The load-bearing risk is that **three claims in `01-UI-SPEC.md` are empirically false**, and each one would produce a silently wrong deliverable if the planner trusts the spec over the compiler. They are documented in **Contract Corrections** immediately below: `min-h-screen` does not resolve to `100svh`; `@theme` radii/shadows must not *also* get an `@utility`; and the D-20 font remedy compiles to a literal that discards `next/font`'s metric-adjusted fallback stack. A fourth — the UI-SPEC's claim that `tailwind-merge` "will not silently drop" a type-role class — is false today and **already breaking** the spec's own mandated markup (`class="text-mono-tiny text-muted-foreground"`), which is fixed by a ~6-line `extendTailwindMerge` change in `src/lib/utils.ts`.

**Primary recommendation:** implement the 13 type roles as `@theme inline` variable sets + one `@utility text-{role}` block per role (safelisted with `@source inline(...)`), build one `Section` primitive that owns the `--section-overlap` / `--section-top-radius` / z-index triple, replace the grain hack with a single static `GrainOverlay`, pin dark with `enableSystem={false}` + a server-rendered `html.dark`, and fix `cn` with `extendTailwindMerge` **before** any shell markup is written.

## Contract Corrections (must-read before planning)

Four items where the approved `01-UI-SPEC.md` and the compiler disagree. Each was reproduced against the installed toolchain in this session. **The compiler wins**; the UI-SPEC should be treated as amended by this section.

### CC-1 — `min-h-screen` is `100vh`, not `100svh` (threatens FOUND-03 and Phase 8)

UI-SPEC line ~395 states: *"`min-h-screen` (D-15) resolves to `100svh`, not `100vh`"*. **That is false.**

```
out.css:692:  .min-h-screen {
out.css:693:    min-height: 100vh;
out.css:694:  }
out.css:695:  .min-h-svh {
out.css:696:    min-height: 100svh;
out.css:697:  }
```
`[VERIFIED: compiled output of installed tailwindcss@4.1.14, this session]`

They are two distinct utilities. D-15 names `min-h-screen`, but the *intent* recorded in the UI-SPEC's own prose — the stable-viewport unit that "avoids the mobile address-bar resize jump that would fight ScrollTrigger measurement in Phase 8" — is `svh`. **Action:** shells use `min-h-svh`; the hero shell uses `min-h-[max(900px,100svh)]` (or `--hero-min-height` + `100svh` composed in the shell primitive). Treat the string `min-h-screen` in D-15 as satisfied by intent, not literally.

### CC-2 — do NOT add `@utility` for radii or shadows (they already auto-generate)

The UI-SPEC's "Implementation shape (locked)" implies `@utility` blocks for the new scale entries generally. For **`@theme`-namespace values that already have a utility namespace** (`--radius-*`, `--shadow-*`, `--color-*`) an explicit `@utility` of the same name produces a **duplicate, conflicting rule**:

```
out.css:1071:  .rounded-project-card {
out.css:1072:    border-radius: var(--radius-project-card);
out.css:1073:  }
out.css:1074:  .rounded-project-card {
out.css:1075:    border-radius: 32px;
out.css:1076:  }
out.css:1556:  .shadow-tile {
out.css:1557:    --tw-shadow: 0 2px 0 var(--tw-shadow-color, rgb(0 0 0 / 25%)), 0 14px 28px var(--tw-shadow-color, rgb(0 0 0 / 16%));
out.css:1558:    box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
out.css:1576:  .shadow-tile {
out.css:1577:    box-shadow: var(--shadow-tile);
out.css:1578:  }
```
`[VERIFIED: compiled output of installed tailwindcss@4.1.14, this session]`

Declaring `--radius-project-card: 32px` in `@theme` **already** yields `.rounded-project-card`; declaring `--shadow-tile: …` already yields `.shadow-tile`. **Action:** radii and shadows are `@theme` declarations only — **no** `@utility` blocks for them. Only the 13 type roles need `@utility`, because no Tailwind namespace can express size + family + weight + tracking + leading + `font-style: italic` + `text-transform: uppercase` + `border-bottom` in one class (see CC-4).

### CC-3 — the D-20 font remedy as written discards `next/font`'s adjusted fallback

UI-SPEC lines ~74-79 prescribe: *"Phase 1 rewires the three `@theme inline` entries to real stacks (the same literals the `:root` block holds)"*. Compiled both ways:

```
// CASE A — current code, @theme inline { --font-mono: var(--font-mono) }
out3a.css:9:    --font-mono: var(--font-mono);          // theme layer → CSS cycle (invalid at computed-value time)
out3a.css:1305:  .font-mono { font-family: var(--font-mono); }

// CASE B — UI-SPEC's D-20 remedy, @theme inline { --font-mono: JetBrains Mono, monospace }
out3b.css:9:    --font-mono: JetBrains Mono, monospace;
out3b.css:1306:  .font-mono { font-family: JetBrains Mono, monospace; }   // LITERAL, inlined
```
`[VERIFIED: compiled output of installed tailwindcss@4.1.14, this session]`

CASE B inlines a literal, so `next/font`'s body-scoped `--font-mono` can never win for a `.font-mono` element. The reason CASE A still *looks* fine today is that the **unlayered** `:root { --font-mono: JetBrains Mono, monospace }` in `src/globals.css:66-68` outranks the theme layer, masking the cycle — verified: unlayered `:root` is emitted after the layers at `out3a.css:3740`. So the current state is *latently* broken rather than visibly broken.

Crucially, `next/font/google` in this project registers a **plain, unhashed family name**, so a literal stack is not catastrophic — it just loses the metric-override fallback:

```
.next/static/chunks/[next]_internal_font_google_inter_38d6ad69_module_b52d8e88.css
@font-face {
  font-family: Inter;
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url("../media/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa2JL7W0Q5n_wU-s.7b98b85e.woff2") format("woff2");
```
`[VERIFIED: .next dev build artifact, read this session — caveat: `.next/` may predate the current source]`

**Recommendation (do this):** **delete** the three self-referencing lines (`src/globals.css:169-171`) from `@theme inline` and leave `:root`'s literal stacks (`src/globals.css:66-68`, `116-118`) as the fallback. The utilities then keep `var(--font-*)` indirection, so `next/font`'s body value — which includes the metrics-adjusted `"Inter Fallback"` family — still wins where defined, and the CSS cycle is gone. This satisfies D-20's intent (no self-reference) with a 3-line deletion instead of a 3-line literalization.
**Alternative (idiomatic, larger diff):** rename the `next/font` variables in `src/app/[locale]/layout.tsx:16-29` to non-colliding names (`--font-inter`, `--font-source-serif`, `--font-jetbrains-mono`) and map them in `@theme inline`. Correct but touches more surface for no Phase-1 requirement.
**Do not:** literalize inside `@theme inline`.

### CC-4 — `tailwind-merge` **does** silently drop a type-role class (already breaking the spec's own markup)

UI-SPEC line ~257 claims: *"`tailwind-merge` will not silently drop a role because the classes are registered utilities, not arbitrary values."* **This is false**, and it contradicts the UI-SPEC's own mandated markup at lines ~517-522 (`class="text-mono-tiny text-muted-foreground"`). Ran the installed `tailwind-merge@3.3.1`:

```
--- plain twMerge (current cn) ---
"text-mono-tiny text-muted-foreground" => "text-muted-foreground"     // ← role DROPPED
"text-body text-primary"               => "text-primary"              // ← role DROPPED
"text-mono-tiny text-eyebrow"          => "text-eyebrow"
--- extendTailwindMerge({extend}) ---
"text-mono-tiny text-muted-foreground" => "text-mono-tiny text-muted-foreground"
"text-body text-primary"               => "text-body text-primary"
"text-mono-tiny text-eyebrow"          => "text-eyebrow"              // roles still conflict with each other ✓
"text-base text-primary"               => "text-base text-primary"    // built-in sizes preserved ✓
"text-xl text-muted-foreground"        => "text-xl text-muted-foreground"
--- extendTailwindMerge({override}) ---
"text-base text-primary"               => "text-primary"              // ✗ built-in size destroyed
"text-xl text-muted-foreground"        => "text-muted-foreground"     // ✗ built-in size destroyed
```
`[VERIFIED: installed tailwind-merge@3.3.1, executed this session]`

Cause: an unrecognized `text-*` token falls into the `text-color` group, so the role and the colour land in the same conflict group and last-one-wins deletes the role. **Action:** fix `src/lib/utils.ts` with `extendTailwindMerge` — **`extend`, never `override`** — before any shell markup exists that composes a role with a colour. Full snippet in Code Examples. This is a QUALITY-03/FOUND-02 prerequisite, not a nicety: without it, `text-mono-tiny text-muted-foreground` on the six placeholder headings renders at 16px inherited size.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Design-token declaration (colours, radii, shadows, type scale, rhythm) | Build-time CSS (`src/globals.css` — `:root`, `.dark`, `@theme inline`, `@utility`) | — | Tailwind v4 is CSS-first: there is no `tailwind.config.*`; the stylesheet *is* the token surface. |
| Type-scale class surface | Build-time CSS (`@utility text-{role}`) | Safelist (`@source inline`) | Compile-verified: `@utility` is the only construct that expresses all six properties atomically; the safelist makes all 13 verifiable in built CSS before Phases 4-6 consume them. |
| Class-conflict resolution | Client/build helper (`src/lib/utils.ts` — `extendTailwindMerge`) | — | `cn` runs in components; the merge config must know the 13 role names or it drops them (CC-4). |
| Stacked-panel layout (overlap, top radius, z-index) | Component (`src/components/sections/section.tsx`) | CSS variables | One owner per rule (D-15). Variables hold the values; the primitive applies them; no section file writes a literal. |
| Section surface assignment (`dark`/`green`/`cream` + `data-bg`) | Component (`Section` primitive, prop-driven) | CSS tokens | `data-bg` is the input Phase 7's dock theme + Phase 8's cursor inversion read; it must exist from Phase 1. |
| Page composition (7 shells in order) | Route server component (`src/app/[locale]/page.tsx`) | — | Server component; no state, no IO. |
| Grain overlay | Client-free presentational SVG — mounted in the **app root layout** | CSS (fixed, `z-60`) | Single instance for the whole page (D-05, spec `scope`); lives in `layout.tsx` so it cannot re-render per section. |
| Dark-only enforcement | Runtime provider (`src/components/theme-provider.tsx`) + **server** `html.className` | CSS (`.dark` block) | Two halves: the server-rendered class guarantees first-paint dark with no flash; the provider stops anything from changing it. |
| Font loading | Framework (`next/font/google` in `layout.tsx`) | CSS variables | Single legitimate loader; the `@import` at `globals.css:1` is a duplicate request and is deleted (D-18). |
| i18n | Out of scope Phase 1 | — | Shells carry ASCII mono placeholders; no `messages/*.json` key is added, no `useTranslations` call (D-16). |
| Animation / motion | Out of scope Phase 1 | — | Grain is static (D-07); the page is byte-identical with and without `prefers-reduced-motion`. |

## Standard Stack

### Core

**Phase 1 installs nothing.** Every package below is already present in `package.json` / `node_modules`; the versions were read from the installed trees this session.

| Library | Version (installed) | Purpose in Phase 1 | Why this one |
|---------|--------------------|--------------------|--------------|
| `tailwindcss` | **4.1.14** (`package.json:88` says `^4`) | The whole token layer: `@theme inline`, `@utility`, `@source inline`, `@custom-variant` | Already the project's styling engine; v4 is CSS-first, so there is no config file to migrate — the stylesheet is the surface. |
| `@tailwindcss/postcss` | **4.1.14** | The PostCSS plugin that compiles `src/globals.css` | Wired in `postcss.config.mjs:2`; the only build path. |
| `next` | **15.2.4** (pinned, `package.json:58`) | App Router root layout (server component) hosts `GrainOverlay` and the pinned theme | Fixed by PROJECT.md constraint — do not swap. |
| `react` / `react-dom` | **19.2.0** | Server components for the shells and the grain overlay | Fixed. |
| `next-themes` | **0.4.6** | Dark pinning (`enableSystem={false}`, `defaultTheme="dark"`) | Already the theme layer; D-01/D-02 keep it and flip one prop. |
| `tailwind-merge` | **3.3.1** (`package.json:70` says `^3.1.0`) | `cn` — must be extended with the 13 role names (CC-4) | Already the merge helper inside `cn`; the extension is config, not a new dep. |
| `clsx` | 2.1.1 | `cn` input normalisation | Already present in `src/lib/utils.ts:1`. |
| `typescript` | **5.9.3** | `tsc --noEmit` gate (QUALITY-03) | `tsconfig.json:7` already sets `"strict": true`. |

### Supporting

| Library | Version | Purpose in Phase 1 | When to use |
|---------|---------|--------------------|-------------|
| `tw-animate-css` | 1.4.0 | Imported at `src/globals.css:3` | **Leave untouched.** Phase 1 ships zero animation; removing it is out of scope and would risk the 58 primitives. |
| `class-variance-authority` | 0.7.1 | The shadcn convention the shell primitive should echo (`cva` variants for surface) | Only if the shell gets variants; a plain prop-mapped object is acceptable if simpler. |
| `prettier-plugin-tailwindcss` | 0.6.11 | Class sorting; its `tailwindFunctions` list must swap `cc` → `cn` (D-19) | Edit `.prettierrc:9`. |
| `husky` + `lint-staged` | 9.1.7 / 15.5.0 | The gate that enforces QUALITY-03 on commit | Already installed; `.husky/pre-commit:1-5` runs the three checks. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `@utility text-{role}` per role | Tailwind's native `--text-*` namespace (`--text-body`, `--text-body--line-height`, …) | Compile-verified dead end for this contract: the emitted rule has **no** `font-family`, `font-style`, `text-transform` or `border-bottom` (see Code Examples), so `eyebrow` (uppercase + mono), `serif.lead` (italic + serif) and `email.link` (border-bottom) cannot be expressed. Reject. |
| `extendTailwindMerge({ extend })` | `extendTailwindMerge({ override })` | `override` also fixes the role drop but destroys built-in sizes — measured: `text-xl text-muted-foreground` → `text-muted-foreground`. Reject. |
| Deleting the `@theme inline` `--font-*` lines | Renaming the `next/font` CSS variables and mapping them | Renaming is the more idiomatic Tailwind v4 form but touches `layout.tsx` and every `--font-*` reference for no Phase-1 requirement. Prefer the deletion (CC-3). |
| `min-h-svh` on shells | `min-h-screen` (as D-15 literally names) | `min-h-screen` is `100vh` — it produces the mobile address-bar resize jump the UI-SPEC says it is avoiding, and it feeds that instability into Phase 8's ScrollTrigger measurements. Reject (CC-1). |
| A `Section` primitive in `src/components/sections/` | `src/components/ui/section.tsx` (shadcn-shaped) | Anything under `src/components/ui/` reads as a registry primitive and invites `shadcn add` collisions; the UI-SPEC explicitly says no file lands in `src/components/ui/` so `components.json` stays pristine. Reject. |

**Installation:**
```bash
# none — Phase 1 adds zero dependencies
```
`[VERIFIED: package.json:17-91, installed node_modules versions read this session]`

**Version verification:** versions above were read from `node_modules/<pkg>/package.json` in this session (`tailwindcss 4.1.14`, `@tailwindcss/postcss 4.1.14`, `next-themes 0.4.6`, `next 15.2.4`, `tailwind-merge 3.3.1`, `typescript 5.9.3`, `react 19.2.0`), not from training memory. No registry lookup was needed because nothing is installed.

### Convention location (QUALITY-01, the agent's Discretion item)

Recommendation: **keep the convention note out of a new top-level doc** and instead rely on the two mechanisms that already exist and already pass:

1. `components.json` stays untouched (no file is added under `src/components/ui/`), so ROADMAP criterion 7 is satisfied by construction. `[VERIFIED: components.json:1-22]`
2. The "no `any`" half of QUALITY-03 is **already enforced as an error** — no rule tightening or new package is required:

```
$ npx eslint .tw-probe/lint-probe.ts      # temp file containing `(x: any): any`
  1:26  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  1:32  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
✖ 2 problems (2 errors, 0 warnings)
```
`[VERIFIED: executed this session against eslint.config.mjs:12-14 (`next/typescript`)]`

If the planner wants the conventions *written down*, add a single short `docs/CONVENTIONS.md` — a new doc costs nothing and cannot break the build. Do **not** add eslint plugins or `overrides` in Phase 1: the gate is already green-capable and new lint deps would move a lockfile that no requirement asks to move.

## Package Legitimacy Audit

> Phase 1 installs **zero** external packages. The gate is run for completeness and is trivially clean.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| — | — | — | — | — | — | — |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

*No `npm install`, `pnpm add`, or `npx shadcn@latest add` runs in this phase. All new code is hand-authored
(two React/CSS files) or edits to existing files. The `shadcn add` CLI is exercised only as a **verification**
against `components.json` (ROADMAP criterion 7), which installs nothing into the project when run with a
dry listing. Package-name provenance is therefore not applicable — no package is recommended here that was
discovered via WebSearch or training data.*

## Architecture Patterns

### System Architecture Diagram

```
                        ┌─────────────────────────────────────────────┐
  request ──► route     │ src/app/[locale]/layout.tsx   (SERVER)      │
              [locale]  │  • <html lang suppressHydrationWarning      │
                        │        className="dark">  ◄── first paint   │
                        │  • next/font/google → --font-sans/serif/mono│
                        │  • <body className={cn(vars, "font-sans")}> │
                        └───────────────────────┬─────────────────────┘
                                                │ children
        ┌───────────────────────────────────────┼─────────────────────┐
        │                                       ▼                     │
        │   ┌─────────────────────────────────────────────────────┐   │
        │   │ src/app/[locale]/page.tsx  (SERVER, composes only)  │   │
        │   │  ┌───────────────────────────────────────────────┐  │   │
        │   │  │ 1  hero         z-1   dark    max(900,100svh) │  │   │
        │   │  │ 2  sobre        z-2   dark    −56px           │  │   │
        │   │  │ 3  skills       z-3   GREEN   −56px           │  │   │
        │   │  │ 4  projetos     z-4   dark    −56px           │  │   │
        │   │  │ 5  experiencia  z-5   CREAM   −56px           │  │   │
        │   │  │ 6  contato      z-6   GREEN   −56px           │  │   │
        │   │  │ 7  footer       z-7   dark    −56px           │  │   │
        │   │  └───────────────────────────────────────────────┘  │   │
        │   └─────────────────────────────────────────────────────┘   │
        │                                                             │
        │   ┌─────────────────────────────────────────────────────┐   │
        │   │ <GrainOverlay/>   SERVER · static · z-60 · pointer- │   │
        │   │                    events:none · opacity .15        │   │
        │   │   <svg aria-hidden focusable="false">               │   │
        │   │     <filter id="noiseFilter">feTurbulence .8 ×3     │   │
        │   │     <rect 100%×100% filter="url(#noiseFilter)">      │   │
        │   └─────────────────────────────────────────────────────┘   │
        └─────────────────────────────────────────────────────────────┘
                                │
                                ▼   built at BUILD TIME from
                     ┌───────────────────────────────────────────┐
                     │ :root  (unlayered)  light set + fonts     │
                     │ .dark   (unlayered)  8 base + 4 derived   │
                     │                     6 radii + 3 shadows   │
                     │                     + rhythm vars         │
                     │ @theme inline → --color-*, --radius-*,    │
                     │                 --shadow-*, --type-*      │
                     │ @utility text-{role} ×13                  │
                     │ @source inline("… 13 roles …") safelist   │
                     └───────────────────────────────────────────┘
```

Reading the diagram: the **only** path from spec literals to pixels is
`docs/mockup-spec.json` → the `globals.css` token block → `@theme inline` → `@utility`. No section file, the
shell primitive, or `GrainOverlay` ever contains a raw literal — that is the property the phase is judged on
(ROADMAP criterion 2, verifiable by grep).

### Recommended Project Structure

```
src/
├── globals.css                    # EDIT — token layer (the phase's centre of gravity)
├── app/[locale]/
│   ├── layout.tsx                 # EDIT — html.dark, cn, ThemeProvider, <GrainOverlay/>
│   └── page.tsx                   # EDIT — compose the 7 shells
├── components/
│   ├── grain-overlay.tsx          # NEW — single static SVG grain (absorbs ui/noise-filter)
│   ├── sections/
│   │   ├── section.tsx            # NEW — the shell primitive (single source of truth)
│   │   ├── hero.tsx               # unchanged this phase (wrapped by a shell)
│   │   ├── header.tsx             # EDIT — cc → cn only
│   │   ├── navbar.tsx             # EDIT — cc → cn only
│   │   ├── navbar-link.tsx        # EDIT — cc → cn only
│   │   └── entrance-screen.tsx    # unchanged (still bridges until Phase 4)
│   ├── theme-provider.tsx         # unchanged
│   └── ui/                        # 58 primitives — UNTOUCHED
│       ├── noise-filter.tsx       # DELETE
│       ├── logo.tsx               # EDIT — cc → cn only
│       ├── number-ticker.tsx      # EDIT — cc → cn only
│       └── text-fill.tsx          # EDIT — cc → cn only
├── lib/utils.ts                   # EDIT — extendTailwindMerge (CC-4)
└── libs/classes-combine.ts        # DELETE
```

### Pattern 1: Tailwind v4 CSS-first type scale (`@theme inline` vars + `@utility` + safelist)

**What:** One `@theme inline` block declares a variable set per role (`--type-{role}-size|weight|tracking|leading|family`), and one top-level `@utility text-{role}` block per role consumes those variables into the six properties atomically.
**When to use:** Exactly the 13 roles. Not for radii/shadows/colours (CC-2).
**Why this shape:** `@theme inline` names that match **no** Tailwind namespace are still emitted into `:root` and are resolvable from later rules — compile-verified:

```
out.css:72:    --type-mono-tiny-size: clamp(10px, 0.72vw, 12px);
out.css:73:    --type-mono-tiny-weight: 500;
out.css:74:    --type-mono-tiny-tracking: 0.04em;
out.css:75:    --type-mono-tiny-leading: 1.4;
out.css:76:    --type-mono-tiny-family: var(--font-mono);
...
out.css:1331:  .text-mono-tiny {
out.css:1332:    font-family: var(--type-mono-tiny-family);
out.css:1333:    font-size: var(--type-mono-tiny-size);
out.css:1334:    font-weight: var(--type-mono-tiny-weight);
out.css:1335:    letter-spacing: var(--type-mono-tiny-tracking);
out.css:1336:    line-height: var(--type-mono-tiny-leading);
out.css:1337:  }
```
`[VERIFIED: compiled output of installed tailwindcss@4.1.14, this session]`

**`@utility` coexists with the built-in `text-*` functional utility** — it does not collide, because a static `@utility` name wins over the functional matcher. Verified for `text-mono-tiny` and for `text-eyebrow` (which the functional matcher would otherwise treat as a colour token):

```
out.css:1323:  .text-eyebrow {
out.css:1324:    font-family: var(--font-mono);
out.css:1325:    font-size: 13px;
out.css:1326:    font-weight: 500;
out.css:1327:    letter-spacing: 0.08em;
out.css:1328:    line-height: 1.4;
out.css:1329:    text-transform: uppercase;
out.css:1330:  }
```
`[VERIFIED: compiled output of installed tailwindcss@4.1.14, this session]`

**Safelist the 13 roles.** A role no Phase-1 markup uses is tree-shaken out of the built CSS, so FOUND-02 would be unverifiable until Phase 4. `@source inline(...)` forces emission:

```
out.css:375:  .z-60 {
out.css:376:    z-index: 60;
```
`[VERIFIED: .z-60/z-70 bare values compile, this session]` — and the safelist itself was proven to work for *declared* utilities while emitting **nothing** for undeclared names: a safelisted but undefined `text-eyebrow` produced **0** matching rules in the compiled output, matching the documented behaviour that Tailwind "throw[s] away any tokens that don't map to a utility class the framework knows about" `[CITED: https://tailwindcss.com/docs/detecting-classes-in-source-files]`. **Consequence:** the `@utility` block and the `@source inline(...)` entry must be added in the same edit, or the safelist silently does nothing.

**Structural placement:** `@utility` blocks must be **top-level** in `globals.css` (they register into the utilities layer themselves). Do not nest them inside `@layer base`.

### Pattern 2: The stacked-shell primitive (single source of truth, FOUND-03)

**What:** One `Section` component owning *all four* universal shell facts — `min-h-svh`, the `−56px` pull-up (skipped for the first shell), the `56px 56px 0 0` top radius (skipped for the first shell), and the z-index/surface pairing — driven by an `index` prop.
**When to use:** Every one of the 7 shells, no exceptions.
**Layout mechanism:** `margin-top: var(--section-overlap)` on shells **2–7**, applied *inside the primitive*. **Not a transform** — a transform offsets the sticky containing block Phase 8's `position: sticky; top: 0` handoff depends on. The spec reaches the same conclusion: `sectionHandoff.mechanics.implementationChoice` states *"the CSS overlap (margin-top: -56px + z-index) and ScrollTrigger pin fight each other over spacing; sticky + transform keeps ONE source of truth for layout."*
**Hard prohibition:** the shell root must **not** set `overflow: hidden`. It would clip and break `position: sticky` children (Phase 6 project cards, Phase 8 handoffs). Decorative layers that need clipping clip themselves.
**Surfaces:** map `index → { surface: 'dark' | 'green' | 'cream', z, anchor, bgClass }` in one table inside the primitive; emit `data-bg={surface}` on the shell root — Phase 7's dock-theme swap and Phase 8's cursor inversion read it. The shell writes only semantic token classes (`bg-background`, `bg-tertiary`, `bg-primary`), never a hex/oklch and never a `dark:` prefix (D-04).

**Why the primitive (not a class or a CSS rule):** the roadmap binds *"one source of truth for the seam"*; a React component is the only construct that can also carry `data-bg`, the anchor id, and the heading slot without duplicating them across seven call sites.

### Pattern 3: Static grain overlay (FOUND-04)

**What:** `src/components/grain-overlay.tsx` — a server component (no `'use client'`) rendering one fixed, full-viewport `<svg aria-hidden="true" focusable="false">` that contains **both** the `<filter id="noiseFilter">` definition and the single `<rect width="100%" height="100%" filter="url(#noiseFilter)" />` that applies it. Mounted **exactly once**, in `src/app/[locale]/layout.tsx`.
**When to use:** Always — one instance for the whole page (spec `effects.grain.scope`).
**Filter chain (verbatim from the spec, D-06):**
```jsx
<feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
<feColorMatrix type="saturate" values="0" />
```
`[VERIFIED: docs/mockup-spec.json:2668-2672 — `"markup": "<filter id=\"noiseFilter\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.8\" numOctaves=\"3\" stitchTiles=\"stitch\"/><feColorMatrix type=\"saturate\" values=\"0\"/></filter>"`]`
**Runtime properties:** `position: fixed; inset: 0; z-index: 60; opacity: 0.15; pointer-events: none; mix-blend-mode: normal` — static, no keyframes, no `will-change` (D-07). `z-index: 60` is the spec's value `[VERIFIED: docs/mockup-spec.json:373 — "zIndex": 60]`.

**Why one component owns both the def and the element:** the `filter="url(#noiseFilter)"` reference and the `<filter id="noiseFilter">` definition are one unit of behaviour that breaks if either half is deleted or double-mounted. Splitting them is exactly the bug that exists today (Common Pitfalls § P-3).

### Pattern 4: Dark pinning that keeps the two-set token structure (FOUND-05)

**What:** three coordinated settings, nothing more.

| Where | Value | Why |
|-------|-------|-----|
| `<html>` in `src/app/[locale]/layout.tsx:81` | keep `lang`, keep `suppressHydrationWarning`, **add `className="dark"`** | server-rendered dark → first paint is dark, no flash |
| `ThemeProvider` (`layout.tsx:83-88`) | keep `attribute="class"`, keep `defaultTheme="dark"`, keep `disableTransitionOnChange`, **flip `enableSystem` → `{false}`** | the one approved prop change (D-02) |
| `forcedTheme` | not used by default — see Open Questions § Q-1 | recorded escalation, not applied unilaterally |

**Critical documented gotcha:** next-themes' README states `defaultTheme` is `'system'` by default and — verbatim — *"If `enableSystem` is false, the default theme is `light`"* `[CITED: https://github.com/pacocoursey/next-themes]`. Flipping `enableSystem` to `false` **without** an explicit `defaultTheme="dark"` would pin the site to **light**. The current layout already sets `defaultTheme="dark"` (`src/app/[locale]/layout.tsx:85`), so the flip is safe — but the two props must be read as a pair, and the planner should not "simplify" by dropping `defaultTheme`.

**Why the light CSS stays (D-01, D-03):** all 58 primitives are authored against the shadcn two-set structure. Deleting `:root` would not "clean up" — it would invalidate every component's `dark:` variants. The distinction to preserve is *unreachable, not absent*.

### Anti-Patterns to Avoid

- **Literalizing spec values inside section files.** `mt-[-56px]`, `pt-[112px]`, `text-[clamp(44px,6.8vw,140px)]`, `rounded-[56px]` — every one is a defect. The value lives in `globals.css` or the shell primitive.
- **`@utility` blocks for radii, shadows or colours.** Duplicate-rule-generating (CC-2).
- **Literalizing the font stacks inside `@theme inline`.** Discards `next/font`'s metric-adjusted fallback family (CC-3).
- **Fixing `cn` with `override` instead of `extend`.** Destroys built-in Tailwind sizes (CC-4).
- **`overflow: hidden` on a shell root.** Breaks `position: sticky` for Phases 6 and 8.
- **`transform: translateY(-56px)` for the overlap.** Same problem — offsets the sticky containing block.
- **`z-index: 9999` or any ad-hoc z between the section range and 60.** The current `body::before` uses `9999` (`src/globals.css:193`) and is deleted.
- **`overflow-x: hidden` on `html`/`body` as an overflow fix.** Masks real 320px overflow and can break sticky. Fix at the source.
- **Adding a `theme='light'`-aware toggle, `useTheme().setTheme`, or any `dark:` prefix in new code.** All three are contract violations (D-04, FOUND-05).
- **Authoring a second type-scale class for a mobile breakpoint.** The `clamp()` floors *are* the 320px behaviour; a separate mobile scale is a contract change.
- **Putting the shell primitive or grain overlay in `src/components/ui/`.** Invites `shadcn add` collisions and muddies registry semantics.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Type-scale class with six atomic typographic properties | Inline `style={{}}` objects, a JS object → `className` string, or per-section `text-[…]` literals | `@theme inline` var set + `@utility text-{role}` | Compile-verified the only construct that express all six properties; also what makes the grep-based contract check (`text-[`, `font-size:` → 0 hits) meaningful. |
| Class-conflict merging with custom role names | A hand-written regex/priority sorter, or "just don't merge these" | `extendTailwindMerge` in `cn` | tailwind-merge owns the conflict-group model; a bespoke sorter re-implements it and drifts. Measured fix, 6 lines. |
| Micro-noise / grain texture | A `<canvas>` noise painter, a base64 PNG tile, or a JS `requestAnimationFrame` speckle loop | One static `feTurbulence` SVG filter | Native SVG filter — zero JS, zero network, resolution-independent, and the spec already fixes its parameters. D-07 forbids animating it. |
| Dark-mode enforcement | A `useEffect` that adds `.dark` after mount, a `localStorage` guard, a theme toggle | `enableSystem={false}` + server `html.className="dark"` | Anything mounted runs *after* first paint; a server-rendered class is the only thing that prevents the flash. |
| Duplicate class-merge helper | Keeping both `cn` and `cc` "for safety" | `cn` only (D-19) | Two identical implementations diverge; all 58 primitives already import `cn`. |
| Font loading | Re-adding a Google Fonts `@import`, or a `<link>` in the head | `next/font/google` (already wired) | `next/font` self-hosts, preloads and emits the metric-adjusted fallback automatically; a second `@import` is a duplicate render-blocking request (D-18). |
| Semantic layer for surfaces | A `dark:`-prefixed utility per section, or a runtime "current background" JS state | `data-bg` attribute + semantic tokens | `data-bg` is a declarative, SSR-correct input that Phases 7 and 8 can read without a round-trip through React state. |

**Key insight:** in a CSS-first Tailwind v4 project, almost everything Phase 1 needs is a *declaration*, not code. The failure mode is not "we wrote too little" — it is "we wrote a literal where a token belonged", which is precisely why the phase's acceptance test is a grep, not a visual check.

## Common Pitfalls

### P-1: `min-h-screen` silently means `100vh`
**What goes wrong:** shells use `100vh`; on mobile the address bar collapse/expand resizes the viewport, so sections visibly jump and Phase 8's ScrollTrigger start/end measurements are captured against a viewport that no longer exists.
**Why it happens:** the UI-SPEC asserts `min-h-screen` "resolves to `100svh`". It does not (CC-1) — the two are separate utilities.
**How to avoid:** use `min-h-svh`; hero uses `max(--hero-min-height, 100svh)`.
**Warning signs:** `grep -rn "min-h-screen" src/` returning any hit after Phase 1.

### P-2: A type-role class composed with a colour is silently deleted
**What goes wrong:** `cn('text-mono-tiny text-muted-foreground')` returns only `'text-muted-foreground'`; the placeholder renders at the inherited body size and looks like a styling bug nobody can locate, because the class *is* in the source.
**Why it happens:** tailwind-merge files an unknown `text-*` token into the `text-color` group, so the role and the colour are treated as the same conflict slot and last-wins (CC-4).
**How to avoid:** extend `cn` with the 13 role names via `extendTailwindMerge({ extend })` **before** writing any shell markup.
**Warning signs:** role classes present in JSX but absent in the DOM inspector; only the placeholder headings are affected (they are the only Phase-1 markup that composes a role with a colour).

### P-3: The existing grain filter is broken and patching it reproduces the bug
**What goes wrong:** the page keeps rendering a flat black scrim instead of noise, and because the rebuild "looks like a regression" (D-06) it gets reverted.
**Why it happens:** three independent defects, all present today:
```
src/components/ui/noise-filter.tsx:5:      <feTurbulence type="fractalNoise" baseFrequency="0.6" stitchTiles="stitch" />
src/components/ui/noise-filter.tsx:7:        in="colorNoise"            ← names a result nothing produces
src/globals.css:196:    background: #000;             ← the element being filtered is solid black
```
`[VERIFIED: read this session]`
`baseFrequency` is `0.6` (spec says `0.8`), the `feColorMatrix` reads a result channel that `feTurbulence` never names, and — decisively — the filtered element is filled `#000`, so even a correct filter chain would be filtering a black rectangle.
**How to avoid:** replace the whole construct (D-05). Write the spec chain verbatim onto a `<rect>` inside the overlay SVG. **Expect the page texture to change visibly — that change is the fix, not a regression.**
**Warning signs:** reviewers reporting "the grain used to be stronger" — the old strength was a black overlay at 15% opacity, not noise.

### P-4: The old grain can only ever cover the first viewport
**What goes wrong:** a "fixed" grain that still stops after one screen.
**Why it happens:** the deleted rule was `position: absolute` with `height: 100%` (`src/globals.css:187-192`) — not `fixed` — so it is bounded by its containing block, not the viewport.
**How to avoid:** the new overlay is `position: fixed; inset: 0`. Server-rendered once, it cannot be re-created per section.
**Warning signs:** grain visible over the hero and gone over Experiência.

### P-5: `@theme` auto-generates the utility — an `@utility` of the same name duplicates it
**What goes wrong:** two `.rounded-project-card` / `.shadow-tile` rules land in the stylesheet with different values; the winner depends on emission order and can flip on an unrelated edit.
**Why it happens:** `--radius-*` and `--shadow-*` are Tailwind namespaces; declaring them already creates the utility (CC-2).
**How to avoid:** `@theme` only for radii/shadows/colours. Reserve `@utility` for the 13 type roles.
**Warning signs:** `grep -c "\.rounded-project-card" <built css>` returning 2.

### P-6: A safelisted-but-undeclared utility emits nothing
**What goes wrong:** `@source inline("text-hero-display …")` is added but FOUND-02 verification still finds 0 rules in the built CSS, and the phase is declared broken when the real problem was ordering or a typo.
**Why it happens:** the safelist only *forces* emission of classes Tailwind can resolve; unknown tokens are discarded silently. Verified: a safelisted, undeclared `text-eyebrow` produced **0** rules. `[VERIFIED: compiled this session; CITED: https://tailwindcss.com/docs/detecting-classes-in-source-files]`
**How to avoid:** declare the `@utility` and the safelist entry in the same edit; then verify by grepping the built stylesheet for all 13 names (Validation Architecture, V-2).

### P-7: `@theme inline` self-reference is masked by cascade order
**What goes wrong:** the `--font-*` cycle is judged harmless because the page looks right, so D-20 is "fixed" with a literal that quietly breaks later font work.
**Why it happens:** the **unlayered** `:root` literal (`globals.css:66-68`) outranks the `@layer theme` declaration, so the invalid cycle never becomes visible.
**How to avoid:** delete the three lines (CC-3). Verify by grepping the built CSS for `--font-mono: var(--font-mono)` (must be absent).
**Warning signs:** a "fix" that reintroduces a literal stack inside `@theme inline`.

### P-8: Removing `enableSystem` without `defaultTheme="dark"` pins the site to light
**What goes wrong:** the site flips to light and FOUND-05 fails in the *opposite* direction from the bug being fixed.
**Why it happens:** documented next-themes behaviour — *"If `enableSystem` is false, the default theme is `light`"* `[CITED: https://github.com/pacocoursey/next-themes]`.
**How to avoid:** change `enableSystem` only; leave `defaultTheme="dark"` in place (`src/app/[locale]/layout.tsx:85`). Treat the pair as one decision.

### P-9: `cc → cn` migration that misses a site breaks the build silently until runtime
**What goes wrong:** `next lint` does not resolve imports, and `cc` is imported as a *named* export — deleting `src/libs/classes-combine.ts` while one import remains fails only at `tsc --noEmit`/build.
**Why it happens:** the helper is imported in **7** files, one of them the root layout.
**How to avoid:** migrate all seven, then delete the file, then run `npx tsc --noEmit`. The seven: `src/app/[locale]/layout.tsx:14,82`, `src/components/sections/header.tsx:16`, `src/components/sections/navbar.tsx:24`, `src/components/sections/navbar-link.tsx:21`, `src/components/ui/logo.tsx:6`, `src/components/ui/number-ticker.tsx:70`, `src/components/ui/text-fill.tsx:31`. `[VERIFIED: grep of src/**/*.tsx this session]`
**Warning signs:** `Cannot find module '@/libs/classes-combine'`.

### P-10: `.prettierrc` keeps sorting on a function that no longer exists
**What goes wrong:** class order stops being enforced in `cn()` calls (the shadcn convention) while `lint-staged` still reports success.
**Why it happens:** `.prettierrc:9` lists `tailwindFunctions: ["cc","clsx","twMerge","cva"]` and `"cn"` is absent.
**How to avoid:** swap `cc` → `cn` in the same commit as D-19.
**Warning signs:** unsorted Tailwind classes surviving `prettier --write`.

### P-11: Adding a heading element to the footer shell
**What goes wrong:** heading-level or landmark semantics are wrong from Phase 1 onward and QUALITY-04 has to unwind it later.
**Why it happens:** six of seven shells get an `<h2>`; symmetry tempts a seventh.
**How to avoid:** per the UI-SPEC copy contract the footer marker is `<p … aria-hidden="true">` inside a `<footer>` landmark. Exactly one `<h1>` (inside the wrapped hero) and exactly five `<h2>`s.
**Warning signs:** `grep -c "<h2" src/components/sections/` returning 6.

### P-12: `stitchTiles="stitch"` with a `baseFrequency` on a non-integer tile boundary
**What goes wrong:** visible seam lines in the grain where tiles meet.
**Why it happens:** `stitchTiles="stitch"` only tiles seamlessly when the frequency is an integer multiple of the tile size; a fractional `baseFrequency` can still seam at some zoom levels.
**How to avoid:** the spec locks `baseFrequency="0.8"` and `stitchTiles="stitch"` — use them verbatim (D-06). Because the overlay is a single full-viewport `<rect>` inside a fixed SVG, the tile grid is the viewport, so any seam is a fixed-layout artefact rather than a scrolling one. Do not "tune" `baseFrequency` — the spec value is the contract.
**Warning signs:** a faint vertical/horizontal line at a fixed screen position.

## Code Examples

### The 13 type roles — declaration shape (compile-verified)

```css
/* globals.css — Source: compiled against installed tailwindcss@4.1.14, this session */
@theme inline {
  /* … existing --color-* / --radius-* / --shadow-* entries … */

  /* one set per role; family only where the role is not sans */
  --type-hero-display-size: clamp(44px, 6.8vw, 140px);
  --type-hero-display-weight: 800;
  --type-hero-display-tracking: -0.055em;
  --type-hero-display-leading: 1;

  --type-eyebrow-size: 13px;
  --type-eyebrow-weight: 500;
  --type-eyebrow-tracking: 0.08em;
  --type-eyebrow-leading: 1.4;
  --type-eyebrow-family: var(--font-mono);

  --type-serif-lead-size: clamp(18px, 1.5vw, 22px);
  --type-serif-lead-weight: 400;
  --type-serif-lead-tracking: -0.01em;   /* resolved default — spec leaves tracking open */
  --type-serif-lead-leading: 1.45;
  --type-serif-lead-family: var(--font-serif);

  /* … the remaining 10 roles the same way … */
}

/* top-level — NOT nested in @layer base */
@utility text-hero-display {
  font-family: var(--font-sans);
  font-size: var(--type-hero-display-size);
  font-weight: var(--type-hero-display-weight);
  letter-spacing: var(--type-hero-display-tracking);
  line-height: var(--type-hero-display-leading);
}

@utility text-eyebrow {
  font-family: var(--type-eyebrow-family);
  font-size: var(--type-eyebrow-size);
  font-weight: var(--type-eyebrow-weight);
  letter-spacing: var(--type-eyebrow-tracking);
  line-height: var(--type-eyebrow-leading);
  text-transform: uppercase;              /* from spec: eyebrow.transform */
}

@utility text-serif-lead {
  font-family: var(--type-serif-lead-family);
  font-size: var(--type-serif-lead-size);
  font-weight: var(--type-serif-lead-weight);
  letter-spacing: var(--type-serif-lead-tracking);
  line-height: var(--type-serif-lead-leading);
  font-style: italic;
}

@utility text-email-link {
  font-family: var(--font-sans);
  font-size: var(--type-email-link-size);
  font-weight: var(--type-email-link-weight);
  letter-spacing: var(--type-email-link-tracking);
  line-height: var(--type-email-link-leading);
  border-bottom: 3px solid currentColor;  /* from spec: email.link.borderBottom */
}

/* FOUND-02 is only verifiable if all 13 emit even before Phases 4-6 use them */
@source inline("text-hero-display text-section-display-xxl text-section-display-xl text-section-display-lg text-section-display-md text-card-title-lg text-card-title-md text-email-link text-eyebrow text-serif-lead text-body text-body-compact text-mono-tiny");
```

**All 13 role names** (the `@utility` suffix, the class, and the `tailwind-merge` `extend` entry must agree byte-for-byte):
`hero-display` · `section-display-xxl` · `section-display-xl` · `section-display-lg` · `section-display-md` · `card-title-lg` · `card-title-md` · `email-link` · `eyebrow` · `serif-lead` · `body` · `body-compact` · `mono-tiny`

> **`@utility` cannot take a hyphen-incompatible name.** All 13 above are plain lowercase-with-hyphens and compile. Do not use dotted names (`text-section.display.xl`) — dots are invalid in a utility name.

### The 4 derived colour variables (D-10…D-13)

```css
/* globals.css — in :root AND .dark, beside the existing tokens */
--nav-pill-surface: oklch(0.86 0.03 102);
--nav-idle-text:    oklch(0.3 0.01 56);
--green-deep:       oklch(36% 0.07 157.6);
--muted-on-cream:   oklch(0.4 0.01 56);

/* and in @theme inline, so bg-/text-/border- utilities exist */
--color-nav-pill-surface: var(--nav-pill-surface);
--color-nav-idle-text:    var(--nav-idle-text);
--color-green-deep:       var(--green-deep);
--color-muted-on-cream:   var(--muted-on-cream);
```

Literals verified verbatim against the spec:

```
docs/mockup-spec.json:124:         "oklch": "oklch(0.4 0.01 56)",
docs/mockup-spec.json:134:         "oklch": "oklch(36% 0.07 157.6)",
docs/mockup-spec.json:145:         "oklch": "oklch(0.86 0.03 102)",
docs/mockup-spec.json:155:         "oklch": "oklch(0.3 0.01 56)",
```
`[VERIFIED: docs/mockup-spec.json:122-161, read this session]`

**No 5th variable.** `photoPlaceholder` is `"oklch": "oklch(0.216 0.006 56.043)"` (`docs/mockup-spec.json:175`) which is byte-identical to `.dark --card` (`src/globals.css:75`) — reuse `--card` (D-12).

### `cn` — the tailwind-merge extension (CC-4)

```ts
// src/lib/utils.ts — Source: verified against installed tailwind-merge@3.3.1, this session
import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const TYPE_ROLES = [
  'hero-display',
  'section-display-xxl',
  'section-display-xl',
  'section-display-lg',
  'section-display-md',
  'card-title-lg',
  'card-title-md',
  'email-link',
  'eyebrow',
  'serif-lead',
  'body',
  'body-compact',
  'mono-tiny',
] as const

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: [...TYPE_ROLES] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

Verified outputs with this exact config: `'text-mono-tiny text-muted-foreground'` → preserved; `'text-body text-primary'` → preserved; `'text-mono-tiny text-eyebrow'` → `'text-eyebrow'` (roles still override each other, which is correct); `'text-xl text-muted-foreground'` → `'text-xl text-muted-foreground'` (built-ins intact). `[VERIFIED: executed this session]`

### The shell primitive — the seam's single source of truth

```tsx
// src/components/sections/section.tsx — server component, no 'use client'
// Source: composed from D-14/D-15 + docs/mockup-spec.json:349-356, 378-387, 401-408
import { cn } from '@/lib/utils'

const SURFACES = {
  dark: 'bg-background text-foreground',
  green: 'bg-tertiary text-tertiary-foreground',
  cream: 'bg-primary text-primary-foreground',
} as const

// index 1..7 → spec zIndex (docs/mockup-spec.json:378-387) and background sequence (:421-429)
const SHELLS = [
  { index: 1, id: 'hero',        surface: 'dark',  anchor: '#top' },
  { index: 2, id: 'sobre',       surface: 'dark',  anchor: '#sobre' },
  { index: 3, id: 'skills',      surface: 'green', anchor: '#skills' },
  { index: 4, id: 'projetos',    surface: 'dark',  anchor: '#projetos' },
  { index: 5, id: 'experiencia', surface: 'cream', anchor: '#experiencia' },
  { index: 6, id: 'contato',     surface: 'green', anchor: '#contato' },
  { index: 7, id: 'footer',      surface: 'dark',  anchor: undefined },
] as const

export function Section({
  index,
  className,
  children,
}: {
  index: 1 | 2 | 3 | 4 | 5 | 6 | 7
  className?: string
  children: React.ReactNode
}) {
  const shell = SHELLS[index - 1]
  const isFirst = index === 1

  return (
    <section
      id={shell.anchor?.slice(1)}
      data-bg={shell.surface}
      data-index={index}
      className={cn(
        'relative w-full',
        isFirst ? 'min-h-[max(900px,100svh)]' : 'min-h-svh',
        // the −56px pull-up: from the variable, never a literal (D-15)
        !isFirst && 'mt-[var(--section-overlap)]',
        // 56px top-only radius on every shell but the first (D-15)
        !isFirst && 'rounded-t-[var(--radius-section-top)]',
        SURFACES[shell.surface],
        className,
      )}
      style={{ zIndex: shell.index }}   // 1..7, one value per shell, never reused
    >
      {children}
    </section>
  )
}
```

> **Note for the planner:** `mt-[var(--section-overlap)]` / `rounded-t-[var(--radius-section-top)]` are *variable* references, not literals — they satisfy the "no bracketed literal" rule because the value is not written here. If the reviewer prefers zero bracketed syntax, an equivalent `@utility`/`@layer components` pair (`margin-top: var(--section-overlap)`) is acceptable; the invariant is *the number appears once*.
>
> **`rounded-t-*` generates one radius value for both top corners** — exactly the spec's `56px 56px 0 0`. `[ASSUMED: standard Tailwind corner-utility semantics]` — the executor should confirm the emitted rule reads `border-top-left-radius` + `border-top-right-radius` and nothing else.

### Shell placeholder heading (copy contract, D-16)

```tsx
// inside a shell — Source: 01-UI-SPEC.md § Copywriting Contract
<h2 id="sobre-heading" className="text-mono-tiny text-muted-foreground">
  [ sobre ]
</h2>
```
This is the only markup shape in Phase 1 that exercises CC-4. If `cn` is not yet extended, this renders at the inherited size — the first thing to check when the placeholders look wrong.

### Grain overlay (D-05…D-09)

```tsx
// src/components/grain-overlay.tsx — server component
// Source: docs/mockup-spec.json:2668-2672 (filter markup) + :362-377 (runtime properties)
export function GrainOverlay() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none fixed inset-0 z-60 h-full w-full opacity-15"
    >
      <filter id="noiseFilter">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noiseFilter)" />
    </svg>
  )
}
```

> `z-60` is a valid bare-value utility in v4 (`[VERIFIED: compiled this session]`). If the reviewer prefers the value in the token layer, `z-[60]` or a `--z-grain` theme entry both work; `z-60` is the least ceremony.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `tailwind.config.js` with `theme.extend` | `@theme` / `@theme inline` in the stylesheet | Tailwind v4 (2025) | No JS config exists in this repo; `globals.css` is the token surface. Config-file advice from v3 guides simply does not apply. |
| `@layer utilities { .x { … } }` for custom utilities | `@utility x { … }` | Tailwind v4 | `@utility` registers into the utilities layer, is variant-aware, and does not collide with functional matchers (verified with `text-*`). |
| `darkMode: 'class'` in config | `@custom-variant dark (&:is(.dark *))` | Tailwind v4 | Already present at `src/globals.css:5`; unchanged by this phase. |
| A `body::before` element as the grain overlay | One `<svg>` component owning filter + application | This phase (D-05) | Removes a fixed-but-actually-absolute hack, a hardcoded `#000` fill and a `z-index: 9999`. |
| `defaultTheme` alone to pin a theme | `enableSystem={false}` + explicit `defaultTheme` | next-themes 0.4.x | Documented: disabling system makes `light` the default unless `defaultTheme` is set explicitly. |
| Manual `dark:` variants per component | Semantic tokens + a runtime-pinned theme (D-04) | This phase | Lets 58 primitives and ~8 future sections stay theme-agnostic. |

**Deprecated/outdated:**
- `src/libs/classes-combine.ts` (`cc`) — deleted (D-19). Two byte-identical merge helpers (`cn` at `src/lib/utils.ts:4-6`, `cc` at `src/libs/classes-combine.ts:4-6`) is a divergence waiting to happen; the shadcn convention and the CLI both expect `cn`.
- `src/components/ui/noise-filter.tsx` — deleted (D-05); absorbed into `GrainOverlay`.
- The Google Fonts `@import` at `src/globals.css:1` — deleted (D-18); `next/font/google` is the single loader.
- `body::before` grain rule at `src/globals.css:186-198` — deleted (D-05).
- The self-referential `--font-*` trio at `src/globals.css:169-171` — deleted per CC-3.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `@theme inline` custom properties whose names match no Tailwind namespace (`--type-*`) remain resolvable from `@utility` blocks at runtime | Pattern 1 | Verified by compile in this session, but the *runtime* value resolution in a browser was not exercised. If wrong, the 13 roles render with no size/weight — a loud, immediately visible failure. Mitigation: V-2 greps the built CSS for the `var(--type-…-size)` references inside each role rule. |
| A2 | `rounded-t-*` emits exactly `border-top-left-radius` + `border-top-right-radius` (no bottom corners) | Code Examples § shell primitive | If it also sets bottom radii, the seam's bottom edge would be rounded and panels would not meet flush. Cheap to confirm: inspect one emitted rule. |
| A3 | The `--section-overlap` variable inside `mt-[var(--section-overlap)]` resolves at runtime for all seven shells | Code Examples § shell primitive | If not, no seam overlap appears — visible instantly at any scroll position and the phase's criterion 1 fails. |
| A4 | `docs/mockup-spec.json`'s `eyebrow.transform: "uppercase"` should be part of the `text-eyebrow` role even though the UI-SPEC's 13-role table omits it | Code Examples | Low: Phase 1's placeholders use `text-mono-tiny`, not `text-eyebrow`, so nothing visible changes now. Phase 4/5 eyebrows would render lowercase if this is wrong. Recommend including `text-transform: uppercase` — the spec is the source of truth and `01-UI-SPEC.md`'s own prose says the role sets transform atomically. |
| A5 | The resolved-default values the UI-SPEC locks (card-title leading `1`/`1.05`, `email.link` leading `1.1`, `serif.lead` tracking `-0.01em`, `body`/`body.compact`/`mono.tiny` tracking `0`) are the intended mid-points | Standard Stack / Pattern 1 | If the user wants different defaults, the fix is one line per role in `globals.css` — but changing them *after* Phases 4-6 build against them costs a contract reopen. Worth a confirmation, low build risk. |
| A6 | `next/font/google` in this Next version registers a plain, unhashed family name (`Inter`) so a literal fallback stack still resolves to the self-hosted face | Contract Corrections § CC-3 | Read from a `.next` dev build artifact that may predate the current source. If wrong, the font utilities silently fall back to a locally-installed font or the generic family. Mitigation: the recommended CC-3 fix (delete the cycle) avoids the question entirely. |
| A7 | The `.next` dev-build CSS observed reflects the current `layout.tsx` font configuration | Contract Corrections § CC-3 | The artifact contained a `--font-inter` variable that does not correspond to the current `variable: '--font-sans'` config, which suggests the directory holds stale output. Treated as corroborating, not primary, evidence. |
| A8 | No `AGENTS.md`, `.opencode/AGENTS.md`, `.claude/skills/` or `.agents/skills/` exists, so no project-skill directives constrain this phase | Project Constraints | Verified by directory check this session; if a later session adds one, its directives override recommendations here. |

**If this table is empty:** not applicable — A1-A8 above need no user decision except **A5** (resolved typographic defaults), which the discuss-phase can confirm in one line.

## Open Questions (RESOLVED)

All four questions below are resolved — each item's `RESOLVED:` line is the decision carried into the plans (Q-1 → 01-04 manual check 2; Q-2 → 01-02 task 2; Q-3 → 01-04 task 3; Q-4 → 01-02 task 3). No open question remains.

1. **Should `forcedTheme="dark"` be applied, closing the stale-`localStorage` edge case?**
   - **What we know:** with `enableSystem={false}` + `defaultTheme="dark"` + a server-rendered `html.dark`, nothing in the UI can change the theme, so ROADMAP criterion 4 is met for every fresh visitor. One residual case: a visitor carrying `theme=light` under next-themes' default `storageKey` (`'theme'`) from an older build would be flipped to light after hydration, because a stored value outranks `defaultTheme`. The UI-SPEC records this and bounds the flash to one frame with the server-rendered class.
   - **What's unclear:** whether a one-frame light flash on a returning visitor is acceptable for a portfolio judged on first impression.
   - **Evidence for the escalation:** the next-themes README documents `forcedTheme` as *"Forced theme name for the current page (does not modify saved theme settings)"*, states the page is then *"always dark theme (regardless of user preference), and calling `setTheme` from `useTheme` is now a no-op"*, and documents that the pre-hydration script means the page *"will not flash under any circumstances, including forced themes"*. `[CITED: https://github.com/pacocoursey/next-themes]`
   - **RESOLVED:** ship the locked three settings (D-02) as the plan's default, and add a **verification step** rather than a change: in DevTools, set `localStorage.setItem('theme','light')`, hard-reload, and confirm the page stays dark through first paint. If it does not, apply `forcedTheme="dark"` — one prop, contradicting no locked decision (the UI-SPEC itself records it as the escalation).

2. **Does `text-eyebrow` own `text-transform: uppercase`?**
   - **What we know:** the spec gives `eyebrow` `"transform": "uppercase"` (`docs/mockup-spec.json:308`); the UI-SPEC's 13-role table row 9 omits a transform column value, while its prose says a role class sets "family, size, weight, letter-spacing, line-height and transform **atomically**".
   - **What's unclear:** whether the omission is deliberate or a table-simplification.
   - **RESOLVED:** include `text-transform: uppercase` (assumption A4). No Phase-1 markup consumes the role, so the change is free now and prevents a Phase 4/5 correction. Also keep the placeholder string lowercase (`[ sobre ]`) — the transform handles the visual casing.

3. **Should the convention note become `docs/CONVENTIONS.md`?**
   - **What we know:** no `AGENTS.md` or skills directory exists; QUALITY-01 is enforced structurally by an untouched `components.json` and QUALITY-03's `no-any` half is already an error under `eslint.config.mjs`.
   - **What's unclear:** whether the phase should produce a written artifact for later phases to read.
   - **RESOLVED:** a short `docs/CONVENTIONS.md` is cheap and harmless; new lint dependencies are not (they move the lockfile for no requirement). This is a documentation task, not a verification task.

4. **What is the Phase-1 stance on the spec's unnamed 5th colour?**
   - **What we know:** `greenDeep.usage` in the spec reads `"company name on cream (oklch(0.4 0.09 157.6))"` — hue 157.6, chroma 0.09 — which is **not** `--muted-on-cream` (hue 56, chroma 0.01). The locked decision set covers exactly 4 derived variables. `[VERIFIED: docs/mockup-spec.json:137-140]`
   - **What's unclear:** nothing for Phase 1.
   - **RESOLVED:** declare only the 4 (D-12/D-13) and carry the note forward: **Phase 6 must resolve the company-name colour** by using `--tertiary` at eyebrow size or by raising a 5th derived variable through the same mechanism — never by inlining the literal. The UI-SPEC already records this; the planner should keep it visible in Phase 6's context rather than re-deriving it.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | build, lint, `tsc` | ✓ | v22.16.0 | — |
| npm / pnpm | `lint-staged`, husky hooks | ✓ | npm present (pnpm-style `node_modules/.pnpm` layout) | — |
| `tailwindcss` | token layer | ✓ | 4.1.14 | — |
| `@tailwindcss/postcss` | build | ✓ | 4.1.14 | — |
| `next` | app router | ✓ | 15.2.4 | — |
| `typescript` | `tsc --noEmit` | ✓ | 5.9.3 | — |
| `eslint` + `eslint-config-next` | `next lint` | ✓ | `^9` / 15.2.4 | — |
| `next-themes` | FOUND-05 | ✓ | 0.4.6 | — |
| `tailwind-merge` | `cn` (CC-4 fix) | ✓ | 3.3.1 | — |
| `husky` + `lint-staged` | pre-commit gate | ✓ | 9.1.7 / 15.5.0 | — |
| Test framework (jest/vitest/playwright) | automated phase tests | **✗** | — | See Validation Architecture — the phase gate is `tsc --noEmit` + `next lint` + `next build` + built-CSS greps. Installing a framework is **not** in scope and would violate the no-install posture. |
| Browser for manual seam verification | ROADMAP criteria 1, 3, 4 | ✓ | any Chromium/Firefox | Playwright is available on the machine via the `webapp-testing` skill if a scripted check is wanted — but no install lands in this repo. |

**Missing dependencies with no fallback:**
- none that block execution.

**Missing dependencies with fallback:**
- **No test framework is installed** (`[VERIFIED: no `test`/`tests`/`e2e`/`__tests__` directory, no `vitest.config.*`/`jest.config.*`/`playwright.config.*`, and `package.json:5-11` defines only `dev`/`build`/`start`/`lint`/`prepare` — checked this session]`). The phase is verifiable without one: its assertions are all *static* facts (built CSS contains N rules; source contains no literals; the page renders 7 stacked sections). Validation Architecture below specifies those checks as commands rather than test files.

## Validation Architecture

> `workflow.nyquist_validation` is absent from `.planning/config.json` (the file does not exist), so validation sections are **enabled** by default. **No test framework exists in this repo** — the map below is therefore deliberately command-and-artifact based, and Wave 0 must not add a dependency.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | **none installed** — and none is added. Verification runs on the existing toolchain: `next lint`, `tsc --noEmit`, `next build`, plus `grep` over the built stylesheet. |
| Config file | `eslint.config.mjs` (flat config, `next/core-web-vitals` + `next/typescript` + `prettier`), `tsconfig.json` (`"strict": true`), `postcss.config.mjs`, `.husky/pre-commit` |
| Quick run command | `npx tsc --noEmit && npx next lint` |
| Full suite command | `npm run build && npx tsc --noEmit && npx next lint` then the built-CSS greps below |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| FOUND-01 | 8 base spec colours present in `.dark`; exactly 4 derived vars declared in `:root` and `.dark`; no 5th; each `--color-*` entry exists in `@theme inline` | static (grep) | `grep -c "oklch" src/globals.css`; assert each of `--nav-pill-surface`, `--nav-idle-text`, `--green-deep`, `--muted-on-cream` appears 2× (root + dark) and `--photo-placeholder` 0×; assert `--color-nav-pill-surface` etc. present | n/a — assertion script, not a test file |
| FOUND-02 | All 13 role classes emit as real utilities with resolved size/weight/tracking/leading | static (grep built CSS) | `npm run build` then for each of the 13 names: `grep -c "\.text-<role> {" <built css>` == 1, and the rule body references `var(--type-<role>-size)` | ❌ Wave 0 — write `scripts/verify-phase-1.sh` (or a `node -e` one-liner) |
| FOUND-02 | No section or shell file writes typographic literals | static (grep) | `grep -rnE "text-\[|font-size:|font-weight:|letter-spacing:|line-height:" src/components/sections src/components/grain-overlay.tsx` → **0 hits** | ❌ Wave 0 — same script |
| FOUND-03 | 7 shells in order; each non-first has `mt` → `var(--section-overlap)`; each non-first has top radius → `var(--radius-section-top)`; z-index 1..7 | static (grep) + manual | `grep -c "<Section" src/app/[locale]/page.tsx` == 7; `grep -c "overflow-hidden" src/components/sections/section.tsx` == 0 | ❌ Wave 0 — grep + the manual check below |
| FOUND-03 | **The overlap is visible at every one of the 6 seams** at true scroll scale | **manual / browser** | open `npm run dev`, scroll top→bottom, count 6 seams where the previous panel is revealed by 56px | n/a (visual) |
| FOUND-04 | `GrainOverlay` mounted exactly once; filter chain matches the spec verbatim; `z-60`, `pointer-events: none`, `opacity 15`, static | static (grep) | `grep -c "<GrainOverlay" src/app/[locale]/layout.tsx` == 1; `grep -c "baseFrequency=\"0.8\"" src/components/grain-overlay.tsx` == 1; `grep -c "baseFrequency=\"0.6\"" src/` == 0; `grep -c "noiseFilter" src/components/ui/` == 0 | ❌ Wave 0 — same script |
| FOUND-04 | The overlay never intercepts a click or a text selection | **manual / browser** | select text through the overlay; click a link beneath it | n/a (visual) |
| FOUND-05 | `enableSystem={false}`; `defaultTheme="dark"`; `html className="dark"`; no `setTheme` anywhere; no theme toggle in the tree | static (grep) | `grep -c "enableSystem={false}" src/app/[locale]/layout.tsx` == 1; `grep -rn "setTheme\|ThemeToggle\|theme-toggle" src/` → 0 hits | ❌ Wave 0 — same script |
| FOUND-05 | Site stays dark when the OS prefers light, and with a stale `theme=light` in localStorage | **manual / browser** | DevTools → emulate `prefers-color-scheme: light` → reload; then `localStorage.setItem('theme','light')` → hard reload | n/a (visual) — see Open Question 1 |
| QUALITY-01 | `components.json` still valid; no new file under `src/components/ui/` | static (grep) | `git status --short src/components/ui` shows only deletions/edits, zero additions; `npx shadcn@latest info` resolves | n/a |
| QUALITY-03 | `tsc --noEmit` green; `next lint` green; no `any`; no magic numbers | static | `npx tsc --noEmit && npx next lint`; `grep -rn ": any" src/` → 0 hits; `grep -rn "mt-\[-\|pt-\[1\|rounded-\[56\|z-\[9999" src/` → 0 hits | n/a — the toolchain is the test |
| QUALITY-03 | The gate actually refuses a breaking commit | **manual** | `git commit` with a deliberate type error; confirm `.husky/pre-commit` blocks it | n/a — ROADMAP criterion 6 |

### Sampling Rate

- **Per task commit:** `npx tsc --noEmit && npx next lint` (mirrors `.husky/pre-commit:1-5`, so a green local run predicts a green hook).
- **Per wave merge:** `npm run build` + the built-CSS grep set (FOUND-01/02/04 assertions).
- **Phase gate:** `npm run build` + `tsc --noEmit` + `next lint` all green, all static greps at their expected counts, and the three manual browser checks (6 visible seams; grain un-intercepting across the full scroll; dark under an OS-light preference) confirmed — before `/gsd-verify-work`.

### Wave 0 Gaps

- [ ] `scripts/verify-phase-1.sh` — the single grep-based assertion script covering FOUND-01/02/03/04/05 and the QUALITY-03 literal checks. A shell script or a `node -e` snippet is sufficient; **do not add a test framework**.
- [ ] Built-CSS path discovery for the greps: the stylesheet filename under `.next/static/css/` is content-hashed, so the script must glob (`find .next -name "*.css"`) rather than hard-code a name.
- [ ] No `tests/conftest.py` analogue, no shared fixtures, no framework install — explicitly **out of scope**. The phase's facts are static, and adding a runner would breach the no-install posture that keeps the Package Legitimacy Audit trivially clean.

*(If the planner prefers zero new files: the same assertions can live as the plan's `<verify>` blocks executed inline with `grep`/`node -e`. The script is a convenience, not a requirement — but the FOUND-02 "13 of 13 emitted" assertion is the one check that cannot be done by eye and must be automated somewhere.)*

## Security Domain

> `security_enforcement` is absent from `.planning/config.json` (no such file), so this section is included.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | **no** | No auth surface exists in this milestone (static portfolio; backend is a separate repo with API-key auth). |
| V3 Session Management | **no** | No session, no cookies, no server state added by this phase. |
| V4 Access Control | **no** | No protected resource; all content is public by design. |
| V5 Input Validation | **no** | Phase 1 introduces **no input** — no form, no query parsing, no user-derived string. The only new strings are 6 hardcoded ASCII placeholders and 7 fixed shell ids. |
| V6 Cryptography | **no** | Nothing is hashed, signed or encrypted in this phase. **Never hand-roll anyway** — the milestone's only crypto-adjacent surface is Phase 2's API client transport. |
| V14 Data Protection | **no** | The phase ships no personal data. (Note for later phases: the CV-derived mock data in Phase 2 **is** personal data and belongs to the sibling backend's data-protection story.) |
| V1/V7/V9 (logging, error handling) | **no** | No IO, so no failure path to log or present (the UI-SPEC's error-state rows are explicitly "None in this phase"). |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation | Phase-1 relevance |
|---------|--------|--------------------|-------------------|
| Third-party CSS-execution via a compromised dependency's stylesheet | Tampering | Zero new dependencies; `tw-animate-css` / shadcn CSS already trusted and unchanged | **This phase's de-facto main control** — the no-install posture is the security posture. |
| Supply-chain drift via an unvetted `shadcn add` | Tampering / Elevation | `components.json.registries` is `{}` (no third-party registry), and the CLI is used for *verification only* | `[VERIFIED: components.json:21]` — keep it empty; a later phase declaring a registry inherits the `shadcn view` vetting gate. |
| CSS-injection through a value read from the DOM (e.g. a class string built from `data-*`) | Tampering | The `data-bg` attribute carries a **closed union** (`'dark' \| 'green' \| 'cream'`) mapped through a literal lookup table — never interpolated into a class name | Implement the shell primitive with the `SURFACES[...]` lookup as shown, not template-string concatenation. |
| Referrer/CDN leakage from a re-added font `@import` | Information Disclosure | Delete the `@import` (D-18); `next/font` self-hosts | A duplicate Google Fonts request exposes a third-party origin on every page load. |
| Z-index/pointer-events misuse creating a clickjacking-like overlay | Spoofing | `pointer-events: none` on `GrainOverlay`; **no** `z-index: 9999` anywhere; the chrome owns `> 60` | `pointer-events: none` is a **security-relevant** requirement here, not just a UX nicety: a full-viewport overlay without it swallows every click on the page. |
| `target="_blank"` reverse-tabnabbing | Tampering | `rel="noopener noreferrer"` | No external link is added in Phase 1; the rule binds Phase 4/6 (`documents/github` links). |

**Non-findings recorded deliberately:** no `dangerouslySetInnerHTML`, no `eval`, no dynamic `import()` from a variable, and no user-controlled CSS in this phase's diff. `GrainOverlay` renders static JSX only. The phase therefore **reduces** attack surface (one fewer `@import`, one fewer global CSS rule, one fewer unused component) rather than adding to it.

### Security-relevant decisions the planner must preserve

1. `pointer-events: none` on `GrainOverlay` (FOUND-04) — do not omit it "temporarily" while styling.
2. `components.json.registries` stays `{}` — do not introduce a third-party registry in this phase.
3. `data-bg` → class mapping must be a literal lookup; never build a class name from an attribute value.
4. No `z-index` above 60 except the chrome (70) and the future cursor (80) — a full-viewport element above the content with pointer events enabled is the single most likely accidental security-adjacent defect in a stacked-panel layout.

## Sources

### Primary (HIGH confidence)
- **Compiled output of the installed toolchain** (`tailwindcss@4.1.14` + `@tailwindcss/postcss@4.1.14`, `tailwind-merge@3.3.1`) — throwaway probe, executed this session; all line-numbered quotes above.
- **Installed `eslint` flat config** (`eslint.config.mjs:12-14`) — `no-explicit-any` rule probe, executed this session.
- `docs/mockup-spec.json` — read this session: `designSystem.colors` (:122-182), `typography.scale` (:237-347), `radii` (:349-356), `shadows` (:357-361), `effects.grain` (:362-377), `zIndex` (:378-387), `layoutRhythm` (:401-408), `pageArchitecture` (:410-430), `assets.grainFilter` (:2668-2672), `implementation.sectionComponents` (:2675-2684).
- `src/globals.css`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/components/theme-provider.tsx`, `src/components/ui/noise-filter.tsx`, `src/lib/utils.ts`, `src/libs/classes-combine.ts`, `components.json`, `tsconfig.json`, `eslint.config.mjs`, `.prettierrc`, `postcss.config.mjs`, `.husky/pre-commit`, `package.json` — all read this session.
- `.next/static/chunks/[next]_internal_font_google_inter_38d6ad69_module_b52d8e88.css` — dev build artifact showing `@font-face { font-family: Inter; … }` (caveat: may be stale; see A7).

### Secondary (MEDIUM confidence)
- `https://tailwindcss.com/docs/detecting-classes-in-source-files` — `@source inline()` safelisting syntax; "throw[s] away any tokens that don't map to a utility class the framework knows about".
- `https://tailwindcss.com/docs/theme` and `https://tailwindcss.com/docs/adding-custom-styles` — `@theme inline`, `@utility`, `--text-*` sibling-variable convention (fetched earlier in this session).
- `https://github.com/pacocoursey/next-themes` — `enableSystem`/`defaultTheme` pairing, `forcedTheme` semantics, "will not flash … including forced themes", default `storageKey = 'theme'`.

### Tertiary (LOW confidence)
- None used as the basis for a recommendation. Items leaning on training knowledge are tagged `[ASSUMED]` in the Assumptions Log and none of them is load-bearing for the phase's success criteria.

## Metadata

**Confidence breakdown:**
- **Standard stack: HIGH** — every version read from the installed tree this session; zero packages recommended for installation, so package-legitimacy risk is nil.
- **Architecture: HIGH** — the type-scale, shell, grain and dark-pinning shapes were each compiled or executed against the installed toolchain, and four UI-SPEC claims were corrected with pasted compiler output rather than argued from documentation.
- **Pitfalls: HIGH** — P-1 through P-11 are grounded in either a compile/execute result or a file read this session; P-12 is the one soft item (SPEC-parameter tiling behaviour) and is flagged as such in its own text.
- **Validation: MEDIUM** — the factual basis (no test framework) is verified, and the static assertions are concrete; but the three browser checks are manual and their outcomes depend on a rendered page that does not exist yet.
- **Security: HIGH** — the phase is nearly threat-free by construction, and the four preserved decisions are all mechanically checkable.

**Research date:** 2026-10-15
**Valid until:** ~2026-11-14 (30 days). The load-bearing findings are pinned to installed versions (`tailwindcss@4.1.14`, `tailwind-merge@3.3.1`, `next-themes@0.4.6`) and would need re-verification only if those pins move. The `min-h-screen` vs `min-h-svh` and `@utility` duplicate-emission findings are Tailwind-major-version facts and should be re-compiled rather than trusted if Tailwind 5 lands.
