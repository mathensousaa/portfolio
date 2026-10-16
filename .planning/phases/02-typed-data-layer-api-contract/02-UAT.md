---
status: testing
phase: 02-typed-data-layer-api-contract
source: [02-VERIFICATION.md]
started: 2026-10-16T22:19:35Z
updated: 2026-10-16T22:19:35Z
---

## Current Test

number: 1
name: SC4's single-request invariant — render a page that awaits all five accessors and count outbound requests to the API base URL
expected: |
  Exactly one `/api/v1/resume` request per page load, and zero client-side fetches.
awaiting: user response

## Tests

### 1. SC4's single-request invariant — render a page that awaits all five accessors and count outbound requests to the API base URL
expected: Exactly one `/api/v1/resume` request per page load, and zero client-side fetches. *(Why this is manual: `React.cache` deduplication needs a React request context, which no in-process harness can enter — the invariant is argued structurally, not measured.)*
result: [pending]

### 2. SC2's rendered failure state in situ — start `next dev` with `NEXT_PUBLIC_USE_MOCK=false` and no backend, then load a route that renders the data layer
expected: The locale segment's error boundary renders the message and a working reset control. *(Why this is manual: the boundary is currently unreachable from any shipped route — `page.tsx` does not import the data layer and `/scratch` was deleted in `cc65e87` — so criterion 2's rendered half stays probe-only until Phases 4–6 wire the data layer to a route. This test therefore also confirms a known-open routing gap rather than a defect in the boundary itself.)*
result: [pending]

### 3. The error boundary's rendered quality — open the boundary in a browser and assess heading, copy, focus and colour
expected: A localised, headed, brand-consistent failure state with no white focus halo. *(Why this is manual: `02-UI-REVIEW.md` scored this one component 15/24 — no heading, an English-only `Try again`, a raw `error.message` dump, and a `focus:ring-offset-2` white halo. Visual and copy quality is not probe-verifiable.)*
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps
