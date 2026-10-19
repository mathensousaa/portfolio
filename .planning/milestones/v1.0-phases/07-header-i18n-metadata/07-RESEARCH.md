# Phase 7: Header, i18n & Metadata - Research

**Researched:** 2026-10-18
**Domain:** Next.js 15 App Router global chrome (CSS-only nav↔dock morph), IntersectionObserver-driven active-section tracking, Lenis anchor interception, next-intl message sweep, `next/og` per-locale metadata
**Confidence:** HIGH on the probe lattice and the Lenis mechanics (both read from source this session); MEDIUM on the OG/`next/og` surface (official docs + Satori README); HIGH on i18n completeness (both message files and every phase-4–6 component read)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** The dock morph is a **CSS-only morph on one shared DOM node** — a `transform`/`width`/`border-radius` transition at ~380 ms using `EASES.entrance`'s CSS bezier. **`Flip` is NOT registered:** `phase-03-raf.ts:96,555` locks the registered set to exactly `{ScrollTrigger, SplitText}` by set equality, and `Flip.min.js` is **9,566 B gz** against **85 B** of headroom. The spec's observable is the 0.38 s duration, not the plugin name — the Phase 4 D-08 / Phase 5 D-07 refusal precedent.
- **D-02:** The morph tween reads `dockMorph.duration` **0.38**; the docked block's `"300ms"` is recorded as a **spec conflict resolved in favour of `dockMorph`** (the more specific row, and the one success criterion 2 names as "~380ms"). The `transitions[1]` 8px-vs-6px-cap precedent (Phase 4 D-14).
- **D-03:** The morph code lives in `src/components/sections/dock.tsx` plus the reworked `header.tsx`/`navbar.tsx`/`navbar-link.tsx` — all **uncharged**. `phase-03-budget.ts:65-69` charges only `src/lib/motion`, `src/components/motion` and `src/providers/motion-provider.tsx`, and 85 B cannot hold a morph.
- **D-04:** `src/components/motion/magnetic.tsx` is a spec `implementationFile` but does not exist and sits in a **charged** dir — so the magnet ships as a **section-local** `magnetic-button.tsx` (or inline in the CV leaf) and the charged dirs stay byte-untouched. Only `debug-overlay.tsx`, `reveal.tsx` and `split-reveal.tsx` exist there today.
- **D-05:** `use-active-section.ts` and `use-scroll-progress.ts` are spec paths under the **charged** `src/lib/motion/` — they ship as **section-local, uncharged** modules (`src/hooks/` or a dock-local file). The Phase 4 D-05/D-06, Phase 5 D-01 and Phase 6 D-01 routing, forced by 85 B of charged headroom.
- **D-06:** The detector is **one `IntersectionObserver` per section root** at `rootMargin '-45% 0px -45%'` writing `data-active`/`data-bg`/`--p`, plus `gsap.quickSetter` on a **fixed 96 px** bar using `scaleX(var(--p))` — verbatim `activeSection.detector`/`.progress`. `ui/progress` animates width and is disqualified (`01-UI-SPEC.md:113`).
- **D-07:** The `02 · skills` dock label comes from `sections[].index` (01-05; hero is `null`) plus `resolveLocalized(NAV_ITEMS[i].label, locale)` — nav labels are **content**, not message keys (02-CONTEXT D-05/D-06). The `' · '` separator is its **own** literal, not `EYEBROW_SEPARATOR`'s `' — '`.
- **D-08:** `data-dock-theme` is a **closed union** mapped from `data-bg` (`dark`/`green`/`cream`) through a literal lookup (the `SURFACES[...]` pattern), animating `background-color, color` at **0.3 s** with `EASES.soft` — `dock.theme.swap` names exactly those two properties, that duration and that ease, and `dockTheme.input` is the section's `data-bg`.
- **D-09:** The core fix: switch `LENIS_CONFIG.anchors` from `true` to the **object form** carrying `offset: LENIS_ANCHOR_OFFSET`, so Lenis's own document-level handler applies −56 instead of 0. Entry 16 measured the landing as the section's own `offsetTop` (effective offset 0) precisely because `anchors: true` installs offset-0 interception; `tokens.ts:26-33` names Phase 7/HEADER-04 as the owner and says "do not silently pick one here".
- **D-10:** D-02 locks `LENIS_CONFIG` as the spec's `scrollEngine.config` **verbatim**, so this is an **explicit, recorded contract amendment** — edit `tokens.ts`, restate D-02 in this phase's plan, cite `WINDOWS.md` entry 16 — never a silent edit.
- **D-11:** After the scroll settles, focus moves programmatically to the target section's existing heading (`#skills-heading`, `#projetos-heading`, …) with `tabindex="-1"` — `anchorNavigation.a11y` verbatim, and QUALITY-04's "keyboard-reachable nav" is this phase's primary standard.
- **D-12:** Reduced motion → an **instant jump** (no duration) falling through to the native anchor; no-JS → the plain `#` href works natively — `anchorNavigation.fallback` verbatim, reusing `about-cta.tsx`'s `if (!lenis) return`-before-`preventDefault()` shape.
- **D-13:** Nav and dock **section names** stay the bilingual `NAV_ITEMS` content via `resolveLocalized` (which deliberately has no fallback, `localized.ts:9-21`); only chrome bits (`dock.progress`, `a11y.*`, the toggle labels) go into `messages` — 02-CONTEXT D-05/D-06 and the spec's own `keysToAdd`.
- **D-14:** `language.switch` (activePill "Flip 250ms", content "140ms cross-fade") is implemented as a **CSS transition on one shared active-pill element** plus a 140 ms content cross-fade, and the substitution is **recorded** — `Flip` is unregistered (`phase-03-raf.ts:555`) and 85 B is the headroom.
- **D-15:** SEO-01's per-locale OG image is generated with **`next/og` `ImageResponse`** in an `opengraph-image.tsx` (per-locale, zero binary asset, zero `remotePatterns`) plus `metadataBase` and per-locale `openGraph`/`alternates` — `public/` holds only `cv/`, `fonts/` and default SVGs, and `next.config.ts` declares no `remotePatterns`.
- **D-16:** Align the routing default to the spec's `meta.defaultLocale = 'pt-BR'` (or, at minimum, drive `<html lang>`/canonical/hreflang off `routing.locales` order and **record the divergence**) — `src/i18n/locales.ts:12` says `en` while the spec says `pt-BR`, and both `LOCALES` and `languageToggle.items` lead with `pt-BR`.

### the agent's Discretion
- The dock's internal DOM structure, the hooks' file placement inside `src/hooks/`, the magnetic button's easing detail, and the `opengraph-image.tsx` composition are at the agent's discretion, subject to CONVENTIONS (a)/(c)/(e)/(f) and the ROADMAP success criteria.

### Deferred Ideas (OUT OF SCOPE)
- The 6 section handoffs and `src/lib/motion/use-section-handoff.ts` — Phase 8 (MOTION-02).
- The global custom cursor and its 7-state machine — Phase 8 (CURSOR-01).
- The 16 micro-interactions sweep and its audit — Phase 8 (MOTION-05); this phase delivers only `nav.item.hover`, `nav.indicator.slide` and `magnetic.button` as part of HEADER-01.
- The fallback / a11y / responsive / performance bar — Phase 8.
- `Flip` and `ScrollToPlugin` registration — refused here (Phase 4 D-08 precedent); the morph and the toggle are CSS, and the anchors use Lenis's own handler.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| HEADER-01 | Top state — `ms` logo, nav pill with 350ms sliding indicator, 4 nav items, language toggle, magnetic CV button (35%) | §The Top Nav mechanics; `NAV_ITEMS` already carries the 4 spec widths (`nav.ts:25-35`); the magnet's CSS+GSAP split in §Pattern 4; the `--nav-indicator-ease` provenance in §The probe lattice item 4 |
| HEADER-02 | Docked pill appearing after 80px of scroll via Flip (ms badge, `02 · skills` label, progress bar, CV icon) | §The CSS morph mechanics (Flip refused, D-01); §The dock's six-step transition; §Pitfall P3 (the "7 vs 6 sections" arithmetic) |
| HEADER-03 | Active-section tracking drives the dock label and progress bar; the dock theme inverts per section background | §The IO + progress mechanism; §Pattern 3 (the theme swap must hold its vars outside the tween call — `phase-03-props.ts:423-425`); §Pitfall P2 |
| HEADER-04 | Anchor clicks scroll through Lenis with the −56px offset and move focus to the target heading | §The `anchors` amendment (Lenis source read this session); §Pitfall P1 (Lenis does **not** honour `defaultPrevented`, so the React `onComplete` is dropped); §The focus move |
| I18N-01 | Every new string lives in `messages/en.json` and `messages/pt-BR.json` — no hardcoded copy | §i18n completeness — the three strings in `src/app/[locale]/error.tsx` and the `phase-02-boundary.ts` blocker; §Pitfall P5 |
| I18N-02 | Nav labels, cursor labels, and dock labels are localized | §The dock label (`resolveLocalized(NAV_ITEMS[i].label, …)`, content not keys); §i18n completeness (the `cursor.*` keys are Phase 8's) |
| I18N-03 | The language toggle switches locale client-side with the Flip pill animation | §Pattern 5 (the recorded CSS substitution, D-14); the existing `router.push(pathname, { locale })` mechanism survives |
| SEO-01 | Per-locale metadata (title, description, OG image) refreshed to the AI Full-Stack positioning | §The per-locale metadata surface; §Pattern 6 (`opengraph-image.tsx`); §Pitfall P6 (Satori colour support) |
</phase_requirements>

## Summary

Phase 7 is a **glue phase with four hard constraints and one probe-lattice trap**. The glue is genuinely new code — a CSS morph between two states of one nav node, two hooks, a docked pill, and a metadata surface — but almost none of it is hard in isolation. What makes the phase risky is that it edits **five files that committed probes read** (`layout.tsx`, `tokens.ts`, `error.tsx`, `header.tsx`/`navbar.tsx`/`navbar-link.tsx`) and one file (`error.tsx`) whose **zero-import constraint is load-bearing for a probe that renders it without a provider**.

Three findings dominate everything else, and all three were established by reading source this session rather than by inference:

1. **`src/app/[locale]/error.tsx` cannot use `next-intl` without turning `phase-02-boundary.ts` RED.** `scripts/probe/run.cjs:62` runs that probe with `conditions: []`, and `phase-02-boundary.ts:42` does `import ErrorBoundary from '@/app/[locale]/error'` then `renderToStaticMarkup(createElement(ErrorBoundary, { error, reset }))` with **no `NextIntlClientProvider`**. `WINDOWS.md` entry 4 records the reason verbatim: "the plan forbids extra imports so the boundary probe can load the module without a provider." The UI-SPEC's Copywriting Contract asks the `Try again` label to move to `messages` and close entry 4; that move is a **probe amendment**, not a one-line edit. The good news: the key already exists — `messages/en.json:66` `"retry": "Try again"` and `messages/pt-BR.json` `"retry": "Tentar novamente"` — so only the *read* is missing, and the phase can close entry 4 by wrapping the probe's two `createElement` calls in `NextIntlClientProvider` (a two-line change) or leave entry 4 open and record why.

2. **Lenis does NOT honour `event.defaultPrevented`.** `node_modules/lenis/dist/lenis.mjs:548-563` — the whole `onClick` handler — filters the event path for same-host/same-pathname anchors and calls `this.scrollTo(target, options)` with **no `defaultPrevented` check anywhere**. The UI-SPEC's conflict #15 hedges on this ("If Lenis honours `defaultPrevented`, the object form is inert for intercepted links"); it does not. Therefore for a nav click **both** handlers run: React's (root-container listener, bubble phase) calls `preventDefault()` + `scrollTo(offset −56, duration 1.2, ease handoff, onComplete: focusHeading)`; then Lenis's own window-level listener calls `scrollTo('#skills', { offset: −56 })`, and `Animate.fromTo` **replaces** the in-flight animation's `onUpdate` closure — so the React handler's `onComplete` **never fires**. The consequences for HEADER-04 are concrete: the focus move must not depend on `onComplete`, and the object form must carry `duration` (not just `offset`) or the landing loses the spec's ~1.2 s. The `handoff` ease cannot travel in the object (it lives in the import-free `tokens.ts`), so the phase must either accept Lenis's default easing on that path and record it, or make React's handler authoritative for nav clicks.

3. **`phase-03-props.ts` is a positive allowlist, not a negative grep for four names.** `scripts/probe/phase-03-props.ts:423-425` is verbatim `function isViolatingKey(key: string): boolean { return !ANIMATED_PROPERTIES.has(key) && !NON_PROPERTY_KEYS.has(key) }`. `backgroundColor` and `color` appear in **neither** the 38-entry `ANIMATED_PROPERTY_ALLOWLIST` (lines 65-104) nor the 53-entry `NON_PROPERTY_CONFIG_KEYS` (lines 110-165), and the tree-wide clause asserts **set equality** between the violating-file set and the two-entry `EXCEPTIONS` list. So the UI-SPEC's §3e item 7 and C6 ("Neither key contains `width`/`height`/`top`/`left`, so `phase-03-props.ts`'s negative grep stays green") is **wrong as written**: `gsap.to(root, { backgroundColor: X, color: Y, … })` in `dock.tsx` makes it a third violating file and the suite goes RED. The resolution is already in the repo — `src/components/sections/hero-seam.tsx:31-37` documents the exact precedent: *"A `--custom-property` key in a tween config would not be on `phase-03-props.ts`'s allowlist, and its tree-wide violation set is locked by set equality"* — so the theme tween must **spread a vars object held in `dock-constants.ts`**. `objectEntries`' key regex is `/^([A-Za-z_$][\w$]*)\s*:/` (line 323), so a `...DOCK_THEME_TWEEN` spread contributes **no key** and the tween call's own keys reduce to `duration`/`ease`, both already allowlisted.

**Primary recommendation:** Build the phase as **four waves** in this order — (W1) the metadata surface + `messages` sweep, because it is the only wave that edits `layout.tsx` and `error.tsx` and both are probe-constrained; (W2) the two hooks and `dock-constants.ts`, because the dock's data shape is what the morph renders; (W3) the top-nav rework + magnet, because `data-nav-item` carriers and the indicator geometry are the phase's most-pinned surface; (W4) `dock.tsx` + the `anchors` amendment, in **one commit** with its D-02 restatement and the `WINDOWS.md` entry-16 citation (D-10/C2). Re-run `npm run probe` after **every** task and record the `phase-03-budget` byte line; only the W4 `anchors` task may move it, and by ≤ 40 B.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Nav markup (4 items, real `<a href="#…">`) | **Client (React leaf)** | — | The items must read `useLocale()` for `resolveLocalized` and `useLenis()` for the anchor handler; `navbar-link.tsx` is already `'use client'` (`navbar-link.tsx:1`). `NAV_ITEMS` stays data-layer content. |
| The sliding indicator | **Client (CSS/DOM)** | — | One absolutely-positioned element inside the pill, driven by `transform`/`width` transitions. No JS per frame: the hover handler writes `translateX`/`width` as inline style targets and the stylesheet does the easing. |
| The magnetic CV button | **Client (pointer events)** | — | A `pointermove` listener on the wrapper computing `(cursor − center) × 0.35`, released by a GSAP tween. Must be gated on `NAV_HOVER_QUERY` and not mounted under reduce. |
| The nav↔dock morph | **Client (CSS transition)** | — | One shared DOM node, one `transition` declaration, a `data-*` state attribute flipping at the 80px threshold. **No GSAP, no `Flip`** (D-01). This is the tier that keeps the morph inside 85 B of charged headroom. |
| Active-section tracking | **Client (IntersectionObserver)** | Browser layout | Six `IntersectionObserver`s, one per anchored section root, at `rootMargin '-45% 0px -45%'`. Owns the section→`data-bg` mapping. Writes attributes; animates nothing. |
| The scroll-progress bar | **Client (`gsap.quickSetter`)** | — | A fixed 96px element written through `quickSetter(el, 'scaleX')`; never `width`. The accessible value (`role="progressbar"` + `aria-valuenow`) is a React state write on the wrapper, so the a11y tree tracks the same `--p`. |
| The dock theme swap | **Client (GSAP colour tween)** | CSS custom properties | `backgroundColor`/`color` interpolated by one GSAP tween reading `EASES.soft.gsap`; the *values* are CSS variables so the palette stays single-sourced. The vars object must live outside the tween call (§Pitfall P2). |
| Anchor handling | **Client (React handler)** + **Scroll engine (Lenis)** | — | Two handlers fire per click. The engine's document-level interception is owned by `LENIS_CONFIG.anchors` (the D-09 object form); the React handler owns `preventDefault()` discipline, the focus move and the reduced-motion fallthrough. |
| The focus move | **Client (DOM `focus()`)** | — | `element.focus({ preventScroll: true })` on `#<id>-heading`; the five headings carry a static `tabindex="-1"`. Must be scheduled independently of Lenis's `onComplete` (§Pitfall P1). |
| Per-locale metadata | **Server (Next.js Metadata API)** | Build time | `generateMetadata` in `src/app/[locale]/layout.tsx` (a Server Component, pinned by two probes) composes title/description/`openGraph`/`alternates`/`metadataBase`. `next/og`'s `ImageResponse` runs at **build time** for both locales. |
| The language toggle | **Client (React + CSS)** | — | `router.push(pathname, { locale })` via `@/i18n/navigation`; the active-pill slide and the content cross-fade are CSS transitions (D-14's recorded substitution). |
| The `messages` sweep | **Build time / request time** | Server | Static JSON read by `getMessages`/`useTranslations`. No runtime cost beyond the existing provider. |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---|---|---|---|
| `next` | **15.2.4** (pinned, no caret — `package.json:61`) | App Router, Metadata API, `next/og`, `generateStaticParams` | Already the framework; `generateMetadata` and the `opengraph-image` file convention are the framework's own surfaces. `[VERIFIED: package.json:61]` |
| `next-intl` | **^4.3.12** | Locale routing, `getMessages`, `useTranslations`, `getTranslations` | Already installed and wired (`src/i18n/request.ts` via `createNextIntlPlugin` in `next.config.ts`). `[VERIFIED: package.json:62, next.config.ts:6]` |
| `lenis` | **^1.3.27** | The one scroll engine; `anchors` object form; `scrollTo` | Already installed; `LENIS_CONFIG` is the spec's `scrollEngine.config` verbatim (D-02). `[VERIFIED: package.json:57, node_modules/lenis/dist/lenis.d.ts:234]` |
| `gsap` | **^3.12.7** | `quickSetter` for the progress bar; one colour tween for the dock theme; `parseEase` for the anchor handler | The registry (`EASES`) is already the only ease source (`eases.ts:14-20`); `ScrollTrigger`/`SplitText` are the only registered plugins. `[VERIFIED: package.json:55, src/providers/motion-provider.tsx:24]` |
| `lucide-react` | **^0.545.0** | The docked CV icon (`download` at 18px) | Already installed and named by the spec's `docked.pillContents[3].icon`. `[VERIFIED: package.json:58]` |

### Supporting

| Library | Version | Purpose | When to Use |
|---|---|---|---|
| `class-variance-authority` | **^0.7.1** | The dock's closed 3-key `DOCK_THEMES` variant map and the nav pill's base shape | CONVENTIONS (a) requires `cva` for closed variant sets. Already on the motion-layer import allowlist, so importing it from an uncharged dir is free. `[VERIFIED: package.json:50, scripts/probe/phase-03-budget.ts:76-83]` |
| `@/components/ui/button` (`buttonVariants`) | installed (57 files) | The CV affordance's base shape and `variant="tertiary"` (permit #4) | **Compose, never fork.** `download-cv-button.tsx:14` already ships `variant="tertiary"`. `src/components/ui/` must stay byte-untouched. `[VERIFIED: src/components/download-cv-button.tsx:14]` |
| `node:fs/promises` + `node:path` | Node builtins | Reading `public/fonts/*.otf` at module scope for the OG image's fonts | Only if the OG composition needs a non-default font — see §Pitfall P6. `[CITED: nextjs.org/docs/app/api-reference/functions/image-response]` |
| `@vercel/og` (bundled in `next`) | ships `noto-sans-v27-latin-regular.ttf` | The default font Satori uses when no `fonts` option is given | Zero-config path for the OG image. `[VERIFIED: node_modules/next/dist/compiled/@vercel/og/noto-sans-v27-latin-regular.ttf exists]` |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|---|---|---|
| The `anchors` object form (D-09) | A `stopPropagation()` in the React nav handler so Lenis's window listener never runs | React's `onComplete` would then be authoritative (full 1.2 s + `handoff` + focus). **Refused by D-09/D-10**, which mandate the object form; and it would change `about-cta.tsx`/`back-to-top.tsx`, which C3 holds. Named here because it is the only shape that satisfies the ease clause fully. |
| A GSAP colour tween for the theme swap | A CSS `transition: background-color …, color …` | The spec's `soft` ease has **no `css` member** (`eases.ts:19` — `soft: { gsap: 'power1.out' }`), and D-07 coins nothing, so a CSS mirror would invent a bezier. `[VERIFIED: src/lib/motion/eases.ts:14-20]` |
| `next/og` `ImageResponse` | A static PNG in `public/` per locale | D-15 mandates zero binary asset and zero `remotePatterns`; a static PNG would need two files and would not be regenerated from the message files. |
| `src/hooks/` for the two hooks | A dock-local module | Either is permitted by D-05; `src/hooks/` matches the three existing precedents and is uncharged. |
| `ui/progress` for the dock bar | The fixed 96px `quickSetter` bar | `ui/progress` animates `width` and is disqualified twice (`01-UI-SPEC.md:113`, `03-CONTEXT.md:175`). |

**Installation:** **none.** This phase adds no dependency. `npm run probe`, `npx tsc --noEmit` and `next lint` are the gates; `package.json` and the lockfile must be byte-untouched (the Phase 6 precedent, `06-04-SUMMARY.md`).

**Version verification:** All five core packages were read from `package.json` this session rather than recalled. `next` is pinned to an exact `15.2.4`; `gsap`, `lenis`, `next-intl`, `lucide-react` and `class-variance-authority` are carets resolved in the committed lockfile. The `lenis` **runtime** behaviour that matters here (the `onClick` interception and the `scrollTo` arithmetic) was read from `node_modules/lenis/dist/lenis.mjs:548-563,752-790` and its types from `lenis.d.ts:234` — i.e. from the installed artefact, not from a changelog.

## Package Legitimacy Audit

**No package is installed by this phase.** Phase 7 adds zero dependencies: every value it introduces lands in `globals.css`, the two new `*-constants.ts` modules, `src/lib/seo/metadata.ts`, the reworked section components, or `src/hooks/`. The spec's `implementation.i18n` names `next-intl` and the spec's metadata row names `next/og` — both are already installed (`next-intl` is a declared dependency; `next/og` is a subpath of the pinned `next`), so neither is a new package and neither requires a registry check.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | **No packages installed this phase** |

**Packages removed due to [SLOP] verdict:** none — no package was proposed.
**Packages flagged as suspicious [SUS]:** none.

*The `Package Legitimacy Gate` protocol therefore has no subjects. If a later task decides to add a dependency (e.g. a font-conversion helper for the OG image), that task must run `gsd-tools query package-legitimacy check --ecosystem npm <pkg>` before installing and tag the package `[ASSUMED]` unless it is confirmed by official documentation **and** the check returns `OK`. The cheapest correct answer is to add no dependency: the OG image needs no new package, because Satori's default font ships inside `next`.*

## The probe lattice

> **This is the section the phase lives or dies on.** Phases 5 and 6 both recorded that committed pins move when a phase changes the surfaces they measure, and that exactly some may be amended while the rest are held. Every clause below was read from the probe source **this session**; the verbatim text is quoted so the planner can grep for it.

### The eight surfaces Phase 7 touches, and the probe that reads each

| # | Surface Phase 7 edits | Probe(s) reading it | Clause (verbatim) | Disposition |
|---|---|---|---|---|
| 1 | `src/app/[locale]/layout.tsx` | `phase-03-raf.ts`, `phase-03-debug.ts`, `phase-04-hero.ts`, `phase-04-entrance.ts` | see §Layout pins below | **HOLD** — all four clauses unamended |
| 2 | `src/lib/motion/tokens.ts` | `phase-03-raf.ts` (one-loop counts), `phase-04-entrance.ts` (`NAV_STAGGER_SELECTOR`), `phase-03-budget.ts` (charged path) | see §`tokens.ts` pins below | **AMEND, recorded, one commit** (D-09/D-10) |
| 3 | `src/app/[locale]/error.tsx` | `phase-02-boundary.ts` | `import ErrorBoundary from '@/app/[locale]/error'` + two `renderToStaticMarkup` calls with **no provider** | **AMEND the probe, or hold the label** — see §Pitfall P5 |
| 4 | `src/components/sections/{header,navbar,navbar-link}.tsx` | `phase-04-entrance.ts` (the `[data-nav-item]` carrier list) | `CARRIER_FILES` at `:65-72`; the count is **logged, not asserted** | **HOLD the attribute; ADD a per-file assertion in `phase-07-header.ts`** |
| 5 | `src/components/sections/{about,skills,projects,experience,contact}.tsx` (five `tabindex="-1"` additions) | `phase-04-about.ts` (`<h2` counts), `phase-06-a11y.ts` (the moved headings) | `count(about, '<h2') !== 1` etc. | **HOLD** — adding an attribute does not change a tag count |
| 6 | `src/app/[locale]/page.tsx` — **not edited** | `phase-03-primitives.ts` + `phase-04-about.ts` | the `0/0/0/0` tuple, below | **HOLD — and the dock must not enter it** |
| 7 | `src/components/ui/` — **not edited** | none (the constraint is a `git diff --stat` gate, not a probe) | — | **HOLD** (C9) |
| 8 | `messages/{en,pt-BR}.json` | none | — | free to edit; `phase-07-i18n.ts` is the new pin |

### 1. `layout.tsx` — four probes, five clauses, all HOLD

`layout.tsx` is the phase's most-pinned file. Every clause below reads it as **text** (three of the four through `stripComments`), so the metadata work must not delete or rename any of these strings.

| Probe | Line | Clause (verbatim) | What it means for Phase 7 |
|---|---|---|---|
| `phase-03-raf.ts` | `649-650` | `stripComments(read(LAYOUT)), PROVIDER_MOUNT` where `PROVIDER_MOUNT = '<MotionProvider'` (`:81`) | `<MotionProvider` must appear exactly once. Adding `metadataBase`/`openGraph` to `generateMetadata` does not touch it. |
| `phase-03-debug.ts` | `270-277` | `if (count(layout, '<DebugOverlay') !== 1) { fail(…) }` and `if (stripComments(layout).includes('use client')) { fail('the locale layout must stay a Server Component and gain no client directive') }` | `<DebugOverlay` exactly once; **no `'use client'` anywhere in the file.** A client-component extraction for the metadata work would break this. |
| `phase-04-hero.ts` | `634-646` | `count(layout, '<HeroPointerOverlay') !== 1` → fail; `count(layout, '<MotionProvider') !== 1` → fail; `layout.includes('use client')` → fail | Same three facts, re-asserted. |
| `phase-04-entrance.ts` | `412-429` | `layoutSource.includes('dataset.entrance')`, `layoutSource.includes('setTimeout')`, `layoutSource.includes('ENTRANCE_GATE_SAFETY_MS})')` | The pre-paint gate script is a **single module-level constant** (`layout.tsx:56`). Phase 7 must not reformat or re-indent it; the `ENTRANCE_GATE_SAFETY_MS})` needle is exact. |

**Consequence:** `generateMetadata` may be rewritten freely (it is not read by any probe), but `generateStaticParams`, the `ENTRANCE_GATE_SCRIPT` constant, the `<html lang={locale}>` attribute and the four provider mounts must survive verbatim. `<html lang={locale}>` is at `layout.tsx:108` and is **not** probe-pinned — but the UI-SPEC binds it to `LOCALE_LANG_CODES[locale]` (`01-UI-SPEC.md:689`).

### 2. `tokens.ts` — the one charged change, and three pins around it

`src/lib/motion/tokens.ts:21` is verbatim `anchors: true,` inside `LENIS_CONFIG`. The two anchor constants are at `:33` (`export const LENIS_ANCHOR_OFFSET = -56`) and `:36` (`export const LENIS_ANCHOR_DURATION = 1.2`).

| Pin | Probe | Clause | Disposition |
|---|---|---|---|
| The charged-path sum | `phase-03-budget.ts:65-69` (`MOTION_LAYER_PATHS`) | sums `src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx` | **The `anchors` edit is the only charged change.** Baseline `total 61355 ceiling 61440 headroom 85`; the edit's measured cost is ≤ 40 B. |
| `NAV_STAGGER_SELECTOR` | `phase-04-entrance.ts:381-383` | `if (!tokens.includes(\`export const NAV_STAGGER_SELECTOR = ${NAV_SELECTOR_LITERAL}\`))` where `NAV_SELECTOR_LITERAL = "'[data-nav-item]'"` (`:75`) | **HOLD byte-exact.** `tokens.ts:172` is `export const NAV_STAGGER_SELECTOR = '[data-nav-item]'`. |
| The one-loop counts | `phase-03-raf.ts:100-111` (`ONE_LOOP_COUNTS`) | seven needles each counted on comment-stripped text, including `new Lenis(`, `lenis.on('scroll', ScrollTrigger.update)`, `ScrollTrigger.refresh(` | **HOLD.** None is in `tokens.ts`, but the `anchors` object must not add a second `new Lenis(` anywhere. |
| The plugin set | `phase-03-raf.ts:97` `PLUGIN_ALLOWLIST = ['ScrollTrigger', 'SplitText']` | set equality at `:555` | **HOLD.** `grep -c 'gsap.registerPlugin'` over the phase's files must be **0** (C5). |
| The ease registry | `eases.ts:14-20` (not `tokens.ts`, but the same charged dir) | five names, `css` on `entrance` and `ui` only | **HOLD.** No sixth name, no coined bezier (D-07). |

### 3. `src/app/[locale]/error.tsx` — the lattice's one genuine trap

`phase-02-boundary.ts` is the **only** probe that runs with `conditions: []` (`run.cjs:62`) and the **only** one that imports a rendered React leaf from `src/app/`. It asserts six things about the markup:

| Assertion | Line | Verbatim needle |
|---|---|---|
| marker | `44` | `const BOUNDARY_MARKER = 'data-error-boundary'` |
| exactly one `<h1>` carrying the locked role | `50`, `76-88` | `const HEADING_ROLE = 'text-card-title-md'` |
| the button carries the offset width **and** the offset colour | `52-54`, `99-109` | `const RING_OFFSET_WIDTH = 'focus:ring-offset-2'` / `const RING_OFFSET_COLOR = 'ring-offset-background'` |
| `globals.css` declares the theme entry | `60`, `111-115` | `const THEME_ENTRY = '--color-background: var(--background)'` |
| the digest is presence-gated | `119-135` | sentinel round-trip |
| the home affordance | `56`, `153-157` | `const HOME_HREF = 'href="/"'` |

And it renders the module **with no provider**: `:170-175` are `renderToStaticMarkup(createElement(ErrorBoundary, { error: withDigest, reset }))` and the same for `withoutDigest`.

The file currently carries **three** hardcoded English strings, not one: `error.tsx:50` `the content could not load`, `:61` `Try again`, `:64` `home`. `WINDOWS.md` entry 4 names only `Try again` and records the constraint: *"Deliberate: the plan forbids extra imports so the boundary probe can load the module without a provider."* The UI-SPEC's file table and Copywriting Contract both ask for the `Try again` move. **Three viable dispositions**, in order of preference:

- **(a) Amend `phase-02-boundary.ts` to wrap both renders in `NextIntlClientProvider`.** The provider is importable in a `conditions: []` process (it is a client component; it does not need `react-server`), and the probe already imports `react`/`react-dom/server`. The probe must then load a message object — either `require('../../messages/en.json')` or a two-key literal. This is a **two-to-four-line amendment to a committed pin**, and it must be recorded as such (the Phase 5/6 precedent: *"Both committed probe pins are amended in the same commit as the page move, neither loosened"*).
- **(b) Leave entry 4 open and record why**, scoping I18N-01 to the strings the phase *introduces*. This is defensible on the requirement's own wording ("Every **new** string lives in `messages/…`") and on the file's own header comment (`error.tsx:26-27`: *"The heading's user-facing string is an English source string pending Phase 7's I18N-01 sweep"*). It leaves the ledger at `open_count 6`.
- **(c) Keep the module dependency-free and pass the strings as props** — impossible, because `error.tsx` is a route-segment boundary whose props come from Next.js, not from a caller.

**Whichever is chosen must be named in the plan.** The probe's other five assertions (marker, `<h1>` + role, the two ring classes, the theme entry, `href="/"`) are **HOLD** and the file must keep them.

### 4. The six `data-nav-item` carriers — a logged count, not an assertion

`phase-04-entrance.ts:64-72` declares the list verbatim:

```ts
/** The six header files that carry the additive `data-nav-item` attribute (D-11). */
const CARRIER_FILES: readonly string[] = [
  'src/components/ui/logo.tsx',
  'src/components/sections/navbar.tsx',
  'src/components/sections/navbar-link.tsx',
  'src/components/language-switcher.tsx',
  'src/components/download-cv-button.tsx',
  'src/components/sections/header.tsx',
]
```

But `CARRIER_FILES` is used **only** at `:498-503`, inside a `console.log`:

```ts
  const carrierCount = CARRIER_FILES.reduce(
    (total, file) => total + count(read(file), 'data-nav-item'),
    0,
  )
  console.log(
    `phase-04-entrance positions ${JSON.stringify(atValues)} carriers ${carrierCount} layer z-85 built-css ${builtCssState}`,
  )
```

**There is no per-file assertion.** A carrier that loses `data-nav-item` produces a smaller logged number and the suite stays green — while the entrance's nav-stagger step silently stops animating it, which is exactly the `WINDOWS.md` entry-14 defect class (`"the entrance nav-stagger step leaves one of its five targets hidden forever"`). The UI-SPEC's A16 asserts *"every one still does"*; the committed probe does not. **The phase must add the per-file assertion in `phase-07-header.ts`** (six files, each `count(file, 'data-nav-item') >= 1`), or A16 is a claim with no carrier.

The other two clauses in that probe read `entrance-screen.tsx` and `hero-constants.ts`, which Phase 7 does not edit — **HOLD**: `NAV_STAGGER_SELECTOR` is read (`:373-374`), the literal `'[data-nav-item]'` is **not** inlined in the entrance file (`:376-380`), and clause 7's `NAV_STAGGER_TO` shape (`:446-478`) including `NAV_LEAF_FILTER = 'element.querySelectorAll(NAV_STAGGER_SELECTOR).length === 0'` (`:81`).

### 5. The page-surface tuple — the dock must not enter it

Two mutually-constraining pins, in two files. `phase-03-primitives.ts:562-571`:

```ts
  const pageSource = read(PAGE_FILE)
  const splitWraps = count(pageSource, '<SplitReveal')
  const headingWraps = countMatches(pageSource, /variant=["']heading["']/g)
  const eyebrowWraps = countMatches(pageSource, /variant=["']eyebrow["']/g)
  const revealWraps = count(pageSource, '<Reveal')
  if (splitWraps !== 0 || headingWraps !== 0 || eyebrowWraps !== 0 || revealWraps !== 0) {
    fail(
      `the demo surface must carry zero split wraps and zero generic wraps — one ScrollTrigger per section, measured ${splitWraps} split / ${headingWraps} heading / ${eyebrowWraps} eyebrow / ${revealWraps} generic`,
    )
  }
```

And `phase-04-about.ts:390-401`, which asserts those four `!== 0` literals by regex so that amending one alone leaves the suite RED:

```ts
  const amended: readonly [RegExp, string][] = [
    [/splitWraps\s*!==\s*0/, 'splitWraps !== 0'],
    [/headingWraps\s*!==\s*0/, 'headingWraps !== 0'],
    [/eyebrowWraps\s*!==\s*0/, 'eyebrowWraps !== 0'],
    [/revealWraps\s*!==\s*0/, 'revealWraps !== 0'],
  ]
```

`PAGE_FILE` is `src/app/[locale]/page.tsx` — the file that mounts `<Header className="max-w-[1920px]" />` (`page.tsx:32`). **The dock must not be mounted as a sibling in `page.tsx`** (it would not be a `<Reveal>`/`<SplitReveal>` so the tuple would survive, but it would create a second fixed chrome node at z-70, which §3d forbids). The dock is **the header root in its second state** — the same DOM node — so `page.tsx` needs no edit at all. **HOLD both pins, unamended.**

### 6. The `EYEBROW_SEPARATOR` per-file pin — the dock must not reuse the constant

`phase-04-about.ts:212-219`:

```ts
  if (count(about, 'EYEBROW_SEPARATOR =') !== 1) {
    fail(
      `${ABOUT_FILE} must declare EYEBROW_SEPARATOR exactly once, measured ${count(about, 'EYEBROW_SEPARATOR =')}`,
    )
  }
  if (!/EYEBROW_SEPARATOR = ' — '/.test(about)) {
    fail(`${ABOUT_FILE}'s EYEBROW_SEPARATOR is not the locked literal ' — ' (space, em dash, space)`)
  }
```

This is scoped to `ABOUT_FILE` and to the per-file declaration count, and `phase-06-a11y.ts` extends the same per-file shape to the three moved headings. The dock's `DOCK_LABEL_SEPARATOR = ' · '` (D-07) is a **different literal in a different file** — so the pin is untouched **provided `dock.tsx`/`dock-constants.ts` contain the string `EYEBROW_SEPARATOR` zero times**. C13 already asserts this; the research confirms the pin's exact shape so the new assertion is a mirror, not a guess.

### 7. The anchor call-site pin — `phase-04-about.ts:302-304` is **not** amended

The UI-SPEC's conflict #15 claims `phase-04-about.ts:302-303` stays green untouched. **Verified, and the claim is correct.** The clause reads:

```ts
  if (!cta.includes('LENIS_ANCHOR_OFFSET') || !cta.includes('LENIS_ANCHOR_DURATION')) {
    fail(`${CTA_FILE} must read LENIS_ANCHOR_OFFSET and LENIS_ANCHOR_DURATION rather than the literals`)
  }
  if (cta.includes('-56') || cta.includes('1.2')) {
    fail(`${CTA_FILE} carries an anchor literal instead of the token (D-16)`)
  }
```

`CTA_FILE` is `src/components/sections/about-cta.tsx` **only** (`:296-297`: `const ctaSource = read(CTA_FILE); const cta = stripComments(ctaSource)`). It does **not** read `navbar-link.tsx`, `dock.tsx` or `header-constants.ts`. Phase 7 does not edit `about-cta.tsx`, so the pin stays green **with no amendment**. The new nav handler's own two constants must be re-exports from `tokens.ts`, never literals, and `header-constants.ts` must satisfy the same "no `-56`, no `1.2`" discipline if the planner chooses to assert it there too.

**One caveat the UI-SPEC does not name:** `back-to-top.tsx` is the **second** `lenis.scrollTo` call site. It is **not** pinned by this clause (the pin is `CTA_FILE`-scoped) but `phase-06-contact.ts` reads it. Adding `stopPropagation()` or changing its arguments would need a `phase-06-contact.ts` check; leaving it alone is the safe path.

### 8. The plugin-set equality, the budget byte line, and the rest

| Pin | Location | Verbatim | Disposition |
|---|---|---|---|
| plugin set equality | `phase-03-raf.ts:97,555` | `const PLUGIN_ALLOWLIST = ['ScrollTrigger', 'SplitText'] as const` | **HOLD.** No `Flip`, no `ScrollToPlugin`. |
| tree-wide tween-key allowlist | `phase-03-props.ts:423-425` | `return !ANIMATED_PROPERTIES.has(key) && !NON_PROPERTY_KEYS.has(key)` | **HOLD the list, CHANGE the code shape** — see §Pitfall P2. |
| the two-entry exception list | `phase-03-props.ts:166-183` (`EXCEPTIONS`) | set equality at `:534` `assertSetEquals('the violating-file set vs the declared exception list', violatingFiles, declared)` | **HOLD — do not add a third entry.** |
| the negative frame-source bans | `phase-03-raf.ts:113-119` (`ABSENT_ACROSS_SRC`) | `requestAnimationFrame(`, `autoRaf: true`, `scrollerProxy`, `invalidateOnRefresh: false` across all of `src/` | **HOLD.** The IO + `quickSetter` design creates none of these. |
| the budget byte line | `phase-03-budget.ts:65-69` | baseline `phase-03-budget total 61355 ceiling 61440 headroom 85` | **MOVES ONLY on the `anchors` task, by ≤ 40 B.** |
| the import allowlist | `phase-03-budget.ts:76-83` | seven specifiers: `lenis`, `gsap`, `gsap/ScrollTrigger`, `gsap/SplitText`, `@gsap/react`, `react`, `class-variance-authority` | **HOLD.** `next-intl`, `lucide-react`, `next/og`, `next` and `@/lib/presentation/*` are reachable only from uncharged dirs. |
| `ui/` byte-untouched | not a probe (a `git diff --stat` gate, C9) | — | **HOLD** — 57 files, zero commits. |
| `docs/CONVENTIONS.md` unedited | not a probe (C-list item) | — | **HOLD** — the dock is chrome at z-70, so the closed layer list is unchanged. |
| the fallback matrix | `phase-03-fallback.ts:321-328` walks `FALLBACK_MATRIX`'s object literal and compares cell-by-cell to `spec.interactionArchitecture.fallbackMatrix` (`:384`) | — | **HOLD — do not edit `src/lib/motion/fallback-matrix.ts`.** The phase's fallback behaviour must be *consistent with* the matrix, not added to it. |

**Summary of the lattice:** **nine** clauses are HOLD-and-untouched (`layout.tsx` ×5, `NAV_STAGGER_SELECTOR`, the entrance clauses, the page-surface tuple ×2, the `EYEBROW_SEPARATOR` pin, the `about-cta` two-constant pin, the plugin set, the tween-key allowlist, the two-entry exception list, the fallback matrix); **one** clause is an explicit recorded amendment (`tokens.ts`'s `anchors`, C2); **one** clause (`phase-02-boundary.ts`) must be either amended (disposition a) or explicitly held with the entry left open (disposition b); and **one** new assertion is owed that no existing probe carries (the six `data-nav-item` carriers).

## Architecture Patterns

### System Architecture Diagram

```
                    ┌─────────────────────────────────────────────────────────┐
   document scroll  │  ONE node: <header>  (fixed, z-70, data-nav-item)       │
   ────────────────►│    data-dock-state = "top" | "docked"  (CSS transition)  │
        │           │    data-bg          (written by the IO)                │
        │           │    data-dock-theme  (written from data-bg)             │
        │           │    --p              (written by the IO)                 │
        │           │                                                         │
        │           │   ┌─ top state ───────────┐  ┌─ docked state ────────┐ │
        │           │   │ logo · nav pill · tog │  │ badge·label·bar·icon  │ │
        │           │   │  ├ indicator (abs)    │  │  (same node, morphed) │ │
        │           │   │  └ 4 × <a href="#…">  │  └───────────────────────┘ │
        │           │   └───────────────────────┘                            │
        │           └───────────┬──────────────────────────┬─────────────────┘
        │                       │                          │
        │        ┌──────────────▼───────────┐   ┌──────────▼──────────────────┐
        │        │ use-active-section.ts    │   │ use-scroll-progress.ts      │
        │        │ 6 × IntersectionObserver │   │ gsap.quickSetter(bar,       │
        │        │ rootMargin -45%/-45%     │──►│   'scaleX') on --p          │
        │        │ writes data-active/bg/--p│   │ + aria-valuenow (React)     │
        │        └──────────────┬───────────┘   └─────────────────────────────┘
        │                       │
        │                       ▼
        │            DOCK_SECTIONS (6 anchored shells)
        │            data-bg ∈ {dark, green, cream}
        │                       │
        │                       ▼
        │            DOCK_THEMES[bg]  (closed 3-key cva)
        │                       │
        │                       ▼
        │            one GSAP colour tween (backgroundColor, color)
        │            reading EASES.soft.gsap  ── vars spread from dock-constants
        │
        ▼
   scrollY > 80 ──► data-dock-state = "docked"   (CSS: width/radius/transform, 380ms)
   scrollY < 80 ──► data-dock-state = "top"

   NAV CLICK
   ─────────
   <a href="#skills"> ──click──┬──► React handler (root-container listener)
                               │      if (!lenis) return            ← D-12 native fallthrough
                               │      preventDefault()
                               │      lenis.scrollTo('#skills', {offset:-56, duration:1.2,
                               │                                 easing: parseEase(handoff),
                               │                                 onComplete: focusHeading})
                               │      focusHeading() also scheduled on a 1300ms belt
                               │
                               └──► Lenis window listener (Lenis.onClick, anchors object)
                                      → scrollTo('#skills', {offset:-56, duration:1.2})
                                      → REPLACES the in-flight animation (onComplete dropped)
                                      → lands at −56, ease = Lenis default

   METADATA (build time, per locale)
   ─────────────────────────────────
   [locale]/layout.tsx  generateMetadata ──► title/description/openGraph/alternates/metadataBase
   [locale]/opengraph-image.tsx  ImageResponse ──► 1200×630 PNG, one per locale
```

### Recommended Project Structure

```
src/
├── app/[locale]/
│   ├── layout.tsx                     # EDIT — metadataBase, openGraph, alternates, lang
│   ├── opengraph-image.tsx            # NEW — ImageResponse, per locale
│   └── error.tsx                      # EDIT — probe-constrained (see §Pitfall P5)
├── components/
│   ├── sections/
│   │   ├── header.tsx                 # EDIT — the one node, both states, the state attr
│   │   ├── navbar.tsx                 # EDIT — the pill, the indicator, the 4-item <ul>
│   │   ├── navbar-link.tsx            # EDIT — one <a>, the anchor handler, the focus move
│   │   ├── dock.tsx                   # NEW — the docked contents + the theme tween
│   │   ├── header-constants.ts        # NEW — nav/indicator/magnet/anchor constants
│   │   └── dock-constants.ts          # NEW — observer/label/progress/theme constants
│   ├── magnetic-button.tsx            # NEW — section-local magnet (D-04)
│   ├── download-cv-button.tsx         # EDIT — a real <a download> + the hook's onClick
│   └── language-switcher.tsx          # EDIT — the shared active pill, the messages labels
├── hooks/
│   ├── use-active-section.ts          # NEW — 6 IntersectionObservers (D-05)
│   └── use-scroll-progress.ts         # NEW — quickSetter on the 96px bar (D-05)
├── lib/seo/metadata.ts                # NEW — SITE_ORIGIN, OG_SIZE, SITE_ROLE, builders
└── globals.css                        # EDIT — the §3a variables
scripts/probe/
├── phase-07-header.ts                 # NEW
├── phase-07-dock.ts                   # NEW
├── phase-07-i18n.ts                   # NEW
├── phase-07-metadata.ts               # NEW
└── run.cjs                            # EDIT — four entries appended to PROBES
```

### Pattern 1: The CSS morph mechanics — how one node becomes two states

**What:** the `<header>` root carries a single state attribute; the nav node's geometry, the items' visibility and the dock contents' visibility are all functions of that attribute, expressed as CSS. **No GSAP, no `Flip`, no unmount.**

**Why this shape and not `Flip`:** `phase-03-raf.ts:97` + `:555` lock the registered plugin set to exactly `{ScrollTrigger, SplitText}` by set equality, and `Flip.min.js` is 9,566 B gz against 85 B of charged headroom. The spec's own observable is `dockMorph.duration: 0.38`, which a CSS `transition` satisfies exactly.

**Which properties, in what order.** The spec's `dockMorph.steps` is a *narrative* order, not a sequenced timeline. In CSS the whole morph is **one transition declaration with per-property durations**, which is what makes the three steps land in the declared order without a timeline:

| Step | Spec row | CSS property | Duration | Notes |
|---|---|---|---|---|
| 1 | `"nav items fade + collapse (0.12s)"` | `opacity`, `visibility` on the items' wrapper | `var(--dock-items-fade-duration)` = 120ms | `opacity: 0` + `visibility: hidden` — **not** `display: none`, **not** unmounted. The items stay in the DOM so `data-nav-item` carriers survive and the a11y tree keeps its links (they are only hidden while docked, and the dock's own CV icon carries the one affordance). |
| 2 | `"pill morphs to the dock width via Flip (0.38s)"` | `width`, `border-radius`, `transform` on the nav node | `var(--dock-morph-duration)` = 380ms, ease `var(--dock-morph-ease)` | The order is `width` **first in the declaration**, so the radius and transform ride the same 380ms; the items' 120ms fade completes ~260ms before the geometry settles, which is what reads as "items collapse, then the pill grows". |
| 3 | `"dock contents stagger in 60ms apart (ms badge, label, progress, CV icon)"` | `opacity` (and `transform`) on the four dock children, `transition-delay` = `calc(var(--dock-stagger-ms) * n)` | 380ms with the morph, delayed by `n × 60ms` | Four children → delays 0/60/120/180ms. `--dock-stagger-ms` is declared for the spec row and consumed here (the repo's "declared spec value with a consumer" discipline). |

**The transition declaration, in the shape the UI-SPEC's §3e item 7 requires (a stylesheet, not a tween config):**

```css
/* src/globals.css — the nav node's own rule, `[data-dock-state='docked']` is the docked half */
[data-dock-state='docked'] [data-dock-nav] {
  width: var(--dock-width);
  border-radius: var(--radius-pill);
  transform: translateY(var(--dock-offset-y));
  transition:
    width var(--dock-morph-duration) var(--dock-morph-ease),
    border-radius var(--dock-morph-duration) var(--dock-morph-ease),
    transform var(--dock-morph-duration) var(--dock-morph-ease);
}
```

**Where the CSS lives.** `src/globals.css` is uncharged (`phase-03-budget.ts:65-69` sums only three paths), so the morph's stylesheet half is free. `--dock-morph-ease` must equal `EASES.entrance.css` **string-for-string** — `eases.ts:15` is verbatim `entrance: { gsap: 'expo.out', css: 'cubic-bezier(0.16, 1, 0.3, 1)' }` — and `phase-07-dock.ts` asserts the two strings are equal so the mirror cannot drift (C12).

**How the label/bar/icon swap in.** They are **always mounted** and never conditional on the state attribute — only their `opacity` and `transition-delay` change. This matters for three reasons: (a) `data-dock-theme` and the label must be readable at every instant, including mid-morph (UI-SPEC row 9); (b) the reduced-motion path must produce a *correct* dock instantly rather than a missing one; (c) an unmount/re-mount pair would break the `role="progressbar"`'s `aria-valuenow` continuity and the `quickSetter`'s element reference.

**The state attribute's writer.** A single scroll listener (or `useScrollProgress`'s own effect) writes `data-dock-state`. **Not** a `ScrollTrigger` — C7 requires zero new triggers and `phase-03-raf.ts` counts `lenis.on('scroll', ScrollTrigger.update)` exactly once. The natural home is a `lenis.on('scroll', …)` on a *different* callback or a plain `window` scroll listener; the plain listener is safer because the count needle is exact and a second `lenis.on('scroll', …)` is still a second engine subscription. **Recommendation:** a `window.addEventListener('scroll', …)` in `use-scroll-progress.ts`, passive, writing the attribute when the crossing state changes (a boolean compare, never per-frame writes).

### Pattern 2: The IO + progress mechanism

**What:** six `IntersectionObserver`s (one per anchored shell), a `data-active`/`data-bg`/`--p` write set, and one `quickSetter` on a fixed 96px bar.

**The observer shape.** `activeSection.detector` is verbatim `"IntersectionObserver on each section root, rootMargin '-45% 0px -45%'"`. The 45%/45% margins leave a 10% band at the viewport's vertical centre, so exactly one section can be intersecting at a time for most of the scroll — but **two can intersect simultaneously** at a boundary, which is why the UI-SPEC's `†` default names a tie rule ("on a tie the **later** section wins"). The planner must decide whether the tie is resolved by the observer's own `isIntersecting` + ratio comparison in the callback, or by tracking the maximum ratio across all six. The ratio comparison in a single callback is not sufficient on its own (the observers fire independently), so **the hook should keep a per-index ratio map and select the active index from it**, which makes the tie rule deterministic and testable.

**The `--p` value is the active section's own progress**, not the document's: `activeSection.writes` is verbatim `["data-active on the header/section", "data-bg (dark|green|cream) on the header", "--p progress var"]`, and the UI-SPEC's progress-bar row says "The **active section's own scroll progress** — the fraction of that section scrolled past — not the document's". With `rootMargin '-45% 0px -45%'` the observable "scrolled past" window is the 10% band, so the natural definition is `(viewportCentre − sectionTop) / sectionHeight` clamped to `[0, 1]`, recomputed only while that section is the active one. `PROGRESS_MIN`/`PROGRESS_MAX` are 0/1.

**The bar.** `activeSection.progress` is verbatim `"gsap.quickSetter on a FIXED-WIDTH 96px bar using scaleX(var(--p)) — never animate width"`. The element is a fixed 96×3 `<div>`; the fill is an absolutely-positioned child with `transform-origin: left` and `background: currentColor`, written **only** through `gsap.quickSetter(el, 'scaleX')`. `--p` is written as a **unitless number** so `scaleX()` reads it.

**Where the theme/label derive from.** `dockTheme.input` is verbatim `"data-bg of the active section"` and `dockTheme.output` is verbatim `"data-dock-theme attribute on the header"`. The label is `{index} · {section}` (`docked.pillContents[1].format`), with the index from `sections[].index` and the section name from `resolveLocalized(NAV_ITEMS[i].label, locale)` — **content, not a message key** (D-07/D-13).

**Cleanup.** Every observer is `disconnect()`ed on unmount; under React 19 Strict Mode's double-invoke the hook must leave **six** observers, not twelve. The mechanism is the standard `useEffect` return, but the effect must not re-create on every render — the dependency list is the section-id list (a module constant), not a state value.

**Reduced motion.** The detector still runs (`§Reduced-Motion Behaviour Per Surface` row "The active-section detector": *"**Still runs.** It writes attributes and `--p`; it animates nothing."*). Only the `quickSetter` interpolation is skipped — the bar renders at its measured value.

### Pattern 3: The dock theme swap — and why the tween vars must live outside the call

**What:** one GSAP tween interpolating `backgroundColor` and `color` over 0.3 s with `EASES.soft.gsap`, driven by the `data-dock-theme` attribute.

**The constraint (the phase's second trap).** `phase-03-props.ts:423-425`:

```ts
/** A key that is neither an allowed animated property nor a non-property config key. */
function isViolatingKey(key: string): boolean {
  return !ANIMATED_PROPERTIES.has(key) && !NON_PROPERTY_KEYS.has(key)
}
```

`ANIMATED_PROPERTY_ALLOWLIST` (`:65-104`) holds 38 names — the transform family, `opacity`, `autoAlpha`, `visibility`, `filter`, `clipPath`. `NON_PROPERTY_CONFIG_KEYS` (`:110-165`) holds 53 names — timing, lifecycle, ScrollTrigger keys. **Neither contains `backgroundColor` or `color`.** The tree-wide clause then asserts **set equality** between the violating-file set and a two-entry `EXCEPTIONS` list (`:534`), so a literal `{ backgroundColor: …, color: … }` in `dock.tsx` makes it a third violating file and the suite goes RED.

**The resolution, and its in-repo precedent.** `src/components/sections/hero-seam.tsx:31-37` is the recorded precedent, verbatim:

> ── The collapse factor is a raw style write, never a tween key ─────────────────────────────
> `HERO_COLLAPSE_VAR` is written with `style.setProperty` so the flashlight leaf can read it off the title box's own inline style and multiply both radii by it. A `--custom-property` key in a tween config would not be on `phase-03-props.ts`'s allowlist, and its tree-wide violation set is locked by set equality.

The same reasoning applies verbatim to `backgroundColor`/`color`. The **shape that works** is a spread: the vars object is declared in `dock-constants.ts` (where no `gsap.*` call exists, so `tweenConfigKeys` finds no heads and returns nothing) and the tween call's own top-level keys reduce to `duration`/`ease`. This works because `objectEntries`' key regex is `/^([A-Za-z_$][\w$]*)\s*:/` (`phase-03-props.ts:323`) — a `...DOCK_THEME_TWEEN` spread starts with `.`, which cannot match `[A-Za-z_$]`, so **the spread contributes no key at all**.

```ts
// src/components/sections/dock-constants.ts — no gsap call in this file
export const DOCK_THEME_TWEEN = {
  backgroundColor: 'var(--dock-pill-background)',
  color: 'var(--dock-pill-color)',
} as const

// src/components/sections/dock.tsx — the call's own keys are duration + ease only
gsap.to(root, {
  ...DOCK_THEME_TWEEN,
  duration: DOCK_THEME_DURATION_S,
  ease: EASES[DOCK_THEME_EASE].gsap,
})
```

`DOCK_THEME_PROPERTIES = ['backgroundColor', 'color']` still ships (the UI-SPEC's §3b row), but as a **declared descriptor read by `phase-07-dock.ts`**, not as the tween's key source — the same "declared spec value with a probe consumer" shape `RAIL_FILL_SAMPLE_PERCENT` and `CONTACT_ACTIONS` already use.

**Why GSAP and not a CSS transition** (`soft` has no `css` member — `eases.ts:19` is `soft: { gsap: 'power1.out' }`): a CSS mirror would coin a spec value (D-07 forbids) or add a `css` member to the charged `eases.ts` against 85 B. The GSAP tween reads the registry's own `gsap` string, so the registry stays the one source.

**Firing frequency.** Once per section change — at most 6 times over a full pass, never per frame. The tween must be created on the attribute write, not on a scroll callback.

**Reduced motion:** no tween — the attribute flips and the colours change instantly.

### Pattern 4: The magnetic CV affordance — two mechanisms, one registry

**What:** a wrapper that translates with the pointer (`(cursor − center) × 0.35`, scale `1 → 1.03`) and releases back with a GSAP tween.

**The split, forced by D-07.** `microInteractions[magnetic.button].timing.ease` is `magnetic` (`power3.out`) and D-07 gives **no `css` member** to `magnetic` (`eases.ts:18` is `magnetic: { gsap: 'power3.out' }`), so a CSS transition cannot read the registry. The resolution: the **release** is a GSAP tween (`MAGNET_RELEASE_EASE = 'magnetic'`), and the CSS `transition` on the wrapper exists only for the pointer-out reset and takes `var(--magnet-ease)`, aliased to `--ease-ui` — the registry's `ui` member, which **does** carry a `css` string (`eases.ts:16` is `ui: { gsap: 'power3.out', css: 'cubic-bezier(0.33, 1, 0.68, 1)' }`). Two mechanisms, one registry, no coined bezier.

**The gate.** `NAV_HOVER_QUERY = '(hover: hover) and (pointer: fine)'` — the `POINTER_QUERY` precedent. Below `md` and under reduce the wrapper is **not mounted and no pointer listener is added** (`microInteractions[magnetic.button].fallback.reducedMotion` is verbatim `"no magnet"`).

**Scope.** `MAGNET_TARGETS = ['cv-button']` only — the spec's `magnetic.button.targets` names four (verbatim: `["Baixar CV", "contact buttons", "project arrow", "back to top"]`), and the other three are Phase 8's MOTION-05. Recording the narrowing is what keeps it from being silent.

**The field visual is not rendered.** `cvButton.magnet.fieldVisual` is verbatim `"dashed 220px circle + 14px cream dot (spec board only)"` — a mockup annotation.

### Pattern 5: The language toggle — the recorded CSS substitution

`microInteractions[language.switch]` is verbatim `{ properties: { activePill: "Flip 250ms", content: "140ms cross-fade" }, note: "client-side switch via next-intl, no reload" }`. D-14 resolves it as **one shared absolutely-positioned active-pill element with a `transform` transition** at `var(--lang-pill-duration)` (250ms) plus a 140ms content cross-fade — recorded, because `Flip` is unregistered and 85 B is the headroom.

**The existing mechanism survives.** `language-switcher.tsx:32` is `router.push(pathname, { locale: newLocale })` via `@/i18n/navigation` — "no reload", which is the spec's own note. The `isPending || isChanging` guard (`:41-49`) survives: `disabled` + `aria-busy`, **no spinner, no label change**. The divider is conditional on the index (`:54`: `{index < routing.locales.length - 1 && (…)`).

**The items iterate `routing.locales`** (`:44`), never a hardcoded pair — which is what makes the UI-SPEC's row-28 assertion ("the divider is conditional on the index and no divider renders for a single-locale config") a real property rather than a coincidence. `LOCALES` is verbatim `['pt-BR', 'en'] as const` (`locales.ts:7`) and `LOCALE_DISPLAY_NAMES` is `{ 'pt-BR': 'PT-BR', en: 'EN' }` (`:15-18`).

**Labels.** The toggle's accessible name must come from `a11y.switchToLocale` — the shipped `aria-label={\`Switch to ${loc} language\`}` (`language-switcher.tsx:50`) is a hardcoded English template and is the exact defect I18N-01 exists to close.

### Pattern 6: The per-locale metadata surface

**What:** `generateMetadata` in `src/app/[locale]/layout.tsx` composing six facts per locale, plus an `opengraph-image.tsx` rendering a 1200×630 PNG at build time.

**The six facts per locale** (UI-SPEC row 20, verbatim "**2 locales × 6 facts** — `lang`, title, description, OG image, canonical, hreflang"):

| Fact | Mechanism | Source of truth |
|---|---|---|
| `<html lang>` | `layout.tsx:108` `<html lang={locale}>` → `LOCALE_LANG_CODES[locale]` | `LOCALE_LANG_CODES` (`locales.ts:21-24`) |
| title | `Matheus de Sousa — AI Full-Stack Engineer` | `Profile.name` + `meta.role` (`SITE_ROLE`) |
| description | one sentence naming the AI Full-Stack positioning, per locale | rewritten `messages.*.metadata.description` (conflict #16) |
| OG image | `[locale]/opengraph-image.tsx` → `ImageResponse` | `SITE_ROLE`, the name, the `ms` mark |
| canonical | `SITE_ORIGIN` + the locale-prefixed pathname; **both locales canonical for themselves** | `SITE_ORIGIN` from `meta.domain` |
| hreflang | `alternates.languages` over `LOCALE_ALTERNATES` (`pt-BR`, `en`) + `x-default` → the default locale | `meta.locales` order |

**`generateMetadata` shape.** The existing function (`layout.tsx:64-84`) already awaits `params`, calls `getMessages({ locale })` and reads a `metadata` object. The phase extends it — it does **not** need `getTranslations`, because `getMessages` is already the pattern and `messages.metadata` is already the namespace. Per next-intl's own documentation, `getTranslations` is the alternative for `generateMetadata`; either works, and keeping `getMessages` avoids a second read. `[CITED: next-intl.dev/docs/environments/actions-metadata-route-handlers]`

**`metadataBase`.** Next.js's own docs: *"`metadataBase` is typically set in root `app/layout.js` to apply to URL-based metadata fields across all routes."* Without it, relative `openGraph.images`/`alternates` values resolve against `localhost` in development and produce warnings at build. Set it from `SITE_ORIGIN`. `[CITED: nextjs.org/docs/app/api-reference/functions/generate-metadata]`

**`alternates` shape.** Next.js accepts `alternates: { canonical, languages: { … } }` and emits `<link rel="canonical">` plus one `<link rel="alternate" hreflang>` per key. `x-default` is a legal key. `[CITED: nextjs.org/docs/app/api-reference/functions/generate-metadata]`

**The OG route.** Per Next.js's file-convention docs, `opengraph-image.tsx` default-exports a function receiving `params` (a Promise in Next 15) and may export `alt`, `size` and `contentType`; generated images are **statically optimized by default** unless they use request-time APIs, and the parent segment's `generateStaticParams` covers the `[locale]` param — so `layout.tsx:59-61`'s existing `generateStaticParams` already produces both locales' OG routes, and a failure is a **build failure**, not a runtime 404. `[CITED: nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image]`

**`ImageResponse` defaults are already the phase's values:** the constructor signature documents `width?: number = 1200` and `height?: number = 630`, so `OG_SIZE = { width: 1200, height: 630 }` matches the platform default rather than overriding it. The bundle ceiling is 500 KB and only flexbox (plus, in current Satori, grid) is supported — `display: grid` was historically unsupported, so the composition should stay flex. `[CITED: nextjs.org/docs/app/api-reference/functions/image-response]`

**Zero binary asset (D-15) holds.** The `ms` mark is a **text** glyph, so no `<img>` is needed — which matters because passing an `ArrayBuffer` to `<img src>` requires a `@ts-expect-error` (the Next docs say so explicitly), and a base64 data URI would inflate the 500 KB bundle. The default font Satori uses when no `fonts` option is given ships inside `next` (`node_modules/next/dist/compiled/@vercel/og/noto-sans-v27-latin-regular.ttf`). `[VERIFIED: node_modules/next/dist/compiled/@vercel/og/noto-sans-v27-latin-regular.ttf]` `[CITED: nextjs.org/docs/app/api-reference/functions/image-response]`

**What `DEFAULT_LOCALE` changing implies (D-16, conflict #17).** `routing.ts:9` is `defaultLocale: DEFAULT_LOCALE`, so one edit to `locales.ts:12` (`export const DEFAULT_LOCALE: Locale = 'en'` → `'pt-BR'`) propagates to: `routing.defaultLocale`, the middleware's `/` redirect target, `<html lang>`'s default (which is `{locale}`, so it follows the resolved segment), the canonical builder, and `x-default`. **The named consequence is that a bare `/` now redirects to `/pt-BR` instead of `/en`** — which is exactly what `meta.defaultLocale: "pt-BR"` asks for. The divergence the UI-SPEC offers as a fallback (drive `lang`/canonical/hreflang off `routing.locales` order and record the disagreement) leaves `x-default` and `/`'s redirect inconsistent with `metadata.defaultLocale`, and that inconsistency would have to be stated.

**A trap the UI-SPEC does not name:** `LOCALES` is already `['pt-BR', 'en']` (`locales.ts:7`) — i.e. `routing.locales[0]` is `pt-BR` **today** — while `DEFAULT_LOCALE` is `'en'`. Any builder that takes "the first locale as the default" and any builder that takes `DEFAULT_LOCALE` currently disagree. The `x-default` builder must use `DEFAULT_LOCALE`, not `routing.locales[0]`, or the two mechanisms will silently diverge again the moment either changes.

### Anti-Patterns to Avoid

- **Two fixed chrome nodes.** A separate `<div>` dock at z-70 alongside the header would duplicate the layer and break D-01's "one shared DOM node". The dock is the header root's second state.
- **`display: none` on the nav items when docked.** It would remove the `data-nav-item` carriers from the a11y tree and from GSAP's target set. Use `opacity: 0` + `visibility: hidden` (the spec's `dockMorph.steps[0]` says "fade + collapse").
- **A `<button>` for a nav item.** Criterion 1 and QUALITY-04 require real `<a href="#…">`; `navbar-link.tsx` must keep the `Link`/`<a>` shape.
- **`scroll-behavior: smooth` anywhere in CSS.** It fights Lenis — the UI-SPEC lists it under "Prohibited".
- **`preventDefault()` outside the engine branch.** The `about-cta.tsx:33-41` shape is the committed contract: `if (!lenis) return` **before** `preventDefault()`.
- **A literal `{ backgroundColor, color }` object in a `gsap.to` call.** §Pitfall P2.
- **A second `lenis.on('scroll', …)` subscription.** `phase-03-raf.ts:105` counts the exact needle `"lenis.on('scroll', ScrollTrigger.update)"` — a *different* callback would not trip the count, but it would still be a second engine subscription, which is what the one-loop discipline exists to prevent.
- **`overflow-x: hidden` on `html`/`body` as the 320px fix.** Explicitly prohibited by `01-UI-SPEC.md` §Responsive rules and the UI-SPEC's row 42 backstop.
- **Editing `src/components/motion/` or `src/lib/motion/` for anything but the `anchors` amendment.** 85 B of headroom; the routing rule (D-03/D-04/D-05) is what keeps the phase inside it.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Element-to-element morph between two DOM states | A FLIP implementation, a manual measure-transform-invert-play, or a second node | A CSS `transition` on one shared node + a state attribute | `Flip` is 9,566 B gz against 85 B of charged headroom, and `phase-03-raf.ts:555` locks the plugin set by set equality. The spec's observable is the duration, not the mechanism. |
| Anchor interception with an offset | A `scrollIntoView({ behavior: 'smooth' })` handler, a manual `window.scrollTo`, or `scroll-behavior: smooth` | `LENIS_CONFIG.anchors`'s object form + `lenis.scrollTo` | Lenis's own handler already computes `rect.top + animatedScroll − scrollMargin − scrollPadding + offset`; reimplementing it duplicates the arithmetic and loses the engine's frame loop. |
| A progress bar | A width-animating element, `ui/progress`, or a `ScrollTrigger` scrub | `gsap.quickSetter(el, 'scaleX')` on a fixed-width bar | Animating `width` is prohibited by `performanceBudget.rules` and disqualified twice by the locked contracts. `scaleX` is a transform and is on `phase-03-props.ts`'s allowlist. |
| Active-section detection | A per-frame scroll-position comparison, a `ScrollTrigger` per section, or `getBoundingClientRect` in a scroll handler | Six `IntersectionObserver`s at `rootMargin '-45% 0px -45%'` | The observer is the browser's own intersection engine: no per-frame work, no new `ScrollTrigger` (C7), and the `rootMargin` is the spec's verbatim value. |
| A per-locale OG image | A hand-authored PNG per locale, a canvas renderer, or a screenshot pipeline | `next/og`'s `ImageResponse` in `[locale]/opengraph-image.tsx` | Build-time, zero binary asset, zero `remotePatterns`, regenerated from the message files. |
| Canonical/hreflang URL construction | A regex over `usePathname()` or a hand-joined string | A named builder in `src/lib/seo/metadata.ts` over `SITE_ORIGIN` + `LOCALE_ALTERNATES` | The pathname is locale-prefixed by next-intl, and a hand-joined URL is where the trailing-slash bug lives (the `next-intl-alternates` package's own README names it: *"Join a prefix to a path of `/` and you get `/ja/`, which redirects to `/ja` with a 308"*). `[CITED: npmjs.com/package/next-intl-alternates]` |
| The colour interpolation for the theme swap | A `setInterval` lerp, a CSS `transition` with a coined bezier, or a keyframe animation | One GSAP tween reading `EASES.soft.gsap` | The registry is the one ease source (D-07); a coined bezier invents a spec value. |
| Locale resolution for a content field | An inline `value[locale] ?? value.en` fallback | `resolveLocalized(value, locale)` | The helper deliberately has **no fallback** (`localized.ts:9-21`): *"silently serving English to a pt-BR visitor would render the wrong language and hide a missing translation"*. |

**Key insight:** every one of these is a case where the repo already owns the mechanism and the phase's job is to *compose* it. The two places the phase must genuinely think are the anchor handler (where Lenis and React both fire) and the tween-key shape (where a probe's allowlist is the constraint). Everything else is assembly.

## The `anchors` amendment — the exact object form, and what Lenis actually does

**What Lenis accepts.** `node_modules/lenis/dist/lenis.d.ts:234` is verbatim:

```ts
  anchors?: boolean | ScrollToOptions;
```

and `ScrollToOptions` (`lenis.d.ts:81-131`) declares `offset?`, `immediate?`, `lock?`, `duration?`, `easing?`, `lerp?`, `onStart?`, `onComplete?`, `force?`, `programmatic?`, `userData?`. **So `offset`, `duration` and `easing` all legally belong in the object.** `[VERIFIED: node_modules/lenis/dist/lenis.d.ts:81-131,234]`

**What Lenis does with it.** `node_modules/lenis/dist/lenis.mjs:548-563`, verbatim:

```js
	onClick = (event) => {
		const linkElementsUrls = event.composedPath().filter((node) => node instanceof HTMLAnchorElement && node.href).map((element) => new URL(element.href));
		const currentUrl = new URL(window.location.href);
		if (this.options.anchors) {
			const anchorElementUrl = linkElementsUrls.find((targetUrl) => currentUrl.host === targetUrl.host && currentUrl.pathname === targetUrl.pathname && targetUrl.hash);
			if (anchorElementUrl) {
				const options = typeof this.options.anchors === "object" && this.options.anchors ? this.options.anchors : void 0;
				const target = decodeURIComponent(anchorElementUrl.hash);
				this.scrollTo(target, options);
				return;
			}
		}
```

Three facts follow, each with a consequence:

1. **The object is passed verbatim as `ScrollToOptions`.** So `anchors: { offset: LENIS_ANCHOR_OFFSET }` works exactly as D-09 intends, and adding `duration: LENIS_ANCHOR_DURATION` to it is legal and free.
2. **There is no `event.defaultPrevented` check anywhere in `onClick`.** `preventDefault()` in a React handler does **not** stop Lenis's own listener. Both handlers run. This is the finding the UI-SPEC's conflict #15 hedges on; the hedge is resolved against the UI-SPEC's optimistic reading.
3. **The listener is on `window`.** `lenis.mjs:477` is `if (this.options.anchors || this.options.stopInertiaOnNavigate) this.options.wrapper.addEventListener("click", this.onClick);` and the provider constructs `new Lenis(LENIS_CONFIG)` with no `wrapper` (`motion-provider.tsx:134`), so `wrapper` defaults to `window` (`lenis.mjs:434`). React attaches its delegated listener to the **root container**, which is below `document`. So the bubble order is React's handler **first**, Lenis's **second** — the UI-SPEC's ordering claim is correct.

**What the second call does to the first.** `scrollTo` (`lenis.mjs:752`) destructures `duration = programmatic ? this.options.duration : void 0, easing = programmatic ? this.options.easing : void 0`, computes the target, then hands off to a single `Animate` instance via `this.animate.fromTo(this.animatedScroll, target, { duration, easing, lerp, onStart, onUpdate })`. That instance holds **one** `onUpdate` closure. The second `scrollTo` **replaces** it — so the first call's `onComplete` closure is dropped and never invoked. The only early-return path (`lenis.mjs:803-806`) fires when `target === this.targetScroll`, and `targetScroll` is written every frame to the *current animated value* (`:840` `if (programmatic) this.targetScroll = value`), so on a fresh click it does not match the destination. `[VERIFIED: node_modules/lenis/dist/lenis.mjs:752,803-806,826-848]`

**The consequence chain, stated plainly:**

| | React handler's call | Lenis's call (wins) |
|---|---|---|
| offset | `−56` | `−56` (from the object) |
| duration | `1.2` | `undefined` unless the object carries it → `this.options.duration` is `undefined` in `LENIS_CONFIG` → falls through both `typeof` branches → the animation uses **`lerp: 0.09`** (from `LENIS_CONFIG.lerp`) |
| easing | `gsap.parseEase('power2.inOut')` | `undefined` → lerp |
| `onComplete` | **never fires** | `undefined` (the object carries no function) |

So with D-09's `{ offset: LENIS_ANCHOR_OFFSET }` alone, the measured landing would be **−56 ✓** but the travel would be a `lerp: 0.09` asymptotic approach, **not** the spec's `duration: 1.2` with `handoff`. Criterion 4 names "~1.2s".

**The recommended object form:**

```ts
// src/lib/motion/tokens.ts — the ONE charged change (D-09/D-10)
export const LENIS_CONFIG = {
  lerp: 0.09,
  wheelMultiplier: 1,
  touchMultiplier: 1.5,
  smoothWheel: true,
  syncTouch: false,
  anchors: { offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION },
  autoRaf: false,
} as const
```

- `offset` and `duration` both travel; `duration: 1.2` makes Lenis's winning call take the `typeof duration === 'number' && typeof easing !== 'function'` branch (`lenis.mjs:825`), which sets `easing = defaultEasing` — so the travel is 1.2 s with Lenis's default exponential ease.
- `easing` **cannot** travel: `tokens.ts` is import-free and cannot call `gsap.parseEase` (`eases.ts` is a sibling module, and `tokens.ts`'s header says *"Directive-free and import-free: it holds plain numbers and strings only"*). Injecting the parsed ease would require editing `src/providers/motion-provider.tsx` — a **charged** file against 85 B. This is conflict #9's reasoning, and it survives; what does **not** survive is conflict #9's claim that the divergence affects only "the un-intercepted path". **It affects the intercepted path too, because Lenis's handler wins there as well.**
- **Record the easing divergence.** `EASES.handoff.gsap` is verbatim `'power2.inOut'` (`eases.ts:17`), a symmetric ease; Lenis's `defaultEasing` is the exponential `t => Math.min(1, 1.001 - Math.pow(2, -10 * t))` (`lenis.d.ts:96-100` documents it as the `easing` default), an ease-out. The visual difference is a slower start and a much softer tail. The phase should record this as a **measured substitution** with the same discipline as D-02/D-14's other substitutions, and take a rendered read of the landing (see §Rendered reads).
- **Byte cost.** `true` → `{ offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION }` is a text delta of roughly 50 characters; against 85 B of headroom it fits, but it is **larger than the ≤ 40 B the UI-SPEC estimates** for the offset-only form. The plan must measure the actual delta and record it rather than assume 40 B. If it exceeds 85 B the fallback is the offset-only form plus the recorded lerp substitution.

**Do the two existing call sites double-handle?** Yes, structurally — but harmlessly, because they converge:

- `about-cta.tsx:33-41` — `if (!lenis) return; preventDefault(); lenis.scrollTo('#experiencia', { offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION, easing: gsap.parseEase(EASES.handoff.gsap) })`. React's call is then replaced by Lenis's call with the same offset; the landing is `−56`. `about-cta.tsx` is **not edited**, so `phase-04-about.ts:302-304` stays green untouched (verified above).
- `back-to-top.tsx` — the same shape with different arguments. Not pinned by the `CTA_FILE`-scoped clause; `phase-06-contact.ts` reads it. **Do not edit it.**

**What the phase must add, and where.** The nav handler in `navbar-link.tsx`:

```tsx
const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
  if (!lenis) return                     // D-12: reduced motion / no engine → native jump
  event.preventDefault()                 // only in the engine branch
  lenis.scrollTo(href, {
    offset: LENIS_ANCHOR_OFFSET,         // re-exported, never retyped (C3)
    duration: LENIS_ANCHOR_DURATION,
    easing: gsap.parseEase(EASES[ANCHOR_NAV.ease].gsap),
    onComplete: () => focusHeading(href),
  })
  scheduleFocusFallback(href)            // the belt — see below
}
```

**`ANCHOR_NAV` is a declared descriptor** (`header-constants.ts`) whose `offset`/`duration` are re-exports of the two `tokens.ts` constants, and whose `ease` is the registry key `'handoff'`.

## The focus move, and why it cannot depend on `onComplete`

`anchorNavigation.a11y` is verbatim `"after the scroll settles, focus moves to the target section heading (tabindex -1)"`. D-11 makes it `focus({ preventScroll: true })` on `#<id>-heading`.

**Three things must all be true, and only one of them is `onComplete`:**

1. **The `preventScroll: true` option is load-bearing.** A bare `focus()` scrolls the target into view, which destroys the −56 landing — the phase would satisfy its focus criterion by silently breaking its offset criterion. This is the UI-SPEC's conflict #8 and it is correct. Asserted as a source clause **and** as a rendered read (`document.activeElement.id === 'skills-heading'` **while** the heading's `getBoundingClientRect().top` is **not** 0).
2. **The heading's `tabindex="-1"` is a static attribute** on the five `<h2 id="…-heading">` elements. The ids exist today: `about-cta`'s sibling `about.tsx` carries `<h2 id="sobre-heading">` (`phase-04-about.ts:223-225` pins it), and `phase-06-a11y.ts` pins the three moved headings. **The hero has no `-heading`** — `sections[0].anchor` is `#top` and `section.tsx:47` renders `id="top"` on shell 1, so `#top` is itself the focus target (`ANCHOR_TOP_TARGET`).
3. **`onComplete` will not fire** (established above). So the focus move needs a mechanism that does not depend on it. **Recommended: `gsap.delayedCall(ANCHOR_SETTLE_FALLBACK_MS, …)` scheduled unconditionally**, with `ANCHOR_SETTLE_FALLBACK_MS = 1300` (`LENIS_ANCHOR_DURATION`'s 1.2 s + 100 ms). The UI-SPEC calls this "the focus timer's belt"; on the current engine's behaviour it is **the mechanism**, and the plan should say so rather than describing a primary path that never runs. Cancel the pending call on unmount and on a re-click (Lenis replaces the in-flight scroll, so a second click must re-target, per UI-SPEC row 10).

**The interaction with the −56px offset.** `focus({ preventScroll: true })` leaves `scrollY` untouched, so the heading's rect top is whatever the −56 landing produced — i.e. the heading sits 56 px **below** the viewport top **plus** its own position within the section's padding. The rendered read must therefore assert `top !== 0` rather than `top === 56`; the exact value depends on the section's `--pad-section-top`.

**The reduced-motion path.** `motion-provider.tsx:126-132` returns early under `prefersReducedMotion`, so `useLenis()` is `null` and the handler's `if (!lenis) return` fires. D-12's requirement is that the handler **still calls `focusHeading()` synchronously** and does **not** `preventDefault()`, so the native `#` jump also occurs. This is deliberately different from `about-cta.tsx`'s `if (!lenis) return`, which has no focus obligation — and the divergence is intentional and recorded (conflict #14). The handler shape is therefore:

```tsx
const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
  if (!lenis) {
    focusHeading(href)          // D-12: synchronous, no scroll to wait for
    return                      // NO preventDefault — the native # jump also happens
  }
  event.preventDefault()
  lenis.scrollTo(/* … */)
  scheduleFocusFallback(href)
}
```

**No-JS.** `fallbackMatrix.scrollEngine.noJs` — the plain `#` href jumps natively, no handler, no focus move. Nothing to do; the anchor is already a real `<a>`.

**Null-guard the target.** UI-SPEC row 13: an absent id must not throw. `document.getElementById(id)` → `if (!node) return` before `focus()`. A rendered read removes `#skills-heading` and clicks `Skills`: no console error, `location.hash` is `#skills`.

## i18n completeness — exactly which strings Phases 4–6 left behind

**The sweep is smaller than the spec's `keysToAdd` implies, and that is by design.** `implementation.i18n.keysToAdd` was authored before Phase 2's D-05/D-06 content-vs-chrome split, so it lists content-shaped keys (`skills.categories.*`, `skills.tiles.*`, `experience.items.*`, `contact.actions.*`) that **correctly** live in the data layer rather than in `messages`. Verified by reading both message files: neither has any of those four trees, and neither should.

**What is actually missing:**

| Gap | File | Evidence | Action |
|---|---|---|---|
| `metadata.title` still positions the subject as a Frontend Developer | `messages/en.json:3-5` | `"title": "Matheus de Sousa"`, `"description": "Frontend Developer specialized in React, Next.js and TypeScript. …"` | **Rewrite per conflict #16** — title becomes `Matheus de Sousa — AI Full-Stack Engineer`; description moves to the AI Full-Stack positioning; keywords gain `ai`/`full-stack`/`llm` and keep `frontend developer`. |
| `dock.progress` | neither file | the spec's `keysToAdd` names it; the bar's `aria-label` needs it | **Add** to both: pt-BR `Progresso da seção`, en `Section progress`. |
| `a11y.switchToLocale` | neither file | `language-switcher.tsx:50` ships a hardcoded template `aria-label={\`Switch to ${loc} language\`}` | **Add** to both as a template: pt-BR `Mudar para {language}`, en `Switch to {language}`. |
| `navbar.ariaLabel` | `en.json:75` | exists (`"Main menu"`) | keep; verify the pt-BR mirror is the translation, not the English string |
| `navbar.downloadCV` | `en.json:78` | exists (`"Download CV"`) | keep — the one string both states of the affordance share |
| `common.retry` | `en.json:66`, pt-BR | **exists in both** (`"Try again"` / `"Tentar novamente"`) | the key is already there; only the *read* is missing (see §Pitfall P5) |
| `the content could not load` | `error.tsx:50` | hardcoded English; the file's own header calls it *"an English source string pending Phase 7's I18N-01 sweep"* | disposition (a) or (b) in §Pitfall P5 |
| `home` | `error.tsx:64` | hardcoded English | same |
| `Try again` | `error.tsx:61` | hardcoded English; `WINDOWS.md` entry 4 | same |
| `cursor.drag` / `cursor.view` / `cursor.open` | neither file | the spec's `keysToAdd` names them; **CURSOR-01 is Phase 8** | **Add the keys** (cheap, and the spec names them for the phase that ships them) **or** record that Phase 8 owns them. Adding them now with no consumer would be a declared-but-unread key; the repo's discipline is to prefer a named constant with a probe consumer, so **Phase 8 owning them is the cleaner reading** — but the phase must say which, because `phase-07-i18n.ts` is to assert `keysToAdd` coverage "for Phases 4–7". |
| `misc.marquee` / `contact.copied` / `footer.motionToggle` | neither file | POLISH-01/04/02, deferred to v2 | **Do not add.** They are v2 requirements and adding them would be inventing copy for features that do not exist. |
| `skills.annotation` | neither file | the spec's `keysToAdd` names it | check whether `skills.tsx` renders a spec annotation; if it renders nothing, do not add an orphan key. |
| `header.logo` | `en.json:61` | exists (`"Matheus de Sousa"`) but the `ms` mark renders the literal `ms` | vestigial; leave it (deleting a key is not this phase's job, and the parity probe will keep it honest) |

**The two structural assertions the phase owes.** `phase-07-i18n.ts` must (i) walk both trees recursively and assert the **key sets are equal** and each key's **value type matches** across locales (UI-SPEC rows 6 and 21), and (ii) assert **no key resolves to an empty string**. The recursive walk is what makes "one locale translated, the other not" unreachable (row 26).

**One trap in the parity assertion.** `resolveLocalized` deliberately has no fallback, so an absent key renders `undefined` rather than English — *visible, not silent*. But a **parity** walk over two trees that are both missing the same key passes vacuously. The assertion that carries the requirement is the **`keysToAdd`-coverage** clause (a positive list of the keys Phases 4–7 must carry), not the equality clause. Row 30's "the collection-shaped keys carry the same count in both locales" is **vacuously true today** because those keys exist in neither file — the probe must not present that as coverage.

**No hardcoded copy in the project's own components.** Verified by grepping `src/components/**/*.tsx` for literal text nodes and quoted sentence-shaped strings: the only hits are inside `src/components/ui/` (shadcn primitives — `breadcrumb.tsx:89`, `carousel.tsx:188,218`, `dialog.tsx:67`, `pagination.tsx:65,78,93`, `sheet.tsx:71`, `sidebar.tsx:191,192,265`, `text-fill.tsx:33`), which is **byte-untouched** and out of scope. So the sweep's only in-`src/` target is `error.tsx`.

## Rendered reads the phase needs

These are the behaviours no in-process probe can take. Each is one command plus one observed value, in the Phase 5/6 `*-RENDERED-EVIDENCE.md` format (port, build mode, limits stated).

| # | Read | Why no probe can take it | What to measure |
|---|---|---|---|
| R-1 | **The morph**, both directions | A CSS transition is a computed style over time; the source probe can only assert the declaration | At `scrollY` 40/80/120: the nav node's computed `width`, `border-radius` and `transition-duration`; the state attribute; the items' computed `opacity`/`visibility`. Then back below 80 and assert the reverse. |
| R-2 | **The indicator slide** | Requires hover and a rendered box | At 1440px: hover item 2, read the indicator's computed `transform` matrix and `width`; `mouseleave` and assert it returns to item 0's offset. Assert the indicator element **does not exist** below 768px. |
| R-3 | **The dock theme swap across all three surfaces** | Requires three real sections on screen | At `scrollY` values landing in skills (green), experiencia (cream) and projetos (dark): read `data-dock-theme`, the pill's computed `background-color`, the label's `textContent`, and the pill's boundary contrast. Assert exactly **one** `data-active="true"` at each. |
| R-4 | **The anchor landing** | Requires a real click and a real engine | Dispatch a click on the `Skills` nav item **from the page itself**; read the final `scrollY`, `#skills`'s `getBoundingClientRect().top`, `document.activeElement.id`, `location.hash`, and the elapsed time to settle. Assert: rect top ≈ `−(−56)` i.e. the section top sits **56 px above** the viewport top **or** the heading is not at 0; `activeElement.id === 'skills-heading'`; settle time ≈ 1.2 s (not the lerp asymptote). |
| R-5 | **The focus move under reduced motion** | Requires the preference | `page.emulateMedia({ reducedMotion: 'reduce' })`, click `Skills`: assert `document.activeElement.id === 'skills-heading'`, `location.hash === '#skills'`, and **no** Lenis instance (`document.documentElement.classList.contains('lenis')` is false). |
| R-6 | **The 320px contract** | A layout fact | At 320px: `document.documentElement.scrollWidth <= 320`, the nav renders 4 real `<a>`, the indicator does **not** exist, `html`/`body` computed `overflow-x` is **not** `hidden`, and the dock's fixed chrome measures 220px with the label truncating (`scrollWidth > clientWidth` on the label while its `textContent` is the full string). |
| R-7 | **The no-JS axis** | Requires JS disabled | `javaScriptEnabled: false`: 4 `<a href="#…">` in the nav, **zero** dock elements, the CV affordance's `href` resolves to a real PDF under `public/cv/`, and no `[data-dock-state]` attribute exists. |
| R-8 | **The share preview of both locales** | A server-rendered binary | Fetch `/pt-BR/opengraph-image` and `/en/opengraph-image` (or read `.next/server/app/{en,pt-BR}/opengraph-image.png`): assert each is exactly **1200 × 630** and is a valid PNG; read both locale documents' `<head>` and assert `<html lang>`, `<title>`, `<link rel="canonical">` and the full `hreflang` set including `x-default`. |

**Two of these are the phase's highest-value reads** because they are the two places the research found a divergence the source cannot show: **R-4** (the settle time and the focus move — where Lenis's handler wins) and **R-8** (the OG render — where Satori's colour conversion is the unknown).

## Common Pitfalls

### Pitfall P1: Assuming the React handler's `onComplete` moves focus

**What goes wrong:** the plan wires `onComplete: focusHeading` and the rendered read shows `document.activeElement` is still `<body>`. HEADER-04's focus clause fails on a tree that looks correct.
**Why it happens:** Lenis's own document-level click handler runs **after** React's (window is above the root container) and does **not** consult `defaultPrevented`, so it re-issues `scrollTo` and `Animate.fromTo` replaces the in-flight `onUpdate` closure — dropping the first call's `onComplete`.
**How to avoid:** schedule the focus move on a timer (`ANCHOR_SETTLE_FALLBACK_MS = 1300`) **unconditionally**, and treat `onComplete` as an optimisation that may never run. Cancel on unmount and on re-click.
**Warning signs:** `onComplete` present in the source, `activeElement.id` empty in the read; or a `console.log` inside `onComplete` that never prints.

### Pitfall P2: A literal `{ backgroundColor, color }` object in a `gsap.to` call

**What goes wrong:** `dock.tsx` gets a third entry in `phase-03-props.ts`'s violating-file set, `assertSetEquals` fails, and the suite goes RED on **correct** code — the same class of failure STATE.md records for the `clearProps` literal in Phase 4.
**Why it happens:** the probe's clause is a **positive allowlist** (`isViolatingKey` returns true for any key in neither set), not a negative grep for `width`/`height`/`top`/`left`. The UI-SPEC's §3e item 7 and C6 both describe it as the latter.
**How to avoid:** declare the two property keys in `dock-constants.ts` as `DOCK_THEME_TWEEN` and **spread** it into the tween call. `objectEntries`' key regex (`phase-03-props.ts:323`) cannot match a `...` spread, so the spread contributes no key and the call's own keys are `duration`/`ease` — both allowlisted.
**Warning signs:** the probe's log line `phase-03-props tree-wide violating files` gains an entry; `npm run probe` reports the props probe failing with "unexpected src/components/sections/dock.tsx".

### Pitfall P3: Treating the dock as tracking seven sections

**What goes wrong:** `DOCK_SECTIONS` is built as seven entries from `sections[]`, the "exactly one `index: null`" assertion fails (hero **and** footer both lack an index), and a seventh observer is created for a section with no `id` to observe.
**Why it happens:** the spec's `sections[]` has seven entries, but the footer has **no `anchor`** — verified: `sections[6]` is `{ "id": "footer", "bg": "dark" }` with no `anchor` and no `index`, and `section.tsx:14-22`'s `SHELLS` row 7 is `{ index: 7, id: 'footer', surface: 'dark', anchor: undefined, pad: 'section' }`. `section.tsx:47` renders `id={shell.anchor?.slice(1)}` → `undefined` → React emits **no `id` attribute** on the footer `<section>`. So there are **six** anchored shells, not seven.
**How to avoid:** `DOCK_SECTIONS` holds the **six** shells that carry an anchor (`hero`, `sobre`, `skills`, `projetos`, `experiencia`, `contato`), with `hero.index === null` as the single null; six observers; the label's index values are `01`–`05`. The UI-SPEC's several "7 observers"/"7-entry"/"samples all 7 sections" phrasings contradict its own row 24 (*"the footer is **not** in the list at all (it has no anchor, so no observer root)"*) and its own row 18's "exactly **one** `index: null` entry" — **resolve to six** and record the arithmetic correction.
**Warning signs:** an observer count of 7; a `#footer` id lookup returning null; a label rendering `· footer` or a bare `footer`.

### Pitfall P4: `data-dock-theme` written before the tween, or per frame

**What goes wrong:** either the colours lag the attribute (the tween reads the old value) or the tween fires on every scroll frame (a per-frame tween against `performanceBudget.rules`).
**Why it happens:** the attribute flip and the colour tween are two different events with no declared ordering (`pageArchitecture` writes `data-bg` as a plain attribute; `dock.theme.swap` animates two properties over 0.3 s).
**How to avoid:** write `data-dock-theme` synchronously in the same task as `data-bg`, then start the tween from the **new** value. Fire the tween only when the resolved theme actually changes (a string compare against the previous value), never on every callback.
**Warning signs:** a `gsap.to` inside the observer callback without a change guard; a rendered read showing the pill's colour at the old theme mid-transition.

### Pitfall P5: `error.tsx` + `next-intl` turns `phase-02-boundary.ts` RED

**What goes wrong:** adding `useTranslations` to `src/app/[locale]/error.tsx` makes `renderToStaticMarkup` throw (`No intl context found`) inside the probe process, which runs with `conditions: []` and mounts no `NextIntlClientProvider`.
**Why it happens:** the file's zero-import constraint is deliberate and recorded — `WINDOWS.md` entry 4: *"the plan forbids extra imports so the boundary probe can load the module without a provider."*
**How to avoid:** choose and **name** one of: (a) amend `phase-02-boundary.ts` to wrap both `createElement(ErrorBoundary, …)` calls in `NextIntlClientProvider` and load a message object (a recorded amendment to a committed pin, in the same commit as the `error.tsx` edit); (b) leave entry 4 open and record that I18N-01's scope is the strings the phase *introduces*. Whichever is chosen, the file must keep `data-error-boundary`, exactly one `<h1>` with `text-card-title-md`, `focus:ring-offset-2` **and** `ring-offset-background` on the button, and `href="/"`.
**Warning signs:** the probe reports `BOUNDARY-FAIL` with a message about an intl context; or the file loses one of the five other assertions while gaining the label fix.

### Pitfall P6: Feeding Satori something it cannot render

**What goes wrong:** the OG image renders with the wrong colours or a missing font, or the build fails on a bundle over 500 KB.
**Why it happens:** `ImageResponse` renders through Satori, which supports **a subset** of CSS. Two specific hazards:
- **Fonts.** Only `ttf`, `otf` and `woff` are supported — **not `woff2`**. `next/font/google` self-hosts Inter as `woff2`, so it **cannot** be fed to `ImageResponse`. The repo does hold six `.otf` files in `public/fonts/` (`PPMori-Regular.otf` and friends), and Satori's default `noto-sans-v27-latin-regular.ttf` ships inside `next`. `[VERIFIED: ls public/fonts → 6 .otf files; node_modules/next/dist/compiled/@vercel/og/noto-sans-v27-latin-regular.ttf]` `[CITED: nextjs.org/docs/app/api-reference/functions/image-response]`
- **Colours.** Satori **does** support `oklch()` — it *converts* `lab()`, `lch()`, `oklab()`, `oklch()`, `color()`, `color-mix()`, `light-dark()`, `hwb()`, space-separated `rgb()`/`hsl()` and `rebeccapurple` to `rgb()`/`rgba()` before rendering. So the two OkLCh literals are usable. **CSS variables are also supported** — *"including `--var-name` declaration and `var(--var-name)` usage with fallback values"* — but only **within the JSX tree**: a `var(--background)` with no declaration inside that tree does not resolve to the stylesheet's value, because Satori never loads `src/globals.css`. `[CITED: github.com/vercel/satori README §Colors]`
**How to avoid:** either (i) give `ImageResponse` no `fonts` option and accept Satori's bundled Noto Sans, or (ii) read one `public/fonts/*.otf` with `node:fs/promises` at module scope. For the colours, declare the two custom properties **on the composition's root element's `style`** (reading the literals from `src/lib/seo/metadata.ts`) or use the literals directly — never `var(--background)` alone.
**Warning signs:** a rendered OG image with black or default-coloured text; a build warning about a font format; a `Failed to generate the image` 500 in dev.
**Provenance note:** the local grep for the string `oklch` inside the compiled `@vercel/og` bundle returned **no hits** — which is **not** evidence of non-support, because Satori parses colours through the `parse-css-color` dependency rather than a name table. The README is the authority and it states the conversion explicitly. Recorded so a later reader does not "fix" a working OG image on the strength of that grep.

### Pitfall P7: The `<a href>` for the CV is a **relative**, unencoded, spaced path

**What goes wrong:** the static `<a href={CV_CONFIG[locale].path}>` resolves against the document URL. `use-cv-download.ts:5-14` stores the path **without a leading slash**: `path: 'cv/Currículo Full Stack - Matheus de Sousa.pdf'` (pt-BR) and `path: 'cv/Full Stack Resume - Matheus de Sousa.pdf'` (en) — both containing spaces and a non-ASCII `í`.
**Why it matters:** on `/pt-BR` (no trailing slash) the relative path resolves to `/cv/…` ✓; on `/pt-BR/` (trailing slash) it would resolve to `/pt-BR/cv/…` ✗. `next.config.ts` sets no `trailingSlash`, and next-intl's default `localePrefix: 'always'` produces `/pt-BR`, so the current shape works — but it is one config change away from a 404, and the browser percent-encodes the spaces on resolution rather than the source.
**How to avoid:** keep `CV_CONFIG` as the one home (the UI-SPEC's conflict #10 requires it), and take a rendered read asserting the anchor's **resolved** `href` returns 200 and that `download` is present. If the planner wants belt-and-braces, the resolution is a leading `/` — but that edits `use-cv-download.ts`, which `phase-06-contact.ts:60` reads (`const HOOK_FILE = 'src/hooks/use-cv-download.ts'`). **Check that probe before changing the path shape.**
**Warning signs:** a rendered read of the CV affordance whose resolved URL contains `/pt-BR/cv/`; a 404 on the download.

### Pitfall P8: Adding a seventh `z-` layer, or a `z-` utility inside the dock

**What goes wrong:** `CONVENTIONS.md` (e) closes the layer list (shells 1–7, grain 60, chrome 70, cursor 80, curtain 85, instrumentation 90) and the UI-SPEC asserts the header root carries `z-70` and **no other `z-` utility**, and that `dock.tsx` contains **zero** `z-` utilities.
**Why it happens:** the dock "feels like" a new layer, and the natural instinct is a second fixed node.
**How to avoid:** the dock **is** the header root's second state (one node, `z-70`), and everything inside it is an ordinary child ordered by DOM order. No new global z-index; `docs/CONVENTIONS.md` is not edited.
**Warning signs:** `git diff --stat -- docs/CONVENTIONS.md` non-empty; a `z-` string in `dock.tsx`.

## Code Examples

### The one charged change (`src/lib/motion/tokens.ts`) — D-09/D-10/C2

```ts
// BEFORE (tokens.ts:21, verbatim today)
  anchors: true,

// AFTER — the object form. One commit with: this edit, the plan's restatement of D-02,
// the WINDOWS.md entry-16 citation, and `npm run probe` green.
  anchors: { offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION },
```

The surrounding object is `LENIS_CONFIG` (`tokens.ts:15-23`), whose other five members are unchanged. `LENIS_ANCHOR_OFFSET` is declared at `:33` and `LENIS_ANCHOR_DURATION` at `:36`, both **after** the config object in the file — TypeScript hoists `const` in module scope for this purpose only if the reference is evaluated after the declaration; because `LENIS_CONFIG` is a top-level object literal evaluated at module load, `LENIS_ANCHOR_OFFSET` **must be declared above it**. This is a real, easy-to-miss constraint: either move the two constants above `LENIS_CONFIG`, or inline the values (which C3 forbids). Moving two `export const` lines is a comment-stripped byte-neutral edit to a charged file.

### The nav item's anchor handler (`src/components/sections/navbar-link.tsx`)

```tsx
'use client'
import gsap from 'gsap'
import { useLocale } from 'next-intl'
import type { MouseEvent } from 'react'

import { ANCHOR_NAV, ANCHOR_SETTLE_FALLBACK_MS, ANCHOR_HEADING_SUFFIX, ANCHOR_TOP_TARGET } from '@/components/sections/header-constants'
import { EASES } from '@/lib/motion/eases'
import { LENIS_ANCHOR_DURATION, LENIS_ANCHOR_OFFSET } from '@/lib/motion/tokens'
import { resolveLocalized } from '@/lib/i18n/localized'
import { NAV_ITEMS } from '@/lib/presentation/nav'
import { useLenis } from '@/providers/motion-provider'

export function NavBarLink({ item }: { item: (typeof NAV_ITEMS)[number] }) {
  const locale = useLocale()
  const lenis = useLenis()

  const focusHeading = (href: string) => {
    const id = href === ANCHOR_TOP_TARGET ? href.slice(1) : `${href.slice(1)}${ANCHOR_HEADING_SUFFIX}`
    const node = document.getElementById(id)
    if (!node) return                                  // row 13: never focus(null)
    node.focus({ preventScroll: true })                // conflict #8: load-bearing
  }

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) {
      focusHeading(item.href)                          // D-12: synchronous, then the native jump
      return                                           // NO preventDefault here
    }
    event.preventDefault()
    lenis.scrollTo(item.href, {
      offset: LENIS_ANCHOR_OFFSET,                     // re-exported, never retyped (C3)
      duration: LENIS_ANCHOR_DURATION,
      easing: gsap.parseEase(EASES[ANCHOR_NAV.ease].gsap),
      onComplete: () => focusHeading(item.href),       // may never fire — see P1
    })
    gsap.delayedCall(ANCHOR_SETTLE_FALLBACK_MS / 1000, () => focusHeading(item.href))
  }

  return (
    <li>
      <a href={item.href} onClick={onClick} data-nav-item /* … */>
        {resolveLocalized(item.label, locale)}
      </a>
    </li>
  )
}
```

*(`data-nav-item` placement is illustrative — the committed carrier set is the six files listed in `phase-04-entrance.ts:65-72`; `navbar-link.tsx` is one of them and must keep the attribute.)*

### The theme tween that survives `phase-03-props.ts` (P2)

```ts
// src/components/sections/dock-constants.ts — no gsap call in this file, so
// tweenConfigKeys() finds no heads and returns nothing for it.
export const DOCK_THEME_TWEEN = {
  backgroundColor: 'var(--dock-pill-background)',
  color: 'var(--dock-pill-color)',
} as const

/** Declared for the spec row and read by phase-07-dock.ts — never the tween's key source. */
export const DOCK_THEME_PROPERTIES = ['backgroundColor', 'color'] as const
export const DOCK_THEME_DURATION_S = 0.3
export const DOCK_THEME_EASE = 'soft'
```

```ts
// src/components/sections/dock.tsx
import gsap from 'gsap'
import { EASES } from '@/lib/motion/eases'
import { DOCK_THEME_TWEEN, DOCK_THEME_DURATION_S, DOCK_THEME_EASE } from '@/components/sections/dock-constants'

// The call's OWN keys are `duration` and `ease` — both in NON_PROPERTY_CONFIG_KEYS.
// The spread contributes no key: objectEntries' regex is /^([A-Za-z_$][\w$]*)\s*:/
// and `...` cannot match [A-Za-z_$].
gsap.to(root, {
  ...DOCK_THEME_TWEEN,
  duration: DOCK_THEME_DURATION_S,
  ease: EASES[DOCK_THEME_EASE].gsap,
})
```

### The OG image (`src/app/[locale]/opengraph-image.tsx`)

```tsx
// Source: nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image
import { ImageResponse } from 'next/og'

import { OG_CONTENT_TYPE, OG_SIZE, SITE_ROLE, OG_BACKGROUND, OG_FOREGROUND } from '@/lib/seo/metadata'

export const alt = SITE_ROLE
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  // locale-scoped copy from getMessages({ locale }) — a build-time read, cannot reject at request time

  return new ImageResponse(
    (
      <div
        style={{
          // Satori supports CSS variables *within this tree*; it never loads src/globals.css.
          // Declare them here, reading the literals from the uncharged seo module.
          ['--og-bg' as string]: OG_BACKGROUND,
          ['--og-fg' as string]: OG_FOREGROUND,
          background: 'var(--og-bg)',
          color: 'var(--og-fg)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          padding: 80,
        }}
      >
        <div style={{ fontSize: 72, fontWeight: 800, fontStyle: 'italic', letterSpacing: '-0.06em' }}>ms</div>
        <div style={{ fontSize: 56, fontWeight: 700, textAlign: 'center' }}>{/* Profile.name */}</div>
        <div style={{ fontSize: 32, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{SITE_ROLE}</div>
      </div>
    ),
    { ...size },
  )
}
```

**Notes on this example:** the canvas is exactly `1200 × 630` (the constructor's own defaults); `display: flex` only (Satori's grid support is newer and unnecessary here); no `<img>` and therefore no `@ts-expect-error` and no base64 payload; no `fonts` option, so Satori's bundled Noto Sans applies — **the brand font is not available** at `.woff2` (Pitfall P6), and the `ms` mark's italic/weight is a stylistic approximation, not the Inter/PPMori face. If the planner wants the real face, read `public/fonts/PPMori-SemiBold.otf` at module scope and pass it in `fonts`.

### The dock's accessible progress value

```tsx
// The wrapper carries the value, not the 3px track — so the value survives when the
// visual bar is unreadable (UI-SPEC A3 / criterion 5).
<div role="progressbar"
     aria-valuemin={PROGRESS_MIN}
     aria-valuemax={PROGRESS_MAX}
     aria-valuenow={progress}          // React state, written from the same --p
     aria-label={t('dock.progress')}>
  <div style={{ width: 'var(--dock-progress-width)', height: 'var(--dock-progress-height)' }}>
    <div ref={fillRef} style={{ transformOrigin: 'left', background: 'currentColor' }} />
  </div>
</div>
// fillRef is written ONLY through gsap.quickSetter(fillRef.current, 'scaleX')
```

## Runtime State Inventory

> This phase is not a rename or a refactor, but it *does* change one runtime default (`DEFAULT_LOCALE`), one committed config contract (`LENIS_CONFIG.anchors`) and one message-key surface. Each category is answered explicitly so the planner can distinguish "researched and found nothing" from "not checked".

| Category | Items Found | Action Required |
|---|---|---|
| **Stored data** | **None — verified.** The app has no database, no `localStorage` writes and no persisted state except one `sessionStorage` key: `portfolio_visited` (`layout.tsx:56`, read via `sessionStorage.getItem('portfolio_visited')`). Its **name** is unchanged by this phase, so the entrance gate's first-visit semantics are unaffected. The `DEFAULT_LOCALE` change alters which locale a bare `/` resolves to, not any stored value. | none |
| **Live service config** | **None — verified.** No external service is configured: `next.config.ts` is a bare `NextConfig` with `createNextIntlPlugin('./src/i18n/request.ts')` and **no `images.remotePatterns`, no `redirects`, no `trailingSlash`** (the last is the one that matters for Pitfall P7). `GoogleAnalytics` takes `GA_ID` from `@/config/environment` — an env var, not a config file. | none |
| **OS-registered state** | **None — verified.** No Task Scheduler entries, no pm2/launchd/systemd units, no global CLI. `package.json`'s `scripts` are the whole surface and this phase adds none. | none |
| **Secrets / env vars** | **None changed — verified.** `NEXT_PUBLIC_USE_MOCK`, `NEXT_PUBLIC_API_URL`, `GA_ID` (read in `layout.tsx:10` from `@/config/environment`) and the two probe-only env vars in `run.cjs:60` (`NEXT_PUBLIC_USE_MOCK`, `NEXT_PUBLIC_API_URL`) are all unchanged. **No new env var is introduced** — notably, `SITE_ORIGIN` is a named constant in `src/lib/seo/metadata.ts`, not an env var, because `meta.domain` is the spec's own literal (`matheusousa.dev`) and a build-time origin has no reason to vary per environment in this milestone. If the planner prefers an env var, it must be added to `.env.example` and `@/config/environment`, which is a **larger** change than the constant. | none |
| **Build artifacts** | **Two, both expected.** (1) `.next/` is rebuilt by `next build`; the probe output lives at `.next/gsd-probe` and is **wiped by every build**, so the compile must run **after** the build in every verify command (the Phase 2 precedent: *"next build wipes .next/, and .next/gsd-probe lives inside it"*). (2) `tsconfig.probe.json`'s `include` gains three entries (`src/components/sections/header-constants.ts`, `src/components/sections/dock-constants.ts`, `src/lib/seo/metadata.ts`) so the probes can `require` them in process — the same mechanism Phase 5/6 used. **No installed package changes**, so no `node_modules` or lockfile work. | `tsconfig.probe.json` edit; verify order `build` → `probe` |
| **Routing default** | **One item, D-16's.** `src/i18n/locales.ts:12` `export const DEFAULT_LOCALE: Locale = 'en'` → `'pt-BR'`. This propagates through `routing.ts:9` (`defaultLocale: DEFAULT_LOCALE`) to the middleware's `/` redirect, `x-default`, and the canonical builder. **Named consequence: a bare `/` redirects to `/pt-BR` instead of `/en`.** | one-line edit, recorded (conflict #17) |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|---|---|---|
| A1 | The UI-SPEC's "7 observers / 7-entry `DOCK_SECTIONS`" is an arithmetic slip and the correct count is **6** (the anchored shells), because `section.tsx:14-22`'s footer row has `anchor: undefined` and `section.tsx:47` emits no `id` for it | §Pitfall P3 | If the planner instead builds 7 entries with the footer included, the "exactly one `index: null`" assertion fails (hero + footer) and one observer has no id to observe. The UI-SPEC's own row 24 contradicts its own §The active-section detector on this point; the resolution is a planner decision the research cannot settle from the spec alone. |
| A2 | Lenis's `defaultEasing` is the exponential `t => Math.min(1, 1.001 - Math.pow(2, -10 * t))` and it is what applies when the `anchors` object carries `duration` but no `easing` | §The `anchors` amendment | `lenis.d.ts:96-100` documents that expression as the `easing` **default**, and `lenis.mjs:825` assigns `easing = defaultEasing` in exactly that branch — but the identifier's own value was not read out of the minified/bundled body this session. If it differs, the recorded easing divergence changes character (still a divergence, different curve). **Confirmable in one grep of `lenis.mjs` for `defaultEasing`.** |
| A3 | The `anchors` amendment's byte cost is ~50 characters (not the UI-SPEC's ≤ 40 B) | §The `anchors` amendment | The UI-SPEC's 40 B figure was computed for the **offset-only** form (`true` → `{ offset: LENIS_ANCHOR_OFFSET }`). Adding `duration` roughly doubles it. Against 85 B it should still fit, but the plan must **measure** the probe's byte line on that task rather than assume, and fall back to the offset-only form if it does not. |
| A4 | `NextIntlClientProvider` is importable and renderable in the `conditions: []` probe process | §Pitfall P5 disposition (a) | It is a client component with no `server-only` marker, and the probe already imports `react`/`react-dom/server`; but this was **not** executed this session. If it fails, disposition (a) is unavailable and the phase must take disposition (b). **Confirmable by running the amended probe once.** |
| A5 | The `ms` logo's italic/weight in the OG image is a stylistic approximation rather than the real Inter/PPMori face | §Pattern 6 / Pitfall P6 | `next/font/google` self-hosts Inter as `.woff2`, which Satori does not support. If the planner wants the real face it must read one of the six `.otf` files in `public/fonts/` — a decision, not a defect. |
| A6 | `cursor.*` message keys are Phase 8's, not this phase's | §i18n completeness | The spec's `keysToAdd` names them, but CURSOR-01 is Phase 8's. Adding them now creates declared-but-unread keys. If `phase-07-i18n.ts` asserts `keysToAdd` coverage literally (rather than scoped to Phases 4–7's chrome), the assertion fails on a correct tree. |
| A7 | `SITE_ORIGIN` as a named constant rather than an env var | §Runtime State Inventory | `meta.domain` is the spec's literal and the milestone is a single-origin portfolio; an env var would be more flexible but is a larger change. If a preview deployment needs its own origin, the constant is wrong. |

## Open Questions (RESOLVED)

1. **Does Lenis honour `event.defaultPrevented`, making the object form inert for intercepted links (as the UI-SPEC's conflict #15 hedges)?**
   **RESOLVED:** **No.** `node_modules/lenis/dist/lenis.mjs:548-563` (the whole `onClick` handler) contains **no** `defaultPrevented` check. Both handlers run; Lenis's (on `window`, registered at `lenis.mjs:477`) runs **after** React's (root container), replaces the in-flight `Animate.fromTo`, and drops the React call's `onComplete`. The plan must therefore (i) put `duration` in the object form and (ii) schedule the focus move on a timer rather than on `onComplete`. Read from the installed artefact this session.

2. **Does the object form accept `duration` and `easing`, or only `offset`?**
   **RESOLVED:** **All three.** `lenis.d.ts:234` is `anchors?: boolean | ScrollToOptions;` and `ScrollToOptions` (`lenis.d.ts:81-131`) declares `offset?`, `duration?`, `easing?`, `onComplete?` and seven more. `easing` is nonetheless **unusable** from `tokens.ts`, because that module is import-free and cannot call `gsap.parseEase`; injecting it would edit the charged `motion-provider.tsx`. So the object carries `offset` + `duration`, and the `handoff` → Lenis-default easing divergence is recorded as a measured substitution.

3. **Does `phase-04-about.ts:302-303` need amending (the UI-SPEC's conflict #15 claims not)?**
   **RESOLVED:** **It does not, and the claim is correct.** The clause is `CTA_FILE`-scoped — `:296-297` reads `const ctaSource = read(CTA_FILE)` where `CTA_FILE` is `src/components/sections/about-cta.tsx`, and `:302-304` asserts that file reads `LENIS_ANCHOR_OFFSET`/`LENIS_ANCHOR_DURATION` and contains neither `-56` nor `1.2`. Phase 7 does not edit that file, so the pin stays green with no amendment. The new nav handler must satisfy the same discipline in `header-constants.ts` (re-export, never retype).

4. **Does the dock enter the page-surface tuple `0/0/0/0`?**
   **RESOLVED:** **No — and the phase must keep it that way.** The tuple is `phase-03-primitives.ts:562-571` over `PAGE_FILE` (`src/app/[locale]/page.tsx`), mirrored by `phase-04-about.ts:391-396`'s four `!== 0` regexes. The dock is the header root's second state (one node, already mounted in `page.tsx:32`), so `page.tsx` needs **no edit** and both pins stay unamended. A second mounted dock node in `page.tsx` would not break the tuple (it is not a `Reveal`) but would break §3d's one-layer rule.

5. **Does the six-carrier `data-nav-item` set actually assert anything?**
   **RESOLVED:** **No — it is a `console.log`, not an assertion.** `phase-04-entrance.ts:64-72` declares `CARRIER_FILES`, but the only use is `:498-503`'s `carrierCount` reduce inside a `console.log`. No per-file assertion exists. The UI-SPEC's A16 therefore needs a **new** clause in `phase-07-header.ts` (six files, each with at least one `data-nav-item`) or the claim has no carrier and the entry-14 defect class can recur silently.

6. **How does the theme tween pass `phase-03-props.ts`'s key allowlist?**
   **RESOLVED:** **By spreading a vars object declared outside the tween call.** `isViolatingKey` (`phase-03-props.ts:423-425`) is a positive allowlist test; `backgroundColor` and `color` are in neither `ANIMATED_PROPERTY_ALLOWLIST` nor `NON_PROPERTY_CONFIG_KEYS`, and the tree-wide clause is a set-equality against a two-entry `EXCEPTIONS` list. `objectEntries`' key regex (`:323`) is `/^([A-Za-z_$][\w$]*)\s*:/`, so a `...DOCK_THEME_TWEEN` spread contributes no key. The precedent is recorded verbatim in `hero-seam.tsx:31-37`.

7. **Can `error.tsx` use `next-intl`?**
   **RESOLVED:** **Not without amending `phase-02-boundary.ts`.** `run.cjs:62` runs that probe with `conditions: []` and `phase-02-boundary.ts:42` imports the boundary then renders it with `renderToStaticMarkup` and **no** `NextIntlClientProvider` (`:170-175`). `WINDOWS.md` entry 4 records the constraint as deliberate. The phase must choose and name: (a) amend the probe to wrap both renders in the provider, or (b) leave entry 4 open and scope I18N-01 to introduced strings. The key already exists in both files (`common.retry`: `"Try again"` / `"Tentar novamente"`), so the string work is trivial and the probe work is the real cost.

8. **How many sections does the dock track?**
   **RESOLVED:** **Six.** The spec's `sections[]` has seven entries, but the footer has no `anchor` and no `index`, and `section.tsx:14-22`'s `SHELLS` row 7 is `{ index: 7, id: 'footer', surface: 'dark', anchor: undefined, pad: 'section' }`; `section.tsx:47` renders `id={shell.anchor?.slice(1)}`, which is `undefined` for the footer, so React emits no `id`. The UI-SPEC's "7 observers" contradicts its own row 24 and its own "exactly one `index: null`". Six observers, `hero.index === null` as the single null, label indices `01`–`05`.

9. **Does Satori support the project's `oklch()` tokens?**
   **RESOLVED:** **Yes — it converts them.** Satori's README states it converts `lab()`, `lch()`, `oklab()`, `oklch()`, `color()`, `color-mix()`, `light-dark()`, `hwb()`, `rebeccapurple` and space-separated `rgb()`/`hsl()` to `rgb()`/`rgba()` before rendering. A local grep for `oklch` in the compiled `@vercel/og` bundle found no hits, which is **not** contrary evidence (Satori parses colours through `parse-css-color`, not a name table). CSS variables are also supported **within the JSX tree** — but `src/globals.css` is never loaded, so a `var(--background)` with no in-tree declaration does not resolve. `[CITED: github.com/vercel/satori README §Colors]`

10. **Which fonts can the OG image use?**
    **RESOLVED:** **`ttf`, `otf`, `woff` — not `woff2`.** `next/font/google` self-hosts Inter as `.woff2`, so it cannot be fed to `ImageResponse`. The repo holds six `.otf` files in `public/fonts/` (`PPMori-*.otf`), and Satori's own default `noto-sans-v27-latin-regular.ttf` ships inside `next` at `node_modules/next/dist/compiled/@vercel/og/`. Either is viable; the zero-config path is no `fonts` option. `[VERIFIED: ls public/fonts; node_modules/next/dist/compiled/@vercel/og/noto-sans-v27-latin-regular.ttf]` `[CITED: nextjs.org/docs/app/api-reference/functions/image-response]`

11. **Does `generateMetadata` need `getTranslations` instead of the existing `getMessages`?**
    **RESOLVED:** **No.** The shipped function (`layout.tsx:64-84`) awaits `params`, calls `getMessages({ locale })` and reads a `metadata` object. next-intl documents `getTranslations` as *an* option for `generateMetadata`, not a requirement; keeping `getMessages` avoids a second message read and keeps the diff smaller. `[CITED: next-intl.dev/docs/environments/actions-metadata-route-handlers]`

12. **Do the two existing `lenis.scrollTo` call sites double-handle the click?**
    **RESOLVED:** **Yes, structurally, and harmlessly.** `about-cta.tsx:33-41` and `back-to-top.tsx` both call `lenis.scrollTo` from React handlers; Lenis's own handler then runs on the same click with the object form's parameters. Both target `−56`, so the landing converges; the visible difference is the ease and the dropped `onComplete`, neither of which either call site depends on. **Neither file is edited**, so `phase-04-about.ts:302-304` stays green untouched. `phase-06-contact.ts:60` reads `use-cv-download.ts`, not `back-to-top.tsx`, so no Phase 6 pin is at risk either.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Node.js | Everything | ✓ | (repo builds today) | — |
| `npm` | `npm run probe`, `npm run build` | ✓ | — | — |
| `typescript` | `tsc -p tsconfig.probe.json` | ✓ | resolved from `node_modules` (`run.cjs:38`) | — |
| `playwright` | The eight rendered reads | ✓ | `^1.64.1` (devDependency, `package.json:90`) | Manual browser reads, recorded as such |
| `next` | Build + the OG route | ✓ | `15.2.4` pinned | — |
| `next/og` | `[locale]/opengraph-image.tsx` | ✓ | subpath of `next`; bundles `@vercel/og` with Satori + Resvg | A static PNG in `public/` — **refused** by D-15 |
| `lenis` | The `anchors` amendment + `scrollTo` | ✓ | `^1.3.27` (resolved in the lockfile) | — |
| `gsap` | `quickSetter`, the theme tween, `parseEase`, `delayedCall` | ✓ | `^3.12.7` | — |
| `next-intl` | `generateMetadata`, `useTranslations`, `getMessages` | ✓ | `^4.3.12` | — |
| `lucide-react` | The docked `download` glyph | ✓ | `^0.545.0` | — |
| `public/cv/*.pdf` | The CV affordance's `href` | ✓ | two real PDFs (`Currículo Full Stack - Matheus de Sousa.pdf`, `Full Stack Resume - Matheus de Sousa.pdf`) | — |
| `public/fonts/*.otf` | The OG image's optional brand face | ✓ | six PPMori `.otf` files | Satori's bundled Noto Sans (no `fonts` option) |
| A running production server | The eight rendered reads | ✓ | Phase 5/6 used `next start` on a named port | — |

**Missing dependencies with no fallback:** none.
**Missing dependencies with fallback:** the brand font at a Satori-supported format — the `.otf` files exist, so this is a choice rather than a gap.

**Note on the research-plan seam.** This session's environment had no `gsd_run` on `PATH` (the Phase 5/6 notes record the same condition) and the `research-plan` verb requires an `--input <path>` file. The provider fetches were therefore taken with the built-in web tools directly; the provenance tags below name each source. No cached digest was written, because `research-store put` was likewise unavailable.

## Validation Architecture

> `workflow.nyquist_validation` is **absent** from `.planning/config.json` (which holds only `_auto_chain_active`, `use_worktrees` and `test_command: "npm run probe"`), so this section is included per the absent-key rule.

### Test Framework

| Property | Value |
|---|---|
| Framework | **The committed probe suite** — `scripts/probe/*.ts`, compiled to CommonJS by `tsc -p tsconfig.probe.json` and executed per-probe by `node scripts/probe/run.cjs`. **There is no jest/vitest/pytest.** |
| Config file | `scripts/probe/run.cjs` (`PROBES`, 24 entries today) + `tsconfig.probe.json` (`include`, 8 entries today) |
| Quick run command | `npm run probe` — **but only after `npm run build`**, because `next build` wipes `.next/` and the compiled probe program lives at `.next/gsd-probe` |
| Full suite command | `npx tsc --noEmit && npx next lint && npm run build && npm run probe` (the husky pre-commit hook runs `tsc --noEmit` + `next lint`; the phase gate adds build + probe) |
| Byte-line command | `npm run probe 2>&1 \| grep phase-03-budget` — expect `total 61355 ceiling 61440 headroom 85` at phase start |
| Rendered reads | Playwright (`playwright@^1.64.1`), one production server on a named port, recorded in `07-RENDERED-EVIDENCE.md` in the Phase 5/6 format |

**The four new probes and their registration.** `scripts/probe/phase-07-{header,dock,i18n,metadata}.ts` are appended to `run.cjs`'s `PROBES` (never replacing an entry — the Phase 6 precedent), and `tsconfig.probe.json`'s `include` gains `src/components/sections/header-constants.ts`, `src/components/sections/dock-constants.ts` and `src/lib/seo/metadata.ts` so a probe can `require` them in process. Suite size goes 24 → 28.

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|---|---|---|---|---|
| HEADER-01 | `NAV_ITEM_WIDTHS` equals `data.nav[].width` read from the spec at run time; `NAV_ITEM_COUNT === 4`; the `md+`-only fixed widths and the indicator; `NAV_INDICATOR_EASE_CSS` equal to **both** spec rows **and** to `--nav-indicator-ease`; `NAV_HOVER_QUERY` present; the magnet's 0.35 / 1.03 vs `cvButton.magnet` + `magnetic.button`; `MAGNET_TARGETS` is the CV affordance only; zero `ring-tertiary`; the header root's `z-70` and no other `z-` utility; `text-muted-foreground` absent from the `md+` pill branch | probe (source) | `npm run probe` → `phase-07-header` | ❌ **Wave 0** |
| HEADER-01 | 4 real `<a>` in the nav at 320px and 1440px, each ≥44px, each with a non-empty accessible name; the indicator does not exist below `md` | rendered | Playwright R-2, R-6 | ❌ Wave 0 (`07-RENDERED-EVIDENCE.md`) |
| HEADER-01 | The indicator's computed `transform` and `width` after a hover; `mouseleave` returns it to item 0 | rendered | Playwright R-2 | ❌ Wave 0 |
| HEADER-02 | The morph is a `transition` (never a mount/unmount pair); the CV affordance exists in both states; `--dock-morph-ease === EASES.entrance.css`; `DOCK_MORPH` equals `stateTransitions.dockMorph` verbatim; `DOCK_TRIGGER_PX === 80` | probe (source) | `npm run probe` → `phase-07-dock` | ❌ **Wave 0** |
| HEADER-02 | The nav node's computed `width`/`border-radius`/`transition-duration` at `scrollY` 40/80/120, both directions; a CV affordance present at every sample | rendered | Playwright R-1 | ❌ Wave 0 |
| HEADER-03 | The closed 3-key `DOCK_THEMES` deep-equal to **both** spec rows and to each other; `DOCK_SECTIONS`'s entries and the single `index: null`; `ACTIVE_SECTION_ROOT_MARGIN` verbatim; `ACTIVE_SECTION_WRITES`'s three keys verbatim; `DOCK_THEME_PROPERTIES`'s exact two keys; `DOCK_THEME_EASE === 'soft'`; `DOCK_THEME_DURATION_S === 0.3`; `DOCK_PROGRESS_WIDTH_PX === 96`; the label's `flex`/`min-width`/ellipsis and **no** `max-width` literal; zero `z-` utilities; zero `ScrollTrigger.create`; zero `text-muted-foreground`; the two hooks absent from `src/lib/motion/` and present in `src/hooks/` | probe (source) | `npm run probe` → `phase-07-dock` | ❌ **Wave 0** |
| HEADER-03 | `data-dock-theme`, the pill's computed `background-color` and the label's `textContent` at a scroll position in each of the three surfaces; exactly one `data-active="true"` | rendered | Playwright R-3 | ❌ Wave 0 |
| HEADER-03 | `aria-valuenow` changes between two sampled scroll positions and equals the visual `scaleX` | rendered | Playwright R-3 | ❌ Wave 0 |
| HEADER-04 | `preventDefault()` inside the engine branch only; `focus({ preventScroll: true })`; `href` unconditional; the focus target lookup null-guarded; no queue/`isScrolling` guard; the two anchor constants re-exported not retyped | probe (source) | `npm run probe` → `phase-07-header` | ❌ **Wave 0** |
| HEADER-04 | After a page-dispatched click on `Skills`: `document.activeElement.id === 'skills-heading'`; the heading's rect top is **not** 0; the settle time ≈ 1.2 s; `location.hash` behaviour recorded | rendered | Playwright R-4 | ❌ Wave 0 |
| HEADER-04 | Under `reducedMotion: 'reduce'`: focus moves, `location.hash === '#skills'`, no Lenis class on `<html>` | rendered | Playwright R-5 | ❌ Wave 0 |
| I18N-01 | The `en`/`pt-BR` key sets are **equal** (recursive walk) and value types match; no key resolves to an empty string; the `keysToAdd` coverage for Phases 4–7's chrome keys | probe (source) | `npm run probe` → `phase-07-i18n` | ❌ **Wave 0** |
| I18N-01 | No hardcoded chrome literal in the phase's component files (only the `ms` mark and the `' · '` separator survive); the error boundary's strings resolve from `messages` **or** entry 4 is recorded open | probe (source) | `npm run probe` → `phase-07-i18n` | ❌ Wave 0 |
| I18N-02 | The dock label's section name comes from `resolveLocalized(NAV_ITEMS[i].label, …)`; the label's full `textContent` survives truncation at 320px | probe + rendered | `phase-07-i18n` + R-6 | ❌ Wave 0 |
| I18N-03 | The toggle iterates `routing.locales`; exactly one `aria-pressed` is `true`; `aria-busy`/`disabled` present; the divider is conditional on the index; no `Skeleton`/`Spinner` import | probe (source) | `npm run probe` → `phase-07-i18n` | ❌ **Wave 0** |
| SEO-01 | `SITE_ROLE === meta.role`; `SITE_ORIGIN` from `meta.domain`; `LOCALE_ALTERNATES` and `LOCALES` order equal to `meta.locales`; `DEFAULT_LOCALE === meta.defaultLocale`; `OG_SIZE` and `OG_CONTENT_TYPE` present; all six facts present per locale; `metadataBase` set; the OG composition's bounded text box | probe (source) | `npm run probe` → `phase-07-metadata` | ❌ **Wave 0** |
| SEO-01 | Both locales' OG routes exist in the build output (`generateStaticParams` covers both); each image is exactly 1200 × 630 | rendered / built-output | Playwright R-8 + `ls .next/server/app/{en,pt-BR}/opengraph-image.png` | ❌ Wave 0 |
| SEO-01 | Each locale document's `<html lang>`, `<title>`, `<link rel="canonical">` and the full `hreflang` set including `x-default` | rendered | Playwright R-8 | ❌ Wave 0 |
| **the probe lattice** | All 24 committed probes green **unamended**, except the one recorded amendment (`tokens.ts`'s `anchors`) and, if disposition (a) is taken, `phase-02-boundary.ts` | probe (source) | `npm run probe` → `✓ all 28 probes passed` | ✅ existing |
| **the byte line** | `phase-03-budget total … ceiling 61440 headroom …` moves **only** on the `anchors` task, by ≤ the measured delta | probe (source) | `npm run probe 2>&1 \| grep phase-03-budget` | ✅ existing |
| **the six carriers** | Each of `phase-04-entrance.ts:65-72`'s six files carries `data-nav-item` | probe (source) | `npm run probe` → `phase-07-header` | ❌ **Wave 0 — the assertion no existing probe carries** |

### Sampling Rate

- **Per task commit:** `npx tsc --noEmit && npx next lint && npm run build && npm run probe`, plus the `phase-03-budget` byte line recorded in the plan's SUMMARY. A byte move on any task other than the `anchors` amendment means a file landed in a charged path and the D-03/D-04/D-05 routing rule was broken (C1).
- **Per wave merge:** the same full chain, with the four new probes present from the wave that lands their subject. Each new probe must be shown **RED against a mutant** before it is trusted (the Phase 3/6 precedent: *"every new probe is shown load-bearing, not only the two the plan named"*).
- **Phase gate:** the full chain green at **28** probes, the byte line recorded, and `07-RENDERED-EVIDENCE.md` carrying all eight reads (none held out) with each read's port, build mode and limits stated — then `/gsd-verify-work 7` reads that file, not a SUMMARY.

### Wave 0 Gaps

- [ ] `scripts/probe/phase-07-header.ts` — HEADER-01/HEADER-02/HEADER-04 source clauses, the `z-70` clause, the six-carrier clause, the magnet clauses, the anchor-handler clauses
- [ ] `scripts/probe/phase-07-dock.ts` — HEADER-02/HEADER-03 source clauses, the `DOCK_THEMES` dual-row deep-equality, the `DOCK_SECTIONS` count, the hook-path clauses, the `DOCK_THEME_PROPERTIES` clause
- [ ] `scripts/probe/phase-07-i18n.ts` — the recursive key-set/type walk, the `keysToAdd` coverage, the toggle clauses, the hardcoded-literal clause, the error-boundary clause
- [ ] `scripts/probe/phase-07-metadata.ts` — the `meta.*` equalities, the six-facts clause, the `metadataBase` clause, the OG-route clauses
- [ ] `scripts/probe/run.cjs` — four `PROBES` entries appended (24 → 28)
- [ ] `tsconfig.probe.json` — `include` gains `src/components/sections/header-constants.ts`, `src/components/sections/dock-constants.ts`, `src/lib/seo/metadata.ts`
- [ ] `07-RENDERED-EVIDENCE.md` — the eight reads R-1 … R-8
- [ ] `07-budget-baseline.txt` — the phase-start `phase-03-budget` line, re-captured (the `06-budget-baseline.txt` precedent)
- [ ] Framework install: **none** — the probe suite and Playwright are already installed
- [ ] *(If disposition (a) is taken)* `scripts/probe/phase-02-boundary.ts` — wrap both `createElement(ErrorBoundary, …)` calls in `NextIntlClientProvider` and supply a message object; recorded as an amendment to a committed pin

### Manual-only / Rendered Verifications

| Item | Why not automatable in-process | Carrier |
|---|---|---|
| R-1 the morph, both directions | A CSS transition is a computed style over time | `07-RENDERED-EVIDENCE.md` |
| R-2 the indicator slide + its absence below `md` | Needs hover and a rendered box | `07-RENDERED-EVIDENCE.md` |
| R-3 the dock theme/label across three surfaces | Needs three real sections on screen | `07-RENDERED-EVIDENCE.md` |
| R-4 the anchor landing + the focus move | Needs a real click and the live engine | `07-RENDERED-EVIDENCE.md` — **the phase's highest-value read** |
| R-5 the focus move under reduce | Needs the media preference | `07-RENDERED-EVIDENCE.md` |
| R-6 the 320px contract | A layout fact | `07-RENDERED-EVIDENCE.md` |
| R-7 the no-JS axis | Needs JS disabled | `07-RENDERED-EVIDENCE.md` |
| R-8 the share preview of both locales | A server-rendered binary | `07-RENDERED-EVIDENCE.md` — **the phase's second-highest-value read** |
| The visual quality of the morph | A judgement, not a measurement | `human_judgment: true` on the wave's coverage block |

## Security Domain

> `security_enforcement` is not `false` in `.planning/config.json`, so this section is included.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---|---|---|
| V2 Authentication | **No** | No auth surface in this milestone; the backend (a sibling repo) uses API-key auth and is out of scope. |
| V3 Session Management | **No** | One `sessionStorage` key (`portfolio_visited`) whose value is a boolean flag for the entrance gate; no session, no token, no cookie. |
| V4 Access Control | **No** | No protected resource, no route guard, no role. |
| V5 Input Validation | **Yes (narrow)** | The phase's only externally-influenced inputs are (i) the URL's `[locale]` segment, already validated by `hasLocale(routing.locales, locale)` → `notFound()` (`layout.tsx:96-98`), and (ii) the anchor `href` values, which are **module constants** (`NAV_ITEMS[].href`), never user input. The anchor handler builds a focus-target id by string concatenation from a **constant**, so there is no injection surface — but the id lookup must stay `getElementById` (never `querySelector` with an interpolated selector), which is also what `lenis.mjs:770` does internally. |
| V6 Cryptography | **No** | Nothing is encrypted, signed or hashed by this phase. No new secret. |
| V7 Error Handling & Logging | **Yes** | The error boundary's five surviving probe assertions (marker, `<h1>` + role, the ring pair, the theme entry, `href="/"`) and its deliberate non-rendering of the raw error text (`error.tsx:29-32`: *"The raw text of the thrown error is deliberately NOT rendered: it names the internal request URL, which a visitor must not read."*). Any edit to that file must preserve this. |
| V14 Data Protection | **Yes (narrow)** | The metadata surface publishes a canonical origin (`SITE_ORIGIN`), a role string and a name — all already public. **The OG image must not embed an email address, a phone number or any `Profile` field beyond the name** — the phase renders three facts (the `ms` mark, the name, `meta.role`) and nothing else. |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---|---|---|
| **Reflected content in the OG image** | Information Disclosure | The OG composition reads **only** `SITE_ROLE`, the name and the `ms` mark — all module constants or static message strings. It reads **no** `params` value other than `locale`, and `locale` is validated by `hasLocale` before it reaches the route. **Never interpolate `searchParams` or a URL into the OG canvas.** |
| **`dangerouslySetInnerHTML` as an injection sink** | Tampering | `layout.tsx:110` mounts `ENTRANCE_GATE_SCRIPT`, a module-level constant whose only interpolated value is the build-time numeric `ENTRANCE_GATE_SAFETY_MS` and whose only written strings are the literals `play`/`skip` (`layout.tsx:36-56`). **The metadata work must not add a second `dangerouslySetInnerHTML`.** Assertable: `count(layout, 'dangerouslySetInnerHTML') === 1`. |
| **Tabnabbing via the CV download** | Tampering | The top-state affordance is a real `<a href download>` — no `target="_blank"` (the download attribute handles it). The hook's fallback is `window.open(config.path, '_blank')` (`use-cv-download.ts:43`) with no `noopener`; this is **pre-existing** and unchanged, and the contact section's external anchors already carry `rel="noreferrer"` (`06-04-SUMMARY.md`). **Do not add `target="_blank"` to the CV anchor.** |
| **Remote image host allow-listing** | Information Disclosure | `next.config.ts` declares **no `images.remotePatterns`** and `phase-04-about.ts:289-293` fails the suite if one appears (T-4-12). The OG image adds no `<img>`, so no new host. Assertable: the same clause, unamended. |
| **Locale-confusion in a canonical/hreflang** | Tampering (SEO) | `alternates` are built from `LOCALE_ALTERNATES` derived from `routing.locales` and `SITE_ORIGIN` — never from the request's `Host` header. Using the request origin would let a spoofed `Host` inject an attacker-controlled canonical. **Assertable: the builder reads `SITE_ORIGIN`, never `headers()`.** |
| **Focus-based clickjacking / scroll hijack** | Tampering | The focus move is `preventScroll: true` on a **static** `tabindex="-1"` heading, triggered only by a user click on a real anchor. It cannot be triggered programmatically from an untrusted source, and it never scrolls. |
| **`overflow-x: hidden` as a layout fix** | (Denial of Service by layout) | Prohibited by `01-UI-SPEC.md` §Responsive rules and by the UI-SPEC's row 42 backstop; the 320px contract is solved structurally (a wrapping link row + a truncating label), not by clipping. Assertable: `html`/`body` computed `overflow-x` is not `hidden` at 320px (R-6). |

**Inherited mitigations this phase must not weaken:** `phase-04-about.ts`'s `remotePatterns` ban (`:289-293`); `phase-02-boundary.ts`'s no-internals assertions (`:138-150`); the entrance gate's pre-paint + self-heal shape (`phase-04-entrance.ts:412-429`); the `z-70`-only chrome layer (CONVENTIONS (e)).

## Sources

### Primary (HIGH confidence — read from the repository or the installed artefact this session)

- `scripts/probe/phase-04-entrance.ts:64-72,373-383,446-483,498-503` — the `data-nav-item` carrier list, `NAV_STAGGER_SELECTOR`, clause 7's `NAV_STAGGER_TO` shape, the logged carrier count
- `scripts/probe/phase-04-about.ts:212-219,289-293,296-307,390-401` — the `EYEBROW_SEPARATOR` pin, the `remotePatterns` ban, the `CTA_FILE`-scoped two-constant pin, the page-surface meta-regexes
- `scripts/probe/phase-03-primitives.ts:562-571` — the `0/0/0/0` page-surface clause
- `scripts/probe/phase-03-props.ts:65-104,110-165,166-183,285-330,389-425,457-469,534` — the animated-property allowlist, the non-property config keys, the two-entry exception list, `objectEntries`, `isViolatingKey`, the set-equality assertion
- `scripts/probe/phase-03-raf.ts:97,100-111,113-119,555,649-650` — the plugin allowlist and its set equality, the one-loop counts, the tree-wide frame-source bans, the `layout.tsx` provider-mount clause
- `scripts/probe/phase-03-debug.ts:269-277` — the `layout.tsx` `<DebugOverlay` + no-`use client` clauses
- `scripts/probe/phase-04-hero.ts:633-646` — the `layout.tsx` `<HeroPointerOverlay` / `<MotionProvider` / no-`use client` clauses
- `scripts/probe/phase-03-budget.ts:65-84` — the three charged paths and the seven-specifier import allowlist
- `scripts/probe/phase-03-fallback.ts:321-328,384` — the `FALLBACK_MATRIX` literal walk and its spec comparison
- `scripts/probe/phase-02-boundary.ts:42,44-60,99-115,153-157,170-183` — the boundary probe's six assertions and its no-provider render
- `scripts/probe/run.cjs:50-114,62,160-186` — the `PROBES` list, the `conditions: []` boundary entry, the runner
- `node_modules/lenis/dist/lenis.mjs:434,477,548-563,752,786-806,825-848` — `anchors` handling, the `onClick` interception, the `scrollTo` signature and arithmetic, the `Animate.fromTo` handoff
- `node_modules/lenis/dist/lenis.d.ts:81-131,234` — `ScrollToOptions` and `anchors?: boolean | ScrollToOptions`
- `src/lib/motion/tokens.ts:15-23,26-36,172` — `LENIS_CONFIG`, the two anchor constants, `NAV_STAGGER_SELECTOR`
- `src/lib/motion/eases.ts:14-20` — the five-name registry and which members carry `css`
- `src/providers/motion-provider.tsx:24,92-108,117-167` — the plugin registration, the reduced-motion context, the one engine
- `src/i18n/locales.ts:7,12,15-24` — `LOCALES`, `DEFAULT_LOCALE`, `LOCALE_DISPLAY_NAMES`, `LOCALE_LANG_CODES`
- `src/i18n/routing.ts:4-10` — `defineRouting` deriving `defaultLocale` from `DEFAULT_LOCALE`
- `src/lib/i18n/localized.ts` — `resolveLocalized`, and the deliberate absence of a fallback
- `src/lib/presentation/nav.ts:17-35` — `NavItem`, `NAV_ITEMS` with the four spec widths
- `src/components/sections/section.tsx:5-9,14-22,45-59` — `SURFACES`, `SHELLS` (the footer's `anchor: undefined`), the `id={shell.anchor?.slice(1)}` render
- `src/app/[locale]/page.tsx:26-55` — the seven shells and the `<Header>` mount
- `src/app/[locale]/layout.tsx:36-56,59-84,86-140` — the entrance gate constant, `generateStaticParams`, `generateMetadata`, `<html lang={locale}>`, the four provider mounts
- `src/app/[locale]/error.tsx:42-69` — the three hardcoded strings and the five probe-constrained elements
- `src/components/sections/{header,navbar,navbar-link}.tsx`, `src/components/language-switcher.tsx`, `src/components/download-cv-button.tsx`, `src/hooks/use-cv-download.ts`, `src/components/sections/about-cta.tsx` — the chrome as shipped
- `src/components/sections/hero-seam.tsx:31-37` — the recorded precedent for a non-allowlisted tween key
- `src/globals.css:70-78` — the four derived variables, including `--nav-pill-surface` and `--nav-idle-text`
- `messages/en.json`, `messages/pt-BR.json` — the full shipped key set, including `common.retry`
- `docs/mockup-spec.json` — `components.header`, `interactionArchitecture.stateTransitions`, `microInteractions[3,4,6,11,12]`, `meta.*`, `implementation.i18n.keysToAdd`, `sections[]`
- `.planning/WINDOWS.md` entries 4 and 16; `docs/CONVENTIONS.md` (a)–(f); `.planning/config.json`; `package.json`; `tsconfig.probe.json`; `next.config.ts`; `public/` and `public/cv/` and `public/fonts/` listings

### Secondary (MEDIUM confidence — official documentation, fetched this session)

- `https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image` — the `opengraph-image` file convention, the `alt`/`size`/`contentType` exports, the `params` promise, static optimization by default
- `https://nextjs.org/docs/app/api-reference/functions/image-response` — the `ImageResponse` constructor signature (default 1200×630), the supported font formats (ttf/otf/woff, **not woff2**), the 500 KB bundle ceiling, the flexbox-only subset
- `https://nextjs.org/docs/app/api-reference/functions/generate-metadata` — `metadataBase` placement, the `alternates` shape and its `<link>` output
- `https://next-intl.dev/docs/environments/actions-metadata-route-handlers` — `getTranslations` in `generateMetadata`, and the `opengraph-image.tsx` example calling next-intl from the image component
- `https://github.com/vercel/satori` README §Colors — the `lab`/`lch`/`oklab`/`oklch`/`color()`/`color-mix()`/`light-dark()`/`hwb()` conversion to `rgb()`/`rgba()`, and CSS-variable support including declaration and fallbacks
- `https://next-intl.dev/docs/routing/configuration` — the `alternateLinks`/hreflang behaviour and the `x-default` entry
- `https://www.npmjs.com/package/next-intl-alternates` — the trailing-slash canonical hazard (`/ja/` → 308 → `/ja`), cited only as the reason the canonical builder is a named function rather than a hand-joined string. **The package is not proposed for installation.**

### Tertiary (LOW confidence — recorded for completeness)

- A local grep of the compiled `@vercel/og` bundle for the string `oklch` returned **no hits**. This is **not** evidence that Satori cannot parse `oklch` (it parses through `parse-css-color`), and the README's explicit statement supersedes it. Recorded so a later reader does not act on the grep.

## Metadata

**Confidence breakdown:**

- **Standard stack: HIGH** — every version was read from `package.json` this session, and the two runtime behaviours that matter (Lenis's `onClick` and `scrollTo`) were read from the installed `lenis.mjs`/`lenis.d.ts` rather than from documentation.
- **Architecture: HIGH on the probe lattice and the anchor path, MEDIUM on the morph's exact CSS.** The nine HOLD clauses, the one amendment, the `phase-02-boundary.ts` trap and the `phase-03-props.ts` allowlist are all quoted from source. The morph's per-property durations and the dock's DOM structure are *derived* from the spec's narrative `dockMorph.steps` plus the locked `dockMorph.duration`; the UI-SPEC leaves the internal structure to the agent's discretion, so the plan is free to choose a different but equivalent declaration.
- **Pitfalls: HIGH** — P1, P2, P5 and P8 each rest on a verbatim source clause; P3 rests on `section.tsx:14-22,47` plus the spec's `sections[]`; P6's font claim is `[CITED]` and its colour claim is `[CITED]` with the grep caveat disclosed; P7's path shape is read from `use-cv-download.ts:5-14`.
- **Validation architecture: HIGH** — the framework, the runner, the byte line and the Phase 5/6 evidence-file format are all existing, verified artefacts.

**Assumptions needing confirmation before they become locked decisions:** A1 (the six-vs-seven count — the UI-SPEC contradicts itself), A3 (the amendment's byte cost — measure, do not assume 40 B), A4 (`NextIntlClientProvider` in the probe process — run it once), A6 (`cursor.*` keys — Phase 7 or Phase 8), A7 (`SITE_ORIGIN` as a constant vs an env var).

**Research date:** 2026-10-18
**Valid until:** 2026-11-17 (30 days). The parts that will not drift inside that window: the probe lattice (committed source), the message files, the Lenis `1.3.27` mechanics. The parts that could: Next.js's metadata/OG documentation (fetched pages carry `lastUpdated` stamps of 2026-07-09 and 2026-08-06 — already two months old at fetch time), and Satori's supported-CSS list.

## RESEARCH COMPLETE
