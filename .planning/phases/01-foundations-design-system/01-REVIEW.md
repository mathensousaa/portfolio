---
phase: 01-foundations-design-system
reviewed: 2026-10-15T23:45:08Z
depth: standard
files_reviewed: 14
files_reviewed_list:
  - ".prettierrc"
  - "docs/CONVENTIONS.md"
  - "src/app/[locale]/layout.tsx"
  - "src/app/[locale]/page.tsx"
  - "src/components/grain-overlay.tsx"
  - "src/components/sections/header.tsx"
  - "src/components/sections/navbar-link.tsx"
  - "src/components/sections/navbar.tsx"
  - "src/components/sections/section.tsx"
  - "src/components/ui/logo.tsx"
  - "src/components/ui/number-ticker.tsx"
  - "src/components/ui/text-fill.tsx"
  - "src/lib/utils.ts"
  - "src/globals.css"
findings:
  critical: 3
  warning: 9
  info: 13
  total: 25
status: issues_found
---

# Phase 1: Code Review Report

**Reviewed:** 2026-10-15T23:45:08Z
**Depth:** standard
**Files Reviewed:** 14
**Status:** issues_found

## Summary

Reviewed all 14 in-scope source files (design tokens, the shell primitive, the grain overlay, the two GSAP primitives, the header/nav composition, the `cn` merge layer, the layout, and the two convention docs). No project `AGENTS.md` exists; findings were evaluated against `docs/CONVENTIONS.md`, `01-UI-SPEC.md`, and the Next.js/next-intl contracts.

Three defects are ship-blockers, and all three are independently visible on the rendered page: a token pairing the spec itself measures and labels **prohibited (2.03:1)** is used on both green shells; the chrome sits at `z-50` while its own locked contract requires `70`, so the `z-60` grain overlay paints **on top of** the nav; and the nav links use `next/link` instead of next-intl's locale-aware `Link`, so clicking them can drop the active locale.

Beyond those, the phase's own published standard is not self-consistent: `docs/CONVENTIONS.md` (b) tells sections to use `text-muted-on-cream` on green panels, but that pairing measures **1.76:1** — worse than the token it bans (2.03:1) and far below the spec's green-surface token (`--tertiary-foreground`, 5.03:1). The shell primitive also consumes none of the horizontal/vertical rhythm the spec assigns to shells 2–6, so shell content lands flush inside the −56px band.

### Verification notes (claims checked and cleared)

I explicitly tested and **rejected** three hypotheses rather than reporting them:

- **Font cascade is sound.** `:root` declares `--font-sans: Inter, sans-serif` while next/font's `--font-sans` class is applied to `<body>`, so `html { @apply font-sans }` resolves the `:root` literal. I checked the emitted build CSS: Next 15.2.4 emits `@font-face { font-family: Inter }` and `.__variable { --font-sans: "Inter", "Inter Fallback" }` — the family names match, so the self-hosted face does resolve. No defect.
- **`@theme inline` does emit its variables.** `--radius-section-top: 56px`, `--section-overlap: -56px` and `--hero-min-height: 900px` all appear in `.next/static/chunks/src_globals_b52d8e88.css`, so the arbitrary-value utilities (`rounded-t-[var(--radius-section-top)]`, `mt-[var(--section-overlap)]`, `min-h-[max(var(--hero-min-height),100svh)]`) resolve. I confirmed each compiled rule.
- **`grain-overlay.tsx` is correct.** Filter id, `baseFrequency`, `numOctaves`, `stitchTiles`, `feColorMatrix saturate 0`, `opacity-15` (→ `.15`), `z-60`, `pointer-events-none`, server component with no state — every row of the spec's grain contract holds. No finding.

The UI audit in `01-UI-REVIEW.md` independently observed the same two headline defects (grain over the chrome; `text-muted-foreground` on green at 2.03:1 live) and the missing `<main>` landmark, which corroborates CR-01, CR-02 and WR-02 below.

---

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: `text-muted-foreground` used on both green shells — 2.03:1, explicitly prohibited

**File:** `src/app/[locale]/page.tsx:20` and `src/app/[locale]/page.tsx:35`

**Issue:** Shell 3 (`skills`) and shell 6 (`contato`) both render `--tertiary` (green) and put the placeholder heading in `text-muted-foreground`:

```tsx
<Section index={3}>
  <h2 id="skills-heading" className="text-mono-tiny text-muted-foreground">
```

`--muted-foreground` (dark set) is `oklch(0.709 0.01 56.259)`; `--tertiary` is `oklch(52.134% 0.08465 157.641)`. Converting both through OKLab → linear sRGB → WCAG 2.1 relative luminance gives **2.03:1** — which matches, to two decimals, the value `01-UI-SPEC.md` itself prints as `**Fails (< 3:1) — prohibited; see Blocked reuse**`. The spec's token table also scopes this token to "Secondary text **on dark only**", and `docs/CONVENTIONS.md` (b) prohibits it on the cream *and* green panels. The text is `text-mono-tiny` (10–12px), so nothing about size rescues it — the AA floor for this text is 4.5:1. The section's own inherited token (`--tertiary-foreground` on green) measures 5.03:1, so the per-heading override is what breaks it.

**Fix:** Do not override the colour on green — the surface's text token is already correct via `SURFACES.green`. Note that swapping to `text-muted-on-cream` (what CONVENTIONS (b) literally prescribes) is **not** a valid fix: it measures 1.76:1 — worse. See WR-01.

```tsx
<Section index={3}>
  <h2 id="skills-heading" className="text-mono-tiny">
    [ skills ]
  </h2>
</Section>
```

Apply the same to shell 6 (`contato`). Keep `text-muted-foreground` on shells 2, 4, 7 (dark, 7.63:1) and `text-muted-on-cream` on shell 5 (cream, 8.91:1) — both verified correct.

---

### CR-02: Chrome renders below the grain overlay (`z-50` vs the locked `z-70`)

**File:** `src/components/sections/header.tsx:17`

**Issue:** The header is the "chrome" of the locked z-index stack and is set to `z-50`:

```tsx
'fixed inset-x-0 z-50 mx-auto flex w-full items-center justify-between px-3 py-3 md:px-4 lg:px-6 xl:px-8',
```

`01-UI-SPEC.md` § "The z-index stack (locked)" fixes `Header / docked pill` at **`70`** and states the reason: D-08 "requires the chrome above the grain so nav text stays pixel-crisp", and `GrainOverlay` is `60`. It also prohibits "any ad-hoc z-index between the shell range and 60" — `z-50` is exactly that. The observable effect is that the fixed `z-60` noise SVG paints over the logo, the nav pill and the language switcher, so the chrome does not stay crisp. `docs/CONVENTIONS.md` (e) restates the same rule ("No other value may sit between the shell range and 60"), so this trips the standard the phase just wrote. The UI audit independently recorded the same symptom ("the grain overlay sits **on top of** the chrome").

**Fix:** Move the chrome to the locked value:

```tsx
'fixed inset-x-0 z-70 mx-auto flex w-full items-center justify-between px-3 py-3 md:px-4 lg:px-6 xl:px-8',
```

---

### CR-03: Nav links drop the locale — `next/link` used instead of next-intl's `Link`

**File:** `src/components/sections/navbar-link.tsx:6` (import) and `:26` (usage)

**Issue:** The component reads the pathname through next-intl's locale-aware hook but renders the link through the raw Next component:

```tsx
import { usePathname } from '@/i18n/navigation'   // locale-aware
...
import Link from 'next/link'                      // NOT locale-aware
...
<Link href={item.href} className="h-fit">
```

`item.href` is `/` or `/links` — unprefixed. `routing` uses the default `localePrefix: 'always'`, so the locale-aware `Link` exported from `src/i18n/navigation.ts` is what adds the `/pt-BR` or `/en` segment. `next/link` does not, and `src/middleware.ts` then has to guess a locale for the bare path (NEXT_LOCALE cookie → Accept-Language → defaultLocale). For a visitor who reached `/pt-BR` directly without ever switching language — so no `NEXT_LOCALE` cookie — clicking "Início" falls through to `Accept-Language`, landing an English-language browser on `/en`. The active-state comparison (`pathname === item.href`) uses the locale-stripped pathname, so the highlight and the navigation target disagree about the same value.

**Fix:** Import the navigation helper — one line, and it also makes prefetching locale-correct:

```tsx
import { Link, usePathname } from '@/i18n/navigation'
```

(`src/components/sections/hero.tsx:2` also uses `next/link`, but only for absolute external URLs, where the locale-aware `Link` would be wrong — that one is correct as-is.)

---

## Warnings

### WR-01: `docs/CONVENTIONS.md` prescribes a green-panel token that measures 1.76:1

**File:** `docs/CONVENTIONS.md:17`

**Issue:** The standard states: "The dark-surface muted token (`--muted-foreground`) is prohibited on the cream and green panels; use `text-muted-on-cream` there." The prohibition is right (CR-01), but the prescribed replacement is wrong for green. `--muted-on-cream` is `oklch(0.4 0.01 56)`; against `--tertiary` that computes to **1.76:1** — worse than the banned pairing (2.03:1). `--muted-on-cream` is a cream-panel token: against `--primary` it is 8.91:1, and the spec's consumer table assigns it to "Experiência eyebrow + meta text" (shell 5, cream). The spec's own green-surface rule is explicit: "Sub-24px secondary text on green uses `--tertiary-foreground`". A future phase that follows this line literally will ship a 1.76:1 heading.

**Fix:** Split the rule by surface so it matches the measured contract:

```markdown
- The dark-surface muted token (`--muted-foreground`) is prohibited on the cream and green panels.
- On the cream panel (shell 5) use `text-muted-on-cream` (8.91:1).
- On the green panels (shells 3, 6) use `--tertiary-foreground` at 5.03:1 — or simply inherit the
  surface token. `--muted-on-cream` on green is 1.76:1 and is prohibited too.
```

---

### WR-02: The footer is not exposed as the `<footer>` landmark, and the page has no `<main>`

**File:** `src/app/[locale]/page.tsx:39-45`

**Issue:** Two accessibility-structure defects on the same lines. (1) The spec's accessibility floor requires "The footer shell is a `<footer>` landmark", but `page.tsx` renders that `<footer>` *inside* the shell's `<section>`. Per HTML-AAM, `footer` maps to the `contentinfo` landmark only when it is **not** a descendant of `article`/`aside`/`main`/`nav`/`section`; nested in `<section>` its role computes to `generic`, so the landmark the spec asks for does not exist. (Its only child is also `aria-hidden="true"`, so even a forced landmark would be empty.) (2) The page composes header + 7 shells in a bare fragment with no `<main>`, so there is no main landmark for bypass/landmark navigation either — the UI audit flagged the same gap. Since `<section>` elements without an accessible name are not landmarks, the exposed structure today is `banner` + `nav` only.

**Fix:** Promote the footer role explicitly and wrap the panels in `main`:

```tsx
<Header className="max-w-[1920px]" />
<main>
  <Section index={1}>…</Section>
  …
  <Section index={6}>…</Section>
</main>
<Section index={7}>
  <footer role="contentinfo">…</footer>
</Section>
```

---

### WR-03: The shell primitive consumes none of the rhythm the spec assigns to the shells

**File:** `src/components/sections/section.tsx:41-49`

**Issue:** The shell applies `--hero-min-height`, `--section-overlap` and `--radius-section-top` and nothing else, so every shell's content is flush to its own top-left corner — which is inside the 56px band the shell pulls over the previous panel. `01-UI-SPEC.md` assigns the rest to the shells explicitly: `--pad-section-top` (112px) and `--pad-section-bottom` (200px) → "Shells 2–6"; `--gutter-hero` and `--pad-hero-top/-bottom` → "The hero shell"; and responsive rule 4, "the shells use the `--gutter` / `--gutter-hero` variables". I verified every one of those tokens has **zero** consumers anywhere outside `globals.css` (`--gutter`, `--gutter-hero`, `--pad-section-top`, `--pad-section-bottom`, `--pad-hero-top`, `--pad-hero-bottom`, `--touch-target`). `globals.css:273` even claims the block is "the single source of truth the shell primitive reads". The UI audit scored this as spacing 2/4 ("8 of 11 published rhythm variables have zero consumers, so every shell's content is flush to (0,0)"). (The radius/shadow tokens are unread by design — the spec defers them to Phases 4–6 — but the padding tokens are assigned to shells that already exist.)

**Fix:** Consume the rhythm in the primitive, branching for the hero shell, and let `className` still win:

```tsx
style={{
  zIndex: shell.index,
  paddingTop: isFirst ? 'var(--pad-hero-top)' : 'var(--pad-section-top)',
  paddingBottom: isFirst ? 'var(--pad-hero-bottom)' : 'var(--pad-section-bottom)',
  paddingInline: isFirst ? 'var(--gutter-hero)' : 'var(--gutter)',
}}
```

Note `hero.tsx` currently supplies its own `min-h-svh` + `container` inside shell 1 (see IN-12), so apply the hero branch deliberately rather than leaving both.

---

### WR-04: Missing `GA_ID` silently ships a broken gtag request

**File:** `src/app/[locale]/layout.tsx:95` (with `src/config/environment.ts:1`)

**Issue:** `GA_ID = process.env.GA_ID ?? ''` turns an unset variable into an empty string, and `GoogleAnalytics` does not guard its input — `node_modules/@next/third-parties/dist/google/ga.js` renders both `<script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}>` and an inline `gtag('config', '${gaId}')` unconditionally. With no `GA_ID`, the page loads `gtag.js?id=` (a wasted request that fails) and configures the tracker with an empty id. `.env` is gitignored and untracked, so every fresh clone, CI run, or preview deployment that forgets the variable takes this path; `??` does not catch an intentionally blank value either.

**Fix:** Guard at the call site so an unconfigured environment renders nothing:

```tsx
{GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}
```

---

### WR-05: Unchecked `as` cast over runtime message JSON

**File:** `src/app/[locale]/layout.tsx:46-50`

**Issue:** `getMessages()` returns `AbstractIntlMessages`, and the code asserts a shape onto it rather than validating:

```tsx
const metadata = messages.metadata as { title: string; description: string; keywords: string }
```

The assertion is erased at runtime, so `metadata.title` is an unguarded property read on `undefined` for any locale bundle that omits `metadata` — a `TypeError` that fails the whole route with a 500, at render/build time, with no type error to warn the author. The `metadata` key happens to exist in both `messages/en.json` and `messages/pt-BR.json` today. The repo already contains the typed alternative — `src/i18n/messages.ts` declares `Messages`/`LocaleMessages` with "Ensures 100% type safety for all translations" — and nothing in `src/` imports it, so the infrastructure sits unused while this cast bypasses it. This is also the spirit of CONVENTIONS (d).

**Fix:** Use the existing types and fail softly on a missing bundle:

```tsx
import type { Messages } from '@/i18n/messages'

const { metadata } = messages as Messages
if (!metadata) return {}

return {
  title: metadata.title,
  description: metadata.description,
  keywords: metadata.keywords,
}
```

(Or keep the cast but read through it defensively: `const metadata = messages.metadata as Messages['metadata'] | undefined`.)

---

### WR-06: `NumberTicker` is a hook-using client component with no `'use client'`

**File:** `src/components/ui/number-ticker.tsx:1`

**Issue:** The file calls `useRef`, `useEffect` and `useLocale`, and imports `gsap` at module scope, but has no `'use client'` directive — while its sibling `text-fill.tsx:1` does. It builds today only because its single importer (`entrance-screen.tsx:1`, `'use client'`) drags it into the client graph. The moment a Server Component imports it (the natural next step for a Phase 4+ statistic on a static shell), the build fails with the "hooks only work in Client Components" error, and the failure surfaces at the importing file, not here.

**Fix:** Add the directive as the first line, matching `text-fill.tsx`:

```tsx
'use client'
```

---

### WR-07: `hasAnimated` latches forever — a changed `value` never re-renders

**File:** `src/components/ui/number-ticker.tsx:27`, `:36-38`, `:51-54`

**Issue:** `hasAnimated` is set once and never reset, but `value`, `decimalPlaces` and `locale` are all effect dependencies:

```tsx
if (entry.isIntersecting && !hasAnimated.current) {
  hasAnimated.current = true
  observer.disconnect()
```

So if `value` changes after the first tick (the normal case for a live counter) the effect re-runs and immediately no-ops — the element keeps rendering the stale number — and the same applies to `locale`: after a language switch, an already-animated ticker never re-formats, permanently showing the previous locale's grouping/separator. Worse, the display mixes React output with an imperative DOM write: the JSX renders `{startValue}` (line 73) while `onUpdate` assigns `numberRef.current.textContent` (line 51). Two owners of the same text node means any React re-render that touches `startValue` silently reverts the animated value, and the imperative value is never reconciled with React's tree.

**Fix:** Drive the text through state so React owns it, and reset the latch when the target changes:

```tsx
const [display, setDisplay] = useState(startValue)
const hasAnimated = useRef(false)

useEffect(() => {
  hasAnimated.current = false
}, [value, startValue, direction])

// inside onUpdate: setDisplay(Number(obj.val.toFixed(decimalPlaces)))
// in JSX: {formatter.format(display)}
```

If the latch is intentional (animate once per mount), then at minimum re-format on `locale` change and drop the `{startValue}` child in favour of `suppressHydrationWarning`-free state.

---

### WR-08: Mobile loses the language switcher; the desktop chrome flashes on first paint

**File:** `src/components/sections/header.tsx:23-29` (with `src/hooks/use-mobile.ts:6,18`)

**Issue:** The branch is `isMobile ? <NavBar className="bg-transparent text-foreground/50" /> : <><NavBar /> <LanguageSwitcher /></>`, so below 768px the `LanguageSwitcher` is not rendered at all — a bilingual site where mobile visitors have no way to change language, in a header that still renders both nav links and the Download-CV button. Second, `useIsMobile` initialises to `undefined` and returns `!!isMobile`, so it is `false` during SSR *and* during the first client render; every mobile visitor therefore paints the desktop arrangement and then swaps after hydration (a layout shift on the very first paint, and the wrong layout entirely without JS). Third, the spec names the intended mobile mechanism (`Sheet | @/components/ui/sheet | Mobile header content`, and `MobileHeaderContent` exists at `src/components/sections/mobile-header-content.tsx` with a Menu button) and that component is imported by nothing — the mobile branch was implemented as an ad-hoc inline variant instead.

**Fix:** Render the mobile path via the component the spec designates, and keep the switcher reachable on both:

```tsx
{isMobile ? <MobileHeaderContent /> : <><NavBar /><LanguageSwitcher /></>}
```

At minimum add `<LanguageSwitcher />` to the mobile branch. (If the hydration swap is acceptable, it should be recorded; today nothing documents it.)

---

### WR-09: `TextFill` never kills its tween, and `onComplete` in the deps restarts the animation

**File:** `src/components/ui/text-fill.tsx:20-28`

**Issue:** The effect creates a GSAP tween and returns nothing:

```tsx
React.useEffect(() => {
  if (clipRef.current) {
    gsap.fromTo(clipRef.current, {…}, { y: 0, height: 110, duration, ease: 'power2.inOut', onComplete })
  }
}, [duration, onComplete])
```

Because `onComplete` is a dependency, any change to its identity re-runs `fromTo`, which replays the wipe from zero rather than continuing — and the previous tween is still alive on the same element, so the two race over `y`/`height` and `onComplete` can fire more than once. Nothing kills the tween on unmount either, so the callback can land after the component is gone (here it calls `setPhase` through `entrance-screen.tsx:38`). Today's only caller happens to pass a `useCallback(…, [])` handler, so this is latent — but it is latent on a component every later phase is expected to reuse.

**Fix:** Kill the tween in cleanup so it cannot outlive the effect:

```tsx
React.useEffect(() => {
  if (!clipRef.current) return
  const tween = gsap.fromTo(clipRef.current, { y: 100, height: 0 },
    { y: 0, height: 110, duration, ease: 'power2.inOut', onComplete })
  return () => tween.kill()
}, [duration, onComplete])
```

---

## Info

### IN-01: Convention (a)'s `data-slot` is absent from every primitive in this phase

**File:** `src/components/sections/section.tsx:37-50`, `src/components/ui/logo.tsx:4-10`, `src/components/ui/number-ticker.tsx:67-74`, `src/components/ui/text-fill.tsx:31`

**Issue:** `docs/CONVENTIONS.md` (a) requires "put a `data-slot` attribute on the root element" for every primitive, and in particular "import `cn` from `src/lib/utils` … merge `className` last". All four spread their props and merge `className` last (correct), but none emits `data-slot`. `Section` is the sharpest case: it hard-codes `data-bg`/`data-index` but no `data-slot`, and it also does not spread rest props, so later phases cannot attach `aria-labelledby` to the shell root — which is why the `*-heading` ids in `page.tsx` are inert (no `aria-labelledby` anywhere references them).
**Fix:** Add `data-slot="section"`, `data-slot="logo"`, `data-slot="number-ticker"`, `data-slot="text-fill"` to the roots, and give `Section` a `...props: ComponentProps<'section'>` spread so `aria-labelledby` can be passed.

### IN-02: `TYPE_ROLES` duplicates the CSS `@utility` names with nothing coupling them

**File:** `src/lib/utils.ts:4-18`

**Issue:** The 13 role names exist verbatim twice — once as `@utility text-*` in `globals.css` and once as `TYPE_ROLES` here — and nothing asserts parity. `globals.css:412` notes "declare and safelist in the same edit (P-6)" for the pair it does control, but a 14th role added to CSS without being added here would fall out of the `font-size` class group and be classified by tailwind-merge as a text *colour*, so `cn('text-new-role', 'text-muted-foreground')` would silently keep or drop the wrong one. `TYPE_ROLES` is also not exported, so no test can assert the two lists match.
**Fix:** Export `TYPE_ROLES` and add a source-parity assertion (grep the `@utility text-` lines out of `globals.css` and compare), or generate one from the other.

### IN-03: `SHELLS[index - 1]` positional coupling in the shell primitive

**File:** `src/components/sections/section.tsx:33`

**Issue:** Lookup is by array position while each entry also carries its own `index`, and the two are used for different things — `shell.index` drives the inline z-index, `index` drives `isFirst`/min-height. Reordering or inserting an entry silently desynchronises the z-index scale from the stacking order and the min-height rule, with no type error.
**Fix:** Derive one from the other, e.g. `const shell = SHELLS.find((s) => s.index === index)!`, or drop the redundant `index` field and use the array position for both.

### IN-04: Redundant breakpoint class on the logo

**File:** `src/components/ui/logo.tsx:6`

**Issue:** `lg:text-2xl` restates the unbounded `text-2xl` on the same element, so it is dead — and tailwind-merge keeps both because they belong to different variant groups.
**Fix:** Drop `lg:text-2xl`, leaving `text-2xl … xl:text-4xl`.

### IN-05: Magic geometry in `text-fill.tsx`, duplicated across JSX and the tween

**File:** `src/components/ui/text-fill.tsx:22-25`, `:32`, `:36`, `:43`, `:53`

**Issue:** `viewBox="0 0 1000 150"`, `height="110"`, `y="100"`, `fontSize="110"` and the tween's `{ y: 100, height: 0 } → { y: 0, height: 110 }` encode one geometry in four places with no shared constant; the clip height must equal `fontSize` and the tween's `y` must equal the text `y`, so changing the font size silently breaks the wipe. Convention (c) requires these to be named values, and it also says the type roles carry all typography "— a section never declares a size, weight, tracking or leading value itself", which `fontSize="110"` and `font-extrabold` both do.
**Fix:** Hoist the geometry into named constants and reference them from both the SVG attributes and the tween (`const VIEWBOX_W = 1000`, `const TEXT_SIZE = 110`, `const TEXT_BASELINE = 100`).

### IN-06: Hard-coded DOM id `text-clip`

**File:** `src/components/ui/text-fill.tsx:35` and `:55`

**Issue:** The `clipPath` id and the `clipPath="url(#text-clip)"` reference are string literals, so a second `TextFill` on a page produces duplicate ids and the second instance is clipped by whichever rect the browser resolves first.
**Fix:** Use `React.useId()` and interpolate it into both the id and the `url(#…)` reference. (`grain-overlay.tsx:8`'s `noiseFilter` is fine — the spec mandates that exact id for a single mount.)

### IN-07: `direction="down"` starts from the wrong value; `decimalPlaces` is unvalidated

**File:** `src/components/ui/number-ticker.tsx:40-41`, `:54`, `:73`

**Issue:** For `direction="down"` the tween runs `value → startValue`, but the JSX renders `{startValue}` before the observer fires, so the element shows the *end* value first and then jumps to `value` and counts down. Separately, `Number(obj.val.toFixed(decimalPlaces))` and `Intl.NumberFormat` both throw `RangeError` for a negative or absurd `decimalPlaces` (>100).
**Fix:** Render `{direction === 'down' ? value : startValue}` initially, and clamp: `const dp = Math.min(20, Math.max(0, Math.trunc(decimalPlaces)))`.

### IN-08: Theme-independent tokens duplicated across `:root` and `.dark`

**File:** `src/globals.css:70-72` / `:126-128`, and `:75-78` / `:131-134`

**Issue:** `--font-sans`, `--font-serif`, `--font-mono` and all four derived mockup colours are declared with identical values in both blocks, so each has two homes and can drift; convention (c)'s "one source of truth per rule" is the stated intent. Only the surfaces that actually differ per theme (`--background`, `--foreground`, `--muted-foreground`, …) need the `.dark` override.
**Fix:** Declare the theme-independent tokens once in `:root` (or a shared block) and leave `.dark` with only the values that change.

### IN-09: Mixed tab/space indentation; `prettier --check` fails and the hook cannot catch it

**File:** `src/globals.css:138-147`, `:149-167`, `:288-293`

**Issue:** These ranges are tab-indented while the rest of the file (and `.prettierrc`'s `tabWidth: 2`) uses spaces. `npx prettier --check src/globals.css` fails on this file — I ran it — and `package.json`'s `lint-staged` glob is `src/**/*.{ts,js,jsx,tsx}`, which never matches `.css`, so the declared pre-commit gate can neither fix nor detect it. (The working copy is also CRLF while the tracked blob is LF; 15 other `src/` files share that state, so the CRLF half is pre-existing repo hygiene rather than this phase's.)
**Fix:** `npx prettier --write src/globals.css` and widen the lint-staged glob to include `.css` so the file the phase edits most cannot drift again.

### IN-10: The seam's two literals are independent

**File:** `src/globals.css:261` and `:274`

**Issue:** `--radius-section-top: 56px` and `--section-overlap: -56px` encode one magnitude as two free literals, although the spec ties them: the pull-up must equal the top radius or the seam reveals a sliver or a double band. Each is correctly a named variable (convention (c)), but nothing prevents editing one.
**Fix:** `--section-overlap: calc(-1 * var(--radius-section-top));` so the pair cannot diverge.

### IN-11: Convention (f)'s rationale is stale for this repo

**File:** `docs/CONVENTIONS.md:40-41` (versus `src/globals.css:7`)

**Issue:** The standard asserts "Tailwind's auto-detected scan set includes `.planning/**`: markdown is one of the default source extensions, so planning prose compiles into the shipped stylesheet", and requires a source-file assertion for that reason. This phase neutralised exactly that hazard — `@source not "../.planning"` with a comment explaining why (currently an uncommitted working-tree change to `globals.css`; the tracked blob still ends at `@import "tw-animate-css"`). The defensive advice is still worth keeping, but the stated cause is no longer true once that line lands, so a reader cannot tell whether the exclusion or the rule is authoritative.
**Fix:** Restate it as history — e.g. "planning prose quotes utility syntax; `globals.css` excludes `.planning` from the scan (`@source not`), but keep pairing built-CSS greps with a source assertion so the boundary is never load-bearing."

### IN-12: Duplicate imports and a redundant fragment in the layout

**File:** `src/app/[locale]/layout.tsx:2,3,5,6` and `:80,97`

**Issue:** `next-intl` is imported twice (lines 2 and 6) and `next-intl/server` twice (lines 3 and 5); and the single `<html>` root is wrapped in a `<>…</>` fragment, which has exactly one child.
**Fix:** Merge the pairs — `import { hasLocale, NextIntlClientProvider } from 'next-intl'` and `import { getMessages, setRequestLocale } from 'next-intl/server'` — and return the `<html>` element directly.

### IN-13: The hero child re-declares the shell's responsibilities

**File:** `src/app/[locale]/page.tsx:11-13`

**Issue:** `<Section index={1}><Hero /></Section>` nests a `<section className="container flex min-h-svh …">` inside the shell, so the phase's "single source of truth for the stacked-panel layout" holds a competing `min-h-svh`/container declaration, and shell 1 is the one shell whose rhythm the primitive does not provide (see WR-03). `hero.tsx` itself — outside this review's scope — also hard-codes `text-white` and raw `text-4xl sm:text-6xl …` sizes instead of the 13 role utilities, which CONVENTIONS (b)/(c) prohibit; `01-UI-REVIEW.md` measures the resulting headline at ~128px against the contract's 97.9px. Flagged here only because `page.tsx` is the composition point; the file itself should be reviewed in the phase that owns it.
**Fix:** Have `Hero` drop its own `min-h-svh`/`container` and inherit from the shell, and migrate it to the type roles in the phase that owns `hero.tsx`.

---

_Reviewed: 2026-10-15T23:45:08Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
