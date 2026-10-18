---
phase: 06-projetos-experi-ncia-contato
fixed_at: 2026-10-18T00:00:00Z
review_path: .planning/phases/06-projetos-experi-ncia-contato/REVIEW.md
iteration: 1
findings_in_scope: 10
fixed: 9
skipped: 1
status: partial
---

# Phase 6: Code Review Fix Report

**Fixed at:** 2026-10-18
**Source review:** `.planning/phases/06-projetos-experi-ncia-contato/REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 10 (1 critical, 6 warnings, 3 info)
- Fixed: 9
- Skipped: 1 (IN-03)
- Gate after every fix: `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → `✓ all 24 probes passed`, byte line `phase-03-budget total 61355 ceiling 61440 headroom 85` = `06-budget-baseline.txt` (**0 bytes moved**; every fix lands in an uncharged path).
- The final gate was re-run on the committed tree (`50023b8`): `✓ all 24 probes passed`; `total 61355 / ceiling 61440 / headroom 85`.
- **Verification location:** all chains ran in the **main checkout** (`workflow.use_worktrees: false`), so the numbers above are reproducible from this tree. The rendered reads were taken against a production build (`npx next start --port 3611`) in the same checkout.

## Fixed Issues

### CR-01: The Experiência heading renders a broken word

**Files modified:** `src/components/sections/experience.tsx`, `scripts/probe/phase-06-a11y.ts`
**Commit:** `1ee09a4`
**Applied fix:** dropped the `{' '}` between the spec's `experi` and the serif-italic `ência` span, so the composed text is the single word. Added a source pin in `phase-06-a11y.ts` that scopes the `experiencia-heading` region and fails if a JSX space literal (`{' '}` / `{" "}`) separates the two interpolations (with the accent half as the positive control). The three sections have independent JSX; only Experiência is one word.
**Re-taken read (both locales, built output):**
```text
pt-BR  id="experiencia-heading" …>experi<span class="font-serif text-tertiary italic">ência</span></h2>
en     id="experiencia-heading" …>experi<span class="font-serif text-tertiary italic">ence</span></h2>
```
Rendered `textContent` in the browser: `experiência` (pt-BR) / `experience` (en) — one word, no space.

### WR-01: The reduced-motion hover override never reached the arrow

**Files modified:** `src/globals.css`
**Commit:** `98e01eb`
**Applied fix:** extended the `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: reduce)` override to name every element that keeps a transition under reduce — `[data-project-card]`, `[data-card-arrow]`, `[data-card-arrow-icon]`, `[data-card-image-inner]` — so the arrow's colour change runs at `--micro-hover-duration-reduced` (120ms), which is what the spec's `fallbackMatrix[microInteractions].reducedMotion` sentence says. Corrected the block comment, which now states the arrow re-declares its own `transition` shorthand and is therefore named in the override. The capability-first media-query order is preserved (the belt's head stays unique for the `phase-03-raf` HOLD).

### WR-02: Node 01 could never read `active` on the runtime path

**Files modified:** `src/components/experience/timeline.tsx`
**Commits:** `a9d2733` (strict comparison) + `50023b8` (state re-derivation + offset floor)
**Applied fix (and a correction to the review's premise):** the review's stated cause — "node 01's rail offset is 0, so `0 >= 0` is permanently `past`" — is **not** the geometry the shipped tree produces. The measured node offsets are `[14, 276.91, 563.81, 850.72, 1245.64, 1507.8]` (`railHeight` 1707.95), so `offset[0]` is **14**, not 0, and `>=` vs `>` is nearly immaterial at that boundary. The real defect is that the node states were written once at creation (and again mid-refresh) from transient geometry, so a stale `past` on node 01 persisted at `p = 0` until the first scroll. The fix applies the review's strict `>` **and** closes the actual cause: the state derivation is factored into `deriveStates(p)`, called by `onUpdate` **and** by the `ScrollTrigger` `refresh` handler after `measure()` re-reads the geometry (WR-03), and each node's offset is floored at 0 (`Math.max(0, …)`) so a node at the rail's top reads `active` at `p = 0`.
**Re-taken read (production build, port 3611, `/pt-BR`; scrub window `[5360, 7626]`):**
```text
p=0     (y=5360) fillScaleY 0      states ["active","active","active","active","active","active"]  6 active / 0 past
p=0.25  (y=5927) fillScaleY 0.2752 states ["past","past","active","active","active","active"]      4 active / 2 past
p=0.50  (y=6493) fillScaleY 0.55   states ["past","past","past","past","active","active"]          2 active / 4 past
p=0.75  (y=7060) fillScaleY 0.8252 states ["past","past","past","past","past","active"]            1 active / 5 past
p=1.0   (y=7626) fillScaleY 1      states ["past","past","past","past","past","past"]              0 active / 6 past
page top (scrollY 0, before and after the fonts refresh): 6 active
pageErrors []
```
Node 01 now reads `active` at the runtime start and flips `past` once the fill passes it; the payload's **4 active / 2 past** split is reached at p≈0.25. **Status: `fixed: requires human verification`** — the derivation is a logic change; a human should confirm the new start-state (6 active at p=0, scroll-derived thereafter) is the intended runtime truth (D-14 keeps the static 4/2 as the reduce/no-JS fallback). The verifier's HV #2 (reduce-path split `["past","active"×5]`) is **not** addressed here — it is the plain-DOM write surviving GSAP's `revertOnUpdate`, a separate concern the review asked only to *note*.

### WR-03: The timeline's geometry was captured once and went stale on refresh

**Files modified:** `src/components/experience/timeline.tsx`
**Commits:** `6b4cc73` + `50023b8`
**Applied fix:** extracted the geometry capture into `measure()` (rail height, node offsets, entry rects) and re-read it from a `ScrollTrigger.addEventListener('refresh', onRefresh)` handler, removed on cleanup. The node states are re-derived in the same handler (see WR-02). Imports `ScrollTrigger` from `gsap/ScrollTrigger`; no `ScrollTrigger.refresh(`, no `pin:`, and the trigger budget stays exactly one.

### WR-04: `servableProjectUrl` accepted protocol-relative URLs as "same-origin"

**Files modified:** `src/lib/presentation/project-links.ts`, `src/components/projects/project-image-slot.tsx`, `scripts/probe/phase-06-projects.ts`
**Commit:** `ef9c93a`
**Applied fix:** both guards now reject a `//`-prefixed (protocol-relative) URL before the same-origin branch: `servableProjectUrl` returns `null` for `url.startsWith('//')`, and the image slot's guard became `!imageUrl || imageUrl.startsWith('//') ? false : imageUrl.startsWith('/')`.
**Probe expectation corrected (explicit):** `phase-06-projects.ts` clause 6 pinned the image-slot guard's verbatim source string. The hardening legitimately changes that string, so the clause's `guard` literal was moved to the new form — it remains an exact-equality pin (not loosened), and the null-before-same-origin ordering assertion is unchanged.

### WR-05: `EMAIL_HOVER`'s promised "cannot drift" comparison did not exist

**Files modified:** `scripts/probe/phase-06-contact.ts`, `src/components/sections/contact-constants.ts`
**Commit:** `5af633c`
**Applied fix:** clause 9 now compares each `EMAIL_HOVER` member against its own stylesheet home — `underlineToPx` vs `--email-underline-hover-width`, `durationMs` vs `--email-hover-duration`, `reducedMs` vs `--micro-hover-duration-reduced` — plus a clause asserting the `text-email-link` utility carries `${underlineFromPx}px`. The constant's doc comment was corrected: `underlineFromPx` **is** the resting width and is now asserted equal to its one home (the utility), so none of the five homes can drift.

### WR-06: Card 04 has zero sticky travel

**Files modified:** `src/components/projects/project-stack.tsx`, `.planning/phases/06-projetos-experi-ncia-contato/06-RENDERED-EVIDENCE.md`
**Commit:** `ca994d6`
**Disposition: recorded, not changed.** The task left the choice open ("give card 04 real travel … or record the limit … State which and why"). I chose **record**, because (a) the verifier adjudicated this a recorded limit rather than a criterion-1 gap (`06-VERIFICATION.md` HV #4), (b) the last card's extra pin travel is `transitions[3]`'s `+15%` extension, explicitly deferred to **Phase 8 (MOTION-02)** — widening the container to `2240 + 390` now would pre-empt that handoff, and (c) the spec's `containerHeight` (960px) does not name such a height. The limit is now stated in `project-stack.tsx`'s header comment **and** the evidence file's R-1 disposition paragraph.
**Re-taken read (production build):** container computed height **2240px**, card height 560px, sticky travel `[1680, 1120, 560, 0]` — card 04 = **0** (unchanged from R-1).

### IN-01: `--projects-stack-flow-height` is a dead declaration

**Files modified:** `src/globals.css`
**Commit:** `ba65784`
**Applied fix:** deleted the declaration (consumed by nothing and already pruned from the built stylesheet). The container's flow height stays inlined in `project-stack.tsx`'s `calc(…)`, asserted by `phase-06-projects`.

### IN-02: Three §3a variables with no consumer and no equality assertion

**Files modified:** `scripts/probe/phase-06-timeline.ts`
**Commit:** `09850e6`
**Applied fix:** added three equalities to clause 2 (the `--ease-ui` precedent): `NODE_FOCUS.scale` vs `--timeline-node-focus-scale`, `NODE_FOCUS.duration` vs `--timeline-node-focus-duration` (`0.4 × 1000 = 400ms`), and `NODE_FOCUS_COMPANY_SHIFT_PX` vs `--timeline-company-shift`. The two homes can no longer drift.

## Skipped Issues

### IN-03: Array index used as a React key in the pill row

**File:** `src/components/projects/project-card.tsx:108`
**Reason:** **not safe — the review's premise does not hold.** `key={tech}` requires unique tag values within a card, but the shipped payload's card 04 has `techStack: ['[TECH]', '[TECH]', '[TECH]']` (`src/lib/mock/projects.ts:71`) — three **identical** spec sentinels. `key={tech}` would emit duplicate React keys for card 04 (a console error, and a real reconciliation hazard), which the phase's rendered reads (`pageErrors: []`) would surface. A composite `key={`${tech}-${index}`}` was considered but rejected: it keeps the index the finding objects to and does not remove the fragility. The finding's claim "the payload's tags are unique within a card" is false for the one stub card, so the fix is not local-and-safe as required. Left as `key={index}` (a static, never-reordered list).

---

_Fixed: 2026-10-18_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
