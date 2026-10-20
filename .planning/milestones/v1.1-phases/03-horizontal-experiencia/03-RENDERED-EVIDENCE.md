# Phase 3 — rendered evidence

One command plus one observed value per read. Every read below was taken against a production
build served by `next start` on **port 3901** from the directory the canonical gate's chain had just
produced, in headless Chromium via the project's own Playwright (`1.64.1`), at
`viewport: 1440×900`, `deviceScaleFactor: 1`, locale `pt-BR`. Two further contexts were used, both
stated where they appear: `reducedMotion: 'reduce'` at the same viewport, and `390×844` with motion
allowed.

**Re-measured after the phase review.** The numbers below are the **second** run of this read: the
first was taken on the tree plan 03-04 shipped, and the review (`REVIEW.md`, WR-02/WR-05/WR-07/WR-08)
found that several of its recorded values described a geometry that has since been corrected. The
travel wrapper, the travel's scroll distance, the track's sampled positions, the section's height and
the dim's contrast are all re-measured here on the tree the fixes ship, and the two readings that
changed are recorded under *Falsified expectations* rather than quietly rewritten.

**Limits of this evidence, stated up front.** These are single-pass reads on one machine: no
statistical repetition, no CPU or network throttling, no device emulation beyond the viewport and
the `reducedMotion` media emulation Playwright sets. Scrolling was driven with `window.scrollTo`,
which this page's Lenis instance follows; every sample waits until the scroll position and the
track's transform are stable across two consecutive reads, so a value is a settled value and not a
frame mid-tween. A value that is absent here is evidence that it did not happen in this read, not
that it cannot happen. The trigger count is read from the shipped `?debug=1` overlay, which prints
`ScrollTrigger.getAll().length`; it counts every trigger on the page, so a `0` proves the stage owns
none and a non-zero figure does not, on its own, attribute any of them to the stage.

## The command

```bash
# the gate's chain has already produced .next; serve that build
npx next start -p 3901 &

# the reader is committed (review WR-06 — it used to live in $TEMP, which made this file
# unreproducible). It writes 03-RENDERED-READS.json next to this evidence.
node scripts/probe/render-reads.cjs

# a different origin, if 3901 is taken or the build is served elsewhere:
READ_BASE=http://localhost:3000 node scripts/probe/render-reads.cjs
```

```
render-reads wrote …/.planning/phases/03-horizontal-experiencia/03-RENDERED-READS.json
render-reads geometry wrapper 3060 start 5595 end 7754 travel 2159
```

The script reads the page. It writes nothing into the page and adds no dependency: `playwright` is
already the project's dev dependency, `package.json` and the lockfile are byte-untouched, and
`require('playwright')` resolves from the repo root without a `NODE_PATH`.

## The geometry the reads were taken against

| Read | Observed |
|---|---|
| `[data-experience-mode]` on the stage at rest | `pinned` |
| travel wrapper's document top | `5594.61px` |
| travel wrapper's height | `3060px` (`100svh` 900 + travel 2160) |
| clipping viewport's client width | `1296px` |
| track's layout width | `4212px` |
| horizontal overflow (`track − viewport`) | `2916px` |
| travel's start scroll (`top top`) | `5595` |
| travel's midpoint scroll | `6675` |
| travel's end scroll (`bottom bottom`) | `7754` (exact boundary `7754.61`) |
| scroll the track consumes (`wrapper − viewport`) | `2159px ≈ 2.40` viewport heights |
| live triggers on the page at rest | `8` |
| page errors raised during the read | `0` |

The travel's two halves are now separable, which is the point of review WR-02: the **wrapper** is
`100svh + the measured travel` (`900 + 2160`), and the scroll the track consumes is
`wrapper − viewport` (`2159px` at 1440×900, i.e. `2.40` viewport heights — inside the approved
`2.4–2.8` band). The measured travel is `max(2.4 × 900, 0.72 × 2916) = max(2160, 2099.52) = 2160`,
so the viewport term is what wins at this width and the content term takes over on a wider track.

## The eight roadmap criteria, one measured value each

| # | Criterion | Observed | Where |
|---|---|---|---|
| 1 | The track translates bidirectionally with the heading staying put | `x` `0 → −1458 → −2914.65` down, `−2914.65 → −1458 → 0` up; heading top `168.47` at all four samples, `delta 0` | `trackX`, `trackXBack`, `headingTop` |
| 2 | Exactly two cards fully visible at 1440, the other five reachable | `7` cards, `2` fully inside the viewport at rest, first not fully visible is index `2`; the track travels its whole `2916px`, ending with cards 6 and 7 painted | `cards`, `fullyVisibleAtRest`, `cardRects`, `trackX.end` |
| 3 | Seven rail dates in one grammar, `ATUAL` on the open end | seven painted labels, all `textTransform: uppercase`, the last `JUN 2026 – ATUAL` | `labels`, `presentLabel` |
| 4 | Every card carries its company's real logo, borderless, and its derived duration | seven card marks, every `naturalWidth` `100`, six distinct files with `abdou.jpg` twice; every card's one time line carries a duration except the open role | `marks`, `cardTimeLines` |
| 5 | Oldest → newest, ending on the current role, the two ABDOU roles adjacent with the same mark | first time line `fev 2023 – mar 2023`, last `jun 2026 – atual`; cards 3 and 4 are both `ABDOU \| Retail Design` with `abdou.jpg` | `cardTimeLines`, `cardCompanies`, `marks` |
| 6 | Reduced motion and below `md` render the vertical list with the same dates and durations | list visible, `7` items, all seven periods painted, `stageTriggers 0`; at `390×844` list visible, `7` items, heading visible | `reduce`, `narrowDetail` |
| 7 | The `<ol>` stays the accessible content and the page never scrolls horizontally | `scrollWidth === innerWidth === 1440` at 1440 and `390 === 390` at 390; the heading keeps `tabindex="-1"` and is the focused element after `.focus()` | `scrollWidth`, `innerWidth`, `reduce.anchorFocusable` |
| 8 | The handoff does not open before the section has been scrolled through | the sticky stage first moves up at scroll `7756`; the handoff's predicted start is `7954.609`; at that start the stage has already travelled `−200.31px` with the page, and the wrapper's bottom sits exactly `200px` above the section's | `seam` |

## The seven rail labels

| Rail label as written | `text-transform` |
|---|---|
| `fev 2023 – mar 2023` | `uppercase` |
| `abr 2023 – dez 2023` | `uppercase` |
| `jul 2023 – set 2024` | `uppercase` |
| `set 2024 – set 2025` | `uppercase` |
| `set 2025 – out 2025` | `uppercase` |
| `out 2025 – jun 2026` | `uppercase` |
| `jun 2026 – atual` | `uppercase` |

The message tree's `experience.presentLabel` is recorded **as written**, `Atual`, and the comparison
is case-normalized on both sides. The uppercase in the criterion table is what `text-transform`
paints: the read records the raw string together with the computed transformation, so a rail that
lost its uppercasing would record `textTransform: none` instead of being silently normalized into a
pass.

## The six travel samples, and the heading that does not move

| Position | Scroll | Track `translateX` | Heading top |
|---|---|---|---|
| down, start | `5595` | `0` | `168.47` |
| down, midpoint | `6675` | `−1458` | `168.47` |
| down, end | `7754` | `−2914.65` | `168.47` |
| up, start | `7754` | `−2914.65` | `168.47` |
| up, midpoint | `6675` | `−1458` | `168.47` |
| up, end | `5595` | `0` | `168.47` |

The two directions produce the same three magnitudes, so the trigger is genuinely bidirectional and
not a one-way play with a reset. The midpoint is exactly half the overflow (`1458 = 2916 / 2`), which
is the linear mapping the probe now pins: the track, the rail's fill and the state derivation all
advance by the same fraction of the scroll. The heading's rectangle is identical at every sample:
`delta 0`. It sits `168.47px` from the top because the rail now reserves its own `~62px` block
(review IN-03), which moves the centred column up by half that.

## The seven cards

| # | Card rect (left → right) | Company | One time line |
|---|---|---|---|
| 1 | `72 → 612` | Industrial Service | `fev 2023 – mar 2023 · 2 meses` |
| 2 | `684 → 1224` | IFSP · Instituto Federal de São Paulo | `abr 2023 – dez 2023 · 9 meses` |
| 3 | `1296 → 1836` | ABDOU \| Retail Design | `jul 2023 – set 2024 · 1 ano 3 meses` |
| 4 | `1908 → 2448` | ABDOU \| Retail Design | `set 2024 – set 2025 · 1 ano 1 mês` |
| 5 | `2520 → 3060` | Vello Aceleradora de E-commerces | `set 2025 – out 2025 · 2 meses` |
| 6 | `3132 → 3672` | 8 Figure Agency | `out 2025 – jun 2026 · 9 meses` |
| 7 | `3744 → 4284` | CI&T | `jun 2026 – atual` |

Cards 1 and 2 are wholly inside `0…1440`; card 3 begins exactly at the viewport's right edge and
peeks `144px` into the padded container. The page never scrolls sideways: the clip is the viewport's,
not the document's.

## The seven marks

| # | File | `naturalWidth` | `naturalHeight` |
|---|---|---|---|
| 1 | `/logos/industrial-service.jpg` | `100` | `100` |
| 2 | `/logos/ifsp.jpg` | `100` | `100` |
| 3 | `/logos/abdou.jpg` | `100` | `100` |
| 4 | `/logos/abdou.jpg` | `100` | `100` |
| 5 | `/logos/vello.jpg` | `100` | `100` |
| 6 | `/logos/8figure.jpg` | `100` | `100` |
| 7 | `/logos/ciandt.jpg` | `100` | `100` |

A broken path would read `0` here and the read would show it. The marks are lazy, so the read visits
the whole travel before reading them; that is a precondition of the read, not a retry.

## The counter and the seam

| Read | Observed |
|---|---|
| counter at the travel's start | `01 / 07` |
| counter at the travel's end | `07 / 07` |
| wrapper's bottom against the section's bottom | `200px` (the `--pad-section-bottom` token) |
| section top / height | `5482.61` / `3372` |
| section height against `padTop + wrapper + padBottom` | `112 + 3060 + 200 = 3372` — the wrapper's rect and the section's rect are read independently |
| handoff start predicted by `readHandoffStart`'s relation | `7954.609` |
| scroll at which the sticky stage's rectangle first moves up | `7756` |
| sticky stage's rect top at the handoff's start | `−200.31` (already moving with the page) |

The stage un-sticks `198.6px` before the handoff window opens, so the two never overlap: the section
is scrolled through first, and Contato rises only after. The section-height line is the measurement
review WR-07 asked for: the probe's old numeric loop derived the section height from the wrapper and
then "verified" the identity it had just constructed, so this read is where the DOM fact is actually
taken.

## The fallback, twice

| Read | Reduced motion, `1440×900` | `390×844`, motion allowed |
|---|---|---|
| list visible | `true` | `true` |
| list items | `7` | `7` |
| `[data-experience-mode]` | `list` | absent |
| pinned layer `display` | `none` | `none` |
| live triggers on the page | `0` | not instrumented (no `?debug=1`) |
| `#experiencia-heading` visible | `true` | `true` |
| heading accepts focus | `true` (`tabindex="-1"`) | `true` (`tabindex="-1"`) |
| page width | `scrollWidth === innerWidth === 1440` | `scrollWidth === innerWidth === 390` |

Under reduced motion the stage writes the explicit `list` value rather than removing the attribute,
which is what gives the stylesheet's `list` rule a writer (review IN-02). At `390` the effect returns
before writing anything and the attribute stays absent — the CSS breakpoint counterpart carries the
layout there (review WR-01), so both the `list` attribute and its absence render the same fallback.

The reduced-motion periods, as painted in flow: `fev 2023 – mar 2023`, `abr 2023 – dez 2023`,
`jul 2023 – set 2024`, `set 2024 – set 2025`, `set 2025 – out 2025`, `out 2025 – jun 2026`,
`jun 2026 – atual` — the same seven the rail carries, from the same helper.

## Falsified expectations

Recorded with their measured values rather than rewritten into passes.

1. **The card is `540px` wide, not the `612px` plan 01-01's arithmetic printed.** The width formula
   divides `100cqw`, the *padded* container (`1296px` at a `1440` viewport), not the viewport, so
   `(1296 − 3 × 72) / 2 = 540`. The track is `4212px` and the overflow `2916px`, against the
   `4572 / 3132` the plan's arithmetic predicted. Criterion 2 is unaffected: two cards are fully
   visible and the third peeks. `phase-03-experience.ts` clause 13 now evaluates the identity at the
   container and against this measured `540px`, so the model cannot drift back (review WR-05).
2. **The travel was `1.33` viewports of scroll in the shipped first read; it is `2.40` now.** The old
   formula was applied to the wrapper's height, and the wrapper contains the sticky stage, so the
   scroll the track bought was `2099.52 − 900 = 1199px`. The wrapper is now
   `100svh + max(2.4 viewports, 0.72 × overflow)` (`3060px`), and the scroll consumed is
   `3060 − 900 = 2160px = 2.40` viewport heights — inside the approved `2.4–2.8` band, with the
   card's own `2916px` of track travelling over it (review WR-02).
3. **The track reached `43.75% / 75% / 93.75%` of its travel at `25% / 50% / 75%` of the scroll.**
   Measured on the tree the review saw at `x` `−1275.75 / −2187 / −2733.75`. The track's tween
   declared no `ease`, so it took GSAP's `power1.out` default while the rail's fill and the state
   derivation were linear: the card painted under the rail's midpoint was not the one the counter
   named. Fixed by declaring the linear ease on both tween destinations; the midpoint now reads
   `−1458`, exactly half the overflow, and clause 12 of `phase-03-experience.ts` pins the shared
   linear ease so the three cannot diverge again.
4. **The first build of this plan shipped a stage that never entered pinned mode, and the rendered
   read is what found it.** Measured on the tree as committed by plan 03-03: `[data-experience-mode]`
   `null`, `.experience-viewport` `clientWidth 0`, track `offsetWidth 0`, no travel property, and
   `x 0` at every scroll. The pinned layer is `display: none` until the mode attribute exists, so
   the measurement that decides whether to write the attribute read zeros and returned early. Fixed
   by writing the attribute before the first measurement and removing it again when the measurement
   finds nothing to travel; re-measured, the table above is the result.
5. **The track reached its full travel at the halfway scroll.** Measured before the fix: `x` was
   `−891.7` at scroll `5695` (8% of the range) and already `−2916` by `6195` (50%), while the rail
   fill kept animating to the end. The `trackTo` tween declared no `duration`, so it took the
   timeline's `0.5` default against the fill's declared `1`. Fixed by stating `duration: 1` on the
   track's tween; the midpoint now reads `−1458` and the end `−2914.65`.
6. **The rail labels' `textContent` is lowercase.** The uppercase lives in `text-transform`, so a
   read of `textContent` alone would have reported `fev 2023 – mar 2023` and made the grammar look
   wrong while the page is right. The read records the raw text *and* the computed transformation,
   so the two facts stay separable.
7. **The heading row moved by `0.87px` at the rounded end scroll in the first read.** That was an
   artifact of sampling `6795` against an exact un-stick boundary of `6794.13`. With the integral
   `3060px` wrapper the boundary is `7754.61`, the read samples `7754`, and `delta` is `0` with no
   rounding seam to explain.

## What this read does not cover

- It does not exercise the entrance tween's painted rise (the cards had already risen before the
  first sample) or the scrub's intermediate frames; only settled positions are recorded.
- It does not measure the rail fill's width or the chip dimming; those are asserted at source level
  by `phase-03-experience.ts` and are not among the eight criteria.
- It does not measure contrast. The dim's `4.61:1` / `5.16:1` figures in `REVIEW-FIX.md` are
  computed from the token values, not sampled from a painted pixel.
- It does not test a viewport between `768` and `1440`; the `md` boundary is exercised at `390`
  (list) and `1440` (track) only. The resize path itself (crossing 768 while mounted) is asserted at
  source level: the media counterpart in `src/globals.css` plus the `matchMedia` subscription in the
  stage.
- The trigger count comes from the shipped `?debug=1` overlay and counts the page, not the stage.
