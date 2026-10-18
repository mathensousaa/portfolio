---
phase: "6"
slug: "projetos-experi-ncia-contato"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-18"
---

# Phase 6 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State B (seeded).** This file is seeded by `plan-phase` from the research's Validation
> Architecture (`06-RESEARCH.md` §Validation Architecture) and keyed by the research's
> per-requirement rows. Every status below is `⬜ pending` — nothing here has been run against a
> Phase 6 tree yet, because no Phase 6 plan has executed. `validate-phase` re-keys it to the shipped
> plans and replaces every `⬜` with the assertion that actually shipped.

**Phase goal** (`.planning/ROADMAP.md`): *The dark project stack, the cream timeline with its
scroll-linked rail, and the green closing section plus footer complete the page's editorial arc —
the full seven-section document scrolls end to end.*

**Requirements:** PROJ-01, PROJ-02, PROJ-03, PROJ-04, EXP-01, EXP-02, EXP-03, CONTACT-01,
CONTACT-02, CONTACT-03 (10 ids).

**Plans:** **TBD** — the roadmap records `Plans: TBD`. The Per-Task Verification Map below is seeded
from the research's recommended structure (five plans, sixteen tasks) and is re-keyed by
`validate-phase` to whatever ships.

**Design contracts this strategy samples against:** `06-UI-SPEC.md` (`status: approved`, the
visual/interaction contract), `06-CONTEXT.md` (D-01…D-16) and `06-RESEARCH.md`.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **The project's probe harness — nothing else.** No jest/vitest/playwright *config* exists in this repo (Playwright is used ad-hoc for rendered reads, with no config file). Probes are authored as `scripts/probe/phase-06-*.ts`, compiled by `tsc -p tsconfig.probe.json` to CommonJS under `.next/gsd-probe`, and executed by `scripts/probe/run.cjs` via `npm run probe`. |
| **Config file** | `tsconfig.probe.json` (compile; `include` gains the four `*-constants.ts` modules) + the `PROBES` array in `scripts/probe/run.cjs` (**20 → 24 entries**) |
| **Quick run command** | `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-06-projects.js" projects` — one probe, no build. **The path must be absolute**: Node treats `.next/…` as a bare specifier and the child fails to resolve the module (the recorded defect across 04-01…04-04). |
| **Full suite command** | `npm run probe` — all 24 probes; **recompiles first**, because the probe compile is inside `run.cjs`. It prints `✓ all 24 probes passed`. |
| **Phase gate command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — **the canonical clean-build ordering, verbatim and binding.** Clear `.next` first (a stale cache made `next build` and `tsc --noEmit` non-deterministic; `.planning/WINDOWS.md` entry 5, waived), and the probe compile must come **after** `next build` because `next build` wipes `.next/` — which holds the probe output. The order is not cosmetic. |
| **Estimated runtime** | ~120–200 s for the full suite (build-dominated, +4 probes). ~20–40 s for the quick command once `.next` is warm. |
| **Rendered-read harness** | Ad-hoc Playwright scripts under the gitignored `.playwright-mcp/` (no config file). Required APIs for this phase: `browser.newContext({ reducedMotion: 'reduce' })` as a **top-level context option** (the `newContext({ emulateMedia })` form is a silent no-op — 05-05 deviation 2); `browser.newContext({ javaScriptEnabled: false })`; `page.setViewportSize({ width: 1440 \| 1023 \| 320 })`; `document.documentElement.scrollWidth`; `getComputedStyle` for `transform`, `overflow`, `border-bottom-width`, `overflow-wrap`, `transition-duration`; `page.hover()` for the pointer reads; `window.scrollY` sampling for the rail scrub and the back-to-top. `04-RENDERED-EVIDENCE.md` and `05-RENDERED-EVIDENCE.md` are the templates: **one command plus one observed value per read**, each read's limits stated, failures recorded verbatim. |
| **Probe inventory (20 green today, none may regress)** | The seven Phase 2 probes (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`) + the six Phase 3 probes (`raf`, `budget`, `props`, `primitives`, `fallback`, `debug`) + the four Phase 4 probes (`data`, `hero`, `entrance`, `about`) + the three Phase 5 probes (`pile`, `a11y`, `pile-fallback`). Phase 6 **appends** its four labels (`projects`, `timeline`, `contact`, `a11y`) after `pile-fallback`; it never replaces an entry (03-05's standing rule). |

**Today's measured baseline (read this session):**

```text
✓ all 20 probes passed
phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)
```

### Budget — baseline-relative, 85 bytes, and a first-class concern

The motion-layer budget probe (`scripts/probe/phase-03-budget.ts`) sums exactly three paths —
`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx` — plus five pinned
third-party artifacts, and asserts the gzip-9 sum is **≤ the ceiling parsed from the spec's own
sentence**. The authoritative **rule is baseline-relative**: the probe's gzip output is
zlib-version-sensitive, so an absolute literal drifts between environments. The phase captures the
byte line **once, at phase start**, into
`.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt` (the `05-budget-baseline.txt`
precedent), and every downstream clause asserts only that the `total` has **not moved** from that
captured line — plus the spec-derived `ceiling` `61440` (`60KB` × 1024).

**Three consequences the verification strategy enforces:**

1. **`src/lib/motion/tokens.ts` gains nothing** (D-01). Every §3b number lands in the four uncharged
   section-local modules, and every §3a value lands in `globals.css`. The four new directories and
   `src/components/sections/` are **outside** all three charged paths.
2. **The import allowlist stays the closed 7** (`lenis`, `gsap`, `gsap/ScrollTrigger`,
   `gsap/SplitText`, `@gsap/react`, `react`, `class-variance-authority`). `next/image`, `next-intl`,
   `lucide-react` and `@/lib/presentation/*` are reachable only from the uncharged directories.
   `DECLARED_ARTIFACTS` stays the fixed 5-path set — nothing is installed.
3. **No plugin is registered.** `gsap.registerPlugin` is called **nowhere** in this phase; the
   provider's registered set stays exactly `{ScrollTrigger, SplitText}` (D-03, `phase-03-raf.ts:97`).

**Per-task gate (binding).** Any task that touches `src/lib/motion`, `src/components/motion` or
`src/providers/motion-provider.tsx` — or that adds an import to the allowlist — **must** run
`npm run probe` and record the `phase-03-budget` byte line. **Its `total` must equal the phase-start
baseline.** A moved `total` means a file landed in a charged path and D-01's routing rule was broken.
The ceiling is **never** widened to accommodate code. **This phase is expected to move it zero bytes.**

### The two-probe amendment trap — the first-class concern of this phase

Moving the three placeholder `<SplitReveal>` blocks and the footer's `SplitReveal variant="eyebrow"`
out of `src/app/[locale]/page.tsx` (D-09) moves **two committed probe pins at once**, and they
**mutually constrain** each other.

| # | Probe | Pin | What the move does | Required reconciliation, in ONE commit |
|---|-------|-----|--------------------|----------------------------------------|
| **A1** | `phase-03-primitives.ts:557-566` | page-surface tuple `4 split / 3 heading / 1 eyebrow / 0 generic` | `page.tsx` renders `<Projects/>`, `<Experience/>`, `<Contact/>`, `<Footer/>` inside `<Section index={4..7}>` and carries **zero** `SplitReveal` and **zero** `Reveal` wrappers → all four go to `0` | **Three edits in this one clause:** (1) the `if` condition's four literals `4/3/1/0 → 0/0/0/0`; (2) the `fail(...)` message string (it hard-codes "4 split wraps (3 heading, 1 eyebrow)"); (3) the **comment block at `:542-556`**, which narrates "Shell 7's footer carries the `SplitReveal`…" — now false and rewritten. The log line at `:582` prints live values, so it self-updates (**no edit**, but record it as observed `{0,0,0,0}`). |
| **A2** | `phase-04-about.ts:384-394` | the four meta-regex literals `/splitWraps\s*!==\s*4/`, `/headingWraps\s*!==\s*3/`, `/eyebrowWraps\s*!==\s*1/`, `/revealWraps\s*!==\s*0/` | A1 rewrites exactly those four literals, so this clause reads the *old* tuple and fails | **Four edits:** (1) the four `[RegExp, string]` pairs → `!== 0` for all four (`revealWraps !== 0` is already correct and stays); (2) the clause-6 comment block (`:382`); (3) the **header comment at `:25-28`**, extended to record this second amendment (the Phase 5 precedent did exactly this); (4) the **cosmetic log string at `:501`** — `pageSurface 4/3/1/0` → `pageSurface 0/0/0/0`. |

**Why both, in one commit, and never loosened.** `phase-04-about.ts` clause 6 *asserts the primitives
file's own literals by regex*. So the two probes are mutually constraining: amending only
`phase-03-primitives.ts` leaves `phase-04-about` looking for `!== 4` and failing; amending only
`phase-04-about.ts` leaves `phase-03-primitives` failing on the page it reads. The tuple is **kept** —
not turned into `>= 0` or deleted — so "a fifth wrap still fails" (`phase-03-primitives.ts:550`).

### The sticky-stack flow height — the phase's one structural trap

`--projects-stack-height` (**960px**) is the **assembled footprint**: `lastOffset + cardHeight =
390 + 560 = 950 ≤ 960`. It is the spec's `containerHeight` and the value the four offsets are
consistent with. It is **not** the stack container's own height.

The container's own **flow** height must be `PROJECT_CARD_COUNT × var(--project-card-height)` =
`4 × 560` = **2240px**, because four `position: sticky` siblings need flow travel to pin at all. A
container of literally 960px gives card 04 only ten pixels of travel; cards 03 and 04 never pin; the
stack silently collapses **while the suite stays green** (no in-process probe can see a computed
sticky layout). The implementable form is `min-height: calc(var(--project-card-height) *
PROJECT_CARD_COUNT)` — **never** `height: var(--projects-stack-height)`. `--projects-stack-height`
stays declared as the assembled-footprint constant whose only consumer is `phase-06-projects`
(the `RAIL_FILL_SAMPLE_PERCENT` shape). This is asserted structurally (C3) **and** read in R-1.

### Roughly twenty HOLDs the phase must leave green

These clauses are **HOLDs, not amendments** — the phase must not touch the files they read. The
research enumerates them (`06-RESEARCH.md` §HOLD); the load-bearing ones:

| HOLD | File / clause | Why Phase 6 keeps it green |
|---|---|---|
| The one-`await` / `<Hero>` page-identity pin | `phase-04-data.ts:129-144` | `page.tsx` destructures `projects`/`experiences` from its **existing single** `await getResume()`, keeps `<Hero profile={profile} socialLinks={socialLinks} />` in that **order-sensitive** prop sequence, and stays directive-free. |
| The single `SplitText.create` site | `phase-03-primitives.ts:485-498` | The three sections compose the **existing** `SplitReveal`; no new `SplitText.create` call site. |
| The `{ScrollTrigger, SplitText}` plugin set (set equality) | `phase-03-raf.ts:97, 544-555` | No `gsap.registerPlugin` anywhere in Phase 6 (D-03). |
| Zero `requestAnimationFrame(` across `src/` | `phase-03-raf.ts:114-115` (+ re-asserted in `phase-04-hero`, `phase-05-pile`) | Both new client leaves drive GSAP from the provider's ticker / ScrollTrigger. |
| The 2-entry violating-file exception list (set equality) + `ANIMATED_PROPERTY_ALLOWLIST` | `phase-03-props.ts:171-182, 506-534` | The rail fill uses `scaleY` (allowlisted at `:86`); no tween config in the new files names a non-allowlisted key (D-02). |
| The three charged paths + the closed 7-entry import allowlist + the fixed `DECLARED_ARTIFACTS` | `phase-03-budget.ts:56-84` | Every new file lands outside them; nothing is installed. |
| `EYEBROW_SEPARATOR =` exactly once in `about.tsx` + the exact literal | `phase-04-about.ts:211-218` | The new sections declare **their own** copies (D-12); `about.tsx` is untouched. |
| The trigger-count clauses | `phase-05-pile.ts:423-427, 429-433` | Scoped to `skills.tsx` + `gravity-box.tsx`; the new triggers live in `src/components/projects/` and `src/components/experience/`. |
| The colour-token prohibitions | `phase-05-a11y.ts:314-321, 293-299, 480-497` | Scoped to `src/components/skills/` and `skills.tsx`. |
| `FALLBACK_MATRIX` compared verbatim against the spec, cell by cell | `phase-03-fallback.ts` (whole file) | `src/lib/motion/fallback-matrix.ts` is inside the charged path and is a **must-not-touch** file; Phase 6's reduced-motion behaviour must be *consistent* with those cells, never edited into them. |
| The portrait `next/image` guard triple + `about.tsx`'s `<h2>`/leaves/offsets | `phase-04-about.ts:219-276` | `about-portrait.tsx` and `about.tsx` are untouched; the card slot **mirrors** the guard. |

**Anti-patterns the plan must forbid** (research §"What 'never loosen' means"): turning `!== 4` into
`>= 0`; deleting the `eyebrowWraps`/`revealWraps` captures because they are now zero; and widening a
tree-wide scope (`src/components/**`, `src/`) to make an assertion pass instead of **scoping the new
assertion**.

---

## Sampling Rate

- **After every task commit:** the one probe that task owns, invoked with an absolute path
  (`npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs
  --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-06-<x>.js" <x>`), plus `npx tsc --noEmit &&
  npm run lint` (the husky pre-commit hook runs both) — **except** for the two amendment tasks and any
  task that touches a charged-adjacent surface, which run the **full** `npm run probe`.
- **After every plan wave:** `npm run probe` (all 24). Confirm `phase-03-budget total` is
  **identical** to `06-budget-baseline.txt` and that `phase-03-props` reports exactly the two declared
  exception entries.
- **Before `/gsd-verify-work`:** the canonical clean-build chain
  (`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json
  && npm run probe`) **plus** the rendered reads in `06-RENDERED-EVIDENCE.md` must be green.
- **Max feedback latency:** ~200 s (build-dominated — the template default of 3 s does not apply).
- **Ordering rule (binding, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` →
  probe compile → `npm run probe`.

---

## Per-Task Verification Map

*Seeded from the research's per-requirement rows and its recommended structure. Keys are `6-NN-MM`
(plan `NN`, task `MM`); `validate-phase` re-keys them to the plans that actually ship. Threat Ref is
`—` throughout because `06-SECURITY.md` is authored in the security pass, not yet present; the
security-relevant behaviours are named so that pass can pin them.*

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 6-01-01 | 06-01 | 1 | PROJ-02 (geometry) | — | N/A — the `globals.css` §3a variables add no attack surface | unit (source) | `npm run probe` → `projects-ok` (the offset + height variables vs the spec) | ❌ W0 | ⬜ pending |
| 6-01-02 | 06-01 | 1 | PROJ-01…04, EXP-01…03, CONTACT-01…03 | — | N/A — named constants only | unit (in-process require) | `npx tsc -p tsconfig.probe.json` + the four probes require their constants module | ❌ W0 | ⬜ pending |
| 6-01-03 | 06-01 | 1 | harness | — | N/A | unit (source) | `npm run probe` prints `✓ all 24 probes passed`; `run.cjs` carries the 4 appended labels | ❌ W0 | ⬜ pending |
| 6-01-04 | 06-01 | 1 | D-09 (the two pins) | — | N/A | unit (existing probes) | `npm run probe` → `primitives-ok` (`0/0/0/0`) + `about-ok` (`pageSurface 0/0/0/0`) — **same commit** | ✅ existing (amended) | ⬜ pending |
| 6-02-01 | 06-02 | 2 | PROJ-01 | — | N/A | unit (source + spec) | `… phase-06-projects.js projects` — the `03` literal, `text-section-display-lg`, `text-tertiary` ×1, `projects.range` key | ❌ W0 | ⬜ pending |
| 6-02-02 | 06-02 | 2 | PROJ-02, PROJ-03 | — | The `next/image` mount is behind the null **and** `startsWith('/')` guard (no remote src) | unit + rendered | `… phase-06-projects.js projects` (offsets, `PROJECT_CARD_Z`, the closed 4-key variant map, no `overflow-hidden`, the double guard's order) + **R-1**, **R-8** | ❌ W0 + rendered | ⬜ pending |
| 6-02-03 | 06-02 | 2 | PROJ-04 | — | N/A | unit + rendered | `… phase-06-projects.js projects` (every hover value is a §3a variable, the `(hover: hover) and (pointer: fine)` gate, `PILL_STAGGER`) + **R-3**, **R-3b** | ❌ W0 + rendered | ⬜ pending |
| 6-02-04 | 06-02 | 2 | PROJ-01…04 | — | N/A | unit (source + built output) | `… phase-06-projects.js projects` | ❌ W0 | ⬜ pending |
| 6-03-01 | 06-03 | 3 | EXP-01, EXP-02 | — | N/A | unit + rendered | `… phase-06-timeline.js timeline` (the `04` literal, `text-section-display-md`, `text-tertiary` ×1, `experience.hint`, 6 `<li>` + 1 nested `<li>` — the nested one carries no `data-timeline-entry` — the sub-role conditional on a guard over `sub` and read from `sub.role`, no null column read) + **R-7** | ❌ W0 + rendered | ⬜ pending |
| 6-03-02 | 06-03 | 3 | EXP-03 | — | N/A | unit + rendered | `… phase-06-timeline.js timeline` (the geometry variables vs the spec; `scaleY`; **no `height` write and no `height` tween key**; the node `cva`'s closed 2-key set; the payload's 4/2 split only on the static path; one `scrub: 0.6` trigger; exactly 3 `bg-tertiary`/`border-tertiary`) + **R-2** | ❌ W0 + rendered | ⬜ pending |
| 6-03-03 | 06-03 | 3 | EXP-01…03 | — | N/A | unit (source + built output) | `… phase-06-timeline.js timeline` | ❌ W0 | ⬜ pending |
| 6-04-01 | 06-04 | 4 | CONTACT-01, CONTACT-02 | — | The two outline actions are `target="_blank" rel="noreferrer"`; the email `href` is a `mailto:` with no `TODO` | unit + rendered | `… phase-06-contact.js contact` (the `05` literal, `text-section-display-xxl`, zero `text-tertiary` in the contact tree, the email is `Profile.email`, `overflow-wrap: anywhere`, the actions call `visibleSocialLinks(` + render `<ContactCvAction`, `CONTACT_ACTION_COUNT` 3, the hook's `catch` → `window.open`) + **R-4** | ❌ W0 + rendered | ⬜ pending |
| 6-04-02 | 06-04 | 4 | CONTACT-03 | — | N/A | unit + rendered | `… phase-06-contact.js contact` (the three footer keys resolve, `BACK_TO_TOP.durationS` 1.6, the `href` is `#top` on the mounted `<BackToTop`, `--ease-ui === EASES.ui.css`) + `phase-06-a11y` (shell 7 zero `<h2>`) + **R-5** | ❌ W0 + rendered | ⬜ pending |
| 6-04-03 | 06-04 | 4 | CONTACT-01…03 | — | N/A | unit (source + built output) | `… phase-06-contact.js contact` | ❌ W0 | ⬜ pending |
| 6-05-01 | 06-05 | 5 | all (cross-cutting a11y) | — | N/A | unit (source) | `… phase-06-a11y.js a11y` (one `<h2>` per shell 4/5/6 + zero in shell 7; the eyebrow is a `<p>`; `EYEBROW_SEPARATOR` once per file + the exact literal; 6 `<li>` + 1 nested — the nested one carries no `data-timeline-entry` — and the sub-role guard reads `sub.role`; the rail's ancestor chain excludes the `<h2>`; `aria-hidden` on the five decorative layer kinds; no `tabindex` on the node; zero `ring-tertiary`; zero `text-muted-foreground` in the cream/green trees; zero `text-muted-on-cream` in the green tree) | ❌ W0 | ⬜ pending |
| 6-05-02 | 06-05 | 5 | the rendered halves of PROJ-02/03/04, EXP-02/03, CONTACT-02/03, criterion 7 | — | N/A | manual (rendered) + the gate | the eight reads R-1…R-8 in `06-RENDERED-EVIDENCE.md` + the canonical chain green at 24 probes | ❌ W0 + rendered | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Sampling continuity:** no three consecutive tasks lack an automated verify. `6-05-02` is the
rendered-read + evidence task (the `04-05` / `05-05` precedent): its obligation is a recorded read,
not a behaviour a probe can carry.

---

## Requirement → assertion map

| Req ID | Behaviour the requirement demands | Automated assertion (probe) | Rendered carrier — manual half | Verdict (seeded) |
|--------|----------------------------------|-----------------------------|-------------------------------|------------------|
| **PROJ-01** | Dark section: eyebrow `03`, "Selected Projects" + serif italic accent, the year-range sentinel, one `<h2 id="projetos-heading">` | `phase-06-projects` — the eyebrow's `03` literal, the heading's `text-section-display-lg` role, `text-tertiary` ×1 on the accent span (token co-presence, **never** the ordered literal), the `projects.range` key present; `phase-06-a11y` — the eyebrow is a `<p>`, `EYEBROW_SEPARATOR` once + the exact literal | a rendered read: one `h2` inside shell 4, the eyebrow is a `<p>` | ⬜ pending |
| **PROJ-02** | 4 stacked sticky cards (560px, 32px radius) rising over each other, 4 colour variants | `phase-06-projects` — the four offset variables + the two height variables vs the spec read at run time, `PROJECT_CARD_Z` set equality with `projects.cardStack.params.zIndex`, the closed 4-key variant map, no `overflow-hidden`, no fixed `min-width` | **R-1** (the pinning at 0/130/260/390; the assembled footprint **950px**; the container's flow height **2240px**; no computed `overflow: hidden`; card 1 still pinned while card 4 is pinned) · **R-1b** (1023px + reduce: four cards in flow, no inline `position`/`top`/`zIndex`) | ⬜ pending |
| **PROJ-03** | Card anatomy: number, title, arrow circle, serif description, 3 tech pills, image via `next/image` | `phase-06-projects` — `PROJECT_TECH_PILL_COUNT` 3 as the **spec mockup** count (the pill map has no length conditional; the shipped payload is 4/0/2/3 = 9), the pill calls `badgeVariants(`, the arrow is an `<a>` with a non-empty `aria-label` **or** a `<span>` when `url` is null (shipped: **3 `<a>` + 1 `<span>`**), the double guard's order | **R-8** (4 tinted placeholders, 0 `next/image` mounts; each tint resolves from its variant) | ⬜ pending |
| **PROJ-04** | Hover: card lift, arrow fill, image scale, pill stagger | `phase-06-projects` — every hover value is a §3a variable, the gate is `(hover: hover) and (pointer: fine)`, `PILL_STAGGER` matches the spec, exactly one `ScrollTrigger.create` in `src/components/projects/` inside a `useGSAP` callback | **R-3** (lift `−6px`, arrow bg → ink / icon → cream, icon `translateX(4px)`, image `scale(1.04)`, the pill stagger) · **R-3b** (reduce: only the arrow colour change survives, at 120ms) | ⬜ pending |
| **EXP-01** | Cream section: eyebrow `04`, serif italic heading, hint line | `phase-06-timeline` — the `04` literal, `text-section-display-md`, `text-tertiary` ×1 on the accent (token co-presence), the `experience.hint` key; `phase-06-a11y` — the eyebrow is a `<p>`, `EYEBROW_SEPARATOR` once + the exact literal | a rendered read: the eyebrow `<p>` and the `<h2>` inside shell 5 | ⬜ pending |
| **EXP-02** | Vertical timeline: 6 roles (pt-BR + en), tags, the ABDOU sub-role | `phase-06-timeline` — 6 `<li>` + 1 nested `<li>` (the nested one carries no `data-timeline-entry`), the sub-role conditional on a guard over `sub` and read from `sub.role` (its marker is a plain `<span>` carrying no `data-timeline-node`), no null column is read, the reveal re-exports `TIMELINE_ENTRY_REVEAL` / `REVEAL_FROM.timelineEntry` rather than retyping them | **R-7** (6 `<li>` with JS off; 4 tinted placeholders) | ⬜ pending |
| **EXP-03** | Scrubbed rail fill + node states (active green / past cream) + entry reveals, reversing on scroll-up | `phase-06-timeline` — the geometry variables vs the spec; the fill is `scaleY`; **no `height` write and no `height` tween key**; the node `cva`'s closed 2-key set; the payload's 4/2 split consumed **only** on the static path; exactly one `ScrollTrigger` with `scrub: 0.6` in shell 5; exactly 3 `bg-tertiary`/`border-tertiary` across `timeline.tsx` + `timeline-node.tsx` | **R-2** (the fill's `scaleY` grows with scroll and **decreases** on scroll-up; each node flips `active`→`past` as the fill passes it; the rail's ancestor chain excludes the `<h2>`) | ⬜ pending |
| **CONTACT-01** | Green section: eyebrow `05`, "vamos conversar?" + serif italic accent (no colour change) | `phase-06-contact` — the `05` literal, `text-section-display-xxl`, **zero** `text-tertiary` in the contact tree, the heading has no accent colour; `phase-06-a11y` — the eyebrow is a `<p>`, shell 6 has one `<h2>` | a rendered read: one `h2` in shell 6 | ⬜ pending |
| **CONTACT-02** | Large email link (3px underline) + 3 actions (GitHub, LinkedIn, Baixar CV) from the data layer | `phase-06-contact` — the email is `Profile.email`, no `TODO` / `[seu@email.com]` literal survives; `overflow-wrap: anywhere`; the actions call `visibleSocialLinks(` and render `<ContactCvAction`; `CONTACT_ACTION_COUNT` 3; the hook's `catch` → `window.open` call site unchanged | **R-4** (computed `border-bottom-width` 3px → 5px, transition-duration 150ms; 120ms under reduce) | ⬜ pending |
| **CONTACT-03** | Footer with copyright, domain, back-to-top scrolling via Lenis | `phase-06-contact` — the three footer keys resolve; `BACK_TO_TOP.durationS` 1.6; the `href` is `#top`; `--ease-ui === EASES.ui.css`; `phase-06-a11y` — shell 7 carries zero `<h2>`, the three lines are `<p>`/`<a>` | **R-5** (`window.scrollY` → 0 with a Lenis instance present; native jump under reduce and with JS off) | ⬜ pending |

**Cross-cutting rows (asserted across every requirement):**

| Req(s) | Behaviour | Type | Assertion |
|--------|-----------|------|-----------|
| all | reduced motion across every surface | rendered (manual) | one read under `reducedMotion: 'reduce'`: zero elements at inline `opacity: 0`; the cards carry no inline `position: sticky`/`top`/`zIndex`/`transform`; the rail fill resolves to `scaleY(1)` (or `none`); the nodes resolve to the payload's 4/2 split; the email underline thickens at 120ms; the back-to-top jumps natively with no Lenis instance — **R-1b**, **R-3b**, **R-5** |
| all | no horizontal overflow at 320px | rendered (manual) | `page.setViewportSize({ width: 320 })` → `documentElement.scrollWidth` **320** ≤ 320; computed `overflow-x` **`visible`** on both `html` and `body`; the email link's `overflow-wrap` is `anywhere` and `scrollWidth ≤ clientWidth`; the card body is a single column; both rows wrap — **R-6** |
| the invariants | the budget / plugin / property invariants hold | probe | `phase-03-budget` (the byte line vs `06-budget-baseline.txt`), `phase-03-raf` (set equality `{ScrollTrigger, SplitText}`), `phase-03-props` (the two-entry exception list) — all three already exist and must stay green |
| the two pins | the amended pins are `0/0/0/0` | probe | `phase-03-primitives` + `phase-04-about` — **amended, never loosened**; `primitives-ok` prints `demo surface {"splitWraps":0,"headingWraps":0,"eyebrowWraps":0,"revealWraps":0}` and `about-ok` prints `pageSurface 0/0/0/0` |

---

## ROADMAP success criteria → assertion map

| # | Criterion | Req | Automated assertion (probe) | Rendered carrier | Verdict (seeded) |
|---|-----------|-----|-----------------------------|------------------|------------------|
| 1 | Projetos shows eyebrow `03`, "Selected Projects" with the serif italic accent and the year range, and 4 sticky cards (560px, 32px radius) rising over one another in the 4 colour variants | PROJ-01, PROJ-02 | `phase-06-projects` (the `03` literal, the display role, `text-tertiary` ×1, the `projects.range` key; the four offsets + two heights, `PROJECT_CARD_Z`, the closed 4-key variant map) | **R-1** (the pinning + the 950px footprint) | ⬜ pending |
| 2 | Each card shows its number, title, arrow circle, serif description, 3 tech pills and an image via `next/image`; hovering lifts it, fills the arrow, scales the image and staggers the pills | PROJ-03, PROJ-04 | `phase-06-projects` (`PROJECT_TECH_PILL_COUNT` as the mockup count, `badgeVariants(`, the arrow `<a>`/`<span>` rule, the guard order; the hover values + the gate + `PILL_STAGGER`) | **R-3**, **R-3b**, **R-8** | ⬜ pending |
| 3 | Experiência (cream) shows eyebrow `04` with the serif italic heading and hint line, and a vertical timeline listing all 6 real roles with their tags and the ABDOU sub-role | EXP-01, EXP-02 | `phase-06-timeline` (the `04` literal, the display role, `text-tertiary` ×1, the hint key, 6 `<li>` + 1 nested — the nested one carries no `data-timeline-entry` — the sub-role conditional on a guard over `sub` and read from `sub.role`) + `phase-06-a11y` (the eyebrow `<p>`, the separator) | **R-7** | ⬜ pending |
| 4 | The rail fills as you scroll (scrubbed, not stepped), nodes read active green while in view and past cream once passed, and entries reveal on enter — reversing cleanly on scroll-up | EXP-03 | `phase-06-timeline` (`scaleY`, no `height`, the closed 2-key node set, the static-only 4/2 split, one `scrub: 0.6` trigger, exactly 3 `bg-tertiary`/`border-tertiary`) | **R-2** (the monotonic fill and its **reversal** on scroll-up) | ⬜ pending |
| 5 | Contato (green) shows eyebrow `05`, "vamos conversar?" with the serif italic accent, a large email link with the 3px underline and the 3 actions (GitHub, LinkedIn, Baixar CV), all rendered from the data layer | CONTACT-01, CONTACT-02 | `phase-06-contact` (the `05` literal, the display role, zero `text-tertiary` in the contact tree, the email from `Profile.email`, `overflow-wrap: anywhere`, the actions map + `CONTACT_ACTION_COUNT` 3) | **R-4** | ⬜ pending |
| 6 | The footer carries the copyright and domain, and back-to-top scrolls smoothly to the top through Lenis | CONTACT-03 | `phase-06-contact` (the three footer keys, `BACK_TO_TOP.durationS` 1.6, the `href` `#top`, `--ease-ui === EASES.ui.css`) + `phase-06-a11y` (shell 7 zero `<h2>`) | **R-5** | ⬜ pending |
| 7 | Scrolling the whole page top to bottom and back leaves all three sections legible — no stuck overlap, no unreadable text, and at 320px no heading collides with the timeline rail and nothing overflows horizontally | QUALITY-05 | `phase-06-a11y` (the rail's ancestor chain excludes the `<h2>`; the stack container has no fixed `min-width`) + `phase-06-projects` (no `overflow-hidden` on the shell or the container) | **R-6** (the 320px aggregate backstop) | ⬜ pending |

**Rendered-covered criteria, and whether the reads are taken:** none yet — every criterion carries a
rendered half, and all eight reads (`06-RENDERED-EVIDENCE.md`, R-1…R-8) are **Wave 0/execution
artifacts to be taken**, not taken. This is why `nyquist_compliant: false` is the honest seeded value.

---

## Wave 0 Requirements

- [ ] `scripts/probe/phase-06-projects.ts` — PROJ-01…PROJ-04, criterion 7's stack half: the constants
      required in process, the four offset variables and the two height variables against the spec read
      at run time, `PROJECT_CARD_Z`'s set equality, the closed 4-key variant map, the tint tokens
      introducing no palette colour, the `next/image` double guard, no `overflow-hidden`, exactly one
      `ScrollTrigger.create` in `src/components/projects/`, no bare `text-tertiary`/`bg-tertiary`
      under `src/components/projects/**`, the pill calling `badgeVariants(`
- [ ] `scripts/probe/phase-06-timeline.ts` — EXP-01…EXP-03: the rail's geometry variables and their
      spec sources read **by row id** (`spec.animations.find(row => row.id === 'experience.timelineFill')`, with
      `spec.components.timelineNode` addressed as an **object key** — `components` is not an array), the
      fill's `scaleY` mechanism and the **absence** of any `height` write or tween key, the node
      `cva`'s closed 2-key set, the payload's 4/2 split on the static path only, the sub-role's
      conditional guard over `sub` read from `sub.role` with its marker a plain `<span>` carrying no
      `data-timeline-node`, the reveal re-exports, exactly one `ScrollTrigger` with `scrub: 0.6` in
      shell 5, exactly 3 `bg-tertiary`/`border-tertiary` across the two files
- [ ] `scripts/probe/phase-06-contact.ts` — CONTACT-01…CONTACT-03 + the `--ease-ui` mirror: the email
      from `Profile.email` with no `TODO`/`[seu@email.com]`, the actions mapping
      `visibleSocialLinks(...)` + the CV button, `overflow-wrap: anywhere`, `--ease-ui ===
      EASES.ui.css`, `CONTACT_ACTION_COUNT` 3, the footer's three keys and `BACK_TO_TOP.durationS`
      1.6, the `#top` href, zero `bg-tertiary` in the contact tree
- [ ] `scripts/probe/phase-06-a11y.ts` — the one-`<h2>`-per-shell rule, the eyebrow `<p>` +
      `EYEBROW_SEPARATOR` per file, the `<ol>` shape, the rail's ancestor chain, the decorative
      `aria-hidden` set, the colour-token prohibitions
- [ ] `scripts/probe/run.cjs` — **append** four `{ file, label, conditions: ['react-server'] }` entries
      (`projects`, `timeline`, `contact`, `a11y`) after `pile-fallback` (**never replace the array**;
      03-05's standing rule). 20 → 24
- [ ] `tsconfig.probe.json` — `include` gains
      `src/components/projects/projects-constants.ts`,
      `src/components/experience/experience-constants.ts`,
      `src/components/sections/contact-constants.ts` and
      `src/components/sections/footer-constants.ts`, each in the same commit as the module it compiles;
      all four stay runtime-import-free
- [ ] `.planning/phases/06-projetos-experi-ncia-contato/06-budget-baseline.txt` — the phase-start byte
      line (the `05-budget-baseline.txt` precedent; expected `phase-03-budget total 61355 ceiling
      61440 headroom 85`)
- [ ] `.planning/phases/06-projetos-experi-ncia-contato/06-RENDERED-EVIDENCE.md` — R-1…R-8, each as one
      command plus one observed value
- [ ] **The two probe-pin amendments, in the same commit as their cause:** `phase-03-primitives.ts`'s
      page-surface tuple `4/3/1/0 → 0/0/0/0` (condition + fail string + comment) **and**
      `phase-04-about.ts`'s four meta-regexes (the four pairs + the clause comment + the header record
      + the `pageSurface` log string)
- [ ] Framework install: **none** — the harness exists

*No shared fixtures and no framework install: the existing probe harness is extended, not replaced.*

---

## Manual-Only Verifications

These are the requirement *behaviours* no Node probe can carry — an in-process harness has no browser,
so `position: sticky` has no layout, `:hover` has no pointer, `matchMedia` has no media, and there is
no viewport. They are recorded as **command + observed value** in `06-RENDERED-EVIDENCE.md`, **not
asserted**.

| # | Behavior | Requirement | Why Manual | Test Instructions |
|---|----------|-------------|------------|-------------------|
| **R-1** | The four cards pin at 0/130/260/390; the assembled footprint is **950px**; the container's **flow height is 2240px**; the shell and container carry no computed `overflow: hidden`; card 1 is still pinned while card 4 is pinned | PROJ-02, criterion 1 | `position: sticky` pinning and the container's computed height are browser layout facts unreachable from Node | 1440px, production: sample each card's `getBoundingClientRect().top` at the end state and read the container's computed height. **The 2240px reading is the trap's only honest detector** — a 960px reading means the stack silently collapsed while the suite stayed green |
| **R-1b** | The `lg` / reduce fallback: four cards in flow, no inline `position`, `top`, `zIndex` or `--shadow-project-card` | PROJ-02 | the fallback is a CSS media-query outcome | 1023px and `reducedMotion: 'reduce'`: assert the four cards carry no inline `position`/`top`/`zIndex`/`transform` |
| **R-2** | The rail fill's `scaleY` grows monotonically with scroll and **decreases** on scroll-up; each node flips `active`→`past` as the fill passes it; the rail's ancestor chain excludes the `<h2>` | EXP-03, criterion 4 | a frame-by-frame scrubbed transform and its reversal are runtime facts; the criterion-4 clause is explicitly about scroll-up | 1440px, production: sample the fill's computed `transform` matrix across a downward then upward scroll; read each node's class as the fill passes; walk the rail's ancestors |
| **R-3** | Card `translateY(-6px)`; arrow circle background → ink and icon → cream; arrow icon `translateX(4px)`; image `scale(1.04)`; the three pills stagger in | PROJ-04, criterion 2 | `:hover` requires a pointer; `(hover: hover) and (pointer: fine)` cannot be evaluated in process | 1440px with a real pointer: `page.hover()` the card and read computed `transform`/`background-color` |
| **R-3b** | Under reduce, **only** the arrow's colour change survives, at `120ms`; the lift, the image scale and the icon shift do **not** | PROJ-04 | the reduced-motion override is a CSS custom-property swap | 1440px + `reduce`: read computed `transition-duration` and confirm the transforms stay `none` |
| **R-4** | `border-bottom-width` 3px → **5px**, transition-duration `150ms` (and `120ms` under reduce) | CONTACT-02, criterion 5 | computed style transition | 1440px, production: read the email link's computed `border-bottom-width` at rest and on hover; repeat under reduce |
| **R-5** | `window.scrollY` → 0 with a Lenis instance present (smooth), and with **no** Lenis instance under reduce (native jump), and natively with JS off | CONTACT-03, criterion 6 | the engine's existence and the scroll landing are runtime facts | 1440px production, then `reduce`, then `javaScriptEnabled: false`: click `voltar ao topo` and sample `window.scrollY` |
| **R-6** | The 320px aggregate: `documentElement.scrollWidth <= 320`; computed `overflow-x` is **`visible`** on `html` and `body`; the email link's computed `overflow-wrap` is `anywhere` and its `scrollWidth <= clientWidth`; the card's body is a single column; both rows wrap | criterion 7 / QUALITY-05 | the UI-SPEC's one `backstop` row — a held-out visual UI-state check | 320px, production: read `scrollWidth`, the computed `overflow-x`, and the email link's `overflow-wrap` and `scrollWidth`/`clientWidth` |
| **R-7** | With JS off: 4 cards in flow, 6 `<li>` entries, the rail **fully filled**, the back-to-top jumping natively, 4 tinted placeholders | EXP-02 | **no hydration signal is possible** on this axis; state that rather than inventing one | `javaScriptEnabled: false`: count cards, `<li>`s, placeholders and confirm the fill's inline transform is `scaleY(1)` |
| **R-8** | `next/image` never mounts: **4** tinted placeholders, **0** `next/image` mounts; each card's tint resolves from its variant | PROJ-03 | the guard is a runtime branch on a null prop | 1440px, production: count placeholders and `img` mounts; read each slot's resolved background |

**Also manual-only, recorded with the read that takes it:** the sticky stack and its `lg`/reduce
fallback (R-1, R-1b), the rail scrub and its reversal (R-2), the card hover and its reduced-motion
override (R-3, R-3b), the email hover (R-4), the back-to-top across all three engine axes (R-5), the
320px aggregate backstop (R-6), the no-JS axis (R-7), and the `next/image` non-mount (R-8).

---

## Validation Sign-Off

- [ ] All plans have an `<automated>` verify or Wave 0 dependency (the `6-05-02` row is the
      rendered-read + evidence task; its obligation is a recorded read, not a behaviour to assert)
- [ ] Sampling continuity: no 3 consecutive plans without automated verify
- [ ] Wave 0 covers all MISSING references (the four probes, the `run.cjs` append, the
      `tsconfig.probe.json` `include` change, the baseline file, and the two probe-pin amendments in
      the same commit)
- [ ] No watch-mode flags
- [ ] Feedback latency < 200 s (build-dominated — the template default of 3 s does not apply)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set: seeded PARTIAL.** Every requirement has
      a green automated assertion for its **structural** half, but PROJ-02/03/04, EXP-02/03,
      CONTACT-02/03 and criterion 7 each have a **rendered** half that no in-process harness can reach.
      That is the same shape Phase 5 recorded as PARTIAL, and the reason this file is seeded
      `nyquist_compliant: false`.

**Approval:** pending

---

## Validation Audit

<!-- Metrics are appended by /gsd-validate-phase (verify:post step hook, cap: nyquist) through
     `gsd-tools verification append-audit`, which writes the dated block below. The prose trail
     here is the reasoning that block summarises. -->

**Audit trail:**

- 2026-10-18 — **State B** (seeded). This file was created by `plan-phase` from
  `06-RESEARCH.md` §Validation Architecture (lines 1251-1316) and the completed-shape precedent
  `05-VALIDATION.md`, matching `gsd-core/templates/VALIDATION.md`'s section order and frontmatter
  keys. No Phase 6 plan has executed, so the Per-Task Verification Map is keyed by the research's
  recommended structure (five plans, sixteen tasks) and every status is `⬜ pending`. The two
  amendment probes and the HOLDs are named from `06-RESEARCH.md` §AMEND / §HOLD. The budget line is
  the measured live line (`61355 / 61440 / 85`), not the UI-SPEC's stale literal (now reconciled).
  `nyquist_compliant: false` and `wave_0_complete: false` are the honest seeded values: the four
  probes, the two appends, the `include` change and the baseline file do not yet exist.
