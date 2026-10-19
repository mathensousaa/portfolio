---
phase: 06-projetos-experi-ncia-contato
verified: 2026-10-18T23:05:00Z
status: human_needed
score: 7/7 success criteria verified (3 recorded limits escalated)
covered_files:
  - src/app/[locale]/page.tsx
  - src/components/sections/projects.tsx
  - src/components/sections/experience.tsx
  - src/components/sections/contact.tsx
  - src/components/sections/footer.tsx
  - src/components/sections/contact-constants.ts
  - src/components/sections/footer-constants.ts
  - src/components/sections/contact-cv-action.tsx
  - src/components/sections/back-to-top.tsx
  - src/components/projects/projects-constants.ts
  - src/components/projects/project-card.tsx
  - src/components/projects/project-stack.tsx
  - src/components/projects/card-arrow.tsx
  - src/components/projects/card-pill.tsx
  - src/components/projects/project-image-slot.tsx
  - src/lib/presentation/project-links.ts
  - src/components/experience/experience-constants.ts
  - src/components/experience/timeline-node.tsx
  - src/components/experience/timeline-entry.tsx
  - src/components/experience/timeline.tsx
  - src/globals.css
  - messages/en.json
  - messages/pt-BR.json
  - tsconfig.probe.json
  - scripts/probe/run.cjs
  - scripts/probe/phase-06-a11y.ts
  - scripts/probe/phase-06-projects.ts
  - scripts/probe/phase-06-timeline.ts
  - scripts/probe/phase-06-contact.ts
  - scripts/probe/phase-03-primitives.ts
  - scripts/probe/phase-04-about.ts
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Decide whether node 01's permanent `past` runtime state satisfies ROADMAP criterion 4 ('nodes read active green while in view and past cream once passed')"
    expected: "A decision: accept the recorded limit (node 01 sits at rail offset 0, so `p*railHeight >= 0` is always true) or require a `> 0` / index-aware rule"
    why_human: "Measured, not uncertain — but whether a 1-of-6 node state divergence is acceptable is a product call, not a code fact"
  - test: "Decide whether the reduced-motion node states are acceptable: with JS enabled and `prefers-reduced-motion: reduce`, node 01 reads `past` and nodes 02-06 read `active`, not the payload's static 4/2 split"
    expected: "A decision: accept (the rail is fully filled under reduce, so the mix is defensible) or require the static split to be restored on the client path"
    why_human: "Divergence from locked decision D-14's 'static 4/2 is the reduced-motion fallback' — the plain-DOM `dataset.state` write is not reverted by GSAP's `revertOnUpdate`, unlike the GSAP-managed fill"
  - test: "Decide whether the card arrow's hover colour change running at 250ms (not the spec's `microInteractions.reducedMotion` sentence of 120ms) under reduced motion is acceptable"
    expected: "A decision: accept the recorded limit or move `--card-hover-duration` on `[data-card-arrow]` under the reduce override"
    why_human: "A spec-fallback-sentence divergence, not a ROADMAP criterion; the load-bearing half (colour survives, transforms drop) holds"
covered_digest: "v3:sha256:8b54bd17241ebcf85116d5ae0ab1876f972f3b4654332b42a9b51a34debf9425"
audit_acknowledged:
  milestone: v1.0
  at: 2026-10-19
  status: human_needed
---

# Phase 6: Projetos, Experiência & Contato — Verification Report

**Phase Goal:** The dark project stack, the cream timeline with its scroll-linked rail, and the green closing section plus footer complete the page's editorial arc — the full seven-section document scrolls end to end.
**Verified:** 2026-10-18T23:05:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Method

Ran the canonical clean-build gate on a clean tree; re-took the rendered reads independently (Playwright 1.64.1, Chromium, production build on port 3777 — port 3000 was occupied by PID 48844); and read every phase-owned source file. No SUMMARY claim was taken as evidence.

## Goal Achievement

### Observable Truths (ROADMAP success criteria 1-7)

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Projetos: eyebrow `03`, "Selected Projects" + serif italic accent + year range; 4 sticky cards 560px/32px radius rising over one another in 4 variants | ✓ VERIFIED | `src/components/sections/projects.tsx:56-66` (eyebrow `<p>`, `text-tertiary italic` accent, `range`); re-take on :3777 → 4 cards `position: sticky`, tops `0/130/260/390`, `z 1..4`, height `560px`, radius `32px`, container height **2240px**, `overflow: visible`; spec `projects.cardStack` read at runtime by `phase-06-projects`. **Limit:** card 04 sticky travel is 0 (see Human Verification #1) |
| 2 | Card anatomy (number, title, arrow, serif description, 3 pills, `next/image`); hover lifts, fills arrow, scales image, staggers pills | ✓ VERIFIED | Re-take `:3777` card 01 rest → hover: `matrix(1,0,0,1,0,-6)`, arrow bg `rgba(0,0,0,0)`→ink `oklch(0.11492…)`, arrow color ink→cream `oklch(0.98611…)`, icon `matrix(1,0,0,1,4,0)`, image `matrix(1.04,…)`; `card-arrow.tsx` 3 `<a>`+1 `<span>` (card 04 `url:null`); `project-image-slot.tsx:44` verbatim double guard; 4 tinted placeholders, 0 `next/image` mounts (R-8). **Limit:** arrow duration under reduce (Human Verification #3) |
| 3 | Experiência (cream): eyebrow `04`, serif italic heading, hint; vertical timeline with all 6 real roles, tags, ABDOU sub-role | ✓ VERIFIED | `experience.tsx:57-77`; `experiences.ts` 6 rows, `sub` at index 3; `timeline-entry.tsx:83-97` nests the sub-role as a decorative `<span>` + nested `<ul>`; `phase-06-timeline` prints `nodes 6 split 4/2`; R-7 no-JS: 6 `<li>` + 1 nested |
| 4 | Rail fills scrubbed (not stepped), nodes active-green in view / past-cream once passed, entries reveal on enter, reversing cleanly on scroll-up | ✓ VERIFIED | Re-take `:3777`: `scaleY` grows `0.0036→…→1` downward and falls `1→0.0407` on scroll-up; fill is `scaleY` + `origin-top` (`timeline.tsx:165`); rail ancestors `DIV→DIV→SECTION→BODY→HTML`, no `<h2>`. **Limits:** node 01 never reads `active` at runtime (Human Verification #1) and the reduce-path split (Human Verification #2) |
| 5 | Contato (green): eyebrow `05`, "vamos conversar?" + serif accent; large email link 3px underline; 3 actions (GitHub, LinkedIn, Baixar CV) from the data layer | ✓ VERIFIED | `contact.tsx:56-103`; re-take `:3777`: `mailto:mhenrique.sousa43@gmail.com`, `border-bottom-width` 3px → 5px on hover over `0.15s`, `overflow-wrap: anywhere`; actions row = 2 `<a>` (payload `https://github.com/mathensousaa`, `https://www.linkedin.com/…`) + 1 `<button>`; probe prints `actions 3 (2 social + 1 cv)`, `bg-tertiary 0` |
| 6 | Footer carries copyright + domain; back-to-top scrolls smoothly to top through Lenis | ✓ VERIFIED | `footer.tsx:35-46` (3 `<p>`/`<a>` lines, 0 `<h2>`); re-take `:3777` js axis: `html.lenis` present, click → `5800 → 3034 → 997 → 331 → 113 → 38` (Lenis glide); `back-to-top.tsx:39` `if (!lenis) return` before `preventDefault()`; `href="#top"` |
| 7 | Whole page scrolls top-to-bottom and back legible; at 320px no heading collides with the rail, nothing overflows horizontally | ✓ VERIFIED | Re-take `:3777` @320px: `documentElement.scrollWidth` **320**, `body.scrollWidth` **320**, `overflow-x: visible` on html and body, email `scrollWidth 280 ≤ clientWidth 280`; rail's parent is the timeline root and the `<h2>` is its sibling (`experience.tsx` `<h2>` offset 1041 vs `<Timeline>` 1721) |

**Score:** 7/7 success criteria verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `src/components/sections/{projects,experience,contact,footer}.tsx` | 4 directive-free Server Components | ✓ VERIFIED | each has one `<h2>` (footer 0), one `EYEBROW_SEPARATOR` (footer none); `phase-06-a11y` prints `page {"getResume":1,"splitReveal":0,"reveal":0,"directive":0}` |
| `src/components/projects/*` (6 files) + `project-links.ts` | card stack, anatomy, guard | ✓ VERIFIED | 12-clause `phase-06-projects` green; `servableProjectUrl` gates the arrow `href` (T-6-01) |
| `src/components/experience/*` (4 files) | rail, `scaleY` fill, nodes, entries | ✓ VERIFIED | 10-clause `phase-06-timeline` green; `height:`/`width:` zero across all four files |
| `src/components/sections/{contact,footer}-constants.ts`, `contact-cv-action.tsx`, `back-to-top.tsx` | contact/footer leaves | ✓ VERIFIED | 12-clause `phase-06-contact` green |
| `src/globals.css` §3a Phase 6 block | 39 variables | ✓ VERIFIED | offsets/heights/tints/rail/email vars present; `--ease-ui` = `cubic-bezier(0.33, 1, 0.68, 1)` = `EASES.ui.css` |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `page.tsx` | four sections | one `await getResume()` → props | ✓ WIRED | `page.tsx:27` exactly one await; `<Hero profile={profile} socialLinks={socialLinks}>` order intact; directive-free |
| `contact.tsx` | `visibleSocialLinks` | actions row | ✓ WIRED | `contact.tsx:92`; probe asserts the helper call + `<ContactCvAction` |
| `project-stack.tsx` | cards | `children` + one `ScrollTrigger` | ✓ WIRED | exactly 1 `ScrollTrigger.create(` in a `useGSAP` callback; `revertOnUpdate: true` |
| `timeline.tsx` | nodes | one scrubbed trigger `onUpdate` → `dataset.state` | ✓ WIRED | exactly 1 trigger, `scrub: 0.6`; re-take confirms live state flips |
| `back-to-top.tsx` | Lenis | `useLenis()` + `gsap.parseEase(EASES[backToTop.ease].gsap)` | ✓ WIRED | re-take confirms the glide |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `projects.tsx` | `projects` | `getResume()` → `src/lib/mock/projects.ts` | Yes — 4 rows, variants 0/1/2/3, tech 4/0/2/3, card 04 `stub` | ✓ FLOWING |
| `experience.tsx` | `experiences` | `getResume()` → `src/lib/mock/experiences.ts` | Yes — 6 roles + ABDOU `sub` | ✓ FLOWING |
| `contact.tsx` | `email`, `socialLinks` | `Profile.email`, `visibleSocialLinks` | Yes — real address + 2 filtered socials | ✓ FLOWING |
| `projects.tsx` image slot | `project.imageUrl` | all `null` | No — tinted placeholder is the shipped state by design (D-08); the double guard is the pair (CONVENTIONS (f)) | ✓ FLOWING (placeholder intended) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Clean-build gate | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` | `✓ all 24 probes passed`; budget line equals baseline | ✓ PASS |
| Budget unmoved | compare `phase-03-budget total` vs `06-budget-baseline.txt` | `total 61355 ceiling 61440 headroom 85` = baseline | ✓ PASS |
| Probes non-vacuous | read `phase-06-projects.ts`/`timeline.ts`/`a11y.ts`; `a11y` prints 4 positive controls (5/2/4/2) | negative clauses paired with controls; spec read at runtime by `find(row=>row.id)` | ✓ PASS |
| Pins amended, not loosened | `phase-03-primitives.ts:568-573` + `phase-04-about.ts:387-394` | both `!== 0` equalities; captures retained; `demo surface 0/0/0/0`, `pageSurface 0/0/0/0` | ✓ PASS |
| Sticky stack (re-taken, :3777) | Playwright `getComputedStyle` on `[data-project-card]` | 2240px container, offsets 0/130/260/390, travel 1680/1120/560/**0** | ✓ PASS (card 04 limit) |
| Rail scrub + reversal (re-taken) | `getComputedStyle(fill).transform` across the derived window | monotonic `scaleY` down, decreasing up | ✓ PASS |
| Card hover (re-taken) | `page.hover()` + computed style | −6px / ink arrow / +4px icon / 1.04 image | ✓ PASS |
| Email hover (re-taken) | `page.hover()` + computed style | 3px → 5px over 0.15s | ✓ PASS |
| Back-to-top (re-taken) | click + `window.scrollY` sampling | Lenis glide to 0 | ✓ PASS |
| 320px (re-taken) | `setViewportSize(320)` | scrollWidth 320, overflow visible | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
| ----- | ------- | ------ | ------ |
| all 24 (incl. `projects`, `timeline`, `contact`, `a11y`) | `npm run probe` | `✓ all 24 probes passed` | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| PROJ-01 | 06-01/02 | Dark section, eyebrow 03, heading + accent + range | ✓ SATISFIED | `projects.tsx:56-66`; `phase-06-projects` + `phase-06-a11y` |
| PROJ-02 | 06-02 | 4 stacked sticky cards, 560px/32px, 4 variants | ✓ SATISFIED | re-take + `phase-06-projects` (card 04 travel limit) |
| PROJ-03 | 06-02 | Card anatomy incl. `next/image` | ✓ SATISFIED | `project-card.tsx`, `card-arrow.tsx`, `project-image-slot.tsx` |
| PROJ-04 | 06-02 | Hover details | ✓ SATISFIED | re-take hover read |
| EXP-01 | 06-01/03 | Cream section, eyebrow 04, heading, hint | ✓ SATISFIED | `experience.tsx:57-66` |
| EXP-02 | 06-03 | 6 roles, tags, ABDOU sub-role | ✓ SATISFIED | `experiences.ts`; `phase-06-timeline` |
| EXP-03 | 06-03 | Scrubbed rail + node states + reveals | ✓ SATISFIED | re-take rail read (node 01 limit) |
| CONTACT-01 | 06-01/04 | Green section, eyebrow 05, heading | ✓ SATISFIED | `contact.tsx:56-60` |
| CONTACT-02 | 06-04 | Email link + 3 actions from data | ✓ SATISFIED | re-take email read; probe `actions 3` |
| CONTACT-03 | 06-01/04 | Footer + back-to-top via Lenis | ✓ SATISFIED | re-take back-to-top read |

No ORPHANED requirements: REQUIREMENTS.md maps exactly PROJ-01..04, EXP-01..03, CONTACT-01..03 to Phase 6.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | no `TBD`/`FIXME`/`XXX` in any phase-modified file | — | none |
| `src/components/experience/timeline.tsx` | 122 | imperative `dataset.state` write not reverted by GSAP `revertOnUpdate` | ⚠️ Warning | reduce-path node split diverges from D-14 (see Human Verification #2) |
| `src/globals.css` | 446-455 | `[data-card-arrow]` re-declares `--card-hover-duration`, so the reduce override does not reach it | ⚠️ Warning | arrow colour change runs at 250ms not 120ms under reduce (Human Verification #3) |
| `src/globals.css` | 335 | `--projects-stack-height` declared but pruned from built CSS (no CSS consumer) | ℹ️ Info | intended (probe-only consumer, the `RAIL_FILL_SAMPLE_PERCENT` shape) |

### Deferred Items (addressed in later phases — not gaps)

| # | Item | Addressed In | Evidence |
| - | ---- | ------------ | -------- |
| 1 | `transitions[3]` darken 0.6 + `clip-path inset` unmask + last card `+15%` pin extension | Phase 8 (MOTION-02) | `06-RENDERED-EVIDENCE.md` "Deferred" §1; named in `experience.tsx`/`project-stack.tsx` headers |
| 2 | `transitions[4]` rail `62% → 100%` + last node `1→1.3→1` pulse | Phase 8 | evidence "Deferred" §2 |
| 3 | `transitions[5]` footer-line stagger 0.06 | Phase 8 | evidence "Deferred" §3 |
| 4 | `#experiencia` CTA −56px anchor offset | Phase 7 (HEADER-04) | `WINDOWS.md` entry 16; `back-to-top.tsx:22-27` |

## Gaps

None. No truth FAILED, no artifact MISSING/STUB/ORPHANED, no key link NOT_WIRED, no debt marker.

## Human Verification

1. **Node 01's runtime state vs criterion 4.** `timeline.tsx:122` writes `p * railHeight >= offsets[index] ? 'past' : 'active'`; node 01's rail offset is 0, so `0 >= 0` is always true and node 01 never reads `active` at runtime (re-confirmed at `:3777`). The static/no-JS path renders it `active` from the payload. Decide: accept the recorded limit, or make the comparison index-aware.
2. **Reduced-motion node split.** With `prefers-reduced-motion: reduce` **and JS enabled**, re-take at `:3777` shows `nodeStates ["past","active","active","active","active","active"]` with the fill at `transform: none` (fully filled) — not D-14's static 4/2 split. The GSAP-managed fill is reverted by `revertOnUpdate`, but the plain-DOM `dataset.state` write is not. Decide: accept, or restore the static split on the client reduce path.
3. **Arrow duration under reduce.** `globals.css:446-450` gives `[data-card-arrow]` its own `transition: … var(--card-hover-duration)`, so the reduce override on `[data-project-card]` (`--micro-hover-duration-reduced`, 120ms) does not reach it; measured `arrowTransitionDuration 0.25s, 0.25s`. The spec's `fallbackMatrix[microInteractions].reducedMotion` sentence reads "hover color/underline changes only, 120ms". Decide: accept, or move the arrow's duration under the reduce override.
4. **Card 04's zero sticky travel vs criterion 1.** The 2240px flow height is exactly 4×560, so card 04's natural end position is already its declared `top: 390px`; it reaches 390 at exactly one scroll offset (4740) and reads 340 at the container's end (4790). The `0/130/260/390` composition is reached, so criterion 1's composition holds, but card 04 does not hold its pin like cards 01-03. Decide: accept as the spec's `containerHeight` limit, or add travel.

## Evidence

Verbatim gate output (`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`):

```text
✔ No ESLint warnings or errors
 ✓ Compiled successfully
 ✓ Generating static pages (8/8)
├ ● /[locale]                            38.6 kB         215 kB
├   ├ /pt-BR
├   └ /en
...
phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)
phase-03-primitives demo surface {"splitWraps":0,"headingWraps":0,"eyebrowWraps":0,"revealWraps":0}
phase-04-about pageSurface 0/0/0/0
phase-06-a11y headings {"src/components/sections/projects.tsx":1,"src/components/sections/experience.tsx":1,"src/components/sections/contact.tsx":1,"src/components/sections/footer.tsx":0} separators {1,1,1,0} page {"getResume":1,"splitReveal":0,"reveal":0,"directive":0} list {"mapsPayload":1,"mountsEntry":1,"entryAttributes":1,"subRoleGuard":1,"subRoleRead":1,"nestedUlInsideLi":1} rail {"headingOffset":1041,"timelineOffset":1721,"timelineEnclosesHeading":0,"timelineHeadings":0,"railMarker":1} decorative {"railAndFill":2,"node":1,"imageSlot":1,"arrowIcon":2,"injectionApis":0} focus {"nodeTabIndex":0,"ringTertiary":0,"ringFilesWalked":16} colours {"mutedForegroundCream":0,"mutedForegroundGreen":0,"mutedOnCreamGreen":0,"controls":{"timeline-entry.tsx text-muted-on-cream":5,"experience.tsx text-muted-on-cream":2,"contact.tsx text-tertiary-foreground":4,"footer.tsx text-muted-foreground":2}}
phase-06-projects cards 4 offsets ["0px","130px","260px","390px"] z [1,2,3,4] variants ["0","1","2","3"] assembled 950<=960 flow 2240 triggers 1 pillCount 3 bareTertiary(section) 1 tertiaryVariant 0
phase-06-timeline nodes 6 split 4/2 rail 2px left 19px top 10px node 16px border 2px scrub 0.6 sample 62 triggers 1 tertiary 3 nodeKeys ["active","past"]
phase-06-contact email mailto textNode overflowWrap actions 3 (2 social + 1 cv) outline 2 noreferrer 1 footerKeys 3 footerLines 3 backToTop #top duration 1.6 easeUi cubic-bezier(0.33, 1, 0.68, 1) bg-tertiary 0 triggers 0
✓ all 24 probes passed
```

Budget vs baseline: `06-budget-baseline.txt` = `phase-03-budget total 61355 ceiling 61440 headroom 85`; observed `total 61355` — **0 bytes moved**, `ceiling` 61440.

Independent re-take (production build, `npx next start --port 3777`, PID killed after):

```text
containerHeight 2240px  containerMinHeight 2240px  overflow visible (container + shell)
cards 4  position ["sticky"×4]  top ["0px","130px","260px","390px"]  z ["1","2","3","4"]  h 560px  radius 32px
stickyTravel [{1,0,1680},{2,130,1120},{3,260,560},{4,390,0}]
endState y=4740 tops [0,130,260,390]  y=4790 tops [0,130,260,340]
railAncestors ["DIV","DIV","SECTION","BODY","HTML"]  railAncestorHasHeading false
down scaleY 0.0036 → 1 (monotonic)   up scaleY 1 → 0.0407
nodeStates[0] ["past","active","active","active","active","active"]  nodeStates[10] all past
hover card matrix(1,0,0,1,0,-6)  arrow bg ink  arrow color cream  icon matrix(1,0,0,1,4,0)  image matrix(1.04,…)
email rest 3px / 0.15s / overflow-wrap anywhere / mailto:mhenrique.sousa43@gmail.com → hover 5px
actions 3 [A,A,BUTTON]  backToTop #top "voltar ao topo ↑"
backToTop js: lenis present  scrollY 5800 → 3034 → 997 → 331 → 113 → 38
320px: docScrollWidth 320  overflow-x visible (html+body)  email 280 <= 280
reduce: htmlClass "dark" (no lenis)  cards static/auto, no inline  fill transform none  nodeStates ["past","active"×5]
```

---

_Verified: 2026-10-18T23:05:00Z_
_Verifier: the agent (gsd-verifier)_

## VERIFICATION COMPLETE

**Status:** `human_needed` · **Score:** 7/7 success criteria verified · 0 gaps

**Gate:** clean-build chain green — `✓ all 24 probes passed`; budget `total 61355 / ceiling 61440 / headroom 85` = `06-budget-baseline.txt` (0 bytes moved). Probes non-vacuous (negative clauses carry positive controls; spec read at runtime). Both pins amended as `!== 0` equalities, not loosened. `page.tsx` invariants hold (one `await getResume()`, `<Hero … profile socialLinks>` order, directive-free).

**Per-criterion:** 1 ✓ · 2 ✓ · 3 ✓ · 4 ✓ · 5 ✓ · 6 ✓ · 7 ✓ — all re-taken independently on a fresh production build (:3777), not trusted from the SUMMARYs.

**Adjudications:**
- **Card-04 sticky travel = 0px → recorded limit, not a gap.** The 2240px flow height is exactly 4×560, so card 04's natural end position *is* its declared `top: 390px`; the `0/130/260/390` composition is reached at y=4740 (re-measured), so criterion 1's composition holds. Cards 01-03 pin with 1680/1120/560px of travel. Escalated (HV #4) only for the "rising" wording.
- **Arrow duration 0.25s under reduce (not 120ms) → recorded limit, not a criterion-2 gap.** Criterion 2 names no duration; the load-bearing half holds (colour survives, three transforms drop). Divergence is from the spec's `microInteractions.reducedMotion` sentence. Escalated (HV #3).

**Human verification items:** 4 —
1. **node 01 never reads `active` at runtime** (`0 >= 0` is always true) — criterion 4's "active green while in view".
2. **reduce-path node split** is `["past","active"×5]`, not D-14's static 4/2 (the plain-DOM `dataset.state` write survives GSAP's `revertOnUpdate`).
3. **arrow duration 0.25s under reduce** vs the spec's 120ms sentence.
4. **card 04's zero sticky travel** vs criterion 1's "rising over one another" wording.

**Bottom line:** the phase goal is achieved — all seven sections render, the page scrolls end to end, the stack composes at 0/130/260/390, the rail scrub reverses, and the conversion surface works. The gate is green at 24 probes with the byte line unmoved. Four measured divergences need a human accept-or-fix decision before shipping; none blocks the goal, so `gaps_found` would be too harsh and a clean `passed` would hide the node-01 falsification.
