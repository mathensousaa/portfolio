# Phase 7: Header, i18n & Metadata - Context

**Gathered:** 2026-10-18
**Status:** Ready for planning
**Mode:** Smart discuss (autonomous) — all four grey areas accepted as recommended.
The user was unavailable for the acceptance pause; the orchestrator accepted every
recommended answer on the user's behalf and recorded that acceptance here.

<domain>
## Purpose

A header that reads the page — top nav that Flip-morphs into a docked pill with
active-section tracking — plus locale-complete copy and correct per-locale metadata.

The header is the only element that spans all seven sections, so it can only be built once
they exist: the dock's label, progress bar and theme inversion are all driven by which
section is actually on screen. The same pass closes the i18n and metadata obligations,
because nav, dock and cursor labels are shared vocabulary.

In scope: reworked `src/components/sections/{header,navbar,navbar-link}.tsx` (top state, the
sliding indicator, the magnetic CV button), new `src/components/sections/dock.tsx`, the
active-section and scroll-progress hooks, completed `messages/{en,pt-BR}.json` for every
string introduced in Phases 4-6, and per-locale metadata in the app layout.

Out of scope: the 6 section handoffs and `use-section-handoff.ts` (Phase 8 / MOTION-02), the
global custom cursor (Phase 8 / CURSOR-01), the 16 micro-interactions sweep (Phase 8 /
MOTION-05), and the fallback/a11y/responsive/performance bar (Phase 8).
</domain>

<decisions>
## Implementation Decisions

### The Flip Morph Under a Locked Plugin Set & 85 B of Headroom
- **D-01:** The dock morph is a **CSS-only morph on one shared DOM node** — a
  `transform`/`width`/`border-radius` transition at ~380 ms using `EASES.entrance`'s CSS
  bezier. **`Flip` is NOT registered:** `phase-03-raf.ts:96,555` locks the registered set to
  exactly `{ScrollTrigger, SplitText}` by set equality, and `Flip.min.js` is **9,566 B gz**
  against **85 B** of headroom. The spec's observable is the 0.38 s duration, not the plugin
  name — the Phase 4 D-08 / Phase 5 D-07 refusal precedent.
- **D-02:** The morph tween reads `dockMorph.duration` **0.38**; the docked block's
  `"300ms"` is recorded as a **spec conflict resolved in favour of `dockMorph`** (the more
  specific row, and the one success criterion 2 names as "~380ms"). The `transitions[1]`
  8px-vs-6px-cap precedent (Phase 4 D-14).
- **D-03:** The morph code lives in `src/components/sections/dock.tsx` plus the reworked
  `header.tsx`/`navbar.tsx`/`navbar-link.tsx` — all **uncharged**.
  `phase-03-budget.ts:65-69` charges only `src/lib/motion`, `src/components/motion` and
  `src/providers/motion-provider.tsx`, and 85 B cannot hold a morph.
- **D-04:** `src/components/motion/magnetic.tsx` is a spec `implementationFile` but does not
  exist and sits in a **charged** dir — so the magnet ships as a **section-local**
  `magnetic-button.tsx` (or inline in the CV leaf) and the charged dirs stay byte-untouched.
  Only `debug-overlay.tsx`, `reveal.tsx` and `split-reveal.tsx` exist there today.

### Active-Section Tracking, the Dock Label & Where the Two Hooks Live
- **D-05:** `use-active-section.ts` and `use-scroll-progress.ts` are spec paths under the
  **charged** `src/lib/motion/` — they ship as **section-local, uncharged** modules
  (`src/hooks/` or a dock-local file). The Phase 4 D-05/D-06, Phase 5 D-01 and Phase 6 D-01
  routing, forced by 85 B of charged headroom.
- **D-06:** The detector is **one `IntersectionObserver` per section root** at
  `rootMargin '-45% 0px -45%'` writing `data-active`/`data-bg`/`--p`, plus
  `gsap.quickSetter` on a **fixed 96 px** bar using `scaleX(var(--p))` — verbatim
  `activeSection.detector`/`.progress`. `ui/progress` animates width and is disqualified
  (`01-UI-SPEC.md:113`).
- **D-07:** The `02 · skills` dock label comes from `sections[].index` (01-05; hero is
  `null`) plus `resolveLocalized(NAV_ITEMS[i].label, locale)` — nav labels are **content**,
  not message keys (02-CONTEXT D-05/D-06). The `' · '` separator is its **own** literal, not
  `EYEBROW_SEPARATOR`'s `' — '`.
- **D-08:** `data-dock-theme` is a **closed union** mapped from `data-bg`
  (`dark`/`green`/`cream`) through a literal lookup (the `SURFACES[...]` pattern), animating
  `background-color, color` at **0.3 s** with `EASES.soft` — `dock.theme.swap` names exactly
  those two properties, that duration and that ease, and `dockTheme.input` is the section's
  `data-bg`.

### Reconciling `anchors: true` (HEADER-04, `WINDOWS.md` entry 16)
- **D-09:** The core fix: switch `LENIS_CONFIG.anchors` from `true` to the **object form**
  carrying `offset: LENIS_ANCHOR_OFFSET`, so Lenis's own document-level handler applies −56
  instead of 0. Entry 16 measured the landing as the section's own `offsetTop` (effective
  offset 0) precisely because `anchors: true` installs offset-0 interception;
  `tokens.ts:26-33` names Phase 7/HEADER-04 as the owner and says "do not silently pick one
  here".
- **D-10:** D-02 locks `LENIS_CONFIG` as the spec's `scrollEngine.config` **verbatim**, so
  this is an **explicit, recorded contract amendment** — edit `tokens.ts`, restate D-02 in
  this phase's plan, cite `WINDOWS.md` entry 16 — never a silent edit.
- **D-11:** After the scroll settles, focus moves programmatically to the target section's
  existing heading (`#skills-heading`, `#projetos-heading`, …) with `tabindex="-1"` —
  `anchorNavigation.a11y` verbatim, and QUALITY-04's "keyboard-reachable nav" is this phase's
  primary standard.
- **D-12:** Reduced motion → an **instant jump** (no duration) falling through to the native
  anchor; no-JS → the plain `#` href works natively — `anchorNavigation.fallback` verbatim,
  reusing `about-cta.tsx`'s `if (!lenis) return`-before-`preventDefault()` shape.

### i18n Completeness & Per-Locale Metadata
- **D-13:** Nav and dock **section names** stay the bilingual `NAV_ITEMS` content via
  `resolveLocalized` (which deliberately has no fallback, `localized.ts:9-21`); only chrome
  bits (`dock.progress`, `a11y.*`, the toggle labels) go into `messages` — 02-CONTEXT
  D-05/D-06 and the spec's own `keysToAdd`.
- **D-14:** `language.switch` (activePill "Flip 250ms", content "140ms cross-fade") is
  implemented as a **CSS transition on one shared active-pill element** plus a 140 ms content
  cross-fade, and the substitution is **recorded** — `Flip` is unregistered
  (`phase-03-raf.ts:555`) and 85 B is the headroom.
- **D-15:** SEO-01's per-locale OG image is generated with **`next/og` `ImageResponse`** in an
  `opengraph-image.tsx` (per-locale, zero binary asset, zero `remotePatterns`) plus
  `metadataBase` and per-locale `openGraph`/`alternates` — `public/` holds only `cv/`,
  `fonts/` and default SVGs, and `next.config.ts` declares no `remotePatterns`.
- **D-16:** Align the routing default to the spec's `meta.defaultLocale = 'pt-BR'` (or, at
  minimum, drive `<html lang>`/canonical/hreflang off `routing.locales` order and **record the
  divergence**) — `src/i18n/locales.ts:12` says `en` while the spec says `pt-BR`, and both
  `LOCALES` and `languageToggle.items` lead with `pt-BR`.

### the agent's Discretion
- The dock's internal DOM structure, the hooks' file placement inside `src/hooks/`, the
  magnetic button's easing detail, and the `opengraph-image.tsx` composition are at the
  agent's discretion, subject to CONVENTIONS (a)/(c)/(e)/(f) and the ROADMAP success criteria.
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/presentation/nav.ts` — `NAV_ITEMS` (bilingual `label` + spec `width` 92/88/108/138),
  the four anchors.
- `src/lib/i18n/localized.ts` — `resolveLocalized` (no fallback by design).
- `src/i18n/locales.ts` — `LOCALES`, `DEFAULT_LOCALE` (`'en'`), `isValidLocale`.
- `src/components/sections/{header,navbar,navbar-link}.tsx` — the existing chrome;
  `navbar.tsx:7-16` still ships a 2-item stub, and `header.tsx:24-30` branches on
  `useIsMobile()`.
- `src/components/{language-switcher,download-cv-button}.tsx`, `src/components/ui/logo.tsx` —
  the chrome carriers; Phase 6 declared `data-nav-item` on six of them.
- `src/lib/motion/tokens.ts` — `LENIS_CONFIG` (`anchors: true`), `LENIS_ANCHOR_OFFSET` (−56),
  `LENIS_ANCHOR_DURATION` (1.2); `src/lib/motion/eases.ts` — the 5-name registry.
- `src/providers/motion-provider.tsx` — the one Lenis engine, the reduced-motion context, the
  plugin registration site.
- `src/hooks/{use-mobile,use-cv-download,use-first-visit-sync}.ts` — the hook precedent.
- `src/components/sections/{about-cta,back-to-top}.tsx` — the `lenis.scrollTo` call sites.
- `scripts/probe/` — 24 probes via `npm run probe`.

### Established Patterns
- Strict TypeScript, no `any`, no magic numbers (QUALITY-03).
- One component/concern per file (QUALITY-02); `cva` for closed sets (CONVENTIONS (a)).
- The z-index set is closed (CONVENTIONS (e): shells 1-7, grain 60, chrome 70, cursor 80,
  curtain 85, instrumentation 90).
- Decorative layers `aria-hidden`; one real heading per section; 44px targets; visible focus
  (QUALITY-04).
- A built-output assertion must travel with a source assertion (CONVENTIONS (f)).
- 320px is a binding width (QUALITY-05).
- Section/chrome code stays in uncharged dirs rather than widening the motion ceiling.
- Content lives in the data layer; chrome lives in `messages/*` (Phase 2 D-06).

### Integration Points
- `src/app/[locale]/layout.tsx` — the metadata surface and the provider mounts.
- `messages/{en,pt-BR}.json` — gains the dock/a11y/toggle chrome keys.
- `docs/mockup-spec.json` — `components.header`, `interactionArchitecture.stateTransitions`,
  `implementation.i18n`, `meta.*`, `sections[].anchor | .index`.
- `scripts/probe/phase-04-entrance.ts` — pins the six `data-nav-item` carrier files, the
  `NAV_STAGGER_SELECTOR` clause, and clause 7's `NAV_STAGGER_TO` shape. The reworked nav must
  keep `[data-nav-item]` on its carriers.
- `scripts/probe/phase-03-primitives.ts` + `phase-04-about.ts` — the page-surface tuple
  (`0/0/0/0`, pinned by regex). Keep the dock out of that tuple or amend both pins together.
- `WINDOWS.md` entry 16 — the `anchors` deferral this phase owns.
</code_context>

<specifics>
## Specific Ideas

- Top nav: the indicator "transform + width **350 ms** cubic-bezier(0.2, 0.8, 0.2, 1)",
  `itemHeight` 44px, hover sets the indicator to the hovered item and `mouseleave` returns it
  to item 0; the CV button's magnet strength **0.35** (`(cursor - center) * 0.35`), height
  56px.
- Dock: `trigger` **`scrollY > 80px`**, `sectionLabel.format` `{index} · {section}` (example
  `02 · skills`), `progressBar` **96 px × 3 px**, `dockMorph.duration` **0.38** with ease
  `entrance` and "nav items fade + collapse (0.12 s)".
- `activeSection.detector` `rootMargin '-45% 0px -45%'`.
- `anchorNavigation`: `offset -56`, `duration 1.2`, `easing handoff`, focus-to-heading with
  `tabindex -1`; fallback = instant jump / native.
- `dock.theme.swap`: surface `background-color, color`, duration 0.3, ease `soft`.
- `language.switch`: activePill "Flip 250ms", content "140ms cross-fade".
- Spec `meta.role` = "AI Full-Stack Engineer"; `meta.defaultLocale` = `pt-BR`.
</specifics>

<deferred>
## Deferred Ideas

- The 6 section handoffs and `src/lib/motion/use-section-handoff.ts` — Phase 8 (MOTION-02).
- The global custom cursor and its 7-state machine — Phase 8 (CURSOR-01).
- The 16 micro-interactions sweep and its audit — Phase 8 (MOTION-05); this phase delivers
  only `nav.item.hover`, `nav.indicator.slide` and `magnetic.button` as part of HEADER-01.
- The fallback / a11y / responsive / performance bar — Phase 8.
- `Flip` and `ScrollToPlugin` registration — refused here (Phase 4 D-08 precedent); the morph
  and the toggle are CSS, and the anchors use Lenis's own handler.
</deferred>
