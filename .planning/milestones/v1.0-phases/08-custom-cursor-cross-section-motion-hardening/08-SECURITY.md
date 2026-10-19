---
phase: 08-custom-cursor-cross-section-motion-hardening
audited: 2026-10-19
asvs_level: 1
block_on: high
threats_total: 34
threats_closed: 32
threats_accepted: 2
threats_open: 0
status: secured
---

# Phase 8: Custom Cursor, Cross-section Motion & Hardening — Security Audit

**Audited:** 2026-10-19
**Auditor:** gsd-security-auditor (adversarial, ASVS L1, `block_on: high`)
**Threat register:** six `08-0*-PLAN.md` `<threat_model>` blocks — `T-08-01`…`T-08-33` plus the
reserved `T-08-SC` row (repeated in all six plans; audited once).
**Overall verdict:** **SECURED** — every declared `mitigate` mitigation is present in the
implemented code at the boundary the plan names; both `accept` threats are documented accepted
risks. **0 open threats.**

## Threat Verification

| Threat ID | Category | Severity | Disposition | Verdict | Evidence (implemented mechanism) |
|-----------|----------|----------|-------------|---------|----------------------------------|
| T-08-01 | Denial of Service | high | mitigate | **SECURED** | `pointer-events-none` on the cursor root, dot, ring, disc, label wrapper and label (`src/components/cursor/custom-cursor.tsx:447,455,462,469,476,482`) and on the glow wrapper (`src/components/cursor/cursor-glow.tsx:49`); asserted `scripts/probe/phase-08-a11y.ts:346-350` |
| T-08-02 | Tampering | medium | mitigate | **SECURED** | `isCursorStateName` built on `Object.hasOwn` (`src/components/cursor/cursor-constants.ts:120-122`), applied to the attribute value before the map lookup (`src/components/cursor/custom-cursor.tsx:217-219`); asserted `scripts/probe/phase-08-cursor.ts:529-536` |
| T-08-03 | Tampering | low | mitigate | **SECURED** | `elementFromPoint` result used only as a key into the closed `CURSOR_FALLBACK_BG` map behind `Object.hasOwn`, writing only `ring.style.color` (`src/components/cursor/custom-cursor.tsx:394-410`); asserted `scripts/probe/phase-08-cursor.ts:490-497` |
| T-08-04 | Denial of Service (interaction) | medium | mitigate | **SECURED** | Exactly one `pointerover` + one `pointerout` (delegated to `document`), each removed in the same cleanup (`src/components/cursor/custom-cursor.tsx:422-423,428-429`); literal counts asserted `scripts/probe/phase-08-cursor.ts:505-512` |
| T-08-05 | Denial of Service (performance) | medium | mitigate | **SECURED** | `mousemove` count 0 and `requestAnimationFrame(` absent; the cursor rides the provider's `gsap.ticker` (`src/components/cursor/custom-cursor.tsx:425,431`); low-end gate `CURSOR_FPS_FLOOR` 50 / `CURSOR_FPS_SAMPLE_MS` 1000 (`src/components/cursor/cursor-constants.ts:185-188`) consumed at `custom-cursor.tsx:369-376`; asserted `scripts/probe/phase-08-cursor.ts:513,517` |
| T-08-06 | Information disclosure | medium | mitigate | **SECURED** | `aria-hidden="true"` on root/dot/ring/disc/label-wrapper/label (`src/components/cursor/custom-cursor.tsx:442,452,459,466,474,479`) and the glow (`cursor-glow.tsx:47`); zero `tabIndex` asserted `scripts/probe/phase-08-cursor.ts:516` and `scripts/probe/phase-08-a11y.ts:258-297` |
| T-08-07 | Tampering | low | mitigate | **SECURED** | `src/components/sections/hero-pointer-overlay.tsx` deleted (`git diff --name-status` → `D`); no reference survives in `src/` (grep clean); `layout.tsx:174` mounts `<CustomCursor />`; `phase-04-hero.ts` A1–A6 repointed |
| T-08-08 | Elevation of privilege | low | accept | **ACCEPTED** | Accepted risk: the boundary is a React context, not a privilege boundary; no attacker, no asset. Mitigated anyway by the layout mount clause and the rendered reduce read (`layout.tsx:172-176`) |
| T-08-09 | Denial of Service | high | mitigate | **SECURED** | `HANDOFF_DARKEN_CLASS = 'absolute inset-0 pointer-events-none'` (`src/components/sections/handoff-constants.ts:128`); `aria-hidden` set on each created scrim (`src/hooks/use-section-handoff.ts:109`); created and removed in the same hook (`:107-113,180`); asserted `scripts/probe/phase-08-handoff.ts:784-797` |
| T-08-10 | Tampering | medium | mitigate | **SECURED** | Inline `position`/`top` writes paired with `removeProperty('position')`/`removeProperty('top')` in the cleanup (`src/hooks/use-section-handoff.ts:100-101,182-183`); `revertOnUpdate: true` (`:192`); asserted `scripts/probe/phase-08-handoff.ts:768-778` |
| T-08-11 | Denial of Service (interaction) | medium | mitigate | **SECURED** | `invalidateOnRefresh: true` on every trigger (`src/hooks/use-section-handoff.ts:130`); zero `ScrollTrigger.refresh(` in the hook (asserted `scripts/probe/phase-08-handoff.ts:668`) |
| T-08-12 | Denial of Service (performance) | low | accept | **ACCEPTED** | Accepted risk: a frame-budget question (pure function of scroll position; blur desktop-only, capped 6px), measured by plan 08-05's R2 read — not a security asset |
| T-08-13 | Tampering | low | mitigate | **SECURED** | Only `HANDOFF_CLIP_PATH_FROM`/`HANDOFF_CLIP_PATH_TO` are spread into the unmask call (`src/hooks/use-section-handoff.ts:156`); descriptor `from`/`to` never reach GSAP (`src/components/sections/handoff-constants.ts:92-93`); asserted `scripts/probe/phase-08-handoff.ts:818-842` |
| T-08-14 | Information disclosure | low | mitigate | **SECURED** | Darken children carry `aria-hidden="true"` (`src/hooks/use-section-handoff.ts:109`); asserted `scripts/probe/phase-08-a11y.ts:309,324-332` |
| T-08-15 | Denial of Service (interaction) | medium | mitigate | **SECURED** | `[data-link-underline]::after { pointer-events: none }` (`src/globals.css:533-545`); asserted `scripts/probe/phase-08-a11y.ts` + `phase-08-micro.ts` |
| T-08-16 | Tampering | high | mitigate | **SECURED** | Highlight write is a per-tile state attribute on existing nodes (`src/components/skills/gravity-box.tsx:944`; `TILE_HIGHLIGHT_ATTR` `skills-constants.ts:313`) — no body removed, no count branch; asserted `scripts/probe/phase-08-micro.ts:686-707` (`length ===`/`count(`/`removeBody`/`Composite.remove` all 0) |
| T-08-17 | Denial of Service | low | mitigate | **SECURED** | Persistent inner marker outside the `showPlaceholder` branch (`src/components/projects/project-image-slot.tsx:121-128`; `onError` → placeholder `:148`); asserted `scripts/probe/phase-08-micro.ts:713-735` |
| T-08-18 | Tampering | low | mitigate | **SECURED** | Only the four hoisted `IMAGE_UNMASK_*` spread sources reach the unmask (`src/components/projects/projects-constants.ts:207-216`); descriptor `clipFrom`/`clipTo`/`innerScale*` never appear in a call; asserted `scripts/probe/phase-08-micro.ts:725-735` |
| T-08-19 | Information disclosure | low | mitigate | **SECURED** | Tile stays `aria-hidden` and unfocusable (`src/components/skills/skill-tile.tsx:59,73`); label opacity change is paint-only (`src/globals.css:555-561`) |
| T-08-20 | Denial of Service (interaction) | high | mitigate | **SECURED** | `data-cv-top` is an opt-in prop (`src/components/magnetic-button.tsx:69-70,127`); exactly one site opts in (`src/components/download-cv-button.tsx:67`); asserted `scripts/probe/phase-08-micro.ts:811-838` (`cvTopSites` = the wrapper file only) |
| T-08-21 | Denial of Service | medium | mitigate | **SECURED** | Wrapper is an `inline-flex` `<span>` writing only `transform` (`src/components/magnetic-button.tsx:101,105-111,124-131`); asserted `scripts/probe/phase-08-micro.ts` (no competing transition utility) |
| T-08-22 | Tampering | medium | mitigate | **SECURED** | `MAGNET_TARGETS` is the closed four-name set (`src/components/sections/header-constants.ts:201-209`); each name asserted to resolve to exactly one carrier across `src/` (`scripts/probe/phase-08-micro.ts:763-806`) |
| T-08-23 | Tampering | high | mitigate | **SECURED** | Amendment changes an expected value and an inequality, never a scope (`scripts/probe/phase-07-header.ts` B1/B2 diff); B3 untouched (`08-RENDERED-EVIDENCE.md:1355`); `phase-07-header-ok` |
| T-08-24 | Tampering | low | mitigate | **SECURED** | `git diff 65ec6d5..HEAD -- src/components/ui` empty; `buttonVariants` composed via `cva(` (asserted `scripts/probe/phase-08-micro.ts:884`) |
| T-08-25 | Repudiation | high | mitigate | **SECURED** | `scripts/probe/phase-08-perf.ts:161-208` (every R1–R7 present, non-empty, `not-taken:` reason non-empty); INP `0` fails by name (`:280-284`); both instrument substitutions declared and asserted (`:237-263,300-331`) |
| T-08-26 | Tampering | medium | mitigate | **SECURED** | Lighthouse invoked transiently (`npx --yes lighthouse@12`, `08-RENDERED-EVIDENCE.md:815-816`), never added — `git diff 65ec6d5..HEAD -- package.json pnpm-lock.yaml` empty |
| T-08-27 | Tampering | high | mitigate | **SECURED** | Closure is one entry with a reason naming both halves (`WINDOWS.md:16-23,44`); counts reconcile (`open_count 5 / waived 1 / fixed 20 / total 26`, `WINDOWS.md:3-6`); entries 4/15/19 remain `open` (`:30,41,45`); asserted by the plan verify `08-05-PLAN.md:285-294` |
| T-08-28 | Information disclosure | low | mitigate | **SECURED** | Nine decorative layer kinds asserted `aria-hidden` by file and every full-viewport scrim `pointer-events: none` (`scripts/probe/phase-08-a11y.ts:305-350`) |
| T-08-29 | Denial of Service | medium | mitigate | **SECURED** | `overflow-x: hidden` count 0 in `src/globals.css` (grep clean; asserted `scripts/probe/phase-08-a11y.ts:443-458`); `section.tsx` sets no `min-width` (`:460-469`) |
| T-08-30 | Repudiation | high | mitigate | **SECURED** | `scripts/probe/phase-08-fallback.ts:275-314` requires one named observation per `(system, axis)` pair with the spec's cell text verbatim, failing by name; no `not-taken`/skip route |
| T-08-31 | Tampering | high | mitigate | **SECURED** | `src/lib/motion/fallback-matrix.ts` byte-untouched (`git diff` empty); `phase-03-fallback.ts` gains zero `phase-08` clause (`scripts/probe/phase-08-fallback.ts:220-244`) |
| T-08-32 | Information disclosure | low | mitigate | **SECURED** | Probe walks `src/**/*.tsx` and asserts zero rendering component imports `@/lib/motion/fallback-matrix` (`scripts/probe/phase-08-fallback.ts:488-499`) |
| T-08-33 | Repudiation | medium | mitigate | **SECURED** | Ledger sections present and complete in `08-RENDERED-EVIDENCE.md` (`## UI Considerations ledger` :1225 with the 50 pairs + `C1`–`C12` + `E12`; `## Pin amendments`; `## Requirement closure` :1396; `## Ledger closure` :1359`); asserted by the plan verify `08-06-PLAN.md:189-190` (fails by name on any missing pair/consideration/requirement) |
| T-08-SC | Tampering | high | mitigate | **SECURED** | No install in any of the six plans: `git diff 65ec6d5..HEAD -- package.json pnpm-lock.yaml` empty; no `shadcn add`; the only transient tool (`lighthouse@12`) is invoked via `npx --yes`, never added |

## Open Threats

None. No declared mitigation is absent at its boundary; no threat resolved to `OPEN`.

## Accepted Risks (documented)

| Threat ID | Category | Severity | Accepted rationale |
|-----------|----------|----------|--------------------|
| T-08-08 | Elevation of privilege | low | The mount boundary is the React context, not a privilege boundary. No attacker and no asset: mounting outside `<MotionProvider>` would be a correctness defect (the cursor would mount under reduce), not a security one. Compensated by the layout mount clause (`layout.tsx:172-176`) and the rendered reduce read |
| T-08-12 | Denial of Service (performance) | low | A scrubbed trigger is a pure function of scroll position writing only `transform`/`opacity`/`filter`/`clipPath` on one element each; the expensive blur is desktop-only and clamped to 6px. A frame-budget question measured by plan 08-05's R2 read, not a security asset |

## Unregistered Flags

None. All six `08-0*-SUMMARY.md` `## Threat Flags` sections report **None** — every file each plan
touched was already in that plan's `<threat_model>` register. No new attack surface appeared during
implementation without a threat mapping.

## Auditor Notes

- **Attribute-surface steering (T-08-02/T-08-03).** The `data-cursor` value is read first from the
  nearest declaring ancestor and gated through `Object.hasOwn` before it becomes a map key; a value
  that is not a state name resolves to the `default` row and never reaches a selector fragment, a
  class name or a prototype member. The `elementFromPoint` fallback is reached only when
  `CSS.supports('mix-blend-mode', 'difference')` is false and its result is used solely as a key into
  the closed three-key map, writing `ring.style.color` only — no sensitive read, no injectable sink.
- **Inline style writes (T-08-09/T-08-10/T-08-13/T-08-18).** Every value written by the handoff and
  cursor paths is a literal or a number from a constants module (`row.darkenColor`, `blur(${row.blurPx}px)`,
  `HANDOFF_CLIP_PATH.from/to`, `IMAGE_UNMASK.*`, and `at.x`/`at.y` from `clientX`/`clientY`). No data
  value reaches an inline style, and the `clip-path` unmask values are literals.
- **`dangerouslySetInnerHTML`.** Not introduced by this phase: `git diff 65ec6d5..HEAD -- src/app/[locale]/layout.tsx`
  shows no added `dangerouslySetInnerHTML`. The two occurrences in `src/` are pre-existing
  (`layout.tsx:149`'s `ENTRANCE_GATE_SCRIPT`, and the byte-untouched `src/components/ui/chart.tsx:77`).
- **`overflow-x: hidden`.** Absent from `src/` (grep count 0); the stylesheet's only `overflow-x`
  declarations are the literal `visible`. No masking fix hides real overflow.
- **Teardown symmetry.** The cursor's listener pair + ticker entry + in-flight state tween are all
  torn down in one cleanup (`custom-cursor.tsx:427-435`); the handoff hook's scrims, sticky writes and
  unmask `clipPath` are all removed in one cleanup (`use-section-handoff.ts:179-190`); and
  `gravity-box.tsx`'s dynamic import is guarded by an effect-local `alive` flag read at the `.then`
  resolve (`:800`), as the first statement of `startLoop` (`:571`), and set `false` before `destroy()`
  (`:829`) — the CR-02 fix, confirmed present.
- **Non-durable assertions (informational, non-blocking).** `T-08-27` and `T-08-33` declare their
  mitigation as a "verify clause"; both are executable plan-level `<automated>` verifies
  (`08-05-PLAN.md:285`, `08-06-PLAN.md:189`) that ran green during execution, not entries in the
  committed `npm run probe` suite. The underlying artifacts (`WINDOWS.md` counts and the
  `08-RENDERED-EVIDENCE.md` ledger sections) were independently read and verified complete during this
  audit, so both are `SECURED` as declared; no residual security exposure.

---

_Audited: 2026-10-19_
_Auditor: gsd-security-auditor_
