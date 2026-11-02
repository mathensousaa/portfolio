# Phase 5 — Rendered Evidence: every tab visible at rest, at 1440 and at 390

**Build:** production (`rm -rf .next` → `npm run build`), served at `http://localhost:4007`.
**Reader:** `scripts/probe/render-reads-folder.cjs` → `05-RENDERED-READS.json`.
**Viewports:** 1440 × 900 and 390 × 844, device scale factor 1.
**Browser:** the project's own `playwright` Chromium.

The command for every row is

```
npx next start -p 4007 &
READ_BASE=http://localhost:4007 node scripts/probe/render-reads-folder.cjs
READ_ONLY=1 node scripts/probe/render-reads-folder.cjs        # prints, writes nothing, exits 1 on a broken claim
```

Every number below is quoted out of `05-RENDERED-READS.json` or the printed summary of the `READ_ONLY`
run. The reader exits non-zero when a claim fails, so "the tab is missing" is a failure and never a
zero.

---

## 1. The folder at 1440 — the stack assembled

The reader walks the scroll until the last folder has arrived at its own sticky `top` (the last card
has no travel of its own: its bottom is the container's bottom in flow, so the assembled state is the
one scroll position where its top crosses its offset). At `scrollY 4592`:

| # | Card | Card box | Tab box | Body top | Next folder's top | Clearance under the tab | Arrow box | Band |
|---|------|----------|---------|----------|-------------------|-------------------------|-----------|------|
| 1 | 01 `01 Taskion` | `0 → 560`, left `72` | `0 → 60`, left `115.19`, width `202.31` | `60` | `130` | **70** | `72 → 120` | `130` |
| 2 | 02 `02 orcaAi` | `130 → 690` | `130 → 190`, width `178.44` | `190` | `260` | **70** | `202 → 250` | `130` |
| 3 | 03 `03 Wedhub` | `260 → 820` | `260 → 320`, width `214.33` | `320` | `390.23` | **70.23** | `332 → 380` | `130.23` |
| 4 | 04 `04 [NOME DO PROJETO]` | `390.23 → 950.23` | `390.23 → 450.23`, width `451.25` | `450.23` | — (front folder) | — | `462.23 → 510.23` | — |

- **Every tab is visible**: `tab.bottom ≤ nextCard.top` for the three folders that have a folder in
  front, with 70 / 70 / 70.23px to spare. The tab is not "not fully occluded" — it is clear.
- **The pinned composition is the shipped one**: `tops [0, 130, 260, 390.23]` with `top` reading
  `0px / 130px / 260px / 390px` and `z-index` `1 / 2 / 3 / 4`. The desktop offsets did not move.
- **The body is the tab's continuation**: `body.top == tab.bottom` on all four (0px gap).
- **The tab is inset and inside the card**: card left `72`, tab left `115.19` (43.19 = the card's
  `clamp(20px, 3vw, 48px)`); tab right `≤ 1368` on all four.
- **The arrow is on the card's surface and uncovered**: its bottom is `120 / 250 / 380` against the
  next folder's top `130 / 260 / 390.23` — 10px of clearance, which is what the body's 12px top
  padding was chosen for (12 + 48 = 60 ≤ the 70px of body the next folder leaves visible).

## 2. The folder at 390 — the mobile pile

At `scrollY 4499`, below `lg`, where the four folders park one tab height apart:

| # | Card | Card box | Tab box | Body top | Next folder's top | Clearance under the tab | Sticky `top` | Band |
|---|------|----------|---------|----------|-------------------|-------------------------|--------------|------|
| 1 | 01 | `88 → 712.94`, left `20` | `88 → 148`, left `40`, width `151.7` | `148` | `148` | **0** | `88px` | `60` |
| 2 | 02 | `148 → 708` | `148 → 208`, width `136.19` | `208` | `208` | **0** | `148px` | `60` |
| 3 | 03 | `208 → 768` | `208 → 268`, width `159.5` | `268` | `268.39` | **0.39** | `208px` | `60.39` |
| 4 | 04 | `268.39 → 828.39` | `268.39 → 328.39`, width `313.5` | `328.39` | — | — | `268px` | — |

- The mobile step **is** the tab's height (`88 → 148 → 208 → 268`), so the tabs are contiguous by
  construction: the clearance is 0 by design, and the read proves it is never negative. Folders 1–3
  show their tab and nothing else; the front folder shows 500px of body and ends at `828.39`, inside
  the 844px fold.
- The four mobile offsets the browser read are `88px / 148px / 208px / 268px` — the spec's
  `params.mobileOffsets`, and the first one is the value the folder did not move.

## 3. One link target, one affordance, no new tab stop

| # | Arrow element | Focusable nodes inside the card | `a[href]` inside the card |
|---|---------------|---------------------------------|---------------------------|
| 01 Taskion | `<a>` | `1` | `1` |
| 02 orcaAi | `<a>` | `1` | `1` |
| 03 Wedhub | `<a>` | `1` | `1` |
| 04 `[NOME DO PROJETO]` | `<span>` (the payload's `url` is `null`) | `0` | `0` |

The tab adds no focusable node: it is a `<div>` holding two `<p>`s, and `phase-folder.ts` asserts zero
`<a>`, `<button>`, `<h`, `tabIndex` and `href` in `project-card.tsx`. The count per card is the
shipped one — the arrow is the card's only target, and card 04 still renders the same ring as a
`<span>` with no `href` (A9).

## 4. The tab label's measured contrast

Computed from the painted colours: `getComputedStyle` → canvas → sRGB → WCAG relative luminance.
Both colours are opaque, so no compositing is involved.

| # | Variant surface (`oklch`, sRGB) | Label colour (`oklch`, sRGB) | Ratio | Floor |
|---|---------------------------------|------------------------------|-------|-------|
| 01 | `primary` cream `0.98611 0.03648 102.074` → `255,252,224` | ink `0.11492 0.00001 271.152` → `5,5,5` | **19.66:1** | ✓ |
| 02 | `green-deep` `0.36 0.07 157.6` → `21,72,46` | cream `255,252,224` | **10.13:1** | ✓ |
| 03 | `card` (dark) `0.216 0.006 56.043` → `28,25,23` | cream `255,252,224` | **16.87:1** | ✓ |
| 04 | `primary` cream `255,252,224` | `green-deep` `21,72,46` | **10.13:1** | ✓ |

**The two cream variants are 01 and 04** (`bg-primary`, the only surfaces that are cream): their tab
labels measure **19.66:1** (ink on cream) and **10.13:1** (green-deep on cream). Both are the shipped
title-on-surface pairs — the tab paints the variant's `title` on the variant's `surface`, so the
folder moves no colour. All four clear 4.5:1, so the 3:1 large-text allowance is not being leaned on.

## 5. The tokens, as the browser resolved them

```
tabHeight "60px"  bodyPaddingTop "12px"
mobileOffsets ["88px","148px","208px","268px"]  desktopOffsets ["0px","130px","260px","390px"]
```

The source probe asserts the same four mobile offsets against the spec and every step against the tab
height, so the browser read and the stylesheet cannot disagree without one of the two failing.

## 6. The RED baseline, recorded before the change

Taken on the shipped tree (the build that was serving on `localhost:3000` at the phase's start), with
`READ_ONLY=1` and the same reader, verbatim from its summary:

```
folder@1440 scrollY 4592 tops [0,130,260,390.23] focusables [1,1,1,0] links [1,1,1,0] 01 tab MISSING next 130 COVERED | 02 tab MISSING next 260 COVERED | 03 tab MISSING next 390.23 COVERED | 04 tab MISSING next — COVERED contrast 01 null:1 02 null:1 03 null:1 04 null:1
folder@390 scrollY 4613 tops [88,98,108,118.39] focusables [1,1,1,0] links [1,1,1,0] 01 tab MISSING next 98 COVERED | 02 tab MISSING next 108 COVERED | 03 tab MISSING next 118.39 COVERED | 04 tab MISSING next — COVERED contrast 01 null:1 02 null:1 03 null:1 04 null:1
✗ 67 claim(s) failed
```

It also records the two shipped compositions the phase had to preserve: `0 / 130 / 260 / 390.23` at
1440 (unchanged) and `88 / 98 / 108 / 118.39` at 390 (the 10px steps, which a 60px tab cannot live
under — the reason the mobile steps moved).
