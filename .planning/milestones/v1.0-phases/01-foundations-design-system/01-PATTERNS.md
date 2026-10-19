# Phase 1: Foundations & Design System - Pattern Map

**Mapped:** 2026-10-15
**Files analyzed:** 12 (2 new, 8 edited, 2 deleted)
**Analogs found:** 11 / 12 (only `globals.css` has no external analog — it is the sole stylesheet)

> **Consumers of this file:** the planner reads `## File Classification` to bucket files into plans, then
> `## Pattern Assignments` for per-file code to copy, then `## Shared Patterns` for the cross-cutting
> conventions every file inherits. All analog paths below are git-`ls-files`-verified tracked source (no
> gitignored mirror paths).

---

## File Classification

| New/Modified File | Action | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|--------|------|-----------|----------------|---------------|
| `src/globals.css` | edit | config (token/theme layer) | transform (spec literal → CSS var → utility) | *in-file*: its own `@theme inline` + `:root`/`.dark` blocks | self (no other stylesheet exists) |
| `src/components/sections/section.tsx` | **new** | component (shell primitive) | render / composition | `src/components/ui/card.tsx` | role-match |
| `src/components/grain-overlay.tsx` | **new** | component (presentational SVG) | render (static) | `src/components/ui/noise-filter.tsx` | exact (absorbed + rebuilt) |
| `src/app/[locale]/layout.tsx` | edit | route (server layout) | request-response (SSR) | *itself* + `cn` convention | self |
| `src/app/[locale]/page.tsx` | edit | route (server page) | request-response (SSR composition) | *itself* | self |
| `src/components/theme-provider.tsx` | edit | provider (client wrapper) | event-driven (theme state) | *itself* | self (prop flip is in `layout.tsx`, file body unchanged) |
| `src/lib/utils.ts` | edit | utility (class-merge) | transform (pure) | `src/libs/classes-combine.ts` | exact (byte-identical twin, being deleted) |
| `src/libs/classes-combine.ts` | **delete** | utility (class-merge) | transform (pure) | — | removed (D-19) |
| `src/components/ui/noise-filter.tsx` | **delete** | component (SVG filter) | render (static) | — | removed (D-05) |
| `src/components/sections/header.tsx` | edit | component (client chrome) | render | `src/lib/utils.ts` (`cn`) | role-match (import swap only) |
| `src/components/sections/navbar.tsx` | edit | component | render | `src/lib/utils.ts` (`cn`) | role-match (import swap only) |
| `src/components/sections/navbar-link.tsx` | edit | component (client) | render | `src/lib/utils.ts` (`cn`) | role-match (import swap only) |
| `src/components/ui/logo.tsx` | edit | component (primitive, project-local) | render | `src/lib/utils.ts` (`cn`) | role-match (import swap only) |
| `src/components/ui/number-ticker.tsx` | edit | component (client primitive) | render | `src/lib/utils.ts` (`cn`) | role-match (import swap only) |
| `src/components/ui/text-fill.tsx` | edit | component (client primitive) | render | `src/lib/utils.ts` (`cn`) | role-match (import swap only) |
| `.prettierrc` | edit | config | — | *itself* | self (swap `cc`→`cn`) |
| `docs/CONVENTIONS.md` | *optional new* | doc | — | none | no analog (greenfield doc) |

### Classification notes
- **The 6 `cc`→`cn` import-swap files** (`header.tsx`, `navbar.tsx`, `navbar-link.tsx`, `logo.tsx`,
  `number-ticker.tsx`, `text-fill.tsx` — 7 sites incl. `layout.tsx:14`) are **not separate pattern
  assignments** — they all take the same trivial edit. Handled once under `## Shared Patterns § Class-merge
  migration`.
- **`globals.css`, `layout.tsx`, `page.tsx` have no external analog** — they are the project's only
  stylesheet / only root layout / only index route. Their "analog" is their own existing structure, quoted
  below so the edits match the established shape.
- **`theme-provider.tsx` is listed for completeness**: D-02's flip (`enableSystem` → `false`) happens at the
  **call site in `layout.tsx`**, not inside this file. The file body is unchanged. No plan task should edit it.

---

## Pattern Assignments

### `src/lib/utils.ts` (utility, transform) — **DO THIS FIRST (CC-4 prerequisite)**

**Analog:** `src/libs/classes-combine.ts` — byte-identical twin, to be deleted (D-19).

**Current state — `src/lib/utils.ts` (lines 1-6, the whole file):**
```ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Current state — `src/libs/classes-combine.ts` (lines 1-6, confirms the twin):**
```ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cc(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Target shape** (CC-4 — `extend`, never `override`; role names must match the 13 `@utility` suffixes
byte-for-byte):
```ts
import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const TYPE_ROLES = [
  'hero-display', 'section-display-xxl', 'section-display-xl', 'section-display-lg',
  'section-display-md', 'card-title-lg', 'card-title-md', 'email-link', 'eyebrow',
  'serif-lead', 'body', 'body-compact', 'mono-tiny',
] as const

const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: [...TYPE_ROLES] }] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```
**Why it is the prerequisite:** the only Phase-1 markup that composes a role with a colour is the placeholder
heading `text-mono-tiny text-muted-foreground` (UI-SPEC lines 517-522). With plain `twMerge`, that string
collapses to `text-muted-foreground` and the placeholder renders at inherited 16px. Land this edit **before**
any shell markup (P-2, CC-4).

---

### `src/components/sections/section.tsx` (component, render) — **NEW**

**Analog:** `src/components/ui/card.tsx` — the closest existing component convention: `cn(...)` + a
`data-slot` attribute + `React.ComponentProps<'div'>` spread + `className` override appended last.

**Convention excerpt — `src/components/ui/card.tsx` (lines 1-16):**
```tsx
import * as React from 'react'

import { cn } from '@/lib/utils'

function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn(
        'flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-sm',
        className,
      )}
      {...props}
    />
  )
}
```

**Lookup-table + `cva`-variant idiom — `src/components/ui/badge.tsx` (lines 7-24, 26-34):**
```tsx
const badgeVariants = cva('inline-flex w-fit …', {
  variants: { variant: { default: '…', secondary: '…', outline: '…' } },
  defaultVariants: { variant: 'default' },
})

function Badge({ className, variant, asChild = false, ...props }: …) {
  const Comp = asChild ? Slot : 'span'
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}
```

**Target shape** (from RESEARCH `Code Examples § shell primitive`; research recommends a plain
`index → { surface, anchor }` lookup table rather than `cva` — the surface map is closed and the z-index
must be paired with it):
```tsx
import { cn } from '@/lib/utils'

const SURFACES = {
  dark: 'bg-background text-foreground',
  green: 'bg-tertiary text-tertiary-foreground',
  cream: 'bg-primary text-primary-foreground',
} as const

const SHELLS = [
  { index: 1, id: 'hero',        surface: 'dark',  anchor: '#top' },
  { index: 2, id: 'sobre',       surface: 'dark',  anchor: '#sobre' },
  { index: 3, id: 'skills',      surface: 'green', anchor: '#skills' },
  { index: 4, id: 'projetos',    surface: 'dark',  anchor: '#projetos' },
  { index: 5, id: 'experiencia', surface: 'cream', anchor: '#experiencia' },
  { index: 6, id: 'contato',     surface: 'green', anchor: '#contato' },
  { index: 7, id: 'footer',      surface: 'dark',  anchor: undefined },
] as const

export function Section({ index, className, children }: {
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
        isFirst ? 'min-h-[max(900px,100svh)]' : 'min-h-svh',   // CC-1: svh, NOT min-h-screen
        !isFirst && 'mt-[var(--section-overlap)]',
        !isFirst && 'rounded-t-[var(--radius-section-top)]',
        SURFACES[shell.surface],
        className,
      )}
      style={{ zIndex: shell.index }}
    >
      {children}
    </section>
  )
}
```

**Invariants the planner must preserve:**
- **`data-bg` is a closed union mapped through `SURFACES[...]`** — never template-string a class from the
  attribute. Phase 7's dock theme and Phase 8's cursor inversion read `data-bg` (UI-SPEC § Surface contract).
- **`min-h-svh`, not `min-h-screen`** (CC-1 — the research's Contract Correction overrides D-15's literal
  wording; `min-h-screen` compiles to `100vh`).
- **No `overflow-hidden` on the shell root** (prohibition — breaks `position: sticky` for Phases 6/8).
- **`margin-top`, never `transform: translateY`** for the −56px pull-up (offsets the sticky containing block).
- `mt-[var(...)]` / `rounded-t-[var(...)]` are *variable* references, not literals — the number appears once,
  in `globals.css`.

---

### `src/components/grain-overlay.tsx` (component, static render) — **NEW**

**Analog:** `src/components/ui/noise-filter.tsx` — the SVG `<filter>` definition being absorbed and rebuilt
(D-05). Its current chain is broken and is the anti-pattern to avoid.

**Current (broken) analog — `src/components/ui/noise-filter.tsx` (lines 1-15):**
```tsx
export const NoiseFilter = () => (
  <svg className="absolute top-0">
    <title>Noise Filter</title>
    <filter id="noiseFilter">
      <feTurbulence type="fractalNoise" baseFrequency="0.6" stitchTiles="stitch" />
      <feColorMatrix
        in="colorNoise"                                     /* ← names a result nothing produces */
        type="matrix"
        values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0"
      />
      <feComposite operator="in" in2="SourceGraphic" result="monoNoise" />
      <feBlend in="SourceGraphic" in2="monoNoise" mode="screen" />
    </filter>
  </svg>
)
```
Three defects to delete, not port: `baseFrequency="0.6"` (spec says `0.8`); `in="colorNoise"` references a
result `feTurbulence` never names; and the element the old rule filtered was `background: #000`
(`globals.css:196`), so even a correct chain filtered a black rectangle (P-3).

**Target shape** (D-05…D-09 — server component, no `'use client'`, one instance):
```tsx
export function GrainOverlay() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none fixed inset-0 z-60 h-full w-full opacity-15"
    >
      <filter id="noiseFilter">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noiseFilter)" />
    </svg>
  )
}
```
**Invariants:** `position: fixed; inset: 0` (not `absolute` — the old rule was `absolute` + `height:100%` and
only ever covered viewport 1, P-4); `z-60` (bare v4 value, compile-verified); `pointer-events: none` is
**security-relevant** — a full-viewport overlay without it swallows every click. Static — no keyframes, no
`will-change` (D-07). Both the `<filter>` def and the `<rect>` live in this one component (D-05).

---

### `src/globals.css` (config, transform) — **EDIT (no external analog; in-file structure is the pattern)**

**Analog:** the file's own `@theme inline` block and `:root`/`.dark` token sets — the shapes the additions
must match.

**In-file analog 1 — `@theme inline` mapping convention (`src/globals.css:121-151`):**
```css
@theme inline {
	--color-background: var(--background);
	--color-foreground: var(--foreground);
	--color-card: var(--card);
	--color-primary: var(--primary);
	--color-tertiary: var(--tertiary);
	--color-tertiary-foreground: var(--tertiary-foreground);
	--color-muted-foreground: var(--muted-foreground);
	…
	--radius-sm: calc(var(--radius) - 4px);
	--radius-md: calc(var(--radius) - 2px);
	--radius-lg: var(--radius);
	--radius-xl: calc(var(--radius) + 4px);
	…
	--font-sans: var(--font-sans);     /* ← the self-reference cycle (D-20 / CC-3) */
	--font-mono: var(--font-mono);
	--font-serif: var(--font-serif);
}
```
The 4 derived colours follow this exact shape — real var in `:root`/`.dark`, exposed as `--color-*` here
(UI-SPEC § "The 4 derived colours"):
```css
/* in :root AND .dark, beside the existing tokens */
--nav-pill-surface: oklch(0.86 0.03 102);
--nav-idle-text:    oklch(0.3 0.01 56);
--green-deep:       oklch(36% 0.07 157.6);
--muted-on-cream:   oklch(0.4 0.01 56);
/* and in @theme inline */
--color-nav-pill-surface: var(--nav-pill-surface);
--color-nav-idle-text:    var(--nav-idle-text);
--color-green-deep:       var(--green-deep);
--color-muted-on-cream:   var(--muted-on-cream);
```
**No 5th variable** (D-12): `photoPlaceholder` is byte-identical to `--card`; reuse `--card`.

**In-file analog 2 — `@layer base` where the deletions land (`src/globals.css:174-203`):**
```css
@layer base {
	* { @apply border-border outline-ring/50; }
	body { @apply bg-background text-foreground; }
  .container {
    @apply px-3 md:px-4 lg:px-6 xl:px-8 mx-auto inset-x-0 w-full;
  }
  body::before {              /* ← DELETE this whole rule (D-05) */
    position: absolute;
    left: 0; top: 0; content: '';
    width: 100%; height: 100%;
    z-index: 9999;            /* ← the prohibited ad-hoc z */
    pointer-events: none;
    opacity: 15%;
    background: #000;         /* ← the hardcoded black scrim */
    filter: url(#noiseFilter);
  }
  html { @apply font-sans; }
}
```

**Edits this file must carry (all keyed to CONTEXT/RESEARCH):**
1. **Delete** `@import url('https://fonts.googleapis.com/...')` at line 1 (D-18 — `next/font/google` is the
   single loader).
2. **Add** the 4 derived colour vars to `:root` + `.dark` + their `--color-*` entries (D-10…D-13).
3. **Add** the 6 spec radii (`--radius-section-top`, `--radius-project-card`, `--radius-tile`,
   `--radius-project-image`, `--radius-photo`, `--radius-pill`) and 3 shadows (`--shadow-tile`,
   `--shadow-tile-hard`, `--shadow-project-card`) — **in `@theme` only, NO `@utility`** (CC-2: these
   namespaces auto-generate the utility; an explicit `@utility` duplicates the rule). Watch — `--radius-section-top`
   is consumed via `var()`, while `--radius-project-card` etc. get `.rounded-project-card` for free.
4. **Add** the 13 type-role token sets to `@theme inline` + 13 top-level `@utility text-{role}` blocks +
   the `@source inline(...)` safelist — **all in the same edit** (P-6: a safelisted-but-undeclared utility
   emits nothing).
5. **Delete** the `body::before` rule (D-05).
6. **Delete** the three self-referential `--font-*` lines (CC-3 — deletion, *not* the UI-SPEC's literalization;
   literalizing discards `next/font`'s metric-adjusted fallback).
7. **Add** the layout rhythm variables (`--section-overlap`, `--radius-section-top`, `--gutter`,
   `--gutter-hero`, `--pad-*`, `--hero-min-height`, `--touch-target`) — UI-SPEC § Spacing scale — the single
   source of truth the shell primitive reads.

**Type-scale declaration shape (RESEARCH `Code Examples`, compile-verified):**
```css
@theme inline {
  --type-hero-display-size: clamp(44px, 6.8vw, 140px);
  --type-hero-display-weight: 800;
  --type-hero-display-tracking: -0.055em;
  --type-hero-display-leading: 1;

  --type-eyebrow-size: 13px;
  --type-eyebrow-family: var(--font-mono);
  /* … the remaining roles the same way … */
}

/* TOP-LEVEL — do NOT nest inside @layer base */
@utility text-hero-display {
  font-family: var(--font-sans);
  font-size: var(--type-hero-display-size);
  font-weight: var(--type-hero-display-weight);
  letter-spacing: var(--type-hero-display-tracking);
  line-height: var(--type-hero-display-leading);
}

@source inline("text-hero-display text-section-display-xxl text-section-display-xl text-section-display-lg text-section-display-md text-card-title-lg text-card-title-md text-email-link text-eyebrow text-serif-lead text-body text-body-compact text-mono-tiny");
```
The 13 role names (must match `@utility` suffix, class, and `TYPE_ROLES` in `cn` byte-for-byte):
`hero-display` · `section-display-xxl` · `section-display-xl` · `section-display-lg` · `section-display-md` ·
`card-title-lg` · `card-title-md` · `email-link` · `eyebrow` · `serif-lead` · `body` · `body-compact` ·
`mono-tiny`.

---

### `src/app/[locale]/layout.tsx` (route/server layout) — **EDIT**

**Analog:** itself. Quote the block being changed.

**Current — imports (`src/app/[locale]/layout.tsx:7-14`):**
```tsx
import '@/globals.css'
import { GoogleAnalytics } from '@next/third-parties/google'
import { GA_ID } from '@/config/environment'
import { NoiseFilter } from '@/components/ui/noise-filter'   // ← remove (D-05)
import { routing } from '@/i18n/routing'
import { ThemeProvider } from '@/components/theme-provider'
import { Inter, Source_Serif_4, JetBrains_Mono } from 'next/font/google'
import { cc } from '@/libs/classes-combine'                 // ← swap to cn (D-19)
```

**Current — the html/body/provider block (`src/app/[locale]/layout.tsx:79-98`):**
```tsx
  return (
    <>
      <html lang={locale} suppressHydrationWarning>
        <body className={cc(sans.variable, serif.variable, mono.variable)}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem                          {/* ← flip to {false} (D-02) */}
            disableTransitionOnChange
          >
            <NextIntlClientProvider messages={messages}>
              {children}
              <NoiseFilter />                     {/* ← replace with <GrainOverlay/> (D-05) */}
            </NextIntlClientProvider>
          </ThemeProvider>
        </body>
        <GoogleAnalytics gaId={GA_ID} />
      </html>
    </>
  )
```

**Target deltas (three settings, no more — UI-SPEC § Dark-Only Runtime Contract):**
| Change | Before | After |
|--------|--------|-------|
| `<html>` | `lang={locale} suppressHydrationWarning` | add server-rendered `className="dark"` (first paint dark, no flash) |
| `ThemeProvider` | `enableSystem` | `enableSystem={false}` — **keep `defaultTheme="dark"`** (P-8: dropping it pins *light*) |
| body class helper | `cc(...)` | `cn(...)` from `@/lib/utils` |
| overlay mount | `<NoiseFilter />` | `<GrainOverlay />` (exactly once) |

Import swaps: `NoiseFilter` → `GrainOverlay` from `@/components/grain-overlay`; `cc` → `cn` from `@/lib/utils`.

---

### `src/app/[locale]/page.tsx` (route/server page) — **EDIT**

**Analog:** itself — the only index route; current file composes the existing hero.

**Current — `src/app/[locale]/page.tsx` (lines 1-15, whole file):**
```tsx
import { LoadingScreen } from '@/components/sections/entrance-screen'
import { Header } from '@/components/sections/header'
import Hero from '@/components/sections/hero'

export default function Home() {
  return (
    <>
      <LoadingScreen />
      <div className="relative inset-x-0 mx-auto w-full max-w-[1920px]">
        <Header className="max-w-[1920px]" />
        <Hero />
      </div>
    </>
  )
}
```

**Target shape (D-14/D-17):** compose **7 `<Section index={n}>` shells** in spec order; wrap the existing
`<Hero />` as shell 1's child (still working, `<h1>` preserved); each of shells 2-6 carries a mono
placeholder `<h2>`; shell 7 is a `<footer>` landmark with a `<p aria-hidden>`. `LoadingScreen` continues to
bridge (D-17).

```tsx
// placeholder heading shape — the one markup that exercises CC-4 (UI-SPEC § Copywriting Contract)
<h2 id="sobre-heading" className="text-mono-tiny text-muted-foreground">
  [ sobre ]
</h2>
```
Placeholder table (exact strings, lowercase ASCII bracket-wrapped): `[ sobre ]` · `[ skills ]` ·
`[ projetos ]` · `[ experiencia ]` (uses `text-muted-on-cream`) · `[ contato ]` · footer `[ footer ]`
(`<p aria-hidden="true">`). Hero shell gets **no** placeholder — the wrapped `<Hero />` already owns the
page's one `<h1>`.

---

### `src/components/theme-provider.tsx` (provider) — **NO EDIT** (recorded for completeness)

D-02's flip is at the **call site in `layout.tsx`**, not here. The file stays as-is (lines 1-11):
```tsx
'use client'
import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'

export function ThemeProvider({ children, ...props }: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
```

---

## Shared Patterns

### Class-merge migration: `cc` → `cn` (D-19)
**Source:** `src/lib/utils.ts` (canonical `cn`); **Apply to:** the 7 import sites below, then delete
`src/libs/classes-combine.ts`.
The edit is mechanical: change `import { cc } from '@/libs/classes-combine'` → `import { cn } from '@/lib/utils'`
and every `cc(` → `cn(`. Verified sites (all git-tracked):
```
src/app/[locale]/layout.tsx:14,82     src/components/sections/header.tsx:6,16
src/components/sections/navbar.tsx:3,24              src/components/sections/navbar-link.tsx:4,21
src/components/ui/logo.tsx:1,6        src/components/ui/number-ticker.tsx:1
src/components/ui/text-fill.tsx:2
```
**Warning (P-9):** `next lint` does not resolve imports; deleting `classes-combine.ts` with one `cc(` import
left fails only at `tsc --noEmit`/build. Migrate all 7 → delete file → `npx tsc --noEmit`.

### `.prettierrc` mirror (D-19)
**Source:** `.prettierrc:9`; **Apply to:** the same migration commit.
Current: `"tailwindFunctions": ["cc", "clsx", "twMerge", "cva"]` → swap `"cc"` for `"cn"` (P-10: otherwise
class sorting silently stops being enforced in `cn()` calls).

### shadcn component convention (QUALITY-01)
**Source:** `src/components/ui/card.tsx`, `badge.tsx`, `button.tsx`; **Apply to:** the shell primitive.
`cn` from `@/lib/utils` + `data-slot="<name>"` + `React.ComponentProps<'element'>` spread + `className` passed
last through `cn(base, className)` (card.tsx:5-16). `cva` for closed variant sets (badge.tsx:7-24,
button.tsx:7-40). **No new file lands in `src/components/ui/`** — `components.json` stays untouched and valid
(QUALITY-01). The shell primitive lives in `src/components/sections/` (research § Alternatives rejects
`ui/section.tsx`).

### Semantic-token surface rule (D-04)
**Source:** `src/globals.css` `@theme inline` + `.dark`; **Apply to:** shell primitive, page composition.
Section code writes `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-tertiary`,
`text-tertiary-foreground`, `bg-primary`, `text-primary-foreground`, `text-muted-on-cream` — **never** a
hex/oklch literal and **never** a `dark:` prefix (the active theme is always dark, so semantic tokens resolve
correctly). `--muted-foreground` is a **dark-surface only** token — prohibited on cream and green (UI-SPEC
§ Blocked reuse).

### Strict TypeScript / no magic numbers (QUALITY-03)
**Source:** `tsconfig.json:7` (`"strict": true`), `eslint.config.mjs:12-14` (`next/typescript` — already emits
`@typescript-eslint/no-explicit-any` as an **error**), `.husky/pre-commit`; **Apply to:** every file.
- No `any`, no `text-[…]` literals in section/shell/overlay files, no `mt-[-56px]`, no `z-[9999]`.
- The value lives in `globals.css` (as a var) or the shell primitive (as a var reference), never in a section.
- Gate: `npx tsc --noEmit && npx next lint` per commit (mirrors the husky hook).

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `docs/CONVENTIONS.md` (optional) | doc | — | Greenfield doc — no existing conventions file. RESEARCH Open Question 3 recommends it as a cheap, harmless artifact; **not required** (QUALITY-01 is enforced structurally, QUALITY-03's no-`any` half is already an error). Do **not** add lint deps to satisfy it. |

**Not listed as "no analog":** `globals.css` / `layout.tsx` / `page.tsx` — they have in-file/self analogs
quoted above. `theme-provider.tsx` is unchanged.

---

## Metadata

**Analog search scope:** `src/components/**` (58 `ui/` primitives + 6 `sections/` files), `src/lib/`,
`src/libs/`, `src/app/[locale]/`, `components.json`, `.prettierrc`, `tsconfig.json`, `eslint.config.mjs`,
`postcss.config.mjs`.
**Files scanned:** 22 (direct reads) + directory enumeration of `src/components/ui/` and
`src/components/sections/`.
**Tracked-source gate:** all named analog paths verified via `git ls-files` (non-empty). No
`.gsd/capabilities/` mirror paths appear. The two `**new**` files (`section.tsx`, `grain-overlay.tsx`) do not
yet exist — their analogs are existing tracked source.
**Key patterns identified:**
1. Component convention = `cn` (`@/lib/utils`) + `data-slot` + `ComponentProps<'el'>` + `className` appended
   last; `cva` for closed variant sets (card.tsx, badge.tsx, button.tsx).
2. The shell primitive is the **single source of truth** for the seam — `margin-top: var(--section-overlap)`,
   `rounded-t-[var(--radius-section-top)]`, `min-h-svh`, `zIndex 1..7`, `data-bg` closed union.
3. Fill order: the CSS-first Tailwind v4 token layer (`@theme inline` → `@utility` → `@source inline`) is the
   only path spec literals take to pixels; no section writes a literal.
4. Shared cross-cutting edits: `cn` extension (CC-4 prerequisite) + `cc`→`cn` migration (D-19) + `.prettierrc`
   swap must land together and **before** shell markup.
**Pattern extraction date:** 2026-10-15
