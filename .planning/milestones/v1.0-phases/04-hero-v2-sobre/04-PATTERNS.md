# Phase 4: Hero v2 & Sobre - Pattern Map

**Mapped:** 2026-10-17
**Files analyzed:** 22 (10 new, 12 modified)
**Analogs found:** 20 / 22

> **Architecture note (this phase composes the three layers rather than adding a fourth).**
> Phase 1 built the 7 shells + tokens + type scale; Phase 2 the typed data layer; Phase 3 the
> motion layer (one Lenis engine on one `gsap.ticker`, the 5-name ease registry, the reveal
> primitives). Phase 4 is the **first composition**, so almost every new file is a *new tier
> value* rather than a new tier: the analogs are already in the tree and the phase's job is to
> copy them exactly.
>
> | Tier | Files | Marker | Analog family |
> |------|-------|--------|---------------|
> | **Server section** | `hero.tsx` (rework), `about.tsx` | none | `page.tsx`, `section.tsx`, `hero.tsx` (current) |
> | **Client leaf, section-local** | `hero-flashlight.tsx`, `hero-pointer-overlay.tsx`, `hero-seam.tsx`, `about-cta.tsx`, `about-portrait.tsx`, `entrance-screen.tsx` (rework) | `'use client'` | `debug-overlay.tsx`, `reveal.tsx`, `grain-overlay.tsx`, `download-cv-button.tsx`, `number-ticker.tsx` |
> | **Section-local constants** | `hero-constants.ts` | none | `tokens.ts`, `eases.ts`, `tiles.ts` |
> | **Pure presentation helper** | `social-links.ts` | none | `tiles.ts`, `nav.ts` |
> | **Build / tooling** | `scripts/probe/phase-04-*.ts` + `run.cjs` | `run()` export | `phase-03-budget.ts`, `phase-03-primitives.ts`, `phase-03-debug.ts` |
>
> **Two directory facts.** `src/components/sections/` exists and is **outside** the budget probe's
> three charged paths (`phase-03-budget.ts:65-69`), which is exactly why D-05/D-06 put the
> flashlight logic there. `src/lib/presentation/` exists with two files (`nav.ts`, `tiles.ts`) —
> `social-links.ts` is a third in an established folder.
>
> **The deliberate anti-analog is `entrance-screen.tsx` itself.** It is the repo's only GSAP
> precedent *and* the file this phase replaces: raw `useEffect`, no autorevert, no
> `gsap.ticker.remove`, `z-[999]`, `bg-black`, a 100 ms fake "loading" phase. Copy its **guard
> shape** (`:63`, `:76`); take the **cleanup half** from `reveal.tsx:67-108` and
> `debug-overlay.tsx:69-88`.
>
> **`next/image` does not exist anywhere in `src/`** (verified: `grep -rn 'next/image' src/` →
> 0 matches). There is **no** null-src placeholder analog in this repo — see
> `## No Analog Found`.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/components/sections/hero.tsx` **(rework)** | component (server section) | request-response (props in) | itself `:1-39` + `src/app/[locale]/page.tsx:16-18` | exact |
| `src/components/sections/hero-flashlight.tsx` **(new)** | component (client leaf) | event-driven (pointer + ticker) | `src/components/motion/debug-overlay.tsx:1-8,55-90` + `src/components/motion/reveal.tsx:63-108` | role-match (composite) |
| `src/components/sections/hero-pointer-overlay.tsx` **(new)** | component (client leaf) | event-driven (ticker) | `src/components/grain-overlay.tsx:1-14` + `debug-overlay.tsx:92-105` | role-match (composite) |
| `src/components/sections/hero-seam.tsx` **(new)** | component (client leaf) | event-driven (scroll scrub) | `src/components/motion/reveal.tsx:67-108` | role-match |
| `src/components/sections/hero-constants.ts` **(new)** | config (constants) | transform (static) | `src/lib/motion/tokens.ts:14-23,47-78` + `src/lib/motion/eases.ts:14-20` | exact |
| `src/components/sections/about.tsx` **(new)** | component (server section) | request-response | `src/app/[locale]/page.tsx:19-25` + `src/components/sections/section.tsx:33-64` | exact |
| `src/components/sections/about-cta.tsx` **(new)** | component (client leaf) | event-driven (click) | `src/components/download-cv-button.tsx:1-21` | role-match |
| `src/components/sections/about-portrait.tsx` **(new)** | component (client leaf) | file-I/O (image load) | `src/components/ui/aspect-ratio.tsx:1-9` | **partial** (no `next/image` in tree) |
| `src/lib/presentation/social-links.ts` **(new)** | utility (pure helper) | transform | `src/lib/presentation/tiles.ts:126-152` + `src/lib/presentation/nav.ts:1-35` | exact |
| `src/components/sections/entrance-screen.tsx` **(rework)** | component (client leaf) | event-driven (timeline) | itself `:32-59` (guards) + `reveal.tsx:67-108` (cleanup) | role-match (composite) |
| `src/app/[locale]/layout.tsx` **(modify)** | route / layout | request-response | itself `:82-101` + `src/components/theme-provider.tsx:6-10` | exact |
| `src/app/[locale]/page.tsx` **(modify)** | route / page | request-response | itself `:1-65` | exact |
| `src/globals.css` **(modify)** | config (stylesheet) | — | itself `:137-285`, `:287-302`, `:304-315` | exact |
| `docs/CONVENTIONS.md` **(modify)** | docs | — | itself `:31-39` | exact |
| `src/lib/motion/tokens.ts` **(modify)** | config (constants) | transform (static) | itself `:14-23`, `:47-78` | exact |
| `messages/{en,pt-BR}.json` **(modify)** | config (i18n) | transform | itself `:7-12` | exact |
| `header.tsx` / `navbar.tsx` / `navbar-link.tsx` / `language-switcher.tsx` / `download-cv-button.tsx` / `ui/logo.tsx` **(modify — attribute only)** | component (markup) | request-response | themselves | exact |
| `scripts/probe/phase-04-*.ts` **(4 new)** | test (probe) | file-I/O | `phase-03-budget.ts` + `phase-03-primitives.ts` + `phase-03-debug.ts` | exact |
| `scripts/probe/phase-03-primitives.ts` / `phase-03-debug.ts` **(amend)** | test (probe) | file-I/O | themselves | exact |
| `scripts/probe/run.cjs` **(modify — append)** | test (harness) | file-I/O | itself `:50-72` | exact |
| `src/providers/motion-provider.tsx` **(possible — scoped CR-01 fix)** | provider | event-driven | itself `:88-121` | exact |

### Corrections to the known-target-files list

| Claim in the handoff | Correction | Source |
|---|---|---|
| `src/lib/motion/fallback-matrix.ts` **(modify)** — "bind the two unbound axes" | **NOT MODIFIED.** The matrix already carries both cells (`entranceSequence.lowEnd: 'skip curtain'` at `:75`, `entranceSequence.noJs: 'content visible immediately'` at `:76`). The two *unbound* axes are unbound in the **UI-SPEC's** §Reduced-Motion table, not in the matrix — F5(a) and F5(b) are resolved as **contract rows**, and RESEARCH's probe lattice is explicit: "Phase 4 consumes the matrix; it does not edit it … **Do not add an import to either module**" | `04-RESEARCH.md:414`, `04-RESEARCH.md:303-334`, `src/lib/motion/fallback-matrix.ts:59-108` |
| `src/app/[locale]/entrance-screen.tsx` | Path is **wrong** in CONTEXT.md. The file is `src/components/sections/entrance-screen.tsx` (verified git-tracked). The line numbers CONTEXT quotes are correct for the corrected path | `04-UI-SPEC.md:100-104` |
| `src/app/[locale]/layout.tsx` | Correct, and **must stay a Server Component** — `phase-03-debug.ts:270-272` asserts `!stripComments(layout).includes('use client')`. The inline pre-paint `<script>` does not violate that | `scripts/probe/phase-03-debug.ts:263-272` |
| `scripts/probe/phase-03-*.ts` "(amend) — four committed pins" | Only **two** probes are amended: `phase-03-primitives.ts` (page-surface tuple) and `phase-03-debug.ts` (CONVENTIONS token clause). The other two "RED" pins are *implementation constraints* with no amendment (`phase-03-raf.ts` plugin set — D-08 superseded; `phase-03-props.ts` allowlist — mask keys are raw writes) | `04-RESEARCH.md:403-417` |
| — | **Missing from the handoff list:** `messages/{en,pt-BR}.json` (`about.*` chrome copy), the **6 nav-attribute carriers**, and the **scoped CR-01 fix** target. All three are required | `04-UI-SPEC.md:372-374`, `04-UI-SPEC.md:381-386`, `04-RESEARCH.md:981-990` |

---

## Pattern Assignments

### `src/components/sections/hero.tsx` (server section, request-response) — REWORK

**Analog (composite):** itself (the Phase 1 placeholder being reworked) + `src/app/[locale]/page.tsx:16-18` (the composition site) + `src/components/motion/reveal.tsx:41-47` (the "children render verbatim / server renders the visible state" doctrine the three-layer stack inherits).

**Imports + the `lowercase` `<h1>` + raw `next/link` for absolute externals** (itself, `:1-4`, `:11`, `:18-33`):
```tsx
import { GitHubLogoIcon, LinkedInLogoIcon } from '@radix-ui/react-icons'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type React from 'react'

// ...
      <h1 className="mb-1 text-4xl font-extrabold tracking-tighter text-tertiary lowercase sm:text-6xl ...">
        {t('title')}
      </h1>
// ...
        <Link
          className="flex items-center gap-2 hover:underline hover:underline-offset-4"
          href="https://github.com/mathensousaa"
          target="_blank"
        >
```
> **Three things to carry forward, three to delete.** **Keep:** `lowercase` on the `<h1>` (D-04 — the spec's `displayName` is the lowercase literal `matheus de sousa` and `text-hero-display` sets no transform), the raw `next/link` for **absolute external URLs** (01-05 kept it for that reason), and the `useTranslations('hero')` call for the lead (`hero.description`, D-03). **Delete:** the pre-contract type utilities (`text-4xl font-extrabold tracking-tighter sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl` → `text-hero-display`, `:11`; `font-serif text-sm leading-tight font-medium italic sm:text-base md:text-lg lg:text-xl` → `text-serif-lead`, `:14`), the hardcoded social URLs and `t('github')`/`t('linkedin')` labels (→ `SocialLink.url` / `SocialLink.label`), and `@radix-ui/react-icons` (→ `lucide-react`, A8). Also delete `text-white` (`:10`) — CONVENTIONS (b) forbids a colour literal and the surface token already resolves it.

**The props-in signature this file adopts** (from `src/app/[locale]/page.tsx:16-18`, the composition site):
```tsx
      <Section index={1}>
        <Hero />
      </Section>
```
becomes `<Hero profile={profile} socialLinks={socialLinks} />` — the props arrive from the async Server Component, and the hero **never fetches** (D-01, 02-D-21).

**The "server renders the visible state" doctrine** (`src/components/motion/reveal.tsx:41-47`) — the reason the no-JS and reduced-motion rows both hold:
```
 * ── Why nothing is ever left hidden ────────────────────────────────────────────────────────
 * `children` render verbatim, so a Server Component's already-rendered heading passes through
 * without entering the client module graph. The server output is the *visible* state; only the
 * script applies the `from` state, so with JavaScript disabled every wrapped element is legible
```

**Hard constraint (probed).** The file must contain **zero** occurrences of `SplitReveal` or `SplitText` after comment-stripping (`phase-03-primitives.ts:527-532`, message: "the hero component references the split path N time(s) — the hero title is never split"). The hero title is unmasked with `clip-path`, never split.

---

### `src/components/sections/hero-flashlight.tsx` (client leaf, event-driven) — NEW

**Analog (composite — three halves, no single file owns this shape):**
1. `src/components/motion/debug-overlay.tsx:1-8, 55-90` — the repo's **canonical client leaf that subscribes to the phase's one `gsap.ticker` and tears the subscription down symmetrically**. This is the single most important analog in the phase.
2. `src/components/motion/reveal.tsx:63-108` — `useGSAP({ scope, dependencies, revertOnUpdate })` + the `if (reducedMotion) return` guard placed **before** anything is created.
3. `src/components/ui/number-ticker.tsx:26-65` — ref + effect + `return () => observer.disconnect()` (and, separately, the **declared-debt proxy-object tween** the props probe allowlists).

**The ticker subscription with symmetric cleanup — copy this shape exactly** (`debug-overlay.tsx:69-88`):
```tsx
  useEffect(() => {
    if (!enabled) return

    const deltas: number[] = []
    const tick = (_time: number, deltaTime: number) => {
      deltas.push(deltaTime)
      // ...
    }

    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
    }
  }, [enabled])
```
> **This is the P1 fix.** The spec's `hero.flashlight.pointer.params.implementation` says "style updates via **rAF**; no transition on mask (raw tracking)". `requestAnimationFrame(` is **banned across `src/`** (`phase-03-raf.ts:114-119`, asserted zero-occurrence at `:559-571`). The ticker **is** the rAF loop; subscribe to it. **Warning sign:** a ticker subscription with no matching `gsap.ticker.remove` (`phase-03-debug.ts:225-227` asserts the pair).

**`useGSAP` with the reduced-motion guard first and `revertOnUpdate: true`** (`reveal.tsx:67-108`, abridged):
```tsx
  useGSAP(
    () => {
      if (reducedMotion) return
      const target = rootRef.current
      if (!target) return
      if (hasPassedStart(target, threshold ?? REVEAL_DEFAULTS.threshold)) return

      gsap.from(target, { /* ...tween config from tokens... */ })
    },
    {
      scope: rootRef,
      dependencies: [reducedMotion, y, delay, threshold, once],
      revertOnUpdate: true,
    },
  )
```
> The doc comment above it (`reveal.tsx:33-39`) states the doctrine verbatim: "`src/components/sections/entrance-screen.tsx` is the repo's existing GSAP precedent and it uses a raw `useEffect` with no autorevert. That is the shape this phase replaces, not one to copy forward."

**The raw-style mask writer (Pattern 2 — never a tween config).** The mask is written inside the ticker callback as a **raw `style` write**:
```tsx
const rect = boxRef.current.getBoundingClientRect()
const x = clientX - rect.left
const y = clientY - rect.top
midRef.current.style.maskImage = `radial-gradient(circle ${HERO_FLASHLIGHT.pointerMidRadiusPx}px at ${x}px ${y}px, #000 0%, #000 ${HERO_FLASHLIGHT.midMaskOpaqueStopPercent}%, transparent ${HERO_FLASHLIGHT.maskTransparentStopPercent}%)`
```
> **Why raw, and it is probed.** `phase-03-props.ts:504-534` walks every tween-config object literal tree-wide and asserts the set of files containing a non-allowlisted key is **exactly equal** to the two declared exceptions (`text-fill.tsx` `height`, `number-ticker.tsx` `val` — `:171-182`). `maskImage` / `backgroundImage` / `webkitMaskImage` are **not** in `ANIMATED_PROPERTY_ALLOWLIST` (`:65-103`), and the exception list is set-equality locked. So `gsap.to(el, { maskImage: … })` **and** a proxy-object tween (`gsap.to({ r: 0 }, { r: 180, onUpdate })`) each turn the probe RED. The allowlist **does** contain `clipPath` / `clip-path` / `filter` / `autoAlpha` (`:97-102`) — the ignite/unmask tween may use those; the mask may not.

**Pointer listeners have no existing analog.** `grep -rn 'pointermove' src/` → **0 matches**. The symmetric-cleanup *shape* for the listener pair comes from the two existing paired subscriptions: the ticker pair above and `src/hooks/use-mobile.ts:9-15` (`addEventListener('change', …)` → `return () => removeEventListener('change', …)`). Both are what "symmetric cleanup" looks like in this repo. Recompute the mask origin on `resize` **and** on `ScrollTrigger.refresh()` (C1) — the origin is the **wrapper's own rect**, never the viewport (`04-UI-SPEC.md:447`, `:554`).

**Anti-analog to avoid — `entrance-screen.tsx:62-98`:**
```tsx
  // Entry animation
  useEffect(() => {
    if (phase !== 'entry' || !containerRef.current || !mounted) return   // ← copy the guard
    gsap.to(containerRef.current, { opacity: 1, /* ... */ })              // ← do NOT copy: no revert
  }, [phase, mounted])
```
Copy the **guard** (early-return on a ref/state mismatch); never copy the **missing revert**. Under React 19 Strict Mode a second ticker entry or a second tween survives.

---

### `src/components/sections/hero-pointer-overlay.tsx` (client leaf, event-driven) — NEW

**Analog (composite):** `src/components/grain-overlay.tsx:1-14` (the repo's `aria-hidden` full-viewport decorative overlay with pointer events disabled — exactly CONVENTIONS (e)'s requirement) + `debug-overlay.tsx:92-105` (root with `data-slot`, `cn(base, className)` merged last, the bare-numeric `z-` utility).

**The `aria-hidden` full-viewport overlay root** (`grain-overlay.tsx:1-7`) — CONVENTIONS (e) `:38` makes "a full-viewport overlay must keep pointer events disabled" a **security** property:
```tsx
export function GrainOverlay() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none fixed inset-0 z-60 h-full w-full opacity-15"
    >
```

**The component-root idiom — `data-slot`, props spread, `className` merged last** (`debug-overlay.tsx:92-105`):
```tsx
  return (
    <div
      aria-hidden="true"
      data-slot="debug-overlay"
      {...props}
      className={cn(
        'pointer-events-none fixed inset-0 z-90 flex flex-col items-start gap-1 p-4 text-mono-tiny text-foreground',
        className,
      )}
    >
```
> **Layering note.** The overlay is **decorative chrome-like** content, not instrumentation and not a shell. CONVENTIONS (e) (`docs/CONVENTIONS.md:31-39`) fixes shells 1-7, grain 60, chrome 70, cursor 80, instrumentation 90, and forbids "any other value … between the shell range and 60". The UI-SPEC's 320px row fixes the root as `fixed inset-0 pointer-events-none overflow-hidden aria-hidden="true"` (`04-UI-SPEC.md:451`) — and `overflow-hidden` is **permitted here** because it is not a shell root (CONVENTIONS (e) `:39` scopes the prohibition to the shell root). The planner picks and records the layer value; the 520px glow at `−260px` offset clips at the viewport edge.

---

### `src/components/sections/hero-seam.tsx` (client leaf, event-driven scrub) — NEW

**Analog:** `src/components/motion/reveal.tsx:67-108` — the repo's only existing `useGSAP` callback that creates a `ScrollTrigger` inside a tween config. **No scrubbed trigger exists anywhere in the tree** (`grep -rn 'scrub' src/` → 0 matches), so the *scrub config* is net-new and comes from RESEARCH; the *lifecycle* is copied.

**The lifecycle to copy verbatim** (`reveal.tsx:67-108`, abridged) — scope + dependencies + `revertOnUpdate`, and the reduced-motion guard **before** creation:
```tsx
  useGSAP(
    () => {
      if (reducedMotion) return
      // ...create the trigger...
    },
    { scope: rootRef, dependencies: [reducedMotion, y, delay, threshold, once], revertOnUpdate: true },
  )
```

**The scrubbed-trigger shape (RESEARCH, `04-RESEARCH.md:824-857`)** — one timeline, `scrub: SEAM.scrubS`, `invalidateOnRefresh: true` stated for the reader, and **no `ScrollTrigger.refresh()`**:
```tsx
    gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: `+=${SEAM.scrollSpanVh}%`,
        scrub: SEAM.scrubS,          // reversible by construction; no toggleActions
        invalidateOnRefresh: true,   // already applied globally, stated for the reader
      },
    })
      .to(cueRef.current, { autoAlpha: 0, duration: SEAM.layersStaggerS })
      .to([leadRef.current, socialsRef.current], { autoAlpha: 0, stagger: SEAM.layersStaggerS }, '<')
      .to(hero, { scale: SEAM.containerScaleTo, y: SEAM.yPx, transformOrigin: SEAM.transformOrigin,
                  filter: blurPermitted ? `blur(${SEAM.blurToPx}px)` : 'none' })
      .to(darkenRef.current, { opacity: SEAM.darkenTo }, '<')   // full-strength ink child
      .to(sobre, { y: `${SEAM.incomingFromVh}vh` }, '<')
```
> **Three binding constraints.** (1) **No `ScrollTrigger.refresh()` in this file** — `phase-03-raf.ts:110, :577-578` asserts the refresh call appears exactly once, in the provider. (2) **No `pin`** (`04-UI-SPEC.md:487-488`). (3) **No `overflow: hidden` on either shell root** (`04-UI-SPEC.md:488-490`). The blur is gated on a `matchMedia('(min-width: ' + BLUR_MIN_VIEWPORT_PX + 'px)')` read with a change listener feeding `blurPermitted` into the dependencies (Open Q7, `04-RESEARCH.md:1021-1028`) — read once at creation misses a live resize, per-frame is waste.

**Anti-pattern (probed):** `toggleActions` is *allowed* by the props probe (`phase-03-props.ts:149`) but a scrubbed trigger is inherently reversible and ROADMAP criterion 6 needs no play/reverse pair. Also note `pin` is allowlisted (`:147`) — the probe will not catch it, so the UI-SPEC prohibition is the only guard.

---

### `src/components/sections/hero-constants.ts` (config constants, transform) — NEW

**Analog:** `src/lib/motion/tokens.ts:14-23, 47-78` (the repo's canonical "named exported constant block with a one-line doc comment, comment-lean on purpose") + `src/lib/motion/eases.ts:14-20` (the `as const` registry + derived union type).

**The named-constant block shape** (`tokens.ts:47-53`, `:63-66`):
```ts
/** `heading.reveal` — the only variant with a two-level stagger, because it splits lines and chars. */
export const HEADING_REVEAL = {
  duration: 1,
  charStagger: 0.02,
  lineStagger: 0.08,
  trigger: 'top 82%, once',
} as const

/** `paragraph.reveal` — splits lines only, so its stagger applies to lines. */
export const PARAGRAPH_REVEAL = {
  duration: 0.9,
  stagger: 0.06,
} as const
```

**The `as const` registry + derived union** (`eases.ts:14-23`):
```ts
export const EASES = {
  entrance: { gsap: 'expo.out', css: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  ui: { gsap: 'power3.out', css: 'cubic-bezier(0.33, 1, 0.68, 1)' },
  handoff: { gsap: 'power2.inOut' },
  magnetic: { gsap: 'power3.out' },
  soft: { gsap: 'power1.out' },
} as const

/** The closed union of ease names: 'entrance' | 'ui' | 'handoff' | 'magnetic' | 'soft'. */
export type EaseName = keyof typeof EASES
```

**Apply (RESEARCH §Budget, `04-RESEARCH.md:357-385`; UI-SPEC routing rule, `04-UI-SPEC.md:113-121`):** this module is the **uncharged** home for `HERO_FLASHLIGHT.*`, `HERO_GLOW.*`, `HERO_RING.*`, `POINTER_QUERY`, `RING_FPS_*`, `ENTRANCE.*`, `SOBRE_REVEAL.*` — the §3a blocks whose consumer is exactly one section. The **discriminator** that makes the split principled (not evasive): *a value that exactly one section's client leaf reads is a section-local named constant, even when a tween config reads it; `tokens.ts` holds only values shared across sections or phases.* Under that rule only `SEAM.*` (Phase 8's `use-section-handoff.ts` generalizes it) and `NAV_STAGGER_SELECTOR` (Phase 7's rework keeps the same hook) stay charged. Measured: **+156 B / 331 B headroom** versus **−102 B** for the §3a block as written.
> **Directive-free, and the budget probe never sees it.** `src/components/sections/` is outside `MOTION_LAYER_PATHS` (`phase-03-budget.ts:65-69`), so this file is not charged and not import-allowlisted. Keep it import-free anyway (like `tokens.ts` / `eases.ts`) so a probe can read it as text. **A CSS custom property cannot be read from a GSAP tween config** — that is why these are TS constants (`tokens.ts:1-12`).

---

### `src/components/sections/about.tsx` (server section, request-response) — NEW

**Analog (composite):** `src/app/[locale]/page.tsx:19-25` (the Sobre shell **as it exists today** — the exact markup being replaced) + `src/components/sections/section.tsx:33-64` (the shell primitive that provides the `−56px` overlap, the 56px top radius and the `z-index` — **do not re-implement it**) + `src/components/motion/split-reveal.tsx:52-65, 322-331` (the children-verbatim wrapper contract).

**The current Sobre shell — this is what moves out of `page.tsx`** (`page.tsx:19-25`):
```tsx
      <Section index={2}>
        <SplitReveal variant="heading">
          <h2 id="sobre-heading" className="text-mono-tiny text-muted-foreground">
            [ sobre ]
          </h2>
        </SplitReveal>
      </Section>
```
> `about.tsx` is a **Server Component with no directive**. It composes: the eyebrow `<p>` (`01 — sobre`, the locked `' — '` separator as a section-local constant), the `<h2 id="sobre-heading">` wrapped in `SplitReveal variant="heading"` (Open Q2 resolution — keeps the `heading` variant a live consumer), **four** `Reveal` leaves (2 paragraphs, portrait, CTA), and the `about-cta.tsx` client leaf. It **owns its own reveals** — the `phase-03-primitives` assertion is scoped to `PAGE_FILE`, so `page.tsx`'s `revealWraps === 0` clause stays true only if the reveals do **not** move back into the page (`04-RESEARCH.md:405`).

**The shell primitive — do not duplicate it** (`section.tsx:33-64`):
```tsx
export function Section({ index, className, children }: { index: 1|2|3|4|5|6|7; className?: string; children: ReactNode }) {
  const shell = SHELLS[index - 1]
  const isFirst = index === 1
  return (
    <section
      id={shell.anchor?.slice(1)}
      data-bg={shell.surface}
      data-index={index}
      className={cn('relative w-full', isFirst ? 'min-h-[max(var(--hero-min-height),100svh)]' : 'min-h-svh',
                    !isFirst && 'mt-[var(--section-overlap)]', !isFirst && 'rounded-t-[var(--radius-section-top)]',
                    PADDING[shell.pad], SURFACES[shell.surface], className)}
      style={{ zIndex: shell.index }}
    >
      {children}
    </section>
  )
}
```

**The children-verbatim wrapper contract** (`split-reveal.tsx:52-58`):
```
 * It renders the caller's `children` verbatim, exactly as `Reveal` does, so a Server
 * Component's own heading keeps its element, its `id` and its classes and never enters the
 * client module graph.
```
> **Page-surface probe amendment (same commit as this file).** `phase-03-primitives.ts:549-558` pins `page.tsx` at `6 split / 5 heading / 1 eyebrow / 0 generic`. Moving Sobre's content into `about.tsx` makes it **5 / 4 / 1 / 0**. Amend the expected tuple **and keep the assertion** — it still pins "one ScrollTrigger per section". Record the change.

**Sobre copy is chrome** (`about.eyebrow`, `about.heading`, `about.paragraphs`, `about.cta`) — the paragraphs go into `messages/{pt-BR,en}.json` **verbatim** from the spec's bracketed authoring placeholders (`04-UI-SPEC.md:374`); no biography is invented.

---

### `src/components/sections/about-cta.tsx` (client leaf, event-driven click) — NEW

**Analog:** `src/components/download-cv-button.tsx:1-21` — the repo's closest "small client leaf with a click handler, `useTranslations` and a shared Button-ish shape".

**The client-leaf click-handler shape** (`download-cv-button.tsx:1-21`):
```tsx
'use client'

import { Button } from '@/components/ui/button'
import { useCvDownload } from '@/hooks/use-cv-download'
import { useTranslations } from 'next-intl'

export const DownloadCvButton = () => {
  const t = useTranslations('navbar')
  const { downloadCv } = useCvDownload()

  return (
    <Button variant="tertiary" className="h-full rounded-full before:rounded-full" onClick={downloadCv} aria-label={t('downloadCV')}>
      {t('downloadCV')}
    </Button>
  )
}
```

**The `cva` outline shape to reference — do NOT fork the file** (`button.tsx:16-17`; UI-SPEC `:78` says "Read the `cva` shape, do not fork the file"):
```tsx
        outline:
          'border bg-background shadow-[0_0_0_1px_hsl(var(--border))] ... hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50',
```

**The engine-first / anchor-fallback handler (D-16, `04-RESEARCH.md:893-907`)** — the `href` is **always** present and `preventDefault()` is called **only** when the engine handled it:
```tsx
const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
  const lenis = getLenis()                       // provider-owned handle; undefined under reduced motion
  if (!lenis) return                             // native anchor jump — the documented fallback
  event.preventDefault()
  lenis.scrollTo('#experiencia', {
    offset: LENIS_ANCHOR_OFFSET,                 // −56, the shared overlap token
    duration: LENIS_ANCHOR_DURATION,             // 1.2
    easing: (t: number) => EASES.handoff.gsap,   // 'power2.inOut' — no raw ease string
  })
}
```
> **`getLenis()` does not exist yet.** `src/providers/motion-provider.tsx:97-121` owns the single `new Lenis(...)` instance in a `useEffect` local — nothing exports it. This is the one genuinely net-new plumbing in this file; the closest existing "provider-owned handle surfaced to a leaf" is `usePrefersReducedMotion()` (`motion-provider.tsx:70-72`, a context read), which is the **shape** to copy (export a reader from the provider, not a module-level mutable). The CTA geometry is `border: var(--border-width-strong) solid currentColor`, `border-radius: var(--radius-pill)`, `min-height: var(--touch-target)`, `padding: 0 var(--pad-btn-x)` (`04-UI-SPEC.md:375`).

---

### `src/components/sections/about-portrait.tsx` (client leaf, file-I/O) — NEW

**Analog:** **partial** — `src/components/ui/aspect-ratio.tsx:1-9` only (the Radix 16/10 box wrapper). The `next/image` + null-src placeholder swap is **net-new**; see `## No Analog Found`.

**The 16/10 box wrapper** (`aspect-ratio.tsx:1-9`) — already `'use client'`, already `data-slot`-carrying:
```tsx
'use client'

import * as AspectRatioPrimitive from '@radix-ui/react-aspect-ratio'

function AspectRatio({ ...props }: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />
}

export { AspectRatio }
```

**Apply (ABOUT-02; `04-UI-SPEC.md:535-540`):** `public/` ships **no** portrait and `next.config.ts` declares **no** `images.remotePatterns` (both verified), so the **dashed placeholder is the shipped state** and the populated path is unexercised. The placeholder is an **SVG rect**, not a CSS `border: 1px dashed` — because CSS `dashed` cannot express the spec's `stroke-dasharray: 6 6` (F4(3), `04-RESEARCH.md:286-302`). Its triple is `stroke` = `--border`, `stroke-dasharray` = `--dash-photo`, `stroke-width` = `--border-width-hairline`. Placeholder and image share the **same 16/10 box** so the swap produces zero layout shift; `onLoad` unmounts the placeholder, `onError` returns to it (loading and error states are visually identical by design). The nearest existing SVG-with-`<text>` precedent is `src/components/ui/text-fill.tsx:30-59` (an SVG with `<defs>`/`<clipPath>` and `<text>` children) — **read it for the SVG authoring style, not for the state machine**. **Do not add `images.remotePatterns` this phase.**

---

### `src/lib/presentation/social-links.ts` (pure helper, transform) — NEW

**Analog:** `src/lib/presentation/tiles.ts:126-152` — the repo's canonical **pure presentation helper**: typed, directive-free, import-light, throws a named `Error` on a structural failure — plus `nav.ts:1-35` for the doc header that explains *why* it lives in `presentation/` and not in `src/lib/mock/`.

**The pure helper shape** (`tiles.ts:126-152`, abridged):
```ts
/**
 * The single merge of the API's skills and the presentation table (D-13).
 *
 * Resolves each skill's presentation key as `skill.icon ?? skill.name`, and throws a named
 * `Error` when that key has no entry — a tile must fail loudly rather than render at the origin
 * or silently take another tile's position. Returns a fresh array in the input order and never
 * mutates the input array or any object inside it.
 */
export function mergeSkillsWithPresentation(skills: Skill[]): TileViewModel[] {
  return skills.map((skill) => {
    const key = skill.icon ?? skill.name
    if (!Object.hasOwn(TILE_PRESENTATION, key)) {
      throw new Error(`mergeSkillsWithPresentation: no presentation entry for key "${key}" (skill "${skill.name}")`)
    }
    return { key, skill, presentation: TILE_PRESENTATION[key] }
  })
}
```
> **Note the `Object.hasOwn` idiom and the "never mutates the input" contract** — both are the house style for a pure helper here. Note also the **throwing** choice: `tiles.ts` throws on an unresolvable key. `visibleSocialLinks` should **not** throw — the UI-SPEC's `empty` row requires zero surviving links to render **no row at all** (`04-UI-SPEC.md:532`), so an empty input is a valid outcome, not a failure.

**The presentation-layer doc header** (`nav.ts:1-13`, abridged) — the reason this module is not in `src/lib/mock/` and not a message key:
```
 * These live in the presentation layer rather than in `src/lib/mock/` because the backend's
 * endpoint surface serves no nav resource — nav is not part of the `GET /resume` aggregate and
 * therefore has no accessor. They are also not next-intl message keys: D-06 keeps *chrome* in
 * `messages/*.json`, while D-05 classifies a nav `label` as bilingual *content*, so the two must
 * not be conflated.
```

**Apply (D-02; `04-RESEARCH.md:882-891`):**
```ts
// src/lib/presentation/social-links.ts — pure, no IO, no React
import type { SocialLink } from '@/types/entities'

export function visibleSocialLinks(links: SocialLink[]): SocialLink[] {
  return links.filter((link) => link.isVisible).sort((a, b) => a.displayOrder - b.displayOrder)
}
```
> **Two additions the RESEARCH requires.** (1) A **URL-scheme guard** (accept only `https:` / `mailto:`, else drop the row) — the V5 input-validation boundary; 3 lines, and it stops a stored-XSS vector when the live backend is switched on (`04-RESEARCH.md:1143`). (2) The `SocialLink.icon` lookup that renders **label-only** for `null` **and for an unknown non-null value** (A9) — never a fallback glyph. `SocialLink` is `src/types/entities.ts:32-41`. **No `getSocialLinks()` accessor** — the frozen 5-accessor surface is a Phase 2 contract (`accessors.ts:17-51`).

---

### `src/components/sections/entrance-screen.tsx` (client leaf, event-driven timeline) — REWORK

**Analog (composite):** itself for the **guard shape** and the sessionStorage flag (`:32-59`); `reveal.tsx:67-108` + `debug-overlay.tsx:69-88` for the **cleanup contract**; `src/hooks/use-first-visit-sync.ts:15-23` for the **guarded** storage read.

**The guard shape + the flag (copy the shape, keep `sessionStorage`)** (itself, `:14-26`, `:32-36`, `:43-59`):
```tsx
// Helper functions for storage
function isFirstVisit(storageType: 'session' | 'local' = 'session'): boolean {
  if (typeof window === 'undefined') return true
  const storage = storageType === 'session' ? sessionStorage : localStorage
  return !storage.getItem('portfolio_visited')
}

function markAsVisited(storageType: 'session' | 'local' = 'session'): void {
  if (typeof window === 'undefined') return
  const storage = storageType === 'session' ? sessionStorage : localStorage
  storage.setItem('portfolio_visited', 'true')
}
// ...
  useEffect(() => {
    setMounted(true)
    const timer = setTimeout(() => {
      if (!isFirstVisit(storageType)) { setPhase('hidden') }
      else { markAsVisited(storageType); setPhase('entry') }
    }, 100) // Small delay to prevent flash
    return () => clearTimeout(timer)
  }, [storageType])
```

**The guarded storage read — the exact `try/catch` the current helper lacks** (`use-first-visit-sync.ts:15-23`):
```ts
function checkStorageSync(storageType: StorageType, key: string): boolean {
  try {
    const storage = storageType === 'session' ? sessionStorage : localStorage
    return !storage.getItem(key)
  } catch {
    // If storage is not available, assume first visit
    return true
  }
}
```
> This is the **pre-existing guarded shape** in the tree (`sessionStorage` throws in some privacy modes — the V7 threat row, `04-RESEARCH.md:1147`). The inline pre-paint script must carry the same `try/catch` defaulting to `play`; the client leaf's own read must too. Note `use-first-visit-sync.ts:29`'s **lazy `useState` initialiser** reading storage during render is the **anti-pattern** here — the server snapshot is "no flag" and the client's is "flag", so it hydration-mismatches (`04-RESEARCH.md:174-175`). Both `use-first-visit.ts` and `use-first-visit-sync.ts` are **dead code** (grep: defined, never imported) — read them for the guard, do not adopt either hook.

**The cleanup contract to adopt** (`reveal.tsx:33-39` doctrine + `debug-overlay.tsx:84-87` teardown):
```
 * `useGSAP` reverts every tween and scroll trigger this component creates on unmount and on a
 * dependency change, so a Strict Mode double-invoke cannot leave a second tween behind.
```
> **P4 fix:** build the timeline inside `useGSAP({ scope, dependencies: [reducedMotion], revertOnUpdate: true })`; make the flag write **idempotent** (write-once guard, or write it in the same effect body that starts the timeline). Assert one `sessionStorage.setItem` and one timeline construction.

**The five contract violations to remove (P3 checklist, `04-RESEARCH.md:730-743`; UI-SPEC `:248`):**

| Line | Current | Replace with |
|---|---|---|
| `:103`, `:113`, `:119` | `z-[999]` (three occurrences) | `z-85` (the D-12 declared layer) |
| `:104`, `:114` | `bg-black` (both) | `bg-background` |
| `:133` | `text-3xl font-semibold tracking-tight text-primary sm:text-5xl lg:text-7xl` | `text-card-title-md text-primary` |
| `:133` | `z-50` on the counter | **removed** (it sits inside the curtain's own stacking context; `z-50` sits between the shell range and 60, which CONVENTIONS (e) `:37` forbids) |
| `:105` | `backdrop-blur-sm` overlay | **removed** (the spec's curtain is a `clip-path` wipe, not a blur) |
| `:62-98` | raw `useEffect` + `gsap.to`, no autorevert | `useGSAP` + `revertOnUpdate` |

> **P8 residual, recorded not fixed:** `NumberTicker`'s own base class contains `tracking-wider` (`src/components/ui/number-ticker.tsx:70`) and `extendTailwindMerge` extends only the **font-size** group (`src/lib/utils.ts:20-26`), so the emitted letter-spacing is the primitive's, not the role's. `src/components/ui/` stays **byte-untouched** (Open Q1). **Measure the rendered `letter-spacing` and record it** as a declared deviation.

**The curtain is server-rendered and CSS-gated (F1a).** The markup is **not** a client-only leaf — it renders, and `globals.css` hides it unless the `<html>` attribute says `play`:
```css
[data-curtain] { display: none; }
html[data-entrance='play'] [data-curtain] { display: block; }
```
(`04-RESEARCH.md:875-880`). The single `NAV_STAGGER_SELECTOR` (`'[data-nav-item]'`) read drives the 1.1 s step against the existing header markup (D-11).

---

### `src/app/[locale]/layout.tsx` (route / layout, MODIFY)

**Analog:** itself `:82-101` (the provider chain + the server-rendered `<html>` class) + `src/components/theme-provider.tsx:6-10`.

**The pre-paint precedent — Phase 1's flash-free dark mode** (`layout.tsx:82-101`):
```tsx
  return (
    <>
      <html lang={locale} className="dark" suppressHydrationWarning>
        <body className={cn(sans.variable, serif.variable, mono.variable)}>
          <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" enableSystem={false} disableTransitionOnChange>
            <NextIntlClientProvider messages={messages}>
              <MotionProvider>{children}</MotionProvider>
              <GrainOverlay />
              <DebugOverlay />
            </NextIntlClientProvider>
          </ThemeProvider>
        </body>
        <GoogleAnalytics gaId={GA_ID} />
      </html>
    </>
  )
```
> **This is the pattern to copy, and the reason it works.** `className="dark"` is **server-rendered on `<html>`** — the "a server-rendered dark class on `<html>` gives a flash-free first paint" precedent (`04-RESEARCH.md:176-179`). Phase 4 applies the same shape with an **attribute** (`data-entrance`) instead of a class, and `suppressHydrationWarning` is already present for exactly this class of divergence. `theme-provider.tsx:6-10` is the provider that *consumes* the class (the `attribute="class"` prop) — read it to see that the provider never manages `<html>` from React.

**The inline pre-paint script (F1a, `04-RESEARCH.md:859-873`)** — a module-level constant literal with **no interpolation**:
```tsx
const ENTRANCE_GATE_SCRIPT = `
try {
  document.documentElement.dataset.entrance =
    sessionStorage.getItem('portfolio_visited') ? 'skip' : 'play'
} catch (_) {
  document.documentElement.dataset.entrance = 'play'
}
`
// …inside <body>, before the app tree:
<script dangerouslySetInnerHTML={{ __html: ENTRANCE_GATE_SCRIPT }} />
```
> **Two hard constraints.** (1) The layout **stays a Server Component** — `phase-03-debug.ts:270-272` asserts `!stripComments(layout).includes('use client')`; an inline `<script>` does not violate that. (2) `phase-03-raf.ts:647-652` asserts `<MotionProvider` appears **exactly once** in the layout — do not restructure the provider chain. **Security:** the script constant must contain **no `${`** and no template expression (`04-RESEARCH.md:1144`); the only existing `dangerouslySetInnerHTML` in the tree is `src/components/ui/chart.tsx:77` (a shadcn file that must stay untouched — read it only to confirm the idiom is accepted, never to copy).

---

### `src/app/[locale]/page.tsx` (route / page, MODIFY)

**Analog:** itself `:1-65`.

**The current file, verbatim** (`page.tsx:1-25`, the part that changes):
```tsx
import { SplitReveal } from '@/components/motion/split-reveal'
import { LoadingScreen } from '@/components/sections/entrance-screen'
import { Header } from '@/components/sections/header'
import Hero from '@/components/sections/hero'
import { Section } from '@/components/sections/section'

// A Server Component, and it gains no client directive: the two reveal primitives are the only
// client leaves here, and each of them renders the element below verbatim as `children`, so no
// shell heading enters the client module graph. The hero shell is deliberately untouched — the
// hero title is never split (criterion 3).
export default function Home() {
  return (
    <>
      <LoadingScreen />
      <Header className="max-w-[1920px]" />
      <Section index={1}>
        <Hero />
      </Section>
      <Section index={2}>
        <SplitReveal variant="heading">
          <h2 id="sobre-heading" className="text-mono-tiny text-muted-foreground">
            [ sobre ]
          </h2>
        </SplitReveal>
      </Section>
```
> **Apply (Open Q5 RESOLVED, `04-RESEARCH.md:1001-1009`):** `Home` becomes **`async`**, awaits `getResume()` **once**, destructures `{ profile, socialLinks }`, and passes them as props (`<Hero profile={profile} socialLinks={socialLinks} />`). Sobre's content leaves `page.tsx` for `about.tsx` → `<Section index={2}><About /></Section>`. The route stays prerenderable because `fetchResume` resolves from the static mock in mock mode. **This is the only route to `socialLinks` without adding an accessor** (`accessors.ts:20-51` projects only profile/experiences/skills/projects). The page gains **no** client directive, and `Reveal`/`SplitReveal` must not be re-wrapped around Sobre here (the probe's `revealWraps === 0` clause).

---

### `src/globals.css` (config / stylesheet, MODIFY)

**Analog:** itself — three blocks, each with a different job.

**The `@theme inline` token block** (`globals.css:137-285`; the new variables join it):
```css
@theme inline {
	--color-background: var(--background);
	/* ...the 8 base + 4 derived colour aliases... */
  --color-tertiary: var(--tertiary);

  /* ── spec radii (CC-2: theme values only — an @utility of the same name duplicates the rule) ── */
  --radius-section-top: 56px;
  --radius-photo: 4px;
  --radius-pill: 999px;

  /* ── layout rhythm (D-15) — the single source of truth the shell primitive reads ── */
  --section-overlap: -56px;
  --gutter: clamp(20px, 5vw, 80px);
  --gutter-hero: clamp(20px, 2.5vw, 36px);
  --touch-target: 44px;
}
```
> **The `--border-width-*` family is the new one** (`--border-width-strong: 1.5px`, `--border-width-hairline: 1px`), plus `--hero-title-offset`, `--hero-lead-offset`, `--hero-lead-max-width`, `--pad-social-*`, `--pad-btn-x`, `--sobre-*`, `--dash-photo` (UI-SPEC §3b, `:186-204`). Note the file's own placement convention: **theme values only, and an `@utility` of the same name would duplicate the rule** (`:260`). `--dash-photo` has **no CSS consumer** — it is read by the SVG `stroke-dasharray` (a raw style/prop write), which is why it is a variable and not a utility.

**The `@layer base` block** (`globals.css:287-302`) and **the top-level placement rule** (`:304-317`):
```css
@layer base {
	* { @apply border-border outline-ring/50; }
	body { @apply bg-background text-foreground; }
  .container { @apply px-3 md:px-4 lg:px-6 xl:px-8 mx-auto inset-x-0 w-full; }
  html { @apply font-sans; }
}

/* ── reduced-motion belt (D-11) — top level, after the base layer (P-6 placement) ──
   Scoped to the reveal roots' declared marker attribute. This is a belt, not the primary
   mechanism: content renders visible and the script applies the `from` state, so this rule
   only has to win when the script won and the trigger then failed. The important flag is
   what lets it defeat a transform the script has already written inline. */
@media (prefers-reduced-motion: reduce) {
  [data-reveal='true'] { transform: none !important; opacity: 1 !important; filter: none !important; }
}

/* ── type-role utilities (FOUND-02) — top level, never nested inside a layer (P-6) ── */
@utility text-hero-display { /* ... */ }
```
> **Apply:** the curtain's pre-paint gate (`[data-curtain] { display: none }` / `html[data-entrance='play'] [data-curtain] { display: block }`) goes at **top level, after `@layer base`** — the same placement the reduced-motion belt uses, with the same reason recorded in the comment (P-6). **CONVENTIONS (f) applies:** a built-CSS grep alone is invalid because `.planning/**` is inside Tailwind's scan set — pair it with a source assertion (`docs/CONVENTIONS.md:40-43`).

---

### `docs/CONVENTIONS.md` (docs, MODIFY)

**Analog:** itself `:31-39` (the (e) layering section).

**The section that gains one entry** (`docs/CONVENTIONS.md:31-39`):
```markdown
## (e) Layering

- Shell range: z-index 1–7.
- Grain overlay: 60, sitting under the chrome.
- Chrome: 70. Future cursor: 80.
- Instrumentation overlay: 90, the bare-numeric utility `z-90` (the same mechanism the grain and the chrome use). ...
- No other value may sit between the shell range and 60.
- A full-viewport overlay must keep pointer events disabled.
- The shell root must not clip its overflow.
```
> **D-12:** add exactly one entry recording **`85`** as the entrance-curtain layer, with CONVENTIONS (f) pairing stated (a source assertion that `z-85` appears exactly once, in `entrance-screen.tsx`, travels with a built-output assertion). **Probe amendment in the same commit:** `phase-03-debug.ts:241-253` currently asserts the file contains **exactly one** distinct `z-\d+` token; adding `z-85` makes it two. Amend to a **declared-set** comparison (`{z-85, z-90}`), which preserves the assertion's value — a third, undocumented layer still fails.

---

### `src/lib/motion/tokens.ts` (config / constants, MODIFY)

**Analog:** itself `:14-23`, `:47-78`.

**The file's own constraints, stated in its header** (`tokens.ts:1-12`):
```ts
/**
 * The motion number registry — the single home for every motion value (D-08).
 *
 * Directive-free and import-free: it holds plain numbers and strings only, so a
 * Server Component and a CommonJS probe can both read it without dragging a runtime
 * in. Deliberately NOT CSS custom properties — a GSAP tween config cannot read a CSS
 * variable, so the numbers have to live in TypeScript.
 *
 * Phases 4-8 import from here; nothing retypes a value this module exports.
 * Kept prose-lean on purpose: the budget probe charges this file's comment-stripped
 * bytes against a budget with roughly 5 KB of headroom.
 */
```
> **Apply:** this file gains **only `SEAM` and `NAV_STAGGER_SELECTOR`** (the §3a routing split, `04-RESEARCH.md:357-385`). Everything else moves to `hero-constants.ts`. **Three probe constraints on this file** (`phase-03-raf.ts:369-373, :473-476`): `REDUCED_MOTION_QUERY`, `REVEAL_ATTRIBUTE`, `REVEAL_ATTRIBUTE_VALUE` must remain single-quoted `export const NAME = '...'` literals — **do not move or reshape them**. **Mandatory:** re-run `npm run probe` immediately after this edit and record the new total and headroom (`04-UI-SPEC.md:262`; the current figure is `total 60953 / ceiling 61440 / headroom 487`, **not** the stale `60651 / 789` still on disk at `04-UI-SPEC.md:255` — F2).

---

### `messages/{en,pt-BR}.json` (config / i18n, MODIFY)

**Analog:** itself `:7-12` (the `hero` block).

**The existing chrome block** (`messages/en.json:7-12`):
```json
  "hero": {
    "title": "Matheus de Sousa",
    "description": "I develop digital experiences with user focus, attention to detail and high quality standards.",
    "github": "Github",
    "linkedin": "Linkedin"
  },
```
> **Apply:** `hero.description` is reused **unchanged** as the lead (D-03 — it already equals the spec's `lead.en` verbatim). Add an `about` block: `eyebrow`, `heading`, `paragraphs` (the spec's bracketed authoring placeholders **verbatim**, `04-UI-SPEC.md:374`), `cta`. **`hero.title` becomes unused** once the `<h1>` renders `Profile.name` (D-04) — **leave the key in place** and record it (Phase 7's i18n sweep owns message-file hygiene). `hero.github` / `hero.linkedin` become unused too (data now supplies the labels) — same treatment.

---

### The nav-attribute carriers (component markup, MODIFY — attribute only)

**Analog:** themselves.

**The DOM contract that makes the nav step assertable** (`04-UI-SPEC.md:381-386`):
```
To keep the target a declaration rather than a fragile selector chain, the header's top-level
items gain the additive attribute `data-nav-item` (logo, each nav link, the language switcher,
the CV button) — an attribute only: no class, no size, no weight, no tracking changes. The
entrance leaf reads the target list through the single exported constant `NAV_STAGGER_SELECTOR`
(`'[data-nav-item]'`).
```

**The four carrier files and their exact roots:**

| File | Root element to carry `data-nav-item` | Line |
|---|---|---|
| `src/components/sections/header.tsx` | the `<header>` (or the child items) — planner picks | `:14-21` |
| `src/components/sections/navbar.tsx` | each `<li>` in the `<ul>` (the nav links) | `:30-34` |
| `src/components/sections/navbar-link.tsx` | the `<li>` / the `<Link>` | `:19-28` |
| `src/components/language-switcher.tsx` | the switcher's root `<div>` | `:40` |
| `src/components/download-cv-button.tsx` | the `<Button>` | `:12-19` |
| `src/components/ui/logo.tsx` | the `<span>` root | `:4-11` |

> **Two constraints.** (1) **Attribute only** — D-11 forbids restyling the nav; Phase 7's rework keeps the same hook. (2) `src/components/ui/logo.tsx` is **not** `src/components/ui/`-untouchable in the same way as the 53 shadcn registry files — it is one of the four **project-local** files (UI-SPEC `:68-69`), so adding an attribute there does not break `npx shadcn add`. Verify this with the planner before editing; if it is treated as untouchable, the `data-nav-item` goes on the header's own wrapper instead. `logo.tsx:6` also carries a pre-contract type utility (`text-2xl font-semibold … lg:text-2xl xl:text-4xl`) — **leave it**, D-11's scope is the attribute.

---

### `scripts/probe/phase-04-*.ts` (test / probe, NEW ×4)

**Analog:** the existing probe set — **exact** for every convention. The four new files are `phase-04-entrance.ts`, `phase-04-hero.ts`, `phase-04-data.ts`, `phase-04-about.ts` (`04-RESEARCH.md:1100-1108`).

**Probe module contract — a default-free module exporting `run()`** (`phase-03-budget.ts:203`, `phase-03-primitives.ts` tail, called by `run.cjs:146-158`):
```ts
export async function run(): Promise<void> {
  // … assert, throw a named Error on failure
}

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}
```
`run.cjs:146-158` prints `<LABEL>-FAIL` + `error.message` and sets a non-zero exit code. `run.cjs:138-143` prints `✓ all N probes passed`.

**Probe A — source assertions as text, never an import** (`phase-03-budget.ts:48-50`, `:94-96`):
```ts
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}
```
> **Pitfall 10:** a probe **cannot import** anything under `src/` — the motion layer imports `'use client'` modules, React and CSS, and requiring it fails. Design every Phase 4 probe as a **text-and-artifact** assertion.

**Probe B — `stripComments` before every count** (`phase-03-budget.ts:126-151`; the same function is re-implemented in `phase-03-primitives.ts` and `phase-03-debug.ts`). Every occurrence count in the phase's probes is taken on comment-stripped text — "a comment that names a call site must not turn a correct count red" (`phase-03-primitives.ts:9-11`).

**Probe C — expectations read from the spec JSON as data, never transcribed** (`phase-03-budget.ts:176-186`):
```ts
function budgetCeilingBytes(): { ceiling: number; sentence: string } {
  const parsed = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture: { performanceBudget: { jsBudget: string } }
  }
  const sentence = parsed.interactionArchitecture.performanceBudget.jsBudget
  const match = /(\d+)\s*KB/i.exec(sentence)
  if (!match) fail(`could not parse a kilobyte figure out of the spec's budget sentence: "${sentence}"`)
  return { ceiling: Number(match[1]) * 1024, sentence }
}
```
> The four Phase 4 probes must compare the flashlight radii, the entrance step positions, the Sobre reveal offsets and the CTA tokens against `docs/mockup-spec.json` **read at run time** — "nothing is transcribed beside the source, so an assertion cannot drift from the spec when the author edits it" (`03-PATTERNS.md:740-744`).

**Probe D — the paired built-output ↔ source assertion (CONVENTIONS (f))** — see `phase-03-debug.ts:241-253` (the CONVENTIONS token is read **out of the doc** rather than restated, so the document and the assertion name the same string) and `phase-03-budget.ts:245-264` (the byte total paired with the import-allowlist clause). **Apply to:** the `data-entrance` gate's presence in `globals.css` **and** the inline script in `layout.tsx`; the `z-85` layer in `docs/CONVENTIONS.md` **and** in `entrance-screen.tsx`.

**Probe E — the tree-wide negative assertion** (`phase-03-raf.ts:559-571`):
```ts
function assertAbsentAcrossSrc(label: string, needle: string): void {
  const offenders = sourceFiles()
    .map((file) => ({ file, count: countOccurrences(stripComments(read(file)), needle) }))
    .filter((hit) => hit.count > 0)
  if (offenders.length > 0) {
    fail(`${label}: expected zero occurrences of "${needle}" across ${SRC_DIR}/, found ${offenders.map(...).join(', ')}`)
  }
}
```
> **Apply:** `phase-04-hero.ts` asserts **zero** `requestAnimationFrame(` in the new files, one `gsap.ticker` subscription **with a paired removal**, and the drift's `repeat`/`yoyo` config keys (both allowlisted at `phase-03-props.ts:115-118`).

**Mandatory for every negative assertion:** show it **RED against a deliberately violating mutant** before trusting it (03-PATTERNS.md:675-678).

---

### `scripts/probe/phase-03-primitives.ts` / `phase-03-debug.ts` (test / probe, AMEND)

**Analog:** themselves. Each amendment travels in the **same commit** as the change it reflects, and is recorded.

**The page-surface clause to amend** (`phase-03-primitives.ts:549-558`):
```ts
  const pageSource = read(PAGE_FILE)
  const splitWraps = count(pageSource, '<SplitReveal')
  const headingWraps = countMatches(pageSource, /variant=["']heading["']/g)
  const eyebrowWraps = countMatches(pageSource, /variant=["']eyebrow["']/g)
  const revealWraps = count(pageSource, '<Reveal')
  if (splitWraps !== 6 || headingWraps !== 5 || eyebrowWraps !== 1 || revealWraps !== 0) {
    fail(`the demo surface must carry 6 split wraps (5 heading, 1 eyebrow) and 0 generic wraps — ...`)
  }
```
→ new expected tuple **`5 / 4 / 1 / 0`**. Keep the assertion; record the change.

**The CONVENTIONS single-token clause to amend** (`phase-03-debug.ts:241-253`):
```ts
  const conventions = read(CONVENTIONS_FILE)
  const layerTokens = [...new Set(conventions.match(/z-\d+/g) ?? [])]
  if (layerTokens.length !== 1) {
    fail(`docs/CONVENTIONS.md (e) must record exactly one instrumentation-layer utility, measured ${JSON.stringify(layerTokens)}`)
  }
```
→ a **declared-set** comparison (`{z-85, z-90}`), which preserves the value: a third undocumented layer still fails.

**The two clauses that must stay GREEN with no amendment (implementation constraints):**
- `phase-03-primitives.ts:527-532` — `hero.tsx` must contain zero `SplitReveal` + `SplitText` (comments excluded).
- `phase-03-raf.ts:96-97, :543-557` — the registered plugin set is **exactly** `{ScrollTrigger, SplitText}` by set equality → **D-08 is superseded**; do not register `MotionPathPlugin` (`04-RESEARCH.md:370-380`).
- `phase-03-raf.ts:114-119, :559-571` — `requestAnimationFrame(` appears zero times across `src/`.
- `phase-03-raf.ts:369-373, :473-476` — the three `tokens.ts` literal exports must not be moved or reshaped.
- `phase-03-props.ts:504-534` — the tree-wide non-allowlisted-key file set equals exactly the two declared exceptions.
- `phase-03-fallback.ts:45-57, :415-430` — `fallback-matrix.ts` / `physics-registry.ts` stay import-free.

---

### `scripts/probe/run.cjs` (test / harness, MODIFY — append)

**Analog:** itself `:50-72`.

**The `PROBES` array — append, never replace** (`run.cjs:50-72`, and `:63-65` states the inert-condition precedent):
```js
const PROBES = [
  { file: 'phase-02-tracer.ts', label: 'tracer', conditions: ['react-server'] },
  // ...
  // Phase 3 probes read files as text and never load the motion layer, so no module they resolve
  // differs between the two resolution modes: the condition is inert here. It is recorded as
  // `react-server` for consistency with the majority of the suite (Phase 2 precedent).
  { file: 'phase-03-raf.ts', label: 'raf', conditions: ['react-server'] },
  // ...
]
```
> **03-05 recorded "append, never replace" as a standing rule** (`04-RESEARCH.md:417`). The four Phase 4 probes read files as text → `conditions: ['react-server']` is inert; pick it, record it in the probe header, and say so.

---

### `src/providers/motion-provider.tsx` (provider, event-driven) — POSSIBLE scoped CR-01 fix

**Analog:** itself `:88-121`.

**The lifecycle that owns the refresh policy and the teardown** (`motion-provider.tsx:88-121`, abridged):
```tsx
  React.useEffect(() => {
    if (prefersReducedMotion) {
      // No engine under reduced motion. ... the cleanup is the single teardown and this branch
      // only has to create nothing (D-03, criterion 2).
      return
    }
    const lenis = new Lenis(LENIS_CONFIG)
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // ...
    return () => {
      active = false
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      pendingImages.forEach((image) => image.removeEventListener('load', refreshTriggers))
    }
  }, [prefersReducedMotion])
```
> **CR-01 (Open Q3, RESOLVED — in scope as one scoped task).** `WINDOWS.md` entry 11 is **open**: a `reduce → no-preference` live toggle at a **scrolled** position throws `TypeError: Cannot read properties of undefined (reading 'end')` at `ScrollTrigger.refresh` via `ScrollTrigger.init`, reached from a `gsap.from` during the primitives' re-creation (`motion-provider.tsx:32-42` documents the mechanism). Phase 4 adds a **third** instance (its own new ScrollTrigger + its own reduced-motion live-toggle reads), so inheriting it makes criterion 4 and criterion 6 unverifiable. The fix is bounded: reproduce as a scripted read, then apply a **start-position guard** or a **refresh-ordering change** on the re-creation path. The primitives already carry the guard (`reveal.tsx:27-29`, `split-reveal.tsx:35-37` — `hasPassedStart`); the remaining surface is likely here. **If the planner declines, record the inherited defect and mark the two reads blocked** — a worse outcome.
> **Do NOT register `MotionPathPlugin` here** (D-08 superseded): 9690 B against 487 B of headroom, a set-equality plugin assertion, and an import-allowlist breach (`04-RESEARCH.md:370-380`). The touch drift is a looping `x`/`y` tween with `repeat`/`yoyo` or `keyframes`.

---

## Shared Patterns

### `'use client'` boundary — first directive, per-leaf, never inherited
**Source:** `src/components/theme-provider.tsx:1`, `src/components/sections/entrance-screen.tsx:1`, `src/components/motion/reveal.tsx:1`, `src/components/motion/debug-overlay.tsx:1` (all carry it) vs `src/components/grain-overlay.tsx:1`, `src/app/[locale]/page.tsx:1`, `src/components/sections/hero.tsx:1`, `src/components/sections/section.tsx:1` (directive-free Server Components).
**Apply to:** `hero-flashlight.tsx`, `hero-pointer-overlay.tsx`, `hero-seam.tsx`, `about-cta.tsx`, `about-portrait.tsx`, and the `entrance-screen.tsx` rework. **Do not** rely on inheriting a parent's directive (as `number-ticker.tsx` does — it is a hook-using component with no `'use client'` of its own, `src/components/ui/number-ticker.tsx:1-5`) — each client leaf must opt in so a Server Component can compose it directly. `hero.tsx` and `about.tsx` stay directive-free.

### `cn(base, className)` merged LAST, `data-slot` on the root
**Source:** `docs/CONVENTIONS.md:5-10`; implemented `button.tsx:54-59`, `badge.tsx:32-34`, `number-ticker.tsx:68-71`, `debug-overlay.tsx:92-101`, `reveal.tsx:110-119`.
**Apply to:** every new component. `hero-pointer-overlay.tsx` and `about-portrait.tsx` take component props and spread them; `about.tsx` / `hero.tsx` are Server Components that compose rather than wrap.

### Path alias `@/`
**Source:** `tsconfig.json` (`"@/*": ["./src/*"]`); used by every module (`section.tsx:3`, `reveal.tsx:7-16`, `layout.tsx:10-17`).
**Apply to:** every new module. Probes inherit it via `tsconfig.probe.json` + the `Module._resolveFilename` shim (`run.cjs:78-89`).

### Kebab filename / camelCase-or-PascalCase export
**Source:** `entrance-screen.tsx` → `LoadingScreen`, `grain-overlay.tsx` → `GrainOverlay`, `debug-overlay.tsx` → `DebugOverlay`, `number-ticker.tsx` → `NumberTicker`, `theme-provider.tsx` → `ThemeProvider`, `hero.tsx` → `Hero` (default), `section.tsx` → `Section`, `download-cv-button.tsx` → `DownloadCvButton`.
**Apply to:** `hero-flashlight.tsx` → `HeroFlashlight`, `hero-pointer-overlay.tsx` → `HeroPointerOverlay`, `hero-seam.tsx` → `HeroSeam`, `hero-constants.ts` → named constant exports, `about.tsx` → `About`, `about-cta.tsx` → `AboutCta`, `about-portrait.tsx` → `AboutPortrait`, `social-links.ts` → `visibleSocialLinks`.

### No magic numbers (CONVENTIONS (c))
**Source:** `docs/CONVENTIONS.md:21-24`; implemented `src/lib/utils.ts:4-18` (`TYPE_ROLES`), `section.tsx:5-31` (`SURFACES`, `SHELLS`, `PADDING`), `tokens.ts` (every motion number), `tiles.ts:53,56` (`BOX_WIDTH`, `TILE_SIZE`), `use-mobile.ts:3` (`MOBILE_BREAKPOINT`), `debug-overlay.tsx:41` (`FPS_SAMPLE_SIZE`).
**Apply to:** every duration, radius, offset, percent, alpha, gate and threshold → `hero-constants.ts` (uncharged, section-local) or `tokens.ts` (charged, shared). **The `−56px` offset is the token `LENIS_ANCHOR_OFFSET` / `--section-overlap` — never the literal** (D-16, CONTEXT:186-187).

### Reduced motion — one reader, provider-owned, guard before creating anything
**Source:** `src/providers/motion-provider.tsx:47-72` (`usePrefersReducedMotion`), consumed by `reveal.tsx:65, :69` and `split-reveal.tsx:196, :213`.
**Apply to:** every new client leaf. **Do not open a second `matchMedia`** for reduced motion. The `POINTER_QUERY` gate and the `BLUR_MIN_VIEWPORT_PX` gate **may** use `matchMedia` (they are different queries) — `use-mobile.ts:8-16` is the paired-listener shape to copy.

### Strict TypeScript, no `any` (CONVENTIONS (d))
**Source:** `docs/CONVENTIONS.md:26-29`; `tsconfig.probe.json` sets `strict: true`. The house style for an open value is `Record<string, unknown>` (`types/entities.ts:27`), never `any`.
**Apply to:** every file. `npx tsc --noEmit && npm run lint` must be green (husky pre-commit).

### Verification integrity — built-output assertion travels with a source assertion (CONVENTIONS (f))
**Source:** `docs/CONVENTIONS.md:40-43`; implemented as a pairing in `phase-03-debug.ts:241-253` (reads the CONVENTIONS doc text) and `phase-03-budget.ts:245-264` (byte total ↔ import allowlist).
**Apply to:** the `data-entrance` gate (built CSS ↔ `globals.css` source + `layout.tsx` inline script), the `z-85` layer (built utility ↔ `entrance-screen.tsx` source + CONVENTIONS entry), and the budget charge.

### Verify-chain ordering
**Source:** `03-PATTERNS.md:680-684` + `04-RESEARCH.md:1068`.
**Apply to:** every plan's `<verify>` block — `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` (build **first**, probe compile **after**, because `next build` wipes `.next/gsd-probe`).

---

## No Analog Found

Files with no close match in the codebase (the planner must use the named RESEARCH/UI-SPEC pattern instead):

| File | Role | Data Flow | Reason | Fall back to |
|------|------|-----------|--------|--------------|
| `src/components/sections/about-portrait.tsx` — the **`next/image` + null-src placeholder swap** half | component (client leaf) | file-I/O | **`next/image` appears nowhere in `src/`** (verified: `grep -rn 'next/image' src/` → 0 matches). There is no image-loading component, no `onLoad`/`onError` state machine, and no placeholder↔image swap anywhere in the tree. `aspect-ratio.tsx` supplies only the 16/10 box | **`04-UI-SPEC.md:535-540`** (the empty/loading/error/populated rows) + **`04-RESEARCH.md:286-302`** (F4(3): the SVG `stroke-dasharray` mechanism, `--border-width-hairline`). The SVG authoring style may be read from `src/components/ui/text-fill.tsx:30-59` |
| `src/components/sections/hero-flashlight.tsx` — the **pointer-listener pair** (`pointermove` + teardown) | component (client leaf) | event-driven | **`grep -rn 'pointermove' src/` → 0 matches.** No pointer-driven component exists. The *symmetric-cleanup shape* has analogs (the ticker pair, the `matchMedia` pair) but the listener itself and its throttle-through-ticker idiom are net-new | **`04-RESEARCH.md:631-663`** (Patterns 1-2, the mask writer and the raw-style rule) + the `debug-overlay.tsx:69-88` ticker pair for the lifecycle. The `requestAnimationFrame(` ban is asserted at `phase-03-raf.ts:114-119` |
| `src/components/sections/hero-seam.tsx` — the **scrubbed ScrollTrigger config** | component (client leaf) | event-driven | **`grep -rn 'scrub' src/` → 0 matches.** No scrubbed trigger exists; `reveal.tsx` uses `once`-style triggers only. The lifecycle has an exact analog; the config does not | **`04-RESEARCH.md:822-857`** (the seam trigger code example) + **`04-UI-SPEC.md:465-490`** (the locked seam table). No `pin`, no refresh call, no `overflow: hidden` on a shell root |
| `src/components/sections/about-cta.tsx` — the **`getLenis()` handle** | component (client leaf) | event-driven | No handle is exported from the provider; the single `new Lenis(...)` is an effect-local in `motion-provider.tsx:97`. The closest "provider-owned value surfaced to a leaf" is the context read `usePrefersReducedMotion()` (`:70-72`) — copy that **shape**, not that mechanism | **`04-RESEARCH.md:893-907`** (the engine-first / anchor-fallback handler) + **D-16** + `04-UI-SPEC.md:416` (the reduced-motion fallthrough row) |
| `src/app/[locale]/layout.tsx` — the **inline pre-paint `<script>`** | route / layout | — | The only `dangerouslySetInnerHTML` in the tree is `src/components/ui/chart.tsx:77` (a shadcn file that must stay byte-untouched, and a different concern). No inline script, no `documentElement.dataset` write, no pre-paint gate exists. The *pattern it copies* is the server-rendered `<html className="dark">` at `layout.tsx:84` | **`04-RESEARCH.md:859-880`** (F1a: the script constant + the CSS gate) + `04-RESEARCH.md:176-195` (the Phase 1 precedent, `.planning/STATE.md:108`). Constraint: the constant contains no `${` (`04-RESEARCH.md:1144`) |
| `src/globals.css` — the **`data-entrance` pre-paint gate CSS** | config (stylesheet) | — | No attribute-gated display rule exists; the file's only conditional CSS is the `@media (prefers-reduced-motion: reduce)` belt. The *placement* has an analog (top level, after `@layer base`) | **`04-RESEARCH.md:875-880`** + the placement convention at `globals.css:304-317` (P-6) |
| `src/components/sections/hero-constants.ts` | config (constants) | transform | The **shape** has exact analogs (`tokens.ts`, `eases.ts`), but the file's *reason to exist* is a budget routing decision with no precedent — it is the first constants module placed in a section folder rather than `src/lib/` | **`04-RESEARCH.md:357-385`** (the routing discriminator) + `04-UI-SPEC.md:113-121` (the three-way routing rule). It must be directive-free and import-free so a probe can read it |

---

## Metadata

**Analog search scope:** all of `src/` (walked by `grep`/`glob` over `**/*.{ts,tsx}` and `globals.css`),
`scripts/probe/` (14 files, `run.cjs` + 13 probes), `messages/{en,pt-BR}.json`, `docs/CONVENTIONS.md`,
`docs/mockup-spec.json` (values read via the phase's own RESEARCH extraction, not re-dumped).
**Files scanned:** 34 source files + 6 probe files + 2 message files + 1 doc — read in full or in the
relevant region.
**Tracked-source gate:** every existing-file analog named above verified git-**tracked** via
`git ls-files -- <path>` (all returned non-empty). The three genuinely new paths —
`src/components/sections/about.tsx`, `src/components/sections/hero-flashlight.tsx`,
`src/lib/presentation/social-links.ts` — are **absent** from `git ls-files` (confirmed new files).
**No** `<root>/.gsd/capabilities/**` mirror paths used; no analog was drawn from a synced mirror.
**Verified absences (the "No Analog Found" evidence):** `next/image` → 0 matches in `src/`;
`pointermove` → 0; `scrub` → 0; `getLenis` → 0; `maskImage` → 0; `<script` → 0; `useFirstVisit` is
defined but imported nowhere (dead code).
**Pattern extraction date:** 2026-10-17
