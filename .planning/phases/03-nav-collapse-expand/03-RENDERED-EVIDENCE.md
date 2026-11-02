# Phase 3 — Rendered Evidence: the width across both crossings

**Build:** production (`npm run build`), served at `http://localhost:3000`.
**Reader:** `scripts/probe/render-reads-nav.cjs` → `03-RENDERED-READS.json`.
**Viewport:** 1440 × 900 (the tab bar read is 390 × 844), device scale factor 1.
**Browser:** the project's own `playwright` Chromium.

Every row below is a measured value. The command for rows 1-9 is

```
npx next start -p 3000 &
node scripts/probe/render-reads-nav.cjs
```

and the value is quoted out of `03-RENDERED-READS.json`.

---

## 1. The cause, measured on the shipped tree (before this phase)

The Phase 3 brief suspected the inline `fitPill` write. The measurement says that is the **down**
crossing's cause only, and that the **up** crossing's cause is `auto`.

| # | Read | Command | Measured |
|---|------|---------|----------|
| 1 | Down crossing, 46 frames, pre-change | a throwaway per-frame reader against the previous build | **1 distinct width** — the first sampled frame is already `349px` (`state docked`, `inline "349px"`); the frame before it was `536.172px`. A single step. |
| 2 | Up crossing, 46 frames, pre-change | same reader, `scrollTo(240)` → `scrollTo(0)` | **1 distinct width** — the first sampled frame is already `536.17px` (`state top`, `inline ""`). A single step. |
| 3 | Down crossing with `interpolate-size: allow-keywords` injected, expanded end still `auto` | same reader, `MODE=inject` | **22 distinct widths** over 380ms — the down direction was fixed by the property alone. |
| 4 | Up crossing with the same injection | same reader | **3 distinct widths**, `472.66 → 519.42 → 536.17`, complete in ~48ms — the transition ran (its own `currentTime` reached 33 of 380ms while the width was already final). `auto`'s resolved size comes back from the element's own animating used width, so the target moved with the animation. |
| 5 | Both crossings with the expanded end changed to `max-content` | same reader, `TOP_WIDTH=max-content` | **22 up / 22 down** distinct widths, both over the full 380ms. This is the declaration the phase ships. |

Rows 3-5 are the discriminating experiment: they hold the inline write, the attribute write and the
duration constant, and vary only the expanded end's width declaration.

## 2. The two crossings after the change

| # | Read | Measured (verbatim, `03-RENDERED-READS.json`) |
|---|------|-----------------------------------------------|
| 6 | **Down** `scrollY 0 → 240`, 55 frames, every animation frame | `536.17, 536.17, 489.47, 452.13, 424.47, 404.16, 389.5, 378.75, 370.89, 365.05, 360.7, 357.47, 355.06, 353.27, 351.94, 350.97, 350.27, 349.78, 349.45, 349.23, 349.11, 349.03, 349, 349, …` → **22 distinct widths** |
| 7 | **Up** `scrollY 240 → 0`, 55 frames | `349, 349, 395.86, 432.78, 460.64, 480.97, 495.64, 506.39, 514.28, 520.13, 524.44, 527.69, 530.09, 531.89, 533.22, 534.19, 534.88, 535.38, 535.7, 535.92, 536.05, 536.13, 536.16, 536.16, 536.17, …` → **23 distinct widths** |
| 8 | The samples come from that transition, not from a settling page | `down[5] = {t: 90, width: 404.16, at: 67, progress: 0.705}` and `up[5] = {t: 97, width: 480.97, at: 67, progress: 0.705}` — `at` is the width transition's own `currentTime`, read off `nav.getAnimations()`; both series carry matching `at`/`progress` pairs and `at: null` once the animation ends |
| 9 | Resting widths | expanded `536.17px` (`inline ""`), docked `349px` (`inline "349px"`), returned `536.17px` (`inline ""`) |
| 10 | The header's three columns at rest | expanded `[{left 16, width 48.39}, {left 390.08, width 659.83}, {left 1302.8, width 121.2}]`; docked `[{16, 48.39}, {545.5, 349}, {1302.8, 121.2}]` — the wordmark and the toggle do not move; only the middle column narrows |
| 11 | The capsule against its active item | expanded (placed) `delta 0`, docked `delta 0`, returned `delta 0` |
| 12 | The magnify still suspends the transition | with the pointer on the row the pill measures `586.06px` (`[data-magnify]` present) and the same crossing yields **1 distinct width** with `at: null` on every frame — no width animation ran |
| 13 | Reduced motion | expanded `536.17px` → down `[349]` → docked `349px` → up `[536.17]` → returned `536.17px`; **1 distinct width per crossing**, `at: null` throughout — the state change is instant |
| 14 | The 390-wide tab bar | `366px` at the top and `366px` docked — the stylesheet's insets, unchanged by the new base declaration |
| 15 | The engine's own support flag | `CSS.supports('interpolate-size', 'allow-keywords')` → `true` |

## 3. The limit of this evidence

These are Chromium's painted widths against a production build. The interpolation is a progressive
enhancement (`D-13`): a browser without `interpolate-size` ignores the declaration, every resting
width is still row 9's, and the crossings step as they did in rows 1-2. No JavaScript fallback is
mounted, so nothing else in the page changes when the property is absent.

## 4. One pre-existing observation, out of scope

Row 11's expanded delta is measured **after** the marker has been placed. On a fresh load
`[data-nav-indicator]` has no box at all (`data-nav-indicator-placed` absent, width `0`) until the
magnify's first tick or a section change places it — `placeIndicator`'s effect runs on the commit
that does not yet render the span. This is **not** caused by this phase: the same read against the
pre-change build reports `placed: false`, `width: 0` with identical geometry (`396 / 77`). It is
recorded in `03-VERIFICATION.md` § Deferred and was not touched here.
