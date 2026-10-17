# Phase 5: Skills Physics Section - Pattern Map

**Mapped:** 2026-10-17
**Files analyzed:** 17 (7 new source, 3 new probes, 7 modified)
**Analogs found:** 16 / 17

> **Architecture note (this phase is the milestone's first *engine host*, not a new tier).**
> Phase 1 built the 7 shells + tokens + type scale; Phase 2 the typed data layer; Phase 3 the motion
> layer (one Lenis engine on one `gsap.ticker`, the 5-name ease registry, the reveal primitives);
> Phase 4 the first composition. Phase 5 adds **one new shape and no new tier**: a client leaf that
> owns an imperative third-party engine behind a load predicate, a visibility-driven pause/resume and
> a full symmetric teardown. Every *lifecycle* half of that shape already exists in the tree and is
> copied verbatim; only the engine's own world/body state is genuinely new.
>
> | Tier | Files | Marker | Analog family |
> |------|-------|--------|---------------|
> | **Server section** | `src/components/sections/skills.tsx` (new) | none | `about.tsx`, `page.tsx`, `section.tsx` |
> | **Client leaf, section-local** | `gravity-box.tsx` | `'use client'` | `hero-flashlight.tsx`, `debug-overlay.tsx`, `motion-provider.tsx`, `number-ticker.tsx` |
> | **`cva` leaf components** | `skill-tile.tsx`, `category-pills.tsx` | `'use client'` (pills) / none (tile) | `split-reveal.tsx` (cva), `badge.tsx`, `button.tsx`, `download-cv-button.tsx` |
> | **Static data module** | `tile-icons.ts` | none | `grain-overlay.tsx` (hand-authored SVG), `tiles.ts` (keyed record) |
> | **Section-local constants** | `skills-constants.ts` | none | `hero-constants.ts` |
> | **Pure lib module** | `src/lib/physics/pile-engine.ts` | none | `physics-registry.ts` (module contract only — see `## No Analog Found`) |
> | **Build / tooling** | `scripts/probe/phase-05-*.ts`, `run.cjs`, `tsconfig.probe.json` | `run()` export | `phase-04-about.ts`, `phase-03-primitives.ts` |
>
> **Two directory facts.** `src/components/skills/` **does not exist yet** (verified: `git ls-files`
> returns nothing for any path under it) — it is a new sibling of `sections/` and, like
> `sections/`, sits **outside** the budget probe's three charged paths (`phase-03-budget.ts:65-69`),
> which is exactly why D-01/D-04 route the engine and the constants there. `src/lib/physics/` is
> likewise new; `src/lib/` already holds `motion/`, `presentation/`, `api/`, `mock/`, `utils.ts`.
>
> **The deliberate anti-analog is `entrance-screen.tsx`'s raw `useEffect` + `gsap.to` with no
> autorevert.** It is the repo's *oldest* GSAP precedent and the shape Phase 3 explicitly replaced
> (`reveal.tsx:33-39`: "That is the shape this phase replaces, not one to copy forward"). Copy its
> **guarded `sessionStorage` read/write pair** (`:120-136`, the D-16 impulse flag); never copy its
> effect form.
>
> **Verified absences (the `## No Analog Found` evidence):** `matter-js` / `Matter.` → 0 matches in
> `src/` (not installed); `IntersectionObserver` → 1 match (`number-ticker.tsx:33`); `pointermove` →
> 2 matches (`hero-flashlight.tsx:228`, `hero-pointer-overlay.tsx:121`); a project-authored
> `sr-only` list → **0** (all 11 `sr-only` hits are inside `src/components/ui/` shadcn files);
> `<canvas` → 0 matches in `src/`; `Composite` / `Engine` / `Bodies` → 0.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/components/sections/skills.tsx` **(new)** | component (server section) | request-response (props in) | `src/components/sections/about.tsx:35-98` + `src/app/[locale]/page.tsx:30-36` | **exact** |
| `src/components/skills/gravity-box.tsx` **(new)** | component (client leaf, engine host) | event-driven (pointer + ticker + observer) | `src/components/sections/hero-flashlight.tsx:1-300` + `src/components/motion/debug-overlay.tsx:55-107` + `src/providers/motion-provider.tsx:125-160` + `src/components/ui/number-ticker.tsx:30-65` | **role-match (composite — no single file owns it)** |
| `src/components/skills/skill-tile.tsx` **(new)** | component (`cva` leaf) | transform (static render + DOM-opacity write) | `src/components/motion/split-reveal.tsx:75-86` (closed `cva` set) + `src/components/ui/badge.tsx:7-24` | role-match |
| `src/components/skills/category-pills.tsx` **(new)** | component (client leaf) | event-driven (click) | `src/components/ui/badge.tsx:26-35` (`Badge asChild`/`Slot`) + `src/components/download-cv-button.tsx:1-21` | role-match |
| `src/components/skills/tile-icons.ts` **(new)** | config (static data) | transform | `src/components/grain-overlay.tsx:1-15` (hand-authored in-repo SVG) + `src/lib/presentation/tiles.ts:65-93` (keyed record) | **partial** |
| `src/components/skills/skills-constants.ts` **(new)** | config (constants) | transform (static) | `src/components/sections/hero-constants.ts:1-102` | **exact** |
| `src/lib/physics/pile-engine.ts` **(new)** | service (pure engine module) | batch (fixed-delta `step`) | `src/lib/motion/physics-registry.ts:1-29` (module contract) + `src/lib/presentation/tiles.ts:126-152` (pure-helper shape) | **partial — see `## No Analog Found`** |
| `src/app/[locale]/page.tsx` **(modify)** | route / page | request-response | itself `:1-69` | exact |
| `src/globals.css` **(modify)** | config (stylesheet) | — | itself `:130-189`, `:287-317` | exact |
| `messages/en.json` / `messages/pt-BR.json` **(modify)** | config (i18n) | transform | itself `:7-24` | exact |
| `scripts/probe/phase-05-pile.ts` **(new)** | test (probe) | file-I/O | `scripts/probe/phase-04-about.ts:1-70` + `phase-03-budget.ts` | **exact** |
| `scripts/probe/phase-05-a11y.ts` **(new)** | test (probe) | file-I/O | `scripts/probe/phase-04-about.ts:1-70` | **exact** |
| `scripts/probe/phase-05-fallback.ts` **(new)** | test (probe) | file-I/O | `scripts/probe/phase-03-fallback.ts` + `phase-04-about.ts` | **exact** |
| `scripts/probe/run.cjs` **(modify — append)** | test (harness) | file-I/O | itself `:50-78` | exact |
| `tsconfig.probe.json` **(modify)** | config (compile) | — | itself `:20-23` | exact |
| `scripts/probe/phase-03-primitives.ts` **(amend A1)** | test (probe) | file-I/O | itself `:553-562` | exact |
| `scripts/probe/phase-04-about.ts` **(amend A2)** | test (probe) | file-I/O | itself `:380-392` + `:502` | exact |

### Corrections to the known-target-files list

| Claim in the handoff | Correction | Source |
|---|---|---|
| `src/components/sections/skills.tsx` (edit — "the Phase 1 placeholder being reworked") | **NEW FILE.** It does not exist today (verified: `git ls-files -- src/components/sections/skills.tsx` → empty). The `[ skills ]` placeholder is inline at `src/app/[locale]/page.tsx:30-36`; `docs/mockup-spec.json` `implementation.sectionComponents.skills` says `"(new)"` | `05-RESEARCH.md:14`, `05-UI-SPEC.md:103`, `page.tsx:30-36` |
| `src/components/skills/{gravity-box,skills-pile,skills-pills,tile-icon,skills-hint}.tsx` | **Wrong names.** The UI-SPEC's file table names five: `gravity-box.tsx`, `skill-tile.tsx`, `category-pills.tsx`, `tile-icons.ts`, `skills-constants.ts`. There is **no** `skills-pile.tsx` (the pile *is* `gravity-box.tsx`), **no** `skills-pills.tsx` (→ `category-pills.tsx`), **no** `tile-icon.tsx` (→ `tile-icons.ts`, a data module), and **no** `skills-hint.tsx` (the hint is markup inside the section/leaf, not its own file) | `05-UI-SPEC.md:105-110` |
| `src/lib/physics/pile-engine.ts` | **Confirmed** — new, untracked, and outside the three charged paths (D-01) | `git ls-files` empty; `05-UI-SPEC.md:110,116-121` |
| `docs/CONVENTIONS.md` "(maybe)" | **NOT MODIFIED.** `phase-03-debug.ts:245-258` asserts the doc's `z-` token set by set equality, and §3d states "Phase 5 adds no new global z-index" — `TILE_Z` is a box-local stacking context, not a page layer | `05-UI-SPEC.md:257-268`, `05-RESEARCH.md:211` |
| `tsconfig.probe.json` (edit) | **Confirmed**, and it is an **additive compile change, not a pin amendment** — append `src/lib/physics/pile-engine.ts` and `src/components/skills/skills-constants.ts` to `include` | `05-UI-SPEC.md:748` (C4), `05-RESEARCH.md:179-197` |
| The "two amended Phase-3/4 probes" | **Confirmed** — `phase-03-primitives.ts:553-562` (A1) and `phase-04-about.ts:380-392` + `:502` (A2), both in the same commit as the `page.tsx` move | `05-VALIDATION.md:84-106` |
| — | **Missing from the handoff list:** `messages/{en,pt-BR}.json` (the `skills.*` chrome keys) — required | `05-UI-SPEC.md:113,557-570` |

---

## Pattern Assignments

### `src/components/sections/skills.tsx` (server section, request-response) — NEW

**Analog (composite):** `src/components/sections/about.tsx:35-98` (the repo's canonical directive-free
section that owns its own reveals and renders the shell's *content*, not the shell) + the current
`src/app/[locale]/page.tsx:30-36` (the exact markup being moved) + `src/components/motion/reveal.tsx:41-47`
(the "children render verbatim / the server output is the visible state" doctrine).

**The section shape to copy — directive-free, composes client leaves, owns its eyebrow + `<h2>`** (`about.tsx:1-56`, abridged):
```tsx
import { useTranslations } from 'next-intl'

import { Reveal } from '@/components/motion/reveal'
import { SplitReveal } from '@/components/motion/split-reveal'
import { AboutCta } from '@/components/sections/about-cta'
import { SOBRE_REVEAL } from '@/components/sections/hero-constants'

/** The locked eyebrow separator: space, em dash, space. Declared once, never inline. */
export const EYEBROW_SEPARATOR = ' — '

export function About({ avatarUrl }: { avatarUrl: string | null }) {
  const t = useTranslations('about')
  return (
    <>
      <p className="text-eyebrow text-muted-foreground">{`01${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
      <SplitReveal variant="heading">
        <h2 id="sobre-heading" className="text-section-display-xl text-foreground">
          {t('heading')}{' '}
          <span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>
      {/* four Reveal leaves + the AboutCta client leaf */}
    </>
  )
}
```
> **The three facts to carry over verbatim.** (1) The file is a **Server Component with no directive**
> and it renders the shell's *content* — `page.tsx` still wraps it in `<Section index={3}>`, and
> `section.tsx:33-64` remains the single source of the −56px overlap, the 56px top radius and the
> z-index (**do not re-implement that primitive**). (2) The **eyebrow is a `<p>`, never a heading** —
> the section carries exactly one `<h2>`, and `phase-05-a11y` asserts it (UI-SPEC A7). (3) The
> `EYEBROW_SEPARATOR` constant (`about.tsx:33`) is the precedent for the `skills` eyebrow's own
> `02 — skills & stack` literal (`05-UI-SPEC.md:561`) — declared once, never inline.

**The exact markup that moves out of `page.tsx`** (`page.tsx:30-36`):
```tsx
      <Section index={3}>
        <SplitReveal variant="heading">
          <h2 id="skills-heading" className="text-mono-tiny text-tertiary-foreground">
            [ skills ]
          </h2>
        </SplitReveal>
      </Section>
```
> `skills.tsx` keeps the `SplitReveal variant="heading"` wrapper and the `<h2 id="skills-heading">`
> element, and replaces **the string and the class together** (`05-UI-SPEC.md:337-340`) — the element
> and its `id` are **not** deleted. The new eyebrow `<p>` must precede the `<h2>` in DOM order, which
> is why the block cannot stay in `page.tsx`. **This is the A1/A2 amendment trigger.**

**The props-in signature + the one merge this file owns** (`about.tsx:35` + `page.tsx:18`):
```tsx
export function Skills({ skillCategories }: { skillCategories: SkillCategory[] }) { … }
```
> `ResumeResponse.skills` is `SkillCategory[]` with nested `Skill[]` (`src/types/entities.ts:44-52,205`),
> and `page.tsx:18` already destructures the **single** `await getResume()`. The section flattens the
> categories, sorts by `Skill.displayOrder` (which `src/lib/mock/skills.ts:28` sets to the spec's global
> tile index), then calls `mergeSkillsWithPresentation` **once** — so the merged key order equals
> `TILE_ORDER` (`tiles.ts:96-124`). **No second `await getResume()`** — `phase-04-data.ts:130` pins
> `count(page, 'await getResume()') === 1`, and a second call is a RED probe. The 6 pill labels are the
> payload's own `SkillCategory.label[locale]` (**data, not chrome** — no `messages` key).

---

### `src/components/skills/gravity-box.tsx` (client leaf, engine host) — NEW

**This is the phase's single most important analog, and it is a composite of four files. No single
existing file owns this shape.**

1. **`src/components/sections/hero-flashlight.tsx:1-300`** — the repo's one *complete* client leaf:
   `useGSAP({ scope, dependencies, revertOnUpdate })`, the reduced-motion guard **before** anything is
   created, a `gsap.ticker.add` + a `pointermove` listener pair + a `matchMedia` listener, all torn
   down **symmetrically in the same cleanup**. This is the closest thing in the tree to `gravity-box`.
2. **`src/components/motion/debug-overlay.tsx:55-107`** — the canonical minimal ticker
   add/remove pair and the `?debug=1` flag read from `window.location` inside an effect.
3. **`src/providers/motion-provider.tsx:125-160`** — the engine-lifecycle *doctrine*: one engine in
   one effect-local (never a module singleton), created only when not reduced-motion, destroyed in the
   cleanup, `active` flag guarding async completion.
4. **`src/components/ui/number-ticker.tsx:30-65`** — the only `IntersectionObserver` in the tree: the
   `fires-once` + `observer.disconnect()` shape (D-10's load trigger).

**The leaf skeleton — the reduced-motion guard first, then every subscription paired** (`hero-flashlight.tsx:72-88, 226-289`, abridged):
```tsx
export function HeroFlashlight({ children }: { children: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      // The guard sits before anything is created, so a reduced-motion visitor gets no tween, no
      // listener, no timer and no mask.
      if (reducedMotion) return
      const box = boxRef.current
      if (!box) return

      // …declarations…
      const attachPointer = () => hero.addEventListener('pointermove', onPointerMove)
      const detachPointer = () => hero.removeEventListener('pointermove', onPointerMove)

      const tick = () => writeMasks()
      gsap.ticker.add(tick)

      const onResize = () => writeMasks()
      window.addEventListener('resize', onResize)

      return () => {
        gsap.ticker.remove(tick)
        window.removeEventListener('resize', onResize)
        detachPointer()
        pointerQuery.removeEventListener('change', applyPointerQuery)
        // …every other teardown…
      }
    },
    { scope: boxRef, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return <div ref={boxRef} data-hero-title-box className="relative w-full">{children}</div>
}
```
> **Why the attach/detach pair is declared as two named closures** (`hero-flashlight.tsx:226-229`):
> "declared once, so the attach and its symmetric detach are two literals with two call sites each —
> never a second, unmatched subscription (T-4-09)". `gravity-box.tsx` needs the same shape for
> `pointerdown` / `pointermove` / `pointerup` / `pointercancel` **and** for the `visibilitychange` and
> `resize` listeners (D-11's teardown list, `05-RESEARCH.md:877-890`).

**The ticker subscription with symmetric cleanup — copy this shape exactly** (`debug-overlay.tsx:69-88`):
```tsx
  useEffect(() => {
    if (!enabled) return

    const deltas: number[] = []
    const tick = (_time: number, deltaTime: number) => {
      deltas.push(deltaTime)
      // …
    }

    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
    }
  }, [enabled])
```
> **This is the step source.** `phase-03-raf.ts:114-119, :559-571` bans `requestAnimationFrame(`
> **tree-wide** in `src/`, so `Matter.Runner` may appear nowhere (its `_onNextFrame` *is* a raw rAF
> call) and the engine is stepped with `Engine.update(engine, FIXED_DELTA_MS)` from this ticker. The
> provider-scoped count of `gsap.ticker.add(` (`phase-03-raf.ts:573-578`, asserted **on
> `motion-provider.tsx` only**) stays 1 — a section-level subscription does not break it (the
> `04-03-PLAN.md:141` precedent). **Warning sign:** a ticker subscription with no matching
> `gsap.ticker.remove` (`phase-03-debug.ts:225-227` asserts the pair).

**The engine lifecycle doctrine — one instance, effect-local, never a module singleton** (`motion-provider.tsx:117-160`, abridged):
```tsx
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const prefersReducedMotion = React.useSyncExternalStore(…)
  const [engine, setEngine] = React.useState<Lenis | null>(null)

  React.useEffect(() => {
    if (prefersReducedMotion) {
      // No engine under reduced motion. A `false -> true` transition runs the previous effect's
      // cleanup *before* this body, so the engine is already destroyed by the time this returns —
      // the cleanup is the single teardown and this branch only has to create nothing.
      return
    }

    const lenis = new Lenis(LENIS_CONFIG)
    setEngine(lenis)
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)

    let active = true
    document.fonts.ready.then(() => { if (active) refreshTriggers() })

    return () => {
      active = false
      gsap.ticker.remove(tick)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      setEngine(null)
    }
  }, [prefersReducedMotion])
  …
}
```
> **The D-11 rule this encodes** (`motion-provider.tsx:96-108`): "Provider-owned through context rather
> than a module-level mutable: a module singleton would outlive the effect that destroyed the engine
> and would hand a stale instance to the next consumer after a reduced-motion transition." D-11 applies
> the identical reasoning to the pile engine: **not a module-level singleton**. React Strict Mode
> double-invokes the effect in `next dev`, so the leak is visible in dev and invisible in a production
> build. The `active` flag is the guard for any async completion (here `fonts.ready`; there the engine
> chunk's `.then`).

**The IntersectionObserver — fires once, disconnects in the cleanup** (`number-ticker.tsx:30-65`, abridged):
```tsx
  useEffect(() => {
    if (!numberRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true
            observer.disconnect()
            // …do the one-shot work…
          }
        }
      },
      { threshold: 0.1 },
    )

    observer.observe(numberRef.current)
    return () => observer.disconnect()
  }, [/* deps */])
```
> **This is D-10's load trigger.** The pile's observer is `new IntersectionObserver(cb, { rootMargin: `${ENGINE_LOAD_MARGIN_PX}px` })` (200px) and fires **once**; the *same* observer's `ratio === 0`
> is the pause signal (D-11), and `document.visibilitychange` the second. It is **not** the section's
> `ScrollTrigger` — the load must stay independent of the Phase 8 handoff trigger. Note the
> `observer.disconnect()` appears in **both** the callback and the cleanup, exactly as here.

**The single guarded dynamic import — the D-09 proof shape** (`05-RESEARCH.md:554-570`):
```tsx
// gravity-box.tsx — the ONLY dynamic import of the engine in src/
const shouldLoadEngine = ({ reducedMotion, viewportPx }: EngineGate) =>
  !reducedMotion && viewportPx >= PHYSICS_MIN_VIEWPORT_PX

if (shouldLoadEngine({ reducedMotion, viewportPx })) {
  void import('@/lib/physics/pile-engine')
    .then((mod) => startEngine(mod))
    .catch(() => {
      /* the static pile stays; no retry, no error UI, no setPhysicsBodyCount */
    })
}
```
> The probe asserts `count(stripComments(leaf), "import('@/lib/physics/pile-engine')") === 1`; the same
> literal occurs **zero** times elsewhere under `src/`; and the guard text
> `if (shouldLoadEngine({ reducedMotion, viewportPx }))` appears exactly once, with the import's
> character offset **between** the guard's braces (reuse `matchingDelimiter`,
> `phase-03-raf.ts:200-231`). `usePrefersReducedMotion()` is the **only** reduced-motion reader
> (`motion-provider.tsx:92-94`); `viewportPx` comes from `window.innerWidth`.

**The `k` scale and the per-frame write — the only per-frame DOM writes** (`05-RESEARCH.md:1146-1168`):
```tsx
const renderedBoxWidth = boxRef.current.getBoundingClientRect().width
const k = Math.min(renderedBoxWidth / BOX_WIDTH, 1)      // capped at 1: never magnify past the mockup
worldLayer.style.transform = `scale(${k})`               // ONE write; transform-origin: top left

function writeTransform(node: HTMLElement, body: Body) {
  const left = body.position.x - TILE_SIZE / 2   // matter positions the centre; the DOM the top-left
  const top = body.position.y - TILE_SIZE / 2
  node.style.transform = `translate3d(${left}px, ${top}px, 0) rotate(${body.angle}rad)`
}
```
> **The raw-style-write precedent** is `hero-flashlight.tsx:106-125` (the mask written straight to
> `.style`, never a tween-config key) and `hero-seam.tsx:96-99`
> (`titleBox.style.setProperty(HERO_COLLAPSE_VAR, …)`, "a raw write: the flashlight leaf reads it back
> off this element's inline style on every ticker frame"). Both exist for the *same* reason this one
> does: `performanceBudget.rules` permits only `transform` / `opacity` / `filter`, and the props probe
> would collect any literal key inside a `gsap.*` call. `phase-03-props.ts` never inspects a raw
> `style.*` assignment.

**The pill-driven dim — a DOM opacity write, never a body removal** (`05-RESEARCH.md:572-580`, Pattern 6):
```tsx
// A `data-category` attribute on each tile root + ONE effect over [activeCategoryId]:
for (const node of tileNodes) {
  node.style.opacity = node.dataset.category === String(activeCategoryId)
    ? '1'
    : String(TILE_DIM_OPACITY)          // 0.4
}
```
> **No tween, so no reduced-motion branch is needed** — the write is instant on every axis. SKILLS-05
> and D-14 both turn on `Composite.allBodies` being unchanged (27 through every press). The
> structurally safest form is the `data-category` attribute so the write is a *declaration* rather
> than a recomputation.

**The teardown list — matter-js offers no `Mouse` teardown, so the leaf owns all of it** (`05-RESEARCH.md:877-890`):
```
1. gsap.ticker.remove(step)
2. box.removeEventListener('pointerdown'|'pointermove'|'pointerup'|'pointercancel', …)   × each
3. document.removeEventListener('visibilitychange', …) · window.removeEventListener('resize', …)
4. observer.disconnect()   (the IntersectionObserver)
5. engineApi.destroy():
     Composite.remove(world, mouseConstraint)
     Composite.clear(world, false, true)
     Engine.clear(engine)
6. setPhysicsBodyCount(0)
7. restore every tile's seeded inline left/bottom/transform/zIndex  (D-11/D-12)
```

**The once-per-session impulse (D-16) — reuse the guarded `sessionStorage` pair** (`entrance-screen.tsx:120-136`):
```tsx
/** The guarded storage read — `sessionStorage` throws in some privacy modes (T-4-03). */
function hasVisited(): boolean {
  try {
    return Boolean(sessionStorage.getItem(VISITED_KEY))
  } catch {
    return false
  }
}

/** The one `setItem` call site, guarded so a throwing storage API cannot abort the entrance. */
function markVisited(): void {
  try {
    sessionStorage.setItem(VISITED_KEY, 'true')
  } catch {
    // Storage unavailable: the entrance still plays, it simply replays on the next navigation.
  }
}
```
> **The guard order the probe asserts** (`05-RESEARCH.md:1089-1104`): read the flag → if set, return;
> otherwise `Sleeping.set(body, false)` + `Body.applyForce(body, body.position, { x: 0, y: IMPULSE_FORCE_Y })`
> on all 27 bodies → **then** write the flag. The flag is written **only when the impulse actually
> fires**, so a non-physics session never consumes it. `Body.applyForce(body, body.position, force)`
> is deliberate: passing the body's own position yields **zero torque**.

**The anti-pattern to avoid — `entrance-screen.tsx`'s effect form** (`:142-159` and the pre-Phase-4 shape):
```tsx
  // Entry animation
  useEffect(() => {
    if (phase !== 'entry' || !containerRef.current || !mounted) return   // ← copy the guard
    gsap.to(containerRef.current, { opacity: 1 /* … */ })                 // ← do NOT copy: no revert
  }, [phase, mounted])
```
> Copy the **early-return guard**; never copy a raw `useEffect` + `gsap.to` with no autorevert. Build
> every tween inside `useGSAP({ scope, dependencies: [reducedMotion], revertOnUpdate: true })`
> (`reveal.tsx:81-122`). **Note also:** `gravity-box.tsx` is the one file in the phase that *cannot*
> use `useGSAP` for its ticker/observer lifecycle (there is no tween to revert) — the
> `debug-overlay.tsx:69-88` `useEffect` + symmetric-cleanup pair is the right form there, and the
> `useGSAP` form is right for the box draw and the hint bounce.

---

### `src/components/skills/skill-tile.tsx` (cva leaf, transform) — NEW

**Analog:** `src/components/motion/split-reveal.tsx:75-86` — the repo's **closed-`cva`-set** precedent
whose variants select *behaviour* and whose class strings are empty by design — plus
`src/components/ui/badge.tsx:7-24` for the shadcn `cva` shape (base + `variants` + `defaultVariants`).

**The closed `cva` variant set** (`split-reveal.tsx:75-86`):
```tsx
const splitRevealVariants = cva('', {
  variants: {
    variant: {
      heading: '',
      serifAccent: '',
      paragraph: '',
      eyebrow: '',
      timelineEntry: '',
    },
  },
  defaultVariants: { variant: 'heading' },
})
```
**The shadcn `cva` shape — the base class + a variant map + a default** (`badge.tsx:7-24`):
```tsx
const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-md border px-2 py-0.5 text-xs …',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground …',
        outline: 'text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)
```
> **Apply (CONVENTIONS (a) `:8`):** `TILE_FILLS` is a **closed 3-key set** (`cream` 14 / `ink` 8 /
> `deep` 5 — `tiles.ts:25`), so the tile's fill is one `cva` variant each. The colour tokens are
> §3c's: cream = `--primary`/`--primary-foreground`; ink = `--primary-foreground`/`--primary`;
> deep = **`--green-deep`**/`--primary` (`01-UI-SPEC.md:317`). **Never write a hex or oklch literal**
> (CONVENTIONS (b) `:15`). The tile is a `<div>` with pointer handlers — **never** a `<button>`,
> **never** a `<a>`, **never** `tabindex` (UI-SPEC A1); `aria-hidden="true"` on every tile root.
> The logo slot is **conditionally rendered** — `skill.icon ? <svg …/> : null` — the same rule
> `hero.tsx:71,81` uses (`SOCIAL_ICONS[link.icon]` → `Icon ? <Icon …/> : null`), never an empty box.

---

### `src/components/skills/category-pills.tsx` (client leaf, click) — NEW

**Analog:** `src/components/ui/badge.tsx:26-35` (the `Badge asChild` / Radix `Slot` composition — read
the shape, **do not fork the file**) + `src/components/download-cv-button.tsx:1-21` (the repo's
closest small client leaf with a click handler).

**The `Badge asChild` composition — the primitive is used, `badge.tsx` stays byte-untouched** (`badge.tsx:26-35`):
```tsx
function Badge({ className, variant, asChild = false, ...props }: …) {
  const Comp = asChild ? Slot : 'span'
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
```
> **Apply (UI-SPEC §The 6 Category Pills):** each pill is `<Badge asChild>` wrapping a real
> `<button type="button">`, composing the **exported** `badgeVariants({ variant: 'outline' })` with
> the pill's own utilities through `cn` (`rounded-[var(--radius-pill)]`, `padding: var(--pill-padding-y)
> var(--pill-padding-x)`, `min-height: var(--touch-target)`). `src/components/ui/` stays
> **byte-untouched** (C5). The `Badge` base already carries the focus ring
> (`focus-visible:border-ring focus-visible:ring-ring/50` → `--ring`, **never** `--tertiary`).

**The small client leaf with a click handler** (`download-cv-button.tsx:1-21`, abridged):
```tsx
'use client'

import { Button } from '@/components/ui/button'
import { useTranslations } from 'next-intl'

export const DownloadCvButton = () => {
  const t = useTranslations('navbar')
  return (
    <Button variant="tertiary" className="h-full rounded-full before:rounded-full" onClick={downloadCv}>
      {t('downloadCV')}
    </Button>
  )
}
```
> **Apply (UI-SPEC A4/A5):** a `role="group"` with an accessible name (`PILL_GROUP_LABEL_ID`), each
> pill `aria-pressed` (boolean) and `aria-controls` → its category's group id in the hidden list.
> The **pressed state is a toggle** — a second press clears it and returns every tile to `opacity: 1`.
> The 6 labels are **data** (`SkillCategory.label[locale]`), not `messages` keys. `'use client'` is
> the **first directive, per-leaf, never inherited** — do not rely on a parent's directive.

---

### `src/components/skills/tile-icons.ts` (static data module, transform) — NEW

**Analog (partial):** `src/components/grain-overlay.tsx:1-15` — the repo's one hand-authored in-repo
SVG (`aria-hidden`, `focusable="false"`, an SVG `<rect>` with a `filter`) — plus
`src/lib/presentation/tiles.ts:65-93` for the **keyed record** shape and `tiles.ts:126-152` for the
`Object.hasOwn` lookup guard.

**The hand-authored SVG shape** (`grain-overlay.tsx:1-15`):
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
**The keyed-record + `Object.hasOwn` lookup guard** (`tiles.ts:138-148`):
```ts
    // `Object.hasOwn`, never `TILE_PRESENTATION[key] === undefined`: an object literal inherits
    // `Object.prototype`, so a key naming a prototype member (`toString`, `constructor`, …) resolves
    // to a *function* rather than to `undefined`. …
    if (!Object.hasOwn(TILE_PRESENTATION, key)) {
      throw new Error(`mergeSkillsWithPresentation: no presentation entry for key "${key}" …`)
    }
```
> **Apply (SKILLS-02, criterion 8, T-5-02):** `tile-icons.ts` is a `Record<string, string>` of the 22
> Simple Icons v15 `d` attributes (each `viewBox="0 0 24 24"`, exactly one `<path>`), rendered
> `fill: currentColor`. **The lookup must use `Object.hasOwn(TILE_ICONS, skill.icon)`** — never
> `TILE_ICONS[key] === undefined` — because a payload slug of `constructor` / `toString` / `valueOf`
> resolves to an inherited function. Assert **zero** `fill="#…"`, **zero** `http` occurrences, and
> **zero** `dangerouslySetInnerHTML` / `innerHTML` in the module. Pin the fetch URL's version (`@15`)
> in the module header. **The 5 `slug: null` tiles** (`AWS`, `RAG`, `Agents`, `CI/CD`, `LLMs`) render
> label-only — no logo slot at all (`tiles.ts:81,88,90,91,92`; `05-RESEARCH.md:702-712`).

---

### `src/components/skills/skills-constants.ts` (section-local constants, transform) — NEW

**Analog:** `src/components/sections/hero-constants.ts:1-102` — **exact**. The file's own header states
the routing rule this phase inherits verbatim.

**The module header + the named-constant-block shape** (`hero-constants.ts:1-36`):
```ts
/**
 * The hero's section-local constants — the uncharged half of the Phase 4 token split (D-05, D-06).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even when
 * a GSAP tween config reads it; `src/lib/motion/tokens.ts` holds only values shared across sections
 * or phases. The budget probe sums exactly three motion-layer paths, so `src/components/sections/`
 * is outside the charged set …
 *
 * Directive-free and import-free, exactly like `tokens.ts` and `eases.ts`: it holds plain numbers
 * and strings only, so a Server Component and a CommonJS probe can both read it as text without
 * dragging a runtime in.
 */

/** Milliseconds in one second — the one ms→s conversion shared by every phase-4 leaf (CONVENTIONS (c)). */
export const MS_PER_SECOND = 1000

/** The three masked flashlight layers' geometry, masks and idle timing (`animations[hero.flashlight.*]`). */
export const HERO_FLASHLIGHT = {
  idleMidRadiusPx: 180,
  idleCoreRadiusPx: 80,
  pointerMidRadiusPx: 300,
  // …
} as const
```
**The `as const` registry + derived union** (`eases.ts:14-23`, referenced by the same pattern):
```ts
export const EASES = {
  entrance: { gsap: 'expo.out', css: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  ui: { gsap: 'power3.out', css: 'cubic-bezier(0.33, 1, 0.68, 1)' },
  handoff: { gsap: 'power2.inOut' },
  // …
} as const
export type EaseName = keyof typeof EASES
```
> **Apply (D-04, UI-SPEC §3b):** every number and key §3b lists lands here — `BOX_HEIGHT`,
> `FLOOR_INSET_PX`, `BOX_DRAW_DURATION_S`, `BOX_DRAW_EASE`, **`BOX_DRAW_ATTR_KEY`**,
> **`BOX_DRAW_ATTR_NAMES`**, `BOX_DRAW_TRIGGER`, `FIRST_DROP_STAGGER_MS`, `ENGINE_LOAD_MARGIN_PX`,
> `PHYSICS_MIN_VIEWPORT_PX`, `BODY_COUNT`, `BODY_SIZE_PX`, `MATTER_CONFIG`, `THROW_VELOCITY_CAP_PX_S`,
> `MOUSE_STIFFNESS`, `FPS_FLOOR`, `DPR_CAP`, `TILE_DIM_OPACITY`, `TILE_HOVER_LIFT_PX`, `TILE_Z`,
> `HINT_BOUNCE_*`, `IMPULSE_FORCE_Y`, `IMPULSE_SESSION_KEY`, `TILE_FILLS`, `SKILL_ICON_SLUGS`,
> `PILL_GROUP_LABEL_ID`, `HIDDEN_LIST_ID`, plus `MATTER_BASE_DELTA_MS` / `MAX_FRAME_DELTA_MS` /
> `MAX_UPDATES_PER_FRAME` / `TIME_BUFFER_MARGIN` (the fixed-delta accumulator) and a
> degrees→radians constant. **`src/lib/motion/tokens.ts` gains nothing** (D-04). **`BOX_WIDTH` /
> `TILE_SIZE` are re-exported** from `@/lib/presentation/tiles`, never retyped.
>
> **The hard constraint (C4 / Pitfall P10).** This module must **not import anything with a runtime
> dependency** — no `matter-js`, no `gsap`, no React. `tsconfig.probe.json`'s `include` gains it, so
> its transitive imports (`tiles.ts`, `types/entities.ts`, `types/localized.ts`, `tokens.ts`) all
> enter the probe program; all four are directive-free and import-free-or-type-only, so this is safe —
> but a runtime import here would break every probe. Keep it import-free like `tokens.ts`.

**The draw tween's key constants (D-06 / Pitfall P4)** (`05-RESEARCH.md:1109-1127`):
```ts
export const BOX_DRAW_ATTR_KEY = 'attr'
export const BOX_DRAW_ATTR_NAMES = {
  dashArray: 'stroke-dasharray',
  dashOffset: 'stroke-dashoffset',
} as const
export const BOX_DRAW_EASE = 'ui'                    // a registry KEY, never a raw ease string
export const BOX_DRAW_DURATION_S = 1.2
```
> **Why here and not inline:** `phase-03-props.ts`'s key matcher is `/^([A-Za-z_$][\w$]*)\s*:/`
> (`:322-328`) and it collects keys only from object literals **inside a `gsap.*(` call's arguments**
> (`:388-420`). `attr` / `stroke-dasharray` / `stroke-dashoffset` are in **neither**
> `ANIMATED_PROPERTY_ALLOWLIST` (`:65-103`) nor `NON_PROPERTY_CONFIG_KEYS` (`:110-165`), and the
> violating-file set is **set-equality locked to exactly two** pre-existing entries (`:504-514`,
> `:534`). Passing the config as **identifiers** (`gsap.fromTo(rect, fromVars, toVars)`) means the
> call's arguments hold no object literal at all and the probe extracts zero keys. A **computed key**
> (`[BOX_DRAW_ATTR_KEY]:`) also matches neither matcher.

---

### `src/lib/physics/pile-engine.ts` (pure engine module, batch) — NEW

**Analog: partial.** There is **no engine, no physics module and no `matter-js` import anywhere in
`src/`** (verified: `git ls-files -- src/lib/physics/pile-engine.ts` → empty; `Matter.` → 0 matches).
The *module contract* is copied; the *engine body* comes from `05-RESEARCH.md` §matter-js integration.

**The pure-module contract to copy — directive-free, import-light, DOM-free, no numbers**
(`src/lib/motion/physics-registry.ts:1-29`):
```ts
/**
 * The physics body count — the typed accessor behind the debug overlay's third readout (D-14).
 *
 * … Directive-free and import-free on purpose, and deliberately **not** in the client provider: if the
 * count lived in the provider, Phase 5's pile engine would have to import the provider to register
 * into it, dragging the whole motion layer into a module about physics. Keeping it isomorphic means a
 * CommonJS probe can also require it in process without loading React, a tween engine or a stylesheet.
 */

/** The module-scope count, seeded from the declared constant so the reason is visible. */
let physicsBodyCount: number = PHASE_3_PHYSICS_BODY_COUNT

/** The live physics body count. Zero until the pile engine registers into this module. */
export function getPhysicsBodyCount(): number {
  return physicsBodyCount
}

/** Register the live physics body count. Phase 5's pile engine is the caller. */
export function setPhysicsBodyCount(count: number): void {
  physicsBodyCount = count
}
```
**The pure-helper doc-header shape** (`src/lib/presentation/tiles.ts:1-21`):
```
 * A tile's position is a presentation concern, not data. … This module is server-side and
 * directive-free: it has no client marker and no React dependency, so a CommonJS probe can exercise
 * it in process.
```
> **Apply (`05-RESEARCH.md:498-506, 1008-1054`):** `pile-engine.ts` imports **`matter-js` and
> `@/types` only** — never `@/lib/motion`, never `@/components/`, never React. It exposes
> `createEngine(config)`, `step(deltaMs)`, `setBounds(rect)`, `impulse()`, `getBodies()`,
> `getBodyCount()`, `destroy()`. **It owns no number** — the whole configuration arrives as one
> injected object built in `skills-constants.ts`, so the dependency arrow points components → lib,
> never lib → motion (§3e.2 makes this a *contract*). The `Engine.create` options, the wall
> construction, the `MouseConstraint` hand-built mouse and the release clamp are all in
> `05-RESEARCH.md:1008-1087` — **read those, do not invent**. The `import('@/lib/physics/pile-engine')`
> specifier is exact and probe-asserted.

---

### `src/app/[locale]/page.tsx` (route / page, MODIFY)

**Analog:** itself `:1-69`.

**The current file, verbatim — the part that changes** (`page.tsx:17-36`):
```tsx
export default async function Home() {
  const { profile, socialLinks } = await getResume()

  return (
    <>
      <LoadingScreen />
      <Header className="max-w-[1920px]" />
      <Section index={1}>
        <Hero profile={profile} socialLinks={socialLinks} />
      </Section>
      <Section index={2}>
        <About avatarUrl={profile.avatarUrl} />
      </Section>
      <Section index={3}>
        <SplitReveal variant="heading">
          <h2 id="skills-heading" className="text-mono-tiny text-tertiary-foreground">
            [ skills ]
          </h2>
        </SplitReveal>
      </Section>
```
> **Apply:** destructure `skills` from the **existing** single `await getResume()` and mount
> `<Section index={3}><Skills skillCategories={skills} /></Section>`, deleting the inline
> `SplitReveal`/`<h2>` block. **No new accessor** (the 5-accessor surface is a frozen Phase 2
> contract), **no second `getResume()`** (`phase-04-data.ts:130` pins `count === 1` — a RED probe),
> **no client directive** on the page. `SplitReveal` may become an unused import in `page.tsx` after
> the move — check; the `<Section index={3}>` wrapper stays and `section.tsx` is not touched.

---

### `src/globals.css` (config / stylesheet, MODIFY)

**Analog:** itself — the `@theme inline` token block `:137-189` and the top-level placement rule
`:287-317`.

**The token block the new variables join** (`globals.css:130-189`, abridged):
```css
  /* derived mockup colours (D-10…D-13) — exactly four, no fifth (D-12) */
  --nav-pill-surface: oklch(0.86 0.03 102);
  --nav-idle-text: oklch(0.3 0.01 56);
  --green-deep: oklch(36% 0.07 157.6);
  --muted-on-cream: oklch(0.4 0.01 56);
}

@theme inline {
	--color-background: var(--background);
	/* …the 8 base + 4 derived colour aliases… */
  --color-tertiary: var(--tertiary);
  --radius-sm: calc(var(--radius) - 4px);
  /* … */

  /* derived mockup colours (D-10…D-13) */
  --color-green-deep: var(--green-deep);
  --color-muted-on-cream: var(--muted-on-cream);
```
> **Apply (UI-SPEC §3a):** add the 18 new variables (`--box-width`, `--box-aspect`, `--box-margin-top`,
> `--box-radius`, `--stroke-width-box`, `--dash-box`, `--stroke-box`, `--floor-inset`,
> `--floor-shadow-height`, `--floor-shadow-inset`, `--gradient-floor-shadow`, `--tile-padding`,
> `--tile-gap`, `--tile-logo-size`, `--tile-label-opacity`, `--pill-padding-y`, `--pill-padding-x`,
> `--pill-row-gap`, `--tile-dim-opacity`). **No new colour literal** — `--stroke-box` and
> `--gradient-floor-shadow` are `--primary-foreground` (ink) at a spec alpha, so "**No fifth
> variable**" holds. **No new `--shadow-*` token** — the floor shadow is a *gradient*, named
> `--gradient-floor-shadow`. **Placement:** theme values only (an `@utility` of the same name would
> duplicate the rule, `:260`); the box's `overflow: hidden` prohibition does **not** reach it (it is
> an inner decorative wrapper, not a shell root — the `04-UI-SPEC.md:475` reading).

---

### `messages/{en,pt-BR}.json` (config / i18n, MODIFY)

**Analog:** itself `:7-24` (the `hero` / `about` blocks).

**The existing chrome block** (`messages/en.json:14-24`):
```json
  "about": {
    "eyebrow": "about",
    "heading": "about",
    "headingAccent": "me",
    "paragraphs": [
      "[PARAGRAPH ABOUT YOU: who you are, what you do and where you work today.] Currently at [COMPANY].",
      "[SECOND PARAGRAPH OR INVITATION: [FEATURED LINK].]"
    ],
    "cta": "See experience",
    "portraitPlaceholder": "[YOUR PHOTO]"
  },
```
> **Apply (UI-SPEC §Copywriting Contract):** add a `skills` block — `eyebrow` (`skills & stack`),
> `heading` (`skills`), `headingAccent` (`& stack`), `hint` (`arraste, jogue e empilhe ↓` pt-BR / the
> `en` mirror). **No `messages` key for a category** — the 6 pill labels are the payload's own
> bilingual `SkillCategory.label`. **No new empty/error copy** — an empty payload renders zero `<li>`
> and zero pills; a payload failure is Phase 2's `error.tsx`. The `en`/`pt-BR` pair must stay in sync.

---

### `scripts/probe/phase-05-{pile,a11y,fallback}.ts` (test / probe, NEW ×3)

**Analog:** the existing probe set — **exact** for every convention. `phase-04-about.ts:1-70` is the
closest full example (the multi-clause header + the constants block).

**Probe module contract — a default-free module exporting `run()`, a `fail()` that throws a named
Error** (`phase-04-about.ts:1-70`, abridged):
```ts
/**
 * The Sobre surface's committed evidence — ABOUT-01, ABOUT-02, ABOUT-03, ABOUT-04, …
 *
 * … It reads files as **text** with `node:fs` and never imports anything under `src/` (Pitfall 10):
 * the section files carry `'use client'` and import React, GSAP and `next/image`, so requiring them
 * fails under the CommonJS probe program. It runs under `--conditions=react-server` for consistency
 * with the majority of the suite; the condition is inert here …
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The Sobre section — the surface ABOUT-01/03 assert on. */
const ABOUT_FILE = 'src/components/sections/about.tsx'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
```
```ts
export async function run(): Promise<void> {
  // … assert, throw a named Error on failure
}
function fail(message: string): never {
  throw new Error(message)
}
```
> `run.cjs:152-164` prints `<LABEL>-FAIL` + `error.message` and sets a non-zero exit code;
> `run.cjs:149` prints `✓ all N probes passed`. **Pitfall 10:** a probe **cannot import** anything
> under `src/` — the section files carry `'use client'` and import React/GSAP. Design every Phase 5
> probe as a **text-and-artifact** assertion. **The exception this phase creates:** `pile-engine.ts`
> and `skills-constants.ts` *are* added to `tsconfig.probe.json`'s `include` (C4), so they compile
> into the program — a probe may `require` **them** (both are directive-free and import-light), but
> still not the React leaves.

**`stripComments` before every count** (`phase-03-budget.ts:126-151`, re-implemented in every probe)
— "a comment that names a call site must not turn a correct count red"
(`phase-03-primitives.ts:9-11`). **Expectations read from the spec JSON as data, never transcribed**
(`phase-04-about.ts:31-34`): the spec's `sections` and `animations` are **arrays of rows keyed by
`id`**, so `find(row => row.id === '…')` is the only correct read.

**The three probes' assertion sets are fixed by UI-SPEC §UI Considerations** (`05-UI-SPEC.md:752-759`):
- `phase-05-pile.ts` — the box geometry variables + their spec sources; the single `transform: scale(k)`
  write site and the `max-width` cap; exactly one dynamic-import call site inside `shouldLoadEngine`;
  the wall construction; `BODY_COUNT` 27; the merged key order equals `TILE_ORDER`; the draw tween's
  keys come from the constants module; the fill map is the closed 3-key set; **zero** `Matter.Render` /
  `Render.create` / `<canvas` under `src/lib/physics/` and `src/components/skills/`.
- `phase-05-a11y.ts` — `aria-hidden` on every tile root and on the world layer; zero
  `tabindex`/`<button>`/`<a>` in the world layer; 6 buttons with `aria-pressed` + `aria-controls`; the
  hidden list's 6 groups and 27 items; one `<h2>` in shell 3; **no bare** `text-tertiary`/`bg-tertiary`
  (trailing-boundary matched, so `text-tertiary-foreground` cannot match); `fill: currentColor` in the
  icon set.
- `phase-05-fallback.ts` — the `FALLBACK_MATRIX.dragSystem` row consumed unchanged;
  `getPhysicsBodyCount()` is `0` on every non-engine axis; the impulse's single write site and its
  guard order; the static pile's identity with `TILE_PRESENTATION`; zero `requestAnimationFrame(` /
  `Matter.Runner`.

**The tree-wide negative assertion** (`phase-03-raf.ts:559-571`):
```ts
function assertAbsentAcrossSrc(label: string, needle: string): void {
  const offenders = sourceFiles()
    .map((file) => ({ file, count: countOccurrences(stripComments(read(file)), needle) }))
    .filter((hit) => hit.count > 0)
  if (offenders.length > 0) {
    fail(`${label}: expected zero occurrences of "${needle}" across ${SRC_DIR}/, found …`)
  }
}
```
> **Apply:** `phase-05-fallback`/`phase-05-pile` assert zero `requestAnimationFrame(` and zero
> `Matter.Runner` / `Runner.create` across `src/`. **Mandatory:** show every negative assertion RED
> against a deliberately violating mutant before trusting it (`03-PATTERNS.md:675-678`).

---

### `scripts/probe/run.cjs` (test / harness, MODIFY — append)

**Analog:** itself `:50-78`.

**The `PROBES` array — append, never replace** (`run.cjs:50-78`, abridged):
```js
const PROBES = [
  { file: 'phase-02-tracer.ts', label: 'tracer', conditions: ['react-server'] },
  // …
  // Phase 4 probes read files as text and never load the motion layer, so the `react-server`
  // condition is inert here — recorded for consistency with the majority of the suite.
  { file: 'phase-04-data.ts', label: 'data', conditions: ['react-server'] },
  { file: 'phase-04-hero.ts', label: 'hero', conditions: ['react-server'] },
  { file: 'phase-04-entrance.ts', label: 'entrance', conditions: ['react-server'] },
  { file: 'phase-04-about.ts', label: 'about', conditions: ['react-server'] },
]
```
> **Apply:** append the three labels (`pile`, `a11y`, `fallback`) to `PROBES`. **03-05 recorded
> "append, never replace" as a standing rule** (`04-RESEARCH.md:417`). All three read files as text →
> `conditions: ['react-server']` is inert; pick it, record it in each probe's header, and say so.
> 17 → 20 entries; `run.cjs:149` prints `✓ all 20 probes passed`. The runner recompiles first
> (`run.cjs:104-112`, `tsc -p tsconfig.probe.json` with `stdio: 'inherit'`, aborting on non-zero).

---

### `tsconfig.probe.json` (config / compile, MODIFY)

**Analog:** itself `:20-23`.

**The `include` array** (`tsconfig.probe.json:20-23`):
```json
  "include": [
    "scripts/probe/**/*.ts",
    "src/lib/motion/physics-registry.ts"
  ]
```
> **Apply (C4):** append `src/lib/physics/pile-engine.ts` and `src/components/skills/skills-constants.ts`.
> **This is an additive compile change, not a pin amendment** — no probe asserts this array's contents,
> so nothing goes red. **Two consequences the plan must own** (`05-RESEARCH.md:187-197`): (1) including
> `pile-engine.ts` makes the whole suite depend on its types — `run.cjs:104-112` aborts the whole run
> on a `tsc` non-zero exit, so a type error in the engine fails *every* probe; (2) including
> `skills-constants.ts` transitively compiles its imports (`tiles.ts`, `types/entities.ts`,
> `types/localized.ts`, `tokens.ts`) — all safe, but the reason the constants module must stay
> runtime-import-free. Land this in the **same commit** as the engine module.

---

### `scripts/probe/phase-03-primitives.ts` (test / probe, AMEND — A1)

**Analog:** itself `:553-562`. The amendment travels in the **same commit** as the `page.tsx` move.

**The page-surface clause to amend** (`phase-03-primitives.ts:553-562`):
```ts
  const pageSource = read(PAGE_FILE)
  const splitWraps = count(pageSource, '<SplitReveal')
  const headingWraps = countMatches(pageSource, /variant=["']heading["']/g)
  const eyebrowWraps = countMatches(pageSource, /variant=["']eyebrow["']/g)
  const revealWraps = count(pageSource, '<Reveal')
  if (splitWraps !== 5 || headingWraps !== 4 || eyebrowWraps !== 1 || revealWraps !== 0) {
    fail(
      `the demo surface must carry 5 split wraps (4 heading, 1 eyebrow) and 0 generic wraps — one ScrollTrigger per section, measured ${splitWraps} split / ${headingWraps} heading / ${eyebrowWraps} eyebrow / ${revealWraps} generic`,
    )
  }
```
→ new expected tuple **`4 / 3 / 1 / 0`** (the `[ skills ]` `SplitReveal variant="heading"` leaves
`page.tsx`). **Keep the assertion** — a fifth wrap still fails. The `<h2 id="skills-heading">` element
is **not** deleted. The clause's own comment (`:542-552`) is the precedent for wording the amendment
as "kept, not loosened".

---

### `scripts/probe/phase-04-about.ts` (test / probe, AMEND — A2)

**Analog:** itself `:380-392` + the cosmetic log at `:502`. **This is the clause that makes A1 a
two-file amendment** — amending `phase-03-primitives.ts` alone leaves the suite RED on a correct tree.

**The meta-clause that pins A1's four literals** (`phase-04-about.ts:380-392`):
```ts
  // ── 6. The page-surface pin is amended, not loosened ──────────────────────────────────────
  const primitives = stripComments(read(PRIMITIVES_FILE))
  const amended: readonly [RegExp, string][] = [
    [/splitWraps\s*!==\s*5/, 'splitWraps !== 5'],
    [/headingWraps\s*!==\s*4/, 'headingWraps !== 4'],
    [/eyebrowWraps\s*!==\s*1/, 'eyebrowWraps !== 1'],
    [/revealWraps\s*!==\s*0/, 'revealWraps !== 0'],
  ]
  for (const [pattern, label] of amended) {
    if (!pattern.test(primitives)) {
      fail(`${PRIMITIVES_FILE}'s page-surface clause is missing ${label}`)
    }
  }
```
→ amend to `/splitWraps\s*!==\s*4/`, `/headingWraps\s*!==\s*3/`, and the unchanged `1` / `0` pair.
**Also update the cosmetic log string** at `:502` (`` `… pageSurface 5/4/1/0` `` → `4/3/1/0`) — it is
a string literal, not an assertion, but leaving it stale prints a figure the probe no longer pins.

---

## Shared Patterns

### `'use client'` boundary — first directive, per-leaf, never inherited
**Source:** `src/components/sections/hero-flashlight.tsx:1`, `src/components/motion/debug-overlay.tsx:1`,
`src/components/motion/reveal.tsx:1`, `src/components/motion/split-reveal.tsx:1` (all carry it) vs
`src/components/sections/about.tsx:1`, `src/components/sections/hero.tsx:1`,
`src/components/sections/section.tsx:1`, `src/app/[locale]/page.tsx:1` (directive-free Server Components).
**Apply to:** `gravity-box.tsx` and `category-pills.tsx` carry it; `skills.tsx`, `skill-tile.tsx`
(if it has no hooks — it renders and writes nothing), `tile-icons.ts`, `skills-constants.ts` and
`pile-engine.ts` do **not**. **Do not** rely on inheriting a parent's directive (as
`number-ticker.tsx` does — a hook-using component with no `'use client'` of its own).

### `cn(base, className)` merged LAST, `data-slot` on the root
**Source:** `docs/CONVENTIONS.md:5-10`; implemented `badge.tsx:34`, `button.tsx:55-58`,
`debug-overlay.tsx:92-101`, `reveal.tsx:124-129`, `hero-pointer-overlay.tsx:154-160`.
**Apply to:** `skill-tile.tsx`, `category-pills.tsx`, `gravity-box.tsx`. The section components
(`skills.tsx`) compose rather than wrap.

### Path alias `@/`
**Source:** `tsconfig.json` (`"@/*": ["./src/*"]`); used by every module (`section.tsx:3`,
`reveal.tsx:7-16`, `page.tsx:1-7`).
**Apply to:** every new module. Probes inherit it via `tsconfig.probe.json` + the
`Module._resolveFilename` shim (`run.cjs:84-95`). The dynamic-import specifier
`'@/lib/physics/pile-engine'` is **exact and probe-asserted**.

### Kebab filename / camelCase-or-PascalCase export
**Source:** `hero-flashlight.tsx` → `HeroFlashlight`, `grain-overlay.tsx` → `GrainOverlay`,
`debug-overlay.tsx` → `DebugOverlay`, `hero-seam.tsx` → `HeroSeam`, `about.tsx` → `About`,
`section.tsx` → `Section`.
**Apply to:** `gravity-box.tsx` → `GravityBox`, `skill-tile.tsx` → `SkillTile`,
`category-pills.tsx` → `CategoryPills`, `skills.tsx` → `Skills`, `tile-icons.ts` → `TILE_ICONS`,
`skills-constants.ts` → named constant exports, `pile-engine.ts` → `createEngine` / `step` / etc.

### No magic numbers (CONVENTIONS (c))
**Source:** `docs/CONVENTIONS.md:21-24`; implemented `tiles.ts:53,56` (`BOX_WIDTH`, `TILE_SIZE`),
`tokens.ts` (every motion number), `hero-constants.ts` (every section number), `debug-overlay.tsx:41`
(`FPS_SAMPLE_SIZE`), `physics-registry.ts:16`.
**Apply to:** every duration, radius, offset, alpha, gate, threshold, matter option and observer option
→ `skills-constants.ts`. **`BOX_WIDTH` / `TILE_SIZE` are re-exported** from
`@/lib/presentation/tiles`, never retyped. **The `−56px` overlap is `LENIS_ANCHOR_OFFSET` /
`--section-overlap` — never the literal.**

### Reduced motion — one reader, provider-owned, guard before creating anything
**Source:** `src/providers/motion-provider.tsx:92-94` (`usePrefersReducedMotion`), consumed by
`reveal.tsx:79,83`, `split-reveal.tsx:196,213`, `hero-flashlight.tsx:70,77`, `hero-seam.tsx:66`,
`entrance-screen.tsx:140`.
**Apply to:** `gravity-box.tsx`. **Do not open a second `matchMedia`** for reduced motion. The
`shouldLoadEngine` predicate reads the provider's hook + `window.innerWidth`. (A `matchMedia` for a
*different* query — a pointer or width gate — is permitted; `hero-pointer-overlay.tsx:97-103` is the
paired-listener shape.)

### The single guarded dynamic import (D-09)
**Source:** the D-09 shape (`05-RESEARCH.md:554-570`), asserted against
`scripts/probe/phase-03-raf.ts:200-231`'s `matchingDelimiter`.
**Apply to:** the engine load, and nothing else. One predicate, one call site, the call site
syntactically inside the predicate's branch.

### Verification integrity — built-output assertion travels with a source assertion (CONVENTIONS (f))
**Source:** `docs/CONVENTIONS.md:42-45`; implemented as a pairing in `phase-03-debug.ts:245-258`
(reads the CONVENTIONS doc text) and `phase-03-budget.ts:245-264` (byte total ↔ import allowlist).
**Apply to:** the box geometry (built CSS ↔ `globals.css` source + the leaf's `max-width`), the
`aria-hidden`/no-`tabindex` guarantee (source ↔ a rendered read), and the budget charge.

### The budget charge — every new file stays outside the three charged paths (D-04)
**Source:** `scripts/probe/phase-03-budget.ts:56-84` (`DECLARED_ARTIFACTS` 5 paths,
`MOTION_LAYER_PATHS` 3 paths, `IMPORT_ALLOWLIST` 7 entries); the live line is
**`total 61358 ceiling 61440 headroom 82 (own files 8)`**.
**Apply to:** **every** task. `src/lib/physics/`, `src/components/skills/` and
`src/components/sections/skills.tsx` are outside all three paths. `matter-js` is **never** added to
`IMPORT_ALLOWLIST` and **never** to `DECLARED_ARTIFACTS`. Re-run `npm run probe` after each task and
record that the byte line is **unchanged**. **Cite 82 B** wherever headroom is cited — the
`05-UI-SPEC.md` §3e `338 B` figure is stale.

### Verify-chain ordering
**Source:** `04-PATTERNS.md:941-943` + `05-VALIDATION.md:43`.
**Apply to:** every plan's `<verify>` block —
`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`
(build **first**, probe compile **after**, because `next build` wipes `.next/gsd-probe`).

---

## No Analog Found

Files with no close match in the codebase (the planner must use the named RESEARCH/UI-SPEC pattern instead):

| File | Role | Data Flow | Reason | Fall back to |
|------|------|-----------|--------|--------------|
| `src/lib/physics/pile-engine.ts` — the **engine body** (the matter-js world, bodies, walls, mouse constraint, fixed-delta step) | service | batch | **`matter-js` is not installed and `Matter.` appears zero times in `src/`.** There is no physics module, no `Engine`/`Bodies`/`Composite` usage, no wall construction, no `MouseConstraint` and no fixed-delta accumulator anywhere in the tree. Only the *module contract* (directive-free, DOM-free, import-light, no numbers) has an analog (`physics-registry.ts`) | **`05-RESEARCH.md:768-1087`** (§matter-js integration: `Engine.create` defaults, `Engine.update`'s `_deltaMax`, `Body._baseDelta`, `Mouse.create`'s `preventDefault`, the wall construction, the release clamp, the hand-built mouse) + **`05-RESEARCH.md:981-1071`** (the four Code Examples). **Pitfalls P1/P2/P3/P8 are the load-bearing ones** |
| `src/components/skills/gravity-box.tsx` — the **engine host half** (the load predicate, the `IntersectionObserver` pause/resume, the full teardown) | component (client leaf) | event-driven | No leaf in the tree owns an imperative third-party engine with a *load predicate* + a *visibility-driven pause/resume* + a *teardown of an engine's own world*. `motion-provider.tsx` owns an engine but at **provider** scope (module-level effect, not a section leaf) and with no load predicate (Lenis is constructed unconditionally); `hero-flashlight.tsx` is a section leaf but owns **no** engine — only a ticker subscription + listeners | **`05-RESEARCH.md:399-606`** (the Architecture Diagram, Patterns 1-7) + **`05-RESEARCH.md:875-944`** (the teardown list and the static-pile handover). The *lifecycle halves* are copied from the four analogs named in the `gravity-box.tsx` assignment above; only the engine seam is net-new |
| `src/components/skills/{skill-tile,category-pills}.tsx` — the **`cva` fill/state variants over a 96px tile** | component (`cva` leaf) | transform | The `cva` *mechanism* has exact analogs (`split-reveal.tsx:75-86`, `badge.tsx:7-24`), but no existing component renders a physics-dragged DOM node with three fill tokens, a conditional logo slot and a `data-category` attribute | **`05-UI-SPEC.md:447-502`** (§The 27 Tiles + §The 6 Category Pills) + **`05-UI-SPEC.md:234-255`** (§3c, the colour tokens). Read the `cva` shape from `split-reveal.tsx` / `badge.tsx`; do not fork either file |
| `src/components/skills/tile-icons.ts` — the **22 Simple Icons v15 path set** | config (static data) | transform | No brand-icon module exists; `lucide-react` is a component library, not a `d`-attribute table, and `01-UI-SPEC.md:37` names Simple Icons specifically. `grain-overlay.tsx` supplies only the hand-authored-SVG *style* | **`05-RESEARCH.md:328-353`** (§The icon set — all 22 slugs verified live) + **`05-UI-SPEC.md:663`** (A9: `fill: currentColor`, `aria-hidden`, `focusable="false"`, zero `fill="#…"`). Fetch `https://cdn.jsdelivr.net/npm/simple-icons@15/icons/<slug>.svg` |
| `src/components/skills/skills.tsx` — the **visually-hidden 27-item list** (`sr-only`) | component (server section) | request-response | **No project-authored `sr-only` list exists.** All 11 `sr-only` hits in the tree are inside `src/components/ui/` shadcn files (`breadcrumb.tsx:89`, `carousel.tsx:188,218`, `dialog.tsx:67`, `sheet.tsx:71`, `sidebar.tsx:265`, `pagination.tsx:93`, …) — none is a section-owned content list | **`05-RESEARCH.md:582-587`** (Pattern 7: one server-rendered `<ul id={HIDDEN_LIST_ID}>` with six labelled groups carrying all 27 `Skill.name` values, present on every axis) + **`05-UI-SPEC.md:655-666`** (A2/A3/A11). Tailwind's `sr-only` **is** available and is the right utility (`05-RESEARCH.md:621`) — it is `position: absolute` with a 1px clip, so it contributes no layout width at any viewport (the 320px contract depends on this) |
| `src/app/[locale]/page.tsx` — the **`<Skills>` mount** | route / page | request-response | The mount itself is trivial and has an exact analog (`<About avatarUrl={…} />` at `page.tsx:28`); listed only because the *A1/A2 probe amendments* it triggers have no template beyond Phase 4's own two-amendment precedent | **`05-VALIDATION.md:84-106`** (the two-probe amendment trap) + **`04-PATTERNS.md:817-843`** (the Phase 4 amendment shape) |

---

## Metadata

**Analog search scope:** all of `src/` (walked by `grep`/`glob` over `**/*.{ts,tsx}` and `globals.css`),
`scripts/probe/` (18 files: `run.cjs` + 17 probes), `messages/{en,pt-BR}.json`, `docs/CONVENTIONS.md`,
`tsconfig.probe.json`. `docs/mockup-spec.json` values were read via the phase's own RESEARCH
extraction, not re-dumped.
**Files scanned:** 21 source files + 6 probe files + 1 message file + 1 doc + 1 tsconfig — read in full
or in the relevant region.
**Tracked-source gate:** every existing-file analog named above was verified git-**tracked** via
`git ls-files -- <path>` (all returned non-empty — including `src/components/sections/hero-flashlight.tsx`,
`src/components/sections/hero-constants.ts` and `src/components/sections/about.tsx`, which are Phase 4
files and **are** tracked). The seven genuinely new source paths —
`src/components/sections/skills.tsx`, `src/components/skills/{gravity-box,skill-tile,category-pills,tile-icons,skills-constants}.ts(x)`,
`src/lib/physics/pile-engine.ts` — are **absent** from `git ls-files` (confirmed new files). **No**
`<root>/.gsd/capabilities/**` mirror paths were used; no analog was drawn from a synced mirror.
**Verified absences (the "No Analog Found" evidence):** `matter-js` / `Matter.` / `Composite` / `Engine` /
`Bodies` → 0 matches in `src/`; `IntersectionObserver` → 1 (`number-ticker.tsx:33`); `pointermove` → 2
(`hero-flashlight.tsx:228`, `hero-pointer-overlay.tsx:121`); a project-authored `sr-only` list → 0 (all
11 hits are in `src/components/ui/`); `<canvas` → 0; `scrub` → exists (`hero-seam.tsx:90`) but is
Phase 4's, not an engine analog.
**Pattern extraction date:** 2026-10-17
