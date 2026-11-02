# Phase 1 — Boot on Every Visit: Discussion Log

**Date:** 2026-11-02
**Mode:** autonomous (`--auto`-equivalent — no user available)
**Inputs:** `.planning/ROADMAP.md` § Phase 1, `.planning/REQUIREMENTS.md` § Boot on Every Visit,
`docs/mockup-spec.json`, the shipped boot (`entrance-screen.tsx`, `layout.tsx`,
`motion-provider.tsx`, `hero-flashlight.tsx`), the probe suite.

## Gray areas and how each was resolved

| # | Gray area | Options considered | Resolution | Why |
|---|-----------|--------------------|------------|-----|
| 1 | Where the session gate lives today | delete only the key / delete the hooks / keep the hooks dormant | delete both hooks and the key (D-01) | `use-first-visit.ts` and `use-first-visit-sync.ts` have zero consumers; the live gate was the inline script + the leaf's `hasVisited()` |
| 2 | How the motion provider's mount is observed | add a context/DOM signal in the provider / observe `html.lenis` / trust child mount order | observe `html.lenis` (D-03) | the provider is a charged path pinned at 61378 B; Lenis writes the class in its constructor, inside the provider's effect |
| 3 | What "the hero's masked layers painted" means | element present / mask written / mask + non-zero box | mask written inline on mid+core plus a non-zero box on all three layers (D-03) | the mask is the paint: the script is what applies it, and after it the layer has real content in a real box |
| 4 | Ceiling value | 1000 / 2500 / 4000 ms | 2500 ms, poll 50 ms (D-04) | long enough for a slow font behind throttling, short enough that a broken asset never traps the page; the gate's self-heal (6000 ms) then always sits past hold + wipe |
| 5 | Reduced motion | no curtain at all / keep the 200 ms fade | keep the 200 ms fade, no hold, no choreography (D-06) | the `fallbackMatrix` reduce cell is a charged string compared verbatim against the spec and pinned in the v1.0 32-cell ledger; changing it spends charged bytes and rewrites archived evidence |
| 6 | Probe disposition | delete the session clauses / re-express them | re-express clauses 2 and 8 against "zero storage" and "the gate alone decides" (D-07) | every new clause must be able to fail; a deleted clause would shrink the suite |
| 7 | Where the evidence is recorded | reuse `render-reads.cjs` / a new reader | new `scripts/probe/render-reads-boot.cjs` (D-07) | the existing readers are scoped to phases 3 and 4 and their selectors |
| 8 | Spec rows | edit `fallbackMatrix` / leave it | edit the sequence rows only; `fallbackMatrix` untouched (D-08) | see #5 |

## Deferred

- A reduce path with no curtain at all (needs the matrix cell, the spec cell and the v1.0 ledger to
  move together, and spends charged bytes).
- Hold-progress feedback in the curtain counter.

## Agent discretion

Every resolution above is recorded as `D-01…D-09` in `01-CONTEXT.md`; nothing was assumed silently.
