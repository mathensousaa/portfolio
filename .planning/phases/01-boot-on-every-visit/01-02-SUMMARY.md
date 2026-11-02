---
phase: 1
plan: 02
subsystem: boot evidence
tags: [evidence, render-reads, verification]
requires: ["01-01"]
provides:
  - "a committed boot reader with five runs"
  - "01-RENDERED-READS.json"
  - "01-VERIFICATION.md"
affects:
  - scripts/probe/render-reads-boot.cjs
  - .planning/phases/01-boot-on-every-visit/01-RENDERED-READS.json
  - .planning/phases/01-boot-on-every-visit/01-VERIFICATION.md
tech-stack:
  added: []
  patterns: ["in-document 16 ms sampler over addInitScript", "route-delayed fonts as the throttle"]
key-files:
  created:
    - scripts/probe/render-reads-boot.cjs
    - .planning/phases/01-boot-on-every-visit/01-RENDERED-READS.json
    - .planning/phases/01-boot-on-every-visit/01-VERIFICATION.md
decisions:
  - D-06 reduce keeps the 200 ms fade (residual recorded)
metrics:
  plans: 1
  tasks: 2
  commits: 2
  probes: 38
completed: 2026-11-02
---

# Plan 01-02 — Boot evidence

## What shipped

`scripts/probe/render-reads-boot.cjs` installs a 16 ms sampler with `addInitScript` (so it restarts
per navigation, which is what makes the two-reload run two independent records) and drives five
runs against a served build: a first load, a reload in the same context, a fresh context with every
`.woff2` delayed 1200 ms, a fresh context with a 4000 ms delay, and a reduced-motion context. It
records `curtainPainted`, `holdRelease` (from `data-boot-hold`), `holdMs`, `wipeMs`, the three
milestones, the fade window, the storage keys and the gate's end state.

Production readings (`next start`, 1440×900):

| run | painted | release | holdMs | wipeMs | fonts | masked | engine |
|-----|---------|---------|--------|--------|-------|--------|--------|
| first-load | true | ready | 276 | 704 | 237 | 282 | 282 |
| second-load-same-context | true | ready | 128 | 667 | 109 | 109 | 109 |
| font-delayed-1200ms | true | ready | 1340 | 703 | 1330 | 232 | 232 |
| font-starved-4000ms | true | ceiling | 2637 | 675 | 4211 | 225 | 251 |
| reduced-motion | true | none | — | — | 280 | 280 | null |

Every run ended with `gateAtEnd: "skip"`, `sessionKeysAtEnd: []`, `visitedKeyAtEnd: null`.

## Reader defects found and fixed while taking the read

The first four attempts recorded nothing, and each cause was a real bug in the reader — recorded
because a reader that silently records zeros is worse than no reader:

1. The sampler read `SAMPLE_INTERVAL_MS` from module scope; serialised into the page it threw, so no
   interval was ever installed. It now takes the interval as an argument.
2. The first `read()` ran before `document.documentElement` existed. The sampler now guards it and
   installs the interval first.
3. The reduce predicate `opacity < 0.01` matched `opacity === null` (JS coerces `null` to 0),
   returning after one sample. It now requires a non-null opacity.
4. `wipeMs` measured to the last recorded sample rather than to the final clip, reading ~3.6 s for a
   700 ms wipe. It now stops at the first sample holding the final clip value.

## Commits

- `test(01): commit the boot reader and the five rendered runs`
- `test(01): re-read the boot on the production build`
- `docs(01): verify the phase and reconcile the ledger`

## Notes

A `next dev --turbopack` server owned `.next` on this host, so the first `next start` attempt failed
with a turbopack/webpack runtime mismatch. The dev server was stopped, the gate rebuilt from a
removed `.next`, and the reads were taken against the production build; the dev server was restarted
afterwards. The pre-production reads (taken in dev) agreed in direction — that data is not committed.
