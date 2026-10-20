# Phase 4 — Gate Evidence

**Run:** 2026-10-20, from a **removed** build directory (`.next` deleted first), in the mandated order.
**Why the order is load-bearing:** the prerendered-document clauses read the built output, so the build
must exist before the suite runs; and `next build` type-checks `scripts/probe/**`, so the probe
program's own type check is a separate gate on the same sources.

## The chain

```
rm -rf .next
npx tsc --noEmit
npm run lint
npm run build
npx tsc -p tsconfig.probe.json
npm run probe
```

| # | Command | Exit | Evidence |
|---|---------|------|----------|
| 1 | `rm -rf .next` | 0 | the build directory was removed; nothing was reused |
| 2 | `npx tsc --noEmit` | 0 | no diagnostics |
| 3 | `npm run lint` | 0 | `✔ No ESLint warnings or errors` |
| 4 | `npm run build` | 0 | the route table compiled; `ƒ Middleware 43.3 kB`, `+ First Load JS shared by all 101 kB` |
| 5 | `npx tsc -p tsconfig.probe.json` | 0 | no diagnostics |
| 6 | `npm run probe` | 0 | `✓ all 37 probes passed` |

The chain exited `0` end to end on the first attempt in this run. (Earlier plans recorded a flaky first
build after `rm -rf .next` — a `next build` that exits 1 with no diagnostics and succeeds on an identical
retry. It did not reproduce here; the recorded result is the one that happened.)

## The pinned lines, read from the suite's own output

```
✓ all 37 probes passed
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
```

| Line | Value | Means |
|------|-------|-------|
| pass line | `✓ all 37 probes passed` | the suite is at 37 probes and every one is green |
| motion budget | `total 61378 ceiling 61440 headroom 62` | **unmoved** from the number Phase 3 and Phase 4's first three plans recorded, so no charged motion path was touched (D-08) |
| plugins | `["ScrollTrigger","SplitText"]` | no new plugin (D-09) |
| own files | `8` | `src/lib/motion/tokens.ts` gained nothing |

## The last lines of the output

```
phase-04-glass glass icons 6 capsule 1 progress 0 tooltip 1 divider 1 cv 1 surfaces 3
  recipe "blur(24px) saturate(1.8) brightness(1.06)" pillSurfaceRules 1 navBlocks 6
  dockedRules 11 capsuleSections 6 currentSites 2 magnify {"amplitude":0.35,"radiusPx":100,
  "liftPx":3,"smoothing":0.18} magnifyTicker 1 magnifyCallers 2 magnifyOverride after-morph
  ring "2px" inset 2 tooltipTriggers 2 decorative 2 anchorTargets 6 beltHeads 1
glass-ok
✓ all 37 probes passed
```

```
ƒ Middleware                             43.3 kB
○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)
```

## The rendered half

The suite is a source suite; three of this phase's eight criteria are properties of the painted page.
Those are measured separately, from the build this gate produced, and recorded with their command,
viewport and limits in `.planning/phases/04-glass-chrome/04-RENDERED-EVIDENCE.md`, with the readings
themselves in `.planning/phases/04-glass-chrome/04-RENDERED-READS.json`.

```
npx next start -p 4005
READ_BASE=http://localhost:4005 node scripts/probe/render-reads-04.cjs
→ rendered reads ok
```

## Reproducing it

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build \
  && npx tsc -p tsconfig.probe.json && npm run probe
npx next start -p 4005 &
node scripts/probe/render-reads-04.cjs
```

Both are deterministic from the committed sources: the suite reads files and the built output, and the
reader opens the page four times with no network access beyond `localhost` and writes one JSON file.
