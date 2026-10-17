# Phase 3: Motion Scaffold & Reveal Primitives - Pattern Map

**Mapped:** 2026-10-17
**Files analyzed:** 13 (8 new, 5 modified)
**Analogs found:** 12 / 13

> **Architecture note (this phase inverts Phase 2's shape).** Phase 2 was server-first with **no
> provider** and deliberately left `src/app/[locale]/layout.tsx` untouched ("there is no provider to
> mount" — 02-PATTERNS.md:7-14). Phase 3 is the **first provider mount**: `MotionProvider` slots
> between `NextIntlClientProvider` and `children`. Every new module splits into one of three tiers,
> and the tier decides the analog:
>
> | Tier | Files | Marker | Analog family |
> |------|-------|--------|---------------|
> | **Client leaf / provider** | `motion-provider.tsx`, `reveal.tsx`, `split-reveal.tsx`, `debug-overlay.tsx` | `'use client'` | `entrance-screen.tsx`, `number-ticker.tsx`, `theme-provider.tsx` |
> | **Shared constant module (isomorphic)** | `eases.ts`, `tokens.ts`, `fallback-matrix.ts`, `physics-registry.ts` | none | `section.tsx`, `presentation/tiles.ts`, `utils.ts` |
> | **Build / tooling** | `scripts/probe/phase-03-*.ts` | `run()` export | `phase-02-criteria.ts`, `phase-02-content.ts`, `phase-02-boundary.ts` |
>
> **Three directories do not exist yet** (verified: `ls src/lib/motion src/providers
> src/components/motion` → all ENOENT). `src/providers/` is a new folder named by the spec's
> `implementationFiles`; `src/components/motion/` mirrors the existing `src/components/sections/`.
> **No file goes under `src/components/ui/`** (CONVENTIONS (a)).
>
> **`@gsap/react`'s `useGSAP` is the deliberate anti-analog.** It is installed (2.1.2) and imported
> **nowhere** in `src/`. The one existing GSAP precedent — `entrance-screen.tsx`, raw `useEffect`
> with no autorevert — is the shape this phase **replaces, not copies** (03-RESEARCH.md:1234-1237).
> Use it for `'use client'` + ref + guard structure; take the *cleanup* half from `number-ticker.tsx`
> and the *lifecycle* half from the RESEARCH patterns.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/providers/motion-provider.tsx` | provider | event-driven (RAF ticker) | `src/components/theme-provider.tsx` + `src/components/sections/entrance-screen.tsx` | role-match (composite) |
| `src/lib/motion/eases.ts` | config (constants) | transform (static) | `src/components/sections/section.tsx` (`SURFACES`) | exact |
| `src/lib/motion/tokens.ts` | config (constants) | transform (static) | `src/lib/presentation/tiles.ts` | role-match |
| `src/lib/motion/fallback-matrix.ts` | config (typed declaration) | transform (static) | `src/lib/presentation/tiles.ts` + `src/types/entities.ts` | role-match |
| `src/lib/motion/physics-registry.ts` | service (accessor stub) | request-response | `src/lib/presentation/tiles.ts` + `src/config/environment.ts` | role-match |
| `src/components/motion/reveal.tsx` | component (client leaf) | event-driven (scroll) | `src/components/ui/number-ticker.tsx` | role-match |
| `src/components/motion/split-reveal.tsx` | component (client leaf) | event-driven (scroll) | `src/components/ui/button.tsx` (`cva`) + `number-ticker.tsx` | role-match (composite) |
| `src/components/motion/debug-overlay.tsx` | component (client leaf) | event-driven (ticker read) | `src/components/grain-overlay.tsx` + `number-ticker.tsx` | role-match (composite) |
| `src/app/[locale]/layout.tsx` **(MODIFY)** | route / layout | request-response | itself (lines 79-97) | exact |
| `src/app/[locale]/page.tsx` **(MODIFY)** | route / page | request-response | itself (lines 14-45) | exact |
| `src/globals.css` **(MODIFY)** | config (stylesheet) | — | itself (`@layer base`, 287-302) | partial (no reduced-motion rule exists) |
| `package.json` **(MODIFY — one dep)** | config | — | itself | exact |
| `scripts/probe/phase-03-*.ts` + `run.cjs` **(MODIFY)** | test (probe) | file-I/O | `scripts/probe/phase-02-criteria.ts` + `phase-02-content.ts` + `run.cjs` | exact |

**File-layout note (CONTEXT "the agent's Discretion" + RESEARCH "Recommended Project Structure"):**
exact filenames inside `src/lib/motion/` and the debug overlay's placement are the planner's call.
RESEARCH recommends `src/components/motion/debug-overlay.tsx`; its only genuinely open item is
"whether the debug overlay belongs in the provider's module graph or beside it (a size question, not
a tier question)" (03-RESEARCH.md:1663-1665). Splitting `phase-03-props.ts` into `phase-03-budget.ts`
is explicitly permitted (03-RESEARCH.md:1501).

---

## Pattern Assignments

### `src/providers/motion-provider.tsx` (provider, event-driven)

**Analog (composite — three halves, no single file owns this shape):**
1. `src/components/theme-provider.tsx` — the provider module shape (`'use client'` + children passthrough)
2. `src/components/sections/entrance-screen.tsx` — refs + `useEffect` guard + GSAP in a client leaf
3. `src/hooks/use-mobile.ts` — the `matchMedia` subscription with a `'change'` listener and symmetric teardown

This is the phase's hardest file and the repo has **no** exact precedent: it is the first provider
that owns an **imperative singleton with symmetric cleanup**. Read the three analogs as the three
sections of one file.

**Provider module shape — `'use client'` first, kebab filename, camelCase export, children passthrough** (`src/components/theme-provider.tsx` lines 1-11):
```tsx
'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
```

**Client-leaf + ref + guarded effect + cleanup return** (`src/components/sections/entrance-screen.tsx` lines 1-6, 32-36, 62-72):
```tsx
'use client'

import { NumberTicker } from '@/components/ui/number-ticker'
import TextFill from '@/components/ui/text-fill'
import gsap from 'gsap'
import { useCallback, useEffect, useRef, useState } from 'react'
// ...
export const LoadingScreen = ({ duration = 3, storageType = 'session' }: LoadingScreenProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  // ...
  useEffect(() => {
    if (phase !== 'entry' || !containerRef.current || !mounted) return   // ← the guard shape

    gsap.to(containerRef.current, { opacity: 1, /* … */ })
  }, [phase, mounted])
```
> **Copy the guard + ref shape; do NOT copy the missing revert.** This file uses raw `useEffect` with
> no autorevert and no `gsap.ticker.remove`. The provider must be **StrictMode-idempotent with total
> cleanup** (03-RESEARCH.md Pitfall 2, lines 626-658) — the exact failure this file demonstrates.

**`matchMedia` subscription with a change listener and symmetric teardown** (`src/hooks/use-mobile.ts` lines 3-18) — the pattern criterion 2 depends on:
```tsx
const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener('change', onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener('change', onChange)   // ← symmetric teardown
  }, [])

  return !!isMobile
}
```
**Apply (per 03-RESEARCH 羊4, lines 501-521).** Prefer `useSyncExternalStore` over this `useState`
form for the provider-owned value: the hook above has no server snapshot, so SSR would render the
client value and hydrate-mismatch. `useSyncExternalStore(subscribe, () => mql.matches, () => false)`
gives the required `false` server snapshot. Keep `addEventListener('change')` +
`removeEventListener('change')` verbatim — the probe asserts both (03-RESEARCH.md:1465).

**The single-RAF wiring** (spec verbatim; `docs/mockup-spec.json → scrollEngine.integration.wiring`, quoted at 03-RESEARCH.md:437-453):
```js
gsap.registerPlugin(ScrollTrigger, SplitText)   // ONLY these two in Phase 3

const lenis = new Lenis({ /* the 7 spec constants from tokens.ts */ })

lenis.on('scroll', ScrollTrigger.update)
// gsap.ticker's first callback arg is SECONDS; lenis.raf wants MILLISECONDS.
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
```

**Reduced-motion destroys Lenis — the criterion's literal text** (03-RESEARCH.md:605-612):
```tsx
if (reducedMotion) {
  lenis?.destroy()   // removes listeners, destroys virtualScroll + dimensions,
                     //   cancels autoRaf, and cleanUpClassName() strips every `lenis*` class
  return             // no ticker entry at all
}
```
> **Pitfall 1 is the trap:** `respectReducedMotion` defaults to `true` and *looks* correct, but keeps
> the instance alive inside `gsap.ticker` and leaves the `lenis` class on `<html>` → criterion 2
> fails. `destroy()` must be explicit (03-RESEARCH.md:568-622).

**The three hooks the probe greps for (exact counts):** `gsap.ticker.add` == 1, `lagSmoothing` == 1,
`new Lenis` == 1, `lenis.raf(` == 1, `lenis.destroy()` == 1, `requestAnimationFrame|autoRaf: true`
== 0, `scrollerProxy` == 0 (03-RESEARCH.md:1462-1464).

**Refresh policy** (03-RESEARCH.md:1179-1195):
```ts
document.fonts.ready.then(() => ScrollTrigger.refresh())
// plus an image-load refresh path, and `invalidateOnRefresh: true` on every trigger
```
`document.fonts.ready` count == 1 and `ScrollTrigger.refresh()` ≥ 1 are both probed
(03-RESEARCH.md:1475).

**Anti-pattern to avoid (03-RESEARCH.md:537-539):** do **not** export the provider from a Server
Component, and do **not** put duration/stagger literals in this file — they live in `tokens.ts`.

---

### `src/lib/motion/eases.ts` (config / constants, transform)

**Analog:** `src/components/sections/section.tsx` — **exact**. This is the repo's canonical
"closed union mapped through an `as const` lookup" shape, and it carries the derived-type plus
literal-id-lookup idiom in five lines.

**`as const` closed registry + derived union type** (`src/components/sections/section.tsx` lines 5-9, 11-22):
```tsx
const SURFACES = {
  dark: 'bg-background text-foreground',
  green: 'bg-tertiary text-tertiary-foreground',
  cream: 'bg-primary text-primary-foreground',
} as const

// index 1..7 -> spec z-index and the background sequence dark,dark,green,dark,cream,green,dark.
// The surface name is a closed union mapped through SURFACES by a literal lookup - the
// attribute value is never interpolated into a class name.
const SHELLS = [ /* … */ ] as const
```

**Sibling `as const` table of string ids** (`src/lib/utils.ts` lines 4-18):
```ts
const TYPE_ROLES = [
  'hero-display',
  'section-display-xxl',
  // …
  'mono-tiny',
] as const
```

**Apply:** the shipped shape is given verbatim at 03-RESEARCH.md:991-1004 — **zero imports**, exactly
five keys, `css` only on `entrance` and `ui`:
```ts
export const EASES = {
  entrance: { gsap: 'expo.out',    css: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  ui:       { gsap: 'power3.out',  css: 'cubic-bezier(0.33, 1, 0.68, 1)' },
  handoff:  { gsap: 'power2.inOut' },
  magnetic: { gsap: 'power3.out' },
  soft:     { gsap: 'power1.out' },
} as const

export type EaseName = keyof typeof EASES   // 'entrance' | 'ui' | 'handoff' | 'magnetic' | 'soft'
```
> **Two traps:** (1) do **not** carry the spec JSON's `$comment` key — it would break criterion 4's
> count assertion of exactly 5 (03-RESEARCH.md:988-989). (2) No `gsap.registerEase` — all five are
> stock ease strings resolved by `gsap.parseEase` (03-RESEARCH.md:1006-1007). Zero imports keeps it
> at a few hundred bytes against the budget (03-RESEARCH.md:766-767).

---

### `src/lib/motion/tokens.ts` (config / constants, transform)

**Analog:** `src/lib/presentation/tiles.ts` — the repo's precedent for **named, exported,
documented scalar constants** in a directive-free module that a CommonJS probe can read.

**Exported named constants with doc comments** (`src/lib/presentation/tiles.ts` lines 52-56):
```ts
/** The spec's `data.skillTiles.boxWidth` — Phase 5 derives the pile's bounds from it. */
export const BOX_WIDTH = 1280

/** The spec's `data.skillTiles.tileSize` — the edge length of one tile in CSS pixels. */
export const TILE_SIZE = 96
```

**The directive-free-module note that makes a probe able to import it** (`src/lib/presentation/tiles.ts` lines 7-8, 22-23):
```ts
 * (`src/types/`) nor the dataset (`src/lib/mock/`) ever carries a layout field — success
 * criterion 6, provable purely by structure. This module is server-side and directive-free: it
 * has no client marker and no React dependency, so a CommonJS probe can exercise it in process.

import type { Skill } from '@/types/entities'
```

**Apply (CONTEXT "Ease Registry & Motion Constants", lines 63-70; spec verbatim at 03-RESEARCH.md:1091-1111):**
the spec's real numbers as named constants — `heading` (duration 1, charStagger 0.02, lineStagger
0.08), `serifAccent` (1.1 / 0.035 / delay 0.15), `paragraph` (0.9 / 0.06), `eyebrow` (0.5 / 0.02),
`timelineEntry` (0.7 / 0.08), hero unmask 900ms, blur cap 6px, plus the 7 Lenis config values
(`lerp 0.09`, `wheelMultiplier 1`, `touchMultiplier 1.5`, `smoothWheel true`, `syncTouch false`,
`anchors true`, `autoRaf false`). CONVENTIONS (c) bans magic numbers; Phases 4-8 **read** these.
> **Deliberately not CSS variables** — CSS custom properties are unreadable from GSAP tween configs
> (CONTEXT:69-70). **`top 82%` lives here too** and is why Pitfall 8's bare negative grep cannot pass
> (03-RESEARCH.md:855-865) — the property allowlist, not a `top` grep, is the fix.

---

### `src/lib/motion/fallback-matrix.ts` (config / typed declaration, transform)

**Analog:** `src/lib/presentation/tiles.ts` (typed data + one module owning a closed set) and
`src/types/entities.ts` (the repo's interface/typing shape).

**Typed data structure + doc comment naming its downstream consumer** (`src/lib/presentation/tiles.ts` lines 28-50):
```ts
/**
 * The four layout values one tile carries.
 *
 * UI-only: this type must never be imported by `src/types/` or `src/lib/mock/`.
 */
export type TilePresentation = {
  fill: TileFill
  x: number
  y: number
  rotation: number
}
```

**Apply (03-RESEARCH.md:1080-1085):** the declaration surface is **typed data, not prose**. It must
declare **all 8 systems × 4 fallback axes** (`reducedMotion` / `mobile` / `lowEnd` / `noJs`) — the
spec's `fallbackMatrix` rows are quoted verbatim at 03-RESEARCH.md:1058-1078. Phase 3 *declares* all
8 and *implements* one (`scrollEngine`) plus the text-system reduced-motion path; the other 6 systems
belong to Phases 4-8. `system` is the closed union of the 8 spec ids.

**Two clause-carrying rows the probe reads as declared facts, not omissions:**
- `hero.display` row with `split: 'NONE'` **and** its reason string — this is how criterion 3's
  "the hero title is deliberately never split" becomes greppable as a statement rather than an
  absence (03-RESEARCH.md:802-806, Pitfall 6).
- Worth a one-line note here that `text-wrap: balance` interferes with clean splitting, because
  "nothing else will catch it" (03-RESEARCH.md:688-690).

---

### `src/lib/motion/physics-registry.ts` (service / accessor stub, request-response)

**Analog:** `src/lib/presentation/tiles.ts` (module-scope typed store + exported pure accessor) +
`src/config/environment.ts` (module-scope consts surfaced through a named export).

**Module-scope store surfaced through an accessor** (`src/lib/presentation/tiles.ts` lines 65, 134-151):
```ts
export const TILE_PRESENTATION: Record<string, TilePresentation> = { /* … */ }

export function mergeSkillsWithPresentation(skills: Skill[]): TileViewModel[] {
  return skills.map((skill) => {
    const key = skill.icon ?? skill.name
    if (!Object.hasOwn(TILE_PRESENTATION, key)) { throw new Error(/* … */) }
    return { key, skill, presentation: TILE_PRESENTATION[key] }
  })
}
```

**Module-scope exported constants** (`src/config/environment.ts`, quoted at 02-PATTERNS.md:133-137):
```ts
export const GA_ID = process.env.GA_ID ?? ''
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
```

**Apply (03-RESEARCH.md:1209-1210, 368):** the Phase 3 deliverable is **only the typed accessor that
returns `0`**; Phase 5's pile engine writes into it. Return type is a plain `number` — no `any`.
**Tier rationale (do not violate):** if this lived in the client provider, Phase 5 would have to
import the provider to register (03-RESEARCH.md:180). Keep it isomorphic and directive-free.

---

### `src/components/motion/reveal.tsx` (component / client leaf, event-driven)

**Analog:** `src/components/ui/number-ticker.tsx` — the repo's closest "client leaf that owns a GSAP
tween behind an observer with a cleanup return" shape.

**Client leaf + ref + effect + cleanup** (`src/components/ui/number-ticker.tsx` lines 1-6, 26-33, 63-65):
```tsx
import { cn } from '@/lib/utils'
import gsap from 'gsap'
import type React from 'react'
import { useEffect, useRef } from 'react'
import { useLocale } from 'next-intl'
// ...
const numberRef = useRef<HTMLSpanElement>(null)
// ...
useEffect(() => {
  if (!numberRef.current) return
  const observer = new IntersectionObserver(/* … */)
  observer.observe(numberRef.current)
  return () => observer.disconnect()   // ← the symmetric-teardown shape to copy
}, [value, decimalPlaces, delay, direction, startValue, duration, locale])
```
> Note this file is **not** `'use client'`-marked even though it is a hook-using component — it
> inherits the parent's directive (`entrance-screen.tsx:1` carries it). CONVENTIONS (a) + Phase 2's
> D-21 require `Reveal`/`SplitReveal` to carry their **own** `'use client'` so a Server Component can
> compose them directly (03-RESEARCH.md:177).

**The class-merge idiom every component in the repo follows** (`number-ticker.tsx` line 70; full
convention at `src/components/ui/button.tsx` lines 54-59):
```tsx
className={cn('inline-block tracking-wider tabular-nums', className)}   // className merged LAST
```

**Apply (RESEARCH Pattern 3, lines 480-499):** `Reveal` is `'use client'`, accepts `children`, and
renders them **verbatim** so an already-rendered Server Component heading passes through without
entering the client module graph. Props per CONTEXT:73-75 — `once`, `y`, `delay`, `threshold`.
**Must read `usePrefersReducedMotion()` itself** and, when true, mount **no** tween and set **no**
`from` state — "nothing left hidden" is then a property of two files, not of every call site
(03-RESEARCH.md:838-841, Pitfall 7). **`from` state is applied in JS on init**, so server HTML
arrives visible and `fallbackMatrix.textSystem.noJs` ("plain text") holds (CONTEXT:85-89).

---

### `src/components/motion/split-reveal.tsx` (component / client leaf, event-driven)

**Analog (composite):** `src/components/ui/button.tsx` for the **`cva` closed-union** half (exact) +
`src/components/ui/number-ticker.tsx` for the client-effect half.

**`cva` closed variant set + `VariantProps` + `data-slot` + `cn` merge last** (`src/components/ui/button.tsx` lines 1-5, 7-40, 42-63):
```tsx
import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center gap-2 /* … */',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground /* … */',
        destructive: 'bg-destructive text-white /* … */',
        outline: 'border bg-background /* … */',
        // …
      },
      size: { default: 'h-9 px-4 py-2 /* … */', sm: '/* … */' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

function Button({
  className, variant, size, asChild = false, ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
```
A tighter single-axis example is `src/components/ui/badge.tsx` lines 7-37 (`cva(base, { variants: {
variant: { … } }, defaultVariants })` + `data-slot="badge"`).

**`useGSAP` + `SplitText.create` + `onSplit` must RETURN its tween** (03-RESEARCH.md:461-478, Pattern 2):
```tsx
useGSAP(
  () => {
    SplitText.create(element, {
      type: 'lines,chars',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        // MUST be created here, and MUST be returned.
        return gsap.from(self.chars, { ...TOKENS.heading, ...EASES.entrance })
      },
    })
  },
  { scope: containerRef, dependencies: [fontsReady, reducedMotion], revertOnUpdate: true },
)
```

**Apply (CONTEXT:76-81; spec mapping table at 03-RESEARCH.md:1128-1136):** the `variant` union maps
**exactly five** spec ids through `cva` — `heading` (`'lines,chars'` + `mask: 'lines'`), `serifAccent`,
`paragraph` (`'lines'`), `eyebrow` (`'chars'`), `timelineEntry` — and **no `hero.display` variant
ever exists**. Probe asserts the key set equals the declared list *extracted from
`docs/mockup-spec.json`*, not transcribed (03-RESEARCH.md:1468-1470).

**Two mapping details the union must not lose** (03-RESEARCH.md:1138-1144):
- `heading` is the only variant with a **two-level stagger** (chars 0.02 *and* lines 0.08);
  `paragraph` splits `'lines'` only, so its 0.06 applies to lines.
- `serifAccent` carries **`skewY: 4`**; its `delay` is tokenised as the numeric `0.15` (the
  relational "+0.15s after `heading.reveal`" is Phase 4 choreography).

**Carry the hero-ban reason as a comment at the export** (03-RESEARCH.md:808-812) — that is where a
Phase 4 author will actually be reading when they are tempted to wrap the hero title.

---

### `src/components/motion/debug-overlay.tsx` (component / client leaf, event-driven)

**Analog (composite):** `src/components/grain-overlay.tsx` (the `aria-hidden` full-viewport overlay
shell) + `src/components/ui/number-ticker.tsx` (the client effect) + `entrance-screen.tsx` (reading
browser state inside an effect).

**`aria-hidden` full-viewport overlay with pointer events disabled** (`src/components/grain-overlay.tsx` lines 1-7) — exactly CONVENTIONS (e)'s requirement:
```tsx
export function GrainOverlay() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none fixed inset-0 z-60 h-full w-full opacity-15"
    >
```
> Layering: CONVENTIONS (e) fixes shells 1-7, grain 60, chrome 70, cursor 80 (docs/CONVENTIONS.md:32-38).
> The overlay is **instrumentation**, so it should not claim a cursor/chrome slot — the planner picks
> and records a value, and the probe asserts no new value sits between the shell range and 60.

**Read `window.location.search` in an effect — never `useSearchParams()`** (03-RESEARCH.md:711-718):
```tsx
'use client'
const [enabled, setEnabled] = useState(false)
useEffect(() => {
  // window.location.search is fully client-side; no Suspense boundary, no CSR bailout.
  if (new URLSearchParams(window.location.search).get('debug') === '1') setEnabled(true)
}, [])
```
> **Pitfall 4:** `useSearchParams()` deopts the prerendered shells to client rendering and would cost
> the milestone's LCP/CLS targets (03-RESEARCH.md:697-731). Probe asserts
> `grep -rn 'useSearchParams' src/` == 0 (03-RESEARCH.md:1476). **Security:** compare to the literal
> `'1'` and render **only** the three derived readouts — never echo any part of the query string
> (03-RESEARCH.md:1551).

**The three data sources** (03-RESEARCH.md:1199-1215):
```tsx
// fps — gsap.ticker already reports deltaTime in MILLISECONDS (2nd callback arg)
gsap.ticker.add((_time, deltaTime) => { /* fps ≈ 1000 / deltaTime, smoothed over a small window */ })

ScrollTrigger.getAll().length   // active triggers — also the Pitfall 2 double-creation detector
getPhysicsBodyCount()           // registry stub → 0 by design until Phase 5
```

---

### `src/app/[locale]/layout.tsx` (route / layout, MODIFY)

**Analog:** itself — the provider chain it already mounts (lines 79-97).

**Provider nesting + the exact insertion point** (`src/app/[locale]/layout.tsx` lines 79-97):
```tsx
return (
  <>
    <html lang={locale} className="dark" suppressHydrationWarning>
      <body className={cn(sans.variable, serif.variable, mono.variable)}>
        <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" enableSystem={false} disableTransitionOnChange>
          <NextIntlClientProvider messages={messages}>
            {children}          {/* ← <MotionProvider> wraps here */}
            <GrainOverlay />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
      <GoogleAnalytics gaId={GA_ID} />
    </html>
  </>
)
```

**Apply:** mount `<MotionProvider>` inside `NextIntlClientProvider` and around `children`. The layout
stays a **Server Component** (no directive — 02-PATTERNS.md:463-464); only the provider is
`'use client'`. `MotionProvider` renders `children` verbatim so the server tree passes through
unchanged (03-RESEARCH.md Pattern 3). Also per 03-RESEARCH A7 (lines 1260, and Open Question 4):
import `lenis/dist/lenis.css` in the **root layout** (the recommendation — ~250 B, and omitting it
could leave `html`/`body` height semantics interacting oddly with the shells' `min-h-svh`).

---

### `src/app/[locale]/page.tsx` (route / page, MODIFY)

**Analog:** itself — the 7 shells and their placeholder headings (lines 14-45); the shell primitive
is `src/components/sections/section.tsx` (lines 33-64).

**The demo surface** (`src/app/[locale]/page.tsx` lines 14-18; the other six follow the same shape):
```tsx
<Section index={2}>
  <h2 id="sobre-heading" className="text-mono-tiny text-muted-foreground">
    [ sobre ]
  </h2>
</Section>
```

**Apply (CONTEXT:97-101):** wrap the placeholder headings in `SplitReveal variant="heading"` — the
`<h2>` stays server-rendered and is passed as `children` (03-RESEARCH Pattern 3, lines 485-490). The
page file is a **Server Component** and gains **no** directive. Reuses the seven existing
`min-h-svh` shells — **no new route**, and nothing to delete at phase end. **The Hero is untouched**:
criterion 3 keeps the hero title out of the split path entirely (CONTEXT:88-89), and the probe asserts
`grep -c 'SplitReveal\|SplitText' src/components/sections/hero.tsx` == 0 (03-RESEARCH.md:1471).

---

### `src/globals.css` (config / stylesheet, MODIFY)

**Analog:** itself — the `@layer base` block (lines 287-302) and the `@theme inline` token block
(lines 137-...). **There is currently no `@media (prefers-reduced-motion: reduce)` rule anywhere in
the file** (grep returned only `@theme inline:137` and `@layer base:287`) — this is net-new.

**The layer the rule joins** (`src/globals.css` lines 287-302):
```css
@layer base {
	* {
		@apply border-border outline-ring/50;
	}
	body {
		@apply bg-background text-foreground;
	}

  .container {
    @apply px-3 md:px-4 lg:px-6 xl:px-8 mx-auto inset-x-0 w-full;
  }

  html {
    @apply font-sans;
  }
}
```
Note also the top-level `@utility text-*` block at line 304-305 with its own comment: *"top level,
never nested inside a layer (P-6)"* — the file has a recorded placement convention for new at-rules.

**Apply (03-RESEARCH Open Question 4, lines 1318-1332; Pitfall 7, lines 818-852):** the belt must be
an **override**, not a "don't animate" rule — it has to defeat a JS-applied inline
`transform`/`opacity`. Scope it to the motion layer's own element selector. Because it lands in
`globals.css`, it needs a **source assertion** per CONVENTIONS (f): `.planning/**` is inside
Tailwind's auto-detected scan set, so a passing built-CSS grep alone is invalid (docs/CONVENTIONS.md:40-43).

---

### `package.json` (config, MODIFY — one dependency)

**Analog:** itself.

Per CONTEXT:31-34 and 03-RESEARCH "Installation" (lines 223-250): add **`lenis` core only** (not
`lenis/react`) via `pnpm add lenis@^1.3.27` — pnpm is the package manager of record
(`node_modules/.pnpm` exists, `pnpm-lock.yaml` tracked, no `package-lock.json`). **Do not** install
`lenis@next`/`@dev`. **Do not bump GSAP** — `^3.12.7` resolves on disk to 3.13.0 (SplitText free at
3.13), and `pnpm add lenis` does not re-resolve it.

> **Blocking gate:** the Package Legitimacy Audit returns **`SUS`** for `lenis` with reason
> `too-new` (latest patch published 2 days before research). Per protocol the planner **must** insert
> a `checkpoint:human-verify` before the install task, or pin `lenis@1.3.26` (03-RESEARCH.md:255-290).
> This is the only new dependency; the no-install posture is the phase's supply-chain control
> (03-RESEARCH.md:1505).

---

### `scripts/probe/phase-03-*.ts` + `scripts/probe/run.cjs` (test / probe, file-I/O)

**Analog:** the existing probe set — **exact** for all conventions.

**Probe module contract: a default-free module exporting `run()`** (`scripts/probe/run.cjs` lines 137-149 call it; `phase-02-criteria.ts` lines 249-262):
```ts
export async function run(): Promise<void> {
  const profile = await getProfile()
  const resume = await getResume()
  // … assert, throw a named Error on failure
}
```
Failures **throw a named `Error`** whose message reads as evidence (run.cjs lines 146-148 print
`<LABEL>-FAIL` + the message and set a non-zero exit code).

**Run through the retained harness — the `@/` alias shim + per-probe process** (`scripts/probe/run.cjs` lines 34-37, 50-63, 65-80):
```js
const ROOT = path.resolve(__dirname, '..', '..')
const OUT_DIR = path.join(ROOT, '.next', 'gsd-probe')
const PROBE_DIR = path.join(OUT_DIR, 'scripts', 'probe')

const PROBES = [
  { file: 'phase-02-tracer.ts', label: 'tracer', conditions: ['react-server'] },
  // …
  { file: 'phase-02-boundary.ts', label: 'boundary', conditions: [] },
]
```
**Apply:** **extend the existing `PROBES` array** — the locked decision names the existing harness
(CONTEXT:108-112; 03-RESEARCH Open Question 5, lines 1334-1344). Phase 3 probes read **files**, not
modules, so the `--conditions=react-server` flag is **inert**: pick one value, record it in the probe
header, and say so (Phase 2 precedent, run.cjs lines 22-26).

**Probe A — source assertions (text/shape, no import) — `phase-02-boundary.ts` lines 36-60, 159-184:**
```ts
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const GLOBALS_CSS = 'src/globals.css'

export async function run(): Promise<void> {
  const css = readFileSync(join(process.cwd(), GLOBALS_CSS), 'utf8')
  // … assert on the text
}
```
> **Pitfall 10:** the probe **cannot import** the motion layer — `motion-provider.tsx` imports
> `'use client'` modules, React and a CSS file, and requiring it fails (03-RESEARCH.md:928-965).
> Design every Phase 3 probe as a **text-and-artifact** assertion. This is *also* why `eases.ts`,
> `tokens.ts`, `fallback-matrix.ts` and `physics-registry.ts` are directive-free isomorphic modules —
> a probe can read them, and (for the pure ones) even require them.

**Probe B — expectations read from the spec JSON, never transcribed — `phase-02-content.ts` lines 37, 52-53:**
```ts
import spec from '../../docs/mockup-spec.json'
// …
const SPEC_CATEGORIES = spec.data.skillCategories
const SPEC_TILES = spec.data.skillTiles.tiles
```
**Apply:** the variant-union mapping and the fallback-matrix shape must be compared against
`docs/mockup-spec.json` `interactionArchitecture.textSystem.primitives` / `fallbackMatrix` **read at
run time** (03-RESEARCH.md:1469, 1477). `tsconfig.probe.json` sets `resolveJsonModule: true`
(tsconfig.probe.json:15), so the import works.

**Probe C — the budget assertion (artifact + source pairing):** per 03-RESEARCH "Budget measurement
design" (lines 1425-1452), use Node's **`zlib.gzipSync`** (no external `gzip` binary) over a declared
allowlist of pinned artifacts + the phase's own modules, **paired** with a source assertion that the
motion layer's external import set is a subset of `{ 'lenis', 'gsap', 'gsap/ScrollTrigger',
'gsap/SplitText', '@gsap/react' }`. That pairing is what CONVENTIONS (f) requires and what makes the
number *mean* "the motion layer's bytes".

**Mandatory for the two negative assertions:** show each **RED against a deliberately violating
mutant** before trusting it — Phase 2 plan 02-07's precedent ("showed each new rendered assertion RED
against the unfixed component before the fix landed"). Cheapest mutants: add `width: '50%'` to a tween
config; add a sixth ease; register a third plugin (03-RESEARCH.md:885-888, 1504).

**Ordering rule (binding — Pitfall 9):** `next build` wipes `.next/`, and `.next/gsd-probe` lives
inside it, so every verify chain must be
`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npm run probe`
(03-RESEARCH.md:913-921). `pnpm add lenis` changes the module graph, so the **first** plan of this
phase runs the clean build rather than assuming the existing `.next` is usable.

---

## Shared Patterns

### `'use client'` boundary — first for the phase, and per-leaf
**Source:** `src/components/theme-provider.tsx:1`, `src/components/sections/entrance-screen.tsx:1`
(vs `src/components/grain-overlay.tsx:1`, `src/app/[locale]/page.tsx:1` — both directive-free Server
Components).
**Apply to:** `motion-provider.tsx`, `reveal.tsx`, `split-reveal.tsx`, `debug-overlay.tsx`. The
directive goes **first**, before imports. **Do not** rely on inheriting a parent's directive (as
`number-ticker.tsx` does) — Phase 2's D-21 requires each client leaf to opt in so a Server Component
can compose it directly (03-RESEARCH.md:177-179).

### Path alias `@/`
**Source:** `tsconfig.json` (`"@/*": ["./src/*"]`); used by every module
(`section.tsx:3`, `utils.ts` consumers, `layout.tsx:9-14`).
**Apply to:** every new module. Probes inherit it via `tsconfig.probe.json:16-18` + the
`Module._resolveFilename` shim (`run.cjs:69-80`).

### Kebab filename / camelCase export
**Source:** `entrance-screen.tsx` → `LoadingScreen`, `grain-overlay.tsx` → `GrainOverlay`,
`number-ticker.tsx` → `NumberTicker`, `theme-provider.tsx` → `ThemeProvider`,
`use-cv-download.ts` → `useCvDownload`.
**Apply to:** `motion-provider.tsx` → `MotionProvider`, `split-reveal.tsx` → `SplitReveal`,
`debug-overlay.tsx` → `DebugOverlay`, `reveal.tsx` → `Reveal` (03-RESEARCH.md:420-424).

### `cn(base, className)` — className merged LAST, `data-slot` on the root
**Source:** `docs/CONVENTIONS.md:5-10`; implemented `button.tsx:54-59`, `badge.tsx:32-34`,
`number-ticker.tsx:68-71`.
**Apply to:** `Reveal`, `SplitReveal`, `DebugOverlay`. Note `Reveal`/`SplitReveal` wrap
**caller-supplied children** rather than a fixed element — the planner decides whether the root is a
`<div>`/`<span>` with `data-slot="reveal"` or whether the wrapper is transparent. Either way,
`className` merges last and `data-slot` is present.

### No magic numbers
**Source:** `docs/CONVENTIONS.md:21-24`; implemented `src/lib/utils.ts:4` (`TYPE_ROLES`),
`section.tsx:5-31` (`SURFACES`, `SHELLS`, `PADDING`), `tiles.ts:53,56` (`BOX_WIDTH`, `TILE_SIZE`),
`use-mobile.ts:3` (`MOBILE_BREAKPOINT`).
**Apply to:** every duration, stagger, threshold, ease string and Lenis config value →
`src/lib/motion/tokens.ts` + `eases.ts`. Phases 4-8 **import** these, never retype them
(CONTEXT:68-70; QUALITY-03).

### Strict TypeScript
**Source:** `docs/CONVENTIONS.md:26-29` + `tsconfig.probe.json:9` (`"strict": true`).
**Apply to:** every file. No explicit `any`; the physics-count accessor returns `number`; the
fallback-matrix rows are a typed union, not `Record<string, string>`. `npx tsc --noEmit && npx next
lint` must be green (husky pre-commit, `.husky/pre-commit`).

### Verification integrity — built-output assertion travels with a source assertion
**Source:** `docs/CONVENTIONS.md:40-43`; implemented as a pairing in `phase-02-boundary.ts:161`
(reads `src/globals.css` text) + the rendered markup assertion beside it.
**Apply to:** the budget assertion (artifact sum ↔ import allowlist), the reduced-motion CSS belt
(built-CSS grep ↔ the `globals.css` source assertion), and the property allowlist.

### Probe expectations read from the spec, never transcribed
**Source:** `phase-02-content.ts:6-8, 37` ("Every expectation comes from the approved spec JSON
itself … nothing is transcribed beside the source, so an assertion cannot drift from the spec when
the author edits it").
**Apply to:** `phase-03-primitives` (variant mapping) and `phase-03-fallback` (the 8 systems × 4 axes).

### Verify-chain ordering
**Source:** `03-RESEARCH.md` Pitfall 9 (lines 902-925) + `.planning/WINDOWS.md` #5 (waived, with a
written reason).
**Apply to:** every plan's `<verify>` block — `rm -rf .next` **first**, then `tsc` → `lint` → `build`
→ `probe`. `workflow.test_command` is `npm run probe` (`.planning/config.json`).

---

## No Analog Found

Files with no close match in the codebase (planner should use the RESEARCH patterns instead):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `src/providers/motion-provider.tsx` — the **imperative-singleton + symmetric-cleanup** half | provider | event-driven | The repo's only provider (`theme-provider.tsx`) is a pure passthrough with no effect, and its only GSAP precedent (`entrance-screen.tsx`) has **no autorevert**. There is no existing "own a singleton, wire a global ticker, tear it all down" file. Use the three-part composite above + RESEARCH Pattern 1 / Pitfall 2 for the cleanup contract. |
| `src/providers/motion-provider.tsx` — the **React context + `useSyncExternalStore` reader** half | provider / hook | pub-sub | The repo has **no React context anywhere** (`createContext` appears in no file). `use-mobile.ts` supplies the `matchMedia`-with-change-listener shape but a `useState`, not the server-snapshot-safe `useSyncExternalStore` form RESEARCH requires (03-RESEARCH.md:508-521). Net-new. |
| `src/lib/motion/fallback-matrix.ts` | config (typed declaration) | transform | The declaration **surface** has analogs (`tiles.ts` typed data), but a **cross-system, four-axis fallback matrix whose content spans Phases 4-8** has no precedent. Content is the spec verbatim (03-RESEARCH.md:1058-1078). |
| `src/globals.css` — the reduced-motion **belt** | config (stylesheet) | — | No `prefers-reduced-motion` rule exists in the file or the repo (verified by grep). The `@layer base` block supplies the placement shape only; the *override semantics* (defeating a JS-applied inline transform) come from RESEARCH Pitfall 7. |
| **`useGSAP`** (used inside `split-reveal.tsx` and possibly `reveal.tsx`) | — | — | `@gsap/react` 2.1.2 is installed and **imported nowhere in `src/`** — no prior art exists. The shape comes from the GSAP React docs (03-RESEARCH.md Pattern 2, lines 461-478). This is the deliberate **anti-analog** to `entrance-screen.tsx`'s raw `useEffect`. |

---

## Metadata

**Analog search scope:** `src/` (all of it — 100+ files, walked by `**/*.{ts,tsx}`), `scripts/probe/`
(8 files), `docs/CONVENTIONS.md`, `tsconfig.probe.json`, `package.json`, `.planning/config.json`.
Spec values read from `docs/mockup-spec.json → interactionArchitecture.*` via the phase's
03-RESEARCH.md extraction (not re-dumped).
**Files scanned:** ~25 source files + 4 config + 1 doc.
**Tracked-source gate:** every analog named above verified git-**tracked** via
`git ls-files -- <path>` (all returned non-empty). **No** `<root>/.gsd/capabilities/**` mirror paths
used — `src/lib/motion/`, `src/providers/` and `src/components/motion/` do not exist on disk yet
(verified ENOENT), so no new-file analog was drawn from a synced mirror.
**Pattern extraction date:** 2026-10-17
