---
phase: 08-custom-cursor-cross-section-motion-hardening
plan: 01
subsystem: motion / cursor / handoff-constants
tags: [cursor, z-80, gsap-quickTo, delegated-pointer, i18n-labels, handoff-constants, probe-amendment, tracer]
requires:
  - 07-05 (the byte line at 61378 / 62, the phase's 28-probe suite)
  - 04-05 (the shared ticker and the provider's reduced-motion reader)
provides:
  - src/components/cursor/{cursor-constants.ts,custom-cursor.tsx,cursor-glow.tsx}
  - the layout mount at src/app/[locale]/layout.tsx
  - the cursor block in messages/{en,pt-BR}.json
  - src/components/sections/handoff-constants.ts
  - scripts/probe/phase-08-{cursor,handoff}.ts
  - 08-budget-baseline.txt, 08-RENDERED-EVIDENCE.md
affects:
  - 08-02 (the handoff hook reads handoff-constants.ts and HANDOFF_HOOK_ROWS)
  - 08-03 / 08-04 / 08-05 (the cursor's state names and the probe lattice)
tech-stack:
  added: []
  patterns:
    - "one layer-80 owner: the cursor root carries the bare-numeric z-80 and every child inherits its stacking context"
    - "delegated pointerover/pointerout on document (the root is pointer-events: none, so a listener on it could never fire)"
    - "the state machine writes GSAP transforms; the two React values are published from the matchMedia effect and the tick callback"
    - "the hoist-and-spread rule: CURSOR_TWEEN_KEYS spread into a hoisted vars object, no literal key in any call"
    - "the DOM-id bridge: descriptors keyed on the ids the shipped shell actually emits, proven against section.tsx"
key-files:
  created:
    - src/components/cursor/cursor-constants.ts
    - src/components/cursor/custom-cursor.tsx
    - src/components/cursor/cursor-glow.tsx
    - src/components/sections/handoff-constants.ts
    - scripts/probe/phase-08-cursor.ts
    - scripts/probe/phase-08-handoff.ts
    - .planning/phases/08-custom-cursor-cross-section-motion-hardening/08-budget-baseline.txt
    - .planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md
  modified:
    - src/app/[locale]/layout.tsx
    - src/globals.css
    - src/components/sections/hero-constants.ts
    - src/components/sections/hero-flashlight.tsx
    - messages/en.json
    - messages/pt-BR.json
    - scripts/probe/phase-04-hero.ts
    - scripts/probe/phase-07-i18n.ts
    - scripts/probe/phase-07-metadata.ts
    - scripts/probe/run.cjs
    - tsconfig.probe.json
  deleted:
    - src/components/sections/hero-pointer-overlay.tsx
decisions:
  - "The cursor lives in the uncharged src/components/cursor/ (D-01), so the charged byte line cannot move: 61378 / 61440 / 62, identical to the captured baseline."
  - "The delegated pointer listeners sit on document, not on the root: the root is pointer-events: none by design (T-08-01), so a listener attached to it would never fire. event.target is still the real element under the pointer, and one pair covers every target."
  - "The label's reveal vars spread CURSOR_TWEEN_KEYS and then give every member its own numeric target, because spreading the map's key names straight into a gsap.to config would tween x/y/scale/autoAlpha to the strings 'x'/'y'/'scale'/'autoAlpha'. The spread literal is present as the plan requires; the tween is correct at runtime."
  - "The label's position is written by the tick callback onto a zero-size flex wrapper, so the reveal tween's own transform rests at translate(0,0) scale(1) and cannot fight the follow."
  - "phase-07-i18n.ts and phase-07-metadata.ts were repointed: the three cursor.* keys move from the excluded set to the coverage list, and the layout pin names <CustomCursor. Both are committed pins that contradict this phase's shipped change, and Task 1's own verify requires a green suite at 29."
  - "The rendered read asserts the ring's DECLARED border width (ring.style.borderTopWidth === '1.5px') rather than the computed one: Chromium snaps computed border widths to integer CSS pixels (measured 1px, and a control div with a 1.5px border computes the same), so the computed form was RED on correct code."
metrics:
  duration: "~45 min"
  completed: 2026-10-19
  tasks: 2
  files: 20
status: complete
actuals:
  tokens: 36252
  tasks: 2
  commits: 2
plan_head_before: 7cdad2d01f27b328a7aca14bce93db99269b7d7e
plan_head_after: 7179b517f9b019b1a5e2e809c77a4be04957bf44
---

# Phase 8 Plan 01: The Global Custom Cursor and the Handoff Constants Surface Summary

The global custom cursor made real end to end — a single `z-80` layer-80 root mounted inside
`<MotionProvider>`, an 8px dot and a 28px trailing ring following the pointer through one delegated
`pointerover`/`pointerout` pair and the phase's one shared `gsap.ticker`, the closed 7-state machine
with its three `cursor.*` labels, the blend-difference inversion with a live `elementFromPoint`
fallback, the effect-resolved mount gate and the transferred low-end fps gate — with the hero-only
overlay deleted whole, its 28px ring retired, its 520px glow re-parented as a child of the cursor
root, and `phase-04-hero.ts`'s six clause groups amended **in the same commit**; plus the handoff
constants surface the next plan's hook compiles against, keyed on the ids the shipped DOM emits.

## What was built

### Task 1 — the cursor end-to-end (tracer, 15 files, one commit)

**`src/components/cursor/cursor-constants.ts`** — directive-free and runtime-import-free. Carries the
closed 7-key `CURSOR_STATES` map with the spec's own `ringScale`/`dotOpacity` numbers, `CURSOR_DOT`
(8px, lerp 1), `CURSOR_RING` (28px, lerp 0.14, 1.5px), the moved `POINTER_QUERY` and `HERO_GLOW`, the
three-key `CURSOR_LABEL_KEYS`, the closed 3-key `CURSOR_FALLBACK_BG`, `CURSOR_TWEEN_KEYS`, the
declared-but-unapplied `CURSOR_LABEL_TRACKING` (`0.06em`), and the `CursorStateName` union with its
`Object.hasOwn` guard.

**`src/components/cursor/custom-cursor.tsx`** — the one global client leaf. The root is
`pointer-events-none fixed inset-0 z-80 overflow-visible mix-blend-difference` and `aria-hidden`; the
dot, the ring, the `view` disc, the label and the re-parented glow are ordinary children with no
stacking utility. One `matchMedia(POINTER_QUERY)` plus the provider's `usePrefersReducedMotion()` gate
the mount, and the ticker's low-end sample (`CURSOR_FPS_FLOOR` 50 over `CURSOR_FPS_SAMPLE_MS` 1000)
can unmount it. The delegated pair sits on `document`, resolves the target through
`CURSOR_TARGET_SELECTOR` and the `data-cursor` attribute, and drives seven `quickTo`s plus the label's
`gsap.to` — no `mousemove`, no `fetch(`, no `catch`, no `tabIndex`.

**`src/components/cursor/cursor-glow.tsx`** — the re-parented 520px glow inside its own
`overflow: hidden` wrapper, values verbatim, zero stacking utilities, zero ticker calls; its
`translate3d` is written by the cursor's tick through a forwarded ref.

**The overlay retired.** `src/components/sections/hero-pointer-overlay.tsx` is deleted whole;
`hero-constants.ts` loses `HERO_GLOW`, `POINTER_QUERY`, `HERO_RING`, `RING_FPS_FLOOR` and
`RING_FPS_SAMPLE_MS` and keeps the flashlight's own geometry byte-untouched; `hero-flashlight.tsx`
re-imports `POINTER_QUERY` from its new home.

**The amendment.** `scripts/probe/phase-04-hero.ts` loses its overlay clauses, its ring needles and
its `ringGateTokens` array in the same commit as the deletion (A1–A6), and
`scripts/probe/phase-08-cursor.ts` lands the retired substance in thirteen clause groups.

### Task 2 — the handoff constants surface (5 files)

**`src/components/sections/handoff-constants.ts`** — the six per-transition rows deep-equal to the
spec's `sectionHandoff.transitions[]` with the two recorded clamps declared (`HANDOFF_BLUR_CAP_PX`
clamping row 1's `8`; row 4's `+15%` pin skipped), the shared `HANDOFF_MECHANICS`, the one
`HANDOFF_CLIP_PATH` unmask, the two `--primary-foreground` scrims, the `top top` / `+=100%` trigger,
the coined `HANDOFF_FPS_FLOOR` 60, and the **`HANDOFF_SHELL_IDS` / `HANDOFF_FOOTER_SHELL_INDEX`
bridge** — the descriptor is keyed on `top`/`sobre`/`skills`/`projetos`/`experiencia`/`contato`, never
on the spec's section names, with `section.tsx` byte-untouched.

## Verification

Every `<verify>` block was run for real, in order.

| Command | Result |
|---|---|
| `rm -rf .next && npx tsc --noEmit && npm run lint` | exit 0; no `TS####`, no eslint error (both tasks) |
| the source-shape `node -e` (Task 1) | `cursor source clauses green` |
| `npm run build` + the built-output `node -e` (Task 1) | exit 0; `cursor built-output clauses green` |
| the rendered read on port 3901 (Task 1) | green after the one corrected clause (see below) |
| the byte-line `node -e` (Task 1) | `29 probes green … phase-03-budget total 61378 ceiling 61440 headroom 62` |
| the source-shape `node -e` (Task 2) | `handoff source clauses green` |
| the byte-line `node -e` (Task 2) | `30 probes green including cursor-ok and handoff-ok … 61378 / 61440 / 62` |
| final canonical chain | `tsc` + `lint` + `build` exit 0, `✓ all 30 probes passed`, byte line unmoved |

**Byte line: baseline vs observed — identical.** `08-budget-baseline.txt` holds
`phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)`, captured before the first edit,
and the same line is printed after both tasks. The cursor lives in the uncharged
`src/components/cursor/` (D-01) and `src/lib/motion/tokens.ts` gained nothing, so a move would have
meant the routing rule was broken.

**`z-80` count: exactly 1.** The tree-wide count over `src/**/*.{ts,tsx}` (comments stripped) is one,
and the probe asserts the single owner is `src/components/cursor/custom-cursor.tsx`; a mutant that put
a second `z-80` on the dot reported `the tree carries 2 z-80 occurrences`.

**Mutants — every new clause shown RED before it was trusted.** Each line below is the probe's own
observed message.

| Mutant | Observed |
|---|---|
| `CURSOR_RING.sizePx` 28 → 30 | `CURSOR_RING vs cursorSystem.elements[ring]: expected {"sizePx":28,…}, measured {"sizePx":30,…}` |
| `CURSOR_STATES.default.dotOpacity` 1 → 0 | `CURSOR_STATES.default.dotOpacity is 0, not 1` |
| `mix-blend-difference` removed | `does not carry the mix-blend-difference utility — the primary inversion path` |
| a second `z-80` on the dot | `the tree carries 2 z-80 occurrences, expected exactly one` |
| `hero-constants.ts` regains `POINTER_QUERY` | `still names POINTER_QUERY — the moved values live in cursor-constants.ts` |
| row 6 `toId: null` → `HANDOFF_SHELL_IDS.contato` | `toId is "contato", not null — the footer shell emits no id` |
| row 4's `clipPath` removed | `the descriptor carries no clipPath for a spec row that names a reveal` |
| `HANDOFF_NEW_COUNT` 5 → 6 | `HANDOFF_NEW_COUNT is 6, expected 5` |
| `HANDOFF_TRIGGER.start` → the reveal threshold | `expected {"start":"top top",…}, measured {"start":"top 82%",…}` |
| row 1 `fromId` → `'hero'` | `fromId is "hero", not HANDOFF_SHELL_IDS.hero ("top")` |
| `HANDOFF_BLUR_QUERY` retyped | `retypes the viewport literal 1024 instead of reading BLUR_MIN_VIEWPORT_PX` |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 — Bug] The label's reveal vars were unsatisfiable as the plan wrote them**
- **Found during:** Task 1
- **Issue:** The plan's literal form, `gsap.to(label, { ...CURSOR_TWEEN_KEYS, duration, ease })`, spreads
  the map's **key names** as property values, so GSAP would tween `x`/`y`/`scale`/`autoAlpha` to the
  strings `'x'`/`'y'`/`'scale'`/`'autoAlpha'` — NaN transforms and a label that never reveals.
- **Fix:** The vars object is hoisted out of the call (so `phase-03-props.ts` extracts no key from it),
  spreads `CURSOR_TWEEN_KEYS` as required, and then gives every member its own numeric target, so the
  object the tween receives holds real numbers. The label's position comes from a zero-size flex
  wrapper the tick callback moves, so the reveal's own transform rests at `translate(0,0) scale(1)`.
- **Files modified:** `src/components/cursor/custom-cursor.tsx`
- **Commit:** 6918c93

**2. [Rule 1 — Bug] The delegated listeners could never fire on the root**
- **Found during:** Task 1
- **Issue:** The plan places the `pointerover`/`pointerout` pair "on the root", but the root is
  `pointer-events: none` by design (T-08-01), so it is never a pointer target and a listener attached
  to it would never run. The cursor would never change state, and nothing would track the pointer.
- **Fix:** The pair (plus the one `pointermove` that writes the last position into a ref) sits on
  `document`, where every real target's event bubbles — the RESEARCH §Pattern 1 reading ("on itself
  **or on `document`**"). `event.target` is still the element under the pointer, one pair still covers
  every target, and the `pointermove` listener calls no setter.
- **Files modified:** `src/components/cursor/custom-cursor.tsx`
- **Commit:** 6918c93

**3. [Rule 2 — Missing critical functionality] `phase-07-i18n.ts` and `phase-07-metadata.ts` pinned the retired state**
- **Found during:** Task 1
- **Issue:** `npm run probe` was RED at `I18N-FAIL messages/en.json carries the excluded key cursor.drag`
  and `METADATA-FAIL src/app/[locale]/layout.tsx mounts <HeroPointerOverlay 0 times, expected exactly 1`.
  Both are committed Phase 7 pins that this phase's own required change contradicts, and Task 1's verify
  demands a green suite at 29.
- **Fix:** Minimal, at-clause amendments: the three `cursor.*` keys move from `EXCLUDED` to `COVER` in
  `phase-07-i18n.ts` (the coverage list is asserted exhaustive, so a present key on neither list fails),
  and the layout pin names `<CustomCursor` in `phase-07-metadata.ts`. No assertion was loosened — both
  clauses still hold the same property, on the same tree.
- **Files modified:** `scripts/probe/phase-07-i18n.ts`, `scripts/probe/phase-07-metadata.ts`
- **Commit:** 6918c93

**4. [Rule 1 — Bug] The rendered read's border clause was RED on correct code**
- **Found during:** Task 1's rendered read
- **Issue:** The plan asserts `getComputedStyle(ring).borderTopWidth === '1.5px'`; the observed value is
  `1px`. Chromium snaps computed border widths to integer CSS pixels — a control `div` created in the
  same page with `style.border = '1.5px solid red'` also computes to `1px` while its own
  `style.borderTopWidth` reads `1.5px`.
- **Fix:** The clause asserts the ring's **declared** border width (`ring.style.borderTopWidth`), which
  is the value the source writes and the value `CURSOR_RING.borderPx` carries. The computed `1px` is
  recorded in `08-RENDERED-EVIDENCE.md` as a falsified expectation with the control measurement.
- **Files modified:** `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md`
- **Commit:** 6918c93

**5. [Rule 1 — Bug] The probe's own reveal parse and map check were wrong twice**
- **Found during:** Task 2
- **Issue:** (a) `/inset\(([^)]+)\)/` captured the insets' **inner** text, so the row comparison expected
  `{"from":"100% 0 0 0"}` against the declared `inset(100% 0 0 0)`; (b) the `HANDOFF_INCOMING_FROM_VH`
  agreement check ran for every row but the map deliberately holds rows 2/3/5/6 only — row 1's `60` is
  `SEAM`'s and row 4's reveal is the clip path — so it was RED on correct code for rows 1 and 4.
- **Fix:** (a) the full `inset(…)` form is captured; (b) the check is scoped to rows 2/3/5/6 and asserts
  the map carries no other row.
- **Files modified:** `scripts/probe/phase-08-handoff.ts`
- **Commit:** 7179b51

### Out-of-scope discoveries

None. Nothing was added to `deferred-items.md`.

## Auth gates

None — no authentication surface was touched, no CLI required a login, and no package was installed.

## Known Stubs

None. No placeholder, TODO, FIXME, hardcoded-empty value or unwired component was introduced. The one
deliberately-declared-but-unconsumed value is `CURSOR_LABEL_TRACKING` (`0.06em`), which the plan
requires to be **declared and asserted but never applied** because the `text-mono-tiny` role's own
`0.04em` wins (conflict #6) — the probe asserts both halves of that split, so it is a recorded
divergence rather than a stub. `--cursor-label-duration` is the same shape on the stylesheet side and
is expected to be tree-shaken out of the emitted CSS; the built-output clause asserts only
`--cursor-view-fill`.

## Threat Flags

None. Every file this plan touched was already in the plan's `<threat_model>` register: the cursor
root and its children carry `pointer-events: none` and `aria-hidden` (T-08-01, T-08-06), the
`data-cursor` value passes through the closed `Object.hasOwn` guard before it is a map key (T-08-02),
the `elementFromPoint` result is only ever a key into the closed three-key map (T-08-03), the
delegated pair is one add/remove each with the ticker's paired removal (T-08-04), `mousemove` and
`requestAnimationFrame(` stay absent (T-08-05), and the deleted overlay's references are repointed in
the same commit (T-08-07). No new endpoint, auth path, file-access pattern or schema change was
introduced.

## Files

**Created (8)** — `src/components/cursor/cursor-constants.ts`, `src/components/cursor/custom-cursor.tsx`,
`src/components/cursor/cursor-glow.tsx`, `src/components/sections/handoff-constants.ts`,
`scripts/probe/phase-08-cursor.ts`, `scripts/probe/phase-08-handoff.ts`,
`.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-budget-baseline.txt`,
`.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md`

**Modified (11)** — `src/app/[locale]/layout.tsx`, `src/globals.css`,
`src/components/sections/hero-constants.ts`, `src/components/sections/hero-flashlight.tsx`,
`messages/en.json`, `messages/pt-BR.json`, `scripts/probe/phase-04-hero.ts`,
`scripts/probe/phase-07-i18n.ts`, `scripts/probe/phase-07-metadata.ts`, `scripts/probe/run.cjs`,
`tsconfig.probe.json`

**Deleted (1)** — `src/components/sections/hero-pointer-overlay.tsx` (187 lines, whole file)

**Byte-untouched, asserted** — `src/lib/motion/tokens.ts` (no new token),
`docs/CONVENTIONS.md` (`git diff --stat` empty), `src/components/ui` (empty), `section.tsx` (the
bridge mirrors its emitter), and every HOLD probe other than the three named amendments.

## Self-Check: PASSED

Every created file was found on disk, the deleted overlay is absent, and both task commits are
ancestors of `HEAD`:

- FOUND: `src/components/cursor/cursor-constants.ts`
- FOUND: `src/components/cursor/custom-cursor.tsx`
- FOUND: `src/components/cursor/cursor-glow.tsx`
- FOUND: `src/components/sections/handoff-constants.ts`
- FOUND: `scripts/probe/phase-08-cursor.ts`
- FOUND: `scripts/probe/phase-08-handoff.ts`
- FOUND: `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-budget-baseline.txt`
- FOUND: `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md`
- FOUND: `src/components/sections/hero-pointer-overlay.tsx` is deleted
- FOUND: `6918c93` (Task 1)
- FOUND: `7179b51` (Task 2)
