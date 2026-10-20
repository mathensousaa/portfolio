# Requirements: portfolio-2 — v1.1 Editorial Refresh

**Milestone:** v1.1 — Editorial Refresh
**Source of truth:** `docs/v2-proposal-hero-experience.md` (45 spec deltas) and
`mockups/Portfólio — Matheus de Sousa v2 (hero + experiência horizontal).html`.

The v1.0 requirements and their outcomes are archived at
`.planning/milestones/v1.0-REQUIREMENTS.md`. This file carries only what v1.1 adds or changes.

## Data model

| ID | Requirement | Phase |
|----|-------------|-------|
| V2-DATA-01 | `Experience` expresses any number of `roles[]` per company; the singular `role` and the `sub` slot are gone, and a company with zero roles is a type error. | 1 |
| V2-DATA-02 | A company's span and duration are **derived** from its roles (earliest start, latest end, inclusive-month duration, localized at render) — never stored as prose. | 1 |
| V2-DATA-03 | Every company carries a local logo path in `companyLogoUrl` resolving to `public/logos/*.jpg`; no CDN, no `remotePatterns`. | 1 |

## Hero identity & section heights

| ID | Requirement | Phase |
|----|-------------|-------|
| V2-HERO-01 | The hero name renders at the editorial display scale (dominating the frame) with a visibly separated three-layer colour treatment; the pointer behaviour is unchanged. | 2 |
| V2-HERO-02 | The hero is exactly one viewport and carries no eyebrow. | 2 |
| V2-LAYOUT-01 | Contato sizes to its content — no full-viewport minimum. | 2 |
| V2-LAYOUT-02 | The footer sizes to its content — a short closing strip, not a screen. | 2 |

## Horizontal Experiência

| ID | Requirement | Phase |
|----|-------------|-------|
| V2-EXP-01 | The timeline is a pinned horizontal track driven by vertical scroll, working bidirectionally. | 3 |
| V2-EXP-02 | Seven role cards, two fully visible per viewport, in chronological order (oldest → newest), with no card chrome. | 3 |
| V2-EXP-03 | The seven dates live on the rail in one grammar (`MMM YYYY – MMM YYYY`, `ATUAL` for the open end) and each card shows its derived duration. | 3 |
| V2-EXP-04 | Every card and rail dot carries the company's official logo as a borderless mark; the two ABDOU roles are adjacent and share the same mark. | 3 |
| V2-EXP-05 | Under `prefers-reduced-motion` and below `md` the section renders a real vertical reading list with the same dates and durations; the `<ol>` stays the accessible content and the page never scrolls horizontally. | 3 |

## Glass chrome

| ID | Requirement | Phase |
|----|-------------|-------|
| V2-NAV-01 | The expanded nav pill and the compact dock share one glass recipe (blur, saturate, inset highlight, lift shadow, no border). | 4 |
| V2-NAV-02 | The active capsule marks the **current section** in both states and never moves on hover; hover is a label tint. | 4 |
| V2-NAV-03 | The compact pill is a six-icon dock with a tooltip, `aria-current` on the active icon, the CV target inside, and no progress bar. | 4 |
| V2-NAV-04 | One proximity-magnify model in both states grows each item's box so the row widens and the gaps open; it is disabled under reduced motion. | 4 |

## Traceability

Each requirement is verified by its phase's success criteria in `.planning/ROADMAP.md` and by the
probe suite plus the rendered reads recorded in that phase's `0N-VERIFICATION.md`.

| Requirement | Phase | Status |
|-------------|-------|--------|
| V2-DATA-01 | Phase 1 | Complete (01-01) |
| V2-DATA-02 | Phase 1 | Complete (01-01) |
| V2-DATA-03 | Phase 1 | Complete (01-01) |
| V2-HERO-01 | Phase 2 | Complete (02-01; 02-VERIFICATION passed 7/7 — the display floor shipped at 44px against the delta's 48px, recorded in `WINDOWS.md` entry 27) |
| V2-HERO-02 | Phase 2 | Complete (02-01; 02-VERIFICATION passed 7/7) |
| V2-LAYOUT-01 | Phase 2 | Complete (02-01; 02-VERIFICATION passed 7/7) |
| V2-LAYOUT-02 | Phase 2 | Complete (02-01; 02-VERIFICATION passed 7/7) |
| V2-EXP-01 | Phase 3 | Complete (03-01, 03-03 window) |
| V2-EXP-02 | Phase 3 | Complete |
| V2-EXP-03 | Phase 3 | Complete |
| V2-EXP-04 | Phase 3 | Complete |
| V2-EXP-05 | Phase 3 | Complete (03-03) |
| V2-NAV-01 | Phase 4 | Complete (04-01 recipe + pairs, 04-02 the expanded pill, 04-04 measured in both states) |
| V2-NAV-02 | Phase 4 | Complete (04-02 the capsule marks the section; hover is a tint; 04-04 measured, and the detector now reaches all six sections) |
| V2-NAV-03 | Phase 4 | Complete (04-01; 04-04 measured the icons, the tooltip on hover and focus, and the reduced-motion fallback) |
| V2-NAV-04 | Phase 4 | Complete (04-03 the model; 04-04 measured the row widening and the gaps opening in both states) |
