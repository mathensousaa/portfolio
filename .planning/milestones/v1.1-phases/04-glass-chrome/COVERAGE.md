# Phase 4 — Glass Chrome: coverage

## API coverage decision

**No external API integration.** Every input this phase renders is already in the repository — the six
section anchors and their bilingual labels come from `src/lib/presentation/nav.ts` and
`src/lib/presentation/sections.ts`, the chrome copy from `messages/*.json`, the CV target from the existing
`useCvDownload` hook, and the design values from `docs/mockup-spec.json` — so there is no endpoint, no
schema, no credential and no `user_setup` item to cover, and the phase adds no dependency
(`package.json` and the lockfile stay byte-untouched).

## Source audit

Four sources were audited against the four plans. Nothing is deferred; nothing is planned from a deferred
idea.

| Source item | Where it lands | Plan |
|---|---|---|
| GOAL — one glass language across both states, with proximity magnify and gap growth on both | the same recipe on the one node both states share, the capsule fed by the active section, the shared box model | 04-01, 04-02, 04-03 |
| GOAL — the compact state is a Dynamic-Island icon dock | six named anchors, one capsule, one tooltip below, the CV behind a hairline, the progress bar retired | 04-01 |
| GOAL — the dock magnifies and opens its gaps | the box width and height are written per frame, so the row widens and the pill follows | 04-03 |
| REQ V2-NAV-01 — one glass recipe on both pills, no border | the three named recipe values and the three surface rules, measured on both pills | 04-01, 04-02, 04-04 |
| REQ V2-NAV-02 — the capsule marks the current section and never moves on hover | the section-to-nav table, no pointer state, the 150ms tint | 04-02, 04-04 |
| REQ V2-NAV-03 — six-icon dock, tooltip, `aria-current`, CV inside, no progress bar | the dock rewrite and its pins | 04-01, 04-04 |
| REQ V2-NAV-04 — one magnify model in both states, off under reduce | the shared hook, the constants, the fallback | 04-03, 04-04 |
| RESEARCH — n/a (no `04-RESEARCH.md`; the design is decided and prototyped) | — | — |
| CONTEXT D-01 — one glass recipe, no `border` property | recipe variables, surface rules, the probe's span-scoped check | 04-01, 04-02 |
| CONTEXT D-02 — surface-matched, no colour flip at 80px | the theme rules on the root, the docked rules carrying no colour | 04-01, 04-02, 04-03 |
| CONTEXT D-03 — the capsule means the section, hover is a tint, `navPill.behaviour` superseded | the table, the CSS hover, the spec revision | 04-02 |
| CONTEXT D-04 — six icons, tooltip below, 96px bar retired, CV inside | the dock rewrite | 04-01 |
| CONTEXT D-05 — the model, the box write, the lift, symmetric growth, off under reduce | the constants, the hook, the pill's live width | 04-03 |
| CONTEXT D-06 — the capsule tracks the live rect | the per-frame re-read in both states | 04-03 |
| CONTEXT D-07 — the expanded nav keeps its labels and resting geometry | the untouched widths, height, padding and radius | 04-02 |
| CONTEXT D-08 — token homes, `tokens.ts` gains nothing | constants in the two section modules, CSS in the stylesheet, the budget line unmoved | 04-01, 04-03, 04-04 |
| CONTEXT D-09 — no new plugin, no hand-rolled frame loop | the ticker entry with its teardown, the tree-wide ban kept | 04-03 |
| CONTEXT D-10 — a11y: real anchors, 44px, focus ring, tooltip on focus, decorative capsule | the contract task | 04-04 |
| CONTEXT D-11 — reduced motion: no magnify, no gap growth, capsule still tracks | the hook's construction gate and the single belt | 04-03, 04-04 |
| CONTEXT D-12 — tuple `0/0/0/0`, six carriers, wordmark and toggle still | `data-dock-link` instead of `data-nav-item`, the three-column centre, the measured deltas | 04-01, 04-02, 04-04 |
| CONTEXT D-13 — the four pins that move | the dock probe, the header probe, the entrance probe, the a11y walk | 04-01, 04-02, 04-04 |

Not planned, by source: the CONTEXT file records no deferred ideas, and `docs/v2-proposal-hero-experience.md`
puts the mockup's provisional copy (the Sobre paragraph and the email address) outside this phase — they are
content the owner fills, not chrome this phase builds.
