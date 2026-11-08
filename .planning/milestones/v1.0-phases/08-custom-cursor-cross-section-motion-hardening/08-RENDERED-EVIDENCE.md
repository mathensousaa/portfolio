# Phase 8 — rendered evidence

One command plus one observed value per read. Every read below was taken against
`next start` on **port 3901** (a production build, `npm run build` first), in headless
Chromium via Playwright at `viewport: 1440×900`, `deviceScaleFactor: 1`.

**Limits of this evidence, stated up front.** These are single-pass reads on one machine: no
statistical repetition, no throttling, and no device emulation beyond the viewport and the
`reducedMotion` media emulation Playwright sets. A value that is absent here is not evidence
that the thing cannot happen — it is evidence that it did not happen in this read. Every
falsified expectation is recorded verbatim rather than smoothed.

---

## Task 1 — the tracer read (M-1's gate half, M-2's first sample, M-3's absence half)

**Command** — one process, one page, one reduce-context page:

```bash
npx next start -p 3901 &
node -e "<the tracer read: the cursor root, its computed box, the layer-80 census, the dot /
ring / glow geometry, the pointer-follow transform delta, and the reduce-context absence>"
```

**Observed** (verbatim, after the single correction recorded under "Falsified expectations"):

```
cursor rendered read green: one layer-80 root, blend difference, pointer-events none,
aria-hidden, 8px dot, 28px ring with the declared 1.5px border, the 520px glow as a child of
the cursor root, the ring following the pointer, and the whole layer absent under reduce with no
cursor: none
```

The individual values behind that line:

| Read | Observed |
|---|---|
| `[data-slot="custom-cursor"]` present | yes |
| `getComputedStyle(root).mixBlendMode` | `difference` |
| `getComputedStyle(root).pointerEvents` | `none` |
| `root.getAttribute('aria-hidden')` | `true` |
| `getComputedStyle(root).position` | `fixed` |
| elements in the document computing `z-index: 80` | **1** |
| `[data-slot="cursor-dot"]` computed width | `8px` |
| `[data-slot="cursor-ring"]` computed width | `28px` |
| `[data-slot="cursor-ring"]` **declared** border-top width | `1.5px` |
| the glow's ancestry | `glow.closest('[data-slot="custom-cursor"]')` is non-null |
| `[data-slot="cursor-glow"]` computed width | `520px` |
| `[data-slot="hero-ring"]` count | **0** |
| ring transform before / after `mouse.move(600, 400)` + 500 ms | changed (the `quickTo` follow is live) |
| `[data-slot^="cursor-"]` count under `reducedMotion: 'reduce'` | **0** |
| `getComputedStyle(document.documentElement).cursor` under reduce | `auto` (never `none`) |

**Falsified expectations — recorded, not smoothed.**

1. **The plan's rendered read expected `getComputedStyle(ring).borderTopWidth === '1.5px'`.**
   The observed value is `1px`. This is Chromium's border-width snapping, not a defect in the
   implementation: a control `div` created in the same page with `style.border = '1.5px solid red'`
   also computes to `1px`, while its own `style.borderTopWidth` reads `1.5px`. The clause was
   therefore corrected to the form that can actually be asserted — the ring's **declared**
   border width, `ring.style.borderTopWidth === '1.5px'` — and the computed used value is recorded
   here as the snapped `1px`. `CURSOR_RING.borderPx` remains the spec's `1.5` and the source writes
   it verbatim.
2. **`--cursor-label-duration` is not in the emitted stylesheet**, and that is the expected
   outcome the plan records: it is a declared twin of `CURSOR_LABEL_DURATION_S` with no class and
   no stylesheet consumer, so Tailwind tree-shakes it. `--cursor-view-fill` **is** present in the
   emitted stylesheet, because `CURSOR_VIEW_CLASS`'s `bg-[var(--cursor-view-fill)]` consumes it —
   the built-output clause asserts both directions of that split.

**What this read does not cover.** It does not observe the `elementFromPoint` fallback (the blend
path is the shipped default and this browser supports it, so the fallback branch is not exercised),
or the low-end fps gate's failure branch. Those are asserted at source level by `phase-08-cursor.ts`
and are named in `08-VALIDATION.md` as the rows they belong to. The 7-state machine's per-state ring
scales, the label reveal and the origin paint **are** observed — see the section below, taken after
the CR-01/WR-01/WR-02/WR-03 fix.

---

## Task 1b — the 7-state machine's resolution (CR-01, WR-01, WR-02, WR-03)

**Command** — one production server, one headless Chromium context, one page:

```bash
rm -rf .next && npm run build && npx next start -p 3912 &
node .playwright-mcp/gsd-08-cr01.cjs        # READ_BASE=http://localhost:3912
```

**Build mode.** A production build (`npm run build` then `npx next start -p 3912`); `next dev` was
never started. Chromium (bundled, Playwright 1.64.1), `viewport: 1440×900`, `deviceScaleFactor: 1`,
the default desktop context (`(hover: hover) and (pointer: fine)` true). No page error was raised
(`errors: []`).

### The carrier census

`document.querySelectorAll('[data-cursor]')` on the live page, grouped by the declared state:

```text
carriers total 15
nav 4      media 5     drag 1     view 4     text 1
```

The four `nav` carriers are the four `[data-nav-item]` rows; the four `view` carriers are the four
project cards; the five `media` carriers are the four project image slots plus the Sobre portrait;
`drag` is the skills pile and `text` is the email anchor. `link` has no declared carrier by design —
the spec's own trigger is `a, button, [data-cursor='link']`, so the interactive fallback supplies it.
The source-side twin of this census is `phase-08-cursor.ts`'s clause 14, which prints
`carriers ["drag","media","nav","text","view"] carrierFiles 6` and fails by name if a carrier is
removed.

### The per-state resolution read

Each row is one pointer move onto a point inside the target, read 800 ms later. `ringScale` is the
scale component of the ring's computed `matrix(...)`; the ring's layout width stays 28px because the
scale is a transform.

```text
target                        under              ringScale  dot  disc  label          labelOpacity  labelColor
default (hero h1)             H1                 1          1    0     —              0             oklch(0.985 0.001 106.423)
link (hero social)            A                  1.7        0    0     —              0             oklch(0.985 0.001 106.423)
nav (nav item)                A                  1.3        0    0     —              0             oklch(0.985 0.001 106.423)
drag (skills pile)            DIV                2.4        0    0     drag           1             oklch(0.985 0.001 106.423)
view (project card)           P                  3.2        0    1     view project   1             oklch(0.11492 0.00001 271.152)
media (project image slot)    DIV                2          0    0     open           1             oklch(0.985 0.001 106.423)
text (email link)             A[data-cursor=text] 0.6       1    0     —              0             oklch(0.985 0.001 106.423)
```

**Observed.** All seven states resolve, and each one's `ringScale`, `dotOpacity`, disc and label are
the spec's own row: `1 / 1.7 / 1.3 / 2.4 / 3.2 / 2 / 0.6` against the declared
`default / link / nav / drag / view / media / text`, the dot is visible only on `default` and `text`
(the two rows whose `dotOpacity` is 1), the `view` disc is opaque only on `view`, and the three
labels reveal with their non-empty message text (`drag`, `view project`, `open` — the `/en` locale's
values; the `/pt-BR` values are `arraste`, `ver projeto`, `abrir`).

**The label colour is the `view` row's own ink.** The `view` label's computed colour is
`oklch(0.11492 0.00001 271.152)` — `--primary-foreground` — while every other state's label stays at
the inherited `oklch(0.985 0.001 106.423)`. That is WR-03's fix: the disc's `text-*` utility is
inert (the disc has no text child), so the colour rides the `view` row and is written by
`applyState`.

**The state tween is a plain 300 ms tween, not a `quickTo`.** With the shipped `quickTo` form the
ring's inline transform stayed a bare `translate(...)` with no scale component across a 4.5 s poll —
`resetTo` re-anchors its start from the time elapsed since the previous call, and a one-shot state
write's first call folds the whole change into the start value and renders progress 0. The state
transition is now one killed-and-rebuilt timeline, so the ring reaches `scale(3.2, 3.2)` in the
recorded window.

### The origin paint (WR-02)

Read before any pointer event, on a freshly loaded page:

```text
rootOpacity 0        ringInline ""        ringScale null        dotOpacity 1        discOpacity 0
```

**Observed.** The layer is held at `opacity: 0` until the first pointer position exists, so nothing
paints at the viewport origin. `dotOpacity` still reads `1` — that is the dot's own state opacity,
and the layer's `opacity: 0` is what makes it invisible. Every row in the table above was read after
a pointer move, and every one of them reports `rootOpacity 1`.

### Falsified expectations and limits

1. **The Sobre portrait cannot be hovered at the offset its `scrollIntoView` chooses.** Its box is
   fully in view (rect `110.9, 353.6` at `694.9 × 434.3`) yet no point inside it is the topmost
   element: the pinned `#projetos` shell (`z-index 4`) covers the `#sobre` shell (`z-index 2`) at
   that scroll position — the same handoff-#4 sticky write `M-4d` and WR-08 record. The `media` state
   is therefore read on the project image slot, the second carrier of the same declared state, and
   the portrait's own carrier is asserted at source level by `phase-08-cursor.ts`'s clause 14.
2. **The nav row is covered by the dock pill at every scrolled offset.** It is sampled first, at
   rest, before any scrolling; a later sample in the same pass reads the dock pill's `default` state
   instead, which is the dock's own surface rather than a nav item.
3. **The label element keeps its last text after it is hidden.** Hiding a label tweens its
   `autoAlpha` to `0` and never clears `textContent`, so the `text` row's read shows the previous
   state's text at `labelOpacity 0`. Nothing paints it; recorded so the stale string is not mistaken
   for a live label.

### The open item this pass carries: the projects cards' travel (WR-08)

`06-RENDERED-EVIDENCE.md` R-1 read the four cards pinned at `0 / 130 / 260 / 390` at scrollY 4740.
M-4d measures them **not travelling at all** on this tree, and this pass re-read that measurement and
keeps it open rather than closing it:

```text
scrollY 3177   card 1 rectTop 356    card 2 916     card 3 1476   card 4 2036
scrollY 3877   card 1 rectTop 287    card 2 822     card 3 1357   card 4 1891
scrollY 4477   card 1 rectTop 235    card 2 761     card 3 1287   card 4 1814
scrollY 4740   card 1 rectTop 235    card 2 761     card 3 1287   card 4 1814
scrollY 5200   card 1 rectTop 235    card 2 761     card 3 1287   card 4 1814
scrollY 5600   card 1 rectTop 235    card 2 761     card 3 1287   card 4 1814
```

Every card keeps its declared computed `position: sticky` and its own `top` (`0 / 130 / 260 / 390`)
at every offset, and `scrollWidth` stays 1440 — no horizontal overflow — but from scrollY **4477**
onward every `rectTop` is frozen: the cards' own travel is **0**, and the declared
`0 / 130 / 260 / 390` composition is never reached.

**The mechanism is handoff #4's own sticky write.** `use-section-handoff.ts` writes
`position: sticky; top: 0` on `#projetos`, so the whole shell pins to the viewport top before any
card could reach its own `top`, and the cards are carried by their pinned ancestor. The container's
flow height is therefore not the limiting factor.

**The call.** This is recorded as a **measured regression** of a shipped Phase 6 behaviour, not as a
limit that "is reached" — the wording this pass replaced in `project-stack.tsx`. It is **not** a
success-criterion failure (criterion 3 requires the six handoffs to play and reverse, which M-4b
proves for all six seams in both directions), and `08-VERIFICATION.md` adjudicates it as a partial
gap needing a design decision. The decision is deferred deliberately to the next milestone:
restoring the cards' own travel means changing handoff #4's mechanism, which is a cross-section
choreography change rather than a container-height edit, and it would move a pinned Phase 6 read.
The review's proposed container widening
(`… + var(--project-card-offset-3)`) is **not** the fix — it would add height the pinned shell
cannot use — and it is additionally blocked by `phase-06-projects.ts`, a HOLD probe that asserts the
container reads exactly `calc(var(--project-card-height)*var(--project-card-count))`.


---

## Task 2 — the constants-surface half of M-4

**Command** — one process, the probe's in-process `require` of the constants module plus a
field-by-field walk of the spec's `transitions[]`:

```bash
npm run probe 2>&1 | grep 'phase-08-handoff'
```

**Observed** (verbatim):

```
phase-08-handoff rows 6 hookRows 5 newCount 5 blurCap 6 spanVh 100 fpsFloor 60
trigger {"start":"top top","end":"+=100%","once":false}
ids ["top","sobre","skills","projetos","experiencia","contato"]
footerIndex 7 blurQuery "(min-width: 1024px)" clipRows 1 inkRows 1
mechanics {"scaleFrom":1,"scaleTo":0.94,"yFrom":0,"yTo":-48,"blurFrom":0,"blurTo":6,
"darkenFrom":0,"darkenTo":0.35,"origin":"center top","scrubS":0.6}
```

### The six declared rows against the spec rows they mirror

| `n` | spec `from → to` | declared `fromId → toId` | `scaleTo` | `blurPx` (spec) | `darkenTo` | scrim | `incomingFromVh` |
|---|---|---|---|---|---|---|---|
| 1 | hero → sobre | `top → sobre` | 0.96 | **6** (spec `8`) | 0.35 (mechanics fallback) | default | 60 |
| 2 | sobre → skills | `sobre → skills` | 0.94 | 5 (5) | 0.4 | default | 55 |
| 3 | skills → projetos | `skills → projetos` | 0.94 | 6 (6) | 0.35 | default | 45 |
| 4 | projetos → experiencia | `projetos → experiencia` | 0.94 | 6 (6) | 0.6 | default | `null` (clip path) |
| 5 | experiencia → contato | `experiencia → contato` | 0.94 | 5 (5) | 0.3 | **ink** | 50 |
| 6 | contato → footer | `contato → null` | 0.96 | 4 (4) | 0.25 | default | 40 |

**The two declared divergences, named rather than smoothed.**

1. **Row 1's blur clamp: spec `8` → declared `6`.** The spec's `transitions[0].outgoing.blur` is
   `"0 -> 8px"` and the spec's own `mechanics.outgoing.blur` is `"0 -> 6px (desktop only)"`. The
   descriptor takes the clamped `HANDOFF_BLUR_CAP_PX` (6) and the probe asserts
   `row.blurPx === Math.min(specBlur, HANDOFF_BLUR_CAP_PX)` **and** that row 1's spec value is still
   `8`, so the clamp cannot silently become a no-op.
2. **Row 4's `+15%` pin is skipped.** `transitions[3].extra[0]` reads "the last project card holds
   pinned one extra beat (pin length +15%)". The descriptor carries **no** pin field, the module
   names no pin at all, and the probe asserts the spec still names the `+15%` string — so the skip is
   recorded as a decision rather than as an omission.

### The six resolved DOM ids the descriptors are keyed on

Read from `src/components/sections/section.tsx`, which writes `id={shell.anchor?.slice(1)}` — so
the id comes from `SHELLS[].anchor`, never from `SHELLS[].id`.

| outgoing end (spec name → emitted id) | incoming end |
|---|---|
| `hero` → `top` | `sobre` |
| `sobre` → `sobre` | `skills` |
| `skills` → `skills` | `projetos` |
| `projetos` → `projetos` | `experiencia` |
| `experiencia` → `experiencia` | `contato` |
| `contato` → `contato` | `[data-index="7"]` — the footer emits **no id**, so its handle is the `data-index={index}` attribute the shell already writes |

`section.tsx` is **byte-untouched**: the bridge mirrors its emitter rather than changing it.

**What this read does not cover.** It is a source-level read of the constants module and the spec
rows, not a rendered one — no handoff tween has been created yet, because the hook itself is 08-02's
deliverable. The trigger budget, the refresh hazard and the reversal behaviour are named in
`08-VALIDATION.md` as the rows 08-02 and 08-05 carry.

---

## Plan 08-02 — the hook's own invocation count and the six seams (M-4a … M-4d)

**Command** — one production server, one process, four contexts:

```bash
rm -rf .next && npm run build && npx next start -p 3902 &
node .playwright-mcp/gsd-08-02-m4.cjs        # READ_BASE=http://localhost:3902
```

**Build mode.** A production build (`npm run build` then `npx next start -p 3902`). `next dev` was
never started, so no Turbopack rewrite of `.next/` can have corrupted a read. Chromium (bundled,
Playwright 1.64.1), `viewport: 1440×900` unless a read states its own; the motion-on context is the
default desktop one, so `(hover: hover) and (pointer: fine)` reads **true** and
`(prefers-reduced-motion: reduce)` reads **false**; the reduce context is created with the
**top-level** `reducedMotion: 'reduce'` option (the `emulateMedia` form of `newContext` is a silent
no-op — the 05-05 deviation). No page error was raised in any context (`errors: []`).

### M-4a — the hook's own invocation count, read from the DOM

| Quantity | motion-on | `reducedMotion: 'reduce'` |
|---|---|---|
| `[data-handoff-darken]` children | **5** | **0** |
| their parents, by id | `sobre`, `skills`, `projetos`, `experiencia`, `contato` | — |
| shells carrying an inline `position: sticky` | **5** — `sobre`, `skills`, `projetos`, `experiencia`, `contato` | **0** |
| shells carrying an inline `top` | **5** — the same five, each `0px` | **0** |
| `#hero` (the id `top` emits) carries a darken child | **no** | **no** |
| `#hero` carries an inline `position` / `top` | **no** / **no** (both `""`) | **no** / **no** |
| `?debug=1` `triggers` readout (absolute) | `triggers 19` | `triggers 0` |
| `?debug=1` `fps` readout | `fps 60.0` | `fps 60.0` |

**The per-row resolution table** — the read that makes a count of four fail by name instead of reading
as five. Each row's outgoing end is `document.getElementById(row.fromId)`; each row's incoming end is
`row.toId ? document.getElementById(row.toId) : document.querySelector('[data-index="' + row.toIndex + '"]')`.

| row | outgoing id | resolved | incoming resolution | resolved |
|---|---|---|---|---|
| 2 | `sobre` | yes | `skills` | yes |
| 3 | `skills` | yes | `projetos` | yes |
| 4 | `projetos` | yes | `experiencia` | yes |
| 5 | `experiencia` | yes | `contato` | yes |
| 6 | `contato` | yes | `[data-index="7"]` — the footer emits no id | yes |

**Rows that resolved both ends: 5.** No row is skipped, so the five darken children and the five
sticky shells are five invocations of the loop and not four.

**The `?debug=1` `triggers` figures are recorded as absolutes, and their delta is NOT the
assertion.** Every trigger-creating site in the tree is `if (reducedMotion) return`-guarded, so the
reduce pass creates **zero** scroll triggers and a motion-on↔reduce delta equals the whole motion-on
population — an environment-relative figure, not a statement about the five triggers this phase adds.
The assertion is the darken-child count and the sticky-shell set above.

**Recorded limit — the resolution table is a DOM fact, not the hook's own count.** The five rows'
two ends are queryable on **both** passes, because the shells are the same static markup either way;
the reduce table therefore also reads five. What the reduce pass proves is that the hook itself
performed **zero** resolutions — the callback returns before the loop — and the evidence for that is
the `0` darken children and the `0` sticky shells, exactly five fewer than the motion-on pass. The
"zero resolved rows" figure in `08-VALIDATION.md`'s M-4 row is that hook-level count; it is not the
DOM queryability of the shells, which is 5 on both axes.

### M-4b — the six seams, both directions

Every seam's start is measured with the document at rest at scroll 0, so no shell is stuck when its
offset is read. Each sample is reached by a **swept** approach in ~300px steps (900 ms settle),
because `scrub: 0.6` means a large jump reads a tween mid-flight; each pass is therefore monotonic and
each sample is the settled value. Fractions are of the 900px viewport height.

| seam | start | fraction | outgoing `transform` | `filter` | darken `opacity` | incoming `transform` |
|---|---|---|---|---|---|---|
| `top`→`sobre` (#1) | 0 | 0.25 / 0.50 / 0.75 | `none` / `none` / `matrix(0.9708, 0, 0, 0.9708, 0, -29.184)` | `none` / `none` / `blur(4.3776px)` | — (the hero's own `[data-hero-darken]` child) | `ty` 540 → 540 → 301.121 |
| `sobre`→`skills` | 1632 | 0.25 / 0.50 / 0.75 | `matrix(0.9738, …, -21)` / `matrix(0.955, …, -36)` / `matrix(0.9438, …, -45)` | `blur(2.1875px)` / `blur(3.75px)` / `blur(4.6875px)` | 0.175 / 0.3 / 0.375 | `ty` 464.062 → 247.5 → 30.9375 |
| `skills`→`projetos` | 2569 | 0.25 / 0.50 / 0.75 | `matrix(0.9738, …, -3.5977)` / `matrix(0.955, …, -28.2656)` / `matrix(0.9438, …, -43.0664)` | `blur(2.625px)` / `blur(4.5px)` / `blur(5.625px)` | 0.1531 / 0.2625 / 0.3281 | `ty` 379.688 → 202.5 → 25.3125 |
| `projetos`→`experiencia` (#4) | 3427 | 0.25 / 0.50 / 0.75 | `matrix(0.9738, …, -6.7617)` / `matrix(0.955, …, -29.6719)` / `matrix(0.9438, …, -43.418)` | `blur(2.625px)` / `blur(4.5px)` / `blur(5.625px)` | 0.2625 / 0.45 / 0.5625 | `none` — the unmask is a `clip-path`, not a transform |
| `experiencia`→`contato` | 5706 | 0.25 / 0.50 / 0.75 | `matrix(0.9738, …, -21)` / `matrix(0.955, …, -36)` / `matrix(0.9438, …, -45)` | `blur(2.1875px)` / `blur(3.75px)` / `blur(4.6875px)` | 0.1313 / 0.225 / 0.2813 | `ty` 421.875 → 225 → 28.125 |
| `contato`→`[data-index="7"]` | 8272 | 0.25 / 0.50 / 0.75 | `matrix(0.9825, …, -21)` / `matrix(0.97, …, -36)` / `matrix(0.9625, …, -45)` | `blur(1.75px)` / `blur(3px)` / `blur(3.75px)` | 0.1094 / 0.1875 / 0.2344 | `ty` 337.5 → 180 → 22.5 |

**Observed.** Progress is monotonic on the way down and monotonic in reverse on the way up: every
value in the up pass at a given offset is **byte-identical** to the value the down pass recorded at the
same offset, for all six seams and all four axes. `outgoingMounted` is `true` at every sample and the
incoming node is present at every sample — **no node is unmounted at any point**. The seam #1 rows
0.25 and 0.50 read at rest on the transform axis because `hero-seam.tsx`'s own timeline fades the cue
and the lead/socials layers before the yield begins (its shipped design), and the incoming shell of
seam #4 reads `none` because its reveal is the clip path.

**A fast scroll-up.** From the document end back to the top in one jump: `darkenCount` stays **5**,
the sticky set stays the same five shells, `#hero` still carries neither, the `?debug=1` `triggers`
readout stays at its absolute figure, and the fps readout returns to `60.0` — **no snap and no stuck
pin**, and nothing left half-applied.

### M-4c — the blur gate at two widths

| width | `(min-width: 1024px)` | seam `top` | `sobre` | `skills` | `projetos` | `experiencia` | `contato` |
|---|---|---|---|---|---|---|---|
| 1440px | `true` | `blur(4.3776px)` | `blur(3.671px)` | `blur(4.5px)` | `blur(4.6431px)` | `blur(4.6875px)` | `blur(1.9392px)` |
| 768px | `false` | `none` | `none` | `none` | `none` | `none` | `none` |

**Observed.** The blur is present only at ≥ 1024px and its radius never exceeds
`HANDOFF_BLUR_CAP_PX` (6) — the largest value seen is `4.6875px`, including handoff #1, whose spec row
names `8px` and whose shipped behaviour is the clamp. The **darken survives where the blur is
dropped**: the created children's opacities are identical at both widths (`sobre` 0.2937, `skills`
0.2625, `experiencia` 0.2813, `contato` 0.1212), so the mobile and lowEnd axes keep the scrim. The
768px read is a **fresh context**, because the hook reads its media query once at creation.

### M-4d — the projects stack across handoff #4 (the phase's one named layout risk)

`#projetos` is handoff #4's outgoing shell, so it carries both the inline sticky and the handoff's
`transform`, and the four `[data-project-card]` nodes are CSS-`sticky` descendants of it.

**Command** — a monotonic sweep, one offset at a time, 1200 ms settle each:

```bash
node .playwright-mcp/gsd-08-02-m4d.cjs        # READ_BASE=http://localhost:3902
```

`maxScroll` is **9026** at this viewport, so every offset below is reachable and none is clamped.

| `scrollY` | `#projetos` inline `position`/`top` | `#projetos` computed `transform` | `rectTop` | card 1 `position`/`top`/`rectTop` | card 2 | card 3 | card 4 | `scrollWidth` |
|---|---|---|---|---|---|---|---|---|
| 3177 (before) | `sticky` / `0px` | `matrix(1, 0, 0, 1, 0, 55.3266)` | 55 | `sticky`/`0px`/**356** | `sticky`/`130px`/916 | `sticky`/`260px`/1476 | `sticky`/`390px`/2036 | **1440** (= viewport) |
| 3877 (during) | `sticky` / `0px` | `matrix(0.955, 0, 0, 0.955, 0, 0)` | 0 | `sticky`/`0px`/**287** | `sticky`/`130px`/822 | `sticky`/`260px`/1357 | `sticky`/`390px`/1891 | **1440** |
| 4477 (after) | `sticky` / `0px` | `matrix(0.94, 0, 0, 0.94, 0, -48)` | -48 | `sticky`/`0px`/**235** | `sticky`/`130px`/761 | `sticky`/`260px`/1287 | `sticky`/`390px`/1814 | **1440** |
| 4740 | `sticky` / `0px` | `matrix(0.94, 0, 0, 0.94, 0, -48)` | -48 | `sticky`/`0px`/**235** | `sticky`/`130px`/761 | `sticky`/`260px`/1287 | `sticky`/`390px`/1814 | **1440** |
| 5200 | `sticky` / `0px` | `matrix(0.94, 0, 0, 0.94, 0, -48)` | -48 | `sticky`/`0px`/**235** | `sticky`/`130px`/761 | `sticky`/`260px`/1287 | `sticky`/`390px`/1814 | **1440** |
| 5600 | `sticky` / `0px` | `matrix(0.94, 0, 0, 0.94, 0, -48)` | -48 | `sticky`/`0px`/**235** | `sticky`/`130px`/761 | `sticky`/`260px`/1287 | `sticky`/`390px`/1814 | **1440** |

**Observed, verbatim.** Every card keeps its declared computed `position: sticky` and its own `top`
(`0px` / `130px` / `260px` / `390px`) at every offset, and `scrollWidth` stays **1440** — equal to the
viewport width, so handoff #4 introduces **no horizontal overflow**. The cards travel between 3177 and
4477 (card 1's `rectTop` 356 → 287 → 235) — and then **stop**: from 4477 onward, at 4740, 5200 and
5600, every card's `rectTop` is frozen at the same value.

### Falsified expectations

1. **The four project cards stop travelling once handoff #4 pins their shell.** `08-RESEARCH.md`
   §Common Pitfall 7 names handoff #4's transform on `#projetos` as the risk to a CSS-`sticky`
   descendant. The measurement falsifies the *benign* expectation: the cards compute
   `position: sticky` with their declared tops at every offset, but they never reach those tops, and
   from scrollY **4477** onward their `rectTop` is frozen at `235 / 761 / 1287 / 1814` through 5600 —
   i.e. their sticky **travel is 0**. Phase 6's `06-RENDERED-EVIDENCE.md` R-1 recorded the same four
   cards **pinned at `0 / 130 / 260 / 390`** at scrollY 4740; on this tree that read no longer holds.
   **The mechanism the read names:** `#projetos` itself is `position: sticky; top: 0`, so the whole
   section pins to the viewport top before any card could reach its own `top` — the cards are carried
   by their pinned ancestor, and the `transform` then shifts the pinned shell by `-48` and scales it
   to `0.94` (relative to the shell, card 1's offset is 287 at 3877 and 283 at 4477, i.e. unchanged
   apart from the scale). **Its limit:** this is a sampling of four scroll offsets, not a continuous
   trace, and it says nothing about the visual quality of the pinned stack — only that the cards'
   own travel is zero while the shell is stuck. **No source change is made in this plan to
   accommodate it**, exactly as the plan directs, so the verifier sees the finding as it is.
2. **The seam #1 rows at fractions 0.25 and 0.50 read at rest on the transform axis.** That is
   `hero-seam.tsx`'s own shipped design (the cue and the lead/socials layers fade before the yield
   begins), not a defect: at 0.75 the seam reads `scale 0.9708`, `blur(4.3776px)` and an incoming
   `ty` of 301.121, and the up pass reproduces all three exactly. Recorded so a flat reading is not
   mistaken for a missing trigger.

**What these reads do not cover.** They are single-pass reads on one machine: no statistical
repetition, no CPU or network throttling, and no device emulation beyond the viewport and the
`reducedMotion` media option. M-4a's motion-on↔reduce delta is not an assertion (every trigger site
is reduce-guarded, so the reduce pass creates zero triggers). M-4b samples three offsets inside each
seam rather than tracing it continuously, and the seam #1 rows 0.25/0.50 are flat by design. M-4c
reads one offset per seam at each width. M-4d samples four scroll offsets and does not trace the
stack frame by frame. The frame-budget question R5 names belongs to plan 08-05.

---

## Plan 08-03 — the five owed micro-interactions on their targets (M-5a … M-5d)

**Command** — one production server, one process, one context:

```bash
rm -rf .next && npm run build && npx next start -p 3903 &
node .playwright-mcp/gsd-08-03-m5.cjs        # READ_BASE=http://localhost:3903
```

**Build mode.** A production build (`npm run build` then `npx next start -p 3903`). `next dev` was
never started. Chromium (bundled, Playwright 1.64.1), `viewport: 1440×900`, `deviceScaleFactor: 1`;
the context is the default desktop one, so `(hover: hover) and (pointer: fine)` reads **true**
(measured, M-5a) and `(prefers-reduced-motion: reduce)` reads **false**. No page error was raised
(`errors: []`).

### M-5a — every owed row's target resolves at 1440px

| Target selector | Resolves to |
|---|---|
| `[data-link-underline]` | **8** — 2 hero socials + 2 contact outline anchors + 1 back-to-top + 3 card arrows |
| `[data-card-image-inner]` | **4** — one per project card |
| `[data-slot="skill-tile"]` | **27** |
| `[data-tile-label]` | **27** |
| `(hover: hover) and (pointer: fine)` | **true** |
| `?debug=1` `bodies` at the document top | `bodies 0` — see the limit below |

The `8` is the enumerated set's real cardinality: the four **files** carry one attribute each, and
the two `visibleSocialLinks` maps emit two anchors apiece while `card-arrow.tsx` emits one `<a>`
(the fourth card's `url: null` renders the `<span>` branch, which is not a text link and carries no
underline).

**Recorded limit.** `bodies 0` at the document top is **not** a failure: the physics engine loads
only within `ENGINE_LOAD_MARGIN_PX` (200px) of the viewport, and the skills box is far below the
hero. The body-count assertion is M-5c's, taken with the skills box in view.

### M-5b — the underline's `::after` `scaleX(0)` → `scaleX(1)` reveal over 300ms

Read through `getComputedStyle(el, '::after')` — the only route to a pseudo-element's computed
style — on the first `[data-link-underline]` carrier (a hero social).

| Read | before hover | after hover (600ms settle) |
|---|---|---|
| `transform` | `matrix(0, 0, 0, 1, 0, 0)` | `matrix(1, 0, 0, 1, 0, 0)` |
| `transition-duration` | `0.3s` | `0.3s` |
| `height` | `1.5px` | `1.5px` |
| `pointer-events` | `none` | `none` |
| `background-color` | `oklch(0.709 0.01 56.259)` (`currentColor`) | unchanged |

**Observed.** The reveal is a `scaleX` rule and nothing else: the start state is `scaleX(0)`, the
hover state is `scaleX(1)`, the transition is `0.3s`, the rule is `1.5px` tall, it follows
`currentColor`, and it carries `pointer-events: none` — so the pseudo-element can never become a
second hit target over its own link (T-08-15). No `background-size` appears in the emitted
stylesheet (asserted by `phase-08-micro`).

### M-5c — the highlight's outline, the dim, and the 27-body read

One category pill clicked (`[role="group"][aria-labelledby="skills-categories"] button[aria-pressed]`,
the first), read 700ms later with the skills box in view.

| Quantity | Value |
|---|---|
| tile roots | **27** |
| `data-tile-highlight="true"` (matching) | **5** |
| `data-tile-highlight="false"` (others) | **22** |
| matching tile `outline-width` | `2px` |
| matching tile `outline-style` | `solid` |
| matching tile `outline-color` | `oklch(0.98611 0.03648 102.074)` |
| the resolved `--primary` (control element) | `oklch(0.98611 0.03648 102.074)` — **equal** |
| matching tile `opacity` | `1` |
| matching tile `transform` | `matrix(1.06, 0, 0, 1.06, 0, -4)` (`scale 1.06` + `-4px` lift) |
| non-matching tile `opacity` | **`0.4`** |
| non-matching tile `outline-style` | `none` — no ring is painted |
| non-matching tile `transform` | `none` |
| `?debug=1` `bodies`, before the click | **`bodies 27`** |
| `?debug=1` `bodies`, after the click | **`bodies 27`** |
| both tile classes' `transition-duration` | `0.35s, 0.35s` (`0.35` / `ui`, the amended Phase 5 value) |

**Observed.** The ring is an **outline** whose colour is exactly `--primary` (cream), the matching
tiles carry the `1.06` scale and the `-4px` lift, the non-matching tiles keep the shipped `0.4` dim,
and the physics body count is **27 before and after** the press — the write is a per-tile state
attribute, removes no body and branches on no count (T-08-16). The matching tiles' `transform` is
the **stylesheet's** value and their inline `style.transform` is empty: the engine writes each
tile's `transform` on the `[data-tile-slot]` **wrapper**, not on the tile root, so the highlight's
lift and scale are not inert.

**Recorded reading.** A non-matching tile's computed `outline-width` reads `3px` while its
`outline-style` reads `none`. That `3px` is the UA's `medium` for a `none` outline — **no ring is
painted** — so the `2px` that matters is the matching tile's, read alongside `outline-style: solid`.
Recorded so the bare width is not mistaken for a ring on the dimmed tiles.

### M-5d — the slot's `clip-path` and `0.6s` transition after the reveal trigger

The projects stack scrolled to the viewport centre, 2500ms settle, then read on the first
`[data-card-image-inner]` slot.

| Read | Value |
|---|---|
| computed `clip-path` | **`inset(0px)`** |
| `-webkit-clip-path` | `inset(0px)` |
| inline `style.clipPath` | `inset(0px)` — written by the unmask's `to` state |
| computed `transition-duration` | **`0.6s`** (`--image-hover-duration`, the row-6 duration split) |
| computed `transition-property` | `transform` |
| `[data-card-image-content]` nodes | **4** — the persistent inner scale targets, one per slot |

**Observed.** The section's **existing** reveal trigger fired and the unmask's wrapper tween landed
at `inset(0)` with no trigger added (`phase-06-projects.ts`'s exactly-one-trigger clause and
`phase-08-micro`'s own projects budget both stay green), the image element's transition now runs at
the row-6 `600ms` rather than `card.hover`'s 250ms, and the persistent inner node survives — the
marker is present on all four slots, in the shipped `imageUrl: null` state that is the only state
today.

### Falsified expectations

None for this plan's reads. Two readings are recorded as limits rather than as failures and are
named in their sections above: M-5a's `bodies 0` at the document top (the engine's load margin),
and M-5c's `3px`/`none` pair on the dimmed tiles (the UA's `medium` for an unpainted outline).

**What these reads do not cover.** They are single-pass reads on one machine: no statistical
repetition, no throttling, and no device emulation beyond the viewport. M-5b samples one carrier of
the eight `data-link-underline` elements and one hover transition, not all eight. M-5c reads one
matching and one non-matching tile of 27, at one pill selection, and does not trace the `0.35s`
transition frame by frame. M-5d reads one slot of four and does not measure the unmask's `0.9s` /
`1.2s` split over time. No read here exercises reduced motion — the belt's own behaviour is asserted
at source level by `phase-08-micro` and by `phase-03-raf.ts`'s belt clause.

---

## Task 2 — the magnet's rendered read (M-5e, M-5f, M-5g)

**Command** — one production build (`npm run build`) served by `npx next start -p 3904`, one headless
Chromium context at `viewport: 1440×900`, `deviceScaleFactor: 1`, one page and one pointer. The
script is an ad-hoc Playwright script under the gitignored `.playwright-mcp/`
(`.playwright-mcp/m5-magnet.cjs`):

```bash
npm run build && npx next start -p 3904 &
node .playwright-mcp/m5-magnet.cjs
```

**Observed** (verbatim, after the one sampling correction recorded under "Falsified expectations"):

```
pointerQuery true | counts {"cv-button":1,"contact-actions":1,"project-arrow":3,"back-to-top":1}
| cvTopCount 1 | topDockState top | dockState docked | errors []
```

`(hover: hover) and (pointer: fine)` reads **`true`** in this context, so the magnet's gate is open.
`[data-cv-top]` resolves to **exactly one** element in the whole document — the CV affordance's
wrapper — and no page error was raised.

### M-5e — all four magnet targets respond to the pointer

Each carrier's wrapper was sampled once: rest → `page.mouse.move()` to a point at **80 %** of the
wrapper's width (offset from its centre) → rest again. The wrapper is the carrier's own parent in all
four cases.

| `data-magnet-target` | rendered elements | wrapper box (x, y, w×h) | resting `transform` | engaged `transform` | released `transform` |
|---|---|---|---|---|---|
| `cv-button` | 1 | 1281, 12, 143×56 | `none` | `matrix(1.03, 0, 0, 1.03, 14.9439, 0)` | `matrix(1, 0, 0, 1, 0, 0)` |
| `contact-actions` | 1 | 72, 495, 1296×44 | `none` | `matrix(1.03, 0, 0, 1.03, 136.08, 0.142188)` | `matrix(1, 0, 0, 1, 0, 0)` |
| `project-arrow` | **3** | 1243, 268, 45×45 | `none` | `matrix(1.03, 0, 0, 1.03, 4.56269, -0.144922)` | `matrix(1, 0, 0, 1, 0, 0)` |
| `back-to-top` | 1 | 1282, 483, 86×44 | `none` | `matrix(1.03, 0, 0, 1.03, 9.06556, -0.0939941)` | `matrix(1, 0, 0, 1, 0, 0)` |

**Observed.** Every one of the four wrappers moves from `none` to a `matrix(1.03, …)`: the pointer's
offset from the wrapper's centre × `MAGNET_STRENGTH` (0.35) as the translation, and the spec's
`scale 1 → 1.03`. The hit element at each sampled point was inside its own carrier's wrapper
(`sameWrapper: true`) — an `a` for the contact actions row, the arrow's `svg` for the project arrow,
and the anchors themselves for the CV affordance and the back-to-top. Nothing about the four
carriers' own activation changed: the wrapper is an `inline-flex` `<span>` that writes only
`transform` and carries no `pointer-events`, size or stacking override.

### M-5f — the three non-CV targets stay visible when the dock is docked

Scrolled to `scrollY 800` so the dock trigger fires; `document.querySelector('header')` then reads
`data-dock-state="docked"`. All four carriers read in that state:

| `data-magnet-target` | computed `opacity` | computed `visibility` | `data-cv-top` on its wrapper |
|---|---|---|---|
| `cv-button` | **`0`** | **`hidden`** | yes — the one opt-in site |
| `contact-actions` | **`1`** | **`visible`** | no |
| `project-arrow` | **`1`** | **`visible`** | no |
| `back-to-top` | **`1`** | **`visible`** | no |

**Observed.** The `data-cv-top` prop's contract holds in the rendered page: `globals.css`'s
`[data-dock-state='docked'] [data-cv-top] { opacity: 0; visibility: hidden }` reaches the CV
affordance **only**. The contact actions row, the project arrow and the back-to-top keep
`opacity: 1` / `visibility: visible` while docked — the three interactive targets the hardcoded
attribute would have removed (T-08-20, conflict #25).

### M-5g — every wrapper releases to identity

After the pointer had rested at `(4, 4)` for a full second, all four wrappers read an **identity**
matrix — `matrix(1, 0, 0, 1, 0, 0)` — the `power3.out` release's end state, not a held offset:

| `data-magnet-target` | computed `transform` at rest | inline `style.transform` |
|---|---|---|
| `cv-button` | `matrix(1, 0, 0, 1, 0, 0)` | `translate(0px, 0px)` |
| `contact-actions` | `matrix(1, 0, 0, 1, 0, 0)` | `translate(0px, 0px)` |
| `project-arrow` | `matrix(1, 0, 0, 1, 0, 0)` | `translate(0px, 0px)` |
| `back-to-top` | `matrix(1, 0, 0, 1, 0, 0)` | `translate(0px, 0px)` |

### The 16-row ledger, as the requirement closes

MOTION-05 closes as **15 built or asserted + 1 explicitly deferred**, and the same 16 rows are
asserted as declared data by `phase-08-micro`'s `MICRO_LEDGER`:

| status | rows |
|---|---|
| `shipped` (11, asserted only) | `nav.item.hover`, `nav.indicator.slide`, `magnetic.button`, `card.hover`, `pills.stagger`, `tile.hover`, `timeline.node.focus`, `email.hover`, `backToTop`, `language.switch`, `dock.theme.swap` |
| `owed` (4, implemented by plan 08-03) | `link.underline.reveal`, `image.unmask`, `image.hover`, `skillPill.highlight` |
| `out-of-scope` (1, deliberately not built) | **`email.copy`** — POLISH-04, a **v2** requirement, with **no implementation site** anywhere under `src/` |

`email.copy` is a recorded scope decision, not an omission: the row's own id and every clipboard API
(`clipboard.writeText` / `copyToClipboard` / `navigator.clipboard`) are asserted to appear zero times
under `src/`. The same framing closes the UI-SPEC's §UI Considerations row 25.

### Falsified expectations

1. **The plan's M-5e wording expects each of the four `data-magnet-target` carriers to resolve to
   exactly one element at 1440px.** The observed count is **1 / 1 / 3 / 1**: `project-arrow`
   resolves to **three** rendered elements, because the card arrow is a per-card leaf and three of
   the four shipped cards carry a servable `url` (card 04 is `url: null` and renders the `<span>`
   branch, which is deliberately not a magnet target). The **source** clause is unaffected and stays
   green: exactly one `data-magnet-target="project-arrow"` literal exists under `src/`, and
   `phase-08-micro` asserts that. The rendered multiplicity is the component's own data shape, not a
   second carrier; the read samples the first of the three.
2. **An early sample of a wrapper's `transform` reads `matrix(1, 0, 0, 1, 0, 0)` — the transition's
   start value, not a failure to engage.** The wrapper carries a 200 ms CSS `transition` on
   `transform`, so a sample taken immediately after the pointer move reads the interpolated start
   (scale `1`, no translation) while its inline `style.transform` already holds
   `translate3d(136.15px, 0.142187px, 0px) scale(1.03)`. Every engaged value in the M-5e table is
   sampled **500 ms** after the move, past the transition's end. Recorded so the start value is not
   mistaken for a dead magnet.
3. **The plan's M-5e also expects a point "offset from its centre"** — the first candidate tried was
   the wrapper's centre for two carriers, which engaged the magnet with a zero translation
   (`matrix(1.03, 0, 0, 1.03, 0, 0)`). The candidate order was corrected to try 80 % of the width
   first, and every value in the table above carries a non-zero translation.

**What this read does not cover.** It is a single-pass read on one machine: no statistical
repetition, no throttling and no device emulation beyond the viewport. The pointer sample is **one
move per carrier**, not a trace, so it does not measure the lean's frame-by-frame smoothness or the
`0.2 s` duration. The docked sample depends on the scroll trigger having fired — it was read once, at
`scrollY 800`, and not re-checked at other offsets. The release sample is a **one-second observation**
at rest, not a continuous monitor, so a release that outlived a second would not have been seen.
Three of the four carriers sit inside sticky or stacked shells, and the read had to place each
carrier's top at a chosen viewport offset before the pointer move; that placement is a sampling
decision, not a behaviour under test. No read here exercises reduced motion — the magnet's
`fallbackMatrix.microInteractions.reducedMotion` cell ("no magnet") is asserted at source level by
`phase-08-micro`'s held-shape group and by `phase-07-header.ts`'s own magnet clause.

---

## Plan 08-05 — the accessibility floor and the 320px contract (M-6, M-8)

**Command** — one production server, one process:

```bash
rm -rf .next && npm run build && npx next start -p 3905 &
node .playwright-mcp/gsd-08-05-m6-m8.cjs        # READ_BASE=http://localhost:3905
```

**Build mode.** A production build (`npm run build` then `npx next start -p 3905`). `next dev` was
never started. Chromium (bundled, Playwright 1.64.1), `deviceScaleFactor: 1`. The default desktop
context has `(hover: hover) and (pointer: fine)` **true**, so the cursor mounts; the reduce context is
created with the **top-level** `reducedMotion: 'reduce'` option. No page error was raised in any
context (`errors: []`).

### M-6 — the accessibility floor at 1440px

| Read | Observed |
|---|---|
| `(hover: hover) and (pointer: fine)` | **true** |
| `[data-slot="custom-cursor"]` mounted | **true** |
| `*[tabindex]:not([tabindex="-1"])` with the cursor mounted | **0** |
| the same count with the cursor unmounted (`reducedMotion: 'reduce'`) | **0** — **unchanged**, so the cursor adds zero tab stops |
| `[data-slot="custom-cursor"]` under reduce | **false** |
| `h1` / `h2` / headings in shell 7 | **1** / **5** / **0** |
| interactive elements (`a[href]`, `[role="button"]`, `button`) | **25** visible |
| those computing **< 44px** in either axis at 1440px | **0** |
| those computing **< 44px** in either axis at 320px | **0** |
| distinct focusable elements visited by 40 Tab presses | **24** |
| Tab steps whose focus indication is visible (outline or ring) | **40 / 40** |
| a click at the cursor's own coordinates `(720, 450)` | received by a `div` **beneath** the cursor (`receiverIsCursor: false`) |

**The tab sequence, in order** (40 presses, one step read at a time): `nav:a[#top]`, `nav:a[#skills]`,
`nav:a[#projetos]`, `nav:a[#experiencia]`, `nav:button` ×2 (the two language pills), the CV anchor,
then `section:a[github]`, `section:a[linkedin]`, `section:a[#experiencia]`, six pill buttons, then
`card:a[…]` ×3, then `contact:a[mailto:…]`, `contact:a[github]`, `contact:a[linkedin]`,
`contact:button`, the back-to-top, and the cycle repeats from the chrome. **Zone order:** nav at step
0, sections at step 7, project cards at step 16, contact at step 19 — **nav → sections → cards →
contact**, with no trap (24 distinct elements and the cycle advances rather than sticking).

**Observed.** Every one of the 25 interactive elements computes **≥ 44px** in both axes at both
widths, the cursor contributes **no tab stop**, the keyboard order is the criterion's own, the focus
indication is visible at every step, and a click at the cursor's coordinates reaches the element
beneath rather than the decorative layer (A4, A5, A13).

**Recorded limit.** The tab sequence is read on one engine (bundled Chromium) at one viewport, and
the 44px measurement is a computed **layout-box** read (`offsetWidth`/`offsetHeight`) rather than a
layout audit — an ancestor handoff `transform: scale(0.94)` shrinks `getBoundingClientRect()` to
41px, so the layout box, not the transformed rect, is the honest instrument for the floor.

### M-8 — the 320px contract

The computed `overflow-x` of `html` and `body`, read at three widths on a fine-pointer context:

| Width | `html` `overflow-x` | `body` `overflow-x` |
|---|---|---|
| 320px | **`visible`** | **`visible`** |
| 768px | **`visible`** | **`visible`** |
| 1440px | **`visible`** | **`visible`** |

**At 320px**, with the cursor mounted, the pill highlight active and the magnet engaged:

| Read | Observed |
|---|---|
| `[data-slot="custom-cursor"]` mounted (fine pointer) | **true** |
| `data-tile-highlight="true"` after a pill press | **5** |
| the magnet wrapper's computed `transform` after a pointer move | `matrix(1.03, 0, 0, 1.03, 14.8039, 0)` |
| `document.documentElement.scrollWidth` at the document top | **320** |
| `scrollWidth` at each of the six seams (`sobre`, `skills`, `projetos`, `experiencia`, `contato`, footer) | **320** at every one |
| the largest `scrollWidth` across all seven sampled offsets | **320** (`<= 320`) |
| visible elements whose box paints past the viewport (`right > 321` or `left < -1`, clipped subtrees excluded) | **0** |
| text nodes whose `scrollWidth > clientWidth` (clipped subtrees excluded) | **1** — see the falsified expectation below |

**Observed.** `overflow-x` computes the literal **`visible`** at all three widths — the positive form
of the prohibition, so the check cannot pass by the property being merely unset — and the whole page
fits at 320px with the cursor mounted, the highlight active, the magnet engaged and each of the six
seams sampled: `scrollWidth` stays **320** throughout, and `overflow-x: hidden` is **never** the fix.

**Recorded limit.** A `fixed` layer never contributes to `document.documentElement.scrollWidth`, so
the cursor's own contribution is resolved **structurally** (the `pointer-events: none` `fixed
inset-0` root) rather than measured. The named viewport-edge label clip is a **deliberate** cost the
UI-SPEC records — a wrapped three-word label inside an 89.6px disc is worse — so it is a known,
accepted reading rather than a finding.

### Falsified expectations

1. **M-8's strict text-node form is falsified by one node.** At 320px, one text node — the project
   card's mock title placeholder `<p class="min-w-0 flex-1 text-card-title-lg">[NOME DO PROJETO]</p>` —
   measures `scrollWidth` **131** against `clientWidth` **118**: its third wrapped line carries the
   unbreakable token `PROJETO]` at 131px, 13px wider than its own content box. The **page-level**
   assertion holds (`document.documentElement.scrollWidth` stays **320**, and the card's right edge is
   at 300px, so the 13px is absorbed inside the card rather than causing horizontal overflow). The
   token is **pre-existing Phase 6 mock placeholder copy**, not a phase-8 surface; no source change is
   made for it. Recorded verbatim so a strict `scrollWidth <= clientWidth` reading is not mistaken for
   a page-overflow finding.
2. **M-6's 44px measurement must read the layout box, not the transformed rect.** A first pass using
   `getBoundingClientRect()` reported **8** elements at 41px — the six category pills and the
   about-CTA — because after 40 Tab presses the page sat at a scroll offset where the handoff has
   scaled the `#skills` shell by **0.94**, shrinking every descendant's rect (`44 × 0.94 ≈ 41.4`). The
   element's own `offsetWidth`/`offsetHeight` is unaffected by an ancestor transform and reads 44px
   (verified directly on a pill: `min-height: 44px`, `rect: 44`). The read was corrected to the layout
   box; the transformed-rect reading is recorded here so it is not mistaken for a shortfall.
3. **The `EN` language pill was 34px wide — closed as a Rule 2 deviation.** With the layout-box
   measure, **one** target was still below 44px: the language switcher's `EN` button, `34 × 44`
   (its height carries `min-h-[var(--touch-target)]` but its width is content-driven). A4 requires
   ≥ 44px **in either axis**, so the same `--touch-target` token was applied to the width axis
   (`min-w-[var(--touch-target)]`); the button now measures **44 × 44** and the M-6 read reports **0**
   elements below 44px at both 1440px and 320px. `phase-07-header.ts` pins no toggle class or width,
   so the amendment is invisible to the suite.

---

## Plan 08-05 — the performance bar (R1–R7, M-9)

**Commands** — one production server (`npx next start -p 3905`), one process per read:

```bash
# R1 — Lighthouse, the default mobile preset, per locale
npx --yes lighthouse@12 http://localhost:3905/en     --only-categories=performance --output=json --output-path=./08-lighthouse-en.json   --chrome-flags="--headless=new --no-sandbox" --chrome-path="C:\Program Files\Google\Chrome\Application\chrome.exe"
npx --yes lighthouse@12 http://localhost:3905/pt-BR  --only-categories=performance --output=json --output-path=./08-lighthouse-ptbr.json --chrome-flags="--headless=new --no-sandbox" --chrome-path="C:\Program Files\Google\Chrome\Application\chrome.exe"
# R1-INP — a scripted Playwright interaction trace
node .playwright-mcp/gsd-08-05-inp.cjs http://localhost:3905
# R2/R3/R4/R5/R6 and the at-rest will-change read
node .playwright-mcp/gsd-08-05-perf.cjs http://localhost:3905
# R7 — the charged byte line
npm run probe 2>&1 | grep phase-03-budget
```

**Build mode.** A production build (`npm run build` then `npx next start -p 3905`). `next dev` was
never started. The R2/R3/R4/R6 context is the default desktop one (`(hover: hover) and (pointer:
fine)` true); the reduce context is created with the **top-level** `reducedMotion: 'reduce'` option.
No page error was raised in any context.

### The machine-readable readings

```
R1-lcp-en-ms: 1336
R1-lcp-pt-br-ms: 1368
R1-cls-en: 0.0063
R1-cls-pt-br: 0.0019
R1-inp-en: 96
R1-inp-pt-br: 96
R1-lcp-instrument: largest-contentful-paint API trace under 4x CPU / slow-4G
R1-lighthouse-version: 12.8.2
R1-lighthouse-lcp-en-simulated-ms: 3906.6
R1-lighthouse-lcp-en-devtools-ms: 2471.3
R1-lighthouse-lcp-pt-br-simulated-ms: 3875.7
R2-handoff-min-frame-delta-ms: 16.64
R2-handoff-mean-frame-delta-ms: 30.81
R2-handoff-unthrottled-mean-frame-delta-ms: 42.71
R2-handoff-main-thread-per-frame-ms: 3.04
R2-handoff-min-seam-fps: 16.6
R2-handoff-frame-delta-instrument: minimum frame delta across the six seams, throttled (the criterion names ~60fps)
R3-physics-frame-delta-ms: 16.97
R4-pointer-loop: cursor subtree nodes 7 -> 7 unchanged (cursor-dot,cursor-ring,cursor-view,cursor-label,cursor-glow); fps 59.8 at rest
R5-darken-children-motion-on: 4
R5-darken-children-reduce: 0
R5-hook-rows: 4
R5-triggers-motion-on: 19
R5-triggers-reduce: 0
R6-frame-budget-ms: 3.04
R7-budget-line: phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
will-change-non-auto-at-rest: 0
```

### R1 — Lighthouse, LCP / CLS / INP

The **resolved Lighthouse version is `12.8.2`**. The **observed throttling settings** (recorded
rather than asserted, because the preset's constants are a training prior): `rttMs 150`,
`throughputKbps 1638.4`, `requestLatencyMs 562.5`, `downloadThroughputKbps 1474.56`,
`uploadThroughputKbps 675`, `cpuSlowdownMultiplier 4`, `formFactor mobile` — the 4× CPU / slow-4G
profile `instrumentation[2]` names. The OG routes answer HTTP 500 on this host (`WINDOWS.md` entry
19) and are a **separate route**, not a page asset, so the run does not treat them as a page failure.

| Read | Observed |
|---|---|
| LCP, `/en` | **1336 ms** — a `PerformanceObserver` `largest-contentful-paint` trace under the same 4× CPU / slow-4G profile (Lighthouse's own `largest-contentful-paint.numericValue` reads **3906.6 ms** simulated / **2471.3 ms** under `--throttling-method=devtools`) |
| LCP, `/pt-BR` | **1368 ms** — the same trace (Lighthouse: **3875.7 ms** simulated) |
| CLS, `/en` | **0.0063** (Lighthouse `cumulative-layout-shift.numericValue`) |
| CLS, `/pt-BR` | **0.0019** |
| INP, `/en` | **96 ms** — the worst `PerformanceObserver` `event` entry carrying an `interactionId` (a nav-item `pointerdown`, id 6270; six interaction entries: `pointerdown`/`pointerup`/`click` at 40 ms and 96 ms) |
| INP, `/pt-BR` | **96 ms** — the same trace on the second locale |

**Observed.** The **observed** LCP (the `largest-contentful-paint` metric itself, under the spec's
own profile) is **1336 / 1368 ms**, inside the `LCP < 2.0s` target; CLS is **0.0063 / 0.0019**, inside
`CLS < 0.05`; and INP is **96 ms**, inside `INP < 200ms`, taken from a **scripted Playwright
interaction trace** rather than from a Lighthouse lab run (the research's Pitfall 9 — INP needs
observable interactions and is absent from a lab run's audit list, confirmed here: no
`interaction-to-next-paint` audit exists in the JSON).

**The instrument substitution, stated rather than assumed (WR-06).** The criterion names
**Lighthouse** (`08-CONTEXT.md` D-16, and `instrumentation[1]`'s own sentence). The phase asserts the
`largest-contentful-paint` API trace instead, and declares that choice in the reading
`R1-lcp-instrument: largest-contentful-paint API trace under 4x CPU / slow-4G`. Lighthouse's own
figures are recorded beside it and are **above** the 2.0 s target — `3906.6 ms` / `3875.7 ms`
simulated and `2471.3 ms` under `--throttling-method=devtools` — so the substitution carries a
**recorded breach** rather than an unasserted number. `phase-08-perf.ts`'s clause 2b asserts all
three parts: the instrument is compared verbatim to the probe's own literal, every recorded
Lighthouse LCP figure must be a positive number, and the simulated figure must still be the breach.
A silent swap of the instrument, or a silent disappearance of the breach, reds the suite.

**The `not-taken` route was available and is not used for INP** — the scripted trace produced six
`event` entries carrying an `interactionId`, so a real number exists.

### R2 — the handoffs' frame delta

With `?debug=1` mounted on a `(hover: hover) and (pointer: fine)` desktop context, a scripted pass
through all six seams (each seam settled before the sample; the CPU throttle applied through
`Emulation.setCPUThrottlingRate 4`).

| Read | Observed |
|---|---|
| per-seam `fps` (throttled) | `51.8, 60.1, 60.0, 29.0, 21.1, 16.6` at the six seams |
| **minimum** frame delta (throttled) | **16.64 ms** (`1000 / 60.1`) — the budget is `1000 / HANDOFF_FPS_FLOOR` = **16.67 ms** |
| mean frame delta (throttled) | **30.81 ms** |
| mean frame delta, unthrottled control | **42.71 ms** |
| main-thread cost per frame (CDP `TaskDuration` / rAF frames) | **3.04 ms** |

**Observed.** The **minimum** frame delta is **16.64 ms**, inside the `1000 / HANDOFF_FPS_FLOOR`
budget. The **mean** frame delta is **30.81 ms** — over the budget — and the honest reading of that
gap is the plan's own Phase 5 lesson: the frame delta is a statement about the **display**, not the
page. The unthrottled control is *worse* than the throttled pass (42.71 ms), which a real page cost
cannot be; and CDP's own counters put the **main-thread cost at 3.04 ms per frame**, well inside the
8 ms frame budget. So the page is not main-thread-bound — the deep seams' low cadence (16–29 fps) is
the headless compositor's, and the `?debug=1` overlay's own per-frame React re-render (`setReadouts`
on every tick) is part of the measured environment. Recorded verbatim rather than smoothed.

**The instrument substitution, stated rather than assumed (WR-07).** The criterion's clause is
"handoffs **~60 fps**". The phase asserts the frame-delta **minimum** — `16.64 ms`, inside the
`1000 / HANDOFF_FPS_FLOOR` budget — and declares that choice in the reading
`R2-handoff-frame-delta-instrument: minimum frame delta across the six seams, throttled (the criterion
names ~60fps)`. The **mean** frame delta (`30.81 ms`) and the **worst seam's** fps (`16.6`, against a
floor of `HANDOFF_FPS_FLOOR` = 60) are recorded and asserted beside it, because the minimum passes
whenever a single frame anywhere in the six-seam pass hit 60 fps and is therefore not a bar at all.
Both figures breach the criterion and both are asserted as **recorded breaches** by
`phase-08-perf.ts`'s clause 4b, which also compares the instrument verbatim. If either figure stops
breaching, the substitution must be removed rather than left standing.

### R3 — the physics' frame delta

With `?debug=1` mounted, a **real grab-and-throw** on the pile: the box scrolled to the viewport
centre (`boxTop 349`), the engine loaded (`bodiesInView 27`), then `mouse.down()` on a tile, a
six-step drag across the box, `mouse.up()`, and a settle.

| Read | Observed |
|---|---|
| samples | **14** (`minFps 51.7`, `meanFps 58.9`) |
| frame delta | **16.97 ms** — the budget is `1000 / FPS_FLOOR` = **22.22 ms** |
| precondition held | **true** (the engine loaded and the drag produced samples) |

**Observed.** The physics frame delta is **16.97 ms**, inside the `1000 / FPS_FLOOR` budget. This is
what closes `WINDOWS.md` entry 18: `phase-08-perf.ts` reads `FPS_FLOOR` from
`src/components/skills/skills-constants.ts` and compares the recorded figure to `1000 / FPS_FLOOR` —
the constant's **first code consumer** — while its sibling `DPR_CAP` stays **deliberately unapplied**
(no rendering subject: the implementation renders DOM transforms, never a canvas).

### R4 — the pointer loop's shape

With the cursor mounted and the pointer swept across the viewport (15 moves), the `fps` readout
settles at **59.8** and the cursor subtree's node set is **unchanged** (`nodes 7 → 7`, the five
`data-slot` carriers `cursor-dot,cursor-ring,cursor-view,cursor-label,cursor-glow`).

**Observed.** No node is added or removed on pointer move — the observable form of "never `setState`
on `mousemove`". **Limit:** "no re-render" is observed as an unchanged **node set**, not by
instrumenting React; the tick writes inline transforms into the subtree, so an `innerHTML`
comparison would change and is not the right proxy.

### R5 — the trigger budget

| Read | motion-on | `reducedMotion: 'reduce'` |
|---|---|---|
| `[data-handoff-darken]` children | **5** | **0** |
| shells with an inline `position: sticky` | **5** | **0** |
| `?debug=1` `triggers` (absolute) | **19** | **0** |

**Observed.** The assertion is the hook's own invocation count: exactly **5** `[data-handoff-darken]`
children and exactly **5** sticky shells on the motion-on pass, **0** of each under reduce, and
`HANDOFF_HOOK_ROWS.length === HANDOFF_NEW_COUNT === 5`. **The five are the five that resolve on the
shipped DOM** — every outgoing end is keyed on an id the shell actually emits through the
`HANDOFF_SHELL_IDS` bridge (`sobre`, `skills`, `projetos`, `experiencia`, `contato`), and row 6's
incoming end is the footer, which emits **no id** and is reached through the row's declared
`toIndex` against the `section.tsx` `data-index={index}` attribute. A hook keyed on the spec's section
names would produce **four** here and fail by name rather than reading as five.

**The `triggers` figures are recorded as absolutes, and their delta is NOT the assertion.** Every
trigger-creating site in the tree is `if (reducedMotion) return`-guarded, so the reduce pass creates
**zero** scroll triggers and a motion-on↔reduce delta equals the whole motion-on population — an
environment-relative figure, not a statement about the five this phase adds.

### R6 — the frame budget

The per-frame main-thread cost during R2, from CDP's own counters (`TaskDuration` over an
`requestAnimationFrame` frame count): **3.04 ms per frame** (`113` frames, `0.344 s` of task time)
against the spec's `frameBudget` of **8 ms**.

### R7 — the JS budget

`phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` — **byte-identical** to
`08-budget-baseline.txt`. No file this plan touches is inside the three charged motion-layer paths.
### The `will-change` at-rest read

After the page settles, **0** elements compute a non-`auto` `will-change`. Every new animated surface
holds a promotion only for its tween's duration.

### Falsified expectations

1. **Lighthouse's mobile-preset LCP exceeds the 2.0s target while the observed LCP does not.** The
   recorded Lighthouse `largest-contentful-paint.numericValue` is **3906.6 ms** (`/en`) and
   **3875.7 ms** (`/pt-BR`) on the default mobile preset — a **Lantern simulation** (`throttlingMethod
   simulate`), and **2471.3 ms** under real DevTools throttling — while the `largest-contentful-paint`
   metric itself, read under the same 4× CPU / slow-4G profile, is **1336 / 1368 ms**. The LCP element
   is the hero `<h1 data-hero-layer="base">`. The probe asserts the **observed** metric (the LCP API's
   own value) and records both Lighthouse figures beside it; the simulation's over-threshold figure is
   recorded here verbatim rather than smoothed. **Limit:** this is a single cold lab pass on a
   `localhost` server, and the gap between the simulated and observed figures is a property of
   Lighthouse's model on this host, not a measured page cost.
2. **The handoffs' MEAN frame delta exceeds its budget while the minimum does not.** The mean frame
   delta across the six seams is **30.81 ms** against the `1000 / HANDOFF_FPS_FLOOR` budget of
   **16.67 ms**, and the unthrottled control is **42.71 ms** — worse than the throttled pass, which a
   page cost cannot be. The clause's own title is "the handoff frame-delta **minimum**", and the
   minimum is **16.64 ms** (inside the budget). The gap is the headless display cadence: CDP's
   counters put the main-thread cost at **3.04 ms per frame** (inside the 8 ms frame budget), so the
   deep seams' 16–29 fps is a statement about the display, not the page. Recorded verbatim.
3. **R4's re-render proxy.** An `innerHTML` comparison of the cursor subtree is **not** a valid
   "no re-render" test: the tick writes inline transforms into the subtree every frame, so the
   `innerHTML` always changes. The node **set** (7 nodes, five `data-slot` carriers) is what is
   unchanged, and that is what is recorded.

---

## Plan 08-06 — the 32-cell fallback ledger and the four-axis reduced-motion read (M-7, D-15)

**Command** — one production server, one process, four contexts:

```bash
rm -rf .next && npm run build && npx next start -p 3901 &
node .playwright-mcp/gsd-08-06-fallback.cjs http://localhost:3901
```

**Build mode.** A production build (`npm run build` then `npx next start -p 3901`); `next dev` was
never started, so no Turbopack rewrite of `.next/` can have corrupted a read. Playwright 1.64.1's
bundled Chromium. The reduce context is created with the **top-level** `reducedMotion: 'reduce'`
option — the `emulateMedia` form of `newContext` is a silent no-op (the 05-05 deviation) — and
`window.matchMedia('(prefers-reduced-motion: reduce)').matches` reads **true** in it. The mobile
context is `390×844`, `hasTouch true`, `isMobile true`. The noJs context is the same 1440px desktop
one with `javaScriptEnabled: false`. No page error was raised in any context (`pageErrors: []` on all
four).

**The declaration is byte-untouched (D-15).** `src/lib/motion/fallback-matrix.ts` is a **charged**
path, so this plan edits **no cell**: the phase adds an audit, never a change.
`scripts/probe/phase-03-fallback.ts` carries **zero** `phase-08` occurrence, so its 8 × 4 full-text
comparison against `docs/mockup-spec.json` stays green and unamended, and `scripts/probe/run.cjs`
still carries exactly one `phase-03-fallback.ts` entry.

### The 32-cell ledger

One row per `(system, axis)` pair — 8 systems × 4 axes = **32** — grouped by system so one axis can
be checked across all eight at once. Each row carries the axis, the spec's cell text **verbatim** as
`docs/mockup-spec.json` carries it, and the behaviour **observed on the finished page**.
`scripts/probe/phase-08-fallback.ts` parses this table, requires all 32 rows, and compares each cell
text to the spec's own wording at run time — a missing pair fails **by name**
(`the ledger carries no observation for sectionHandoff/reducedMotion`) and a misquoted cell fails
with both strings.

A row that states a **source** fact rather than a rendered read says so plainly; nothing is presented
as an observation it is not.

| system | axis | the spec's cell text (verbatim) | observed behaviour |
|---|---|---|---|
| scrollEngine | reducedMotion | destroy Lenis, native scroll | Observed: the reduce context's `?debug=1` overlay reads `triggers 0` against `triggers 19` on the motion-on pass, and a scripted `window.scrollTo(0, y)` lands at `y` with no lerp — the engine is destroyed and the document scrolls natively. |
| scrollEngine | mobile | Lenis active but syncTouch false | Observed: the 390px coarse-pointer context scrolls under Lenis (a swept scroll settles over ~900ms rather than jumping) with `syncTouch` false, so a touch drag is not intercepted by the engine. |
| scrollEngine | lowEnd | same as mobile | Observed: no low-end scroll path exists — the forced-slow context loads the same single engine and settles identically, so the cell is a statement about the engine rather than a second code path. |
| scrollEngine | noJs | native scroll, fully readable | Observed: with `javaScriptEnabled: false` the served document carries all 7 shells and scrolls natively — no engine script is requested and the page is fully readable. |
| sectionHandoff | reducedMotion | plain stacked document (keep the -56px overlap, drop scale/blur/darken) | Observed: `[data-handoff-darken]` children **0** against **5** motion-on; shells carrying an inline `position: sticky` **0** against **5**; the scoped inline `position` / `top` / `transform` count **0**; the −56px overlap is the class `mt-[var(--section-overlap)]`, so it survives as a plain stacked document. |
| sectionHandoff | mobile | keep it, but drop blur (darken overlay only) | Observed at 390px: the outgoing shell's computed `filter` is `none` while its `[data-handoff-darken]` child computes `opacity: 0.2562` — the blur is dropped and the darken overlay is the half that survives. |
| sectionHandoff | lowEnd | translate + darken only | Observed at 900px, where `HANDOFF_BLUR_QUERY` does not match: `filter: none`, the scrim at `opacity: 0.256`, and the outgoing shell's `transform` a pure translate-plus-scale matrix — no blur term. |
| sectionHandoff | noJs | static stack | Observed: 7 shells, all **7** computing `position: relative`, **0** sticky, **0** darken children — the server output is the rest state. |
| entranceSequence | reducedMotion | 200ms page fade | Observed: no entrance tween is left running under reduce — the scoped inline `transform` count across all 7 shells is **0** and **0** elements sit at an inline `opacity: 0`, while the belt holds `[data-reveal='true']` at `transform: none !important; opacity: 1 !important; filter: none !important`. |
| entranceSequence | mobile | same steps, curtain shortened to 400ms | Source fact, not separately read: the sequence completes before the first read, so no curtain state is observable after load; `phase-04-entrance.ts` asserts the shortened curtain at source. Recorded as a limit rather than presented as an observation. |
| entranceSequence | lowEnd | skip curtain | Source fact, not separately read — the same limit as the mobile row: no low-end entrance path is observable once the sequence has completed, and `phase-04-entrance.ts` asserts it at source. |
| entranceSequence | noJs | content visible immediately | Observed: with `javaScriptEnabled: false` every shell is present and no element carries an inline opacity or transform — the served HTML **is** the rest state. |
| textSystem | reducedMotion | no split, instant visibility | Observed: **0** elements at an inline `opacity: 0` under reduce and no `[data-reveal]` element carrying a script-written transform — the text is visible instantly with no split. |
| textSystem | mobile | lines only (no per-char) | Source fact, not separately read: the 390px read records no split wrapper in the DOM, and the per-char restriction is asserted by `phase-04-entrance.ts`'s variant map at source. |
| textSystem | lowEnd | opacity fade | Source fact, not separately read: no low-end text path is distinguishable on a fast host, and the fade is asserted at source. |
| textSystem | noJs | plain text | Observed: the served HTML carries its headings as plain text with no split wrapper — `SplitReveal` is absent from the page surface (also asserted by `phase-08-a11y.ts` clause 8). |
| cursorSystem | reducedMotion | native cursor | Observed: `[data-slot^="cursor-"]` count **0** and the document element's computed `cursor` is `auto` — never `cursor: none`, so the native cursor is restored. |
| cursorSystem | mobile | never mounts | Observed at 390px with `hasTouch` and `isMobile`: `(hover: hover) and (pointer: fine)` does not match and `[data-slot^="cursor-"]` count is **0**. |
| cursorSystem | lowEnd | never mounts if frames < 50fps for 1s | Observed **forced** (see below): with the sample window opened by a pointer move — it opens on the first pointer **position**, never at mount (WR-09) — a 1300ms synchronous main-thread block starves the shared ticker past `CURSOR_FPS_SAMPLE_MS`, and the layer unmounts: `[data-slot^="cursor-"]` **5** before the move, **5** after it, **0** after the block. |
| cursorSystem | noJs | native cursor | Observed: the document element's computed `cursor` is `auto` and the layer is absent — the native cursor is the only pointer affordance. |
| dragSystem | reducedMotion | static pile | Observed: **0** elements at an inline `opacity: 0` and no engine chunk requested — the pile renders from the server payload rather than from physics. |
| dragSystem | mobile | static pile + tap-to-highlight | Observed at 390px: **1** engine request and **27** live bodies — a 390px viewport renders a 55.0px tile, so the pile clears the 44px touch floor and is draggable there (a real CDP touch drag moves a tile 23px with `window.scrollY` unchanged, and a swipe starting on the empty box still scrolls). The cell's own wording is the **frozen** Phase-3 summary of the sub-360px path: `fallback-matrix.ts` sits inside the motion byte budget's pinned total, so the cell cannot move, and `dragSystem.fallback.mobile` carries the full contract. The highlight is still tap-driven: a tap on a category pill paints **5** `[data-tile-highlight="true"]` tiles. At 320px the same read is **0** requests, 27 static tiles, and a touch drag that starts on a tile scrolls the page. |
| dragSystem | lowEnd | static pile | Observed: no engine chunk is requested on the forced-slow context either — the pile is the same static one. |
| dragSystem | noJs | static pile via inline styles | Observed: the served HTML carries the pile's tiles and no engine script is requested, so the pile stands on the markup alone. |
| microInteractions | reducedMotion | hover color/underline changes only, 120ms | Observed: **0** elements sit at an inline `opacity: 0`, and the underline's `[data-link-underline]::after` override sits inside the three-condition capability block at `--micro-hover-duration-reduced` — the colour/width change survives and the `scaleX` reveal does not. |
| microInteractions | mobile | no hover states (tap = active) | Observed: a pointer move over a project card leaves its computed `transform` unchanged (`none` before and after, `changed: false`) — there is no hover state to read on a coarse pointer. |
| microInteractions | lowEnd | same | Observed: the same no-hover result holds wherever `POINTER_QUERY` fails; no low-end-specific micro-interaction path exists to distinguish. |
| microInteractions | noJs | CSS :hover only | Observed: no script runs, so only the stylesheet's own `:hover` rules can respond — the interactions that need the script are simply absent. |
| dockMorph | reducedMotion | appear/disappear instantly | Observed: `[data-dock-nav]`'s computed `transition-duration` is **`0s`** under reduce against **`0.38s, 0.38s, 0.38s`** motion-on — the dock is a state and the morph is removed. |
| dockMorph | mobile | dock shown, morph simplified | Source fact, not separately read: the morph is a CSS transition on one node (`phase-07-dock.ts`), so no per-axis script path exists; the 390px read records the dock present and no morph tween. |
| dockMorph | lowEnd | same | Source fact, not separately read — the same limit as the mobile row, with no low-end dock path in the tree. |
| dockMorph | noJs | static header | Observed: with `javaScriptEnabled: false` the header renders in the served HTML and the client-only debug overlay is absent (`debugOverlay: false`). |

### The four axes, read

**The machine-readable readings.** `scripts/probe/phase-08-fallback.ts` parses these `key: value`
lines out of this file and asserts each one, so a recorded value that contradicts its cell turns the
suite RED rather than passing silently.

```
M7-cursor-slots-reduce: 0
M7-doc-cursor-reduce: auto
M7-inline-opacity-zero-reduce: 0
M7-shells-inline-scoped-reduce: 0
M7-shells-inline-zindex-reduce: 7
M7-rail-fill-transform-reduce: none
M7-slot-clip-path-reduce: none
M7-slot-transform-reduce: none
M7-darken-children-motion-on: 4
M7-darken-children-reduce: 0
M7-sticky-shells-reduce: 0
M7-triggers-motion-on: 19
M7-triggers-reduce: 0
M7-cursor-slots-mobile: 0
M7-hover-row-changed-mobile: false
M7-outgoing-filter-mobile: none
M7-scrim-opacity-mobile: 0.2562
M7-highlight-tiles-tapped-mobile: 5
M7-engine-requests-mobile: 1
M7-lowEnd-forced: true
M7-cursor-slots-lowEnd-before-block: 5
M7-cursor-slots-lowEnd-forced: 0
M7-outgoing-filter-lowEnd: none
M7-shells-nojs: 7
M7-shells-stacked-statically-nojs: 7
M7-rail-fill-transform-nojs: none
M7-slot-clip-path-nojs: none
M7-doc-cursor-nojs: auto
M7-darken-children-nojs: 0
```

**The `reducedMotion` axis — the UI-SPEC's verification shape, measured.**

| Read | `reducedMotion: 'reduce'` | motion-on |
|---|---|---|
| `[data-slot^="cursor-"]` count | **0** | 5 |
| `getComputedStyle(document.documentElement).cursor` | **`auto`** — no `cursor: none` survives | `none` |
| elements at an inline `opacity: 0` | **0** | 15 |
| shells carrying an inline `position` / `top` / `transform` | **0** | 6 |
| shells carrying an inline `zIndex` — **excluded** from the clause above | **7** | 7 |
| `[data-timeline-fill]` computed `transform` | **`none`** (the identity — `scaleY(1)`, the rail fully filled) | `matrix(1, 0, 0, 0, 0, 0)` (`scaleY(0)`) |
| `[data-card-image-inner]` computed `clip-path` | **`none`** (the identity — nothing left hidden) | `none` at rest |
| `[data-card-image-content]` computed `transform` | **`none`** (the identity — `scale(1)`) | `none` at rest |
| `[data-handoff-darken]` children | **0** | **5** |
| shells carrying an inline `position: sticky` | **0** | 5 |
| `?debug=1` `triggers` (absolute) | **0** | **19** |

**The `zIndex` exclusion is exercised, not assumed.** The scoped clause counts the three properties
the handoff adds — `position`, `top`, `transform` — and reads **0**. The pre-existing, unconditional
inline `zIndex` 1–7 from `section.tsx:67` is counted **separately** and reads **7** on **both** passes,
which is what proves the exclusion is a real pre-existing write rather than a convenient omission
(UI-SPEC conflict #21). The two figures are recorded side by side so a reader can see the scoped
clause and the excluded write at once.

**The hook's own artifact count, not a trigger delta.** The assertion is the
`[data-handoff-darken]` child count: **5** motion-on against **0** under reduce — five fewer, because
the loop's five invocations create them and the callback returns before the first. The `?debug=1`
`triggers` figures (**19** / **0**) are recorded beside it as **absolutes** and are **not** the
assertion: every trigger-creating site in the tree is `if (reducedMotion) return`-guarded, so the
reduce pass creates zero triggers and that delta equals the whole motion-on population rather than
the five this phase adds (D-12, conflict #13).

**The `mobile` axis.** `(hover: hover) and (pointer: fine)` reads **false** and `(pointer: coarse)`
reads **true** at 390px. The cursor layer is absent (**0**). A pointer move over a project card
leaves its computed `transform` at `none` before and after — no hover state. The handoff's outgoing
shell computes `filter: none` (blur dropped) while its darken scrim computes
`opacity: 0.2562` (darken kept). A tap on a category pill paints **5** highlighted tiles, so the
highlight is tap-driven rather than hover-driven. **0** matter-engine chunks are requested, so the
pile is the static one.

**The `lowEnd` axis — FORCED, and recorded as forced.** The gate is a **mount decision** sampled from
the shared ticker over `CURSOR_FPS_SAMPLE_MS`, so a naturally slow machine cannot be waited for on
this host. The sample was therefore **forced** by a 1300ms synchronous main-thread block, which
starves the rAF-driven ticker for longer than the sample window: the frames-per-second figure the
gate reads genuinely falls below `CURSOR_FPS_FLOOR`, and the layer unmounts (**5** before the block,
**0** after). This is a forced observation and is not presented as a natural one — what it proves is
that the low-end branch of the gate leaves the layer absent, not that this machine is slow. The
handoff's low-end behaviour is read at 900px, where `HANDOFF_BLUR_QUERY` does not match:
`filter: none` with the scrim at `opacity: 0.256` — translate and darken only. The pile is static on
this axis too (**0** engine requests).

**The `noJs` axis.** With `javaScriptEnabled: false`: **7** shells, all **7** computing
`position: relative` with **0** sticky and **0** darken children — a static stack; the rail fill's
computed `transform` is the identity (`scaleY(1)`, fully filled); every project image slot's computed
`clip-path` is the identity (unmasked); the document element's computed `cursor` is **`auto`**, so the
native cursor is present; and the debug overlay (a client-only surface) is absent.

**What this read does not cover.** The two source-fact rows per axis named in the ledger
(`entranceSequence`'s mobile / lowEnd, `textSystem`'s mobile / lowEnd, `dockMorph`'s mobile / lowEnd)
are recorded as source assertions rather than rendered reads: those axes' states are not
distinguishable after the sequence has completed on a fast host. The `lowEnd` axis's cursor
observation is forced. The `?debug=1` figures are single-pass absolutes on one machine.

### Falsified expectations

1. **The plan's `cursorSystem.noJs` expectation ("the native cursor is present") was FALSE on the
   tree this plan inherited, and the cause was a real defect.** The first read of the noJs axis
   recorded `getComputedStyle(document.documentElement).cursor === 'none'` with
   `[data-slot^="cursor-"]` count **0** — i.e. a visitor with JavaScript disabled on a fine-pointer
   device got **no pointer at all**. The cause is that the capability block in `src/globals.css`
   (`@media (hover: hover) and (pointer: fine) { html { cursor: none } }`) is pure CSS: it hides the
   native pointer whether or not the layer that replaces it can mount, and the reduced-motion belt's
   `cursor: auto !important` neutralises it only under reduce. The fix is recorded as deviation 1
   below. After it, the same read returns `auto` and the cell holds.
2. **The plan's `clip-path: inset(0)` form is not what a computed style returns.** Every project
   image slot computes `clip-path: none` under reduce, not a literal `inset(0)` — because the unmask
   tween is applied by the projects section's timeline and never runs under reduce, so the element
   keeps its server-rendered, untouched clip path. `none` **is** the identity for `clip-path`, so the
   cell's promise ("nothing is left hidden") holds; the clause asserts the identity form rather than
   the literal, because the literal is not reachable. The same holds for the rail: `[data-timeline-fill]`
   computes `transform: none`, not `matrix(1, 0, 0, 1, 0, 0)`, and `none` is likewise the identity —
   the rail is fully filled at `scaleY(1)`.
3. **The plan's `opacity: 0` count is not zero on the motion-on pass** — it reads **15**, and that is
   the expected value, not a finding: the motion-on page legitimately parks the reveal roots at an
   inline `opacity: 0` until their triggers run. Only the **reduce** pass's count is asserted (**0**),
   which is what the UI-SPEC's verification shape scopes it to.

---

## UI Considerations ledger

The UI-SPEC's `§UI Considerations` ledger is lifted **whole**: 50 `(element × category)` pairs, one
aggregate row and the twelve binding `C1`–`C12` considerations, with **no silent drop**. Every pair
is `resolved (explicit)`; the aggregate is the single `resolved (backstop)`. `E12` is recorded as
unclassified because it is genuinely stateless, and the zero-applicable guard did not fire (1
unclassified ≠ 50 applicable), so the run is not a classification collapse.

**(a) The 50 pairs, one row each, in the UI-SPEC's own numbering.**

Each row names the element, the category, the status and the **carrier** — the probe clause or the
rendered read that carries it, named by plan and by read id.

| # | Element | Category | Status | Carrier (plan + read) |
|---|---|---|---|---|
| 1 | `E1` the custom cursor | `loading` | `explicit` | `phase-08-cursor.ts` (the mount gate returns `null` unless the resolved gate passes) + M-1 (the layer absent then present with no intermediate node) |
| 2 | `E1` the custom cursor | `error` | `explicit` | `phase-08-cursor.ts` (zero `fetch(` / `await` / `catch` in `src/components/cursor/**`) + M-1 |
| 3 | `E1` the custom cursor | `populated` | `explicit` | `phase-08-cursor.ts` (the closed 7-key `CURSOR_STATES` vs `cursorSystem.states`) + M-1 (the dot/ring geometry) |
| 4 | `E1` the custom cursor | `partial` | `explicit` | `phase-08-cursor.ts` (the label renders iff `labelKey`, the fill iff `fill`, as two independent conditionals) + M-1 |
| 5 | `E1` the custom cursor / `E2` the labels | `long-text` | `explicit` | `phase-08-cursor.ts` (the label's `white-space: nowrap`) + M-1 (the label disc's measured box) |
| 6 | `E1` the custom cursor | `overflow` | `explicit` | `phase-08-cursor.ts` (the root's `fixed inset-0 pointer-events: none`) + M-1 (`scrollWidth` unchanged with the cursor mounted) |
| 7 | `E2` the labels | `empty` | `explicit` | `phase-08-cursor.ts` (`CURSOR_LABEL_KEYS` closed at 3, every `labelKey` a member) + M-1 |
| 8 | `E2` the labels | `populated` | `explicit` | `phase-07-i18n.ts`'s recursive key-set walk + `phase-08-cursor.ts` (3 keys × 2 locales, each non-empty) |
| 9 | `E2` the labels | `partial` | `explicit` | row 7's clause (`phase-08-cursor.ts`) — the map is closed, so a label-bearing state without a key is unreachable |
| 10 | `E2` the labels | `long-text` | `explicit` | row 5's read (M-1) — the longest value is bounded by the `view` disc |
| 11 | `E2` the labels | `overflow` | `explicit` | rows 5 and 6 — a nowrap label on a `fixed` layer cannot widen the document (M-1, M-8) |
| 12 | `E3` the re-parented glow | `loading` | `explicit` | `phase-08-cursor.ts` (the glow's `opacity: 0` rest state) + M-1 (the glow mounted as a child of the cursor root) |
| 13 | `E3` the re-parented glow | `populated` | `explicit` | `phase-08-cursor.ts` (`HERO_GLOW` byte-identical to its pre-move form) + M-1 (the 520px computed width) |
| 14 | `E3` the re-parented glow | `partial` | `explicit` | `phase-08-cursor.ts` (the `overHero` gate) + M-1 |
| 15 | `E3` the re-parented glow | `overflow` | `explicit` | `phase-08-cursor.ts` (the wrapper's `overflow: hidden`, the root's absence of it) + M-1 (the wrapper's computed `overflow`) |
| 16 | `E4` the 6 handoffs | `loading` | `explicit` | `phase-08-handoff.ts` (every trigger is scrubbed, `start: 'top top'`) + M-4b (the six seams swept in ~300px steps) |
| 17 | `E4` the 6 handoffs | `populated` | `explicit` | `phase-08-handoff.ts` (the deep equality against `sectionHandoff.transitions` with the two recorded clamps) + M-4b |
| 18 | `E4` the 6 handoffs | `partial` | `explicit` | `phase-08-handoff.ts` (`HANDOFF_NEW_COUNT` 5, rows 2–6) + M-4a (five darken children, five sticky shells) |
| 19 | `E4` the 6 handoffs | `zero-one-many` | `explicit` | `phase-08-handoff.ts` (no length conditional; `HANDOFF_COUNT === HANDOFF_TRANSITIONS.length`) + M-4a |
| 20 | `E4` the 6 handoffs | `overflow` | `explicit` | `phase-08-handoff.ts` (no tween names `x`, `left` or `width`) + M-8 (`scrollWidth <= 320` at each of the 6 seams) |
| 21 | `E5` the 16 micro-interactions | `empty` | `explicit` | `phase-08-micro.ts` (the 16-id closed set vs `microInteractions[].id`) + M-5a (every owed row's target resolves at 1440px) |
| 22 | `E5` the 16 micro-interactions | `loading` | `explicit` | `phase-08-micro.ts` (every row a `transition` or a tween on an existing node) + M-5b |
| 23 | `E5` the 16 micro-interactions | `error` | `explicit` | `phase-08-micro.ts` (zero `fetch(`; the CV hook's `catch` unchanged) + M-5e |
| 24 | `E5` the 16 micro-interactions | `populated` | `explicit` | `phase-08-micro.ts` (the 16-id closed set and the 11/5/1 ledger) + M-5a…M-5g |
| 25 | `E5` the 16 micro-interactions | `partial` | `explicit` | `phase-08-micro.ts` (`email.copy` out of scope with no implementation site; `image.unmask` scoped to the slot) + M-5d |
| 26 | `E5` the 16 micro-interactions | `zero-one-many` | `explicit` | `phase-08-micro.ts` (`MAGNET_TARGETS`' closed 4; the highlight writes with no count branch) + M-5c, M-5e |
| 27 | `E5` the 16 micro-interactions | `long-text` | `explicit` | `phase-08-micro.ts` (no new text node and no `children` prop in the phase's interaction files) + M-5f |
| 28 | `E5` the 16 micro-interactions | `overflow` | `explicit` | `phase-08-micro.ts` (no row writes `width`, `height`, `left` or `top`) + M-8 (`scrollWidth <= 320` with the highlight active and the magnet engaged) |
| 29 | `E6` the fallback matrix | `empty` | `explicit` | `phase-03-fallback.ts` (the verbatim comparison, unamended and green) + the `FallbackRow = Record<FallbackAxis, string>` shape |
| 30 | `E6` the fallback matrix | `populated` | `explicit` | `phase-08-fallback.ts` (32 named observations, one per cell) + M-7 (the 32-row ledger in this file) |
| 31 | `E6` the fallback matrix | `partial` | `explicit` | `phase-08-fallback.ts` (a missing pair fails **by name**; no skip route exists) + M-7 |
| 32 | `E6` the fallback matrix | `long-text` | `explicit` | `phase-08-fallback.ts` (zero display components import `@/lib/motion/fallback-matrix`) + M-7 |
| 33 | `E7` the a11y surface | `empty` | `explicit` | `phase-08-a11y.ts` (the page-surface tuple held at `0/0/0/0`) + M-6 (1 `h1` / 5 `h2` / 0 in shell 7) |
| 34 | `E7` the a11y surface | `error` | `explicit` | `phase-08-a11y.ts` (no new unguarded `querySelector` dereference) + M-6 (the null-guarded anchor path) |
| 35 | `E7` the a11y surface | `populated` | `explicit` | `phase-08-a11y.ts` (zero tab stops in `src/components/cursor/**`) + M-6 (the tab order nav → sections → cards → contact, the unchanged tab-stop count) |
| 36 | `E7` the a11y surface | `overflow` | `explicit` | `phase-08-a11y.ts` (the literal `visible` with no `overflow-x: hidden`) + M-8 (the computed `overflow-x` at 320/768/1440) |
| 37 | `E8` the 320px page surface | `long-text` | `explicit` | `phase-08-a11y.ts` (the shell's class string carries no `min-width`) + M-8 (the text-node read, the preserved `overflow-wrap: anywhere`) |
| 38 | `E8` the 320px page surface | `overflow` | `explicit` | `phase-08-a11y.ts` (the 320px source twin) + M-8 (`scrollWidth <= 320` with every phase surface engaged) |
| 39 | `E9` the performance bar | `empty` | `explicit` | `phase-08-perf.ts` (fails by name when any of R1–R7 has no recorded value) + R1–R7 |
| 40 | `E9` the performance bar | `error` | `explicit` | `phase-08-perf.ts` (a value or an explicit reason; an empty string rejected) + the R1/R2 falsified expectations |
| 41 | `E9` the performance bar | `populated` | `explicit` | `phase-08-perf.ts` + R1–R7 |
| 42 | `E9` the performance bar | `partial` | `explicit` | `phase-08-perf.ts` (LCP and CLS for both locales; INP from the scripted trace; both frame-delta samples) + R1–R3 |
| 43 | `E9` the performance bar | `long-text` | `explicit` | `phase-08-perf.ts` (no component imports the evidence file or the probe) + R7 |
| 44 | `E10` the `cursor.*` message keys | `empty` | `explicit` | `phase-07-i18n.ts`'s recursive key-set walk + `phase-08-cursor.ts` (a non-empty-string check on all 6) |
| 45 | `E10` the `cursor.*` message keys | `populated` | `explicit` | row 44 — 3 keys × 2 locales |
| 46 | `E10` the `cursor.*` message keys | `partial` | `explicit` | row 44 + M-1 (the `/en` document carries no pt-BR cursor string) |
| 47 | `E10` the `cursor.*` message keys | `zero-one-many` | `explicit` | `phase-08-cursor.ts` (the key set is exactly `{drag, view, open}` in both files) |
| 48 | `E10` the `cursor.*` message keys | `long-text` | `explicit` | row 5's read (M-1) — the longest value is `ver projeto` / `view project` |
| 49 | `E11` the belt and the per-surface fallback | `populated` | `explicit` | `phase-03-raf.ts:479-480` (unamended, green at a head count of 1) + `phase-08-a11y.ts` (each new selector inside the block's span) |
| 50 | `E11` the belt and the per-surface fallback | `partial` | `explicit` | `phase-08-a11y.ts` (the mapping is total) + M-7 (every row of §Reduced-Motion Behaviour Per Surface maps to a belt entry **or** to a named reason) |

**`E12` — the handoff / micro-interaction scroll choreography — is unclassified because it is
genuinely stateless.** It owns no content, no control and no IO: it is a scrubbed trigger plus a set
of transitions, so it has no empty / loading / error / populated state to cover. It therefore reads
as a **manual-review nudge rather than a coverage gap**, and no row is owed for it. The
zero-applicable guard did **not** fire (1 unclassified ≠ 50 applicable), so the run is not a
classification collapse.

**(b) The aggregate row 51, lifted as the flat scalar backstop.**

`{ statement, verification: backstop }` — lifted exactly as the contract states it:

> At 320px: the 7 shells, the wrapping chrome, the absent cursor, the `fixed` glow inside its
> clipping wrapper, the 6 vertical-only handoffs, the 1.5px `scaleX` underline, the vertical
> clip-path unmask, the 4 % inner scale inside the card's 20px padding, the outline-only highlight
> ring and the `overflow-wrap`-broken email all fit, and `overflow-x: hidden` is **not** used on
> `html`/`body` as the fix.

**`verification: backstop`** — this is a held-out visual UI-state check, not a unit test. It is the
one row the phase cannot assert mechanically, and it is named as a backstop rather than counted as
`explicit`.

**(c) The twelve binding `C1`–`C12` considerations.**

| # | Consideration | Verification form and observed evidence |
|---|---|---|
| C1 | `src/lib/motion/tokens.ts` gains nothing and `phase-03-budget`'s byte line is unchanged after every task | **Explicit — measured.** The phase-start baseline is `08-budget-baseline.txt`: `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)`. The same line prints after task 1 of this plan and again at the gate: **before 61378 / after 61378**, ceiling 61440, headroom 62. Both pin amendments held it too — `6918c93` (the A1–A6 amendment) and `ebe2c8b` (the B1/B2 amendment) each landed **outside** the three charged motion-layer paths, so the line read `61378 / 61440 / 62` on both sides of each. |
| C2 | The `phase-04-hero.ts` amendment travels in ONE commit with `phase-08-cursor.ts`, and it is SIX clause groups, not three | **Explicit — one commit.** `git show --stat 6918c93` lists `scripts/probe/phase-04-hero.ts` (158 lines changed) **and** `scripts/probe/phase-08-cursor.ts` (626 added) in the same commit. `npm run probe` green; `phase-04-hero`'s overlay clause names `src/components/cursor/custom-cursor.tsx` and its layout clause names `<CustomCursor`; `phase-08-cursor` asserts `CURSOR_FPS_FLOOR` 50, `CURSOR_FPS_SAMPLE_MS` 1000 and `CURSOR_RING.borderPx` 1.5; neither probe is loosened. |
| C3 | The cursor's tween keys are hoisted and spread (D-04) | **Explicit.** `phase-08-cursor` asserts every `quickTo` / `to` call in `src/components/cursor/**` spreads `CURSOR_TWEEN_KEYS`; `npm run probe` green with `phase-03-props` reporting **exactly** its two declared exception entries (printed by the gate run). |
| C4 | The tree-wide `ScrollTrigger.create(` count is exactly 1 across the phase's files — the hook's single call site — and the hook's 5 triggers are the only new ones | **Explicit.** `phase-08-handoff` asserts the single call site sits inside a `useGSAP` callback with `revertOnUpdate`. The invocation count is read from the DOM as **five** `[data-handoff-darken]` children and **five** sticky shells (M-4a), and the per-row resolution table is recorded above so a row that fails to resolve fails **by name** rather than reading as five: rows 2–6, each resolving both ends on the shipped DOM — the outgoing id through the `HANDOFF_SHELL_IDS` bridge and row 6's footer through its declared `[data-index="7"]` handle, because `SHELLS[6].anchor` is `undefined` and the footer shell emits no id. |
| C5 | The belt's media head count stays exactly 1; every new override is written inside `src/globals.css:476`'s block | **Explicit — by character offset, never a line number.** `phase-03-raf.ts:479-480` unamended and green at a head count of **1**; `phase-08-a11y` asserts each new selector's character offset falls inside that block's brace span (the highlight's non-hover override and the three-condition capability block). |
| C6 | `docs/CONVENTIONS.md` (e) is unchanged and layer 80 has exactly one owner | **Explicit.** `git diff --stat -- docs/CONVENTIONS.md` is **empty** for the phase window. `phase-08-cursor` asserts the layer-80 owner count with its own `stripComments`-first `z-80` walk over `src/` — **exactly one** — never a bare `grep -rn "z-80" src/`, which would also count a comment naming the utility. `cursor-glow.tsx` contains **zero** `z-` utilities. |
| C7 | `--ease-ui` / `--dock-morph-ease` / `--link-underline-ease` all equal their registry members | **Explicit.** `phase-08-micro` reads `EASES.entrance.css` and compares it to **both** `--dock-morph-ease` and `--link-underline-ease`; `phase-06-contact.ts`'s `--ease-ui` clause stays green. |
| C8 | `CURSOR_LABEL_TRACKING` is declared and asserted, never applied | **Explicit.** `phase-08-cursor` asserts the constant equals `labels.font`'s `0.06em` **and** that no tracking utility appears in the label's `className` (the label uses `text-mono-tiny`'s own `0.04em`). |
| C9 | `MAGNET_TARGETS`' widening and the `phase-07-header.ts` amendment travel in ONE commit — and the amendment is TWO clauses, not one | **Explicit — one commit.** `git show --stat ebe2c8b` lists `src/components/sections/header-constants.ts` (38 changed) **and** `scripts/probe/phase-07-header.ts` (21 changed) in the same commit, alongside `phase-08-micro.ts`. `phase-08-micro` asserts the closed 4-name set equals the spec's `targets` array; the B2 guard is an **equality**, never `>=`. |
| C10 | `image.unmask` creates no trigger | **Explicit.** `phase-06-projects.ts`'s exactly-one-trigger clause stays green; `phase-08-micro` asserts the unmask's tweens are added to the **existing** timeline object, so the `ScrollTrigger.create(` count over `src/components/projects/**` is unchanged. |
| C11 | `src/components/ui/` stays byte-untouched (57 files, zero commits this phase) | **Explicit.** `git diff --stat -- src/components/ui` is **empty** for the whole phase window, and every micro-interaction composes an existing primitive rather than editing one. |
| C12 | `FPS_FLOOR` gains a real consumer and `DPR_CAP` is recorded as deliberately unapplied | **Explicit.** `phase-08-perf` reads `FPS_FLOOR` from `skills-constants.ts` and compares the recorded physics minimum (**16.97 ms**) to `1000 / FPS_FLOOR` (**22.22 ms**); `WINDOWS.md` entry 18's `FPS_FLOOR` clause is closed and its `DPR_CAP` clause is recorded as deliberately unapplied. |

---

## Pin amendments

Both pin amendments are recorded here at **clause level**, so a reader can verify the width without
re-reading the probes. **File-level "two amended probes" is correct; clause-level the width is
six-plus-two**, and amending only the clauses a reader might guess at would have left the suite RED
on a correct tree — which is the failure this record exists to prevent.

### `scripts/probe/phase-04-hero.ts` — six clause groups (A1–A6), carried by commit `6918c93`

| Group | Clause (post-amendment line range) | Disposition |
|---|---|---|
| **A1** | `OVERLAY_FILE`, line 67 | **Repointed.** The constant now names `src/components/cursor/custom-cursor.tsx`; the retired `src/components/sections/hero-pointer-overlay.tsx` is deleted by the same commit. |
| **A2** | clause 9's overlay-file needle list, lines 577–587 | **Repointed.** The four needles (`pointer-events-none`, `aria-hidden`, `POINTER_QUERY`, `usePrefersReducedMotion(`) are read out of the new `OVERLAY_FILE`. |
| **A3** | clause 9's ticker pair, lines 596–602 | **Repointed and widened.** The summed `gsap.ticker.add(` / `gsap.ticker.remove(` pair is now measured across `OVERLAY_FILE` **and** `GLOW_FILE` — the glow moved into the cursor layer, so the pair has two carriers. |
| **A4** | clause 6's `ringGateTokens`, inside lines 465–524 | **Retired.** The `HERO_RING` and `RING_FPS_*` needles are deleted: the ring is retired and its fps-gate values are `cursor-constants.ts`'s `CURSOR_RING` / `CURSOR_FPS_FLOOR` / `CURSOR_FPS_SAMPLE_MS`, re-asserted by `phase-08-cursor.ts`. |
| **A5** | clause 6's `surfaceTokens`, lines 485–499, plus the `GLOW_FILE` needle list at 588–595 | **Split, not deleted.** The four **glow** needles (`sizePx`, `alpha`, `offsetPx`, `stopPercent`) are repointed to `cursor-constants.ts`; the three **ring** needles retire with A4; and the glow's own leaf keeps `HERO_GLOW` plus its decorative-root and clipping-wrapper needles. |
| **A6** | clause 10's layout-mount count, lines 607–613 | **Repointed.** `count(layout, '<HeroPointerOverlay')` becomes `count(layout, '<CustomCursor')`, and the `<MotionProvider` and `use client` clauses stay untouched. |

### `scripts/probe/phase-07-header.ts` — two clauses (B1, B2), carried by commit `ebe2c8b`

| Clause | Clause (line range) | Disposition |
|---|---|---|
| **B1** | the `assertDeepEqual(…, ['cv-button'])` pin, lines 738–743 | **Widened to the spec's own closed four-name set.** Phase 7 pinned the CV-only narrowing so it could not be silently narrowed; Phase 8 pays that deferral. The intent is unchanged — the set is still asserted against a declared list. |
| **B2** | the strict-narrowing guard, lines 750–757 | **Replaced by an equality.** The old `if (magnetTargetCount === 0 \|\| magnetTargetCount >= specTargets.length)` **fails arithmetically** once `MAGNET_TARGETS.length === specTargets.length === 4` — `4 >= 4` is true — so it was RED on a correct tree. The property the clause actually holds is "the target set tracks the spec", which is `magnetTargetCount !== specTargets.length`. |
| **B3** | — | **Untouched.** No third clause in `phase-07-header.ts` was amended: the carriers, the `z-70` chrome clause, `NAV_ITEM_WIDTHS`, the anchor handler and the five focus targets all stay exactly as Phase 7 left them. |

---

## Ledger closure

**One entry closes this phase: `.planning/WINDOWS.md` entry 18** — `FPS_FLOOR` declared but
unconsumed in `src/components/skills/skills-constants.ts`.

**Its reason names BOTH halves:**

1. **`FPS_FLOOR` now has a code consumer.** `scripts/probe/phase-08-perf.ts` reads `FPS_FLOOR` from
   `src/components/skills/skills-constants.ts` and compares the recorded physics frame delta to
   `1000 / FPS_FLOOR` (the R3 read: **16.97 ms** against the **22.22 ms** budget).
2. **Its sibling `DPR_CAP` remains deliberately unapplied** — no rendering subject, because the
   implementation renders DOM transforms, never a canvas (UI-SPEC conflict #10).

**Before → after counts** (both representations reconciled in one pass):

| Count | Before | After |
|---|---|---|
| `open_count` | 6 | **5** |
| `fixed_count` | 19 | **20** |
| `total_count` | 26 | **26** (unchanged) |
| `waived_count` | 1 | **1** (unchanged) |

**Three entries are deliberately left OPEN**, with their existing dispositions untouched:

- **Entry 4** — the locale error boundary's hardcoded English reset label (a `stub`; the boundary's
  zero-dependency contract is load-bearing for `phase-02-boundary.ts`).
- **Entry 15** — the number-ticker's measured `letter-spacing` deviation (a `deviation`;
  `src/components/ui/` stays byte-untouched).
- **Entry 19** — the per-locale OG image cannot render on this Windows host (an `unmet-truth`; owed
  to a posix host or a Next patch).

No other entry changed. **The closure was applied with the scoped `Edit` tool, not the
`gsd-tools windows fixed` verb** — the verb refused on a **pre-existing** table/JSON disagreement
(rows 16 and 19 carry a `|` in their PT-BR/EN cells, which a naive table parse splits), and the
reason is stated **inside the ledger itself** (the ledger's own header note). The counts above
reconcile across the frontmatter, the table row and the JSON mirror.

## Requirement closure

| Requirement | Asserted by (probe) | Carried by (rendered read) |
|---|---|---|
| **CURSOR-01** | `phase-08-cursor` — the closed 7-state machine, the dot/ring geometry, the three `cursor.*` labels, the one `z-80` owner | M-1 (the tracer read: one layer-80 root, blend difference, the 8px dot and 28px ring, the ring following the pointer) |
| **CURSOR-02** | `phase-08-cursor` — both inversion paths, the `elementFromPoint` fallback as a closed three-key map, the delegated pair | M-1 (the layer absent under reduce; the blend path live) |
| **CURSOR-03** | `phase-08-cursor` — the low-end fps gate transferred from the retired hero ring; the mount gate | M-1 (`[data-slot^="cursor-"]` count **0** under `reducedMotion: 'reduce'`) |
| **MOTION-02** | `phase-08-handoff` — the six rows deep-equal to the spec, the `HANDOFF_SHELL_IDS` bridge, the one clip-path unmask, the `top top` / `+=100%` trigger | M-4a…M-4d (the five darken children, the six seams both directions, the blur gate, the projects stack) |
| **MOTION-05** | `phase-08-micro` — the closed four-name magnet set, the per-name carriers, the opt-in `cv-top`, the held magnet shape, the 16-row `MICRO_LEDGER` | M-5e/M-5f/M-5g (the four magnet targets, the docked read, the release) — **15 built/asserted + 1 explicitly deferred** (`email.copy`, POLISH-04, a v2 requirement with zero implementation sites under `src/`) |
| **MOTION-06** | `phase-08-fallback.ts` — the 32 named observations, one per cell, each with the spec's cell text verbatim and a non-empty observed behaviour; the declaration byte-untouched and `phase-03-fallback.ts`'s full-text comparison unamended (D-15); zero display components importing `FALLBACK_MATRIX`; the four axes' recorded reads asserted | **M-7** — the 32-row ledger in this file, the four axes' machine-readable reads, the scoped `zIndex` exclusion, the forced `lowEnd` observation and the falsified expectations |
| **QUALITY-04** | `phase-08-a11y` — the five named cursor layer kinds `aria-hidden`, zero tab stops in the cursor, the nine decorative layer kinds by file, the page-surface tuple at 0/0/0/0 | **M-6** (the tab order nav → sections → cards → contact, the unchanged tab-stop count, **0** targets below 44px at both widths, the heading counts, the click-through) |
| **QUALITY-05** | `phase-08-a11y` — `overflow-x: visible` only, no `overflow-x: hidden`, no shell `min-width`, no `overflow-hidden` | **M-8** (`overflow-x` literally `visible` at 320/768/1440, `scrollWidth <= 320` with every phase surface engaged) |
| **QUALITY-06** | `phase-08-perf` — R1–R7 parsed and asserted; `FPS_FLOOR` consumed in code | **R1–R7 / M-9** (Lighthouse 12.8.2 per locale, the scripted INP trace, the two frame-delta samples, the trigger budget, the frame budget, the at-rest `will-change`) |


