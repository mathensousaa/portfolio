# Phase 5 — Verification: Folder-Tab Cards

**Verified:** 2026-11-02
**Build:** production, from `rm -rf .next` (the gate's own build then served at `:4007` for the rendered read)
**Status:** passed — 1/1 plan, 5/5 success criteria on measurement

## Success criteria

| # | Criterion (ROADMAP § Phase 5) | Evidence | Result |
|---|------------------------------|----------|--------|
| 1 | Every card renders a tab above its body, with the card's label inside it, and no card's tab is covered by the card in front at rest. | `05-RENDERED-EVIDENCE.md` §1: four tabs at `0→60 / 130→190 / 260→320 / 390.23→450.23`, each carrying its number and name, `body.top == tab.bottom` on all four; the clearance under each tab is **70 / 70 / 70.23px** against the folder in front. §2 repeats it at 390: `88→148 / 148→208 / 208→268 / 268.39→328.39`, clearance **0 / 0 / 0.39** (the mobile step *is* the tab height, so the tabs are contiguous by construction). The pre-change run of the same reader failed with `67 claim(s) failed`, every card `tab MISSING`. | **Pass** |
| 2 | The stack still pins and overlaps exactly as it does today (offsets, z-order, reduced-motion fallback intact). | §1: `tops [0, 130, 260, 390.23]`, computed `top` `0/130/260/390px`, `z-index 1/2/3/4`, `position: sticky` on all four — byte-identical to the shipped composition the RED run recorded. `phase-folder.ts` clause 3 holds `--project-card-offset-*`, `--projects-stack-height` and the spec's `params` together; clause 4 requires `sticky` + `TOP_CLASS[variant]` + `Z_CLASS[variant]` + `RESET_CLASS` + `HEIGHT_CLASS` on the root and the fill on neither; clause 8 pins the reset verbatim (`motion-reduce:static top-auto z-auto shadow-none`). `phase-06-projects.ts`'s geometry, z-ladder and trigger-budget clauses are untouched and green. | **Pass** |
| 3 | The four variants keep their surface, title and body contrast pairs, and the cream variants stay readable. | §4: measured from the painted colours — `19.66 / 10.13 / 16.87 / 10.13`. The two cream variants measure **19.66:1** (01, ink on cream) and **10.13:1** (04, green-deep on cream). The tab paints the variant's `surface` and labels it in the variant's `title`, so no pair moved; `phase-folder.ts` clause 5 asserts both surface carriers (the tab's `tokens.surface` once, the body's four `PROJECT_CARD_VARIANTS[n].surface`). | **Pass** |
| 4 | The card remains one link target with one visible affordance; no new focusable node is added. | §3: focusable nodes per card `[1, 1, 1, 0]`, `a[href]` per card `[1, 1, 1, 0]` — the arrow is the only target, and card 04's `url: null` still renders the same ring as a `<span>`. `phase-folder.ts` clause 7: zero `<a>`, `<button>`, `<h`, `tabIndex`, `href`, `onClick` in `project-card.tsx`, exactly one `<CardArrow`, mounted in the body. | **Pass** |
| 5 | The canonical gate is green, and the rendered read confirms the tab and the stack at 1440 and at 390. | § Gate below: `✓ all 42 probes passed`, byte line `61378 / 61440 / 62`. The rendered read wrote `05-RENDERED-READS.json` with `failures: []` at both widths. | **Pass** |

## Requirements

| Id | Delivered by | Proof |
|----|--------------|-------|
| `V12-FOLDER-01` | `cc80a7c` — the tab (`data-project-tab`) carrying the derived number and the name, the body under it (`data-project-card-body`) | `phase-folder.ts` clause 6 (the label between the two markers, the compact role, the truncation) and rendered §1/§2 (four tabs, four labels, each above its own body) |
| `V12-FOLDER-02` | `cc80a7c` — the desktop offsets held still, the four mobile offsets re-spaced to one tab height | `phase-folder.ts` clauses 2-4 and 8; rendered §1/§2 (the clearance under every tab, the pinned composition, the z ladder) |
| `V12-FOLDER-03` | `cc80a7c` — the surface/title pair reused for the tab, the body's image slot, pill row and one arrow untouched | rendered §3 (one target per card) and §4 (the measured contrast); `phase-06-projects.ts` clauses 4-6 and 10-11 still green |
| `V12-FOLDER-04` | `cc80a7c` + `src/globals.css` — one tab anatomy at both widths | rendered §1 at 1440 and §2 at 390: the same 60px tab box, the same inset, the same body-under-tab edge |

## Gate

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

```
✓ all 42 probes passed
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
phase-folder tabHeight 60 bodyPaddingTop 12px mobileOffsets ["88px","148px","208px","268px"] steps [60,60,60] desktopStep 130 offsets ["0px","130px","260px","390px"] surfaces tab:1 body:4 arrows 1 focusable 0 titleRole text-card-title-md radius 16px reset verbatim
```

The first build after `rm -rf .next` exited **0** — the known no-diagnostics flake did not fire. The
byte line is unchanged at `61378 / 61440 / 62`; `src/lib/motion/tokens.ts` was not opened, and no new
GSAP plugin, trigger or frame source was added (`phase-03-budget`'s `plugins ["ScrollTrigger","SplitText"] sites 1`
and `phase-03-raf.ts` are green).

The rendered read was re-run against the built server:

```
folder@1440 scrollY 4592 tops [0,130,260,390.23] focusables [1,1,1,0] links [1,1,1,0] 01 tab 0→60 next 130 clear | 02 tab 130→190 next 260 clear | 03 tab 260→320 next 390.23 clear | 04 tab 390.23→450.23 next — clear contrast 01 19.66:1 02 10.13:1 03 16.87:1 04 10.13:1
folder@390 scrollY 4499 tops [88,148,208,268.39] focusables [1,1,1,0] links [1,1,1,0] 01 tab 88→148 next 148 clear | 02 tab 148→208 next 208 clear | 03 tab 208→268 next 268.39 clear | 04 tab 268.39→328.39 next — clear contrast 01 19.66:1 02 10.13:1 03 16.87:1 04 10.13:1
```

## RED proof

Each break was made in turn, the probe compiled and run, and the file restored. The probe was run
directly (`node scripts/probe/run.cjs --run-probe <abs>/phase-folder.js folder`) so the failure is the
phase's own clause, not another probe's.

| Break | Probe output |
|-------|--------------|
| The tab's `data-project-tab` marker deleted | `FOLDER-FAIL src/components/projects/project-card.tsx carries no data-project-tab marker` |
| `--project-card-mobile-offset-2` moved by 1px (`208px` → `209px`) | `FOLDER-FAIL src/globals.css's --project-card-mobile-offset-2 is "209px", not the spec's mobileOffsets[2] "208px"` |
| `cardVariants({ variant })` added to the card **root** as well as the body | `FOLDER-FAIL src/components/projects/project-card.tsx's root carries the fill — the folder's paint belongs to the tab and the body, and a painted sticky box hides the notch` |
| The shipped tree, before any source change (the rendered reader) | `✗ 67 claim(s) failed`, every card `tab MISSING`, both widths (quoted in `05-RENDERED-EVIDENCE.md` §6) |

The clause set was also repaired twice by its own RED: a count of `PROJECT_CARD_SHADOW_CLASS` across
the file failed on the import line (now scoped to the root's opening tag), and a `PROJECT_CARD_BODY_CLASS`
check on the body tag failed because the class arrives through `cva(PROJECT_CARD_BODY_CLASS, …)`
(now asserted there). Neither relaxation weakens a claim: both are narrower than what they replaced.

## Probe clauses changed

| File | Change |
|------|--------|
| `scripts/probe/phase-folder.ts` | **New** (42nd probe, label `folder`, unique). Ten clause groups: the spec's `components.projectCard.tab` and `params.mobileOffsets` against the stylesheet; the mobile step equal to one tab height and `PROJECT_MOBILE_OFFSET_BASE`; the desktop offsets and container height held still; the stack's class set and the absence of the fill on the root; the body as the fill's owner (`cva(PROJECT_CARD_BODY_CLASS…)` + four `PROJECT_CARD_VARIANTS[n].surface`); the label between the tab and body markers in the compact role; the one-arrow/zero-control floor; the reset verbatim; the CSS-only leaf; the runner entry and the label's uniqueness. |
| `scripts/probe/run.cjs` | One **appended** entry (`phase-folder.ts`, label `folder`). No existing entry changed. |
| `scripts/probe/render-reads-folder.cjs` | **New** rendered reader. Its rest-state search and its arrow guard were tuned against the real geometry after the first run (see below); it existed, and failed, before the source changed. |
| `scripts/probe/phase-06-projects.ts` | **Unchanged.** Its geometry clause compares the CSS offsets to the spec's `offsets`, which did not move, so it still proves the stack's composition instead of re-deriving it. |
| `scripts/probe/phase-06-a11y.ts`, `phase-08-*` | **Unchanged** and green. |

### What replaced what, in the rendered reader

- The first version scrolled to a layout-derived target and backed off 2px; it landed 4px deep at 390
  and reported card 02 at `203.77` instead of `208`. **Replaced by** a bracketing walk plus a search
  for the *first reachable position where the last folder has arrived at its own offset* — the
  assembled state is a single scroll position, because the last card has no travel of its own.
- The arrow-visibility claim originally asserted `arrow.bottom ≤ nextCard.top` at both widths. At 390
  the mobile step is the tab height, so a folder shows its tab and no body at all — the claim was
  vacuous there and failed. **Replaced by** a guarded claim: the arrow must be inside the band
  *when the band shows body* (`nextCard.top − card.top > tab.height`), and the raw band and arrow
  boxes are recorded at both widths regardless. The desktop claim is unchanged and now has a measured
  10px of clearance.
