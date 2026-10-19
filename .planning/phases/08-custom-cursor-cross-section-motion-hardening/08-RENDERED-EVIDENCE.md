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
