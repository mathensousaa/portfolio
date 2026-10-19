# Phase 1: Foundations & Design System - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-15
**Phase:** 1-foundations-design-system
**Areas discussed:** Dark-only encoding, Grain overlay, Derived colours, Section shells

---

## Dark-only encoding

| Option | Description | Selected |
|--------|-------------|----------|
| Static dark class, drop next-themes | `className="dark"` on `<html>`, delete the provider and the dependency, point sonner at a fixed dark theme | |
| Keep next-themes, force dark | One-prop diff: `defaultTheme="dark"` + `enableSystem={false}` | ✓ |
| Collapse to one token set | Delete the light `:root` palette and the `.dark` split, one set in `:root`, audit `dark:` variants in the 58 primitives | |

**User's choice:** Keep the shadcn two-set structure untouched and keep `next-themes`; pin dark by turning off system-following.
**Notes:** The user's first response was "Keep how it's working right now… it's already configured. You don't need to change anything" — i.e. keep the shadcn convention of `:root` (default/light) plus `.dark` in CSS and change nothing structurally. They then approved the single prop flip once it was pointed out that `enableSystem` resolves *stored preference → system*, so an OS-light visitor would otherwise see the light theme and `FOUND-05` would remain unmet.

---

## Grain overlay

| Option | Description | Selected |
|--------|-------------|----------|
| Rebuild as `<GrainOverlay/>` | One component owning the SVG filter def and a fixed overlay, spec params, token opacity, z-60; deletes `body::before`, the hardcoded `#000`, and `<NoiseFilter/>` | ✓ |
| Repair the CSS in place | Keep `body::before`, fix `in="colorNoise"`, absolute → fixed, z-9999 → 60, `#000` → token | |
| Leave it, fix in Phase 8 | Accept the current flat scrim; fix during hardening | |

| Option | Description | Selected |
|--------|-------------|----------|
| Static (spec default) | One frame, zero repaint cost, aligns with the performance budget | ✓ |
| Animated film grain | Shimmer the turbulence every ~120ms via `steps()` | |
| Slow drift only | Very slow scale/translate breathing (10–20s) | |

| Option | Description | Selected |
|--------|-------------|----------|
| Over the chrome too (spec) | Grain at z-60 covers sections *and* header/dock | |
| Under the chrome | Header/dock above z-60 stay pixel-crisp; grain textures section content only | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| Uniform 0.15 everywhere | One global layer as the spec says | ✓ |
| Lighter over light sections | ~0.08 where the background is cream | |

**User's choice:** Rebuild as `<GrainOverlay/>` · static · under the chrome · uniform 0.15.
**Notes:** Flagged that the existing filter chain's `in="colorNoise"` references a result `feTurbulence` never names, so the rebuild is expected to change the page's texture noticeably. Also noted that a dark scrim at 15% reads much stronger over the cream Experiência section than over dark — the user chose uniform anyway for consistency.

---

## Derived colours

| Option | Description | Selected |
|--------|-------------|----------|
| Named `@utility` classes | 4 `@utility` classes carrying the derivation; named and reusable, not a `--color-*` theme token | |
| Scoped local properties | A custom property declared inside the one component that needs it | |
| 4 real vars in `:root`/`.dark` | Simplest and most readable, but they become real palette entries | ✓ |

**User's choice:** 4 real vars in `:root`/`.dark`.
**Notes:** This knowingly overrides the documented "no new colour variables" constraint. Paired with the fidelity answer, the outcome is: 4 named variables holding the spec's exact literals. Also established that `photoPlaceholder` (spec `oklch(0.216 0.006 56.043)`) is exactly `--card`, so it needs no variable at all — only 4 are added, not 5. The user approved amending PROJECT.md and `FOUND-01` so the docs match the code.

| Option | Description | Selected |
|--------|-------------|----------|
| Exact mockup literals (spec) | Write the spec's exact oklch values | ✓ |
| Derive via `color-mix()` | Provably traceable to the palette, visibly close-but-not-identical to the approved mockup | |

**Notes:** The spec supplies exact values for all four (`navPillSurface oklch(0.86 0.03 102)`, `navIdleText oklch(0.3 0.01 56)`, `greenDeep oklch(36% 0.07 157.6)`, `mutedOnCream oklch(0.4 0.01 56)`), so fidelity was chosen over derivation purity.

---

## Section shells

| Option | Description | Selected |
|--------|-------------|----------|
| Mono placeholder labels | Each shell shows `[ skills ]`-style mono text and nothing else | ✓ |
| Real eyebrows + headings | Shells carry 01–05 and real headings, pulling copy ownership into Phase 1 | |
| Bare background slabs | No text at all | |

| Option | Description | Selected |
|--------|-------------|----------|
| Wrap the existing hero | Page becomes the 7-shell document; the existing hero is wrapped as the hero shell, restyled in Phase 4 | ✓ |
| Take hero/header off the route | 7 empty shells; hero/header stay in the repo for Phases 4 and 7 | |
| Leave hero, add shells below | Keep the hero in place and append shells, leaving two heroes to reconcile in Phase 4 | |

| Option | Description | Selected |
|--------|-------------|----------|
| `min-h-screen` each | 7 full viewports; the −56px overlap is unmistakable at every seam | ✓ |
| ~70vh each | Every seam still verified, faster to scan while building Phases 2–6 | |
| Content-driven height | Shells collapse to the label height; no scroll feel | |

**User's choice:** Mono placeholder labels · wrap the existing hero · `min-h-screen` each.
**Notes:** Placing real headings in the shells was declined specifically to keep Phase 1 out of copy that belongs to Phases 4–6 and to Phase 7's i18n sweep.

---

## Cleanups folded in without asking

| Item | Reason |
|------|--------|
| Delete the Google Fonts `@import` in `globals.css` | `next/font/google` already loads Inter, Source Serif 4 and JetBrains Mono — the `@import` is a duplicate render-blocking request |
| Standardize on `cn`, delete `cc` and `src/libs/classes-combine.ts` | Both helpers are byte-identical; `cn` is what all 58 shadcn primitives already import |
| Fix `--font-sans: var(--font-sans)` in `@theme inline` | Self-referential definition inside the inline theme block |

## the agent's Discretion

- How the 13-entry type scale is exposed (named `@utility` classes versus `@theme` font-size entries), bound by the roadmap rule that sections read the scale from shared reusable classes, never one-off inline values.
- Where the reusable section-shell primitive lives and what it is called.
- How the −56px overlap is implemented, provided there is one source of truth for it.
- Where the shadcn conventions note and strict-TypeScript setup land, and whether `@typescript-eslint` no-`any` rules are tightened.

## Deferred Ideas

None — no scope creep came up during the discussion.
