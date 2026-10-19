# Phase 8: Custom Cursor, Cross-section Motion & Hardening - Pattern Map

**Mapped:** 2026-10-19
**Files analyzed:** 27 (8 new source, 6 new probes, 13 modified/amended)
**Analogs found:** 24 / 27 — **three surfaces have no structural analog at all** (the delegated cursor
state machine, the sticky handoff hook, and the Lighthouse/INP read; see `## No Analog Found`).

> **Architecture note (this phase adds no tier — it is the terminal composition phase plus a
> verification bar).** Phase 1 built the 7 shells + tokens; Phase 2 the typed data layer; Phase 3 the
> motion layer (one Lenis engine, the 5-name ease registry, the two reveal primitives); Phase 4 the
> first composition (server section → client leaf → section-local constants); Phase 5 the first engine
> host; Phase 6 the second; Phase 7 the chrome. **Phase 8 is the same server-section / client-leaf /
> section-local-constants triad applied across sections**, plus three mechanics the repo has **never
> owned**:
> 1. **A delegated `pointerover`/`pointerout` state machine.** `grep -rn "pointerover\|pointerout"
>    src/ scripts/` → **0 hits** (verified this session). Every shipped pointer leaf
>    (`hero-pointer-overlay.tsx`, `hero-flashlight.tsx`, `magnetic-button.tsx`) uses a **direct**
>    `addEventListener('pointermove', …)` on `window` or on its own root — none delegates a
>    `pointerover`/`pointerout` pair to read a `data-*` state off the event target. The nearest
>    *shape* is the per-target listener pair in `magnetic-button.tsx:99-105`; the *delegation* has no
>    in-repo precedent (RESEARCH §Pattern 1, UI-SPEC §The Custom Cursor).
> 2. **A scrubbed, sticky handoff hook.** `hero-seam.tsx` is the one scrubbed trigger that exists,
>    but it drives a **hero-local** shell and writes `position` nowhere — the `position: sticky` write
>    the hook adds is new (RESEARCH §The 6 Handoffs, UI-SPEC §The 6 Section Handoffs / conflict #20).
> 3. **A Lighthouse / INP rendered read.** No Lighthouse config, no `PerformanceObserver` and no
>    interaction-trace harness exists in the repo (RESEARCH §The Hardening Reads; `WINDOWS.md` entry
>    19 is the falsification precedent).
>
> | Tier | Files | Marker | Analog family |
> |------|-------|--------|---------------|
> | **Global client leaf (new)** | `cursor/custom-cursor.tsx`, `cursor/cursor-glow.tsx` | `'use client'` | `hero-pointer-overlay.tsx` (the pointer/ticker leaf) + `motion/debug-overlay.tsx` (the layout mount + gate) |
> | **Section-local constants (new)** | `cursor/cursor-constants.ts`, `sections/handoff-constants.ts` | none | `hero-constants.ts`, `skills-constants.ts`, `projects-constants.ts` |
> | **Hook (new)** | `hooks/use-section-handoff.ts` | `'use client'`-less | `hero-seam.tsx` (the scrubbed trigger) + `timeline.tsx` (the `onUpdate`-drives-a-second-effect shape) |
> | **Pointer/magnet leaf (edit)** | `magnetic-button.tsx`, `card-arrow.tsx`, `contact.tsx`, `back-to-top.tsx` | mixed | themselves + `magnetic-button.tsx:65-106` |
> | **Micro-interaction surfaces (edit)** | `project-image-slot.tsx`, `category-pills.tsx`, `skill-tile.tsx` | mixed | `gravity-box.tsx:901-911` (the raw-opacity write site) + the section's existing trigger |
> | **Stylesheet (edit)** | `globals.css` | none | itself `:471-635` (the belt + the three capability-gated hover blocks) |
> | **Build / tooling (new + edit)** | `scripts/probe/phase-08-*.ts` (×6), `run.cjs`, `tsconfig.probe.json`, the two amended probes | `run()` export | `phase-07-header.ts`, `phase-06-contact.ts` |
>
> **The mount-point fact the UI checker flagged, re-verified this session.** The cursor must mount
> **inside `<MotionProvider>`**, exactly where `<HeroPointerOverlay/>` sits today
> (`layout.tsx:165-168`) — **not** beside `<GrainOverlay/>` / `<DebugOverlay/>`, which sit *outside*
> the provider (`layout.tsx:169-170`). `usePrefersReducedMotion()` reads a React context
> (`motion-provider.tsx:84,92-94`); a leaf mounted outside the provider reads the context default
> `false` and would mount under `reduce`. The layout's own comment at `:157-164` records exactly this.
>
> **Verified absences (the `## No Analog Found` evidence), each re-measured this session:**
> `pointerover` / `pointerout` → **0 hits** (`grep -rn` over `src/` + `scripts/`); `data-cursor` →
> **0 hits** (over `src/`, `scripts/`, `messages/`); `cursor.*` message keys → **0 hits**; `z-80` →
> **exactly 1** (`hero-pointer-overlay.tsx:159`); `background-size` / `backgroundSize` → **0 hits**
> over `src/`; `clip-path` in `sections/` / `projects/` / `experience/` → **only**
> `entrance-screen.tsx` (the curtain's allowlisted `clipPath` tween) and `ui/text-fill.tsx` (an SVG
> `<clipPath>` element) — **none** on an image slot; `src/components/cursor/` → **does not exist**
> (`ls` fails); `src/hooks/` holds **7** files (the two new hooks are the 8th/9th hook-shaped
> additions).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/components/cursor/custom-cursor.tsx` **(new)** | component (global client leaf) | event-driven (delegated pointer) + per-frame ticker | `hero-pointer-overlay.tsx:71-186` + `motion/debug-overlay.tsx:55-105` | **composite** |
| `src/components/cursor/cursor-glow.tsx` **(new)** | component (client leaf, decorative) | per-frame ticker (`translate3d`) | `hero-pointer-overlay.tsx:58-78,142,161-171` | **role-match** |
| `src/components/cursor/cursor-constants.ts` **(new)** | config (constants) | transform (static) | `src/components/sections/hero-constants.ts:1-102` | **exact** |
| `src/hooks/use-section-handoff.ts` **(new)** | hook | event-driven (scrubbed `ScrollTrigger`) | `hero-seam.tsx:62-149` + `experience/timeline.tsx:59-195` | **composite** |
| `src/components/sections/handoff-constants.ts` **(new)** | config (constants) | transform (static) | `hero-constants.ts:1-102` + `skills-constants.ts:67-83` (the tween-key home) | **exact** |
| `src/components/sections/hero-pointer-overlay.tsx` **(delete)** | component (retired) | — | itself — the file retires whole | n/a |
| `src/components/sections/hero-constants.ts` **(edit)** | config (constants) | transform (static) | itself `:38-60` | **exact** |
| `src/components/sections/hero-flashlight.tsx` **(edit)** | component (client leaf) | — (one re-import) | itself `:8-13` | **exact** |
| `src/components/magnetic-button.tsx` **(edit)** | component (client leaf) | event-driven (pointer) | itself `:56-121` | **exact** |
| `src/components/projects/project-image-slot.tsx` **(edit)** | component (client leaf) | event-driven (in-view once) + hover | itself `:49-75` + `project-stack.tsx:87-118` (the host timeline) | **role-match** |
| `src/components/projects/projects-constants.ts` **(edit)** | config (constants) | transform (static) | itself `:135-169` | **exact** |
| `src/components/projects/card-arrow.tsx` **(edit)** | component (client leaf) | event-driven (pointer) | `magnetic-button.tsx:108-121` | **role-match** |
| `src/components/skills/category-pills.tsx` **(edit)** | component (client leaf) | event-driven (click → state) | `gravity-box.tsx:901-911` (the write site) + itself `:63-86` | **role-match** |
| `src/components/skills/skill-tile.tsx` **(edit)** | component (leaf, no hooks) | transform (CSS hover) | itself `:73-78` | **exact** |
| `src/components/skills/skills-constants.ts` **(edit)** | config (constants) | transform (static) | itself `:124-141` | **exact** |
| `src/components/sections/contact.tsx` / `back-to-top.tsx` **(edit)** | component (server/leaf) | event-driven | themselves (the magnet's two new wrapper sites) | **exact** |
| `src/components/sections/header-constants.ts` **(edit)** | config (constants) | transform (static) | itself `:161-193` | **exact** |
| `src/globals.css` **(edit)** | config (stylesheet) | — | itself `:471-635` (the belt + the hover blocks) | **exact** |
| `src/app/[locale]/layout.tsx` **(edit)** | route / layout | request-response (mount) | itself `:156-171` | **exact** |
| `messages/en.json` / `messages/pt-BR.json` **(edit)** | config (i18n) | transform | itself `:80-82` (the `dock` block) | **exact** |
| `scripts/probe/phase-08-{cursor,handoff,micro,a11y,fallback,perf}.ts` **(new ×6)** | test (probe) | file-I/O | `scripts/probe/phase-07-header.ts:1-267` | **exact** |
| `scripts/probe/run.cjs` **(edit — append)** | test (harness) | file-I/O | itself `:50-144` | **exact** |
| `scripts/probe/phase-04-hero.ts` **(edit — the A1–A6 amendment)** | test (probe) | file-I/O | itself `:63,498-508,540-546,609-627,632-643` | **exact (constrained)** |
| `scripts/probe/phase-07-header.ts` **(edit — the B1/B2 amendment)** | test (probe) | file-I/O | itself `:735-739,746-751` | **exact (constrained)** |
| `tsconfig.probe.json` **(edit)** | config (compile) | — | itself `:20-33` | **exact** |
| `.planning/phases/08-…/08-budget-baseline.txt` **(new)** | artifact | file-I/O | `07-budget-baseline.txt` (the precedent) | **exact** |
| `.planning/phases/08-…/08-RENDERED-EVIDENCE.md` **(new)** | artifact | file-I/O | `04-` / `07-RENDERED-EVIDENCE.md` | **exact** |

### Corrections to the known-target-files list

| Claim in the handoff | Correction | Source |
|---|---|---|
| `src/components/cursor/{custom-cursor,cursor-constants,cursor-glow}` (new) | **Confirmed new.** `git ls-files -- src/components/cursor/*` → empty and `ls src/components/cursor` → *No such file or directory*. This is the phase's **new uncharged dir** (D-01) | `git ls-files`; D-01 |
| `src/hooks/use-section-handoff.ts` (new) | **Confirmed new.** `src/hooks/` holds **7** files today (`use-active-section`, `use-cv-download`, `use-first-visit-sync`, `use-first-visit`, `use-fit-text`, `use-mobile`, `use-scroll-progress`) — the hook is the 8th, and the first that owns a **scrubbed `ScrollTrigger`** (D-02) | `git ls-files -- src/hooks`; D-02 |
| `src/components/sections/handoff-constants.ts` (new) | **Confirmed new.** The 6 rows + `mechanics` defaults + scrub + blur gate (D-09) | UI-SPEC §3b |
| `src/components/motion/` — **nothing new** (charged) | **Confirmed.** `phase-03-budget.ts:65-69` sums `src/components/motion`; headroom is **62 B**. The cursor lands in `src/components/cursor/`, the hook in `src/hooks/` (D-01/D-02) | `phase-03-budget.ts:65-69`; `08-VALIDATION.md:55` |
| `src/components/sections/hero-flashlight.tsx` (edit) | **Confirmed** — but the edit is **one re-import line** (`POINTER_QUERY` moves from `hero-constants.ts:54` to `cursor-constants.ts`). `hero-flashlight.tsx:12` is its only other consumer | `hero-flashlight.tsx:12`; UI-SPEC §Files |
| `src/components/sections/{hero-flashlight,hero-pointer-overlay}.tsx` (edit / **delete**) | **`hero-pointer-overlay.tsx` is DELETED whole** (D-08b: the ring retires, the glow re-parents). It is not edited | D-08b; UI-SPEC §3d |
| — | **Missing from the handoff list (three edits the UI-SPEC names):** `src/components/projects/card-arrow.tsx`, `src/components/skills/skills-constants.ts` and `src/components/sections/{contact,back-to-top}.tsx` — the magnet's three new targets and the highlight/label numbers | UI-SPEC §Files `:113-118` |
| — | **Also missing:** `tsconfig.probe.json` (`include` gains the two new constants modules) and `.planning/phases/08-…/08-budget-baseline.txt` (captured **before** the first edit) | UI-SPEC §Files `:125`; `08-VALIDATION.md:67-70` |

---

## Pattern Assignments

### `src/components/cursor/custom-cursor.tsx` (global client leaf, delegated pointer + ticker) — NEW

**Analog (composite, three sources):** `src/components/sections/hero-pointer-overlay.tsx:71-186` —
the repo's canonical **decorative full-viewport pointer leaf** (the `matchMedia` gate, the symmetric
`pointermove` pair, the shared-ticker subscription, the raw `translate3d` write, the
`pointer-events-none` / `aria-hidden` root) — plus `src/components/motion/debug-overlay.tsx:55-105`
(the **global client leaf mounted from the layout**, the `useState`-gated effect and the
`if (!enabled) return null` mount gate).

**The mount gate + the shared-ticker subscription + the `null` return, verbatim**
(`debug-overlay.tsx:55-105`, abridged):
```tsx
export function DebugOverlay({ className, ...props }: DebugOverlayProps) {
  const [enabled, setEnabled] = useState(false)
  // …
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('debug') === '1') {
      setEnabled(true)
    }
  }, [])

  // Subscribe to the ticker the provider already owns; never start a frame source of your own. The
  // subscription is torn down on the effect's cleanup so a Strict Mode double-invoke leaves no entry.
  useEffect(() => {
    if (!enabled) return
    const tick = (_time: number, deltaTime: number) => { /* … */ }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div aria-hidden="true" data-slot="debug-overlay" {...props}
      className={cn('pointer-events-none fixed inset-0 z-90 flex flex-col items-start gap-1 p-4 text-mono-tiny text-foreground', className)}
    >
      {/* … */}
    </div>
  )
}
```
**The `matchMedia` gate, the symmetric pointer pair, and the per-frame raw write, verbatim**
(`hero-pointer-overlay.tsx:96-150, 71-78`, abridged):
```tsx
  // The one pointer-capability read, paired with its `change` listener (the `use-mobile.ts` shape).
  useEffect(() => {
    const query = window.matchMedia(POINTER_QUERY)
    const onChange = () => setPointerCapable(query.matches)
    query.addEventListener('change', onChange)
    setPointerCapable(query.matches)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const onPointerMove = (event: PointerEvent) => { /* … */ }
    window.addEventListener('pointermove', onPointerMove)
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    const tick = (_time: number, deltaTime: number) => {
      writeTransform(glowRef.current, pointerRef.current, HERO_GLOW.offsetPx)
    }
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick) }
  }, [enabled])

  if (!enabled) return null
```
```tsx
function writeTransform(element: HTMLElement | null, at: { x: number; y: number } | null, offsetPx: number): void {
  if (!element || !at) return
  element.style.transform = `translate3d(${at.x + offsetPx}px, ${at.y + offsetPx}px, 0)`
}
```

> **Apply (CURSOR-01/02/03, D-05/D-06/D-08).** The cursor root is `fixed inset-0 z-80
> pointer-events-none aria-hidden="true"` (the `debug-overlay.tsx:93-100` root shape, at the cursor
> layer) and the dot / ring / label / glow are ordinary **children** (no `z-` utility). The
> `enabled` gate composes **two** conditions — the effect-resolved `matchMedia(POINTER_QUERY)` match
> **and** `!usePrefersReducedMotion()` (`motion-provider.tsx:92-94`, the one reader) — and returns
> `null` when either fails (the `debug-overlay.tsx:90` shape). **The delegated
> `pointerover`/`pointerout` pair has NO in-repo analog** — the three shipped leaves all use a direct
> `pointermove`; see `## No Analog Found` for the fallback. **The `quickTo` dot/ring follow and the
> label tween** are new — fall back to RESEARCH §The Cursor (the `quickTo` set, the `lerp 0.14` ↔
> `duration` derivation, the `CURSOR_TWEEN_KEYS` spread) and UI-SPEC §The Custom Cursor. **Every
> listener, `matchMedia` and ticker callback is torn down in the same cleanup** (the
> `hero-pointer-overlay.tsx:97-150` triple-effect shape), so a Strict Mode double-invoke leaves
> nothing behind. **No `setState` on `mousemove`** — the state machine writes GSAP transforms only.
> The `elementFromPoint` + `closest('[data-bg]')` fallback writes `currentColor` as a **raw style
> write**, never a tween key (the `writeTransform` precedent above; `backgroundSize`/`color` are off
> the allowlist).

---

### `src/components/cursor/cursor-glow.tsx` (client leaf, decorative, ticker) — NEW

**Analog:** `src/components/sections/hero-pointer-overlay.tsx:58-78,142,161-171` — **role-match**. The
520px glow's `GLOW_BACKGROUND` expression, its `overHero` ancestry gate and its per-frame
`translate3d` write all move here **verbatim** (only the DOM parent changes).

**The glow's background + its `overHero` gate + its per-frame write, verbatim**
(`hero-pointer-overlay.tsx:58-62, 111-119, 142, 161-171`):
```tsx
/** The glow's alpha as the percentage `color-mix` needs: `HERO_GLOW.alpha` 0.22 -> `22`. */
const GLOW_ALPHA_PERCENT = Math.round(HERO_GLOW.alpha * PERCENT_BASE)

/** The glow's background: the tertiary token at the spec's alpha, fading out at the spec's stop. */
const GLOW_BACKGROUND = `radial-gradient(circle, color-mix(in oklab, var(--tertiary) ${GLOW_ALPHA_PERCENT}%, transparent) 0%, transparent ${HERO_GLOW.stopPercent}%)`
```
```tsx
    let hero: Element | null = document.querySelector('[data-hero-title-box]')?.closest('section') ?? null
    const onPointerMove = (event: PointerEvent) => {
      hero ??= document.querySelector('[data-hero-title-box]')?.closest('section') ?? null
      const inside = hero !== null && hero.contains(event.target as Node)
      setOverHero(inside)
      if (inside) pointerRef.current = { x: event.clientX, y: event.clientY }
    }
```
```tsx
      <div
        ref={glowRef}
        data-slot="hero-glow"
        className="absolute top-0 left-0"
        style={{ width: HERO_GLOW.sizePx, height: HERO_GLOW.sizePx, background: GLOW_BACKGROUND, opacity: overHero ? 1 : 0 }}
      />
```

> **Apply (permit #6, D-05/D-08b).** The glow keeps `HERO_GLOW` (`520px`, offset `-260`, alpha `0.22`,
> stop `70`) **verbatim, moved not retyped**, and its `GLOW_BACKGROUND` expression is asserted by
> exact string equality against its pre-move form. The `overHero` gate resolves from the cursor's
> **delegated pointer listeners**, never a per-frame hit-test (D-05). **The `overflow: hidden` wrapper
> is new** — the 520px glow offset by −260px must clip at the viewport edge **without** the cursor
> root clipping (which would clip a label near an edge); the wrapper is a decorative inner element,
> not a shell root, so `CONVENTIONS.md:40` does not reach it (the `hero-pointer-overlay.tsx:33-35`
> reading). **`cursor-glow.tsx` carries zero `z-` utilities.**

---

### `src/components/cursor/cursor-constants.ts` (section-local constants) — NEW

**Analog:** `src/components/sections/hero-constants.ts:1-102` — **exact**. The module header, the
named-constant-block shape, the `as const` discipline and the runtime-import-free constraint all come
from here.

**The module header + the named-constant blocks, verbatim** (`hero-constants.ts:1-60`):
```ts
/**
 * The hero's section-local constants — the uncharged half of the Phase 4 token split (D-05, D-06).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even when
 * a GSAP tween config reads it; `src/lib/motion/tokens.ts` holds only values shared across sections
 * or phases. The budget probe sums exactly three motion-layer paths, so `src/components/sections/`
 * is outside the charged set …
 *
 * Directive-free and import-free, exactly like `tokens.ts` and `eases.ts` …
 */

/** Milliseconds in one second — the one ms→s conversion shared by every phase-4 leaf (CONVENTIONS (c)). */
export const MS_PER_SECOND = 1000

/** The 520px cursor glow (`animations[hero.glowCursor]`). `offsetPx` is `-sizePx / 2`. */
export const HERO_GLOW = {
  sizePx: 520,
  offsetPx: -260,
  alpha: 0.22,
  stopPercent: 70,
} as const

/** The glow + ring mount gate (D-15) — a pointer-capable device, never touch. */
export const POINTER_QUERY = '(hover: hover) and (pointer: fine)'

/** The ring's low-end gate: the shared ticker must sample at least this many frames per second. */
export const RING_FPS_FLOOR = 50

/** The window the ring's frame sample is averaged over, in milliseconds. */
export const RING_FPS_SAMPLE_MS = 1000
```
**The "registry key, never a raw ease string" rule** (`skills-constants.ts:64-65`):
```ts
/** The draw tween's ease — a **registry key** into `eases.ts`, never a raw ease string (D-05). */
export const BOX_DRAW_EASE = 'ui'
```

> **Apply (§3b, the cursor home).** Every cursor value lands here: `POINTER_QUERY` (**moved** from
> `hero-constants.ts:54`), `HERO_GLOW` (**moved** verbatim), `CURSOR_DOT` (8 / lerp 1), `CURSOR_RING`
> (28 / 0.14 / 1.5), `CURSOR_STATES` (the closed 7-key map), `CURSOR_STATE_ATTR` (`'data-cursor'`),
> `CURSOR_TARGET_SELECTOR` (`"a, button, [data-cursor='link']"`), `CURSOR_STATE_DURATION_S` /
> `CURSOR_STATE_EASE`, `CURSOR_LABEL_*`, `CURSOR_LABEL_KEYS`, `CURSOR_TWEEN_KEYS`, `CURSOR_FALLBACK_BG`,
> `CURSOR_VIEW_FILL`, `CURSOR_FPS_FLOOR` (50, **moved** from `RING_FPS_FLOOR`),
> `CURSOR_FPS_SAMPLE_MS` (1000, **moved** from `RING_FPS_SAMPLE_MS`), `CURSOR_BLEND` (`'difference'`),
> `HERO_GLOW_QUERY` (`'[data-hero-title-box]'`). **`CURSOR_TWEEN_KEYS` is the spread source** (D-04;
> see `## Shared Patterns`). **`CURSOR_LABEL_EASE = 'soft'` is a registry key** —
> `EASES.soft` (`eases.ts:19`) carries **no `css` member**, so the label reveal is a **GSAP tween**,
> not a CSS transition.
>
> **Two hard constraints, both probe-enforced.** (1) **Runtime-import-free** —
> `tsconfig.probe.json`'s `include` gains this file, so `phase-08-cursor.ts` `require`s it **in
> process** (the `hero-constants.ts:10-12` discipline). No `gsap`, no `react`, no `next/*`. (2)
> **`POINTER_QUERY` and `HERO_GLOW` are RE-EXPORTED/MOVED, never retyped** — the `surfaceTokens`
> needle list reads `HERO_GLOW`'s four numbers out of this file after the move (the A5 amendment).

---

### `src/hooks/use-section-handoff.ts` (hook, scrubbed `ScrollTrigger`) — NEW

**Analog (composite, two sources):** `src/components/sections/hero-seam.tsx:62-149` — the repo's one
**scrubbed `ScrollTrigger`** (the `useGSAP` callback, the `reducedMotion`-before-anything guard, the
hoisted blur filter, the outgoing/incoming `fromTo` pair, `revertOnUpdate: true`) — plus
`src/components/experience/timeline.tsx:59-195` (a scrubbed timeline whose **`onUpdate` drives a
second effect**, and which re-reads derived geometry on the `ScrollTrigger` `refresh` event).

**The scrubbed trigger + the `onUpdate`-drives-a-second-effect + the hoisted blur, verbatim**
(`hero-seam.tsx:62-149`, abridged):
```tsx
  useGSAP(
    () => {
      // Under reduced motion no trigger is created at all: the document stays a plain stack …
      if (reducedMotion) return
      const root = rootRef.current
      if (!root) return

      const hero = root.closest('section[id]')
      const sobre = document.getElementById('sobre')
      if (!hero || !sobre) return

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: `+=${SEAM.scrollSpanVh}%`,
          scrub: SEAM.scrubS,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (!titleBox) return
            titleBox.style.setProperty(HERO_COLLAPSE_VAR, String(1 - self.progress * (1 - SEAM.flashlightCollapseTo)))
          },
        },
      })

      // The blur is desktop-only and capped at the token (D-14). Hoisted out of the config on purpose:
      // `phase-03-props.ts` reads a backtick string followed by `:` as an object key …
      const blurFilter = blurPermitted ? `blur(${SEAM.blurToPx}px)` : 'none'

      timeline.to(hero, {
        scale: SEAM.containerScaleTo,
        y: SEAM.yPx,
        transformOrigin: SEAM.transformOrigin,
        filter: blurFilter,
      })

      if (darken) {
        timeline.fromTo(darken, { opacity: 0 }, { opacity: SEAM.darkenTo }, '<')
      }

      timeline.fromTo(sobre, { y: `${SEAM.incomingFromVh}vh` }, { y: 0, ease: EASES.handoff.gsap }, '<')
    },
    { scope: rootRef, dependencies: [reducedMotion, blurPermitted], revertOnUpdate: true },
  )
```
**The `onUpdate` reading the timeline's own smoothed progress, and the `refresh` re-measure,
verbatim** (`timeline.tsx:104-108, 147-192`, abridged):
```tsx
      const deriveStates = (p: number) => {
        nodes.forEach((node, index) => {
          node.dataset.state = p * railHeight > offsets[index] ? 'past' : 'active'
        })
      }
      // …
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root, start: RAIL_FILL.start, end: RAIL_FILL.end, scrub: RAIL_FILL.scrub, invalidateOnRefresh: true },
        onUpdate: () => {
          // Read the timeline's own smoothed progress, not the trigger's raw scroll fraction.
          deriveStates(tl.progress())
          /* … the second effect: the in-view node focus … */
        },
      })
      // …
      const onRefresh = () => { measure(); deriveStates(tl.progress()) }
      ScrollTrigger.addEventListener('refresh', onRefresh)

      return () => {
        ScrollTrigger.removeEventListener('refresh', onRefresh)
        tl.scrollTrigger?.kill()
        tl.kill()
      }
```

> **Apply (MOTION-02, D-09/D-10/D-12).** **Five** new scrubbed triggers (transitions #2–#6) in one
> hook; transition #1 stays `hero-seam.tsx`'s and is **not rebuilt** (D-12). The hook writes
> **`position: sticky; top: 0` inline** on the five outgoing shells (2–6), only when `reducedMotion`
> is false, removing it on cleanup — the **raw-style-write mechanism** `hero-seam.tsx:96-99` already
> uses for `HERO_COLLAPSE_VAR` (D-20; see `## Shared Patterns` → "Raw style write"). **The sticky
> write and the trigger creation happen in ONE `useGSAP` callback with `revertOnUpdate: true`** so the
> provider's `invalidateOnRefresh` recomputation (`motion-provider.tsx:43-45`) picks up the layout
> change. **The phase NEVER calls `ScrollTrigger.refresh()`** — `phase-03-raf.ts:110` pins the call to
> exactly one, in the provider. **`HANDOFF_TRIGGER` is `{ start: 'top top', end: '+=100%', once:
> false }`** — mirroring the shipped #1, **not** the reveal threshold `'top 82%'` (conflict #22). A
> scrubbed trigger has **no `toggleActions` play/reverse pair**, so reversal is free. The row-4
> (`projetos→experiência`) unmask is a **`clipPath` tween** (`clipPath` **is** allowlisted,
> `phase-03-props.ts:101`), hoisted and spread; **the `+15%` pin is skipped** (D-11). Every tween vars
> object is **hoisted above its call** (the `timeline.tsx:112-145` discipline) so
> `phase-03-props.ts` extracts zero keys. **No tween names `x` / `left` / `width`** (vertical-only).

---

### `src/components/sections/handoff-constants.ts` (section-local constants) — NEW

**Analog:** `src/components/sections/hero-constants.ts:1-102` (the module header + the `SEAM`-shaped
descriptor) + `src/components/skills/skills-constants.ts:67-83` (the **tween-key home** shape, the
load-bearing part).

**The tween-key home, verbatim** (`skills-constants.ts:67-83`):
```ts
/**
 * The draw tween's property-key home (D-06).
 *
 * `attr` / `stroke-dasharray` / `stroke-dashoffset` are in neither
 * `scripts/probe/phase-03-props.ts`'s `ANIMATED_PROPERTY_ALLOWLIST` nor its
 * `NON_PROPERTY_CONFIG_KEYS`, and that probe set-equality-locks the tree-wide violating-file set to
 * exactly two pre-existing entries. The tween config is therefore **assembled** from these
 * identifiers, so no literal key appears inside a `gsap.*(` call's arguments …
 */
export const BOX_DRAW_ATTR_KEY = 'attr'
```
**The runtime-import-free re-export, verbatim** (`experience-constants.ts:21-37`):
```ts
import { REVEAL_FROM } from '@/lib/motion/tokens'
export { TIMELINE_ENTRY_REVEAL as ENTRY_REVEAL, REVEAL_FROM } from '@/lib/motion/tokens'
export const ENTRY_REVEAL_FROM = REVEAL_FROM.timelineEntry
export const MS_PER_SECOND = 1000
```

> **Apply (§3b, the handoff home).** `HANDOFF_MECHANICS` (the shared defaults from
> `mechanics.outgoing` + `.scrub`), `HANDOFF_TRANSITIONS` (the ordered **6-row** descriptor list —
> the per-transition rows **win** where present, D-09), `HANDOFF_COUNT` (6), `HANDOFF_NEW_COUNT` (5),
> `HANDOFF_BLUR_CAP_PX` (6), `HANDOFF_INCOMING_FROM_VH` (`{ 2: 55, 3: 45, 5: 50, 6: 40 }`),
> `HANDOFF_CLIP_PATH`, `HANDOFF_DARKEN_INK` / `HANDOFF_DARKEN_DEFAULT`, `HANDOFF_TRIGGER`,
> `HANDOFF_BLUR_QUERY` (`` `(min-width: ${BLUR_MIN_VIEWPORT_PX}px)` `` — the `hero-seam.tsx:45` shape,
> **re-exported not retyped**), `HANDOFF_FPS_FLOOR` (60, a **coined criterion threshold**),
> `HANDOFF_SCROLL_SPAN_VH` (100). **`src/lib/motion/tokens.ts` gains nothing** (D-01/D-02) —
> transition #1's values are already in `SEAM` (`tokens.ts:172-183`). **Runtime-import-free** (C9).
> **This file carries no `gsap.*(` call**, so `tweenConfigKeys()` finds no heads in it.

---

### `src/components/magnetic-button.tsx` (client leaf, pointer) — EDIT

**Analog:** itself `:56-121` — **exact**. The `data-cv-top` attribute (`:112`) becomes a **prop** so it
stays on the CV instance only; nothing else changes.

**The hardcoded attribute that becomes a prop, verbatim** (`magnetic-button.tsx:108-121`):
```tsx
  return (
    <span
      ref={wrapperRef}
      data-slot="magnetic-button"
      data-cv-top
      className={cn(
        'inline-flex [transition:transform_var(--magnet-duration)_var(--magnet-ease)]',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
```

> **Apply (MOTION-05 row 3, D-07, conflict #25).** Widening `MAGNET_TARGETS` to the closed 4-name set
> means the same component is reused at **four** sites. `data-cv-top` **must become a prop present
> only on the CV instance** — otherwise `globals.css:712`'s `[data-dock-state='docked'] [data-cv-top]`
> rule would **hide** the contact buttons, the project arrow and the back-to-top whenever the dock is
> docked, and `globals.css:723`'s `[data-cv-top] [data-nav-item]::before` rule would apply where it
> has no business. `phase-07-header.ts:653-654` asserts each prerendered document still carries
> exactly one `data-cv-top`. **The magnet's own probe shape is HOLD** (`phase-07-header.ts:760-799`):
> one `matchMedia`, `NAV_HOVER_QUERY`, `usePrefersReducedMotion()`, the paired
> `pointermove`/`pointerleave` listeners, `.style.transform`, `MAGNET_STRENGTH`,
> `EASES[MAGNET_RELEASE_EASE]`, no field visual. **Each new site must not carry its own
> `transition-*` utility** that would fight the wrapper's `[transition:transform_var(--magnet-duration)_var(--magnet-ease)]`.

---

### `src/components/projects/project-image-slot.tsx` (client leaf) — EDIT

**Analog:** itself `:49-75` (the persistent-wrapper gap) + `src/components/projects/project-stack.tsx:87-118`
(the section's existing trigger + `onEnter` timeline the unmask rides).

**The current markers that sit on the placeholder-only node, verbatim**
(`project-image-slot.tsx:49-61`):
```tsx
    <div className="relative min-h-[var(--project-image-min-height)] w-full lg:h-full lg:min-h-0">
      {showPlaceholder ? (
        <div
          data-card-image
          data-card-image-inner
          aria-hidden="true"
          className="flex min-h-[var(--project-image-min-height)] w-full items-center justify-center rounded-[var(--radius-project-image)] lg:h-full lg:min-h-0"
          style={{ background: tint }}
        >
          <span className="text-mono-tiny">{placeholderLabel}</span>
        </div>
      ) : null}
```
**The existing trigger + `onEnter` timeline the unmask is added to, verbatim**
(`project-stack.tsx:87-118`, abridged):
```tsx
      const trigger = ScrollTrigger.create({
        trigger: root,
        start: STACK_REVEAL_TRIGGER.start,
        once: STACK_REVEAL_TRIGGER.once,
        onEnter: () => {
          const cards = root.querySelectorAll<HTMLElement>('[data-project-card]')
          const pills = Array.from(root.querySelectorAll<HTMLElement>('[data-card-pill]'))
          const timeline = gsap.timeline(timelineConfig)
          cards.forEach((card, index) => { /* … timeline.from(group, pillVars, …) … */ })
        },
      })
```

> **Apply (MOTION-05 rows 5 + 6, C10, conflicts #8/#24).** `image.unmask` is a **`clipPath` tween**
> (`clipPath` **is** allowlisted) **added to the existing `STACK_REVEAL_TRIGGER` timeline — it creates
> NO trigger** (`phase-06-projects.ts:370-377` locks the section's trigger count at exactly 1). The
> **structural gap to close:** today `data-card-image` / `data-card-image-inner` sit on the
> **placeholder div only** (`:52-60`), which unmounts when an image loads — the plan **moves
> `data-card-image-inner` onto a persistent node** (or makes the outer div the wrapper) so the unmask
> and the hover scale keep a target that survives a loaded image. `image.hover` is a **duration
> split**, not a new scale: `[data-card-image-inner]`'s transition moves to `--image-hover-duration`
> (**600ms**) while the card's lift/arrow keep `card.hover`'s 250ms. **A second `1.04` rule must not
> be added** — it would double-apply the transform. Scope is the **project image slot only**; the
> Sobre portrait is recorded as not taken.

---

### `src/components/skills/category-pills.tsx` + `gravity-box.tsx` (the highlight write site) — EDIT

**Analog:** `src/components/skills/gravity-box.tsx:901-911` — **role-match**. The shipped **raw
`style.opacity` write over the 27 tile roots**, driven by `[activeCategoryId]`, is the mechanism the
missing half of `skillPill.highlight` extends.

**The shipped dim write, verbatim** (`gravity-box.tsx:901-911`):
```tsx
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    for (const node of root.querySelectorAll<HTMLElement>('[data-slot="skill-tile"]')) {
      node.style.opacity =
        activeCategoryId === null || node.dataset.category === String(activeCategoryId)
          ? '1'
          : String(TILE_DIM_OPACITY)
    }
  }, [activeCategoryId])
```
**The pill control shape, verbatim** (`category-pills.tsx:63-86`):
```tsx
      {categories.map((category) => {
        const isActive = activeCategoryId === category.id
        return (
          <Badge asChild key={category.id} variant="outline">
            <button
              type="button"
              aria-pressed={isActive}
              aria-controls={category.controlsId}
              onClick={() => onSelect(isActive ? null : category.id)}
              className={cn('min-h-[var(--touch-target)] rounded-[var(--radius-pill)] …', '[border-color:currentColor]', isActive ? 'bg-primary text-primary-foreground' : 'bg-transparent')}
            >
              {category.label}
            </button>
          </Badge>
        )
      })}
```

> **Apply (MOTION-05 row 9, conflict #9).** The missing half — matching tiles get a **`2px` cream ring
> + `−4px` lift + `scale 1.06` at `0.35` / `ui`** — extends the existing effect. **The ring is an
> `outline`/border change, never a `--shadow-*`** (`01-UI-SPEC.md:482-492` closes the elevation set at
> three). **Phase 5's "Transition: None" is amended** to the spec's `0.35` / `ui`. **`skillPill.highlight`
> runs on mobile** — it is a **tap-driven state**, not a hover state (`trigger` = `"category pill
> click"`), and the `mobile` cell is `tap = active`. **No physics body is ever removed.** The reduced
> override keeps only the **ring** at 120ms. `--tertiary` is never the ring colour (cream `--primary`).

---

### `src/components/skills/skill-tile.tsx` (leaf) — EDIT

**Analog:** itself `:73-78` — **exact**. `tile.hover`'s missing half is the label's `opacity 0.72 → 1`
at `0.2`; the resting `0.72` already exists as `--tile-label-opacity`.

**The label span, verbatim** (`skill-tile.tsx:73-78`):
```tsx
      {skill.icon === null ? (
        <span className="text-eyebrow">{skill.name}</span>
      ) : (
        <span className="text-mono-tiny opacity-[var(--tile-label-opacity)]">{skill.name}</span>
      )}
```

> **Apply (MOTION-05 row 10).** `TILE_HOVER_LABEL_OPACITY = 1` is the **only new number** ("one home,
> not two"), gated on `NAV_HOVER_QUERY`. The tile is `aria-hidden` and never focusable, so no focus
> path exists. The `−2px` lift is already shipped (`TILE_HOVER_LIFT_PX = -2`,
> `skills-constants.ts:141`).

---

### `src/globals.css` (the belt + the new hover/override blocks) — EDIT

**Analog:** itself `:471-635` — **exact**. The **belt's single media head at `:476`**, the Phase 6
capability-gated hover blocks (`:542-577`, `:616-624`) and the capability-first reduced overrides
(`:588-607`, `:631-635`) are the shapes every new block copies.

**The belt head + the capability-first reduced-override shape, verbatim** (`globals.css:476-534, 588-607`,
abridged):
```css
@media (prefers-reduced-motion: reduce) {
  [data-reveal='true'] {
    transform: none !important;
    opacity: 1 !important;
    filter: none !important;
  }
  /* … the hero, dock, toggle and nav-item overrides all live INSIDE this block … */
}
```
```css
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: reduce) {
  [data-project-card],
  [data-card-arrow],
  [data-card-arrow-icon],
  [data-card-image-inner] {
    transition-duration: var(--micro-hover-duration-reduced);
  }
  [data-project-card]:hover { transform: none; }
  [data-project-card]:hover [data-card-arrow-icon] { transform: none; }
  [data-project-card]:hover [data-card-image-inner] { transform: none; }
}
```
**The image scale the duration-split must not duplicate, verbatim** (`globals.css:570-576`):
```css
  [data-card-image-inner] {
    transition: transform var(--card-hover-duration) var(--ease-ui);
  }

  [data-project-card]:hover [data-card-image-inner] {
    transform: scale(var(--project-card-hover-image-scale));
  }
```

> **Apply (§3a, §Reduced-Motion, conflicts #1/#8).** Every §3a variable lands here, **and every new
> reduced-motion override is written INSIDE the block at `:476`** — never a second
> `@media (prefers-reduced-motion: reduce)` head (`phase-03-raf.ts:479-480` asserts the head appears
> **exactly once**). `link.underline.reveal` is a **`scaleX(0 → 1)` rule** on a `1.5px currentColor`
> underline, `transform-origin: left` — **never a `background-size` tween or transition**
> (`backgroundSize` is off the allowlist and a `background-size` transition breaches the
> transform/opacity/filter-only rule; conflict #1). `--link-underline-ease` mirrors
> `EASES.entrance.css` (`eases.ts:15`) and `--dock-morph-ease`, asserted as a **three-way equality**
> (conflict #7). `image.hover`'s **duration split** changes `[data-card-image-inner]`'s transition to
> `--image-hover-duration` (600ms) — **no second `1.04` rule** (conflict #8). The reduced block at
> `:588-607` must keep covering the renamed duration. **No new `--shadow-*`, no fifth palette
> colour, no `overflow-x: hidden`.**

---

### `src/app/[locale]/layout.tsx` (the mount) — EDIT

**Analog:** itself `:156-171` — **exact**. The `<CustomCursor/>` replaces `<HeroPointerOverlay/>`
**inside `<MotionProvider>`**, after `{children}`.

**The provider nesting + the cursor mount, verbatim** (`layout.tsx:156-171`):
```tsx
            <NextIntlClientProvider messages={messages}>
              {/*
                The cursor overlay sits inside the motion provider and outside every section shell.
                Both halves matter: inside the provider so its reduced-motion read is the phase's one
                value (mounted beside the grain and debug overlays it would read the context default
                `false` and mount under `reduce`), and outside the hero section so the seam's `scale`
                on the hero shell cannot turn its `fixed inset-0` root into a shell-relative one. …
              */}
              <MotionProvider>
                {children}
                <HeroPointerOverlay />
              </MotionProvider>
              <GrainOverlay />
              <DebugOverlay />
            </NextIntlClientProvider>
```

> **Apply (D-08b, conflict #2).** `<HeroPointerOverlay/>` → `<CustomCursor/>`; the `<MotionProvider>`
> half is **held**. **Four probes read this file as text and are HOLD**: `<MotionProvider` exactly once
> (`phase-03-raf.ts`), `<DebugOverlay` exactly once + no `'use client'` (`phase-03-debug.ts:270-277`),
> `<HeroPointerOverlay` — **amended to `<CustomCursor`** (A6), and the pre-paint gate needles
> (`phase-04-entrance.ts:412-429`). The layout **stays a Server Component** (`no 'use client'`).

---

### `messages/{en,pt-BR}.json` (the `cursor.*` keys) — EDIT

**Analog:** itself `:80-82` (the `dock` block) — **exact**. The new `cursor` block joins as a **14th
top-level sibling** of the existing 13 keys.

**The top-level shape, verbatim** (`messages/en.json:80-86`):
```json
  "dock": {
    "progress": "Section progress"
  },
  "a11y": {
    "switchToLocale": "Switch to {language}",
    "languageGroup": "Language"
  }
```

> **Apply (I18N-02, D-07).** Add a `cursor` block with the three keys `drag` / `view` / `open`
> (spec `labels.i18nKeys`). The top-level keys are exactly `metadata hero about skills projects
> experience contact footer header common navigation navbar dock a11y` today — `cursor` joins as the
> **14th**. `phase-07-i18n.ts`'s recursive key-set walk asserts **both** locales carry the same key set
> and no key resolves to an empty string. **Do not add** `email.copy` (v2) or any v2 polish key.

---

### `scripts/probe/phase-08-{cursor,handoff,micro,a11y,fallback,perf}.ts` (probes) — NEW ×6

**Analog:** `scripts/probe/phase-07-header.ts:1-267` — **exact**. The `run()` export, the
`fail`/`read`/`count`/`stripComments`/`matches`/`assertDeepEqual`/`cssValue`/`capture` helpers, the
in-process `require` of the constants modules, the spec-read-at-run-time discipline and the
"append, never replace" runner check all come from here.

**The helper block + the `run()` skeleton, verbatim** (`phase-07-header.ts:201-267`, abridged):
```ts
function micro(spec: SpecShape, id: string): MicroRow {
  const row = (spec.interactionArchitecture?.microInteractions ?? []).find((entry) => entry.id === id)
  if (!row) fail(`${SPEC_JSON}'s microInteractions carries no ${id} row`)
  return row
}

function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

function capture(label: string, pattern: RegExp, text: string): string {
  const match = pattern.exec(text)
  if (!match) fail(`${label}: the spec's own text ${JSON.stringify(text)} does not match ${pattern}`)
  return match[1]
}

function fail(message: string): never { throw new Error(message) }
function read(relativePath: string): string { return readFileSync(join(process.cwd(), relativePath), 'utf8') }
function count(text: string, needle: string): number { return text.split(needle).length - 1 }
function stripComments(text: string): string { /* whole-line only … */ }
function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual); const e = JSON.stringify(expected)
  if (a !== e) fail(`${label}: expected ${e}, measured ${a}`)
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as SpecShape
  const headerConstants = require('@/components/sections/header-constants') as typeof import('@/components/sections/header-constants')
  // … clause groups 1..N …
}
```
**The runner-append check, verbatim** (`phase-06-contact.ts:431-435`):
```ts
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-06-contact.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-06-contact.ts entry (append, never replace)`)
  }
```

> **Apply (§Validation Architecture).** Six probes: `phase-08-cursor` (CURSOR-01/02/03 source clauses
> + the **A1–A6 replacement clauses**), `phase-08-handoff` (MOTION-02 source clauses), `phase-08-micro`
> (MOTION-05's 16-id ledger + the **B1/B2 replacement clauses**), `phase-08-a11y` (QUALITY-04/05),
> `phase-08-fallback` (MOTION-06's 32-cell ledger), `phase-08-perf` (QUALITY-06 + **`FPS_FLOOR`'s first
> consumer**). **The spec-read-at-run-time rule:** `sections` and `microInteractions` are **arrays of
> rows keyed by `id`** — walk with `find(row => row.id === …)`, never a dotted lookup. The two new
> constants modules must be **directive-free and runtime-import-free** (that is why
> `tsconfig.probe.json`'s `include` gains them). **Every new probe is shown RED against a mutant
> before it is trusted** (the Phase 3/6 precedent). The `phase-07-header.ts` doc-comment header
> (`:1-40`) is the module-doc precedent.

---

### `scripts/probe/phase-04-hero.ts` (the A1–A6 amendment) — EDIT

**Analog:** itself `:63, 498-508, 540-546, 609-627, 632-643` — **exact (constrained)**. This is one of
the phase's **two pin amendments**, and it is **six clause groups, not three** (RESEARCH §A, UI-SPEC
§3d). It travels in **ONE commit with `phase-08-cursor.ts`**.

**The six clause groups, verbatim (each read this session):**
```ts
// A1 — :63
const OVERLAY_FILE = 'src/components/sections/hero-pointer-overlay.tsx'
```
```ts
// A5 — clause 6's surfaceTokens :498-508  (four glow needles repoint, three ring needles retire)
  const surfaceTokens: { label: string; needle: string }[] = [
    { label: 'the glow size', needle: `sizePx: ${glowSize}` },
    { label: 'the glow alpha', needle: `alpha: ${glowAlpha}` },
    { label: 'the glow offset', needle: `offsetPx: ${glowOffset}` },
    { label: 'the glow stop', needle: `stopPercent: ${glowStop}` },
    { label: 'the ring size', needle: `sizePx: ${ringSize}` },
    { label: 'the ring border', needle: `borderPx: ${ringBorder}` },
    { label: 'the ring offset', needle: `offsetPx: ${ringOffset}` },
    { label: 'the breath duration', needle: `breathDurationMs: ${Number(breathSeconds) * 1000}` },
    { label: 'the stillness gate', needle: `idleStillnessGateMs: ${Number(gateSeconds) * 1000}` },
  ]
```
```ts
// A4 — clause 6's ringGateTokens :540-546
  const ringGateTokens: { label: string; needle: string }[] = [
    { label: 'the ring fps floor', needle: `RING_FPS_FLOOR = ${fpsFloor}` },
    { label: 'the ring fps sample window', needle: `RING_FPS_SAMPLE_MS = ${Number(fpsSampleSeconds) * 1000}` },
  ]
```
```ts
// A2 — clause 9's overlay-file needle list :609-622   +   A3 — the ticker pair :623-627
  const overlay = stripComments(read(OVERLAY_FILE))
  for (const needle of ['pointer-events-none','aria-hidden','POINTER_QUERY','RING_FPS_FLOOR','RING_FPS_SAMPLE_MS','usePrefersReducedMotion(','HERO_GLOW','HERO_RING']) {
    if (!overlay.includes(needle)) { fail(`${OVERLAY_FILE} does not carry "${needle}" …`) }
  }
  if (count(overlay, 'gsap.ticker.add(') !== 1 || count(overlay, 'gsap.ticker.remove(') !== 1) { fail(…) }
```
```ts
// A6 — clause 10's layout mount :632-643
  const layout = stripComments(read(LAYOUT_FILE))
  if (count(layout, '<HeroPointerOverlay') !== 1) { fail(…) }
  if (count(layout, '<MotionProvider') !== 1) { fail(…) }
  if (layout.includes('use client')) { fail(…) }
```

> **Apply (D-08b, conflict #2).** **A1/A2/A3** — repoint the overlay-file clauses to
> `src/components/cursor/custom-cursor.tsx` + `cursor-glow.tsx` (the glow's substance survives:
> `pointer-events-none`, `aria-hidden`, the pointer gate, the shared-ticker subscription with its
> paired removal). **A4** — retire the two `RING_FPS_*` needles and re-land them in `phase-08-cursor.ts`
> as `CURSOR_FPS_FLOOR` 50 / `CURSOR_FPS_SAMPLE_MS` 1000 / `CURSOR_RING.borderPx` 1.5. **A5 is SPLIT,
> not deleted** — the **four glow needles** (`sizePx: 520`, `alpha: 0.22`, `offsetPx: -260`,
> `stopPercent: 70`) **repoint** to `cursor-constants.ts`; the **three ring needles retire**. Because
> `surfaceTokens` is a **single loop that reports all missing needles in one message**, the amendment
> **cannot be a one-line delete** — it must split the array or repoint each needle's source. **A6**
> repoints `<HeroPointerOverlay` to `<CustomCursor`; the `<MotionProvider>` half and the
> `'use client'` ban are held. **Constraint clauses that must stay GREEN (do not touch):** clauses 1–5,
> 7, 8, 11, 12.

---

### `scripts/probe/phase-07-header.ts` (the B1/B2 amendment) — EDIT

**Analog:** itself `:735-739` (B1) and `:746-751` (B2) — **exact (constrained)**. This is the phase's
**second pin amendment**, and it is **TWO clauses, not one** (RESEARCH §B). It travels in **ONE
commit with `phase-08-micro.ts`**.

**Both clauses, verbatim (read this session):**
```ts
// B1 — the deep-equal pin :735-739
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s MAGNET_TARGETS`,
    [...headerConstants.MAGNET_TARGETS],
    ['cv-button'],
  )
// B3 — the spec-row length guard :740-745  (STAYS GREEN — do not touch)
  const specTargets = magnetRow.targets ?? []
  if (specTargets.length !== 4) {
    fail(`microInteractions[magnetic.button].targets no longer names four entries (measured ${specTargets.length}) — re-read the row`)
  }
// B2 — the strict-narrowing clause :746-751  (fails arithmetically at 4 >= 4)
  const magnetTargetCount = headerConstants.MAGNET_TARGETS.length as number
  if (magnetTargetCount === 0 || magnetTargetCount >= specTargets.length) {
    fail(`MAGNET_TARGETS names ${magnetTargetCount} target(s) against the spec's ${specTargets.length} — the narrowing must be strict and non-empty so it is recorded rather than silent (conflict #7)`)
  }
```

> **Apply (MOTION-05 row 3, conflict #10).** B1 becomes the closed 4-name set
> (`['cv-button', 'contact-actions', 'project-arrow', 'back-to-top']`). **B2 must be REPLACED by an
> EQUALITY clause** (`length !== specTargets.length` fails) — with `specTargets.length === 4` and
> `MAGNET_TARGETS.length === 4` the old condition `4 >= 4` is **true** and the probe fails with
> *"the narrowing must be strict and non-empty"*. **B3 stays green and is not touched.** A plan that
> amends only B1 leaves the suite **RED on a correct tree**. **Grep before amending:**
> `grep -n "MAGNET_TARGETS" scripts/probe/phase-07-header.ts` returns **5 lines across 2 clauses**.
> **Constraint clauses that must stay GREEN:** the `z-70`-only chrome clause (`:294-300`), the magnet's
> own shape (`:760-799`) and the `data-cv-top` prerender clause (`:653-654`).

---

### `scripts/probe/run.cjs` (append) + `tsconfig.probe.json` — EDIT ×2

**Analog:** themselves `:50-144` / `:20-33` — **exact**.

**The `PROBES` tail, verbatim** (`run.cjs:143-144`):
```js
  { file: 'phase-07-metadata.ts', label: 'metadata', conditions: ['react-server'] },
]
```
**The `include` tail, verbatim** (`tsconfig.probe.json:20-33`):
```json
  "include": [
    "scripts/probe/**/*.ts",
    "src/lib/motion/physics-registry.ts",
    "src/components/skills/skills-constants.ts",
    "src/components/projects/projects-constants.ts",
    "src/components/experience/experience-constants.ts",
    "src/components/sections/contact-constants.ts",
    "src/components/sections/footer-constants.ts",
    "src/components/sections/header-constants.ts",
    "src/components/sections/dock-constants.ts",
    "src/lib/presentation/sections.ts",
    "src/lib/physics/pile-engine.ts",
    "src/lib/seo/metadata.ts"
  ]
```

> **Apply.** **Append** six `{ file, label, conditions: ['react-server'] }` entries (`cursor`,
> `handoff`, `micro`, `a11y`, `fallback`, `perf`) after Phase 7's `metadata` — **never replace the
> array** (03-05's standing rule); **28 → 34**. `tsconfig.probe.json`'s `include` gains
> `src/components/cursor/cursor-constants.ts` and `src/components/sections/handoff-constants.ts`,
> each in the **same commit** as the module it compiles. **Ordering rule (binding, not cosmetic):**
> clear `.next` first, then `tsc` → `lint` → `build` → probe compile → `npm run probe` — because
> `next build` wipes `.next/`, which holds the probe output.

---

## Shared Patterns

### The probe lattice — what is HELD, what is AMENDED, what is OWED

**Source:** the committed probes, quoted in `08-RESEARCH.md` §The Probe Lattice. **Apply to:** every
task in the phase — re-run `npm run probe` after each and record the `phase-03-budget` byte line.

| # | Probe:line | Verbatim needle / clause | Disposition |
|---|-----------|--------------------------|-------------|
| 1 | `phase-04-hero.ts:63,498-508,540-546,609-627,632-643` | `OVERLAY_FILE`; `surfaceTokens`; `ringGateTokens`; the overlay needle list; the ticker pair; the layout mount | **AMENDED — six clause groups, one commit with `phase-08-cursor.ts`** |
| 2 | `phase-07-header.ts:735-739,746-751` | the `assertDeepEqual(…, ['cv-button'])` pin; the `magnetTargetCount >= specTargets.length` guard | **AMENDED — two clauses, one commit with `phase-08-micro.ts`** |
| 3 | `phase-03-props.ts:65-103,110-165,171-182,423-425,534` | the **positive** allowlist (`clipPath` **is** allowlisted; `backgroundSize`/`backgroundColor`/`color` are **not**); the two-entry `EXCEPTIONS` set equality | **HOLD** — no third violating file; hoist every new tween key |
| 4 | `phase-03-raf.ts:97,110,114-119,479-480,543-556` | `PLUGIN_ALLOWLIST = ['ScrollTrigger','SplitText']`; `ScrollTrigger.refresh(` exactly 1; `requestAnimationFrame(` 0 src-wide; the belt head exactly 1 | **HOLD** — no new plugin, no refresh call, no frame source, one media head |
| 5 | `phase-03-budget.ts:65-69,76-84` | the three charged paths; the 7-entry import allowlist (no `next-intl`) | **HOLD** — 62 B headroom; every new file in an uncharged dir |
| 6 | `phase-03-debug.ts:219-233,246-252,270-274` | the three readouts; the `z-\d+` set exactly `['z-85','z-90']`; `<DebugOverlay` once | **HOLD** — no fourth readout; `CONVENTIONS.md:35` keeps the bare "Future cursor: 80" |
| 7 | `phase-03-fallback.ts:413-431` | the 8×4 = 32-cell full-text comparison | **HOLD** — add an audit clause, edit **no cell** |
| 8 | `phase-03-primitives.ts:562-571` | the page-surface tuple `0/0/0/0` over `page.tsx` | **HOLD** — `page.tsx` is untouched |
| 9 | `phase-04-about.ts:326-335` | `hero-seam.tsx`'s `scrollTrigger: 1`, `scrub: SEAM.scrubS`, `pin: 0`, `overflow-hidden: 0`, `ScrollTrigger.refresh(: 0` | **HOLD** — `hero-seam.tsx` is not edited (D-12) |
| 10 | `phase-06-projects.ts:370-377` | `ScrollTrigger.create(` count = exactly 1 under `PROJECTS_DIR/` + `SECTION_FILE` | **HOLD** — `image.unmask` creates no trigger (C10) |
| 11 | `phase-05-pile.ts:424-426` | `ScrollTrigger.create(` count = exactly 1 for `skills.tsx` + `gravity-box.tsx` | **HOLD** — scoped; the pills/tile edits are outside the count |
| 12 | `phase-06-contact.ts:340-345` | `--ease-ui` mirrors `EASES.ui.css` | **HOLD** — adding `--link-underline-ease` must not disturb `--ease-ui` |

### The hoist-and-spread rule (D-04) — every new tween key is named and spread

**Source:** `hero-seam.tsx:122-133` (the `blurFilter` hoist) + `dock.tsx:133-137` (the
`DOCK_THEME_TWEEN` spread) + `timeline.tsx:112-145` (every vars object hoisted above its call).
**Apply to:** `custom-cursor.tsx` (`CURSOR_TWEEN_KEYS`), `use-section-handoff.ts` (the clip-path
unmask vars), `project-image-slot.tsx` (the unmask vars).
```tsx
// dock.tsx — the call's OWN keys reduce to duration + ease (both allowlisted)
    gsap.to(surface, {
      ...DOCK_THEME_TWEEN,
      duration: DOCK_THEME_DURATION_S,
      ease: EASES[DOCK_THEME_EASE].gsap,
    })
```
> `phase-03-props.ts` is a **positive** allowlist: `isViolatingKey(key)` is
> `!ANIMATED_PROPERTIES.has(key) && !NON_PROPERTY_KEYS.has(key)`, and the tree-wide clause asserts **set
> equality** against the two-entry `EXCEPTIONS` list. `objectEntries`' key regex is
> `/^([A-Za-z_$][\w$]*)\s*:/` — a `...` spread **cannot match** `[A-Za-z_$]`, so a spread contributes
> **no key**. `autoAlpha`/`x`/`y`/`scale`/`clipPath` **are** allowlisted, but D-04's rule is that **no
> literal key appears in a call** and the exception set is closed at two — so even allowlisted keys are
> hoisted.

### The raw-style-write rule — a non-allowlisted property is written, never tweened

**Source:** `hero-pointer-overlay.tsx:71-78` (`element.style.transform`),
`hero-seam.tsx:96-99` (`titleBox.style.setProperty(HERO_COLLAPSE_VAR, …)`),
`gravity-box.tsx:906-909` (`node.style.opacity = …`),
`magnetic-button.tsx:86` (`wrapper.style.transform = …`).
**Apply to:** the cursor's `cursor: none` root toggle, the `CURSOR_FALLBACK_BG` `currentColor` write,
the handoff hook's inline `position: sticky` / `top` write, the highlight's ring/lift/scale (a class,
not a tween).
```tsx
// hero-seam.tsx — a raw custom-property write the flashlight leaf reads back off the inline style
            titleBox.style.setProperty(
              HERO_COLLAPSE_VAR,
              String(1 - self.progress * (1 - SEAM.flashlightCollapseTo)),
            )
```
> `--custom-property` names, `backgroundSize`, `backgroundColor` and `color` are in **neither**
> allowlist. This is the one mechanism the repo uses for them.

### The registry-key rule — never a raw ease string

**Source:** `skills-constants.ts:64-65` (`BOX_DRAW_EASE = 'ui'`), `about-cta.tsx:39`
(`gsap.parseEase(EASES.handoff.gsap)`), `magnetic-button.tsx:95` (`EASES[MAGNET_RELEASE_EASE].gsap`).
**Apply to:** `cursor-constants.ts` (`CURSOR_STATE_EASE = 'magnetic'`, `CURSOR_LABEL_EASE = 'soft'`),
`handoff-constants.ts`, the micro-interaction constants.
```ts
/** The draw tween's ease — a **registry key** into `eases.ts`, never a raw ease string (D-05). */
export const BOX_DRAW_EASE = 'ui'
```
> `eases.ts:14-20` is the closed 5-name registry; `soft` (`:19`) carries **no `css` member**, which is
> why the label reveal is a **GSAP tween** and the highlight/underline stay CSS. A raw-ease regex
> `/(?:power\d|expo\.|circ\.|back\.|elastic|bounce)/` must return **no hits** in the phase's files.

### The runtime-import-free constants rule

**Source:** `skills-constants.ts:15-19`, `hero-constants.ts:10-12`, `projects-constants.ts:14-18`.
**Apply to:** `cursor-constants.ts`, `handoff-constants.ts`.
> `tsconfig.probe.json`'s `include` gains these files, so a probe `require`s them **in process**. No
> `gsap`, no `react`, no `next/*`. A **type-only** import and a **re-export from an import-light
> module** are both fine. A runtime dependency here breaks every probe.

### The closed-union literal lookup (CONVENTIONS (a)) — never interpolate a `data-*` value

**Source:** `section.tsx:6-10,64` (the `SURFACES[...]` map — the recorded T-1-05 precedent),
`skill-tile.tsx:22-34` (the closed `cva` fill map).
**Apply to:** `CURSOR_STATES` (the closed 7-key map), `CURSOR_FALLBACK_BG` (the closed 3-key map),
`HANDOFF_TRANSITIONS` (the ordered 6-row descriptor list).
```tsx
const SURFACES = {
  dark: 'bg-background text-foreground',
  green: 'bg-tertiary text-tertiary-foreground',
  cream: 'bg-primary text-primary-foreground',
} as const
// …
        SURFACES[shell.surface],
```
> The attribute value (`data-cursor`, `data-bg`) is **never** interpolated into a class name or a
> selector. A probe compares the runtime key set to the spec's by set equality.

### The belt + the capability-first reduced override (one media head)

**Source:** `globals.css:476` (the belt head, asserted exactly once) + `globals.css:588,631` (the
three-condition capability-first form). **Apply to:** every new reduced-motion override.
```css
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: reduce) { /* … */ }
```
> `phase-03-raf.ts:479-480` asserts the `@media (prefers-reduced-motion: reduce)` head appears
> **exactly once** in `src/globals.css`. Every new override goes **inside** the block that opens at
> `:476`; a hover row's reduced override uses the **three-condition** form so no second head is added.

### The mount gate + the `null` return + the symmetric teardown

**Source:** `debug-overlay.tsx:56-90` (the `useState`-gated effect + `if (!enabled) return null`) +
`hero-pointer-overlay.tsx:97-150` (the triple-effect teardown) + `magnetic-button.tsx:65-71` (the one
`matchMedia`).
**Apply to:** `custom-cursor.tsx` (the mount gate + the delegated listeners + the ticker), and
`cursor-glow.tsx`.
> The cursor's gate is **two** conditions (`matchMedia(POINTER_QUERY)` **and**
> `!usePrefersReducedMotion()`), resolved in an effect; it carries **no SSR attribute**, so no
> hydration gate is needed (unlike `magnetic-button.tsx`, which stays mounted as the `data-cv-top`
> carrier). **`usePrefersReducedMotion()` is the only reduced-motion reader** — the cursor opens
> exactly **one** `matchMedia` (the pointer gate).

---

## No Analog Found

Files with no close match in the codebase (the planner must fall back to the named RESEARCH/UI-SPEC
section):

| File / surface | Role | Data Flow | Reason | Fallback section |
|----------------|------|-----------|--------|------------------|
| **The delegated `pointerover`/`pointerout` state machine** (inside `custom-cursor.tsx`) | component (event handler) | event-driven (delegated) | **No delegation exists anywhere.** `grep -rn "pointerover\|pointerout" src/ scripts/` → **0 hits** (verified this session). Every shipped pointer leaf (`hero-pointer-overlay.tsx:114-122`, `hero-flashlight.tsx:183-188`, `magnetic-button.tsx:79-87`) uses a **direct** `pointermove` listener on `window` or on its own root — none reads a `data-*` state off the event target. The `data-cursor` attribute itself appears **0 times** repo-wide | **`08-RESEARCH.md` §Pattern 1** (the delegated listener pair, the `closest(CURSOR_TARGET_SELECTOR)` / `closest('[data-cursor]')` lookup, the `never setState on mousemove` rule) + **`08-UI-SPEC.md` §The Custom Cursor** (the 7-state table, the `CURSOR_STATE_ATTR` / `CURSOR_TARGET_SELECTOR` values) |
| **`src/hooks/use-section-handoff.ts`'s sticky + scrubbed handoff** | hook | event-driven (scrubbed `ScrollTrigger`) | **No sticky handoff exists.** `hero-seam.tsx` is the one scrubbed trigger and it writes `position` **nowhere**; `grep` finds no runtime `position: sticky` write. The mechanism (inline sticky on the 5 outgoing shells + a scrubbed trigger) and the `noJs`/`reduce` reconciliation have no in-repo precedent | **`08-RESEARCH.md` §The 6 Handoffs** ("The two readings that do not reconcile — and the resolution", the runtime-inline recommendation, the refresh hazard) + **`08-UI-SPEC.md` §The 6 Section Handoffs / conflict #20/#21/#22** (`HANDOFF_TRIGGER` = `start: 'top top'` / `end: '+=100%'`) |
| **The Lighthouse run + the INP interaction trace** (into `08-RENDERED-EVIDENCE.md`, asserted by `phase-08-perf.ts`) | test (rendered read) | file-I/O | **No Lighthouse config, no `PerformanceObserver`, no interaction-trace harness exists.** `lighthouse` is **not installed** (`npx --no-install lighthouse --version` → *"npx canceled due to missing packages"*), and INP is normally absent from a lab run on a static page | **`08-RESEARCH.md` §The Hardening Reads** (the command shape, the INP hazard, the two honest routes) + **`08-UI-SPEC.md` §The Performance Bar** (row 40's `not-taken: <reason>` route, `WINDOWS.md` entry 19 as the falsification precedent). **Do NOT invent a number** |

> **Everything else has a real analog.** The three above are the only surfaces where the phase must
> genuinely compose from the RESEARCH/UI-SPEC rather than copy an existing file. The custom cursor's
> *mount*, *gate*, *ticker* and *raw-write* halves **do** have analogs (`debug-overlay.tsx`,
> `hero-pointer-overlay.tsx`) — only its *delegation* does not.

---

## Metadata

**Analog search scope:** `src/components/sections/`, `src/components/skills/`, `src/components/projects/`,
`src/components/experience/`, `src/components/motion/`, `src/components/` (chrome), `src/hooks/`,
`src/providers/`, `src/lib/motion/`, `src/app/[locale]/`, `messages/`, `scripts/probe/`,
`docs/mockup-spec.json`, `docs/CONVENTIONS.md`, `.planning/phases/07-header-i18n-metadata/`,
`.planning/phases/08-custom-cursor-cross-section-motion-hardening/`.

**Files scanned:** 30+ (`git ls-files` + `grep` over `src/**/*.tsx` for `pointerover` / `pointermove` /
`addEventListener`; `grep` over `src/` for `data-cursor` / `z-80` / `background-size` / `clip-path`;
`git ls-files` over `scripts/probe/`, `src/hooks/`, `src/components/cursor/`; `node -e` over
`messages/en.json`).

**Tracked-source gate:** every existing-file path named above was verified with
`git ls-files -- <path>` (non-empty = tracked). No gitignored mirror path
(`<root>/.gsd/capabilities/…`) is referenced. **New-file paths** (verified **empty** in `git ls-files`,
i.e. not-yet-existing): `src/components/cursor/custom-cursor.tsx`,
`src/components/cursor/cursor-constants.ts`, `src/components/cursor/cursor-glow.tsx`,
`src/hooks/use-section-handoff.ts`, `src/components/sections/handoff-constants.ts`, and the six
`scripts/probe/phase-08-*.ts` files. `src/components/cursor/` **does not exist** (`ls` fails).

**Key patterns identified:**
1. **The cursor mounts INSIDE `<MotionProvider>`** (`layout.tsx:165-168`), not beside the grain/debug
   overlays — otherwise `usePrefersReducedMotion()` reads the context default `false` and the cursor
   mounts under `reduce` (the UI checker's flag).
2. **The delegated `pointerover`/`pointerout` state machine has no in-repo analog** — fall back to
   RESEARCH §Pattern 1 / UI-SPEC §The Custom Cursor; never `setState` on `mousemove`.
3. **Every new tween key is hoisted into a named constant and spread** (D-04) — `CURSOR_TWEEN_KEYS`
   for the cursor, the clip-path vars for the unmask; `phase-03-props.ts` is a positive allowlist with
   a closed two-entry exception set.
4. **The handoff sticky is a raw inline style write at runtime**, removed on cleanup, only when
   `reducedMotion` is false — the `hero-seam.tsx:96-99` mechanism; **never `ScrollTrigger.refresh()`**
   and **never `pin`**.
5. **`phase-04-hero.ts` loses SIX clause groups** (A1–A6), not three; **`phase-07-header.ts` loses
   TWO clauses** (B1 + B2), not one — each amendment in **one commit** with its sibling probe.
6. **Every new override goes inside the belt at `globals.css:476`** — the media head is asserted
   exactly once; hover rows use the three-condition capability-first form.
7. **No new plugin, no charged path, no frame source** — the registered set stays
   `{ScrollTrigger, SplitText}`, the byte line must not move (62 B headroom), `requestAnimationFrame(`
   stays absent.

**Pattern extraction date:** 2026-10-19
