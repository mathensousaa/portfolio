# Phase 5 — Discussion Log

**Gathered:** 2026-11-02
**Mode:** auto-resolved — no user was available for this run. No question was asked and none is
simulated below. Each grey area was resolved from `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`,
`docs/mockup-spec.json`, the shipped card and a browser measurement of the shipped stack, and recorded
as a decision in `05-CONTEXT.md`.

## The grey areas, and the option set that was weighed

| Area | Options considered | Chosen | Why |
|------|--------------------|--------|-----|
| What the tab carries | (a) the whole head row, number + name + arrow; (b) the number and name only; (c) the number and a compact name | **(c)** number (`text-eyebrow`) + name in `text-card-title-md`, arrow stays on the body | The shipped `text-card-title-lg` is 60px at 1440 and cannot sit in a shoulder; the arrow must stay on the card's own surface or it floats over the folder behind |
| Where the tab lives | (a) above the card's box, offsets moved by the tab; (b) inside the card's 560px box at its top | **(b)** inside the box | (b) keeps the desktop pinned composition (0/130/260/390), the container height, the flow-height calc and every recorded stack read byte-identical — the 130px band already holds a 60px tab + 70px of body |
| The desktop offsets | move all four by the tab height, or hold them | **hold** | The hard constraint reads "the same sticky behaviour, z-order and offsets"; (b) needs no movement and the render read confirms 0/130/260/390 |
| The mobile offsets | keep 88/98/108/118 (10px steps), or re-space | **88/148/208/268 — one tab height apart** | At 390 the 10px steps leave a 60px tab 50px covered by the folder in front; one tab height is the smallest step that keeps every tab fully visible, and the first offset (below the fixed 78px header) does not move |
| The body's top padding | keep 36px, or tighten | **12px** | The tab now provides the top rhythm, and 12 + 48 (the arrow) = 60 ≤ the 66px of body the next folder leaves uncovered at 1440. The render read measures the arrow against the next folder's top |
| The tab's radius | the card's 32px, a new token, or `--radius-tile` | **`--radius-tile` (16px)** | 32px on a 60px shoulder reads as a half-pill, and a new radius token would widen a closed set for one shape |
| The tab's height | 48 / 56 / 64 / 60 | **60px** | 40px label (leading 1.05 → 42px) with 18px of breathing room; and at 390 four tabs of 60px plus the front folder's body fit inside 844 (268 + 560 = 828) |
| Mobile "at rest" | read the natural flow, or the assembled pile | **the assembled pile** | Reading the flow would make "no tab is covered" vacuous; the assembled pile is where the claim can fail |

## Deferred

- A horizontal tab row between projects — explicitly out of scope; the head row is a folder's
  shoulder, not navigation.
- Restoring the cards' own sticky travel (the recorded Phase 8 regression, M-4d) — a handoff
  mechanism change, still deferred.
- A mobile reading density that shows more than the front folder's tab strip — a layout question for
  a later pass, not this phase.
