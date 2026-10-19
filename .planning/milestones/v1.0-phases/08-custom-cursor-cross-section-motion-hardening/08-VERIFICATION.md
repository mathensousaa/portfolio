---
phase: 08-custom-cursor-cross-section-motion-hardening
verified: 2026-10-19
status: gaps_found
score: 6/8 success criteria verified
re_verification: true
previous_status: gaps_found
previous_score: 5/8
covered_files:
  - src/components/cursor/custom-cursor.tsx
  - src/components/cursor/cursor-constants.ts
  - src/components/cursor/cursor-glow.tsx
  - src/hooks/use-section-handoff.ts
  - src/components/sections/section-handoffs.tsx
  - src/components/sections/handoff-constants.ts
  - src/components/sections/hero-constants.ts
  - src/components/sections/hero-flashlight.tsx
  - src/components/sections/hero.tsx
  - src/components/sections/header.tsx
  - src/components/sections/header-constants.ts
  - src/components/sections/contact.tsx
  - src/components/sections/back-to-top.tsx
  - src/components/sections/navbar-link.tsx
  - src/components/sections/about-portrait.tsx
  - src/components/download-cv-button.tsx
  - src/components/magnetic-button.tsx
  - src/components/language-switcher.tsx
  - src/components/projects/project-stack.tsx
  - src/components/projects/project-card.tsx
  - src/components/projects/project-image-slot.tsx
  - src/components/projects/card-arrow.tsx
  - src/components/projects/projects-constants.ts
  - src/components/skills/gravity-box.tsx
  - src/components/skills/skill-tile.tsx
  - src/components/skills/skills-constants.ts
  - src/globals.css
  - src/app/[locale]/layout.tsx
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-04-hero.ts
  - scripts/probe/phase-07-header.ts
  - scripts/probe/phase-07-i18n.ts
  - scripts/probe/phase-07-metadata.ts
  - scripts/probe/phase-08-cursor.ts
  - scripts/probe/phase-08-handoff.ts
  - scripts/probe/phase-08-micro.ts
  - scripts/probe/phase-08-a11y.ts
  - scripts/probe/phase-08-perf.ts
  - scripts/probe/phase-08-fallback.ts
  - scripts/probe/run.cjs
  - tsconfig.probe.json
  - src/components/sections/hero-pointer-overlay.tsx
behavior_unverified: 1
overrides_applied: 0
gaps:
  - truth: "On a throttled slow-4G / 4x CPU profile, Lighthouse reports LCP < 2.0s, CLS < 0.05 and INP < 200ms, the handoffs hold ~60fps and the physics stays >=45fps"
    status: failed
    reason: "Criterion 8 does not hold as written, and no override has been applied. Lighthouse — the instrument the criterion names — reports LCP 3906.6 ms (/en) and 3875.7 ms (/pt-BR) simulated, and 2471.3 ms under --throttling-method=devtools; all exceed 2.0 s. The handoff clause is met on the frame-delta minimum (16.64 ms) but the mean is 30.81 ms (~32 fps) and the worst of the six seams is 16.6 fps, against a ~60fps clause. CLS (0.0063/0.0019), INP (96 ms) and physics (16.97 ms ~58.9 fps) all pass. The fix pass (WR-06/WR-07) made this honest rather than green: both substitutions are now declared verbatim in 08-RENDERED-EVIDENCE.md (R1-lcp-instrument, R2-handoff-frame-delta-instrument), every substituted-from figure is asserted, and both breaches are asserted as recorded breaches that red the suite if they disappear. That is a large improvement in honesty and it does not make the criterion true."
    artifacts:
      - path: .planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md
        issue: "R1 records Lighthouse's own over-threshold LCP beside the asserted LCP API trace value; R2 records the over-budget mean frame delta and the 16.6 fps worst seam beside the asserted minimum"
      - path: scripts/probe/phase-08-perf.ts
        issue: "clause 2 asserts the largest-contentful-paint API trace against the Lighthouse threshold and clause 4 asserts the frame-delta minimum; the Lighthouse figures and the mean are asserted as recorded breaches, not against the criterion"
    missing:
      - "A human `overrides:` entry accepting the trace LCP for Lighthouse's simulated figure and the frame-delta minimum for the mean (suggested text below), or a re-opened phase that brings Lighthouse's own LCP under 2.0 s"
human_verification:
  - test: "Criterion 2 — load the production build and sweep the pointer across dark, green and cream; judge whether the ring stays readable at every seam, especially over the green shells."
    expected: "The ring is visible on all three. My pixel read: dark 0.704 vs 0.135 (bright stroke), cream 0.153 vs 0.873 (dark stroke), green 0.566 vs 0.439 (brighter stroke — visible but ~1.26:1 contrast, the difference-blend crossover on a mid-luminance backdrop)."
    why_human: "Whether a ~1.26:1 stroke on green is 'no unreadable moment' is a visual judgement, and the designed mitigation (the `elementFromPoint` explicit-colour fallback) is unexercised by construction because Chromium supports `mix-blend-mode: difference`."
  - test: "Criterion 8 — decide whether the two declared substitutions plus the recorded breaches are acceptable, and if so add the `overrides:` entry below."
    expected: "Accepted -> the criterion closes as an override; rejected -> the phase is re-opened."
    why_human: "Whether a named instrument may be substituted for a defensible proxy on this localhost host is the human's call; the phase deliberately left the entry to the human."
  - test: "The low-end cursor gate — scroll to the skills pile on a real desktop, let the physics engine run, and watch whether the custom cursor survives."
    expected: "I measured, unforced, in headless Chromium: cursor mounted (5 slots) at the top of the page at 60.3 fps, but once the skills pile was in view the shared ticker ran at 33.2 fps (worst frame 52.9 ms) and the layer unmounted permanently (~1 s after the first pointer move). Confirm on real hardware whether a capable desktop loses the cursor this way."
    why_human: "The gate behaves as the matrix declares (`lowEnd` -> no cursor), so this is not a criterion failure, but the single 1000 ms window is latched with no recovery path, so a capable device that dips once loses the cursor silently for the session (WR-09's residual)."
covered_digest: ""
audit_acknowledged:
  milestone: v1.0
  at: 2026-10-19
  status: gaps_found
---

# Phase 8: Custom Cursor, Cross-section Motion & Hardening — Verification Report

**Phase Goal:** The cross-section layer — the global custom cursor, the 6 section handoffs and the 16 micro-interactions — plus the fallback, accessibility, responsive and performance bar the whole site must clear.
**Verified:** 2026-10-19
**Status:** gaps_found
**Re-verification:** Yes — after the code-review fix pass (16 findings, commits `e7471f7`…`c6e02db`)

## Per-Criterion Verdicts

| # | Criterion | Verdict | Evidence |
|---|-----------|---------|----------|
| 1 | Cursor replaces the native pointer; dot + trailing ring that **scales and labels itself per context**; mounts only on `(hover:hover) and (pointer:fine)`, never touch, removed under reduced-motion | ✓ **VERIFIED** | Gap 1 **closed**. My own production-build read (port 3930, Playwright 1.64.1, 1440×900): **15 carriers** in the live DOM — `nav 4, media 5, drag 1, view 4, text 1` — and **all 7 states resolve with their spec geometry**: `default 1` (dot 1) · `link 1.7` (dot 0) · `nav 1.3` (dot 0) · `drag 2.4` (label `drag`) · `view 3.2` (disc 1, label `view project`, label colour `oklch(0.11492 …)` = the `view` ink) · `media 2` (label `open`) · `text 0.6` (dot 1). The ring's inline transform now carries the scale (`scale(1.7,1.7)` / `scale(3.2,3.2)` / `scale(0.6,0.6)`) — the quickTo-cancellation defect is gone. Labels resolve real strings, not `cursor.cursor.view`. Origin paint held: `rootOpacity 0`, empty ring transform before any pointer event. `reducedMotion:'reduce'` → 0 slots, `html cursor: auto`; 390px `hasTouch` → 0 slots, `(hover:hover) and (pointer:fine)` false. 0 page errors |
| 2 | Cursor visible and inverting on dark, green and cream, no unreadable seam | ⚠️ **PRESENT_BEHAVIOR_UNVERIFIED** | Blend path present on the single `z-80` root. Pixel read (48×48 crop, centre row): dark `0.704 vs 0.135` ✓, cream `0.153 vs 0.873` ✓, **green `0.566 vs 0.439`** — now measured, visible but ~1.26:1 (the difference-blend crossover). The `elementFromPoint` explicit-colour fallback is code-present but unexercised (Chromium supports the blend) → human |
| 3 | All 6 handoffs play (scale ~0.94 / blur / darken, next rises over), reverse perfectly, projetos→experiência is a clip-path unmask, the skills exit impulse fires once | ✓ **VERIFIED** | My own read: **5** `[data-handoff-darken]` children, **5** sticky shells, the clip-path unmask on `#experiencia`; a full down-sweep then a fast up-sweep returns to scrollY 0 with 5 darken children and 5 sticky shells — no snap, no stuck pin. `scrollWidth` 1440 throughout. The card-04 travel regression is real and now **recorded as a regression** (see Deferred); it is not a criterion-3 failure |
| 4 | All 16 micro-interactions fire on their targets | ✓ **VERIFIED** | Probe `phase-08-micro`: 16 ledger ids, `ledger 11/4/1` (11 shipped / 4 owed-built / 1 out-of-scope `email.copy` = POLISH-04, v2, zero `src/` sites). IN-01 **tightened**: `cvTopSites ["src/components/magnetic-button.tsx"]` — the `data-cv-top` literal lives in exactly one file |
| 5 | Under `prefers-reduced-motion: reduce` the page is a clean static stacked document, and every declared fallback matches | ✓ **VERIFIED** | Probe `phase-08-fallback`: 32/32 cells, `reduce {cursorSlots:0, docCursor:auto, inlineOpacityZero:0, scopedInline:0, rail:"none", clip:"none", slotTransform:"none", darken:0, sticky:0}` vs `motionOn {darken:5, triggers:19}`; `noJs {shells:7, stacked:7, docCursor:"auto"}`. `phase-03-fallback.ts` unamended; `fallback-matrix.ts` byte-untouched. My unforced `lowEnd` observation (below) confirms the `lowEnd` cell rather than contradicting it |
| 6 | Keyboard order nav → sections → cards → contact with visible focus and no trap, ≥44px targets, decorative layers `aria-hidden`, one real heading per section | ✓ **VERIFIED** | Probe `phase-08-a11y`: cursor layer kinds `aria-hidden` (7 nodes: root/dot/ring/label + glow), 0 `tabindex` in `src/components/cursor/**`, 9 decorative kinds by file, belt `bareHead 1` with the highlight inside, `overflowXHidden 0`, debug overlay 3 readouts |
| 7 | No horizontal overflow at 320px; no heading collides with the timeline rail | ✓ **VERIFIED** | M-8 recorded: `overflow-x` literally `visible` on `html`/`body` at 320/768/1440, `scrollWidth` 320 at the top and at all six seams; `phase-06-timeline` pins `timelineEnclosesHeading: 0`. My read at 1440 confirms `scrollWidth` 1440 with the handoffs active |
| 8 | On throttled slow-4G / 4× CPU, Lighthouse reports LCP < 2.0s, CLS < 0.05, INP < 200ms; handoffs ~60fps; physics ≥45fps | ✗ **FAILED** | CLS ✓ `0.0063/0.0019`; INP ✓ `96 ms`; physics ✓ `16.97 ms ≈ 58.9 fps`. **Lighthouse's own LCP ✗ `3906.6 / 3875.7 ms` simulated and `2471.3 ms` devtools** — all > 2.0 s. Handoff: minimum ✓ `16.64 ms`, **mean ✗ `30.81 ms` (~32 fps)**, worst seam ✗ `16.6 fps` vs floor 60. The two substitutions are now **declared verbatim** (`R1-lcp-instrument`, `R2-handoff-frame-delta-instrument`) and both breaches are **asserted** (they red the suite if they vanish) — honest, but the criterion as written is still breached. No override applied |

**Score:** 6/8 verified · 1 present-behaviour-unverified · 1 failed

## Post-Review Fixes

All 16 review findings confirmed fixed in the codebase, not just in the fix report:

| Finding | Confirmed by |
|---|---|
| **CR-01** no `data-cursor` carriers | 15 carriers in source (`navbar-link.tsx` `nav`, `gravity-box.tsx` `drag`, `project-card.tsx` `view`, `project-image-slot.tsx` + `about-portrait.tsx` `media`, `contact.tsx` `text`) and 15 in the live DOM; `phase-08-cursor` clause 14 (`carriers ["drag","media","nav","text","view"] carrierFiles 6`) fails by name if one is removed |
| **CR-02** unguarded dynamic import | `gravity-box.tsx`: `alive` flag read at the resolve (`if (!alive) return` before `startEngine(mod)`), as the first statement of `startLoop`, and `alive = false` before `destroy()` |
| **WR-01** two-stage `closest` | `stateForTarget` now reads the attribute first from the nearest declaring ancestor; `CURSOR_TARGET_SELECTOR` only decides *whether* a state applies |
| **WR-02** origin paint | Latch `revealed` published from the tick; measured `rootOpacity 0` + empty ring transform before any pointer event |
| **WR-03** `view` ink colour | `CURSOR_VIEW_LABEL_COLOR` rides the `view` row; measured label colour `oklch(0.11492 0.00001 271.152)` on `view` vs the inherited `oklch(0.985 …)` elsewhere |
| **WR-04** `in` vs `Object.hasOwn` | `Object.hasOwn(CURSOR_FALLBACK_BG, behind)` in the tick's fallback branch |
| **WR-05** duplicated label keys | `CURSOR_LABEL_KEYS` declared first; the three rows read `labelKey: CURSOR_LABEL_KEYS.<x>` |
| **WR-06 / WR-07** perf calibration | Both instruments declared verbatim in the evidence file and asserted; both breaches asserted (probe prints `lighthouseLcpSimulatedMs 3906.6 … handoffMeanFrameDeltaMs 30.81 worstSeamFps 16.6`) |
| **WR-08** card-04 travel | `project-stack.tsx` comment no longer claims the composition "is reached"; records the measured regression. Container widening deliberately not applied |
| **WR-09** low-end sample window | Window opens on the first pointer position, not at mount (the cold-start second no longer decides) |
| **IN-01** double `data-cv-top` | Literal dropped; probe clause tightened to one file |
| **IN-02** `div` in `span` | Contact actions row is a `<span style="display:flex">` with `role="group"` |
| **IN-03** cross-section import | `MS_PER_SECOND` declared in `cursor-constants.ts` |
| **IN-04** icon-only underline carrier | Recorded as UI-SPEC conflict #26 |
| **IN-05** permanent `clip-path` | `unmaskedShells` collected; `removeProperty('clipPath')` in the same paired teardown that removes the scrim and the two sticky properties |

## Gaps

1. **✗ FAILED — Criterion 8 / QUALITY-06.** Lighthouse's own LCP is `3906.6 / 3875.7 ms` simulated and `2471.3 ms` devtools (all > 2.0 s) and the handoff mean frame delta is `30.81 ms` (~32 fps, worst seam 16.6 fps) against a ~60fps clause. CLS, INP and physics pass. The phase now records the substitutions and asserts the breaches, but has not applied an override. **This gap is closable by a human override** (suggested below) or by re-opening the phase.

**Suggested override** (the human's call — the phase deliberately did not self-apply it):

```yaml
overrides:
  - must_have: "On a throttled slow-4G / 4x CPU profile, Lighthouse reports LCP < 2.0s, CLS < 0.05 and INP < 200ms, the handoffs hold ~60fps and the physics stays >=45fps"
    reason: "Lighthouse's Lantern-simulated LCP over-reads on this localhost host; the largest-contentful-paint API trace under the same 4x CPU / slow-4G profile is 1336/1368 ms. The handoff frame delta is a display-cadence figure (the unthrottled control is worse at 42.71 ms) and the CDP main-thread cost is 3.04 ms/frame, inside the 8 ms budget."
    accepted_by: "<name>"
    accepted_at: "<ISO timestamp>"
```

## Human Verification

1. **Criterion 2 — inversion contrast on green.** All three backgrounds now measured; green is visible but ~1.26:1. Judge whether that satisfies "no unreadable moment at any seam". The `elementFromPoint` fallback that exists for this case never runs (Chromium supports the blend), so it is unverifiable by construction.
2. **Criterion 8 — accept the two substitutions as an override, or re-open the phase.**
3. **The low-end cursor gate.** Unforced in headless Chromium: the cursor mounted at the top of the page (60.3 fps) but **unmounted permanently** once the skills pile was in view (shared ticker 33.2 fps, worst frame 52.9 ms, < the 50 fps floor). The gate behaves exactly as `fallbackMatrix.cursorSystem.lowEnd` declares, so it is not a criterion failure — but the single 1000 ms window is latched with **no recovery path**, so a capable desktop that dips once loses the cursor silently for the session (WR-09's residual concern, reduced but not removed by the fix). Confirm on real hardware.

## Deferred

| Item | Addressed in | Evidence |
|---|---|---|
| The four project cards' zero sticky travel (Phase 6's stacked-cards read no longer occurs) | **Next milestone** (cross-section design pass) | WR-08 recorded it as a measured regression, not a limit: every card's `rectTop` frozen from scrollY 4477 (my own read: `235 / 761 / 1287 / 1814`). The mechanism is handoff #4's own `position: sticky; top: 0` write on `#projetos`, which pins the shell before any card reaches its own `top`; the container's flow height is **not** the limiting factor, so the review's proposed widening would restore no travel and is additionally blocked by `phase-06-projects.ts` (a HOLD probe pinning the exact calc string). Not a criterion-3 failure. The design decision is deferred deliberately |

## Milestone-Closure Notes (final phase of v1.0)

- **The milestone cannot close as complete while criterion 8 stands failed.** Six of eight criteria are verified, one is present-but-behaviour-unverified (a visual judgement), and one fails against its named instrument. The single actionable item is the override decision.
- **The audit will need to know:** (a) criterion 8 fails as written and awaits an override; (b) criterion 2's green contrast is marginal and its fallback is unexercised; (c) the projects stacked-cards moment regressed and is deferred; (d) `.planning/REQUIREMENTS.md` still reads `Pending` for CURSOR-01/02/03 and QUALITY-04/05/06 and `.planning/ROADMAP.md` still has Phase 8 unchecked and `5/6` in the progress table — none of these was reconciled by this phase or the fix pass; (e) `08-VALIDATION.md` is still `status: draft` / `nyquist_compliant: false`.
- `email.copy` (POLISH-04) remains the one micro-interaction deferred, correctly, to v2.

## Evidence

**Canonical clean-build gate — run by this verifier on a clean tree** (`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`), verbatim:

```text
TSC_OK
✔ No ESLint warnings or errors
LINT_OK
 ✓ Generating static pages (8/8)
Route (app)                                 Size  First Load JS
├ ● /[locale]                            42.7 kB         220 kB
├   ├ /pt-BR
├   └ /en
+ First Load JS shared by all             101 kB

ƒ Middleware                             43.3 kB
BUILD_OK
PROBETSC_OK
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
phase-08-cursor states ["default","link","nav","drag","view","media","text"] ringScales [1,1.7,1.3,2.4,3.2,2,0.6] … carriers ["drag","media","nav","text","view"] carrierFiles 6
phase-08-perf readings 61 … lcpInstrument "largest-contentful-paint API trace under 4x CPU / slow-4G" lighthouseLcpSimulatedMs 3906.6 handoffMinFrameDeltaMs 16.64 handoffMeanFrameDeltaMs 30.81 worstSeamFps 16.6 physicsFrameDeltaMs 16.97
phase-08-fallback systems 8 axes 4 cells 32 ledgerRows 32 … lowEnd {forced:true,cursorSlots:0} noJs {shells:7,stacked:7,docCursor:"auto"}
✓ all 34 probes passed
```

The byte line is **byte-identical** to `08-budget-baseline.txt` (`phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)`) — headroom still 62, no charged path moved.

**This verifier's own rendered reads** (production build, `npx next start -p 3930`, Playwright 1.64.1 bundled Chromium, 1440×900, `deviceScaleFactor: 1`):

```text
ORIGIN_BEFORE_POINTER {"rootOpacity":"0","ringScale":1,"ringInline":"","dotOpacity":"1","discOpacity":"0","labelText":""}
CENSUS {"total":15,"byState":{"nav":4,"media":5,"drag":1,"view":4,"text":1}}

state   point            ringScale  dot  disc  label          labelOpacity  labelColor
default h1 span (477,289)     1        1    0    —               0            oklch(0.985 0.001 106.423)
link    github a (627,433)   1.7       0    0    —               0            oklch(0.985 0.001 106.423)
nav     nav li (308,25)      1.3       0    0    —               0            oklch(0.985 0.001 106.423)
drag    physics box         2.4       0    0    drag            1            oklch(0.985 0.001 106.423)
view    project card         3.2       0    1    view project    1            oklch(0.11492 0.00001 271.152)
media   image slot           2         0    0    open            1            oklch(0.985 0.001 106.423)
text    email a              0.6       1    0    (stale)         0            oklch(0.985 0.001 106.423)

ring inline transforms: scale(1.7,1.7) / scale(2.4,2.4) / scale(3.2,3.2) / scale(0.6,0.6)  ← the state tween moves
REDUCE {"slots":0,"htmlCursor":"auto"}      TOUCH {"slots":0,"hoverFine":false}      ERRORS []

LOW-END GATE (unforced): A_TOP {at300:5, at1600:5} · C_TOP_FPS {rAF fps:60.3, after:5} · B_SKILLS {at300:5, rAF fps:33.2 worstDelta:52.9ms, after:0}
INVERSION (48x48 crop, centre row): dark 0.704 vs 0.135 | cream 0.153 vs 0.873 | green 0.566 vs 0.439
HANDOFFS: darkenChildren 5, stickyShells 5, clipPath ["experiencia"]; cards rectTop 235/761/1287/1814 (frozen); up-sweep -> scrollY 0, 5/5, no stuck pin
```

**Anti-pattern scan.** No `TBD`/`FIXME`/`XXX` in any file this phase modified. `git diff --stat 65ec6d5..HEAD -- docs/ src/components/ui/` is **empty** (CONVENTIONS (e) untouched, C11 held). All 14 fix commits present (`e7471f7`…`c6e02db`).

---

_Verified: 2026-10-19_
_Verifier: the agent (gsd-verifier)_

## VERIFICATION COMPLETE

**Status:** `gaps_found` — **Score:** 6/8 criteria verified (1 present-behaviour-unverified, 1 failed)

**Per criterion:** ✓ 1 (the cursor's 7 states, labels, mount gates) · ✓ 3 (6 handoffs, reversal, unmask) · ✓ 4 (16 micro-interactions) · ✓ 5 (reduced-motion, 32-cell matrix) · ✓ 6 (a11y floor) · ✓ 7 (320px) — **⚠️ 2** (inversion; green marginal, fallback unexercised) — **✗ 8** (Lighthouse LCP and handoff mean).

**Cursor re-verification: PASSED.** Gap 1 / CR-01 is genuinely closed. 15 carriers in the live DOM (`nav 4, media 5, drag 1, view 4, text 1`); all 7 states resolve with their spec geometry (`1 / 1.7 / 1.3 / 2.4 / 3.2 / 2 / 0.6`); the ring's transform now carries the scale, so the quickTo-cancellation defect is gone; labels render real strings (`drag` / `view project` / `open`) with the `view` ink colour; the layer is held at `opacity 0` until a pointer position exists; reduce → 0 slots + `cursor: auto`, touch → 0 slots.

**Criterion-8 adjudication: FAILS as written** — not "holds", not "recorded override". Lighthouse's own LCP is 3906.6 / 3875.7 ms simulated and 2471.3 ms devtools (> 2.0 s) and the handoff mean is 30.81 ms (~32 fps, worst seam 16.6 fps). The fix pass made it *honest* (both substitutions declared verbatim, both breaches asserted so they cannot silently vanish) without making it *true*. Closable by a human `overrides:` entry, suggested above.

**Gaps (1):** criterion 8 / QUALITY-06.

**Human verification (3):** criterion 2's green contrast (~1.26:1) + the never-exercised `elementFromPoint` fallback; the criterion-8 override decision; and the low-end gate — unforced in headless Chromium the cursor unmounted permanently once the physics pile ran (33.2 fps < the 50 fps floor), latched with no recovery path.

**Deferred (1):** the projects cards' zero sticky travel — a measured regression of Phase 6's stacked-cards read, mechanism named (handoff #4's own sticky write), design decision deferred to the next milestone.

**Milestone note:** the milestone cannot close as complete while criterion 8 fails; `REQUIREMENTS.md` (CURSOR-01/02/03, QUALITY-04/05/06 still `Pending`), `ROADMAP.md` (Phase 8 unchecked, `5/6`) and `08-VALIDATION.md` (`draft`) were never reconciled.
