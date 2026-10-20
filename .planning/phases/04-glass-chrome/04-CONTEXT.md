# Phase 4: Glass Chrome - Context

**Gathered:** 2026-10-20
**Status:** Ready for planning
**Mode:** Direct — the design is decided and prototyped.

Reference: the mockup's v11/v12 state (`mockups/Portfólio — Matheus de Sousa v2 (hero + experiência horizontal).html`),
`docs/v2-proposal-hero-experience.md` (dock rows 37-45), and the measured values recorded there.

<domain>
## Purpose

The header's two states currently speak two design languages: the compact dock is a glass
Dynamic-Island pill with six icons, while the expanded nav is still the old solid cream pill with a
hover-driven indicator. The same shape means two different things, and the 80px threshold flips the
pill's colour over an unchanged background. The dock also magnifies without opening its gaps — the
half of the macOS/Magic-UI behaviour that makes it feel alive.

This phase unifies both states onto one glass language.
</domain>

<decisions>
- **D-01 — One glass recipe, both pills.** `backdrop-filter: blur(24px) saturate(180%) brightness(1.06)`,
  a surface token at ~52% alpha, `inset 0 1px 0 rgb(255 255 255 / .28)` as the glass edge, and
  `0 10px 40px rgb(0 0 0 / .18)` as the lift. **No `border` property** — the edge is the inset highlight.
- **D-02 — The pill is surface-matched, so there is no colour flip.** Over a dark section the pill is
  dark glass with cream content; over cream/green it is light glass with ink content. The expanded
  state only ever appears over the dark hero, so it is dark glass — identical to the compact state at
  the same background. The 80px transition becomes a pure size morph.
- **D-03 — The capsule marks the ACTIVE SECTION in both states, and never moves on hover.** Hover is a
  **label tint** (muted → full cream) over ~150ms. This supersedes the old
  `navPill.behaviour` ("hover sets the indicator to the hovered item; mouseleave returns it to item 0")
  — the compact dock gave the same shape a "you are here" meaning, so the two must agree.
- **D-04 — The compact pill is a six-icon dock.** One icon per anchored section, in document order:
  `house` (#top), `user-round` (#sobre), `layers` (#skills), `folder-open` (#projetos),
  `briefcase` (#experiencia), `mail` (#contato). Each a real `<a>` with `aria-label` and
  `aria-current="true"` on the active one. A **tooltip below** the pill (above would be clipped at the
  viewport's top edge) shows the section name on hover and `:focus-visible`. The **96px progress bar
  is retired**. The CV affordance stays inside the pill behind a hairline divider.
- **D-05 — One proximity-magnify model in both states.** `s = 1 + 0.35·exp(-(d/100)²)` from the
  pointer to each item's centre; lerp ~0.18 per frame; the item's **box width and height animate**
  (not just a transform) so the row widens and the gaps open; a `-3px` lift at the peak; the row grows
  symmetrically about its centre. Disabled entirely under reduced motion.
- **D-06 — The capsule tracks the active item's live rect.** Recompute `translateX`/`width` from that
  item's `offsetLeft`/`offsetWidth` while the row is magnifying, so it never lags its item.
- **D-07 — The expanded nav keeps its labels and its resting geometry.** `Início / Skills / Projetos /
  Experiência` at their spec widths, 44px items, 6px padding, 999px radius.
- **D-08 — Token homes and charged paths.** Constants live in `header-constants.ts` / `dock-constants.ts`;
  the glass recipe and the transitions in `src/globals.css`. **`src/lib/motion/tokens.ts` gains nothing**
  (62 B headroom).
- **D-09 — No new plugin.** The set stays `{ScrollTrigger, SplitText}`. No `requestAnimationFrame(`
  in `src/` — the magnify rides `gsap.ticker` + `quickTo`/direct writes.
- **D-10 — A11y.** Real anchors; 44px hit targets; visible focus ring; the tooltip also on
  `:focus-visible`; the capsule is decorative (`aria-hidden`); the dock's icons carry their names.
- **D-11 — Reduced motion.** No magnification, no gap growth, no morph animation; the capsule still
  tracks the active section and every icon still navigates; the tint still applies.
- **D-12 — Invariants.** The page-surface probe tuple stays `0/0/0/0`; the six `[data-nav-item]`
  carriers survive; the `ms` logo and the language toggle must not move while the nav magnifies.
- **D-13 — Expect these pins to move:** `phase-07-header.ts` (the pill/dock contents and the
  `MAGNET_TARGETS` shape), `phase-07-dock.ts` (the badge/progress/aria-hidden list),
  `phase-04-entrance.ts` (the six carriers + `NAV_STAGGER_SELECTOR`/`NAV_STAGGER_TO`),
  `phase-08-a11y.ts` (the decorative-layer walk). Amend only where the pinned thing is the intended
  change; never loosen.
</decisions>

<code_context>
## Existing Code Insights

- `src/components/sections/header.tsx` — the one shared node: the `<header>` root carrying the dock
  state, the surface and `--p`; `<Logo/> <group><NavBar/><DownloadCvButton/></group> <LanguageSwitcher/>`.
- `src/components/sections/navbar.tsx` — the morphing `<nav>` with the `<ul>` of four labelled items
  and the `Dock`.
- `src/components/sections/navbar-link.tsx` — one labelled item (hover, `data-nav-item`).
- `src/components/sections/dock.tsx` — the compact contents (label, progress, CV icon).
- `src/components/sections/{header,dock}-constants.ts` — `NAV_ITEMS`, `NAV_ITEM_WIDTHS`, `DOCK_*`,
  the theme map, `DOCK_THEME_TWEEN`.
- `src/hooks/use-active-section.ts` — six observers writing `data-active`/`data-bg`/`--p`.
- `src/hooks/use-scroll-progress.ts` — the dock-state writer.
- `src/globals.css` — the dock morph block, the theme variants, the panel.
- Lucide is installed (`House`, `UserRound`, `Layers`, `FolderOpen`, `Briefcase`, `Mail`).
</code_context>
