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

**What this read does not cover.** It does not observe the 7-state machine's per-state ring
scales, the label reveal, the `elementFromPoint` fallback (the blend path is the shipped default
and this browser supports it, so the fallback branch is not exercised), or the low-end fps gate's
failure branch. Those are asserted at source level by `phase-08-cursor.ts` and are named in
`08-VALIDATION.md` as the rows they belong to.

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
