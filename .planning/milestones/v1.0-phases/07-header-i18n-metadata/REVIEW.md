---
phase: 07-header-i18n-metadata
reviewed: 2026-10-19T00:00:00Z
depth: deep
files_reviewed: 31
files_reviewed_list:
  - src/components/sections/header.tsx
  - src/components/sections/header-constants.ts
  - src/components/sections/navbar.tsx
  - src/components/sections/navbar-link.tsx
  - src/components/sections/dock.tsx
  - src/components/sections/dock-constants.ts
  - src/components/sections/about.tsx
  - src/components/sections/skills.tsx
  - src/components/sections/projects.tsx
  - src/components/sections/experience.tsx
  - src/components/sections/contact.tsx
  - src/components/magnetic-button.tsx
  - src/components/download-cv-button.tsx
  - src/components/language-switcher.tsx
  - src/components/ui/logo.tsx
  - src/hooks/use-active-section.ts
  - src/hooks/use-scroll-progress.ts
  - src/lib/seo/metadata.ts
  - src/lib/presentation/sections.ts
  - src/lib/motion/tokens.ts
  - src/i18n/locales.ts
  - src/app/[locale]/layout.tsx
  - src/app/[locale]/error.tsx
  - src/app/[locale]/opengraph-image.tsx
  - src/globals.css
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-07-header.ts
  - scripts/probe/phase-07-dock.ts
  - scripts/probe/phase-07-i18n.ts
  - scripts/probe/phase-07-metadata.ts
  - scripts/probe/run.cjs
  - tsconfig.probe.json
findings:
  critical: 1
  warning: 5
  info: 6
  total: 12
status: findings
---

# Phase 7: Code Review Report

**Reviewed:** 2026-10-19
**Depth:** deep
**Files Reviewed:** 31 (scope derived from `git diff --name-only 2a0bfd1 HEAD` over `src/`, `scripts/probe/`, `messages/`, `tsconfig.probe.json`, cross-checked against the five `07-0*-SUMMARY.md` file lists)
**Status:** issues_found

## Summary

The architecture this phase claims is genuinely present and I could not falsify it: the header really is one
shared node with four static server values that React never re-writes (verified prop-by-prop — `data-dock-state`,
`data-bg`, `data-dock-theme` and the inline `--p` are all constant across renders, so React's attribute and style
diffing skips them and the imperative writes survive); the dock's four contents are always mounted; the six
observers really do `disconnect()` in both the callback and the cleanup; the scroll writer really is one passive
`window` listener with a crossing guard; the `quickSetter` path really is `scaleX`-only; `DOCK_THEME_TWEEN` really
is spread from a module with no `gsap.*(` call; the anchor handler really does guard `if (!lenis)` before
`preventDefault()`; the anchor ids are resolved through `getElementById` (no `querySelector`, so no selector
injection from data); the CV anchors carry no `target`; and the two committed page-surface pins
(`phase-03-primitives.ts`, `phase-04-about.ts`) are byte-unamended.

What the phase's own probes cannot see is where the defects are. Every finding below sits in a gap between a
probe that asserts a **class string is present** and the runtime that consumes it. The most serious one is
provable from the installed Tailwind build: the nav item hover transitions `transform` while the utilities that
create its motion write `scale` and `translate`, so the required `nav.item.hover` timing never runs and the
reduced-motion override for it is inert. Two of the recorded "residuals" are real defects rather than accepted
stubs (the theme tween's no-op and the CV affordance's typography), and one is a probe-blind regression
(`before:rounded-full` was dropped).

## Critical Issues

### CR-01: The nav item hover transitions `transform`, but Tailwind v4 animates `scale`/`translate` — the 220ms hover never runs and its reduced-motion override is inert

**File:** `src/components/sections/navbar-link.tsx:150` (label), `src/components/sections/navbar-link.tsx:160` (underline), `src/globals.css:524-531`

**Issue:** Both hover motions are declared to transition `transform`:

```tsx
// line 150 — the label lift
'relative [transition:transform_var(--nav-item-hover-duration)_var(--ease-ui)] md:group-hover:translate-y-[var(--nav-label-lift)]'
// line 160 — the underline reveal
'... origin-left scale-x-0 ... [transition:transform_var(--nav-item-hover-duration)_var(--ease-ui)] md:group-hover:scale-x-100'
```

In the installed Tailwind build (`node_modules/tailwindcss/dist/lib.js`, read directly) `translate-*` emits
`--tw-translate-y` + `translate: var(--tw-translate-x) var(--tw-translate-y)`, and `scale-x-*` emits
`--tw-scale-x` + `scale: var(--tw-scale-x) var(--tw-scale-y)`. **Neither writes the `transform` property**, and
nothing in `src/globals.css` supplies a `transform` fallback for those custom properties (checked). So
`transition-property: transform` matches nothing and both effects snap at 0ms instead of the spec's 220ms with
`--ease-ui` (`microInteractions[nav.item.hover]`; `07-UI-SPEC.md:574`). `nav.item.hover` is one of only three
micro-interactions HEADER-01 ships in this phase.

Second consequence: the reduced-motion override at `src/globals.css:524-531`

```css
[data-nav-underline], [data-nav-label] { transition-duration: var(--micro-hover-duration-reduced) !important; }
[data-nav-underline], [data-nav-label] { transform: none !important; }
```

is inert — there is no `transform` on those elements to null, and the duration override applies to a property
that never changes. `07-UI-SPEC.md:771`'s "the `scaleX` reveal … **dropped**" is therefore not achieved: under
`prefers-reduced-motion: reduce` the underline still reveals on hover, instantly. The code comment at
`src/globals.css:518-523` ("the underline's colour change survives at the reduced duration") is also wrong: the
underline has no colour change at all (`bg-[currentColor]`, its only motion is the scale).

The repo's own working precedent proves the mechanism: the project-card hover (`src/globals.css:543-574`) writes
raw `transform: translateY(...)` / `transform: scale(...)`, which is exactly why its `transition: transform`
works.

**Fix:**
```tsx
// navbar-link.tsx — transition the properties the utilities actually write
'relative [transition:translate_var(--nav-item-hover-duration)_var(--ease-ui)] md:group-hover:translate-y-[var(--nav-label-lift)]'
'... origin-left scale-x-0 [transition:scale_var(--nav-item-hover-duration)_var(--ease-ui)] md:group-hover:scale-x-100'
```
```css
/* globals.css reduce belt — null the properties that carry the motion */
[data-nav-underline], [data-nav-label] {
  transition-duration: var(--micro-hover-duration-reduced) !important;
  translate: none !important;
  scale: none !important;
}
```
Probe blind spot to close with it: `scripts/probe/phase-07-header.ts:663-675` asserts only that the class strings
exist, so this class of defect can never turn the suite RED.

## Warnings

### WR-01: `download-cv-button.tsx` composes `buttonVariants`, which defeats the `text-body-compact` role and drops the `before:rounded-full` compensation

**File:** `src/components/download-cv-button.tsx:53-56` (base at `src/components/ui/button.tsx:8`)

**Issue:** `buttonVariants`' base string carries `text-sm font-medium ... before:absolute before:inset-0 before:rounded-md before:bg-gradient-to-b before:from-white before:to-transparent before:opacity-[0.16]`. Composing it onto the same element as the mandated role class produces three order-dependent conflicts:

1. `font-medium` (500) and `text-body-compact`'s `--type-body-compact-weight: 400` are both single-class
   utilities on one element, so the winner is CSS source order. The rendered residual the phase recorded as
   "conflict #18: the spec's 600 rounds to the role's locked weight" reads **500** — i.e. the button base's
   `font-medium` wins and the role is inert. The recorded rationale is therefore false, and CONVENTIONS (c)
   ("the type roles carry all typographic values") is breached by composition.
2. The base's `before:rounded-md` gradient overlay is no longer compensated. The **previous** code explicitly
   added `before:rounded-full` for exactly this reason (`- <Button ... className="h-full rounded-full
   before:rounded-full">`); the new class list omits it, so a 6px-rounded 16%-white gradient patch paints inside
   a `--radius-pill` (999px) pill.
3. `text-primary` (added, the spec's `cvButton.color`) competes with the `tertiary` variant's
   `text-tertiary-foreground` on the same element.

The probe cannot see any of it: `scripts/probe/phase-07-header.ts:162-163`'s `BANNED_TYPOGRAPHY` is scoped to
`COMPONENT_FILES`, and the offending utilities live in `button.tsx`, outside that set, arriving by composition.

**Fix:** stop composing the full base — pass only what the spec needs, and re-assert the role and the pseudo
radius:
```tsx
className={cn(
  buttonVariants({ variant: 'tertiary' }),
  'h-auto min-h-[var(--touch-target)] rounded-[var(--radius-pill)] before:rounded-[var(--radius-pill)]',
  'px-[var(--cv-button-padding-x)] py-0 text-body-compact text-primary',
  'font-normal text-[length:var(--type-body-compact-size)]',
  'md:h-[var(--cv-button-height)]',
)}
```

### WR-02: The `Home` nav item's focus move is a silent no-op

**File:** `src/components/sections/navbar-link.tsx:96-102`; `src/components/sections/header-constants.ts:73`; `src/components/sections/section.tsx:47-48`

**Issue:** `focusHeading('#top')` maps `ANCHOR_TOP_TARGET` to the id `top`, which `section.tsx` emits on the hero
`<section id="top">`. A `<section>` is not focusable, and `HTMLElement.focus()` on a non-focusable element does
nothing — so D-11's mandated focus move is not delivered for `Home`. The `if (!node) return` guard cannot catch
it, because the node exists. Coverage gap: `scripts/probe/phase-07-header.ts:418-429` asserts `tabIndex` on the
**five** `-heading` ids only, and R-4 clicked only `Skills`, so nothing in the phase's evidence exercises this.

**Fix:** make the hero target focusable — `<section ... tabIndex={ANCHOR_FOCUS_TABINDEX}>` in `section.tsx` (or
focus the hero's `h1`) — and add the hero to the probe's focus-target list so it is six, not five.

### WR-03: `openGraph.siteName` is the page title, not the site name

**File:** `src/app/[locale]/layout.tsx:101`

**Issue:** `siteName: metadata.title` renders `og:site_name = "Matheus de Sousa — AI Full-Stack Engineer"`. The
correct value already exists in the module this layout imports from: `SITE_NAME` (`src/lib/seo/metadata.ts:41`,
`meta.subject`), which the OG composition itself uses. `phase-07-metadata.ts` asserts the presence of the
`openGraph` key, not its value, so the drift is invisible.

**Fix:**
```tsx
import { alternateLanguages, canonicalUrl, OG_SIZE, SITE_NAME, SITE_ORIGIN, SITE_ROLE } from '@/lib/seo/metadata'
// ...
openGraph: { title: metadata.title, description: metadata.description, siteName: SITE_NAME, ... }
```

### WR-04: `measureProgress` divides by `rect.height` with no zero guard → `NaN` into `--p` and `aria-valuenow`

**File:** `src/hooks/use-active-section.ts:108-114`

**Issue:** `roundProgress(clampProgress((viewportCentre - rect.top) / rect.height))`. For an un-laid-out section
(`rect.height === 0`) this yields `Infinity`, or `NaN` when `rect.top` also equals the viewport centre. The clamp
does not sanitise it — `Math.min(1, Math.max(0, NaN))` is `NaN` — so `header.style.setProperty('--p', 'NaN')` and
`aria-valuenow={NaN}` are written, i.e. an invalid ARIA value and an invalid `scaleX()` argument (silently
ignored by the browser). The progressbar is the phase's only `role="progressbar"`.

**Fix:**
```ts
const measureProgress = (index: number): number => {
  const root = roots[index]
  if (!root) return PROGRESS_MIN
  const rect = root.getBoundingClientRect()
  if (!rect.height) return PROGRESS_MIN
  const viewportCentre = window.innerHeight / 2
  return roundProgress(clampProgress((viewportCentre - rect.top) / rect.height))
}
```

### WR-05: The theme tween is a provable no-op — D-08's 0.3s `dock.theme.swap` cross-fade is not delivered

**File:** `src/components/sections/dock.tsx:122-133`; `src/components/sections/dock-constants.ts:104-107`

**Issue:** This is recorded as a "known stub", but it is a required behaviour that provably does not happen.
`DOCK_THEMES({ theme: bg })` (line 141) flips the variant class in the **same** React commit that runs the effect,
so by the time `gsap.to` samples its start value the surface already carries the new
`--dock-pill-background`/`--dock-pill-color` — which are exactly `DOCK_THEME_TWEEN`'s two end values. Start equals
end; the tween runs and writes nothing. `dock.theme.swap` names `background-color, color` at 0.3s with `soft`, and
neither property ever interpolates. The spread shape is genuinely required by `phase-03-props.ts`'s allowlist, so
the shape must stay — the **ordering** is what needs fixing.

**Fix:** capture the outgoing colours before the class flips and tween from them, or defer the variant application
into the tween's `onStart`:
```tsx
useEffect(() => {
  const surface = surfaceRef.current
  if (appliedTheme.current === bg) return
  const from = appliedTheme.current          // the theme still painted on the surface
  appliedTheme.current = bg
  rootRef?.current?.setAttribute('data-dock-theme', bg)
  if (!surface || reducedMotion) return
  gsap.fromTo(
    surface,
    { ...DOCK_THEME_TWEEN },                 // resolves against the *new* class once it is applied
    { ...DOCK_THEME_TWEEN, duration: DOCK_THEME_DURATION_S, ease: EASES[DOCK_THEME_EASE].gsap },
  )
  void from
}, [bg, reducedMotion, rootRef])
```
(A two-phase class application, or tweening from the previous variant's resolved pair, is the substantive fix; the
point is that the tween must sample its start value before the variant flips.)

## Info

### IN-01: Four CSS custom properties are declared and never consumed

**File:** `src/globals.css:387`, `:397`, `:404`, `:405`

`--dock-trigger-px`, `--dock-label-tracking`, `--dock-theme-duration` and `--page-surface-duration` appear only at
their declaration (plus one prose mention at `:379`). The summaries account for two of them
(`--dock-theme-duration`, `--page-surface-duration`) and are silent on the other two. Dead declarations are cheap
but they are the class of thing CONVENTIONS (c) exists to keep honest.

**Fix:** delete the four, or reference them (the trigger threshold is a real JS constant, `DOCK_TRIGGER_PX`, so its
CSS twin has no consumer).

### IN-02: Two writers own `data-dock-theme`

**File:** `src/hooks/use-active-section.ts:130` and `src/components/sections/dock.tsx:126`

Both write the same attribute with the same value on every section change. Single-owner would be clearer, and the
dock's write is skipped on mount by the change guard while the hook's is not, so the attribute's provenance differs
between the first paint and every later one.

### IN-03: Two `Record<string, T>` lookups are typed as total but are not

**File:** `src/components/sections/dock.tsx:113-117`, `:72`, `:120`

`SECTION_LABELS` is `Record<string, Localized<string>>` but holds two of the six `DOCK_SECTIONS` ids, so
`SECTION_LABELS[entry.id]` type-checks as always-defined; a future `DOCK_SECTIONS` row with a non-null `navId`
absent from `NAV_ITEMS` would reach `resolveLocalized(undefined, …)` and throw. Same shape at
`DOCK_ICONS[DOCK_ICON_GLYPH]`, typed `LucideIcon` but `undefined` at runtime if the glyph name changes, in which
case `<Glyph />` throws. Narrowing both to `Partial<Record<…>>` (or a `?? ` fallback) makes the hazard a `tsc`
error.

### IN-04: The magnet wrapper is always mounted, against the UI-SPEC's own wording

**File:** `src/components/magnetic-button.tsx:27-35`; `07-UI-SPEC.md:596`

The UI-SPEC says "**The wrapper is not mounted** and no pointer listener is added" under reduce; the
implementation keeps it mounted (required by the built-output `data-cv-top` clauses) and gates only the behaviour.
R-5 records the asymmetry honestly, but the UI-SPEC text was never amended, so the two now disagree. Restate the row
as a recorded amendment rather than leaving the divergence in the plan's own contract.

### IN-05: `setTimeout(..., 100)` in the toggle — a bare duration literal and an uncleared timer

**File:** `src/components/language-switcher.tsx:66`

`setTimeout(() => setIsChanging(false), 100)` is a bare number in a computation (CONVENTIONS (c)) and the handle is
never cleared, so it can fire after the component has re-rendered under a new locale. Carried forward unchanged
from before this phase, so it is not a regression — but the phase rewrote this function's neighbourhood and did not
name the value.

### IN-06: The OG surface's two recorded residuals

**File:** `src/app/[locale]/opengraph-image.tsx:51-101`; `src/lib/seo/metadata.ts:38-41`

(a) The route 500s on this host (`WINDOWS.md` entry 19 — `@vercel/og`'s `path.join(import.meta.url, …)` builds an
invalid `file:` URL on Windows); that is a toolchain defect, correctly recorded as an unmet truth rather than a
pass. (b) Because the composition reads only module constants, both locales' images are byte-identical — the route
exists per locale so each `<head>` points at its own URL, which is `hreflang`-correct, but the image is not
localized. Both are honest residuals; no code change is implied by (a).

---

## Verified clean (for the fixer's context — do not "fix" these)

- React never re-writes `data-dock-state` / `data-bg` / `data-dock-theme` / the inline `--p`: all four JSX values
  are render-invariant, so React's attribute and style diffing skips them and the hooks' imperative writes survive.
- The six observers `disconnect()` in both the callback and the cleanup; the scroll writer is one passive listener
  with a crossing guard; the setter is `scaleX`-only with no `width`, no second engine subscription, no trigger.
- The anchor handler guards `if (!lenis)` before `preventDefault()`; `focusHeading` resolves ids through
  `getElementById` (never `querySelector`), so no data value can steer a selector; `preventScroll` is present.
- `DOCK_THEME_TWEEN` is spread from a module with no `gsap.*(` call, so the tween's own keys reduce to
  `duration`/`ease` — both allowlisted; the change guard does precede the call.
- No `target` on either CV anchor (tabnabbing surface closed); no hardcoded secret; no `eval`/`innerHTML`; the one
  `dangerouslySetInnerHTML` sink interpolates a build-time number only.
- `phase-03-primitives.ts` and `phase-04-about.ts` are byte-unamended (`git diff` empty) — both page-surface pins
  hold. `docs/CONVENTIONS.md` is unmodified.
- The four new probes are text/artifact-only, require no charged-path module, and their `>= 1`-style clauses are
  each guarded against vacuity (an empty extraction fails rather than passes).

---

_Reviewed: 2026-10-19_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_

## REVIEW COMPLETE

- **status:** findings — **1 critical · 5 warning · 6 info**
- **CR-01** — nav hover transitions `transform` while Tailwind v4 writes `scale`/`translate`: the 220ms
  `nav.item.hover` never runs and its reduce override is inert (`navbar-link.tsx:150,160`; `globals.css:524-531`).
- **WR-01** — composing `buttonVariants` defeats `text-body-compact` (label renders 500, not the role's 400) and
  drops the old `before:rounded-full` compensation (`download-cv-button.tsx:53-56`).
- **WR-02** — `Home`'s focus move is a no-op: `#top` is the hero `<section>`, which has no `tabindex`
  (`navbar-link.tsx:96-102`).
- **WR-03** — `og:site_name` is set to the page title; `SITE_NAME` already exists (`layout.tsx:101`).
- **WR-04** — `measureProgress` can write `NaN` into `--p` and `aria-valuenow` on a zero-height section
  (`use-active-section.ts:108-114`).
- **WR-05** — the theme tween samples its start value after the variant flipped, so the 0.3s cross-fade is a
  provable no-op (`dock.tsx:122-133`).
- **IN-01..06** — four unconsumed CSS vars; two writers for `data-dock-theme`; two non-total `Record` lookups;
  the magnet wrapper diverging from UI-SPEC line 596; an uncleared bare `100` timer in the toggle; the OG
  Windows-500 and per-locale-identical-image residuals.
