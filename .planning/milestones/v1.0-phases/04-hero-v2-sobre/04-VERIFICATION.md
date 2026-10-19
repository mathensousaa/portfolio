---
phase: 04-hero-v2-sobre
verified: 2026-10-17T22:21:00Z
status: human_needed
score: 9/9 must-haves verified
covered_digest: "v3:sha256:0947281399a1db6a8c4195e13fdaf1e81a6776ba145ae1b8c423cc2644e106ad"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 8/9
  gaps_closed:
    - "Criterion 1 — the entrance's nav-stagger step (G1): the step is now an explicit-end `timeline.fromTo(navTargets, { y, autoAlpha: 0 }, { ...NAV_STAGGER_TO }, …)` with a literal destination (`autoAlpha: 1`, `y: 0`) and a completion `clearProps`. All five `[data-nav-item]` leaves rest at computed `opacity: 1 / visibility: visible` with an EMPTY inline style (`hiddenAfterEntrance: []`) in /en and /pt-BR, production and dev."
    - "ABOUT-04 / D-16 (G2): the inert −56px offset is now recorded as `WINDOWS.md` entry 16 (`open`, `kind: deviation`, owner Phase 7 / HEADER-04) and cited by the additive `Deferred` section of `04-RENDERED-EVIDENCE.md` — the silence D-16 named is closed."
  gaps_remaining: []
  regressions: []
covered_files:
  - src/app/[locale]/page.tsx
  - src/app/[locale]/layout.tsx
  - src/components/sections/hero.tsx
  - src/components/sections/hero-flashlight.tsx
  - src/components/sections/hero-pointer-overlay.tsx
  - src/components/sections/hero-seam.tsx
  - src/components/sections/hero-constants.ts
  - src/components/sections/about.tsx
  - src/components/sections/about-portrait.tsx
  - src/components/sections/about-cta.tsx
  - src/components/sections/entrance-screen.tsx
  - src/components/motion/reveal.tsx
  - src/lib/presentation/social-links.ts
  - src/lib/motion/tokens.ts
  - src/providers/motion-provider.tsx
  - src/globals.css
  - messages/en.json
  - messages/pt-BR.json
  - scripts/probe/phase-04-hero.ts
  - scripts/probe/phase-04-data.ts
  - scripts/probe/phase-04-entrance.ts
  - scripts/probe/phase-04-about.ts
  - docs/CONVENTIONS.md
  - .planning/WINDOWS.md
  - .planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md
human_verification:
  - test: "Run `next dev` (and `next start`) on a free port, open `/en` in a fresh context, and watch one first visit at real frame rate."
    expected: "The six steps read in the declared order (curtain wipe → ignite → unmask → nav stagger → lead + socials → cue) as one continuous entrance, with no un-curtained flash."
    why_human: "The order is deterministic by construction (one `gsap.timeline()` placing six tweens at absolute times 0/0.5/0.7/1.1/1.3/1.6, all positions read from the spec and asserted by `phase-04-entrance`), and the no-flash property is measured (gate `play` at commit, curtain `display: block` pre-wipe). What no harness can rank is the *perceptual* reading — both the executor's first-change sampler and this verifier's fail to rank the steps, which is a limit of the metric, not evidence against the implementation."
  - test: "Scroll the hero→Sobre seam at a normal speed and judge whether the fade group's share of the scroll span (roughly the first half) reads as intended or as too inert."
    expected: "Either 'fine as shipped' or a note that the three parallel fade tweens want an explicit duration."
    why_human: "The contract pins the fade *order* only; the split is a judgement call no probe carries. Carried unchanged from the previous report — no fix touched the seam."
  - test: "Judge the recorded residues as shipped: the curtain keeping an inline `opacity: 0` under `reduce` (1 node, un-painted, not removed), the flashlight's raw mask write surviving behind `display: none`, and the hero shell's `translate(0px, 0px)` identity matrix after a full seam round trip."
    expected: "A decision on whether each is acceptable as shipped or becomes a follow-up."
    why_human: "Each is visually inert by measurement but a literal deviation from a written clause. The verifier's judgement (all acceptable) is not a substitute for the owner's."
deferred:
  - item: "G2 — the `Ver experiência` CTA's −56px `LENIS_ANCHOR_OFFSET` is inert at runtime"
    adjudication: "Criterion 8 is MET; the deferral is honest and properly owned. Criterion 8's text is 'the CTA jumps to `#experiencia`' — verified (converges to `scrollY 3393`, `#experiencia` rect top 0, heading 112, smooth). The −56px offset is NOT part of criterion 8's wording; it is D-16's implementation instruction, whose stated requirement was that Phase 4 must not *silently* pick the plain-anchor path. The silence is now closed: `WINDOWS.md` entry 16 (`open`, `kind: deviation`, owner Phase 7 / HEADER-04) plus the additive `Deferred` section in `04-RENDERED-EVIDENCE.md`. Nothing left unmet for Phase 4."
    owner: "Phase 7 (HEADER-04)"
  - item: "CR-01 / WINDOWS entry 11 — the reduced-motion reverse-toggle guard is 'preventive, not demonstrated'"
    adjudication: "A documented limit, not a Phase 4 gap. The observable criterion (the toggle applies cleanly, no error boundary, no crash) is re-verified here on a clean production build AND under `next dev` (StrictMode) at five offsets. The fix's *necessity* remains unproven because the crash could not be made to reproduce even with the phase-3 fix diagnostically reverted. Entry 11 is `fixed`; the limit is recorded in its own `reason`. No action owed by Phase 4."
    owner: "Phase 3 (entry 11, closed) — carried as a known limit"
gaps: []
audit_acknowledged:
  milestone: v1.0
  at: 2026-10-19
  status: human_needed
---

# Phase 4: Hero v2 & Sobre Verification Report

**Phase Goal:** The first scroll reads as one continuous scene — an entrance that ignites the hero, then Sobre rising over it as the hero yields.
**Verified:** 2026-10-17T22:21:00Z
**Status:** human_needed
**Re-verification:** Yes — after gap closure (04-06, 04-07) and the code-review fix pass (11/11)

## Goal Achievement

The phase's only blocker (G1) is closed with a mechanism that is structurally immune to the failure mode and re-read in a browser; its warning (G2) is disposed of as an honest, owned deferral; and all eleven code-review findings are fixed, verified in source, and pinned by probe clauses. Every one of the nine ROADMAP success criteria now resolves to machine-checkable evidence — the gate chain is green, the budget holds at 82 B, and the rendered claims were re-read on a clean production build and under `next dev`.

The phase goal is nonetheless a *perceptual* claim ("reads as one continuous scene"), and the entrance's six steps still cannot be ranked by any first-change metric. Those irreducible judgements are carried in Human Verification; nothing automated is missing.

### Observable Truths

| # | Truth (ROADMAP criterion) | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Loading runs the full entrance in order and it plays once per session, never replaying on scroll | ✓ VERIFIED | **G1 closed.** Prod (`next start` 3111) and dev (`next dev` 3411), fresh context, `/en` + `/pt-BR`: `[data-nav-item]` = 7 nodes, 5 leaves (`SPAN ms`, `LI Home/Início`, `LI Links`, `BUTTON Download CV/Baixar CV`, `DIV PT-BR\|EN`) all `computed opacity 1 / visibility visible` with **inline `""`** → `hiddenAfterEntrance: []`. Mechanism in source: `entrance-screen.tsx:228-233` `timeline.fromTo(navTargets, { y, autoAlpha: 0 }, { ...NAV_STAGGER_TO }, …)` where `NAV_STAGGER_TO = { y: 0, autoAlpha: 1, …, clearProps: NAV_CLEAR_PROPS }` (`:101-108`). Once-per-session: `sessionStorage['portfolio_visited']='true'`, gate settles to `skip`, curtain `display: none`; a client-side locale remount did **not** replay (marker alive = no document reload; curtain `display: none` throughout). Order is deterministic by construction: one `gsap.timeline()` with absolute positions `[0,0.5,0.7,1.1,1.3,1.6]`, asserted equal to the spec at run time (`phase-04-entrance` clause 3). *Perceptual ranking → Human Verification 1* |
| 2 | The pointer moves the flashlight across three layers at 180/80 idle and 300/130 pointer with the 520px glow and 28px ring; after 4 s of stillness it breathes | ✓ VERIFIED | Geometry/surface unchanged and probe-green (`phase-04-hero` `idleMid 180 … pointerCore 130`, glow `520/0.22/70/−260`, ring `28/1.5/−14`). **CR-01 fixed** — behavioural re-read (prod): breath mid-flight `opacity 0.8873, scale 0.9799`, then a pointer move → **`opacity 1, transform none`** (exact rest; `hero-flashlight.tsx:127-139` `breath.revert()`). **WR-04 fixed** — a pointerless visitor breathes: no pointer ever moved, `opacity 1` at ~4.0 s then `0.9383` with `matrix(1.0071…)` at ~5.5 s (`:171-180` guard `state === 'tracking' || state === 'idle'`). Pinned by `phase-04-hero` clause 11 |
| 3 | On a touch device the torch auto-drifts instead of following a pointer, and no ring is mounted | ✓ VERIFIED | Read I (coarse context): `fineMatches false`, `coarseMatches true`, glow 0 / ring 0 / overlay 0; mid-layer transform drifts while the mask stays at the idle centre. Source unchanged by the fix pass; `phase-04-hero` drift/`POINTER_QUERY` clauses green |
| 4 | Under reduced motion the hero renders a static cream core at centre with no breathing and no ring | ✓ VERIFIED | Read C (offsets 0/1500/3000): base `oklch(0.98611 0.03648 102.074)`, mid/core `display: none`, box mask `""`, glow 0, ring 0, Sobre reveals `1/none`. Re-confirmed structurally by the toggle reads below (10 reveal wrappers survive) |
| 5 | The lead and the GitHub/LinkedIn socials render from the Phase 2 hooks; a payload change changes the copy with no component edit | ✓ VERIFIED | `phase-04-data` green (`getResumeCalls 1`, `heroLiterals 0`, `clientDirectives 0`); M8 shows both labels and both `href`s follow a swapped mock with `hero.tsx` untouched. Recorded deviation D-03: the *lead* is chrome (`messages.hero.description`), a locked discuss-time decision |
| 6 | Scrolling into Sobre scales, blurs and darkens the hero while Sobre rises; the fade group leaves first, the flashlight collapses; scrolling back reverses cleanly with no snap | ✓ VERIFIED | Read F (fade group `cue 1→0`, `lead 1→0.283→0.0041→0` before any shell transform; 480 → `scale(0.9877)/blur(1.8467px)/darken 0.1077`; reversal byte-identical at 540/480) + read J (scrollY 800: exact endpoints `translate(0px,-40px) scale(0.96)`, `blur(6px)`, darken `0.35`, Sobre `translate(0px,0px)`, collapse `0`). `phase-04-about` seam clause green. Residue: identity matrix, not `none` |
| 7 | Sobre shows eyebrow `01` and a display heading with the serif italic accent; the portrait uses `next/image` with the dashed placeholder fallback | ✓ VERIFIED | Read K (both locales): eyebrow `01 — sobre`/`01 — about` as `<p>`; one `<h2 id="sobre-heading">`; accent `font-serif text-tertiary italic` → `Source Serif 4` italic at `oklch(0.52134 0.08465 157.641)`; placeholder 1 node, `#sobre img` 0, `stroke-dasharray: 6px, 6px`. **WR-03 fixed** — `about-portrait.tsx:41` gates the `<Image>` on `avatarUrl.startsWith('/')`, so a remote source degrades to the placeholder instead of throwing during render (pinned by `phase-04-about`'s `startsWith('/')` clause) |
| 8 | Sobre's paragraphs and photo reveal on scroll, and the `Ver experiência` CTA jumps to `#experiencia` | ✓ VERIFIED | `phase-04-about`: four `Reveal` wraps at `SOBRE_REVEAL.durationS`, delays 0/0.08/0.16/0.24; the paragraph filter is now a real guard (`about.tsx:42-44`, IN-05). CTA re-read (prod, no harness auto-scroll, dispatched from the page): `scrollY 0 → 3393`, `#experiencia` rect top **0**, `headingRectTop 112`, `hash ""`, monotonic trace → 3393. Warning: the −56px token is inert (see Deferred / G2) |
| 9 | At 320px the hero title and the Sobre heading wrap without horizontal overflow | ✓ VERIFIED | Re-read (prod, both locales, 320×800): `innerWidth 320`, `documentElement.scrollWidth 320`, `body.scrollWidth 320`, `overflowX "visible"`, hero title `256×88` at 44px line-height → **2 lines**, Sobre row `flex-direction: column`, `#sobre` width 320 |

**Score:** 9/9 criteria verified (0 present-but-behavior-unverified, 0 overrides applied)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `src/components/sections/entrance-screen.tsx` | CSS-gated curtain on `z-85`, one global timeline | ✓ VERIFIED | Was STUB (partial) at G1. Now: explicit-end `fromTo` + completion `clearProps`; `hasVisited()` gate-write-back (WR-01); `ENTRANCE_SKIP` constant. All five carriers rest |
| `src/components/sections/hero-flashlight.tsx` | Three-layer mask writer on the shared ticker | ✓ VERIFIED | `breath.revert()` teardown (CR-01); gate fires from `idle` or `tracking` (WR-04); `MS_PER_SECOND` imported (IN-04) |
| `src/components/sections/about-portrait.tsx` | `next/image` + dashed SVG placeholder | ✓ VERIFIED | `isServable` same-origin gate (WR-03); null guard, `onLoad`/`onError`, SVG rect triple, no `innerHTML` |
| `src/app/[locale]/layout.tsx` | Pre-paint gate + self-heal | ✓ VERIFIED | `ENTRANCE_GATE_SCRIPT` interpolates `ENTRANCE_GATE_SAFETY_MS`; `setTimeout` releases the gate (WR-02) |
| `src/components/sections/hero-seam.tsx` | One scrubbed hero-local ScrollTrigger | ✓ VERIFIED | Ordering dependency documented at the fade group (IN-06); one `scrollTrigger:`, `scrub: SEAM.scrubS`, no `refresh(`, no `pin:` |
| `src/components/sections/about.tsx` | Sobre section owning its reveals | ✓ VERIFIED | Paragraphs filtered to strings (IN-05); `EYEBROW_SEPARATOR` once; one `<h2>`; four `<Reveal>` |
| `src/components/sections/hero-constants.ts` | Uncharged section-local constants | ✓ VERIFIED | `MS_PER_SECOND` exported (IN-04); `ENTRANCE_GATE_SAFETY_MS = 4000` (WR-02); every value spec-read by `phase-04-hero` |
| `src/components/sections/about-cta.tsx` | `#experiencia` anchor with token-driven Lenis scroll | ✓ VERIFIED (with G2) | `href` unconditional, guard before `preventDefault()`, tokens not literals; the offset is inert (Deferred) |
| `scripts/probe/phase-04-{hero,data,entrance,about}.ts` | Four new probes | ✓ VERIFIED | Clauses 7 (G1), 8 (WR-01), 6 (WR-02), 11 (CR-01 + WR-04), the WR-03 `startsWith('/')` clause, IN-01/IN-02 replacements — all present and failable |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `NAV_STAGGER_SELECTOR` | the five `[data-nav-item]` leaves | `timeline.fromTo` target list | WIRED | Was PARTIAL (G1). All five leaves re-read at rest, both locales, prod + dev |
| `entrance-screen.tsx` | `documentElement.dataset.entrance` | `hasVisited()` → write `ENTRANCE_SKIP` | WIRED | Client-side remount: curtain never painted, gate ends `skip` |
| `layout.tsx` inline script | the gate | `setTimeout(… ENTRANCE_GATE_SAFETY_MS)` | WIRED | JS-aborted stalled client: gate `play`→`skip`, curtain `display: block`→`none`, rect 800→0 |
| `hero-flashlight.tsx` | the breath tween | `breath.revert()` on teardown | WIRED | Mid-breath move → `opacity 1 / transform none` |
| `about-cta.tsx` | `lenis.scrollTo('#experiencia')` | `useLenis()` from the provider | WIRED (offset inert) | The scroll happens (3393); the −56px token is overridden by `anchors: true` (G2, recorded) |
| `page.tsx` | `<Hero profile socialLinks />` | `await getResume()` once | WIRED | `phase-04-data`: `getResumeCalls 1`, `clientDirectives 0` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `hero.tsx` `<h1>` | `profile.name` | `getResume()` → `src/lib/mock/profile.ts` | Yes — reads render the name; M8 shows it follows the payload | ✓ FLOWING |
| `hero.tsx` socials | `visibleSocialLinks(socialLinks)` | `ResumeResponse.socialLinks` | Yes — M8: labels + `href`s follow a swapped mock, no component edit | ✓ FLOWING |
| `about.tsx` copy | `t('eyebrow'/'heading'/'headingAccent')`, `t.raw('paragraphs')` | `messages/{en,pt-BR}.json` | Yes — read K renders both locales; paragraphs now type-guarded | ✓ FLOWING |
| `about-portrait.tsx` | `avatarUrl` | `profile.avatarUrl` (null in mock) | Placeholder by design; a remote source now degrades rather than throwing (WR-03) | ✓ FLOWING (documented empty state) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Gate chain, clean tree | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` | `✓ all 17 probes passed`; budget `total 61358 ceiling 61440 headroom 82` | ✓ PASS |
| Nav carriers at rest (G1) | prod + dev browser read, `/en` + `/pt-BR` | `hiddenAfterEntrance: []`; all five leaves inline `""`, computed `1/visible` | ✓ PASS |
| Breath restores layers (CR-01) | prod read: move during breath, then move again | `afterMove: opacity "1", transform "none"` | ✓ PASS |
| Breath reachable pointerless (WR-04) | prod read: never move the pointer | `~4.0s: opacity 1` → `~5.5s: opacity 0.9383, matrix(1.0071…)` | ✓ PASS |
| Gate self-heal (WR-02) | prod read: abort `*.js` under `/_next/static/` (CSS kept) | early `play/block/800px` → late `skip/none/0px`; stylesheet applied (`position: fixed`) | ✓ PASS |
| Reverse reduced-motion toggle | prod + dev, offsets 0/800/1500/3000/bottom | `boundary 0, h1 1, reveals 10`, scrollY preserved, `errors []` at all ten | ✓ PASS |
| CTA landing (criterion 8) | prod read: page-dispatched click | `scrollY 0→3393`, rect top 0, heading 112, `hash ""` | ✓ PASS |
| 320px wrap | prod read, both locales | `scrollWidth 320`, `overflowX visible`, title 2 lines, Sobre column | ✓ PASS |
| No debt markers in phase-4 files | `grep -nE "TBD\|FIXME\|XXX"` over every phase-4 source | zero hits | ✓ PASS |
| Fix surface unchanged since review | `git diff --name-only 4e77fc4 HEAD -- src/ scripts/` | 0 files — the verified tree *is* the reviewed+fixed tree | ✓ PASS |

### Probe Execution

Not applicable — this phase declares no `scripts/*/tests/probe-*.sh`; its harness is the Node probe suite, run above.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| MOTION-03 | 04-01, 04-02, 04-05, 04-06 | Entrance sequence, once per session, reduced-motion behaviour | ✓ SATISFIED | Timeline, spec-read positions, `z-85` layer, reduced-motion path, and the nav-stagger step (G1 closed) all verified; once-per-session + remount skip verified |
| HERO-01 | 04-01, 04-03 | Three masked flashlight layers with the spec's radii | ✓ SATISFIED | Read E + `phase-04-hero` constants clause |
| HERO-02 | 04-03, (fix pass) | Stillness gate + breath; touch auto-drift with no ring | ✓ SATISFIED | Breath reachable pointerless (WR-04) and restores on teardown (CR-01); read I for drift |
| HERO-03 | 04-03 | 520px glow at 22%, 28px ring; reduced-motion core | ✓ SATISFIED | Read G + read C + `phase-04-hero` surface clause |
| HERO-04 | 04-01 | Lead + socials from the Phase 2 hooks | ✓ SATISFIED | `phase-04-data` + M8 (lead is chrome per locked D-03) |
| ABOUT-01 | 04-04 | Eyebrow `01` + display heading with serif italic accent | ✓ SATISFIED | `phase-04-about` + read K |
| ABOUT-02 | 04-04, (fix pass) | `next/image` + dashed placeholder fallback | ✓ SATISFIED | Read K + `phase-04-about`; WR-03 same-origin gate |
| ABOUT-03 | 04-04 | Paragraphs and photo reveal on scroll | ✓ SATISFIED | `phase-04-about` + read C; IN-05 guard |
| ABOUT-04 | 04-04, 04-07 | CTA jumps to `#experiencia` | ✓ SATISFIED (WARNING) | CTA read (3393) + read L native fallthrough; the −56px offset is inert (G2, recorded) |

No orphaned requirements: all nine IDs are claimed by plans and covered above.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | No `TBD`/`FIXME`/`XXX`, no empty implementations, no `console.log`-only bodies, no hardcoded empty data in any phase-4 file | ℹ️ Info | — |
| `src/components/sections/entrance-screen.tsx` | 174,188,220,236 | Four remaining bare `from` tweens retain the G1 inference pattern — safe only because those target sets carry no CSS transition; documented in the file header (IN-03) | ℹ️ Info | Not a defect today; a future transition class re-opens the class |

## Gaps

None. The previous blocker (G1) is closed and its warning (G2) is disposed of as an owned deferral.

## Human Verification

**1. Watch one first visit at real frame rate (`next dev` and `next start`, fresh context)**

**Test:** Open `/en` in a fresh context and watch the entrance.
**Expected:** The six steps read in the declared order (curtain wipe → ignite → unmask → nav stagger → lead + socials → cue) as one continuous entrance, with no un-curtained flash.
**Why human:** The order is deterministic by construction (one `gsap.timeline()`, absolute positions read from the spec) and the no-flash property is measured, but no first-change metric ranks the steps — a limit of the metric, not of the implementation.

**2. Judge the seam's fade-group split**

**Test:** Scroll the hero→Sobre seam at a normal speed.
**Expected:** Either "fine as shipped" or a note that the three parallel fade tweens want an explicit duration.
**Why human:** The contract pins the fade *order* only; the split is a judgement call. Unchanged by the fix pass.

**3. Judge the recorded residues as shipped**

**Test:** Review the curtain's inline `opacity: 0` under `reduce` (1 node, un-painted, not removed), the flashlight's raw mask write behind `display: none`, and the hero shell's identity matrix after a full seam round trip.
**Expected:** A decision on whether each is acceptable as shipped or becomes a follow-up.
**Why human:** Each is visually inert by measurement but a literal deviation from a written clause.

## Deferred

**G2 — the CTA's −56px anchor offset (adjudicated: criterion 8 MET; deferral honest and owned).**
Criterion 8's text is "the `Ver experiência` CTA jumps to `#experiencia`". It does: the CTA converges to `scrollY 3393` with the section's rect top at `0`, smoothly. The −56px offset is **not** part of criterion 8's wording — it is D-16's implementation instruction, whose stated requirement was that Phase 4 must not *silently* pick the plain-anchor path. The silence is closed by `WINDOWS.md` entry 16 (`open`, `kind: deviation`, owner Phase 7 / HEADER-04, file `src/lib/motion/tokens.ts`) and the additive `Deferred` section of `04-RENDERED-EVIDENCE.md`. `tokens.ts:26-32` names Phase 7 as the reconciler and says "do not silently pick one here". Nothing is left unmet for Phase 4; Phase 7 inherits one named obligation.

**CR-01 / `WINDOWS.md` entry 11 — "preventive, not demonstrated" (adjudicated: a documented limit, not a Phase 4 gap).**
The reverse reduced-motion toggle is re-verified clean here on a production build **and** under `next dev` (StrictMode) at five offsets. The fix's *necessity* stays unproven because the crash could not be made to reproduce even with the phase-3 fix diagnostically reverted; the guard is therefore carried as preventive. Entry 11 is `fixed` and its `reason` states the limit. The observable criterion is satisfied; no action is owed by Phase 4.

## Evidence

### The gate chain (verbatim, clean tree)

```console
$ rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
===TSC OK===
✔ No ESLint warnings or errors
===LINT OK===
   ▲ Next.js 15.2.4
 ✓ Compiled successfully
 ✓ Generating static pages (8/8)
===BUILD OK===
===PROBETSC OK===
phase-03-budget total 61358 ceiling 61440 headroom 82 (own files 8)
budget-ok
phase-03-props tree-wide violating files [{"file":"src/components/ui/number-ticker.tsx","keys":["val"]},{"file":"src/components/ui/text-fill.tsx","keys":["height","height"]}]
props-ok
phase-04-data helperImports 1 schemeGuards 2 heroLiterals 0 getResumeCalls 1 clientDirectives 0
data-ok
phase-04-hero constants {"idleMid":180,"idleCore":80,"pointerMid":300,"pointerCore":130,"midStop":35,"coreStop":0} tickerPairs 1/1 maskKeyOffenders 0 frameSources 0
phase-04-hero surface glow {"sizePx":520,"alpha":0.22,"stopPercent":70,"offsetPx":-260} ring {"sizePx":28,"borderPx":1.5,"offsetPx":-14} stillnessGateMs 4000 breathMs 4000 driftLoop ["repeat","yoyo"] pointerPair 1/1 supersededPlugin 0 overlay {"pointerEvents":1,"tickerPairs":1} layoutMounts 1
hero-ok
phase-04-entrance positions [0,0.5,0.7,1.1,1.3,1.6] carriers 6 layer z-85 built-css 2 file(s) carry the gate
entrance-ok
phase-04-about about {h2:1,reveals:4} portrait {image:1,placeholder:3} cta {href:#experiencia}
phase-04-about seam {triggers:1,scrub:"SEAM.scrubS",refresh:0,pin:0} carriers 4 blurCap true darken 0.35 pageSurface 5/4/1/0
about-ok
✓ all 17 probes passed
```

### A — the nav carriers after the entrance settles (G1 closure), production + dev

```console
$ # prod: next start -p 3111, fresh context, 5 s settle.  dev: next dev -p 3411, 6.5 s settle.
/en   total 7 | SPAN:ms inline=""/"" 1/visible | LI:Home inline=""/"" 1/visible | LI:Links inline=""/"" 1/visible
             | BUTTON:Download CV inline=""/"" 1/visible | DIV:PT-BR|EN inline=""/"" 1/visible
     hiddenAfterEntrance [] | atCommit play | entranceAfter skip | curtainDisplay none | hydrated true
/pt-BR BUTTON:Baixar CV inline=""/"" 1/visible | hiddenAfterEntrance [] | entranceAfter skip

# identical in dev (StrictMode).  The BUTTON that M1 recorded at opacity 0 / visibility hidden /

# transform translate(0px,12px) now carries NO inline property at all — the clearProps end state.

```

### B — the same-session remount does not replay (WR-01), production + dev

```console
before switch  { gate: "play", visited: "true", marker: "alive" }
after switch   path "/pt-BR", marker "alive" (NO document reload), curtain display "none" at every 200 ms
               sample; gate null (transient, React re-render) → "skip" by ~1.0-1.2 s

# The entrance never repainted: the curtain stayed display:none throughout, and the gate ended at `skip`.

```

### C — the breath: rest restoration (CR-01) and pointerless reachability (WR-04), production

```console
pointerless (pointer never moved): ~1.0s opacity 0.8868 (entrance ignite) | ~2.5s opacity 1 | ~4.0s opacity 1
                                   | ~5.5s opacity 0.9383 transform matrix(1.0071,0,0,1.0071,0,0)  ← BREATHING
duringBreath   { opacity: "0.8873", transform: "matrix(0.9799,0,0,0.9799,0,0)" }
afterMove      { opacity: "1",      transform: "none" }   ← revert() restores the layers exactly
errors []
```

### D — the gate self-heal for a stalled client (WR-02), production

```console
$ # JS bundles aborted (11 .js requests); CSS still served (5 responses); stylesheet applied (position fixed)
early (commit)   { gate: "play", curtainDom: 1, display: "block", rectHeight: 800 }   ← covered
late  (4.6 s)    { gate: "skip", curtainDom: 1, display: "none",  rectHeight: 0 }     ← released
errors []
```

### E — the reverse reduced-motion toggle, five offsets, production + dev

```console
$ # prod (3111) and dev (3411): fresh context per offset, settle, scroll, reduce, read, reverse, read — no reload
offset 0     underReduce {boundary:0,h1:1,reveals:10,scrollY:0}    afterReverse {boundary:0,h1:1,reveals:10,scrollY:0}
offset 800   … scrollY:800   offset 1500 … scrollY:1500   offset 3000 … scrollY:3000   bottom … scrollY:4881

# all ten reads (prod + dev): boundary 0, h1 1, reveals 10, scrollY preserved, errors []

```

### F — the CTA landing (criterion 8), production, no harness auto-scroll

```console
before { scrollY: 0, experienciaOffsetTop: 3393, experienciaRectTop: 3393, hash: "" }
after  { scrollY: 3393, experienciaRectTop: 0, headingRectTop: 112, hash: "" }
trace  [1747,2595,2966,3185,3282,3334,3364,3377,3385,3389,3391,3392,3392,3392,3392,3393,3393,3393,3393,3393]

# converges to the section's own offsetTop → effective offset 0, not −56.  Criterion 8 holds (it jumps).

```

### G — 320px wrap, production, both locales

```console
/en   { innerWidth:320, docScrollWidth:320, bodyScrollWidth:320, overflowX:"visible",
        titleRect:{w:256,h:88}, titleLineHeight:44, titleLines:2, sobreWidth:320, sobreRowFlex:"column" }
/pt-BR  identical
```

### What this verification does not cover

- **A real display.** Frame pacing, jitter and motion feel are compositor properties no harness observes (Human Verification 1).
- **The seam's perceptual fade-group split** (Human Verification 2).
- **No-JS behaviour** — the UI-SPEC binds it (the three-layer stack renders with no mask, one `<h1>`) but this round's reads do not include a JS-disabled context beyond the WR-02 stalled-client test.
- **The `?debug=1` instrumentation overlay** — MOTION-01/MOTION-07 belong to Phase 3, not re-read here.

## VERIFICATION COMPLETE

**Status:** `human_needed` — 9/9 criteria verified by machine evidence; three perceptual/acceptance judgements remain for the owner.
**G1:** CLOSED (all five `[data-nav-item]` leaves at rest, empty inline style, `hiddenAfterEntrance: []`, prod + dev, both locales).
**G2:** ADJUDICATED — criterion 8 is MET (the CTA jumps to `#experiencia`); the inert −56px offset is an honest, owned deferral (`WINDOWS.md` entry 16 → Phase 7 / HEADER-04).
**CR-01:** fixed and behaviourally confirmed (`breath.revert()` → `opacity 1 / transform none`); entry 11's "preventive" limit is a documented limit, not a Phase 4 gap.
**Gate:** `✓ all 17 probes passed`; budget `61358 / 61440` (82 B).

---

_Verified: 2026-10-17T22:21:00Z_
_Verifier: the agent (gsd-verifier)_
