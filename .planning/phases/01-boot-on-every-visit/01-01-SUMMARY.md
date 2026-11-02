---
phase: 1
plan: 01
subsystem: boot sequence
tags: [boot, entrance, readiness, preload, gate]
requires: []
provides:
  - "a pre-paint gate that plays on every document load"
  - "a readiness-gated, ceiling-bounded curtain hold"
  - "the 38th probe (phase-01-boot) and two re-expressed phase-04 clauses"
affects:
  - src/app/[locale]/layout.tsx
  - src/components/sections/entrance-screen.tsx
  - src/components/sections/hero-constants.ts
  - src/components/sections/boot-readiness.ts
  - scripts/probe/phase-01-boot.ts
  - scripts/probe/phase-04-entrance.ts
  - scripts/probe/run.cjs
  - docs/mockup-spec.json
deleted:
  - src/hooks/use-first-visit.ts
  - src/hooks/use-first-visit-sync.ts
tech-stack:
  added: []
  patterns: ["paused timeline + polled release", "DOM-measured readiness set"]
key-files:
  created:
    - src/components/sections/boot-readiness.ts
    - scripts/probe/phase-01-boot.ts
  modified:
    - src/app/[locale]/layout.tsx
    - src/components/sections/entrance-screen.tsx
    - src/components/sections/hero-constants.ts
    - scripts/probe/phase-04-entrance.ts
    - scripts/probe/run.cjs
    - docs/mockup-spec.json
decisions:
  - D-01 no storage decides the boot
  - D-02 the entrance releases its own gate
  - D-03 readiness measured in an uncharged module
  - D-04 ceiling 2500 ms, poll 50 ms, self-heal derived
  - D-05 paused timeline, one release site
  - D-06 reduce keeps the 200 ms fade
  - D-07 two clauses re-expressed, one probe added
  - D-08 spec rows move with the code
metrics:
  plans: 1
  tasks: 3
  commits: 3
  probes: 38
  byteLine: "61378 / 61440 / 62"
completed: 2026-11-02
---

# Plan 01-01 — The boot runs on every load and holds on readiness

## What shipped

**Task 1 — the dead hooks removed.** `src/hooks/use-first-visit.ts` and
`src/hooks/use-first-visit-sync.ts` had zero consumers; the live gate was the inline script plus the
leaf's own `hasVisited()`. Both files and the `portfolio_visited` strategy are gone.

**Task 2 — the gate plays unconditionally.** `ENTRANCE_GATE_SCRIPT` is now
`document.documentElement.dataset.entrance='play';setTimeout(…,${ENTRANCE_GATE_SAFETY_MS})`: no
storage read, no `try/catch` (nothing can throw), self-heal kept. The leaf dropped `VISITED_KEY`,
`hasVisited()` and `markVisited()` and gained `releaseGate()`, wired as the `onComplete` of the
timeline and of the reduce fade — the entrance releases its own gate. The spec's `rules[0]`, the
`$comment`, `steps[0].what`, the `global.entrance` note and the last `openQuestions` row moved in the
same commit. `phase-04-entrance` clauses 2 and 8 were re-expressed against the new contract, with
their header rows saying so.

**Task 3 — the hold.** `ENTRANCE_HOLD = { ceilingMs: 2500, pollMs: 50, layerCount: 3,
maskedLayerCount: 2 }` and a derived `ENTRANCE_GATE_SAFETY_MS` (ceiling + choreography + margin =
6000) live in `hero-constants.ts`. `boot-readiness.ts` measures the three members from the DOM and
polls with `setTimeout`, releasing on ready or on the ceiling and recording `data-boot-hold`. The
timeline is built `paused: true` and the file's only `play()` sits in the release callback, so every
tween stays inside the `useGSAP` context. `phase-01-boot.ts` is the 38th probe; the suite reads
`✓ all 38 probes passed` with the byte line unmoved.

## Commits

- `feat(01): remove the dead first-visit session hooks`
- `feat(01): boot on every load — the gate plays unconditionally and the entrance releases it`
- `feat(01): hold the curtain on a readiness set, bounded by a ceiling`

## Deviations

The spec's `entranceSequence` rows moved in the second commit rather than the third; the hold's own
wording (`steps[0].what`) landed with them. Same phase, same behaviour, one commit earlier than the
plan's task boundary — recorded rather than rewritten.

## Self-check

- `requestAnimationFrame(` under `src/`: 0 occurrences.
- Registered plugin set: `{ScrollTrigger, SplitText}` (unchanged; `phase-03-budget` clause 3).
- `src/lib/motion/tokens.ts` untouched; no charged path edited; byte total 61378.
- `mailto:`/placeholder literals: none added.
- Every new number is a named constant in `hero-constants.ts`.
