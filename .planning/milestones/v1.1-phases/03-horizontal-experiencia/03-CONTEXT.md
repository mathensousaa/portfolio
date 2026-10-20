# Phase 3: Horizontal Experiência - Context

**Gathered:** 2026-10-20
**Status:** Ready for planning
**Mode:** Direct — the design is decided and prototyped.

Reference: `mockups/Portfólio — Matheus de Sousa v2 (hero + experiência horizontal).html` (the v11 state),
`docs/v2-proposal-hero-experience.md` (the spec deltas), and the Phase 1 payload
(`roles[]`, derived dates/durations, `companyLogoUrl`).

<domain>
## Purpose

Experiência is currently the least interactive section on the page: a vertical list that reads but
does not perform. The owner approved turning it into a **pinned horizontal track** — seven role cards
travelling sideways under ordinary vertical scroll, with the dates living on the timeline itself and
the company marks visible on both the cards and the rail.

Phase 1 already delivered the payload: seven roles, derived spans and durations, and six local logos.
This phase is the rendering.
</domain>

<decisions>
- **D-01 — Pinned horizontal track.** A sticky stage holds the section for the duration of the
  travel; the track's `x` is driven by the stage's scroll progress, bidirectionally. One scrubbed
  `ScrollTrigger`, no `pin: true` (the repo's recorded reason: `pinSpacing` fights the −56px
  section overlap).
- **D-02 — Seven cards, two per viewport, chronological.** Card width = `(viewport − 3 × gutter) / 2`
  so exactly two are fully visible at rest and the third peeks. Order is **oldest → newest**, taken
  from `flattenExperienceRoles` (Phase 1) — no consumer re-sorts.
- **D-03 — No card chrome.** No borders, no boxes, no shadows. Each card is a typographic block on
  the cream surface, separated by space and the rail.
- **D-04 — The dates live on the rail.** A **static** rail carries seven dots and seven labels in one
  grammar — `MMM YYYY – MMM YYYY`, `ATUAL` for the open end — generated from the ISO dates via the
  Phase 1 `formatMonthYear`. Each **card** additionally shows its own period and derived duration.
  Never mix formats; never render a year-only or month-only label.
- **D-05 — The rail is a map, not a label row.** It compresses all seven nodes into the viewport and
  stays put while the cards move; the current node fills. The active card is at full opacity, the
  others dimmed to ~0.65 (never below the 3:1 floor).
- **D-06 — Official logos, borderless.** The card mark is a ~46px tile with `12px` radius showing
  `companyLogoUrl` **edge to edge** — no border, no inset, no light frame. The rail chip is ~18px with
  the same borderless treatment; the current chip is full opacity, the rest ~50%. A company with no
  logo falls back to a bordered monogram avatar (the Phase 1 rule), but all six have logos.
- **D-07 — The two ABDOU roles stay adjacent and share the same mark.** That repetition is the only
  signal that they are one company — **no badge, no bracket, no "promotion" label**. The owner
  explicitly rejected that.
- **D-08 — Reduced motion and below `md` render the vertical list.** The existing `<ol>` of role
  entries becomes the fallback: a real reading path in flow, with the same dates and durations, not
  hidden content. The horizontal track is `md+` only.
- **D-09 — A11y.** The `<ol>` stays the accessible content; the rail, the chips, the counter and the
  decorative layers are `aria-hidden`. Cards are not focusable. Keyboard reaches every role through
  the `<ol>`.
- **D-10 — The progress counter.** `01 / 07` … `07 / 07` beside the heading's span, `aria-hidden`.
- **D-11 — The section must not hand off early.** Phase 2 of v1.0's polish already established that a
  handoff may not start until the current section has been fully scrolled; the Experiência handoff
  must preserve that (the section is scrolled through before Contato rises).
- **D-12 — Token homes and the charged paths.** Everything new lives in
  `src/components/experience/` and `src/globals.css` (both uncharged). `src/lib/motion/tokens.ts`
  gains **nothing**. No new plugin; the registered set stays `{ScrollTrigger, SplitText}`. No
  `requestAnimationFrame(` anywhere — the track rides ScrollTrigger's scrub or `gsap.ticker`.
- **D-13 — Tween keys are allowlisted or spread.** `x`, `y`, `scale`, `opacity`, `clipPath` are on
  `phase-03-props.ts`'s allowlist; anything else must be hoisted into a constant and spread.
</decisions>

<code_context>
## Existing Code Insights

- `src/components/sections/experience.tsx` — the Server Component: eyebrow, `<h2 id="experiencia-heading">`,
  `<Timeline>{experiences.map(…<TimelineEntry>)}</Timeline>`.
- `src/components/experience/timeline.tsx` — the client leaf: the rail, the fill, the scrubbed trigger.
- `src/components/experience/timeline-entry.tsx` — one role block (Phase 1 adapted it minimally).
- `src/components/experience/experience-constants.ts` — `TIMELINE_NODE_COUNT`, the node tokens.
- `src/lib/experience/roles.ts` — `flattenExperienceRoles` (Phase 1, oldest → newest).
- `src/lib/experience/dates.ts` — `formatMonthYear`, `companySpan`, the inclusive-month duration.
- `src/components/sections/section.tsx` — the unclipped `relative` shell (the sticky containing block
  must survive).
- Probe pins to expect: `phase-06-timeline.ts` (node/state counts 6/4/2), `phase-06-a11y.ts` (the
  sub-role wording), `phase-06-projects.ts`, `phase-06-contact.ts`, `phase-08-handoff.ts` (the
  trigger), `phase-03-primitives.ts` / `phase-04-about.ts` (the eyebrow separator).
</code_context>

<specifics>
## Specific Values

- Seven roles in order: Industrial Service, IFSP, ABDOU intern, ABDOU full-stack, Vello, 8 Figure, CI&T.
- Durations: 2 meses · 9 meses · 1 ano 3 meses · 1 ano 1 mês · 2 meses · 9 meses · current.
- Span: `FEV 2023 — ATUAL`.
- Travel ≈ 2.4–2.8 viewports of vertical scroll for the seven cards at 1440.
- Card mark 46px / radius 12px; rail chip 18px; dimmed card 0.65.
</specifics>
