# Phase 2: Hero Identity & Section Heights - Context

**Gathered:** 2026-10-20
**Status:** Ready for planning
**Mode:** Direct — the design is already decided and prototyped.

The v2 design is fixed by `mockups/Portfólio — Matheus de Sousa v2 (hero + experiência horizontal).html`
and `docs/v2-proposal-hero-experience.md`.

<already_satisfied>
**Two of this phase's four requirements are already met** by the post-milestone polish pass, and the
plan must verify rather than re-implement them:

- **V2-HERO-02** — `#top` already measures exactly `100svh` (the hero shell owns the viewport, the
  inner section is `flex-1`), and the hero carries **no eyebrow** (the `Engenheiro de Software` line
  existed only in the mockup and was removed on the owner's instruction).
- **V2-LAYOUT-02** — the footer shell already carries `minHeight: 'content'` in
  `src/components/sections/section.tsx`'s `SHELLS` table and measures ~356px.

So the real work is **V2-HERO-01** (the title) and **V2-LAYOUT-01** (Contato). Confirm the other two
with a measurement and record them as verified, not rebuilt.
</already_satisfied>

<decisions>
## Implementation Decisions

- **D-01 — The hero title grows to the editorial display scale.** Target: the rendered name spans
  roughly **65–75% of the viewport width at 1440** (≈940–1080px), one line at ≥1200px, wrapping
  naturally below. Implement with a `clamp()` so it scales down gracefully. This is measured, not
  eyeballed: the acceptance criterion names the pixel range at 1440.
- **D-02 — The three flashlight layers keep their structure and their relative colour steps.**
  Base `<h1>` at `text-tertiary/50` carrying the accessible text, the `aria-hidden` mid at full
  `text-tertiary`, the `aria-hidden` core at `text-primary`. The **pointer behaviour, the 520px glow
  and the 28px ring are untouched** — this phase changes the type size, not the light.
- **D-03 — The base layer's alpha stays at the owner-approved value.** The mockup ships `45%`
  (realised in the app as `text-tertiary/50`). The reduced-motion path already shows the cream core,
  so the readable state is preserved. Do **not** raise the base alpha in this phase; the contrast
  observation is recorded in the phase SUMMARY as a known limitation with its measured ratio, so the
  owner can decide separately.
- **D-04 — Contato sizes to its content.** Shell 6 adopts the same `minHeight: 'content'` mechanism
  the footer already uses — a per-shell property in `section.tsx`'s `SHELLS` table, never an ad-hoc
  className from `page.tsx`. Keep the shell's pad, radius, z-index and surface.
- **D-05 — Token homes.** The title's size lives in `src/globals.css`'s type scale (a `--text-*` /
  `--type-*` entry) or `src/components/sections/hero-constants.ts` — never an inline literal. No new
  colour.
- **D-06 — Probe pins.** The hero title size is likely pinned by `phase-04-hero.ts` (the hero surface
  tuple / layer assertions). Amend a pin only where the pinned value is what the owner asked to
  change; never loosen one. Contato's shell height may be pinned by `phase-06-*`.
</decisions>

<code_context>
## Existing Code Insights

- `src/components/sections/hero.tsx` — the hero; the three layers and the `<p data-hero-lead>`.
- `src/app/[locale]/page.tsx` — `<Section index={1}>` … `<Section index={7}>`.
- `src/components/sections/section.tsx` — the `SHELLS` table (already carries `minHeight: 'content'`
  for shell 7) and the `PADDING` map.
- `src/components/sections/hero-constants.ts` — the section-local constants.
- `src/globals.css` — the type scale and the hero tokens.
- `scripts/probe/phase-04-hero.ts`, `phase-04-about.ts`, `phase-06-contact.ts` — the likely pins.
</code_context>

<specifics>
## Specific Values

- Current hero title at 1440: measured ~77% of the viewport width before the v2 bump; the target is
  65–75% at the **new** size, so the size grows while the fraction stays in band.
- Contato currently renders at `min-h-svh` (900px at a 900px viewport); target is content height.
- Footer already measures ~356px and stays.
</specifics>
