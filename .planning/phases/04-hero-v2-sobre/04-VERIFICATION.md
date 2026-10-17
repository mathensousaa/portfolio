---
phase: 04-hero-v2-sobre
verified: 2026-10-17T21:05:00Z
status: gaps_found
score: 8/9 must-haves verified
behavior_unverified: 0
overrides_applied: 0
re_verification: false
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
  - scripts/probe/phase-03-primitives.ts
  - scripts/probe/phase-03-debug.ts
  - scripts/probe/run.cjs
  - docs/CONVENTIONS.md
  - .planning/WINDOWS.md
  - .planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md
gaps:
  - truth: "Criterion 1 — the entrance runs curtain → ignite → unmask → nav stagger → lead + socials and every animated target returns to its rest state"
    status: failed
    reason: "The nav-stagger step leaves one of its five targets hidden forever. The header's `BUTTON` \"Download CV\" keeps inline `opacity: 0; visibility: hidden` after the entrance settles, on every first visit, while the other four carriers (SPAN \"ms\", LI Home, LI Links, DIV PT-BR|EN) all read inline `opacity: 1; visibility: inherit`. Independently reproduced by the verifier on a clean production build (port 3310, fresh context, read 5 s after load): A_navItems → BUTTON inlineOpacity \"0\" / inlineVisibility \"hidden\" vs every other carrier \"1\" / \"inherit\"; A_verdict.hiddenAfterEntrance = [\"BUTTON:Download CV\"]. Mechanism: `entrance-screen.tsx` builds `timeline.from(navTargets, { y: ENTRANCE.navStaggerY, autoAlpha: 0, stagger, duration: HERO_FLASHLIGHT.igniteDurationMs / MS_PER_SECOND, ease: EASES.ui.gsap }, ENTRANCE.navStaggerAtS)` over every `[data-nav-item]` leaf, and the one carrier whose element carries a CSS `transition-all` (the shadcn `Button` base class, `src/components/ui/button.tsx:8`) never completes back to 1. ATTRIBUTION CORRECTION: `WINDOWS.md` entry 14 calls this 'pre-existing on the 04-04 tree, not introduced by this plan's fix'. That framing is only true relative to plan 04-05's provider fix. The nav-stagger step itself is NEW in this phase — `git show 2c84889:src/components/sections/entrance-screen.tsx` (the pre-phase-4 file) has no nav step and no `[data-nav-item]` target at all, and the attribute landed in 04-02 (`55fac04`) while the step landed in 04-01 (`bdf209d`). The defect is therefore introduced by phase 4, and the ledger entry's attribution should be corrected."
    artifacts:
      - path: "src/components/sections/entrance-screen.tsx"
        issue: "The nav-stagger `from` tween at ENTRANCE.navStaggerAtS (lines 156-171) leaves the `[data-nav-item]` leaf that is a `Button` at autoAlpha 0 permanently"
      - path: "src/components/ui/button.tsx"
        issue: "The `Button` base class carries `transition-all`; the one carrier with a CSS transition is the one the tween never restores (read-only evidence — `src/components/ui/` is byte-untouched by this phase)"
    missing:
      - "A nav-stagger tween that cannot leave a target hidden: an explicit `fromTo` with a numeric end (`{ autoAlpha: 1 }`), or a filter that drops targets already at computed opacity 0, or `clearProps` on completion for the nav group"
      - "A re-taken M1 read confirming all five carriers return to `opacity: 1 / visibility: inherit` after the entrance settles"
      - "`WINDOWS.md` entry 14 re-attributed: introduced by phase 4 (04-01 + 04-02), not 'pre-existing'"
  - truth: "ABOUT-04 / D-16 — the `Ver experiência` CTA scrolls with `offset: LENIS_ANCHOR_OFFSET` (−56px), not the plain-anchor path"
    status: partial
    reason: "The CTA reads the token (`LENIS_ANCHOR_OFFSET`, `LENIS_ANCHOR_DURATION`) and `preventDefault()` runs only in the engine branch, so the code is correct and the probe is green — but the offset is inert at runtime. `LENIS_CONFIG` sets `anchors: true` (`src/lib/motion/tokens.ts:21`), so Lenis installs its own document-level anchor interception with offset 0, and its handler runs after React's (document is above the React root container). Measured on a clean production build, clicking the CTA from scrollY 0 with no harness auto-scroll: the scroll converges to `scrollY 3393` with `#experiencia`'s rect top at exactly `0` — the section's `offsetTop` is 3393, so the effective offset is **0**, not −56. `lenis.mjs:752-787` shows `target = rect.top + animatedScroll - scrollMargin - scrollPadding` then `target += adjustedOffset`; no scroll-margin/padding exists in the tree, so only an offset of 0 yields 3393. This is exactly the hazard D-16 names ('Phase 4 must not silently pick the plain-anchor path'). The ROADMAP criterion 8 itself ('the CTA jumps to `#experiencia`') IS satisfied — it jumps, smoothly, and falls through to the native anchor under reduced motion (`hash: '#experiencia'`, heading rect top 111.6) — which is why this is a WARNING and not the blocker. `tokens.ts:26-32` explicitly defers the `anchors: true` reconciliation to Phase 7 (HEADER-04)."
    artifacts:
      - path: "src/lib/motion/tokens.ts"
        issue: "`LENIS_CONFIG.anchors: true` (line 21) overrides the CTA's explicit −56px offset with Lenis's own offset-0 interception; the token's own comment records that the reconciliation is Phase 7's"
      - path: "src/components/sections/about-cta.tsx"
        issue: "Correct in code (tokens, guard-before-preventDefault) but the offset it passes never reaches the scroll"
    missing:
      - "Either the `anchors: true` → object-form reconciliation now (so the token is effective), or an explicit `Record` in this phase's ledger that the −56px offset does not apply on the CTA path until Phase 7"
human_verification:
  - test: "Run `npx next dev` on a free port, open `/en` in a fresh context, and watch one first visit and one reload at real frame rate."
    expected: "The six steps fire in the declared order (curtain wipe → ignite → unmask → nav stagger → lead + socials → cue), there is no un-curtained flash on either visit, and on the reload the curtain never paints."
    why_human: "Frame timing and perceptual flash are compositor properties. The verifier confirmed the declared timeline positions structurally (read from `docs/mockup-spec.json` at run time, ascending 0 / 0.5 / 0.7 / 1.1 / 1.3 / 1.6) and confirmed `play` / `skip` and the once-per-session write, but no first-change or first-arrival metric can rank the six steps — the executor's M1 sampler and this verifier's both fail to rank them, which is a limit of the metric, not evidence against the implementation."
  - test: "Re-run the reverse reduced-motion toggle under `next dev` (StrictMode) at scroll offsets 0, 800, 1500, 3000 and the document bottom, without a reload."
    expected: "No `TypeError` in the console, no `[data-error-boundary]` node, the hero `<h1>` and the ten reveal wrappers survive, and the scroll position is preserved."
    why_human: "The verifier ran this on a production build only (five offsets, all clean — see Evidence B). The dev/StrictMode double-invoke is a different render path, and the executor's dev read (port 3214) is not reproducible from the committed tree because its script was gitignored."
  - test: "Judge the four recorded residues as a whole: the curtain keeping an inline `opacity: 0` under `reduce` (1 node, un-painted, not removed), the flashlight's raw mask write surviving behind `display: none`, the hero shell's `translate(0px, 0px)` identity matrix after a full seam round trip, and the effective-offset-0 CTA landing."
    expected: "A decision on whether each is acceptable as shipped or becomes a follow-up."
    why_human: "Each is visually inert by measurement but is a literal deviation from a written clause. The verifier's judgement (all four acceptable — see the Falsified-Expectations adjudication) is not a substitute for the owner's."
  - test: "Scroll the hero→Sobre seam at a normal speed and judge whether the fade group's share of the scroll span (roughly the first half) reads as intended or as too inert."
    expected: "Either 'fine as shipped' or a note that the three parallel fade tweens want an explicit duration."
    why_human: "The contract pins the fade *order* only; the split is a judgement call no probe can carry."
---

# Phase 4: Hero v2 & Sobre Verification Report

**Phase Goal:** The first scroll reads as one continuous scene — an entrance that ignites the hero, then Sobre rising over it as the hero yields.
**Verified:** 2026-10-17T21:05:00Z
**Status:** gaps_found
**Re-verification:** No — initial verification

## Goal Achievement

The phase's architecture is real and its probes are not vacuous. Everything the phase claims about the flashlight, the cursor overlay, the reduced-motion surface, the seam, the Sobre section, the data path and the 320px bar was re-verified in the codebase and, where it is rendered, re-read in a browser by this verifier on a clean production build. The gate chain is green and every one of the four new probes was shown RED against a deliberately mutated source before being trusted.

**One criterion fails.** The entrance's nav-stagger step — the step criterion 1 names explicitly — leaves the header's `Download CV` button invisible forever on every first visit. The defect is introduced by this phase, not inherited by it, and the ledger's attribution says otherwise.

### Observable Truths

| # | Truth (ROADMAP criterion) | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Loading runs the full entrance in order and it plays once per session, never replaying on scroll | ✗ FAILED | `play`/`skip` and the once-per-session write VERIFIED (`phase-04-entrance`; read A: `atCommit: "play"`, `hydrated: true`, one `setItem`). Order VERIFIED structurally — `phase-04-entrance` resolves the six `at` values from `docs/mockup-spec.json` at run time and asserts `ENTRANCE.*AtS` equals them (`positions [0,0.5,0.7,1.1,1.3,1.6]`); runtime ranking not measurable (see Human Verification 1). **The nav step FAILS**: read A, 5 s after load on a fresh production context, `[data-nav-item]` BUTTON "Download CV" → inline `opacity: 0`, `visibility: hidden`, while the four other carriers read `1` / `inherit`. Introduced by phase 4 (see Gaps G1) |
| 2 | The pointer moves the flashlight across three layers at 180/80 idle and 300/130 pointer with the 520px glow and 28px ring; after 4 s of stillness it breathes | ✓ VERIFIED | read E: idle `radial-gradient(180px at 576px 43.5234px, …)` (box half-extents 1152/2, 87/2) / core 80px; pointer 300px/130px box-relative; scrolled 200px → `225px at 436px 280.75px` (300 × the seam's 0.75) with box rect `x 64, y 19`. read G (fine pointer): glow 1 node at 520×520, ring 1 node at 28×28 with the `--primary` border. read H: `opacity 1.0000` for 0–3.5 s, then `0.8622 / 0.8969 / 0.9291 / 0.9532` with scale `0.9665 → 1.015` from 4.0 s; a pointer move returns the mask to `300px at 836px 280.75px` and kills the breath. `phase-04-hero` asserts all radii and both 4 s facts (gate and cycle) as two distinct tokens |
| 3 | On a touch device the torch auto-drifts instead of following a pointer, and no ring is mounted | ✓ VERIFIED | read I (coarse context, iPhone UA): `fineMatches false`, `coarseMatches true`, glow 0, ring 0, overlay 0; mid-layer transform drifts `matrix(1,0,0,1,-23.74,-1.79)` → `matrix(1,0,0,1,90.77,6.86)` while the mask stays at the idle centre/radii |
| 4 | Under reduced motion the hero renders a static cream core at centre with no breathing and no ring | ✓ VERIFIED | read C at offsets 0/1500/3000 (fresh context each): base layer colour `oklch(0.98611 0.03648 102.074)` (the cream `--primary` token), mid/core `display: none`, title-box mask `""` (none), glow 0, ring 0, all five `#sobre [data-reveal="true"]` nodes `1/none`, hero shell inline transform/filter `""`. read B: the live reverse toggle is clean at five offsets in production |
| 5 | The lead and the GitHub/LinkedIn socials render from the Phase 2 hooks; a payload change changes the copy with no component edit | ✓ VERIFIED | `page.tsx:18` awaits `getResume()` once and passes `profile` + `socialLinks`; `hero.tsx:39,45,74-83` renders `visibleSocialLinks(socialLinks)` and `profile.name`; `phase-04-data` → `helperImports 1, schemeGuards 2, heroLiterals 0, getResumeCalls 1, clientDirectives 0`. Executor read M8: both labels and both `href`s follow a swapped `src/lib/mock/social-links.ts` with `hero.tsx` untouched. Recorded deviation D-03: the *lead* is chrome (`messages.hero.description`), not data — a locked decision taken at discuss time, not a silent miss |
| 6 | Scrolling into Sobre scales, blurs and darkens the hero while Sobre rises; the fade group leaves first, the flashlight collapses; scrolling back reverses cleanly with no snap | ✓ VERIFIED | read F: cue `inherit/1 → hidden/0` at 180 and the lead/socials gone before the shell takes any transform; 480 → `translate3d(0,-12.311,0) scale(0.9877)` / `blur(1.8467px)` / darken `0.1077` / Sobre `470.896px`; 719 → `scale(0.9618)` / `blur(5.7339px)` / darken `0.3345` / Sobre `17.934px`. read J: at scrollY 800 the endpoints are **exactly** `translate(0px,-40px) scale(0.96, 0.96)`, `blur(6px)`, darken `0.35`, Sobre `translate(0px, 0px)`, collapse `0` (this closes the evidence file's "approached, not reached" limit). Reversal at 540/480 byte-identical; at 0 every channel restored. Residue: the shell's transform is `translate(0px, 0px)`, not `none` |
| 7 | Sobre shows eyebrow `01` and a display heading with the serif italic accent; the portrait uses `next/image` with the dashed placeholder fallback | ✓ VERIFIED | read K (both locales): eyebrow `01 — sobre` / `01 — about` as a `<p>`; one `<h2 id="sobre-heading">` reading `sobre mim` / `about me`; accent span `font-serif text-tertiary italic`, computed `Source Serif 4` italic at `oklch(0.52134 0.08465 157.641)`; placeholder 1 node, `#sobre img` 0, rect `stroke-dasharray: 6px, 6px`, `stroke-width: 1px`; 5 reveal nodes. `phase-04-about` asserts the eyebrow literal, the separator constant, the single `h2`, the role, the accent triple, the SVG triple, the null guard and the `onLoad`/`onError` pair |
| 8 | Sobre's paragraphs and photo reveal on scroll, and the `Ver experiência` CTA jumps to `#experiencia` | ✓ VERIFIED | `phase-04-about`: four `Reveal` wraps at `SOBRE_REVEAL.durationS` with delays 0 / 0.08 / 0.16 / 0.24; read C shows all five Sobre reveal nodes at `1/none` under `reduce`. read N (production, no harness auto-scroll): clicking the CTA smooth-scrolls `scrollY 0 → 3393` and lands `#experiencia` at rect top `0`, `hash: ""` (the engine branch ran). read L native half (reduced motion, engine destroyed): `hash: "#experiencia"`, heading rect top `111.6` — the fallthrough works. Warning: the −56px token is inert at runtime (see Gaps G2) |
| 9 | At 320px the hero title and the Sobre heading wrap without horizontal overflow | ✓ VERIFIED | read D (both locales, 320×800): `innerWidth 320`, `documentElement.scrollWidth 320`, `body.scrollWidth 320`, `overflowX "visible"` (no root clip used as the fix), hero title rect 256×88 at a 44px line-height → **2 lines**, Sobre row `flex-direction: column` |

**Score:** 8/9 criteria verified (0 present-but-behavior-unverified, 0 overrides applied)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `src/components/sections/hero.tsx` | Thin Server Component, three-layer data-driven title | ✓ VERIFIED | No `use client`; one `<h1>` + two `aria-hidden` copies; four `data-hero-*` carriers; mounts `<HeroSeam />` once |
| `src/components/sections/hero-flashlight.tsx` | Three-layer mask writer on the shared ticker | ✓ VERIFIED | One `gsap.ticker.add(`/`remove(`, one `pointermove` pair, one `matchMedia(`, `getBoundingClientRect()` origin, raw `style.maskImage` writes, three-state machine |
| `src/components/sections/hero-pointer-overlay.tsx` | Glow + ring, decorative, mounted at the app root | ✓ VERIFIED | `aria-hidden`, `pointer-events-none`, `fixed inset-0`, paired ticker, three mount gates; mounted once from `layout.tsx` |
| `src/components/sections/hero-seam.tsx` | One scrubbed hero-local ScrollTrigger | ✓ VERIFIED | One `scrollTrigger:` config, `scrub: SEAM.scrubS`, no `refresh(`, no `pin:`, no `overflow-hidden`, raw `style.setProperty` collapse write |
| `src/components/sections/hero-constants.ts` | Uncharged section-local constants | ✓ VERIFIED | Import-free; every value read from the spec by `phase-04-hero` at run time |
| `src/components/sections/about.tsx` | Sobre section owning its reveals | ✓ VERIFIED | Directive-free; `EYEBROW_SEPARATOR` once; one `<h2>`; four `<Reveal>`; lg+-only two-column row |
| `src/components/sections/about-portrait.tsx` | `next/image` + dashed SVG placeholder | ✓ VERIFIED | Null guard, `onLoad`/`onError`, SVG rect triple, `<text>` label, no `innerHTML` |
| `src/components/sections/about-cta.tsx` | `#experiencia` anchor with token-driven Lenis scroll | ✓ VERIFIED (with G2) | `href` unconditional, guard before `preventDefault()`, tokens not literals, `EASES.handoff.gsap` |
| `src/components/sections/entrance-screen.tsx` | CSS-gated curtain on `z-85`, one global timeline | ✗ STUB (partial) | The curtain, the gate and the timeline are correct — but the nav-stagger step leaves `Download CV` hidden (G1) |
| `src/lib/presentation/social-links.ts` | The one pure filter/sort helper | ✓ VERIFIED | One type-only import, `https:`/`mailto:` guard, no throw on empty |
| `scripts/probe/phase-04-{hero,data,entrance,about}.ts` | Four new probes | ✓ VERIFIED | All four shown RED against a mutant (see Evidence D) |
| `.planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md` | M1–M9 as command + observed value | ✓ VERIFIED | All nine present with limits stated; the falsified expectations are recorded, not smoothed |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `page.tsx` | `<Hero profile socialLinks />` | `await getResume()` once, props down | WIRED | `phase-04-data`: `getResumeCalls 1`, both props present, zero `use client` |
| `layout.tsx` inline script | `documentElement.dataset.entrance` | → `globals.css` `html[data-entrance='play'] [data-curtain]` | WIRED | Source + built-output pair: `phase-04-entrance built-css 2 file(s) carry the gate` |
| `hero-flashlight.tsx` | the mask on the mid/core layers | one `gsap.ticker` subscription, raw `style` writes | WIRED | `phase-04-hero`: `tickerPairs 1/1 maskKeyOffenders 0 frameSources 0` |
| `hero-seam.tsx` | the flashlight's collapse | `style.setProperty(HERO_COLLAPSE_VAR)` → read back by the leaf each frame | WIRED | read F/J: collapse `1 → 0.775 → … → 0` as the seam scrubs |
| `about-cta.tsx` | `lenis.scrollTo('#experiencia')` | `useLenis()` from the provider | WIRED (offset inert) | The scroll happens (read N) but the −56px token is overridden by `anchors: true` (G2) |
| `NAV_STAGGER_SELECTOR` | the six `data-nav-item` carriers | the entrance's stagger target list | PARTIAL | Six carriers declared and resolved, but one target never returns to rest (G1) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `hero.tsx` `<h1>` | `profile.name` | `getResume()` → `src/lib/mock/profile.ts` | Yes — read A/K show the rendered name; M8 shows it follows the payload | ✓ FLOWING |
| `hero.tsx` socials row | `visibleSocialLinks(socialLinks)` | `ResumeResponse.socialLinks` via props | Yes — M8: labels and `href`s follow a swapped mock with no component edit | ✓ FLOWING |
| `about.tsx` copy | `t('eyebrow'/'heading'/'headingAccent'/'paragraphs')` | `messages/{en,pt-BR}.json` | Yes — read K shows both locales rendering their own strings | ✓ FLOWING |
| `about-portrait.tsx` | `avatarUrl` | `profile.avatarUrl` (null in the mock) | Placeholder by design — `next.config.ts` declares no `remotePatterns`, so the populated path is deliberately unexercised | ✓ FLOWING (documented empty state) |
| `hero-seam.tsx` darken | `SEAM.darkenTo` | `src/lib/motion/tokens.ts` | Yes — read F/J: opacity tracks the scrub 0 → 0.35 and back | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Gate chain on a clean tree | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` | `✓ all 17 probes passed`, budget `total 61358 ceiling 61440 headroom 82` | ✓ PASS |
| Budget ceiling is read from the spec, not hard-coded | `grep -n "budgetCeilingBytes\|(\d+)\s*KB" scripts/probe/phase-03-budget.ts` | `/(\d+)\s*KB/i.exec(sentence)` × 1024, sentence read from `docs/mockup-spec.json` | ✓ PASS |
| `hero` probe is not vacuous | `idleMidRadiusPx: 180` → `181`, `npm run probe` | `HERO-FAIL … does not declare the spec's flashlight geometry: the idle mid radius` (exit 1) | ✓ PASS (RED captured) |
| `about` probe is not vacuous | `EYEBROW_SEPARATOR = ' — '` → `' - '` | `ABOUT-FAIL … EYEBROW_SEPARATOR is not the locked literal ' — '` (exit 1) | ✓ PASS (RED captured) |
| `entrance` probe is not vacuous | `z-85 bg-background` → `z-84 bg-background` | `ENTRANCE-FAIL … must carry the declared curtain layer z-85 exactly once, measured 0` (exit 1) | ✓ PASS (RED captured) |
| `about` seam clause is not vacuous | `ScrollTrigger.refresh()` added to `hero-seam.tsx` | `ABOUT-FAIL … must carry "ScrollTrigger.refresh(" exactly 0 time(s), measured 1` (exit 1) | ✓ PASS (RED captured) |
| No debt markers in phase-4 files | `grep -nE "TBD\|FIXME\|XXX"` over every phase-4-modified file | zero hits | ✓ PASS |

All four mutations were reverted with `git checkout --`; `git status` afterwards shows only the pre-existing `.planning/phases/03-…/03-VERIFICATION.md` modification that 04-04 and 04-05 both recorded and deliberately left uncommitted.

### Probe Execution

Not applicable — this phase declares no `scripts/*/tests/probe-*.sh`; its harness is the Node probe suite, run above.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| MOTION-03 | 04-01, 04-02, 04-05 | Entrance sequence, once per session, reduced-motion behaviour | ✗ PARTIAL | Timeline, positions, gate, `z-85` layer and reduced-motion path all verified; the nav-stagger step fails (G1) |
| HERO-01 | 04-01, 04-03 | Three masked flashlight layers with the spec's radii | ✓ SATISFIED | read E + `phase-04-hero` constants clause |
| HERO-02 | 04-03 | Stillness gate + breath; touch auto-drift with no ring | ✓ SATISFIED | read H + read I + `phase-04-hero` drift/gate clauses |
| HERO-03 | 04-03 | 520px glow at 22%, 28px ring; reduced-motion core | ✓ SATISFIED | read G + read C + `phase-04-hero` surface clause |
| HERO-04 | 04-01 | Lead + socials from the Phase 2 hooks | ✓ SATISFIED | `phase-04-data` + M8 (lead is chrome per locked D-03) |
| ABOUT-01 | 04-04 | Eyebrow `01` + display heading with serif italic accent | ✓ SATISFIED | `phase-04-about` + read K |
| ABOUT-02 | 04-04 | `next/image` + dashed placeholder fallback | ✓ SATISFIED | `phase-04-about` + read K |
| ABOUT-03 | 04-04 | Paragraphs and photo reveal on scroll | ✓ SATISFIED | `phase-04-about` + read C |
| ABOUT-04 | 04-04 | CTA jumps to `#experiencia` | ✓ SATISFIED (WARNING) | read N + read L native fallthrough; the −56px offset is inert (G2) |

No orphaned requirements: all nine IDs are claimed by plans and covered above.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | No `TBD` / `FIXME` / `XXX`, no empty implementations, no `console.log`-only bodies, no hardcoded empty data in any phase-4 file | ℹ️ Info | — |
| `src/components/sections/entrance-screen.tsx` | 156-171 | A `from` tween over a mixed target set leaves one target at `autoAlpha: 0` | 🛑 Blocker | G1 — the header's primary CTA is invisible on every first visit |

### Falsified Expectations — Adjudication

The executor recorded five falsified expectations. Each was re-checked; four are acceptable residues, one is the gap.

| Falsified expectation | Verifier's adjudication |
| --------------------- | ----------------------- |
| M5: "zero elements carry an inline zero opacity" reads **1**, not 0 — the node is `[data-curtain]` | **Acceptable residue, not a criterion-4 violation.** The curtain must be invisible under `reduce`; it is `pointer-events-none` and `fixed`, so it has no interaction impact. Confirmed by read C (`zeroInline: ["DIV[data-curtain]"]` at all three offsets). The clause was written for the reveal population (Phase 3 measured 11 → 0); the curtain is a new member of that population |
| M5: "the curtain element count is 0 after the 200 ms fade" reads **1**, not 0 | **Acceptable residue.** The node is un-painted, not removed ("1 node, 0 painted"). The honest statement is the one recorded |
| M5: the mid/core layers retain the last raw `maskImage` write behind `display: none` under `reduce` | **Acceptable residue.** Both layers are `display: none`, so it has no rendered effect; the title box carries no mask (`boxMask: ""`, read C). A raw `style` write is not something a GSAP context revert can undo, and the pure-CSS belt is what hides the layers. No criterion-4 violation |
| M6: after a full round trip the shell's transform is `matrix(1,0,0,1,0,0)`, not `none` | **Acceptable residue, not a criterion-6 violation.** An identity transform changes no pixel; the reversal is byte-identical at 540/480 (read F) and the endpoints are exact at scrollY 800 (read J). Criterion 6's words are "reverses cleanly with no snap", and it does |
| M1: the nav-stagger step leaves `Download CV` hidden forever | **NOT acceptable — this is the phase's blocker (G1).** Independently reproduced (read A) and attributed to phase 4, not to a pre-existing tree |
| M6: the seam's endpoints are "approached, not reached" at 719px | **Closed by the verifier.** read J at scrollY 800 (progress 1.0) shows the exact end state: `translate(0px,-40px) scale(0.96, 0.96)`, `blur(6px)`, darken `0.35`, Sobre `translate(0px, 0px)`, collapse `0` |
| M5: one production read was **discarded** (a Turbopack dev server rewrote `.next/`) | **The production half is verified, not unverified.** The discarded read was re-taken by the executor on a clean build with the chunks checked at 200, and this verifier independently re-ran the whole five-offset toggle on its own clean production build (read B) — all clean. No human-verification item is owed for the production half; the *dev* half is (Human Verification 2) |
| M1: the six steps' order is not carried by the read | **Not a gap — a metric limit.** The order is structurally verified: `phase-04-entrance` derives the six `at` values from `docs/mockup-spec.json` at run time and asserts the `ENTRANCE.*AtS` tokens equal them, and the timeline places them at 0 / 0.5 / 0.7 / 1.1 / 1.3 / 1.6 in ascending order. Runtime ranking is left to Human Verification 1 |

### CR-01 (WINDOWS entry 11) — the verifier's own read

Run on a clean production build (port 3310), fresh context per offset, 3.2 s settle, scroll, `emulateMedia({ reducedMotion: 'reduce' })`, 900 ms, read, toggle back to `no-preference`, 900 ms, read — no reload:

```console
B_toggle offset 0    {"underReduce":{"boundary":0,"h1":1,"reveals":10,"scrollY":0},"afterReverse":{"boundary":0,"h1":1,"reveals":10,"scrollY":0},"errors":[]}
B_toggle offset 800  {"underReduce":{"boundary":0,"h1":1,"reveals":10,"scrollY":800},"afterReverse":{"boundary":0,"h1":1,"reveals":10,"scrollY":800},"errors":[]}
B_toggle offset 1500 {"underReduce":{"boundary":0,"h1":1,"reveals":10,"scrollY":1500},"afterReverse":{"boundary":0,"h1":1,"reveals":10,"scrollY":1500},"errors":[]}
B_toggle offset 3000 {"underReduce":{"boundary":0,"h1":1,"reveals":10,"scrollY":3000},"afterReverse":{"boundary":0,"h1":1,"reveals":10,"scrollY":3000},"errors":[]}
B_toggle offset 4881 {"underReduce":{"boundary":0,"h1":1,"reveals":10,"scrollY":4881},"afterReverse":{"boundary":0,"h1":1,"reveals":10,"scrollY":4881},"errors":[]}
```

**Observed:** the reverse toggle is clean at all five offsets — no `[data-error-boundary]` node, no page error, the hero `<h1>` and the ten reveal wrappers survive, and the scroll position is preserved in both directions. **Limit:** this is the production half only. The fix itself (`subscribeToReducedMotion` publishing the flip from its own debounced task, `motion-provider.tsx:60-72`) could not be *falsified* — neither the executor (with the phase-3 fix diagnostically reverted) nor this verifier (who did not attempt a revert) could make the crash reproduce on the Phase-4 layout. The guard is therefore carried as **preventive**, not as a demonstrated repair. The observable criterion (the toggle applies cleanly) is verified; the fix's necessity is unproven, and the entry's own text says so.

### Human Verification Required

**1. Watch one first visit and one reload at real frame rate (`next dev`, fresh context)**

**Test:** Run `npx next dev` on a free port, open `/en` in a fresh context, and watch one first visit and one reload.
**Expected:** The six steps fire in the declared order (curtain wipe → ignite → unmask → nav stagger → lead + socials → cue), no un-curtained flash on either visit, and the curtain never paints on the reload.
**Why human:** Frame timing and perceptual flash are compositor properties. The declared positions are verified structurally against the spec, but no first-change or first-arrival metric ranks the six steps — both the executor's sampler and this verifier's fail to, which is a limit of the metric, not evidence against the implementation.

**2. Re-run the reverse reduced-motion toggle under `next dev` (StrictMode) at the five offsets**

**Test:** `npx next dev` on a free port; for offsets 0, 800, 1500, 3000 and the document bottom, load `/en`, settle, scroll, toggle the emulated preference to `reduce`, then back to `no-preference`, without a reload.
**Expected:** No `TypeError` in the console, no `[data-error-boundary]`, the hero `<h1>` and the ten reveal wrappers survive, and the scroll position is preserved.
**Why human:** This verifier's read covers the production build only. The dev/StrictMode double-invoke is a different render path, and the executor's dev read (port 3214) is not reproducible from the committed tree because its script was gitignored.

**3. Judge the four recorded residues as a whole**

**Test:** Review the curtain's inline `opacity: 0` under `reduce` (1 node, un-painted, not removed), the flashlight's raw mask write surviving behind `display: none`, the hero shell's `translate(0px, 0px)` identity matrix after a full seam round trip, and the effective-offset-0 CTA landing.
**Expected:** A decision on whether each is acceptable as shipped or becomes a follow-up.
**Why human:** Each is visually inert by measurement but is a literal deviation from a written clause. The verifier's judgement (all four acceptable — see the adjudication above) is not a substitute for the owner's.

**4. Judge the seam's fade-group split**

**Test:** Scroll the hero→Sobre seam at normal speed and judge whether the fade group's share of the scroll span (roughly the first half) reads as intended or as too inert.
**Expected:** Either "fine as shipped" or a note that the three parallel fade tweens want an explicit duration.
**Why human:** The contract pins the fade *order* only; the split is a judgement call no probe can carry.

### Gaps Summary

**G1 — criterion 1's nav-stagger step (BLOCKER).** The header's `Download CV` button is invisible on every first visit. The step applies `autoAlpha: 0` to all five `[data-nav-item]` leaves and the one target carrying a CSS `transition-all` (the shadcn `Button` base class) never completes back to 1. Independently reproduced by this verifier on a clean production build. **The ledger's attribution is wrong in the direction that matters:** `WINDOWS.md` entry 14 says the defect is "pre-existing on the 04-04 tree, not introduced by this plan's fix" — true only relative to plan 04-05's provider fix. `git show 2c84889:src/components/sections/entrance-screen.tsx` (pre-phase-4) has no nav-stagger step and no `[data-nav-item]` target at all; the step landed in 04-01 (`bdf209d`) and the attribute in 04-02 (`55fac04`). The defect is introduced by phase 4 and must be fixed before the phase can be called done. The fix is small (an explicit numeric end value, a filter that drops already-zero targets, or `clearProps` on completion for the nav group) and must be followed by a re-taken M1 read.

**G2 — the CTA's −56px offset is inert at runtime (WARNING, not the blocker).** `LENIS_CONFIG.anchors: true` installs Lenis's own offset-0 anchor interception, whose document-level handler runs after React's, so the `LENIS_ANCHOR_OFFSET` the CTA passes never reaches the scroll. Measured: the section lands at rect top 0 (effective offset 0), not +56. The ROADMAP criterion 8 is still satisfied (the CTA does jump to `#experiencia`, smoothly, and falls through to the native anchor under reduced motion) — which is why this is a warning. `tokens.ts:26-32` explicitly defers the reconciliation to Phase 7 (HEADER-04); D-16's instruction was that Phase 4 must not *silently* pick the plain-anchor path, and the silence is the problem. Either reconcile now or record the deferral explicitly.

**Nothing else is missing.** Criteria 2–9 are verified against the codebase and, where rendered, against the verifier's own browser reads. The gate chain is green, the budget holds at 82 B of headroom with the ceiling still parsed from the spec, and all four new probes were shown RED against a mutant. The phase's honesty about its own defects is exemplary — the two gaps above are both things the executor found and reported, one of them with an attribution this verifier had to correct.

## Evidence

### The gate chain (verbatim, clean tree)

```console
$ rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
✔ No ESLint warnings or errors
   ▲ Next.js 15.2.4
   - Environments: .env
 ✓ Compiled successfully
   Linting and checking validity of types ...
 ✓ Generating static pages (8/8)

Route (app)                                 Size  First Load JS
┌ ○ /_not-found                            976 B         102 kB
├ ● /[locale]                              20 kB         195 kB
├   ├ /pt-BR
├   └ /en
├ ○ /robots.txt                            140 B         101 kB
└ ○ /sitemap.xml                           140 B         101 kB
+ First Load JS shared by all             101 kB

tracer-ok
career-ok
presentation-ok
content-ok
criteria-ok
failure-ok
boundary-ok
phase-03-raf plugins ["ScrollTrigger","SplitText"]
phase-03-raf layout provider mounts 1
raf-ok
phase-03-budget spec sentence "motion layer <= 60KB gz total (Lenis 3KB + GSAP core + tree-shaken plugins)"
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 5360 (raw 14837)
phase-03-budget total 61358 ceiling 61440 headroom 82 (own files 8)
phase-03-budget external specifiers ["@gsap/react","class-variance-authority","gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
budget-ok
phase-03-props tree-wide violating files [{"file":"src/components/ui/number-ticker.tsx","keys":["val"]},{"file":"src/components/ui/text-fill.tsx","keys":["height","height"]}]
props-ok
phase-03-primitives demo surface {"splitWraps":5,"headingWraps":4,"eyebrowWraps":1,"revealWraps":0}
primitives-ok
phase-03-fallback axes ["reducedMotion","mobile","lowEnd","noJs"] systems ["scrollEngine","sectionHandoff","entranceSequence","textSystem","cursorSystem","dragSystem","microInteractions","dockMorph"] rows 8
fallback-ok
phase-03-debug overlay counts {"windowSearch":1,"tickerAdd":1,"tickerRemove":1,"layer":"z-90","pointerEvents":1}
debug-ok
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

### RED captures (the probes are not vacuous)

```console
$ sed -i 's/idleMidRadiusPx: 180/idleMidRadiusPx: 181/' src/components/sections/hero-constants.ts && npm run probe
HERO-FAIL src/components/sections/hero-constants.ts does not declare the spec's flashlight geometry: the idle mid radius (expected "idleMidRadiusPx: 180")

$ sed -i "s/EYEBROW_SEPARATOR = ' — '/EYEBROW_SEPARATOR = ' - '/" src/components/sections/about.tsx && npm run probe
ABOUT-FAIL src/components/sections/about.tsx's EYEBROW_SEPARATOR is not the locked literal ' — ' (space, em dash, space)

$ sed -i 's/z-85 bg-background/z-84 bg-background/' src/components/sections/entrance-screen.tsx && npm run probe
ENTRANCE-FAIL src/components/sections/entrance-screen.tsx must carry the declared curtain layer z-85 exactly once, measured 0

$ # ScrollTrigger.refresh() inserted into hero-seam.tsx's useGSAP callback
ABOUT-FAIL src/components/sections/hero-seam.tsx must carry "ScrollTrigger.refresh(" exactly 0 time(s), measured 1

$ git checkout -- src/components/sections/hero-constants.ts src/components/sections/about.tsx src/components/sections/entrance-screen.tsx src/components/sections/hero-seam.tsx
$ git status --porcelain
 M .planning/phases/03-motion-scaffold-reveal-primitives/03-VERIFICATION.md   # pre-existing, not this phase's file
```

### The verifier's rendered reads

Environment: `npx next start -p 3310` on the clean build produced above (production, chunks verified 200 before the first read), Playwright 1.64.1, bundled Chromium, viewport 1280×800 unless stated, no throttle. The server was killed afterwards. The harness scripts were written under `.playwright-mcp/` (gitignored) and deleted; the tree is clean.

**A — the entrance and the nav carriers (fresh context, `/en`, read 5 s after load)**

```console
A_entrance {"atCommit":"play","hydrated":true,"errors":[]}
A_navItems [{"tag":"HEADER","leaves":6,"inlineOpacity":"","opacity":"1","visibility":"visible"},
            {"tag":"SPAN","text":"ms","leaves":0,"inlineOpacity":"1","inlineVisibility":"inherit","opacity":"1","visibility":"visible"},
            {"tag":"NAV","leaves":3,"inlineOpacity":"","opacity":"1","visibility":"visible"},
            {"tag":"LI","text":"Home","leaves":0,"inlineOpacity":"1","inlineVisibility":"inherit","opacity":"1","visibility":"visible"},
            {"tag":"LI","text":"Links","leaves":0,"inlineOpacity":"1","inlineVisibility":"inherit","opacity":"1","visibility":"visible"},
            {"tag":"BUTTON","text":"Download CV","leaves":0,"inlineOpacity":"0","inlineVisibility":"hidden","opacity":"0","visibility":"hidden"},
            {"tag":"DIV","text":"PT-BR|EN","leaves":0,"inlineOpacity":"1","inlineVisibility":"inherit","opacity":"1","visibility":"visible"}]
A_verdict {"total":7,"hiddenAfterEntrance":["BUTTON:Download CV"],"errorBoundary":0}
```

**B — the reverse reduced-motion toggle, five offsets** (reproduced in full in the CR-01 section above)

**C — the reduced-motion surface, three offsets** (identical at each)

```console
C_reduced offset 0 {"zeroInline":["DIV[data-curtain]"],"baseColor":"oklch(0.98611 0.03648 102.074)","midDisplay":"none","coreDisplay":"none","boxMask":"","glow":0,"ring":0,"curtainDom":1,"sobreReveals":["1/none","1/none","1/none","1/none","1/none"],"shellTransform":"","shellFilter":"","errors":[]}
C_reduced offset 1500  … identical
C_reduced offset 3000  … identical
```

**D — 320px**

```console
D_320 en    {"innerWidth":320,"scrollWidth":320,"bodyScrollWidth":320,"overflowX":"visible","titleRect":{"w":256,"h":88},"titleLineHeight":"44px","titleLines":2,"sobreRowFlex":"column","errors":[]}
D_320 pt-BR {"innerWidth":320,"scrollWidth":320,"bodyScrollWidth":320,"overflowX":"visible","titleRect":{"w":256,"h":88},"titleLineHeight":"44px","titleLines":2,"sobreRowFlex":"column","errors":[]}
```

**E — the box-relative mask geometry**

```console
E_mask {"idle":{"mid":"radial-gradient(180px at 576px 43.5234px, rgb(0,0,0) 0%, rgb(0,0,0) 35%, transparent 100%)","core":"radial-gradient(80px at 576px 43.5234px, rgb(0,0,0) 0%, rgb(0,0,0) 0%, transparent 100%)","boxRect":{"x":64,"y":219.25,"w":1152,"h":87.046875}},
        "pointer":{"mid":"radial-gradient(300px at 336px 80.75px, …)","core":"radial-gradient(130px at 336px 80.75px, …)"},
        "scrolled":{"mid":"radial-gradient(225px at 436px 280.75px, …)","boxRect":{"x":64,"y":19,"w":1152,"h":87}},"errors":[]}
```

**F — the seam scrub and its reversal**

```console
F_seam down [[0,{"shell":"none","filter":"none","darken":"0","sobre":"translate(0px, 60vh)","cue":"inherit/1","collapse":""}],
             [180,{…,"cue":"hidden/0","collapse":"0.775"}],
             [360,{…,"cue":"hidden/0","collapse":"0.55"}],
             [480,{"shell":"translate3d(0px, -12.311px, 0px) scale(0.9877, 0.9877)","filter":"blur(1.8467px)","darken":"0.1077","sobre":"translate3d(0px, 470.896px, 0px)","collapse":"0.4"}],
             [540,{"shell":"translate3d(0px, -21.721px, 0px) scale(0.9783, 0.9783)","filter":"blur(3.2581px)","darken":"0.1901","sobre":"translate3d(0px, 414.697px, 0px)","collapse":"0.325"}],
             [719,{"shell":"translate3d(0px, -38.2259px, 0px) scale(0.9618, 0.9618)","filter":"blur(5.7339px)","darken":"0.3345","sobre":"translate3d(0px, 17.934px, 0px)","collapse":"0.10125"}]]
F_seam up   [[540, byte-identical to the downward 540 sample],
             [480, byte-identical to the downward 480 sample],
             [360,{"shell":"translate(0px, 0px)","filter":"none","darken":"0","sobre":"translate(0px, 60vh)","cue":"hidden/0","collapse":"0.55"}],
             [0,{"shell":"translate(0px, 0px)","filter":"none","darken":"0","sobre":"translate(0px, 60vh)","cue":"inherit/1","collapse":"1"}]]
F_errors []
```

**G — the fine-pointer cursor surface**

```console
G_pointer {"pointerFine":true,"glowCount":1,"ringCount":1,"glowSize":"520pxx520px","glowOpacity":"1","ringSize":"28pxx28px","ringBorder":"1px oklch(0.98611 0.03648 102.074)","ringOpacity":"1","errors":[]}
```

**H — the stillness gate and the breath**

```console
H_preGate(0-3.5s)  opacity 1.0000 at all seven samples, transform "none", mask "radial-gradient(300px at 576px 180.75px, …)" (pointer radius, tracking)
H_postGate(4.0-5.5s) opacity 0.8622 / 0.8969 / 0.9291 / 0.9532, transform matrix(0.9665) → matrix(1.015), mask back to "radial-gradient(180px at 576px 43.5234px, …)" (idle centre)
H_afterMove        {"opacity":"0.9718","mask":"radial-gradient(300px at 836px 280.75px, …)"}
H_errors []
```

**I — the coarse-pointer drift**

```console
I_coarse {"fineMatches":false,"coarseMatches":true,"glow":0,"ring":0,"overlay":0,
          "transform":"matrix(1, 0, 0, 1, -23.7404, -1.79386)","mask":"radial-gradient(180px at 576px 43.5234px, rg",
          "later":{"transform":"matrix(1, 0, 0, 1, 90.7684, 6.8586)","mask":"radial-gradient(180px at 576px 43.5234px, rg"},"errors":[]}
```

**J — the seam endpoints at progress 1.0**

```console
J_seamEndpoints {"down":{"y":800,"shell":"translate(0px, -40px) scale(0.96, 0.96)","filter":"blur(6px)","darken":"0.35","sobre":"translate(0px, 0px)","collapse":"0"},
                 "up":{"y":0,"shell":"translate(0px, 0px)","filter":"none","darken":"0","sobre":"translate(0px, 60vh)","collapse":"1"},"errors":[]}
```

**K — the Sobre section, both locales**

```console
K_sobre pt-BR {"eyebrowText":"01 — sobre","eyebrowTag":"P","h2Count":1,"h2Text":"sobre mim","h2Id":"sobre-heading","accentClass":"font-serif text-tertiary italic","accentFontFamily":"\"Source Serif 4\", \"Source Serif 4 Fallback\"","accentFontStyle":"italic","accentColor":"oklch(0.52134 0.08465 157.641)","placeholder":1,"images":0,"dasharray":"6px, 6px","strokeWidth":"1px","revealNodes":5,"errors":[]}
K_sobre en    {"eyebrowText":"01 — about","h2Text":"about me", … identical otherwise}
```

**L — the CTA, engine present and under reduced motion**

```console
L_cta {"before":3504.64,"after":{"top":-746.359,"scrollY":4251,"hash":""},
       "native":{"hash":"#experiencia","top":111.64},"errors":[]}
```

*(The `after` figures above are from a run where the harness's `page.click` auto-scrolled the CTA into view first, which makes Playwright's `scrollIntoView` race Lenis's lerp. The clean measurement is read N below, dispatched from the page itself with no harness scroll.)*

**N — the CTA landing, dispatched without a harness auto-scroll**

```console
N_ctaNoAutoScroll {"before":{"scrollY":0,"experienciaOffsetTop":3393,"experienciaRectTop":3393,"ctaTop":2197},
                   "final":{"scrollY":3393,"experienciaRectTop":0,"headingRectTop":112,"hash":"","maxScroll":4881},
                   "trace":[{"y":0},{"y":2241},{"y":3036},{"y":3281},{"y":3358},{"y":3382},{"y":3389},{"y":3392},{"y":3393},{"y":3393},…],"errors":[]}
```

The scroll converges to `3393` — the section's own `offsetTop` — so the effective anchor offset is **0**, not `LENIS_ANCHOR_OFFSET` (−56). `LENIS_CONFIG.anchors: true` (`src/lib/motion/tokens.ts:21`) installs Lenis's own offset-0 anchor interception, and `lenis.mjs:752-787` shows the offset is added to a target built from `rect.top + animatedScroll - scrollMargin - scrollPadding`; no `scroll-margin`/`scroll-padding` exists anywhere in the tree, so only offset 0 yields 3393. This is gap G2.

### What this verification does not cover

- **A real display.** Frame pacing, jitter and motion feel are compositor properties no harness observes.
- **The dev/StrictMode half of the reduced-motion toggle** (Human Verification 2).
- **A frame-accurate ranking of the entrance's six steps** (Human Verification 1).
- **The `?debug=1` instrumentation overlay** — not part of this phase's criteria (MOTION-01/MOTION-07 belong to Phase 3), not re-read here.
- **No-JS behaviour** — the UI-SPEC binds it (the three-layer stack renders with no mask, one `<h1>`) but this phase's reads do not include a JS-disabled context, and the executor recorded the same limit.

---

_Verified: 2026-10-17T21:05:00Z_
_Verifier: the agent (gsd-verifier)_
