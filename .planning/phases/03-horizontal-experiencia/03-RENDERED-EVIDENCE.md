# Phase 3 — rendered evidence

One command plus one observed value per read. Every read below was taken against a production
build served by `next start` on **port 3901** from the directory the canonical gate's chain had
just produced, in headless Chromium via the project's own Playwright (`1.64.1`), at
`viewport: 1440×900`, `deviceScaleFactor: 1`, locale `pt-BR`. Two further contexts were used, both
stated where they appear: `reducedMotion: 'reduce'` at the same viewport, and `390×844` with motion
allowed.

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

# one script, three contexts, writes 03-RENDERED-READS.json
NODE_PATH=./node_modules READ_BASE=http://localhost:3901 \
  node "$TEMP/opencode/gsd-03-04-reads.cjs"

# the plan's own verify, reading the JSON by key name
node -e "…cards, fullyVisibleAtRest, trackX/trackXBack, headingTop.delta, labels, presentLabel,
          marks, scrollWidth, reduce, narrow…"
```

```
rendered reads ok
```

The script reads the page. It writes nothing into the page and adds no dependency: `playwright` is
already the project's dev dependency, `package.json` and the lockfile are byte-untouched.

## The geometry the reads were taken against

| Read | Observed |
|---|---|
| `[data-experience-mode]` on the stage at rest | `pinned` |
| travel wrapper's document top | `5594.61px` |
| travel wrapper's height | `2099.52px` |
| clipping viewport's client width | `1296px` |
| track's layout width | `4212px` |
| horizontal overflow (`track − viewport`) | `2916px` |
| travel's start scroll (`top top`) | `5595` |
| travel's midpoint scroll | `6195` |
| travel's end scroll (`bottom bottom`) | `6794` (exact boundary `6794.13`) |
| live triggers on the page at rest | `8` |
| page errors raised during the read | `0` |

## The eight roadmap criteria, one measured value each

| # | Criterion | Observed | Where |
|---|---|---|---|
| 1 | The track translates bidirectionally with the heading staying put | `x` `0 → −2188.22 → −2916` down, `−2916 → −2188.22 → 0` up; heading top `200.72` at all four samples, `delta 0` | `trackX`, `trackXBack`, `headingTop` |
| 2 | Exactly two cards fully visible at 1440, the other five reachable | `7` cards, `2` fully inside the viewport at rest, first not fully visible is index `2`; the track travels its whole `2916px`, ending with cards 6 and 7 painted | `cards`, `fullyVisibleAtRest`, `cardRects`, `trackX.end` |
| 3 | Seven rail dates in one grammar, `ATUAL` on the open end | seven painted labels, all `textTransform: uppercase`, the last `JUN 2026 – ATUAL` | `labels`, `presentLabel` |
| 4 | Every card carries its company's real logo, borderless, and its derived duration | seven marks, every `naturalWidth` `100`, six distinct files with `abdou.jpg` twice; every card's one time line carries a duration except the open role | `marks`, `cardTimeLines` |
| 5 | Oldest → newest, ending on the current role, the two ABDOU roles adjacent with the same mark | first time line `fev 2023 – mar 2023`, last `jun 2026 – atual`; cards 3 and 4 are both `ABDOU \| Retail Design` with `abdou.jpg` | `cardTimeLines`, `cardCompanies`, `marks` |
| 6 | Reduced motion and below `md` render the vertical list with the same dates and durations | list visible, `7` items, all seven periods painted, `stageTriggers 0`; at `390×844` list visible, heading visible | `reduce`, `narrow` |
| 7 | The `<ol>` stays the accessible content and the page never scrolls horizontally | `scrollWidth === innerWidth === 1440` at 1440 and `390 === 390` at 390; the heading keeps `tabindex="-1"` and is the focused element after `.focus()` | `scrollWidth`, `innerWidth`, `reduce.anchorFocusable` |
| 8 | The handoff does not open before the section has been scrolled through | the sticky stage first moves up at scroll `6795`; the handoff's predicted start is `6994.125`; at that start the stage has already travelled `−199.87px` with the page, and the wrapper's bottom sits exactly `200px` above the section's | `seam` |

## The seven rail labels

| Rail label as painted | `text-transform` |
|---|---|
| `FEV 2023 – MAR 2023` | `uppercase` |
| `ABR 2023 – DEZ 2023` | `uppercase` |
| `JUL 2023 – SET 2024` | `uppercase` |
| `SET 2024 – SET 2025` | `uppercase` |
| `SET 2025 – OUT 2025` | `uppercase` |
| `OUT 2025 – JUN 2026` | `uppercase` |
| `JUN 2026 – ATUAL` | `uppercase` |

The message tree's `experience.presentLabel` is recorded **as written**, `Atual`, and the comparison
is case-normalized on both sides. The uppercase in the table is what `text-transform` paints: the
read records the transformed string together with the computed transformation, so a rail that lost
its uppercasing would record lowercase text with `textTransform: none` instead of being silently
normalized into a pass.

## The four travel samples, and the heading that does not move

| Position | Scroll | Track `translateX` | Heading top |
|---|---|---|---|
| down, start | `5595` | `0` | `200.72` |
| down, midpoint | `6195` | `−2188.22` | `200.72` |
| down, end | `6794` | `−2916` | `200.72` |
| up, start | `6794` | `−2916` | `200.72` |
| up, midpoint | `6195` | `−2188.22` | `200.72` |
| up, end | `5595` | `0` | `200.72` |

The two directions produce the same three magnitudes, so the trigger is genuinely bidirectional and
not a one-way play with a reset. The heading's rectangle is identical at every sample: `delta 0`.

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

A broken path would read `0` here and the verify would name it. The marks are lazy, so the read
visits the whole travel and returns to the start before reading them; that is a precondition of the
read, not a retry.

## The counter and the seam

| Read | Observed |
|---|---|
| counter at the travel's start | `01 / 07` |
| counter at the travel's end | `07 / 07` |
| wrapper's bottom against the section's bottom | `200px` (the `--pad-section-bottom` token) |
| section top / height | `5482.61` / `2411.515625` |
| handoff start predicted by `readHandoffStart`'s relation | `6994.125` |
| scroll at which the sticky stage's rectangle first moves up | `6795` |
| sticky stage's rect top at the handoff's start | `−199.87` (already moving with the page) |

The stage un-sticks `199.1px` before the handoff window opens, so the two never overlap: the
section is scrolled through first, and Contato rises only after.

## The fallback, twice

| Read | Reduced motion, `1440×900` | `390×844`, motion allowed |
|---|---|---|
| list visible | `true` | `true` |
| list items | `7` | `7` |
| `[data-experience-mode]` | absent | absent |
| pinned layer `display` | `none` | `none` |
| live triggers on the page | `0` | not instrumented (no `?debug=1`) |
| `#experiencia-heading` visible | `true` | `true` |
| heading accepts focus | `true` (`tabindex="-1"`) | `true` (`tabindex="-1"`) |
| page width | `scrollWidth === innerWidth === 1440` | `scrollWidth === innerWidth === 390` |

The reduced-motion periods, as painted in flow: `fev 2023 – mar 2023`, `abr 2023 – dez 2023`,
`jul 2023 – set 2024`, `set 2024 – set 2025`, `set 2025 – out 2025`, `out 2025 – jun 2026`,
`jun 2026 – atual` — the same seven the rail carries, from the same helper.

## Falsified expectations

Recorded with their measured values rather than rewritten into passes.

1. **The card is `540px` wide, not the `612px` plan 01-01's arithmetic printed.** The width formula
   divides `100cqw`, the *padded* container (`1296px` at a `1440` viewport), not the viewport, so
   `(1296 − 3 × 72) / 2 = 540`. The track is `4212px` and the overflow `2916px`, against the
   `4572 / 3132` the plan's arithmetic predicted. Criterion 2 is unaffected: two cards are fully
   visible and the third peeks.
2. **The travel is `2099.52px ≈ 2.33` viewport heights, below the proposal's `2.4–2.8` band at
   1440.** This follows from (1): `max(2 × 900, 0.72 × 2916) = 2099.52`. The band was stated
   against a `612px` card, which only holds if the container is the full viewport. Criterion 1 is
   unaffected — the travel happens, in both directions, over the whole `1199px` of scroll.
3. **The first build of this plan shipped a stage that never entered pinned mode, and the rendered
   read is what found it.** Measured on the tree as committed by plan 03-03: `[data-experience-mode]`
   `null`, `.experience-viewport` `clientWidth 0`, track `offsetWidth 0`, no travel property, and
   `x 0` at every scroll. The pinned layer is `display: none` until the mode attribute exists, so
   the measurement that decides whether to write the attribute read zeros and returned early. Fixed
   by writing the attribute before the first measurement and removing it again when the measurement
   finds nothing to travel; re-measured, the table above is the result.
4. **The track reached its full travel at the halfway scroll.** Measured before the fix: `x` was
   `−891.7` at scroll `5695` (8% of the range) and already `−2916` by `6195` (50%), while the rail
   fill kept animating to the end. The `trackTo` tween declared no `duration`, so it took the
   timeline's `0.5` default against the fill's declared `1`. Fixed by stating `duration: 1` on the
   track's tween; the midpoint now reads `−2188.22` and the end `−2916`, as the tests expect.
5. **The heading row moved by `0.87px` at the rounded end scroll.** Not a page defect: the wrapper's
   true height is `2099.52`, so the exact un-stick boundary is `6794.13`, and rounding the sample up
   to `6795` moves the sticky stage by the difference. The read samples the floor of the exact
   boundary, where `delta` is `0`. Recorded so the `0` cannot be mistaken for a coincidence.
6. **The rail labels' `textContent` is lowercase.** The uppercase lives in `text-transform`, so a
   read of `textContent` alone would have reported `fev 2023 – mar 2023` and made the grammar look
   wrong while the page is right. The read records the painted (transformed) text *and* the computed
   transformation, so the two facts stay separable.

## What this read does not cover

- It does not exercise the entrance tween's painted rise (the cards had already risen before the
  first sample) or the scrub's intermediate frames; only settled positions are recorded.
- It does not measure the rail fill's width or the chip dimming; those are asserted at source level
  by `phase-03-experience.ts` and are not among the eight criteria.
- It does not test a viewport between `768` and `1440`; the `md` boundary is exercised at `390`
  (list) and `1440` (track) only.
- The trigger count comes from the shipped `?debug=1` overlay and counts the page, not the stage.
