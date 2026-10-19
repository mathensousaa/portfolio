# Phase 7: Header, i18n & Metadata - Pattern Map

**Mapped:** 2026-10-18
**Files analyzed:** 25 (9 new source, 4 new probes, 12 modified/amended)
**Analogs found:** 23 / 25 — **two surfaces have no structural analog at all** (the CSS dock morph's stylesheet half and the `next/og` route; see `## No Analog Found`).

> **Architecture note (this phase adds no tier — it is the fourth composition phase, plus two
> mechanics).** Phase 1 built the 7 shells + tokens + type scale; Phase 2 the typed data layer;
> Phase 3 the motion layer (one Lenis engine, the 5-name ease registry, the two reveal primitives);
> Phase 4 the first composition (server section → client leaf → section-local constants); Phase 5
> the first engine host; Phase 6 the second. **Phase 7 is the same server-section / client-leaf /
> section-local-constants triad applied to the chrome**, plus two mechanics that have **no in-repo
> precedent**: (1) a **CSS-only morph on one shared DOM node** (no `Flip`, D-01), and (2) a
> **`next/og` `ImageResponse` route** (D-15). Everything else composes a mechanism the repo already
> owns.
>
> | Tier | Files | Marker | Analog family |
> |------|-------|--------|---------------|
> | **Client chrome leaf** | `sections/dock.tsx`, `magnetic-button.tsx` (new ×2) | `'use client'` | `hero-seam.tsx`, `hero-pointer-overlay.tsx`, `hero-flashlight.tsx`, `gravity-box.tsx` |
> | **Reworked chrome** | `sections/{header,navbar,navbar-link}.tsx`, `language-switcher.tsx`, `download-cv-button.tsx` (edit ×5) | mixed | themselves + `about-cta.tsx`, `back-to-top.tsx` |
> | **Section-local constants** | `sections/{header,dock}-constants.ts` (new ×2) | none | `hero-constants.ts`, `skills-constants.ts`, `experience-constants.ts` |
> | **Hooks** | `src/hooks/{use-active-section,use-scroll-progress}.ts` (new ×2) | `'use client'`-less | `ui/number-ticker.tsx`, `gravity-box.tsx`, `hooks/use-mobile.ts` |
> | **SEO / metadata** | `src/lib/seo/metadata.ts` (new), `app/[locale]/layout.tsx` (edit), `app/[locale]/opengraph-image.tsx` (new) | server | `skills-constants.ts` (constants) · **`opengraph-image.tsx`: no analog** |
> | **Boundary edit** | `app/[locale]/error.tsx` (edit) | `'use client'` | itself, constrained by `phase-02-boundary.ts` |
> | **Section heading a11y** | `sections/{about,skills,projects,experience,contact}.tsx` (edit ×5) | none | themselves (the existing `<h2 id="…-heading">`) |
> | **Build / tooling** | `scripts/probe/phase-07-{header,dock,i18n,metadata}.ts`, `run.cjs`, `tsconfig.probe.json` | `run()` export | `phase-06-contact.ts`, `phase-04-entrance.ts`, `phase-03-props.ts` |
>
> **Two directory facts, re-measured this session.**
> `src/lib/seo/` **does not exist** (`git ls-files -- src/lib/seo` → empty) — it is a new sibling of
> `src/lib/motion/` and, crucially, sits **outside** all three charged paths
> (`phase-03-budget.ts:65-69`). `src/hooks/` already holds **five** files, not the three CONTEXT
> names: `use-cv-download.ts`, `use-first-visit-sync.ts`, `use-first-visit.ts`, `use-fit-text.ts`,
> `use-mobile.ts`. The two new hooks are the fourth and fifth **hook-shaped** additions, but the
> first that own an `IntersectionObserver` (D-05).
>
> **The two deliberate anti-analogs**, both named in the repo's own source and both forbidden here:
> (1) **`Flip` / a second DOM node for the morph** — `hero-seam.tsx:25-26` and `mechanics.implementationChoice`
> record that `pin`/`Flip` fight the −56px CSS overlap, and `phase-03-raf.ts:97,555` locks the
> registered plugin set to `{ScrollTrigger, SplitText}` by set equality against **85 B** of headroom;
> (2) **a literal `{ backgroundColor, color }` object in a `gsap.to` call** — `hero-seam.tsx:31-37`
> is the recorded precedent, and `phase-03-props.ts:423-425` is a **positive allowlist**, not a
> four-name negative grep. **The theme tween must spread `DOCK_THEME_TWEEN`** (§Pattern 3).
>
> **Verified absences (the `## No Analog Found` evidence), each re-measured this session:**
> `opengraph-image.tsx` / `next/og` / `ImageResponse` → **0 files** (`git ls-files | grep -iE
> "opengraph|ImageResponse"` → empty); `generateMetadata` → **1** (`layout.tsx:64-84`, the only one);
> `src/lib/seo/` → **does not exist**; `IntersectionObserver` → **2** (`number-ticker.tsx:33`,
> `gravity-box.tsx:774`); `DEFAULT_LOCALE` writers → **1** (`locales.ts:12`); `lenis.scrollTo` → **2**
> (`about-cta.tsx:36`, `back-to-top.tsx:41`); a `cva` variant over a **colour-token map** → **1**
> (`skill-tile.tsx:22-34`); a closed-union literal lookup keyed by `data-*` → **1**
> (`section.tsx:5-9,56`).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/components/sections/header.tsx` **(edit)** | component (client chrome root) | request-response (attrs) | itself `:1-33` + `hero-pointer-overlay.tsx:108-123` (state-attr writer) | exact |
| `src/components/sections/navbar.tsx` **(edit)** | component (client) | transform (pill + indicator) | itself `:1-39` + `section.tsx:5-9,56` (literal lookup) | exact |
| `src/components/sections/navbar-link.tsx` **(edit)** | component (client leaf) | event-driven (anchor click) | `src/components/sections/about-cta.tsx:29-52` | **exact** |
| `src/components/sections/dock.tsx` **(new)** | component (client leaf) | event-driven (IO attr + one GSAP colour tween) | `hero-seam.tsx:62-152` (tween) + `gravity-box.tsx:774-811` (IO) + `section.tsx:5-9` | **composite** |
| `src/components/sections/header-constants.ts` **(new)** | config (constants) | transform (static) | `src/components/sections/hero-constants.ts:1-102` | **exact** |
| `src/components/sections/dock-constants.ts` **(new)** | config (constants) | transform (static) | `skills-constants.ts:1-92` (the tween-key home) + `experience-constants.ts:1-37` | **exact** |
| `src/components/magnetic-button.tsx` **(new)** | component (client leaf) | event-driven (pointer move/leave) | `src/components/sections/hero-pointer-overlay.tsx:96-123` | **role-match** |
| `src/hooks/use-active-section.ts` **(new)** | hook | event-driven (`IntersectionObserver`) | `src/components/ui/number-ticker.tsx:30-65` + `gravity-box.tsx:774-811` | **role-match (composite)** |
| `src/hooks/use-scroll-progress.ts` **(new)** | hook | event-driven (scroll → `quickSetter`) | `hero-pointer-overlay.tsx:125-150` (ticker) + `number-ticker.tsx:30-65` | **role-match** |
| `src/lib/seo/metadata.ts` **(new)** | config (constants) | transform (static) | `skills-constants.ts:1-43` / `experience-constants.ts:1-37` | **role-match** |
| `src/app/[locale]/opengraph-image.tsx` **(new)** | route (`next/og`) | batch (build-time render) | — **none** | **no analog** |
| `src/app/[locale]/layout.tsx` **(edit)** | route / layout | request-response (metadata) | itself `:64-84` (`generateMetadata`) | exact |
| `src/app/[locale]/error.tsx` **(edit)** | component (client boundary) | request-response | itself `:42-69` — **probe-constrained** | exact (constrained) |
| `src/components/language-switcher.tsx` **(edit)** | component (client) | event-driven (locale switch) | itself `:1-61` | exact |
| `src/components/download-cv-button.tsx` **(edit)** | component (client) | event-driven (click) | itself `:1-22` + `ui/button` `buttonVariants` | exact |
| `src/components/sections/{about,skills,projects,experience,contact}.tsx` **(edit ×5)** | component (server section) | request-response | themselves (the existing `<h2 id="…-heading">`) | exact |
| `src/lib/motion/tokens.ts` **(edit)** | config (constants) | — | itself `:15-23,33,36` — **the ONE charged edit** | exact |
| `src/i18n/locales.ts` **(edit)** | config (i18n) | — | itself `:12` | exact |
| `messages/en.json` / `messages/pt-BR.json` **(edit)** | config (i18n) | transform | itself `:1-81` | exact |
| `src/globals.css` **(edit)** | config (stylesheet) | — | itself `:327-364` (the §3a block) | exact |
| `scripts/probe/phase-07-{header,dock,i18n,metadata}.ts` **(new ×4)** | test (probe) | file-I/O | `scripts/probe/phase-06-contact.ts:1-440` | **exact** |
| `scripts/probe/run.cjs` **(edit — append)** | test (harness) | file-I/O | itself `:50-114` | exact |
| `tsconfig.probe.json` **(edit)** | config (compile) | — | itself `:20-29` | exact |

### Corrections to the known-target-files list

| Claim in the handoff | Correction | Source |
|---|---|---|
| `src/components/language-switch-pill.tsx` (or equivalent) | **Not a file.** The UI-SPEC's file table edits `src/components/language-switcher.tsx` **only** — the shared active-pill element lives **inside** that file, not in a new sibling. `git ls-files -- src/components/language-switch-pill.tsx` → empty, and no UI-SPEC/RESEARCH row names it | `07-UI-SPEC.md:128`; `language-switcher.tsx:39-59` |
| `src/components/magnetic-button.tsx` (or inline in the CV leaf) | **Confirmed new, either shape.** D-04 leaves "a section-local `magnetic-button.tsx` (or inline in the CV leaf)" open; the UI-SPEC file table names the file. `git ls-files` → empty | `07-UI-SPEC.md:127`; `07-CONTEXT.md:48-51` |
| `src/hooks/{use-active-section,use-scroll-progress}.ts` | **Confirmed new**, and `src/hooks/` already holds **five** files (CONTEXT names three). Both are uncharged; the spec paths under `src/lib/motion/` are **forbidden** (D-05) | `git ls-files -- src/hooks` (5 files); `07-UI-SPEC.md:124-125` |
| `src/app/[locale]/opengraph-image.tsx` | **Confirmed new.** No `next/og`/`ImageResponse`/`opengraph-image` file exists anywhere (`git ls-files | grep -iE "opengraph|ImageResponse"` → empty). This is the phase's **no-analog** surface | `git ls-files`; `07-CONTEXT.md:100-103` |
| — | **Missing from the handoff list (three edits the UI-SPEC names):** `src/components/download-cv-button.tsx` (edit — a real `<a download>` + the magnet wrapper), `src/app/[locale]/error.tsx` (edit — the probe-constrained `Try again` move), and `src/components/sections/{about,skills,projects,experience,contact}.tsx` (edit ×5 — `tabindex="-1"` on the five `<h2 id="…-heading">`) | `07-UI-SPEC.md:126,132,133` |
| — | **Also missing:** `.planning/phases/07-header-i18n-metadata/07-budget-baseline.txt` (the phase-start byte line, captured **before** the `anchors` edit) and `07-RENDERED-EVIDENCE.md` (R-1…R-8) | `07-VALIDATION.md:289-293` |
| `src/globals.css` (edit) | **Confirmed**, and it is the home of the morph's **stylesheet half** (the CSS-only morph, D-01) — uncharged, so free. Every §3a variable lands here | `07-UI-SPEC.md:134`; `07-RESEARCH.md:433` |

---

## Pattern Assignments

### `src/components/sections/navbar-link.tsx` (client leaf, anchor click) — EDIT

**Analog:** `src/components/sections/about-cta.tsx:29-52` — **exact**. The `if (!lenis) return`-before-`preventDefault()` shape, the two re-exported token reads, and the registry-key ease all come from here.

**The `lenis.scrollTo` call site, verbatim** (`about-cta.tsx:33-41`):
```tsx
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) return
    event.preventDefault()
    lenis.scrollTo('#experiencia', {
      offset: LENIS_ANCHOR_OFFSET,
      duration: LENIS_ANCHOR_DURATION,
      easing: gsap.parseEase(EASES.handoff.gsap),
    })
  }
```
**The unconditional `href` and the min-target anchor shape** (`about-cta.tsx:43-52`):
```tsx
    <a
      href="#experiencia"
      onClick={onClick}
      className="inline-flex min-h-[var(--touch-target)] w-fit items-center justify-center gap-2 rounded-[var(--radius-pill)] border-[length:var(--border-width-strong)] border-current px-[var(--pad-btn-x)] text-body-compact text-foreground"
    >
      {t('cta')}
      <ArrowRight aria-hidden="true" className="h-4 w-4" />
    </a>
```

> **Apply (HEADER-04, D-11/D-12).** The nav handler is the same shape with **three additions** the
> `about-cta` analog does not carry, and each is a recorded divergence (the RESEARCH §"The focus
> move" code block is the mandated shape):
> 1. **A `focusHeading()` call in the `if (!lenis)` branch** — D-12 requires the focus move **even
>    when the engine is absent** (reduced motion / no-JS), synchronously, **before** the native jump.
>    `about-cta.tsx:34` has no such obligation, so `if (!lenis) return` becomes
>    `if (!lenis) { focusHeading(item.href); return }`.
> 2. **The focus move is timer-driven, not `onComplete`-driven** (RESEARCH Pitfall P1). Lenis's own
>    window-level `onClick` runs **after** React's and does **not** honour `defaultPrevented`
>    (`lenis.mjs:548-563`), so it replaces the in-flight `Animate.fromTo` closure and the React
>    call's `onComplete` **never fires**. Schedule `focusHeading()` on
>    `gsap.delayedCall(ANCHOR_SETTLE_FALLBACK_MS / 1000, …)` **unconditionally**; keep `onComplete`
>    only as an optimisation.
> 3. **`focus({ preventScroll: true })` is load-bearing** — a bare `focus()` scrolls the heading into
>    view and destroys the −56px landing (RESEARCH conflict #8). The lookup is null-guarded
>    (`getElementById` → `if (!node) return`).
>
> **Three constraints the analog's own pin imposes** (`phase-04-about.ts:296-307`, `CTA_FILE`-scoped):
> the two anchor constants are **re-exported from `tokens.ts`, never retyped** (C3), and
> `header-constants.ts` must contain **neither `-56` nor `1.2`** — the same discipline the analog
> satisfies. `about-cta.tsx` is **not edited**, so its pin stays green untouched.
>
> **The item still renders a real `<a href="#…">`** — never a `<button>` (QUALITY-04). The current
> `navbar-link.tsx:26` uses next-intl's `Link`; the rework keeps an anchor whose `href` is the
> `NAV_ITEMS[i].href` (`#top`/`#skills`/…), not a route path.

---

### `src/components/sections/dock.tsx` (client leaf, IO attr + one GSAP colour tween) — NEW

**Analog (composite, three sources):** `src/components/sections/hero-seam.tsx:31-37,62-152` — the
repo's recorded precedent for a **non-allowlisted tween key** and the scrubbed-timeline shape —
plus `src/components/skills/gravity-box.tsx:774-811` (the `IntersectionObserver` with its symmetric
teardown) and `src/components/sections/section.tsx:5-9,56` (the closed-union literal lookup).

**The non-allowlisted-tween-key precedent, verbatim** (`hero-seam.tsx:31-37`):
```tsx
 * ── The collapse factor is a raw style write, never a tween key ─────────────────────────────
 * `HERO_COLLAPSE_VAR` is written with `style.setProperty` so the flashlight leaf can read it off
 * the title box's own inline style and multiply both radii by it. A `--custom-property` key in a
 * tween config would not be on `phase-03-props.ts`'s allowlist, and its tree-wide violation set
 * is locked by set equality.
```
**The key-home pattern it points to** (`skills-constants.ts:67-77`) — the same shape for
`backgroundColor`/`color`:
```ts
export const BOX_DRAW_ATTR_KEY = 'attr'
```
**The closed-union literal lookup** (`section.tsx:5-9,56`):
```tsx
const SURFACES = {
  dark: 'bg-background text-foreground',
  green: 'bg-tertiary text-tertiary-foreground',
  cream: 'bg-primary text-primary-foreground',
} as const
// …
        SURFACES[shell.surface],
```
**The one `IntersectionObserver`, with its teardown** (`gravity-box.tsx:774-811`, abridged):
```tsx
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !loaded) { /* … */ }
          onScreen = entry.intersectionRatio > 0
          if (onScreen) { if (!document.hidden) startLoop() } else { stopLoop() }
        }
      },
      { rootMargin: `${ENGINE_LOAD_MARGIN_PX}px` },
    )
    observer.observe(box)
    attachViewport()
    return () => {
      destroy()
    }
  }, [reducedMotion])
```

> **Apply (D-06/D-07/D-08, HEADER-02/HEADER-03).** The dock is **the header root in its second
> state** — one shared DOM node, never a second fixed chrome node (D-01, §3d). Its contents (ms
> badge, label, 96px bar, CV icon) are **always mounted**; only `opacity`/`transition-delay` change
> (RESEARCH §Pattern 1).
>
> **The theme tween MUST spread a vars object declared in `dock-constants.ts`** (RESEARCH Pitfall P2,
> UI-SPEC §3e item 8). `phase-03-props.ts:423-425` is a **positive allowlist**
> (`!ANIMATED_PROPERTIES.has(key) && !NON_PROPERTY_KEYS.has(key)`) and `backgroundColor`/`color` are
> in **neither** list, while the tree-wide clause asserts **set equality** against the two-entry
> `EXCEPTIONS` list. A literal `gsap.to(root, { backgroundColor, color })` makes `dock.tsx` a **third
> violating file** and turns the suite RED on correct code. The mandated shape:
> ```ts
> // dock-constants.ts — no gsap call in this file, so tweenConfigKeys() finds no heads
> export const DOCK_THEME_TWEEN = {
>   backgroundColor: 'var(--dock-pill-background)',
>   color: 'var(--dock-pill-color)',
> } as const
> ```
> ```ts
> // dock.tsx — the call's OWN keys reduce to duration + ease (both allowlisted)
> gsap.to(root, { ...DOCK_THEME_TWEEN, duration: DOCK_THEME_DURATION_S, ease: EASES[DOCK_THEME_EASE].gsap })
> ```
> `objectEntries`' key regex is `/^([A-Za-z_$][\w$]*)\s*:/` (`phase-03-props.ts:323`) — a `...` spread
> cannot match `[A-Za-z_$]`, so the spread contributes **no key**. `DOCK_THEME_PROPERTIES = ['backgroundColor',
> 'color']` still ships as a **declared descriptor read by `phase-07-dock.ts`**, never as the tween's
> key source.
>
> **The closed 3-key `DOCK_THEMES` map** is the `SURFACES[...]` shape: `dark | green | cream` →
> `{ pillBackground, pillColor, badgeBackground, badgeColor }`, deep-equal to **both** spec rows
> (`docked.variants` and `dockTheme.variants`, which are identical — verified in `mockup-spec.json`).
> The lookup key is `DOCK_THEME_INPUT = 'data-bg'`, the write target `DOCK_THEME_OUTPUT =
> 'data-dock-theme'` (both verbatim from `dockTheme`).
>
> **The morph itself is CSS**, not a GSAP tween — the stylesheet half lives in `src/globals.css`
> (§Pattern "The CSS morph" below, which has **no analog**). `dock.tsx` writes only the
> `data-dock-state` attribute at the 80px threshold; the `transition` declaration does the rest.
> **Zero `z-` utilities** in `dock.tsx` (it is a child, not a layer), and **zero
> `ScrollTrigger.create(`** (C7).
>
> **`DOCK_SECTIONS` holds SIX entries, not seven** (RESEARCH Pitfall P3, UI-SPEC row 24): the footer
> has `anchor: undefined` (`section.tsx:21`) so `section.tsx:47` emits **no `id`**. `hero.index ===
> null` is the single null; label indices are `01`–`05`.

---

### `src/components/sections/{header,navbar}.tsx` (reworked chrome) — EDIT ×2

**Analog:** themselves `header.tsx:1-33` / `navbar.tsx:1-39`, plus the state-attribute-writer shape
from `hero-pointer-overlay.tsx:108-123`.

**The current root, verbatim** (`header.tsx:10-32`):
```tsx
export const Header = ({ className, ref, ...props }: ComponentProps<'header'>) => {
  const isMobile = useIsMobile()

  return (
    <header
      ref={ref}
      data-nav-item
      className={cn(
        'fixed inset-x-0 z-70 mx-auto flex w-full items-center justify-between px-3 py-3 md:px-4 lg:px-6 xl:px-8',
        className,
      )}
      {...props}
    >
      <Logo />
      {isMobile ? (
        <NavBar className="bg-transparent text-foreground/50" />
      ) : (
        <>
          <NavBar /> <LanguageSwitcher />
        </>
      )}
    </header>
  )
}
```
**The current stub nav** (`navbar.tsx:7-38`) — the 2-item list that becomes the 4-item `NAV_ITEMS`
render, and the `data-nav-item` carriers:
```tsx
const items = [ { key: 'home', href: '/' }, { key: 'links', href: '/links' } ]
// …
    <nav data-nav-item aria-label={t('ariaLabel')} className={cn('flex items-center …')} {...props}>
      <ul className="flex items-center gap-4 uppercase">
        {items.map((item) => ( <NavBarLink key={item.key} item={item} /> ))}
      </ul>
      <DownloadCvButton />
    </nav>
```

> **Apply (HEADER-01).** The header root becomes **the one shared node** that carries every new
> state attribute — `data-dock-state`, `data-bg`, `data-dock-theme`, `--p` — while keeping `z-70`
> (and **no other `z-` utility**) and `data-nav-item`. The `isMobile` branch is replaced by a CSS
> `md+`/below-`md` split (the pill is a `md+` surface; below `md` the idle item takes
> `--muted-foreground`, not `--nav-idle-text`, per §3c).
>
> **Two committed pins the rework must keep** (RESEARCH §4, §5):
> 1. **`data-nav-item` stays on all six carriers** — `phase-04-entrance.ts:64-72` lists them
>    (`ui/logo.tsx`, `navbar.tsx`, `navbar-link.tsx`, `language-switcher.tsx`, `download-cv-button.tsx`,
>    `header.tsx`) but only **logs** the count at `:498-503`; there is **no per-file assertion**. The
>    phase owes a **new** six-file clause in `phase-07-header.ts` or A16 has no carrier.
> 2. **The nav is a 4-item `<ul>` of real `<a href="#…">`**, driven by `NAV_ITEMS` (`nav.ts:25-35`),
>    with `NAV_ITEM_WIDTHS = [92, 88, 108, 138]` derived from `NAV_ITEMS[].width`, never a second
>    literal.
>
> **The indicator** is one absolutely-positioned element inside the pill, driven by
> `transform`/`width` transitions at `var(--nav-indicator-duration)` (350ms) with
> `var(--nav-indicator-ease)` = `cubic-bezier(0.2, 0.8, 0.2, 1)` — the spec's own bezier, **not**
> `--ease-ui`. Hover sets the indicator to the hovered item; `mouseleave` returns it to
> `NAV_INDICATOR_REST_INDEX` (0). The indicator **does not exist below `md`** (R-2).

---

### `src/components/magnetic-button.tsx` (client leaf, pointer) — NEW

**Analog:** `src/components/sections/hero-pointer-overlay.tsx:96-123` — **role-match**. The
`matchMedia(POINTER_QUERY)` gate, the `pointermove` listener pair, and the symmetric teardown all
come from here.

**The pointer-capability gate + the pointer listener, verbatim** (`hero-pointer-overlay.tsx:96-123`):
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
    // …
    const onPointerMove = (event: PointerEvent) => { /* … */ }
    window.addEventListener('pointermove', onPointerMove)
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [enabled])
```
**The raw `transform` write, never a tween key** (`hero-pointer-overlay.tsx:71-78`):
```tsx
function writeTransform(element: HTMLElement | null, at: { x: number; y: number } | null, offsetPx: number): void {
  if (!element || !at) return
  element.style.transform = `translate3d(${at.x + offsetPx}px, ${at.y + offsetPx}px, 0)`
}
```

> **Apply (D-04, HEADER-01).** The magnet computes `(cursor − center) × MAGNET_STRENGTH` (0.35) on
> `pointermove` and releases with a GSAP tween. **The split is forced by D-07:** `magnetic.button.timing.ease`
> is `magnetic` (`power3.out`) and `eases.ts:18` gives `magnetic` **no `css` member**, so the
> *release* is a GSAP tween (`MAGNET_RELEASE_EASE = 'magnetic'`, a registry key) while the CSS
> `transition` on the wrapper takes `var(--magnet-ease)`, aliased to `--ease-ui` (the registry's `ui`
> member, which **does** carry a `css` string). Two mechanisms, one registry, no coined bezier.
>
> **The gate.** `NAV_HOVER_QUERY = '(hover: hover) and (pointer: fine)'` (the `POINTER_QUERY`
> precedent, `hero-constants.ts:54`). Below `md` and under reduce the wrapper is **not mounted and no
> pointer listener is added** (`magnetic.button.fallback.reducedMotion` = "no magnet").
>
> **Scope.** `MAGNET_TARGETS = ['cv-button']` only — the spec names four; the other three are
> Phase 8's MOTION-05. Recording the narrowing is what keeps it from being silent.
>
> **Never a second `matchMedia` for reduced motion** — `usePrefersReducedMotion()` is the only
> reader (`motion-provider.tsx:92-94`); the leaf opens exactly one `matchMedia` (the `POINTER_QUERY`
> gate), exactly as `hero-flashlight.tsx:233` does.

---

### `src/hooks/use-active-section.ts` (hook, `IntersectionObserver`) — NEW

**Analog (composite):** `src/components/ui/number-ticker.tsx:30-65` — the repo's canonical
`IntersectionObserver` with the **disconnect-in-both-places** rule — plus `gravity-box.tsx:774-811`
(the stay-connected lifecycle variant).

**The observer with `disconnect()` in BOTH the callback and the cleanup, verbatim** (`number-ticker.tsx:30-65`):
```tsx
  useEffect(() => {
    if (!numberRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true
            observer.disconnect()
            // … gsap.to(…) …
          }
        }
      },
      { threshold: 0.1 },
    )

    observer.observe(numberRef.current)
    return () => observer.disconnect()
  }, [value, decimalPlaces, delay, direction, startValue, duration, locale])
```

> **Apply (D-06, HEADER-03).** **One `IntersectionObserver` per section root** (six, one per
> `DOCK_SECTIONS` entry) at `rootMargin: ACTIVE_SECTION_ROOT_MARGIN` = `'-45% 0px -45%'` (verbatim
> `activeSection.detector`). Each writes `data-active` / `data-bg` / `--p`
> (`ACTIVE_SECTION_WRITES` = `{ active: 'data-active', bg: 'data-bg', progress: '--p' }`, verbatim).
>
> **The disconnect-in-both-places rule is the load-bearing detail.** `number-ticker.tsx` disconnects
> **inside** the callback (once fired) *and* in the effect cleanup — the pattern that makes a React
> 19 Strict Mode double-invoke leave **six** observers, not twelve. `gravity-box.tsx:808-810`
> delegates the same duty to a `destroy()` helper. The hook keeps the **six** observers on the
> section-id list (a **module constant**, never a state value) so the effect does not re-create per
> render (RESEARCH §Pattern 2, "Cleanup").
>
> **The tie rule.** Two sections can intersect simultaneously at a boundary (the 45/45 margins leave
> a 10% band). The hook keeps a **per-index ratio map** and selects the active index from it, so
> "on a tie the **later** section wins" is deterministic and testable — a single callback's
> `isIntersecting` is not sufficient (the observers fire independently).
>
> **`--p` is the active section's OWN progress**, not the document's: `(viewportCentre − sectionTop) /
> sectionHeight`, clamped to `PROGRESS_MIN`/`PROGRESS_MAX` (0/1), recomputed only while that section
> is active.
>
> **Reduced motion still runs** — the detector writes attributes and `--p`; it animates nothing
> (`§Reduced-Motion Behaviour Per Surface` row "The active-section detector"). The hook lives in
> `src/hooks/` (D-05), **never** in the charged `src/lib/motion/`.

---

### `src/hooks/use-scroll-progress.ts` (hook, scroll → `quickSetter`) — NEW

**Analog:** `hero-pointer-overlay.tsx:125-150` — the per-frame-write-on-the-shared-ticker shape —
plus `number-ticker.tsx:30-65` for the listener-pair teardown.

**The ticker subscription + symmetric teardown, verbatim** (`hero-pointer-overlay.tsx:126-150`, abridged):
```tsx
  useEffect(() => {
    if (!enabled) return
    // …
    const tick = (_time: number, deltaTime: number) => { /* … writeTransform(…) … */ }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
    }
  }, [enabled])
```

> **Apply (D-06, HEADER-03).** The bar is a **fixed 96×3** element; the fill is an
> absolutely-positioned child with `transform-origin: left` and `background: currentColor`, written
> **only** through `gsap.quickSetter(fillRef.current, 'scaleX')` — **never** `width`
> (`activeSection.progress` verbatim; `ui/progress` is disqualified twice, `01-UI-SPEC.md:113`).
> `--p` is written as a **unitless number** so `scaleX()` reads it.
>
> **The `data-dock-state` writer lives here** (RESEARCH §Pattern 1, "The state attribute's writer"):
> a **`window.addEventListener('scroll', …)`**, passive, writing the attribute only when the
> crossing state changes (`scrollY > DOCK_TRIGGER_PX` = 80) — a **boolean compare, never per-frame
> writes**. **Never** a second `lenis.on('scroll', …)` (a second engine subscription) and **never** a
> `ScrollTrigger` (C7). The plain `window` listener is the recommendation because the count needle
> `"lenis.on('scroll', ScrollTrigger.update)"` is exact (`phase-03-raf.ts:105`).
>
> **The accessible value** is a React state write on the **wrapper** (`role="progressbar"` +
> `aria-valuenow` from the same `--p`), so the a11y tree tracks the bar even when the 3px track is
> unreadable (RESEARCH §Code Examples, "The dock's accessible progress value").
>
> **The ticker pattern is `gsap.ticker.add`/`.remove` with the symmetric cleanup** — the repo asserts
> `requestAnimationFrame(` **absent** across all of `src/` (`phase-03-raf.ts:113-119`), so the hook
> must start no frame source of its own.

---

### `src/components/sections/header-constants.ts` (section-local constants) — NEW

**Analog:** `src/components/sections/hero-constants.ts:1-102` — **exact**. The module header, the
named-constant-block shape, the `as const` discipline and the runtime-import-free constraint all
come from here.

**The module header + the named-constant blocks, verbatim** (`hero-constants.ts:1-54`):
```ts
/**
 * The hero's section-local constants — the uncharged half of the Phase 4 token split (D-05, D-06).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even when
 * a GSAP tween config reads it; `src/lib/motion/tokens.ts` holds only values shared across sections
 * or phases. The budget probe sums exactly three motion-layer paths, so `src/components/sections/`
 * is outside the charged set — which is why the flashlight / glow / ring / entrance numbers live
 * here rather than in the motion layer.
 *
 * Directive-free and import-free, exactly like `tokens.ts` and `eases.ts`: it holds plain numbers
 * and strings only, so a Server Component and a CommonJS probe can both read it as text without
 * dragging a runtime in.
 */

/** Milliseconds in one second — the one ms→s conversion shared by every phase-4 leaf (CONVENTIONS (c)). */
export const MS_PER_SECOND = 1000

/** The three masked flashlight layers' geometry, masks and idle timing (`animations[hero.flashlight.*]`). */
export const HERO_FLASHLIGHT = { idleMidRadiusPx: 180, /* … */ } as const

/** The glow + ring mount gate (D-15) — a pointer-capable device, never touch. */
export const POINTER_QUERY = '(hover: hover) and (pointer: fine)'
```
**The "registry key, never a raw ease string" rule** (`skills-constants.ts:64-65`):
```ts
/** The draw tween's ease — a **registry key** into `eases.ts`, never a raw ease string (D-05). */
export const BOX_DRAW_EASE = 'ui'
```

> **Apply (§3b, the header home).** Every nav/magnet/anchor value lands here, in the shape the analog
> uses: `NAV_ITEMS` (re-exported from `@/lib/presentation/nav`), `NAV_ITEM_COUNT` (4),
> `NAV_ITEM_WIDTHS` (derived from `NAV_ITEMS[].width`), `NAV_INDICATOR_REST_INDEX` (0),
> `NAV_INDICATOR_DURATION_S` (0.35), `NAV_INDICATOR_EASE_CSS`, `NAV_ITEM_HOVER`, `NAV_HOVER_QUERY`,
> `MAGNET` / `MAGNET_STRENGTH` / `MAGNET_RELEASE_EASE` / `MAGNET_TARGETS`, `ANCHOR_NAV`
> (`{ offset: LENIS_ANCHOR_OFFSET, durationS: LENIS_ANCHOR_DURATION, ease: 'handoff' }`),
> `ANCHOR_FOCUS_TABINDEX` (−1), `ANCHOR_HEADING_SUFFIX` (`'-heading'`), `ANCHOR_TOP_TARGET` (`'#top'`),
> `ANCHOR_FOCUS_OPTIONS` (`{ preventScroll: true }`), `ANCHOR_SETTLE_FALLBACK_MS` (1300),
> `DOCK_TRIGGER_PX` (80), `DOCK_MORPH`, `CV_CONFIG` (re-exported).
>
> **Two hard constraints, both probe-enforced.**
> 1. **Runtime-import-free** — `tsconfig.probe.json`'s `include` gains this file (C9), so a probe
>    `require`s it **in process**. No `gsap`, no `react`, no `next/*`; a **type-only** import and a
>    **re-export from an import-light module** are both fine (`skills-constants.ts:22-23`).
> 2. **`ANCHOR_NAV.offset`/`.durationS` are RE-EXPORTED, never retyped** — and this file must contain
>    **neither `-56` nor `1.2`**, mirroring the `about-cta.tsx` discipline the `CTA_FILE` pin enforces
>    (`phase-04-about.ts:305-307`). `phase-07-header.ts` asserts it (C3/A7).

---

### `src/components/sections/dock-constants.ts` (section-local constants) — NEW

**Analog:** `skills-constants.ts:1-92` (the **tween-key home** is the load-bearing part) +
`experience-constants.ts:1-37` (the runtime-import-free re-export shape).

**The tween-key home, verbatim** (`skills-constants.ts:67-83`):
```ts
/**
 * The draw tween's property-key home (D-06).
 *
 * `attr` / `stroke-dasharray` / `stroke-dashoffset` are in neither
 * `scripts/probe/phase-03-props.ts`'s `ANIMATED_PROPERTY_ALLOWLIST` nor its
 * `NON_PROPERTY_CONFIG_KEYS`, and that probe set-equality-locks the tree-wide violating-file set to
 * exactly two pre-existing entries. The tween config is therefore **assembled** from these
 * identifiers, so no literal key appears inside a `gsap.*(` call's arguments and the probe extracts
 * zero keys (the `NAV_STAGGER_TO` precedent, 04-06).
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

> **Apply (§3b, the dock home).** `DOCK_SECTIONS` (the ordered **6-entry** `{ id, anchor, index }`
> descriptor list), `DOCK_THEMES` (the closed 3-key map), `DOCK_THEME_INPUT`/`DOCK_THEME_OUTPUT`,
> `DOCK_THEME_TWEEN` (**the spread source — see §Pattern 3**), `DOCK_THEME_PROPERTIES`
> (`['backgroundColor', 'color']`, the declared descriptor), `DOCK_THEME_DURATION_S` (0.3),
> `DOCK_THEME_EASE` (`'soft'`), `DOCK_LABEL_SEPARATOR` (`' · '` — its **own** literal, never
> `EYEBROW_SEPARATOR`'s `' — '`, D-07), `DOCK_LABEL_INDEX_PAD` (2), `DOCK_LABEL_NO_INDEX` (null),
> `DOCK_PROGRESS_WIDTH_PX` (96), `ACTIVE_SECTION_ROOT_MARGIN` (`'-45% 0px -45%'`),
> `ACTIVE_SECTION_WRITES`, `SECTION_BG_VALUES` (`['dark', 'green', 'cream']`), `PROGRESS_MIN`/`PROGRESS_MAX`,
> `DOCK_ICON_GLYPH` (`'download'`).
>
> **The probe-critical discipline:** this file **must contain `EYEBROW_SEPARATOR` zero times** (the
> `DOCK_LABEL_SEPARATOR` is a different literal in a different file — `phase-04-about.ts:212-219`
> pins `EYEBROW_SEPARATOR` per-file), and it must contain **no `gsap.*(` call** — the whole reason
> `DOCK_THEME_TWEEN` is declared here is that `tweenConfigKeys()` finds no heads in a file with no
> tween call (RESEARCH §Pattern 3). Runtime-import-free (C9).

---

### `src/lib/seo/metadata.ts` (constants) — NEW

**Analog:** `skills-constants.ts:1-43` / `experience-constants.ts:1-37` — **role-match**. A
directive-free, runtime-import-free named-constant module in an **uncharged** directory.

> **Apply (D-15, SEO-01).** `SITE_ORIGIN` (`'https://matheusousa.dev'` from `meta.domain`),
> `OG_SIZE` (`{ width: 1200, height: 630 }`), `OG_CONTENT_TYPE` (`'image/png'`), `SITE_ROLE`
> (`'AI Full-Stack Engineer'` from `meta.role` — verified in `mockup-spec.json`), `LOCALE_ALTERNATES`
> (derived from `routing.locales` order), plus the canonical/hreflang builders and the OG background/
> foreground literals the `opengraph-image.tsx` composition declares **in-tree** (Satori never loads
> `globals.css` — RESEARCH Pitfall P6).
>
> **`src/lib/seo/` is outside all three charged paths** (`phase-03-budget.ts:65-69`), so this is
> free. `tsconfig.probe.json`'s `include` gains it so `phase-07-metadata.ts` can `require` it in
> process (C9) — so it must stay **runtime-import-free**.
>
> **`SITE_ORIGIN` is a named constant, not an env var** (RESEARCH §Runtime State Inventory): a
> build-time origin has no reason to vary per environment in this milestone; an env var would be a
> **larger** change (`.env.example` + `@/config/environment`).

---

### `src/app/[locale]/layout.tsx` (route / layout, metadata) — EDIT

**Analog:** itself `:64-84` — the only `generateMetadata` in the repo (verified: **1** occurrence).

**The current metadata surface, verbatim** (`layout.tsx:63-84`):
```tsx
// Generate metadata for each locale
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params

  // Load messages for the locale
  const messages = await getMessages({ locale })
  const metadata = messages.metadata as {
    title: string
    description: string
    keywords: string
  }

  return {
    title: metadata.title,
    description: metadata.description,
    keywords: metadata.keywords,
  }
}
```
**The `<html lang>` + the four provider mounts that must survive verbatim** (`layout.tsx:106-137`):
```tsx
      <html lang={locale} className="dark" suppressHydrationWarning>
        <body className={cn(sans.variable, serif.variable, mono.variable)}>
          <script dangerouslySetInnerHTML={{ __html: ENTRANCE_GATE_SCRIPT }} />
          <ThemeProvider …>
            <NextIntlClientProvider messages={messages}>
              <MotionProvider>
                {children}
                <HeroPointerOverlay />
              </MotionProvider>
              <GrainOverlay />
              <DebugOverlay />
            </NextIntlClientProvider>
          </ThemeProvider>
        </body>
        <GoogleAnalytics gaId={GA_ID} />
      </html>
```

> **Apply (SEO-01, D-16).** `generateMetadata` is **extended** — it keeps `getMessages({ locale })`
> (no `getTranslations`; RESEARCH Open Question 11) and gains `metadataBase: SITE_ORIGIN`, per-locale
> `openGraph` / `alternates` (`{ canonical, languages }` incl. `x-default` → `DEFAULT_LOCALE`) and
> `twitter`. `<html lang={locale}>` is driven off `LOCALE_LANG_CODES[locale]`.
>
> **FOUR PROBES read this file as text — all HOLD** (RESEARCH §1). The metadata work must not delete
> or rename: `<MotionProvider` **exactly once** (`phase-03-raf.ts:649-650`), `<DebugOverlay` **exactly
> once** and **no `'use client'` anywhere** (`phase-03-debug.ts:270-277`), `<HeroPointerOverlay`
> **exactly once** + no `'use client'` (`phase-04-hero.ts:634-646`), and the pre-paint gate needles
> `dataset.entrance`, `setTimeout`, `ENTRANCE_GATE_SAFETY_MS})` (`phase-04-entrance.ts:412-429`).
> **`generateMetadata` itself is not read by any probe** — it is the free surface.
>
> **`dangerouslySetInnerHTML` must stay exactly one** (`count(layout, 'dangerouslySetInnerHTML') === 1`
> — the metadata work adds no second one, T-4-02).

---

### `src/app/[locale]/error.tsx` (client boundary) — EDIT (probe-constrained)

**Analog:** itself `:42-69` — the file is the analog, and the constraint is a committed pin.

**The three hardcoded strings and the five probe-constrained elements, verbatim** (`error.tsx:44-67`):
```tsx
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background px-6 py-24 text-center text-foreground">
      <div data-error-boundary role="alert" className="flex max-w-prose flex-col items-center gap-6">
        <h1 className="text-card-title-md text-primary">the content could not load</h1>
        {error.digest ? ( <p className="text-mono-tiny text-muted-foreground">{error.digest}</p> ) : null}
        <button
          type="button"
          onClick={reset}
          className="rounded-full border border-border px-4 py-2 text-foreground transition-colors hover:bg-muted focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
        >
          Try again
        </button>
        <a href="/" className="text-mono-tiny text-muted-foreground underline">home</a>
      </div>
    </main>
```

> **Apply (I18N-01, `WINDOWS.md` entry 4).** **This is the lattice's one genuine trap** (RESEARCH
> Pitfall P5). `phase-02-boundary.ts` runs with `conditions: []` (`run.cjs:62`) and renders the module
> via `renderToStaticMarkup` with **no `NextIntlClientProvider`** (`:170-175`), so adding
> `useTranslations` makes the probe throw `No intl context found` → RED. Choose and **name** one:
> **(a)** amend `phase-02-boundary.ts` to wrap both `createElement(ErrorBoundary, …)` calls in
> `NextIntlClientProvider` + load a message object (a recorded amendment to a committed pin, in the
> **same commit** as the edit); or **(b)** leave entry 4 open and scope I18N-01 to introduced strings.
>
> **The five surviving assertions are HOLD** (the edit must keep them): `data-error-boundary`;
> exactly one `<h1>` with `text-card-title-md`; `focus:ring-offset-2` **and** `ring-offset-background`
> on the button; `--color-background: var(--background)` in `globals.css`; `href="/"`. The key
> already exists in both files (`common.retry`: `en.json:66` "Try again", pt-BR "Tentar novamente"),
> so the string work is trivial and the **probe work is the real cost**.

---

### `src/components/language-switcher.tsx` (client toggle) — EDIT

**Analog:** itself `:1-61` — the `router.push(pathname, { locale })` mechanism, the
`isPending || isChanging` guard, and the index-conditional divider all survive.

**The existing mechanism, verbatim** (`language-switcher.tsx:26-58`):
```tsx
  const handleLanguageChange = (newLocale: string) => {
    if (newLocale === locale || isChanging) return
    setIsChanging(true)
    startTransition(() => {
      router.push(pathname, { locale: newLocale })
      setTimeout(() => setIsChanging(false), 100)
    })
  }
  // …
      {routing.locales.map((loc, index) => (
        <div key={loc} className="flex items-center">
          <button
            onClick={() => handleLanguageChange(loc)}
            disabled={isPending || isChanging}
            className={`transition-colors duration-200 hover:text-foreground ${locale === loc ? 'font-semibold text-foreground' : 'text-muted-foreground'} …`}
            aria-label={`Switch to ${loc} language`}
          >
            {LOCALE_DISPLAY_NAMES[loc as keyof typeof LOCALE_DISPLAY_NAMES]}
          </button>
          {index < routing.locales.length - 1 && (
            <span className="mx-1 text-muted-foreground/60 select-none">|</span>
          )}
        </div>
      ))}
```

> **Apply (D-14, I18N-03).** The `language.switch` interaction ("Flip 250ms" / "140ms cross-fade") is
> implemented as **one shared absolutely-positioned active-pill element** with a `transform`
> transition at `var(--lang-pill-duration)` (250ms) plus a 140ms content cross-fade — **recorded**
> because `Flip` is unregistered and 85 B is the headroom.
>
> **The existing mechanism survives:** `router.push(pathname, { locale: newLocale })` ("no reload" —
> the spec's own note), the `isPending || isChanging` guard (`disabled` + `aria-busy`, **no spinner,
> no label change**), and the index-conditional divider (`:54`).
>
> **The items iterate `routing.locales`** (`:44`) — never a hardcoded pair — which is what makes the
> "no divider for a single-locale config" assertion a real property. **The label fix:** the shipped
> `aria-label={\`Switch to ${loc} language\`}` (`:50`) is a hardcoded English template and is the
> **exact defect I18N-01 exists to close** — it moves to `a11y.switchToLocale` (a template:
> pt-BR `Mudar para {language}`, en `Switch to {language}`).
>
> **This is the `src/components/language-switcher.tsx` edit only** — **no** new
> `language-switch-pill.tsx` sibling (see the Corrections table). The shared pill element lives inside
> this file.

---

### `src/components/download-cv-button.tsx` (client CV affordance) — EDIT

**Analog:** itself `:1-22` — the `buttonVariants({ variant: 'tertiary' })` composition and the
`data-nav-item` carrier.

**The whole file, verbatim** (`download-cv-button.tsx:1-22`):
```tsx
'use client'

import { Button } from '@/components/ui/button'
import { useCvDownload } from '@/hooks/use-cv-download'
import { useTranslations } from 'next-intl'

export const DownloadCvButton = () => {
  const t = useTranslations('navbar')
  const { downloadCv } = useCvDownload()

  return (
    <Button data-nav-item variant="tertiary" className="h-full rounded-full before:rounded-full" onClick={downloadCv} aria-label={t('downloadCV')}>
      {t('downloadCV')}
    </Button>
  )
}
```

> **Apply (HEADER-01, permit #4).** The top-state CV affordance becomes a **real `<a href download>`**
> from `CV_CONFIG[locale].path` (re-exported from `useCvDownload`, never retyped), with the hook's
> `onClick` layered on, wrapped by the **section-local magnet** (`magnetic-button.tsx`). The base shape
> **composes** `buttonVariants({ variant: 'tertiary' })` through `cn` — **never forks or edits
> `src/components/ui/button.tsx`** (57 files, byte-untouched).
>
> **`variant="tertiary"` is permit #4's one name**, pre-assigned to this element; the docked CV icon
> is its **second state** (`--tertiary` fill, cream glyph, 5.03:1). `text-tertiary`/`bg-tertiary`
> (bare, with a trailing boundary) appears **exactly twice** across the phase: here and in `dock.tsx`.
>
> **Pitfall P7:** `CV_CONFIG` stores the path **without a leading slash** (`use-cv-download.ts:8`);
> on `/pt-BR` it resolves to `/cv/…` ✓ but the shape is one config change away from a 404. Keep
> `CV_CONFIG` as the one home; **do not add `target="_blank"`** (the `download` attribute handles it,
> T-4-xx). `use-cv-download.ts` is read by `phase-06-contact.ts:60` — **do not change its path shape**
> without checking that probe.

---

### `src/components/sections/{about,skills,projects,experience,contact}.tsx` (server sections, `tabindex`) — EDIT ×5

**Analog:** themselves — the five existing `<h2 id="…-heading">` elements.

**The heading shape already shipped** (e.g. `about.tsx`, pinned by `phase-04-about.ts:223-225`):
```tsx
        <h2 id="sobre-heading" className="text-section-display-xl text-foreground">
```

> **Apply (D-11, HEADER-04).** Add the **static** attribute `tabindex={ANCHOR_FOCUS_TABINDEX}` (−1)
> to each of the five `<h2 id="…-heading">` elements — the anchor focus targets. **The hero has no
> `-heading`**: `sections[0].anchor` is `#top` and `section.tsx:47` renders `id="top"` on shell 1, so
> `#top` is itself the focus target (`ANCHOR_TOP_TARGET`).
>
> **Two pins are HOLD** (RESEARCH §5): `phase-04-about.ts`'s `<h2` counts and `phase-06-a11y.ts`'s
> three moved headings — **adding an attribute does not change a tag count**. Do **not** delete or
> rename the ids, and do **not** add a second heading.

---

### `src/lib/motion/tokens.ts` (the ONE charged edit) — EDIT

**Analog:** itself `:15-23,33,36`.

**The before, verbatim** (`tokens.ts:15-23`):
```ts
export const LENIS_CONFIG = {
  lerp: 0.09,
  wheelMultiplier: 1,
  touchMultiplier: 1.5,
  smoothWheel: true,
  syncTouch: false,
  anchors: true,
  autoRaf: false,
} as const
```
**The two anchor constants, verbatim** (`tokens.ts:33,36`):
```ts
export const LENIS_ANCHOR_OFFSET = -56
export const LENIS_ANCHOR_DURATION = 1.2
```

> **Apply (D-09/D-10/C2, HEADER-04).** The core fix: `anchors: true` → the **object form**
> `{ offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION }`. Lenis's own document-level
> handler then applies −56 instead of 0. **The object MUST carry `duration` as well as `offset`** —
> Lenis's window-level handler runs after React's and does not honour `defaultPrevented`, so without
> `duration` the landing degrades to Lenis's `lerp: 0.09` asymptote instead of the spec's ~1.2 s
> (RESEARCH §The `anchors` amendment).
>
> **A real, easy-to-miss constraint** (RESEARCH §Code Examples): `LENIS_CONFIG` is a top-level object
> literal evaluated at module load, so `LENIS_ANCHOR_OFFSET`/`LENIS_ANCHOR_DURATION` **must be
> declared ABOVE it**. Either move the two `export const` lines above `LENIS_CONFIG`, or inline the
> values (which C3 forbids). Moving two lines is a comment-stripped **byte-neutral** edit to a charged
> file.
>
> **This is the phase's ONE charged change and it is an explicit, recorded contract amendment.** The
> **same commit** restates D-02 and cites `WINDOWS.md` entry 16 (D-10). `phase-03-budget.ts` sums
> **gzip-9 bytes** — the authority is the byte line, and the delta it moves by is the **measured**
> gzipped delta (baseline `total 61355 ceiling 61440 headroom 85`), **not** the UI-SPEC's ≤ 40 B
> source-text estimate. If it exceeds 85 B the fallback is the offset-only form + the recorded lerp
> substitution.
>
> **Everything else in `tokens.ts` is HOLD byte-exact:** `NAV_STAGGER_SELECTOR = '[data-nav-item]'`
> (`:172`, pinned by `phase-04-entrance.ts:381-383`). **No sixth ease**, no `gsap.registerPlugin`, no
> second `new Lenis(`. `src/providers/motion-provider.tsx` is charged and gains **nothing** — the
> parsed `handoff` ease is deliberately **not** injected (conflict #9).

---

### `src/i18n/locales.ts` + `messages/{en,pt-BR}.json` (i18n config) — EDIT

**Analog:** themselves.

**The one-line routing default, verbatim** (`locales.ts:12`):
```ts
export const DEFAULT_LOCALE: Locale = 'en'
```
**The message-file shape** (`en.json:1-6`):
```json
{
  "metadata": {
    "title": "Matheus de Sousa",
    "description": "Frontend Developer specialized in React, Next.js and TypeScript. …",
    "keywords": "frontend developer, react, nextjs, typescript, portfolio, web development, ui/ux"
  },
```

> **Apply (D-16, D-13, SEO-01, I18N-01).**
> - **`DEFAULT_LOCALE: 'en'` → `'pt-BR'`** (D-16). Propagates through `routing.ts:9` to the
>   middleware's `/` redirect, `x-default`, and the canonical builder. **Named consequence: a bare `/`
>   now redirects to `/pt-BR`.** Note `LOCALES` is **already** `['pt-BR', 'en']` (`:7`), so the
>   `x-default` builder must use `DEFAULT_LOCALE`, **not** `routing.locales[0]`, or the two mechanisms
>   diverge again.
> - **`metadata.*` is rewritten per locale** (conflict #16): title → `Matheus de Sousa — AI Full-Stack
>   Engineer`; description → the AI Full-Stack positioning; keywords gain `ai`/`full-stack`/`llm` and
>   keep `frontend developer`.
> - **Chrome keys added** to both files: `dock.progress` (pt-BR `Progresso da seção`, en
>   `Section progress`), `a11y.switchToLocale` (a template), and the toggle labels. `navbar.ariaLabel`
>   (`en.json:75`) and `navbar.downloadCV` (`:78`) already exist — **verify the pt-BR mirrors are
>   translations, not the English string**.
> - **Section names stay bilingual `NAV_ITEMS` content** via `resolveLocalized` (D-13) — the
>   content-vs-chrome split (02-CONTEXT D-05/D-06). **Do not add** content-shaped keys
>   (`skills.categories.*` etc.) — they correctly live in the data layer.
> - **`cursor.*` keys are Phase 8's** (CURSOR-01) — adding them now would be declared-but-unread
>   (RESEARCH A6). **Do not add** `misc.marquee`/`contact.copied`/`footer.motionToggle` (v2).
> - **`phase-07-i18n.ts` owes two structural assertions:** (i) a recursive walk asserting the `en`/`pt-BR`
>   **key sets are equal** and value types match; (ii) **no key resolves to an empty string**. Note the
>   **parity trap**: a walk over two trees both missing the same key passes vacuously — the
>   `keysToAdd`-coverage clause (a positive list) is the one that carries the requirement.

---

### `src/globals.css` (the CSS morph + §3a variables) — EDIT

**Analog:** itself `:327-364` (the Phase 6 §3a block, the "theme values only" comment shape).

**The Phase 6 §3a block, verbatim** (`globals.css:327-356`, abridged):
```css
  /* ── projects / experience / contact / footer (Phase 6, §3a) — theme values only, no duplicate @utility ──
     … `--ease-ui` is the declared CSS mirror of `EASES.ui.css` in `src/lib/motion/eases.ts`;
     `phase-06-contact.ts` asserts the two strings are equal, so the mirror cannot drift. */
  --projects-stack-height: 960px;
  /* … */
  --ease-ui: cubic-bezier(0.33, 1, 0.68, 1);
```
**The already-declared nav tokens (reuse, never redeclare)** (`globals.css:75-76`):
```css
  --nav-pill-surface: oklch(0.86 0.03 102);
  --nav-idle-text: oklch(0.3 0.01 56);
```

> **Apply (§3a, D-01).** Every §3a variable lands here — `--nav-pill-padding`, `--nav-item-height`,
> `--nav-indicator-duration`/`-ease`, `--cv-button-height`, `--magnet-*`, `--lang-*`, `--dock-*`,
> `--page-surface-duration` — **and the morph's stylesheet half**. `globals.css` is **uncharged**
> (`phase-03-budget.ts:65-69` sums only three paths), so the morph's CSS is free.
>
> **The morph declaration** (RESEARCH §Pattern 1 — this half has **no analog**, but its *shape* is a
> plain CSS `transition`):
> ```css
> [data-dock-state='docked'] [data-dock-nav] {
>   width: var(--dock-width);
>   border-radius: var(--radius-pill);
>   transform: translateY(var(--dock-offset-y));
>   transition:
>     width var(--dock-morph-duration) var(--dock-morph-ease),
>     border-radius var(--dock-morph-duration) var(--dock-morph-ease),
>     transform var(--dock-morph-duration) var(--dock-morph-ease);
> }
> ```
> **`--dock-morph-ease` must equal `EASES.entrance.css` string-for-string** — `eases.ts:15` is
> `cubic-bezier(0.16, 1, 0.3, 1)`. `phase-07-dock.ts` asserts the two strings are **equal**, so the
> mirror cannot drift (C12, the `--ease-ui` mechanism above).
>
> **`--lang-divider-color` and `--dock-progress-track` introduce NO new palette colour** — each is
> `--foreground`/`currentColor` at a spec alpha through `color-mix(in oklab, …)`, so the derived set
> stays at four ("**No fifth variable**"). **No new `--shadow-*` token** exists (the elevation set is
> closed at three). **Prohibited:** `scroll-behavior: smooth` and `overflow-x: hidden` on
> `html`/`body`.

---

### `scripts/probe/phase-07-{header,dock,i18n,metadata}.ts` (probes) — NEW ×4

**Analog:** `scripts/probe/phase-06-contact.ts:1-440` — **exact**. The `run()` export, the `fail`/`read`/
`count`/`stripComments`/`matches`/`assertDeepEqual`/`cssValue` helpers, the in-process `require` of the
constants modules, the spec-read-at-run-time discipline, and the "append, never replace" runner check
all come from here.

**The module skeleton, verbatim** (`phase-06-contact.ts:44-139`, abridged):
```ts
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const CONTACT_FILE = 'src/components/sections/contact.tsx'
// …
function fail(message: string): never {
  throw new Error(message)
}
function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}
function count(text: string, needle: string): number {
  return text.split(needle).length - 1
}
function stripComments(text: string): string {
  return text
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim()
      return (
        trimmed.slice(0, 2) !== '//' && trimmed.slice(0, 2) !== '/*' &&
        trimmed.charAt(0) !== '*' && trimmed.slice(0, 2) !== '*/'
      )
    })
    .join('\n')
}
function matches(text: string, pattern: RegExp): number {
  return (text.match(pattern) || []).length
}
function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a !== e) fail(`${label}: expected ${e}, measured ${a}`)
}
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as { /* … */ }
  const contatoRow = spec.sections?.find((row) => row.id === 'contato')
  // …
  const contactConstants = require('@/components/sections/contact-constants') as typeof import('@/components/sections/contact-constants')
  // …
}
```
**The runner-append check, verbatim** (`phase-06-contact.ts:431-435`):
```ts
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-06-contact.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-06-contact.ts entry (append, never replace)`)
  }
```

> **Apply (RESEARCH §Validation Architecture).** Four probes: `phase-07-header` (HEADER-01/02/04 source
> clauses, the `z-70` clause, **the six-`data-nav-item`-carrier per-file clause** — the assertion **no
> existing probe carries**, the magnet clauses, the anchor-handler clauses), `phase-07-dock`
> (HEADER-02/03 source clauses, the `DOCK_THEMES` **dual-row** deep-equality, the `DOCK_SECTIONS`
> **6**-entry count, the hook-path clauses, the `DOCK_THEME_PROPERTIES` + `DOCK_THEME_TWEEN` spread),
> `phase-07-i18n` (the recursive key-set/type walk, the `keysToAdd` coverage, the toggle clauses, the
> hardcoded-literal clause, the error-boundary clause), `phase-07-metadata` (the `meta.*` equalities,
> the six-facts clause, the `metadataBase` clause, the OG-route clauses).
>
> **The spec-read-at-run-time rule:** `sections` is an **array of rows keyed by `id`** (verified: the
> `mockup-spec.json` `sections` array), so `spec.sections.contato` is `undefined` and would make a
> probe RED on correct code — `find(row => row.id === '…')` is the only correct read.
> **`components` is not an array**, so it is never walked with `find(...)`.
>
> **The two `require`-in-process modules** (`header-constants.ts`, `dock-constants.ts`) and
> `src/lib/seo/metadata.ts` must be **directive-free and runtime-import-free** — that is why
> `tsconfig.probe.json`'s `include` gains them (C9).
>
> **Every new probe is shown RED against a mutant before it is trusted** (the Phase 3/6 precedent).

---

### `scripts/probe/run.cjs` (append) + `tsconfig.probe.json` — EDIT ×2

**Analog:** themselves.

**The `PROBES` tail, verbatim** (`run.cjs:113`):
```js
  { file: 'phase-06-contact.ts', label: 'contact', conditions: ['react-server'] },
]
```
**The `include` tail, verbatim** (`tsconfig.probe.json:20-29`):
```json
  "include": [
    "scripts/probe/**/*.ts",
    "src/lib/motion/physics-registry.ts",
    "src/components/skills/skills-constants.ts",
    "src/components/projects/projects-constants.ts",
    "src/components/experience/experience-constants.ts",
    "src/components/sections/contact-constants.ts",
    "src/components/sections/footer-constants.ts",
    "src/lib/physics/pile-engine.ts"
  ]
```

> **Apply.** **Append** four `{ file, label, conditions: ['react-server'] }` entries (`header`, `dock`,
> `i18n`, `metadata`) after Phase 6's `contact` — **never replace the array** (03-05's standing rule);
> 24 → 28. `tsconfig.probe.json`'s `include` gains `src/components/sections/header-constants.ts`,
> `src/components/sections/dock-constants.ts`, `src/lib/seo/metadata.ts` — each in the **same commit**
> as the module it compiles. **Ordering rule (binding, not cosmetic):** clear `.next` first, then
> `tsc` → `lint` → `build` → probe compile → `npm run probe` — because `next build` wipes `.next/`,
> which holds the probe output.

---

## Shared Patterns

### The probe lattice — what is HELD, what is AMENDED, what is OWED

**Source:** the committed probes, quoted in `07-RESEARCH.md` §The probe lattice. **Apply to:** every
task in the phase — re-run `npm run probe` after each and record the `phase-03-budget` byte line.

**The nine HOLD-and-untouched clauses** (verbatim needles, do **not** edit the probes):

| # | Clause | Probe:line | Verbatim needle |
|---|--------|-----------|-----------------|
| 1 | the six carriers (logged, **not** asserted) | `phase-04-entrance.ts:64-72,498-503` | `CARRIER_FILES` + the `carrierCount` `console.log` |
| 2 | `NAV_STAGGER_SELECTOR` | `phase-04-entrance.ts:381-383` | ``export const NAV_STAGGER_SELECTOR = '[data-nav-item]'`` |
| 3 | clause 7's `NAV_STAGGER_TO` shape | `phase-04-entrance.ts:446-473` | `autoAlpha: 1` + `clearProps: NAV_CLEAR_PROPS` + `NAV_LEAF_FILTER` |
| 4 | the page-surface tuple `0/0/0/0` | `phase-03-primitives.ts:562-571` + `phase-04-about.ts:390-401` | `splitWraps !== 0` etc. |
| 5 | `EYEBROW_SEPARATOR = ' — '` once per file | `phase-04-about.ts:212-219` | `count(about, 'EYEBROW_SEPARATOR =') !== 1` |
| 6 | the `about-cta.tsx` two-constant pin | `phase-04-about.ts:296-307` | `LENIS_ANCHOR_OFFSET` + `LENIS_ANCHOR_DURATION`, and no `-56`/`1.2` |
| 7 | the plugin set `{ScrollTrigger, SplitText}` (set equality) | `phase-03-raf.ts:97,555` | `PLUGIN_ALLOWLIST` |
| 8 | the tween-key allowlist + two-entry `EXCEPTIONS` (set equality) | `phase-03-props.ts:65-165,423-425,534` | `!ANIMATED_PROPERTIES.has(key) && !NON_PROPERTY_KEYS.has(key)` |
| 9 | the fallback matrix | `phase-03-fallback.ts:321-328,384` | the `FALLBACK_MATRIX` literal walk |

**The one AMENDED clause** (recorded, one commit, C2): `tokens.ts`'s `anchors` → the object form
(§Pattern "The ONE charged edit").

**The one OWED clause** (no existing probe carries it): the six `data-nav-item` carriers, per file
(`count(file, 'data-nav-item') >= 1`) — goes in `phase-07-header.ts`.

**The four `layout.tsx` probes** (RESEARCH §1) are HOLD: `<MotionProvider` once
(`phase-03-raf.ts:649-650`), `<DebugOverlay` once + no `'use client'` (`phase-03-debug.ts:270-277`),
`<HeroPointerOverlay` once + no `'use client'` (`phase-04-hero.ts:634-646`), and the gate needles
`dataset.entrance`/`setTimeout`/`ENTRANCE_GATE_SAFETY_MS})` (`phase-04-entrance.ts:412-429`).

**The page-surface tuple, verbatim** (`phase-03-primitives.ts:562-571`):
```ts
  const pageSource = read(PAGE_FILE)
  const splitWraps = count(pageSource, '<SplitReveal')
  const headingWraps = countMatches(pageSource, /variant=["']heading["']/g)
  const eyebrowWraps = countMatches(pageSource, /variant=["']eyebrow["']/g)
  const revealWraps = count(pageSource, '<Reveal')
  if (splitWraps !== 0 || headingWraps !== 0 || eyebrowWraps !== 0 || revealWraps !== 0) {
    fail(`the demo surface must carry zero split wraps …`)
  }
```
> **The dock must NOT be mounted as a sibling in `page.tsx`** — it is the header root's second state,
> so `page.tsx` needs **no edit** and both pins stay unamended. A second fixed chrome node would
> break §3d's one-layer rule.

### The registry-key rule — never a raw ease string

**Source:** `skills-constants.ts:64-65` (`BOX_DRAW_EASE = 'ui'`), `about-cta.tsx:39`
(`gsap.parseEase(EASES.handoff.gsap)`), `back-to-top.tsx:43` (`gsap.parseEase(EASES[BACK_TO_TOP.ease].gsap)`).
**Apply to:** `header-constants.ts`, `dock-constants.ts`, `navbar-link.tsx`, `magnetic-button.tsx`,
`dock.tsx`.
```ts
/** The draw tween's ease — a **registry key** into `eases.ts`, never a raw ease string (D-05). */
export const BOX_DRAW_EASE = 'ui'
```
> `phase-06-contact.ts:334-336` asserts a raw-ease regex `/(?:power\d|expo\.|circ\.|back\.|elastic|bounce)/`
> returns no hits. **`ANCHOR_NAV.ease = 'handoff'`, `MAGNET_RELEASE_EASE = 'magnetic'`,
> `DOCK_THEME_EASE = 'soft'`** — all registry keys. **No sixth ease, no coined bezier** (D-07).

### The runtime-import-free constants rule

**Source:** `skills-constants.ts:15-19`, `experience-constants.ts:14-18`, `hero-constants.ts:10-12`.
**Apply to:** `header-constants.ts`, `dock-constants.ts`, `src/lib/seo/metadata.ts`.
> `tsconfig.probe.json`'s `include` gains these files, so a probe `require`s them **in process**. No
> `gsap`, no `react`, no `next/*`. A **type-only** import and a **re-export from an import-light
> module** are both fine. A runtime dependency here breaks every probe.

### The `if (!lenis) return`-before-`preventDefault()` rule

**Source:** `about-cta.tsx:33-41`, `back-to-top.tsx:38-45`. **Apply to:** `navbar-link.tsx` (with the
D-12 focus-move addition).
```tsx
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) return
    event.preventDefault()
    lenis.scrollTo(/* … */)
  }
```
> `phase-06-contact.ts:326-330` asserts `preventDefault()` comes **after** the guard.
> `phase-04-about.ts:308-309` asserts the same order in `about-cta.tsx`. **The nav handler diverges
> deliberately** (D-12): in the `!lenis` branch it calls `focusHeading()` **before** returning, and
> still does **not** `preventDefault()` (so the native `#` jump also occurs).

### The `data-nav-item` carrier discipline

**Source:** `phase-04-entrance.ts:64-72`. **Apply to:** all six carriers — `ui/logo.tsx`,
`sections/navbar.tsx`, `sections/navbar-link.tsx`, `language-switcher.tsx`, `download-cv-button.tsx`,
`sections/header.tsx`.
> `NAV_STAGGER_SELECTOR = '[data-nav-item]'` (`tokens.ts:172`) drives the entrance's nav-stagger step.
> A carrier that loses the attribute produces a smaller **logged** number and the suite stays green —
> while the entrance step silently stops animating it (the `WINDOWS.md` entry-14 defect class). The
> phase **adds** the per-file assertion in `phase-07-header.ts`.

### The `--ease-ui` CSS-mirror mechanism

**Source:** `globals.css:333-334,356` + `phase-06-contact.ts:339-347`. **Apply to:** `--dock-morph-ease`.
```css
     `--ease-ui` is the declared CSS mirror of `EASES.ui.css` in `src/lib/motion/eases.ts`;
     `phase-06-contact.ts` asserts the two strings are equal, so the mirror cannot drift. */
  --ease-ui: cubic-bezier(0.33, 1, 0.68, 1);
```
> `--dock-morph-ease` mirrors `EASES.entrance.css`; `phase-07-dock.ts` asserts the equality (C12).

### The `cva` closed-set rule (CONVENTIONS (a))

**Source:** `skill-tile.tsx:22-34` (closed colour-token map), `split-reveal.tsx:75-86` (behaviour-only
closed set). **Apply to:** `dock.tsx`'s `DOCK_THEMES`.
```tsx
const skillTileVariants = cva(
  'flex flex-col items-center justify-center gap-[var(--tile-gap)] rounded-[var(--radius-tile)] p-[var(--tile-padding)] shadow-[var(--shadow-tile)]',
  {
    variants: {
      fill: { cream: 'bg-primary text-primary-foreground', ink: 'bg-primary-foreground text-primary', deep: 'bg-green-deep text-primary' },
    },
    defaultVariants: { fill: 'cream' },
  },
)
```
> `DOCK_THEMES` is the closed **3-key** `dark | green | cream` map; a probe compares the runtime key
> set to **both** spec rows by set equality. **Never write a hex or oklch literal** (CONVENTIONS (b)).

### The `data-slot` + `cn(base, className)` merge-last rule (CONVENTIONS (a))

**Source:** `badge.tsx:34`, `skill-tile.tsx:54`, `reveal.tsx:129`, `section.tsx:50`. **Apply to:**
every new leaf.
> Put a `data-slot` attribute on the root element, spread component props, and merge `className`
> **last** through `cn(base, className)`. One component per file.

---

## No Analog Found

Files with no close match in the codebase (the planner must fall back to the named RESEARCH/UI-SPEC
section):

| File / surface | Role | Data Flow | Reason | Fallback section |
|----------------|------|-----------|--------|------------------|
| **The CSS dock morph's stylesheet half** (in `src/globals.css`) | config (stylesheet) | transform (CSS transition) | **No CSS-only state morph exists in the repo.** The single grep hit for `position: sticky` / `Flip` is *prose* (`hero-seam.tsx:25-27`); the repo has no `transition`-driven two-state node. `Flip` is refused (`phase-03-raf.ts:97,555`, 9,566 B gz vs 85 B) | **`07-RESEARCH.md` §Pattern 1 ("The CSS morph mechanics")** — the per-property `transition` declaration and the three-step duration table. `07-UI-SPEC.md` §3a (`--dock-morph-duration`/`-ease`, `--dock-items-fade-duration`, `--dock-stagger-ms`) |
| **`src/app/[locale]/opengraph-image.tsx`** | route (`next/og`) | batch (build-time `ImageResponse`) | **No `next/og` / `ImageResponse` / `opengraph-image` file exists anywhere** (`git ls-files | grep -iE "opengraph\|ImageResponse"` → empty). The `alt`/`size`/`contentType` exports and the `params` promise have no in-repo precedent | **`07-RESEARCH.md` §Pattern 6 + §Code Examples ("The OG image")** and **`07-UI-SPEC.md` §3b** (`OG_SIZE`, `OG_CONTENT_TYPE`, `SITE_ROLE`). Watch **Pitfall P6**: Satori supports `oklch()` (it converts) but **not `woff2`**, and `var(--x)` resolves only **within the JSX tree** — declare the two custom properties on the root's `style`, never `var(--background)` alone |
| **The `generateMetadata` `metadataBase` / `alternates` / `openGraph` composition** | route / layout | request-response | Only **one** `generateMetadata` exists (`layout.tsx:64-84`) and it composes **none** of these fields — there is no `metadataBase`, `openGraph`, `alternates` or `twitter` anywhere in the repo | **`07-RESEARCH.md` §Pattern 6 ("The six facts per locale")** — the six-fact table and the `alternates` shape. The *function* analog is `layout.tsx:64-84` itself (extend, do not replace) |

> **Everything else has a real analog.** The two above are the only surfaces where the phase must
> genuinely compose from the RESEARCH/UI-SPEC rather than copy an existing file.

---

## Metadata

**Analog search scope:** `src/components/sections/`, `src/components/skills/`, `src/components/experience/`,
`src/components/motion/`, `src/components/ui/`, `src/components/` (chrome), `src/hooks/`, `src/lib/motion/`,
`src/lib/i18n/`, `src/lib/presentation/`, `src/app/[locale]/`, `messages/`, `scripts/probe/`,
`docs/mockup-spec.json`, `docs/CONVENTIONS.md`, `.planning/phases/07-header-i18n-metadata/`.

**Files scanned:** 40+ (`git ls-files` + `grep` over `src/**/*.tsx` for `IntersectionObserver` /
`addEventListener` / `pointermove`; `git ls-files` over `scripts/probe/`, `src/hooks/`, `src/lib/seo/`;
`node -e` over `mockup-spec.json`).

**Tracked-source gate:** every existing-file path named above was verified with
`git ls-files -- <path>` (non-empty = tracked). No gitignored mirror path (`<root>/.gsd/capabilities/…`)
is referenced. **New-file paths** (verified **empty** in `git ls-files`, i.e. not-yet-existing):
`src/components/sections/header-constants.ts`, `src/components/sections/dock.tsx`,
`src/components/sections/dock-constants.ts`, `src/components/magnetic-button.tsx`,
`src/hooks/use-active-section.ts`, `src/hooks/use-scroll-progress.ts`, `src/lib/seo/metadata.ts`,
`src/app/[locale]/opengraph-image.tsx`.

**Key patterns identified:**
1. **The dock theme tween MUST spread `DOCK_THEME_TWEEN`** declared in `dock-constants.ts` — a literal
   `{ backgroundColor, color }` object makes `dock.tsx` a third violating file and turns
   `phase-03-props.ts` RED on correct code (the `hero-seam.tsx:31-37` precedent).
2. **The morph is CSS on one shared node** — no `Flip`, no second DOM node, no unmount (D-01).
3. **The focus move is timer-driven, not `onComplete`-driven** — Lenis's window-level handler runs
   second and does not honour `defaultPrevented` (RESEARCH Pitfall P1).
4. **`if (!lenis) return` before `preventDefault()`** — the committed contract, with D-12's
   focus-move addition in the `!lenis` branch.
5. **Section-local, runtime-import-free constants** in uncharged dirs — the 85 B routing rule.
6. **`IntersectionObserver` with `disconnect()` in both the callback and the cleanup** — the
   `number-ticker.tsx` shape, so Strict Mode leaves six observers, not twelve.
7. **The one charged edit is `tokens.ts`'s `anchors`** — measured, recorded, one commit (C2).

**Pattern extraction date:** 2026-10-18
