---
phase: "7"
slug: "header-i18n-metadata"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-18"
---

# Phase 7 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State B (seeded).** This file is seeded by `plan-phase` from the research's Validation
> Architecture (`07-RESEARCH.md` §Validation Architecture, lines 1063–1141) and keyed by the
> research's per-requirement rows. Every status below is `⬜ pending` — nothing here has been run
> against a Phase 7 tree yet, because no Phase 7 plan has executed. `validate-phase` re-keys it to
> the shipped plans and replaces every `⬜` with the assertion that actually shipped.

**Phase goal** (`.planning/ROADMAP.md`): *A header that reads the page — top nav that Flip-morphs into a
docked pill with active-section tracking — plus locale-complete copy and correct per-locale metadata.*

**Requirements:** HEADER-01, HEADER-02, HEADER-03, HEADER-04, I18N-01, I18N-02, I18N-03, SEO-01 (8 ids).

**Plans:** **TBD** — the roadmap records `Plans: TBD`. The Per-Task Verification Map below is seeded
from the research's recommended structure (**four waves**, W1–W4, sixteen tasks) and is re-keyed by
`validate-phase` to whatever ships.

**Design contracts this strategy samples against:** `07-UI-SPEC.md` (`status: approved`, the
visual/interaction contract — reconciled this session against the UI checker and the research),
`07-CONTEXT.md` (D-01…D-16) and `07-RESEARCH.md`.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **The project's probe harness — nothing else.** No jest/vitest/playwright *config* exists in this repo (Playwright is used ad-hoc for rendered reads, with no config file). Probes are authored as `scripts/probe/phase-07-*.ts`, compiled by `tsc -p tsconfig.probe.json` to CommonJS under `.next/gsd-probe`, and executed by `scripts/probe/run.cjs` via `npm run probe`. |
| **Config file** | `tsconfig.probe.json` (compile; `include` gains `src/components/sections/header-constants.ts`, `src/components/sections/dock-constants.ts`, `src/lib/seo/metadata.ts`) + the `PROBES` array in `scripts/probe/run.cjs` (**24 → 28 entries**) |
| **Quick run command** | `npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-07-header.js" header` — one probe, no build. **The path must be absolute**: Node treats `.next/…` as a bare specifier and the child fails to resolve the module (the recorded defect across 04-01…04-04). |
| **Full suite command** | `npm run probe` — all 28 probes; **recompiles first**, because the probe compile is inside `run.cjs`. It prints `✓ all 28 probes passed`. |
| **Phase gate command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` — **the canonical clean-build ordering, verbatim and binding.** Clear `.next` first (a stale cache made `next build` and `tsc --noEmit` non-deterministic; `.planning/WINDOWS.md` entry 5, waived), and the probe compile must come **after** `next build` because `next build` wipes `.next/` — which holds the probe output. The order is not cosmetic. |
| **Estimated runtime** | ~120–200 s for the full suite (build-dominated, +4 probes). ~20–40 s for the quick command once `.next` is warm. |
| **Rendered-read harness** | Ad-hoc Playwright scripts under the gitignored `.playwright-mcp/` (no config file). Required APIs for this phase: `browser.newContext({ reducedMotion: 'reduce' })` as a **top-level context option** (the `newContext({ emulateMedia })` form is a silent no-op — 05-05 deviation 2); `browser.newContext({ javaScriptEnabled: false })`; `page.setViewportSize({ width: 1440 \| 1023 \| 320 })`; `page.hover()`; `page.mouse.move()` for the magnet; `getComputedStyle` for `transform`, `width`, `border-radius`, `transition-duration`, `background-color`; `document.activeElement.id` and `getBoundingClientRect().top` for the focus move; `window.scrollY` sampling; `fetch` of both locale documents and of both OG PNGs. `04-RENDERED-EVIDENCE.md` and `05-RENDERED-EVIDENCE.md` are the templates: **one command plus one observed value per read**, each read's limits stated, failures recorded verbatim. |
| **Probe inventory (24 green today, none may regress)** | The seven Phase 2 probes (`tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`) + the six Phase 3 probes (`raf`, `budget`, `props`, `primitives`, `fallback`, `debug`) + the four Phase 4 probes (`data`, `hero`, `entrance`, `about`) + the three Phase 5 probes (`pile`, `a11y`, `pile-fallback`) + the four Phase 6 probes (`projects`, `timeline`, `contact`, `a11y`). Phase 7 **appends** its four labels (`header`, `dock`, `i18n`, `metadata`) after Phase 6's `a11y`; it never replaces an entry (03-05's standing rule). |

**Today's measured baseline (read this session):**

```text
✓ all 24 probes passed
phase-03-budget total 61355 ceiling 61440 headroom 85 (own files 8)
```

### The byte line is baseline-relative, and this phase has **one charged edit**

The motion-layer budget probe (`scripts/probe/phase-03-budget.ts`) sums exactly three paths —
`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx` — plus five pinned
third-party artifacts, and asserts the **gzip-9** sum is **≤ the ceiling parsed from the spec's own
sentence**. The rule is **baseline-relative**: the probe's gzip output is zlib-version-sensitive, so an
absolute literal drifts between environments.

**This phase must capture its own baseline the same way**, into
`.planning/phases/07-header-i18n-metadata/07-budget-baseline.txt` (the `06-budget-baseline.txt`
precedent), **and it must be captured BEFORE the `anchors` edit lands.** Phase 7 is not a
zero-byte phase: **D-09/D-10's `anchors` amendment in `src/lib/motion/tokens.ts` is the phase's one
charged edit**, so the byte line may legitimately move — but **only** on the task that lands that edit,
and by the *measured* gzipped delta. Every other task must leave the line identical.

**Two consequences the verification strategy enforces:**

1. **Every §3b value lands in an uncharged module.** `globals.css`, `header-constants.ts`,
   `dock-constants.ts` and `src/lib/seo/` are all outside the three charged paths; the morph lives in
   `dock.tsx`/`header.tsx`/`navbar.tsx`/`navbar-link.tsx`, the hooks in `src/hooks/`, the magnet in
   `src/components/magnetic-button.tsx` — all uncharged.
2. **`src/providers/motion-provider.tsx` is charged and gains nothing.** `new Lenis(LENIS_CONFIG)` is
   unchanged; the `anchors` object form arrives through `LENIS_CONFIG` itself, so the parsed `handoff`
   ease is deliberately **not** injected into it (see §The `anchors` amendment below).

**Per-task gate (binding).** Any task that touches `src/lib/motion`, `src/components/motion` or
`src/providers/motion-provider.tsx` — or that adds an import to the closed 7-entry allowlist — **must**
run `npm run probe` and record the `phase-03-budget` byte line. Only the `anchors` task may differ from
the captured baseline; a move anywhere else means a file landed in a charged path and the D-03/D-04/D-05
routing rule was broken (C1). The ceiling is **never** widened to accommodate code.

### The probe lattice — what is amended and what is held

The research enumerates nine HOLD-and-untouched clauses, **one** recorded amendment, and **one** new
assertion no existing probe carries. The load-bearing ones for this phase:

| # | Clause | File / probe | Disposition | Why Phase 7 keeps it green |
|---|--------|--------------|-------------|----------------------------|
| **A1** | `LENIS_CONFIG.anchors` → the object form | `src/lib/motion/tokens.ts` | **AMENDED (the one charged edit)** | D-09/D-10; the same commit restates D-02 and cites `WINDOWS.md` entry 16. Measured, never assumed (see §The `anchors` amendment). |
| **A2** | The **six `data-nav-item` carriers** | `phase-04-entrance.ts:64-72` (list) + `:498-503` (a `console.log`) | **NEW per-file clause owed in `phase-07-header.ts`** | The committed probe **logs** the count, it does not **assert** it. A carrier that loses the attribute passes silently — the `WINDOWS.md` entry-14 defect class. The phase adds six per-file assertions (`count(file, 'data-nav-item') >= 1`). |
| **A3** | `NAV_STAGGER_SELECTOR` and clause 7's `NAV_STAGGER_TO` shape | `phase-04-entrance.ts:373-383, 446-478` | **HOLD byte-exact** | `tokens.ts:172` is `export const NAV_STAGGER_SELECTOR = '[data-nav-item]'`; the literal is not inlined in the entrance file. Phase 7 does not edit either file's clause. |
| **A4** | The page-surface tuple `0/0/0/0` — **does the dock enter it?** | `phase-03-primitives.ts:557-566` + `phase-04-about.ts:384-394` | **HOLD, unamended** | The dock is the **header root's second state** — one node, already mounted in `page.tsx:32` — so `page.tsx` needs **no edit** and both pins stay green. A second mounted dock node would not break the tuple (it is not a `Reveal`) but would break §3d's one-layer rule, so the dock must not be mounted as a sibling. |
| **A5** | `EYEBROW_SEPARATOR = ' — '` exactly once per section file | `phase-04-about.ts:211-218` | **HOLD** | The dock declares its **own** literal `DOCK_LABEL_SEPARATOR = ' · '` (D-07); `dock.tsx`/`dock-constants.ts` must contain `EYEBROW_SEPARATOR` **zero** times. C13 asserts this. |
| **A6** | The `about-cta.tsx` two-constant pin | `phase-04-about.ts:302-304` | **HOLD, unamended** | `about-cta.tsx` keeps its `LENIS_ANCHOR_OFFSET`/`LENIS_ANCHOR_DURATION` reads. The research confirms the UI-SPEC's conflict #15 claim about this file is **correct**; nothing here changes it. |
| **A7** | The anchor call-site pin | `phase-07-header.ts` (new) | **NEW clause** | `LENIS_ANCHOR_OFFSET`/`LENIS_ANCHOR_DURATION` are **re-exported, never retyped**, in every anchor call site (C3). |
| **A8** | The registered plugin set `{ScrollTrigger, SplitText}` (set equality) | `phase-03-raf.ts:97, 544-555` | **HOLD** | No `gsap.registerPlugin` anywhere in Phase 7; `grep -c 'gsap.registerPlugin'` over the phase's files is **0**. |
| **A9** | The tween-key allowlist + the two-entry `EXCEPTIONS` list (set equality) | `phase-03-props.ts:65-165, 323, 423-425` | **HOLD the list, CHANGE the code shape** | The probe is a **positive allowlist**, not a negative grep — see §The props-probe positive allowlist. |
| **A10** | The byte line | `phase-03-budget.ts` | **HOLD except A1** | Only the `anchors` task may move it, by the measured gzipped delta. |

**Anti-patterns the plan must forbid:** turning a pinned literal into a looser form to make an assertion
pass; deleting a capture because it is now zero; widening a tree-wide scope (`src/components/**`, `src/`)
instead of **scoping the new assertion**; and editing `phase-04-entrance.ts`'s logged count instead of
**adding** the missing per-file clause in `phase-07-header.ts`.

### The `anchors` amendment — the phase's only charged edit, and it must be measured

`LENIS_CONFIG.anchors` moves from `true` to
**`{ offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION }`**. The object **must** carry
`duration` as well as `offset` — this is the research's HIGH-confidence correction to the contract, and
it is why §3e, the Anchor Navigation table, C2 and conflict #9 all now read the two-key form.

- **The measured cost is the *gzipped* delta, not the source text delta.** `phase-03-budget.ts` sums
  gzip-9 bytes and prints `total / ceiling / headroom`; the ≤ 40 B the UI-SPEC quotes is the **source
  text delta** of the edit (an upper bound only). The task that lands the amendment records the byte
  line **before** and **after**, and asserts the delta is ≤ the captured headroom (read from
  `07-budget-baseline.txt` — the line measured while planning read `phase-03-budget total 61355 ceiling 61440 headroom 85`, which supersedes the `82 B` `.planning/WINDOWS.md` entry 16 recorded at deferral time).
- **It travels in ONE commit** (C2): the `tokens.ts` edit, the plan's restatement of D-02, and the
  `WINDOWS.md` entry-16 citation together. `git show --stat` on that commit lists `tokens.ts` and the
  plan.
- **The baseline file must predate it.** `07-budget-baseline.txt` is captured at phase start; the
  amendment is the only task allowed to move the line away from it.

### The props-probe positive allowlist — the theme swap must spread a vars object

`phase-03-props.ts` is **not** a four-name negative grep. `isViolatingKey(key)` is
`!ANIMATED_PROPERTIES.has(key) && !NON_PROPERTY_KEYS.has(key)` (`:423-425`), and `backgroundColor` /
`color` are in **neither** the animated-property list nor the non-property config-key list — while the
tree-wide clause asserts **set equality** against the two-entry `EXCEPTIONS` list. So a literal
`gsap.to(root, { backgroundColor, color })` in `dock.tsx` would make it a **third violating file** and
turn the suite **RED on otherwise-correct code**.

**The in-repo resolution is mandatory:** declare the vars object as `DOCK_THEME_TWEEN` in
`dock-constants.ts` and **spread** it into the tween call (`...DOCK_THEME_TWEEN`) — the
`hero-seam.tsx:31-37` precedent. `objectEntries`' key regex is `/^([A-Za-z_$][\w$]*)\s*:/` (`:323`), and
a `...` spread cannot match `[A-Za-z_$]`, so the spread contributes **no key** and the call's own keys
reduce to `duration`/`ease`, both already allowlisted. `phase-07-dock.ts` asserts both the exact
two-key `DOCK_THEME_PROPERTIES` **and** that the call spreads `DOCK_THEME_TWEEN`.

### Lenis does NOT honour `defaultPrevented` — the `duration` requirement and the timer-driven focus

Read from the installed artefact: `node_modules/lenis/dist/lenis.mjs:548-563` (the whole `onClick`) has
**no `defaultPrevented` check**, and its listener is on the wrapper (`window`, `:477`) — **above** React's
root container. So on a nav click **both** handlers run and Lenis's runs **second**; its
`Animate.fromTo` replaces the in-flight closure, so the React handler's `onComplete` **never fires**.
Two contract consequences this strategy verifies:

1. **The `anchors` object carries `duration`** (see §The `anchors` amendment) — without it the landing
   degrades to Lenis's `lerp: 0.09` asymptote instead of the spec's ~1.2 s.
2. **The focus move is timer-driven, not `onComplete`-driven.** The handler schedules `focusHeading()`
   on a timer at `LENIS_ANCHOR_DURATION` (1.2 s), with `ANCHOR_SETTLE_FALLBACK_MS` (1300) as the belt.
   `phase-07-header.ts` asserts the timer is the trigger and that `onComplete` is not relied upon; **R-4**
   is the rendered read that proves the focus actually moved (`document.activeElement.id ===
   'skills-heading'` while the heading's rect top is **not** 0).

---

## Sampling Rate

- **After every task commit:** the one probe that task owns, invoked with an absolute path
  (`npx tsc -p tsconfig.probe.json && node --conditions=react-server scripts/probe/run.cjs
  --run-probe "$(pwd)/.next/gsd-probe/scripts/probe/phase-07-<x>.js" <x>`), plus `npx tsc --noEmit &&
  npm run lint` (the husky pre-commit hook runs both) — **except** for the `anchors`-amendment task and
  any task that touches a charged-adjacent surface, which run the **full** `npm run probe` and record the
  byte line.
- **After every plan wave:** `npm run probe` (all 28). Confirm the `phase-03-budget` byte line is
  **identical** to `07-budget-baseline.txt` on every wave except the one that lands the `anchors`
  amendment, and that `phase-03-props` reports exactly the two declared exception entries.
- **Before `/gsd-verify-work`:** the canonical clean-build chain
  (`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json
  && npm run probe`) **plus** the rendered reads in `07-RENDERED-EVIDENCE.md` must be green at 28 probes.
- **Max feedback latency:** ~200 s (build-dominated — the template default of 3 s does not apply).
- **Ordering rule (binding, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` → probe
  compile → `npm run probe`.
- **Every new probe is shown RED against a mutant before it is trusted** (the Phase 3/6 precedent:
  *"every new probe is shown load-bearing, not only the two the plan named"*).

---

## Needle specificity — every clause must be green on the tree the plan mandates

A built-output or source clause is only as good as its needle. The defect this phase's revision
closed is **substring collision**: a needle that a *longer string the correct tree is required to
contain* already matches, so the clause is RED on correct code (or, symmetrically, GREEN without
detecting the fact its `<fails_when>` names). Measured instances and their resolutions:

| Needle (as written) | Collides with | Measured | Resolution |
|---------------------|---------------|----------|------------|
| `indexOf('scroll-behavior')` | `overscroll-behavior:contain` from `lenis/dist/lenis.css:15`, imported at `src/app/[locale]/layout.tsx:8` | `css.indexOf('scroll-behavior') === 273` on the current built stylesheet | assert the **value-qualified** pair `scroll-behavior:smooth` / `scroll-behavior: smooth` (the form 07-01 already uses). Note `/(^|[^-])scroll-behavior/` does **not** work: in `overscroll-behavior` the preceding character is `r`, so the negated class matches |
| `indexOf('lang="en"')` / `lang="pt-BR"` | the `hreflang="en"` / `hreflang="pt-BR"` links the same clause requires | the bare needle is satisfied by the `hreflang` link alone | anchor on the tag: `<html lang="en"` / `<html lang="pt-BR"` |
| `aria-label="Main menu"` asserted in **both** locale documents | `navbar.ariaLabel` is locale-resolved (`messages/pt-BR.json` → `Menu principal`) | `aria-label="Menu principal"` is at offset 4227 of `pt-BR.html`; the English literal is absent from it | resolve the needle per locale (`{en: 'Main menu', 'pt-BR': 'Menu principal'}`) **and** assert the locale-independent `data-dock-nav` landmark marker |
| `data-cv-top` required in the prerendered documents, while the carrier lived on a conditionally-mounted wrapper | SSR has no viewport and no media state | the attribute would be absent from both documents | put the carrier on an **always-mounted** wrapper and gate only the behaviour |

Two related families are checked and already sound, and any future clause must keep them sound:

- **Trailing-boundary tokens.** `text-tertiary` vs `text-tertiary-foreground` — the permit accounting
  matches the bare token with a **trailing boundary** (the `phase-05-a11y.ts:310-330` shape), so
  `text-tertiary-foreground` cannot satisfy a `text-tertiary` count.
- **Anchored attribute counts.** `/(^|[^a-zA-Z-])z-\d+/` for the `z-` utility count, and the
  `data-nav-link` count of exactly 4, are already boundary-anchored or unique.

**Rule for the executor:** before trusting a new negative or positive clause, name the longest string
the mandated tree is required to contain that *also* contains the needle. If one exists, narrow the
needle — by value (`:smooth`), by tag (`<html lang=`), by locale, or by boundary — and say in the
clause's message which longer string it is excluding.

---

## Per-Task Verification Map

*Seeded from the research's per-requirement rows and its recommended four-wave structure. Keys are
`7-NN-MM` (plan `NN`, task `MM`); `validate-phase` re-keys them to the plans that actually ship. Threat
Ref is `—` throughout because `07-SECURITY.md` is authored in the security pass, not yet present; the
security-relevant behaviours are named so that pass can pin them.*

**The authoritative wave and dependency assignment is the frontmatter of the five plans, not the seeded
`Wave` column above.** After the revision that declared the real dependency edges it reads:

| Plan | `wave` | `depends_on` | `max(deps) + 1` | Consistent |
|------|--------|--------------|-----------------|------------|
| 07-01 | 1 | — | 1 (no deps) | ✅ |
| 07-02 | 2 | 07-01 | 1 + 1 = 2 | ✅ |
| 07-03 | 2 | 07-01 (declared this revision: it shares five `files_modified` with 07-01 — `messages/en.json`, `messages/pt-BR.json`, `src/globals.css`, `tsconfig.probe.json`, `scripts/probe/run.cjs` — and consumes 07-01's `dock.progress` key and its extended `run.cjs`) | 1 + 1 = 2 | ✅ |
| 07-04 | 3 | 07-01, 07-03 (07-03 declared this revision: Task 1 reads 07-03's reworked `language-switcher.tsx` and appends its `globals.css` block after 07-03's toggle block) | max(1, 2) + 1 = 3 | ✅ |
| 07-05 | 4 | 07-01, 07-02, 07-03, 07-04 | max(1,2,2,3) + 1 = 4 | ✅ |

Same-wave file disjointness holds: 07-02 and 07-03 share **no** `files_modified`, so both may sit at
wave 2. Every shared file is owned by a strictly earlier wave (07-01 → 07-02/07-03, and 07-01/07-03 →
07-04).

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 7-01-01 | 07-01 | 1 | I18N-01 | — | N/A — message files only | unit (in-process require) | `npm run probe` → `i18n-ok` (the recursive `en`/`pt-BR` key-set equality, the value-type match, no empty string, the positive coverage list **and its exhaustiveness over the tree** — every key present in either tree must be named on the list — the error-boundary reset label) | ❌ W0 | ⬜ pending |
| 7-01-02 | 07-01 | 1 | SEO-01 | — | N/A — named constants only | unit (in-process require) | `npx tsc -p tsconfig.probe.json` + `… phase-07-metadata.js metadata` (`SITE_ROLE === meta.role`, `SITE_ORIGIN` from `meta.domain`, `LOCALE_ALTERNATES`/`LOCALES` order vs `meta.locales`, `DEFAULT_LOCALE === meta.defaultLocale`, `OG_SIZE`, `OG_CONTENT_TYPE`) | ❌ W0 | ⬜ pending |
| 7-01-03 | 07-01 | 1 | SEO-01, I18N-03 | — | No raw internal rendered: only `SITE_ORIGIN`-rooted canonicals | unit (source) + built-output | `… phase-07-metadata.js metadata` (`generateMetadata` sets `metadataBase`, `<html lang>`, title, description, canonical, the `hreflang` set incl. `x-default`; `DEFAULT_LOCALE` is `'pt-BR'`) | ❌ W0 | ⬜ pending |
| 7-01-04 | 07-01 | 1 | SEO-01 | — | The OG route is a build-time `ImageResponse`; a failure is a build failure, never a broken image | built-output | `ls .next/server/app/{en,pt-BR}/opengraph-image.png` + **R-8** (each exactly 1200 × 630) | ❌ W0 + rendered | ⬜ pending |
| 7-02-01 | 07-02 | 2 | HEADER-03 | — | N/A — an observer owns no content and no IO | unit (source) | `… phase-07-dock.js dock` (one `IntersectionObserver` per **6** `DOCK_SECTIONS` entries, `ACTIVE_SECTION_ROOT_MARGIN` verbatim, `ACTIVE_SECTION_WRITES`'s three keys, the deterministic tie rule, `disconnect()` cleanup) | ❌ W0 | ⬜ pending |
| 7-02-02 | 07-02 | 2 | HEADER-03 | — | N/A | unit (source) | `… phase-07-dock.js dock` (`gsap.quickSetter(el, 'scaleX')` on the fixed 96px bar, no `width` write, `aria-valuenow` from the same `--p`, zero `ScrollTrigger.create`) | ❌ W0 | ⬜ pending |
| 7-02-03 | 07-02 | 2 | HEADER-02, HEADER-03 | — | N/A — named constants only | unit (in-process require) | `… phase-07-dock.js dock` (`DOCK_THEMES` closed 3-key and deep-equal to **both** spec rows; `DOCK_SECTIONS`'s **6** entries with the single `index: null`; `DOCK_THEME_PROPERTIES`'s exact two keys; `DOCK_THEME_TWEEN` declared here; `DOCK_THEME_EASE === 'soft'`; `DOCK_THEME_DURATION_S === 0.3`; `DOCK_PROGRESS_WIDTH_PX === 96`; `DOCK_LABEL_SEPARATOR = ' · '` once and `EYEBROW_SEPARATOR` zero) | ❌ W0 | ⬜ pending |
| 7-02-04 | 07-02 | 2 | harness | — | N/A | unit (source) | `npm run probe` prints `✓ all 28 probes passed`; `run.cjs` carries the 4 appended labels; `tsconfig.probe.json` `include` gains the 3 modules | ❌ W0 | ⬜ pending |
| 7-03-01 | 07-03 | 3 | HEADER-01 | — | N/A — chrome only | unit (source) | `… phase-07-header.js header` (`NAV_ITEM_WIDTHS` vs `data.nav[].width` read at run time; `NAV_ITEM_COUNT` 4; the `md+`-only fixed widths; the header root's `z-70` and no other `z-` utility; zero `ring-tertiary`; `text-muted-foreground` absent from the `md+` pill branch; the pre-contract typography bans return zero hits; the **six** `data-nav-item` carriers each carry it) | ❌ W0 | ⬜ pending |
| 7-03-02 | 07-03 | 3 | HEADER-01 | — | N/A | unit (source) + rendered | `… phase-07-header.js header` (`NAV_INDICATOR_EASE_CSS` equal to **both** spec rows and to `--nav-indicator-ease`; `NAV_INDICATOR_REST_INDEX` 0; `NAV_HOVER_QUERY` present; the indicator gated on the **post-hydration `mounted` flag AND** `useIsMobile()`, with the prerendered document carrying no `data-nav-indicator`) + **R-2** | ❌ W0 + rendered | ⬜ pending |
| 7-03-03 | 07-03 | 3 | HEADER-01 | — | The CV affordance is a real `<a href download>`, so the download works with no JS | unit (source) + rendered | `… phase-07-header.js header` (the magnet's 0.35 / 1.03 vs `cvButton.magnet` + `magnetic.button`; `MAGNET_TARGETS` is the CV affordance only; `MAGNET_RELEASE_EASE`; the `data-cv-top` wrapper is **always mounted** and only the magnet behaviour is gated; the hook's `catch` → `window.open` call site unchanged) + **R-2** | ❌ W0 + rendered | ⬜ pending |
| 7-03-04 | 07-03 | 3 | I18N-03 | — | N/A — no IO in the toggle | unit (source) + rendered | `… phase-07-i18n.js i18n` (the toggle iterates `routing.locales`; exactly one `aria-pressed`; `aria-busy`/`disabled` present; the divider conditional on the index; no `Skeleton`/`Spinner` import) | ❌ W0 | ⬜ pending |
| 7-04-01 | 07-04 | 4 | HEADER-02, HEADER-03 | — | N/A | unit (source) + rendered | `… phase-07-dock.js dock` (the morph is a `transition`, never a mount/unmount pair; the CV affordance exists in both states; `--dock-morph-ease === EASES.entrance.css`; `DOCK_MORPH` verbatim; `DOCK_TRIGGER_PX === 80`; the tween **spreads `DOCK_THEME_TWEEN`** with no literal `backgroundColor`/`color` key; zero `z-` utilities; the label's `flex`/`min-width`/ellipsis and no `max-width` literal; the two hooks absent from `src/lib/motion/` and present in `src/hooks/`) + **R-1**, **R-3** | ❌ W0 + rendered | ⬜ pending |
| 7-04-02 | 07-04 | 4 | HEADER-04 | — | `preventDefault()` only inside the engine branch; the focus target lookup is null-guarded | unit (source) + rendered | `… phase-07-header.js header` (`href` unconditional; `focus({ preventScroll: true })`; the focus timer, not `onComplete`; no queue/`isScrolling` guard; the two anchor constants re-exported not retyped) + **R-4**, **R-5** | ❌ W0 + rendered | ⬜ pending |
| 7-04-03 | 07-04 | 4 | HEADER-04 | — | N/A — a token edit | unit (source) + **the byte line** | `… phase-07-header.js header` (`LENIS_CONFIG.anchors` is `{ offset, duration }`; `phase-04-about` unamended and green) **and** `npm run probe 2>&1 \| grep phase-03-budget` — the line moves only here, by the measured delta, in **one commit** with its D-02 restatement and the `WINDOWS.md` entry-16 citation | ❌ W0 | ⬜ pending |
| 7-04-04 | 07-04 | 4 | all (cross-cutting) + criteria 1–6 | — | N/A | manual (rendered) + the gate | the eight reads R-1…R-8 in `07-RENDERED-EVIDENCE.md` + the canonical chain green at **28** probes with the byte line recorded | ❌ W0 + rendered | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Sampling continuity:** no three consecutive tasks lack an automated verify. `7-04-04` is the
rendered-read + evidence task (the `04-05` / `05-05` / `06-05-02` precedent): its obligation is a
recorded read, not a behaviour a probe can carry.

---

## Requirement → assertion map

| Req ID | Behaviour the requirement demands | Automated assertion (probe) | Rendered carrier — manual half | Verdict (seeded) |
|--------|----------------------------------|-----------------------------|-------------------------------|------------------|
| **HEADER-01** | Top-state chrome: the `ms` logo, a 4-item nav pill whose indicator slides to the hovered item in 350ms and returns to item 0 on mouse-leave, the PT-BR/EN toggle, and a magnetic "Baixar CV" at 35% | `phase-07-header` — `NAV_ITEM_WIDTHS` vs `data.nav[].width` read at run time, `NAV_ITEM_COUNT === 4`, the `md+`-only fixed widths and indicator, `NAV_INDICATOR_EASE_CSS` equal to **both** spec rows and to `--nav-indicator-ease`, `NAV_HOVER_QUERY` present, the magnet's 0.35 / 1.03 vs `cvButton.magnet` + `magnetic.button`, `MAGNET_TARGETS` is the CV affordance only, zero `ring-tertiary`, the header root's `z-70` and no other `z-` utility, `text-muted-foreground` absent from the `md+` pill branch, the six `data-nav-item` carriers asserted per file | **R-2** (4 real `<a>` ≥ 44px with accessible names; the indicator's computed `transform`/`width` after hover and its return to item 0 on `mouseleave`; the indicator does **not** exist below `md`) · **R-6** (320px) | ⬜ pending |
| **HEADER-02** | After 80px of scroll the nav morphs into the docked pill in ~380ms; scrolling back above 80px morphs it back | `phase-07-dock` — the morph is a `transition` (never a mount/unmount pair), the CV affordance exists in **both** states, `--dock-morph-ease === EASES.entrance.css`, `DOCK_MORPH` equals `stateTransitions.dockMorph` verbatim, `DOCK_TRIGGER_PX === 80` | **R-1** (the nav node's computed `width`/`border-radius`/`transition-duration` at `scrollY` 40/80/120, **both directions**; a CV affordance present at every sample) | ⬜ pending |
| **HEADER-03** | The dock label, progress bar and colours track the on-screen section across dark · green · cream | `phase-07-dock` — the closed 3-key `DOCK_THEMES` deep-equal to **both** spec rows and to each other, `DOCK_SECTIONS`'s **6** entries with the single `index: null`, `ACTIVE_SECTION_ROOT_MARGIN` verbatim, `ACTIVE_SECTION_WRITES`'s three keys verbatim, `DOCK_THEME_PROPERTIES`'s exact two keys, `DOCK_THEME_EASE === 'soft'`, `DOCK_THEME_DURATION_S === 0.3`, `DOCK_PROGRESS_WIDTH_PX === 96`, the label's `flex`/`min-width`/ellipsis and **no** `max-width` literal, zero `z-` utilities, zero `ScrollTrigger.create`, zero `text-muted-foreground`, the two hooks absent from `src/lib/motion/` and present in `src/hooks/` | **R-3** (`data-dock-theme`, the pill's computed `background-color` and the label's `textContent` at a scroll position in **each** of the three surfaces; exactly one `data-active="true"`; `aria-valuenow` changes between two positions and equals the visual `scaleX`) | ⬜ pending |
| **HEADER-04** | Clicking a nav anchor scrolls smoothly with the −56px offset over ~1.2s and moves focus to the target heading | `phase-07-header` — `preventDefault()` inside the engine branch **only**; `focus({ preventScroll: true })`; `href` unconditional; the focus target lookup null-guarded; no queue/`isScrolling` guard; the two anchor constants re-exported, not retyped; the focus move is **timer-driven**, not `onComplete`-driven | **R-4** (after a page-dispatched click on `Skills`: `document.activeElement.id === 'skills-heading'`; the heading's rect top is **not** 0; the settle ≈ 1.2 s; `location.hash` recorded) · **R-5** (under `reducedMotion: 'reduce'`: focus moves, `location.hash === '#skills'`, no Lenis class on `<html>`) | ⬜ pending |
| **I18N-01** | Every label on the page flips with the pill animation and no string is left hardcoded in a component | `phase-07-i18n` — the `en`/`pt-BR` key sets are **equal** (recursive walk) and value types match; no key resolves to an empty string; the positive coverage list for Phases 4–7 **and its exhaustiveness** (every key present in either tree must be named on the list — the excluded list names keys that must be absent, so a present key has no other way to be accounted for); no hardcoded chrome literal in the phase's component files (only the `ms` mark and the `' · '` separator survive); the error boundary's strings resolve from `messages` **or** entry 4 is recorded open | a rendered read of `/en` asserting no pt-BR string appears in the chrome | ⬜ pending |
| **I18N-02** | The dock label's section name is localized content and its accessible name is complete | `phase-07-i18n` — the dock label's section name comes from `resolveLocalized(NAV_ITEMS[i].label, …)`; the label's full `textContent` survives truncation | **R-6** (at 320px the label truncates visually while `textContent` is the full string — A4) | ⬜ pending |
| **I18N-03** | The toggle is a labelled group of two real buttons, exactly one active | `phase-07-i18n` — the toggle iterates `routing.locales` (never a hardcoded pair); exactly one `aria-pressed` is `true`; `aria-busy`/`disabled` present; the divider is conditional on the index; no `Skeleton`/`Spinner` import | a rendered read: the toggle's accessible name and the single active button | ⬜ pending |
| **SEO-01** | Each locale serves its own `<html lang>`, title, description and OG image for the AI Full-Stack positioning | `phase-07-metadata` — `SITE_ROLE === meta.role`; `SITE_ORIGIN` from `meta.domain`; `LOCALE_ALTERNATES` and `LOCALES` order equal to `meta.locales`; `DEFAULT_LOCALE === meta.defaultLocale`; `OG_SIZE` and `OG_CONTENT_TYPE` present; all six facts present per locale; `metadataBase` set; the OG composition's bounded text box | **R-8** (both locales' OG routes exist in the build output and each image is exactly 1200 × 630; each document's `<html lang>`, `<title>`, `<link rel="canonical">` and the full `hreflang` set incl. `x-default`) + `ls .next/server/app/{en,pt-BR}/opengraph-image.png` | ⬜ pending |

**Cross-cutting rows (asserted across every requirement):**

| Req(s) | Behaviour | Type | Assertion |
|--------|-----------|------|-----------|
| all | reduced motion across every surface | rendered (manual) | one read under `reducedMotion: 'reduce'`: the nav node carries no `transition` on `width` (computed `transition-duration` `0s`), the indicator carries no transform transition, the **dock's** CV icon is not inside the magnet wrapper (the header's wrapper is always mounted and carries `data-cv-top`; only its behaviour is inert under reduce — do not assert `data-cv-top` absent), `data-dock-theme` changes between two positions with **no** intermediate tween (read twice, 50 ms apart, equal), the anchor still moves focus, and the 4 nav items are `visibility: visible` — **R-5** |
| all | no horizontal overflow at 320px | rendered (manual) | `page.setViewportSize({ width: 320 })` → `documentElement.scrollWidth <= 320`; computed `overflow-x` **`visible`** on `html` and `body`; the nav row wraps to two rows; the dock's 220px of fixed chrome fits with a shrinking label — **R-6** |
| all | the invariants hold | probe | `phase-03-budget` (the byte line vs `07-budget-baseline.txt`), `phase-03-raf` (set equality `{ScrollTrigger, SplitText}`), `phase-03-props` (the two-entry exception list), `phase-03-primitives` + `phase-04-about` (the page-surface tuple stays `0/0/0/0`) — all already exist and must stay green |
| the lattice | the held pins are green and the one amendment is recorded | probe | `phase-04-entrance` unchanged (its `NAV_STAGGER_SELECTOR` read and its **logged** carrier count); the **new** six-carrier per-file clause lives in `phase-07-header`; `phase-04-about` unamended |
| the charged edit | the byte line moves only on the `anchors` task | probe | `npm run probe 2>&1 \| grep phase-03-budget` before and after each task; only the `anchors` task may differ, and by the **measured** gzipped delta |

---

## ROADMAP success criteria → assertion map

| # | Criterion | Req | Automated assertion (probe) | Rendered carrier | Verdict (seeded) |
|---|-----------|-----|-----------------------------|------------------|------------------|
| 1 | Top of page: the `ms` logo, a 4-item nav pill whose indicator slides to the hovered item in 350 ms and returns to the first item on mouse-leave, the PT-BR/EN toggle, and a magnetic "Baixar CV" at 35% | HEADER-01 | `phase-07-header` (the widths vs the spec at run time, `NAV_ITEM_COUNT` 4, the indicator ease equality, the magnet's 0.35 / 1.03, `MAGNET_TARGETS`) | **R-2** (the indicator slide + return), **R-6** | ⬜ pending |
| 2 | After 80px of scroll the nav morphs into the docked pill in ~380ms; back above 80px it morphs back | HEADER-02 | `phase-07-dock` (the morph is a `transition`; `--dock-morph-ease === EASES.entrance.css`; `DOCK_MORPH` verbatim; `DOCK_TRIGGER_PX === 80`; the CV affordance in both states) | **R-1** (both directions) | ⬜ pending |
| 3 | The dock label, progress bar and colours track the section actually on screen across dark · green · cream | HEADER-03 | `phase-07-dock` (the closed 3-key `DOCK_THEMES` vs both rows, `DOCK_SECTIONS`'s 6 entries, `ACTIVE_SECTION_ROOT_MARGIN`/`WRITES`, `DOCK_PROGRESS_WIDTH_PX` 96, the label flex/ellipsis, zero `ScrollTrigger.create`) | **R-3** (three surfaces, one `data-active`, `aria-valuenow`) | ⬜ pending |
| 4 | Clicking a nav anchor scrolls smoothly with the −56px offset over ~1.2s and moves focus to the target heading | HEADER-04 | `phase-07-header` (the handler shape, `focus({ preventScroll: true })`, the timer-driven focus, the re-exported constants; the `anchors` amendment measured) | **R-4** (the landing + the focus move), **R-5** (reduce) | ⬜ pending |
| 5 | Switching to EN or PT-BR flips every label with the Flip pill animation, and no string is hardcoded in a component | I18N-01, I18N-02, I18N-03 | `phase-07-i18n` (the recursive key-set equality and type match, the `keysToAdd` coverage, the toggle clauses, the hardcoded-literal clause, the error-boundary clause) | a rendered read of both locales' chrome | ⬜ pending |
| 6 | Each locale serves its own `<html lang>`, title, description and OG image for the AI Full-Stack positioning, verified through a share-preview render of both locales | SEO-01 | `phase-07-metadata` (the `meta.*` equalities, the six-facts clause, `metadataBase`, the OG-route clauses) | **R-8** (the share preview of both locales, 1200 × 630 each, and the `lang`/`title`/`canonical`/`hreflang` set) | ⬜ pending |

**Rendered-covered criteria, and whether the reads are taken:** none yet — every criterion carries a
rendered half, and all eight reads (`07-RENDERED-EVIDENCE.md`, R-1…R-8) are **Wave 0/execution
artifacts to be taken**, not taken. This is why `nyquist_compliant: false` is the honest seeded value.

---

## Wave 0 Requirements

- [ ] `scripts/probe/phase-07-header.ts` — HEADER-01/HEADER-02/HEADER-04 source clauses: `NAV_ITEM_WIDTHS`
      vs `data.nav[].width` read at run time, `NAV_ITEM_COUNT` 4, the `md+`-only fixed widths and
      indicator, `NAV_INDICATOR_EASE_CSS` equal to both spec rows and to `--nav-indicator-ease`,
      `NAV_HOVER_QUERY`, the magnet's 0.35 / 1.03, `MAGNET_TARGETS`, zero `ring-tertiary`, the header
      root's `z-70` and no other `z-` utility, `text-muted-foreground` absent from the `md+` pill branch,
      the anchor handler's shape and the timer-driven focus, and **the new six-`data-nav-item`-carrier
      per-file clause**
- [ ] `scripts/probe/phase-07-dock.ts` — HEADER-02/HEADER-03 source clauses: the closed 3-key
      `DOCK_THEMES` deep-equal to **both** spec rows and to each other, `DOCK_SECTIONS`'s **6** entries
      with the single `index: null`, `ACTIVE_SECTION_ROOT_MARGIN` verbatim, `ACTIVE_SECTION_WRITES`'s
      three keys, `DOCK_THEME_PROPERTIES`'s exact two keys **and the `DOCK_THEME_TWEEN` spread**,
      `DOCK_THEME_EASE === 'soft'`, `DOCK_THEME_DURATION_S === 0.3`, `DOCK_PROGRESS_WIDTH_PX === 96`,
      the label's flex/min-width/ellipsis and no `max-width` literal, `--dock-morph-ease ===
      EASES.entrance.css`, `DOCK_LABEL_SEPARATOR` its own literal and `EYEBROW_SEPARATOR` absent, zero
      `z-` utilities, zero `ScrollTrigger.create`, the two hooks absent from `src/lib/motion/` and present
      in `src/hooks/`
- [ ] `scripts/probe/phase-07-i18n.ts` — the recursive `en`/`pt-BR` key-set/type walk, the `keysToAdd`
      coverage, the toggle clauses, the hardcoded-chrome-literal clause, the dock label's
      `resolveLocalized` source, the error-boundary reset label
- [ ] `scripts/probe/phase-07-metadata.ts` — the `meta.*` equalities, the six-facts-per-locale clause,
      the `metadataBase` clause, the OG-route clauses
- [ ] `scripts/probe/run.cjs` — **append** four `{ file, label, conditions: ['react-server'] }` entries
      (`header`, `dock`, `i18n`, `metadata`) after Phase 6's `a11y` (**never replace the array**; 03-05's
      standing rule). 24 → 28
- [ ] `tsconfig.probe.json` — `include` gains
      `src/components/sections/header-constants.ts`, `src/components/sections/dock-constants.ts` and
      `src/lib/seo/metadata.ts`, each in the same commit as the module it compiles; all three stay
      runtime-import-free
- [ ] `.planning/phases/07-header-i18n-metadata/07-budget-baseline.txt` — the phase-start byte line
      (the `06-budget-baseline.txt` precedent; expected `phase-03-budget total 61355 ceiling 61440
      headroom 85`), **captured BEFORE the `anchors` edit**
- [ ] `.planning/phases/07-header-i18n-metadata/07-RENDERED-EVIDENCE.md` — R-1…R-8, each as one command
      plus one observed value, with port, build mode and limits stated
- [ ] **The one charged amendment, in ONE commit with its record:** `src/lib/motion/tokens.ts`'s
      `anchors: true` → `anchors: { offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION }`,
      the plan's restatement of D-02, and the `WINDOWS.md` entry-16 citation (D-10 / C2)
- [ ] *(If disposition (a) is taken)* `scripts/probe/phase-02-boundary.ts` — wrap both
      `createElement(ErrorBoundary, …)` calls in `NextIntlClientProvider` and supply a message object;
      recorded as an amendment to a committed pin. Otherwise the entry stays open and the disposition is
      recorded (disposition (b))
- [ ] Framework install: **none** — the probe suite and Playwright are already installed

*No shared fixtures and no framework install: the existing probe harness is extended, not replaced.*

---

## Manual-Only Verifications

These are the requirement *behaviours* no Node probe can carry — an in-process harness has no browser,
so a CSS transition has no computed style over time, `:hover` has no pointer, `matchMedia` has no media,
and a `next/og` render has no canvas. They are recorded as **command + observed value** in
`07-RENDERED-EVIDENCE.md`, **not** asserted.

| # | Behavior | Requirement | Why Manual | Test Instructions |
|---|----------|-------------|------------|-------------------|
| **R-1** | **The morph**, both directions: at `scrollY` 40 the nav is in its top state; at 80/120 it is docked (the computed `width`, `border-radius` and `transition-duration` change); back below 80 it returns; a CV affordance is present at every sample | HEADER-02, criterion 2 | a CSS transition is a computed style over time | 1440px, production: sample the nav node's computed `width`, `border-radius` and `transition-duration` at `scrollY` 40/80/120, then back below 80; read the state attribute and the items' computed `opacity`/`visibility` |
| **R-2** | **The indicator slide** and its absence below `md`: after `page.hover()` on item 2 the indicator's computed `transform` and `width` match that item; `mouseleave` returns it to item 0; the indicator element does **not** exist at 320px; the 4 nav items are real `<a>` ≥ 44px with non-empty accessible names | HEADER-01, criterion 1 | needs hover and a rendered box | 1440px: `page.hover()` each item and read the indicator's computed `transform`/`width`; move away and confirm the return; then 320px and assert the indicator is absent |
| **R-3** | **The dock theme swap across all three surfaces**: at a scroll position inside Skills `data-dock-theme` is `green`, the label reads `02 · skills`, exactly one section carries `data-active="true"`, and `aria-valuenow` equals the visual `scaleX`; repeat for a dark surface and the cream Experiência | HEADER-03, criterion 3 | needs three real sections on screen | 1440px, production: sample each surface's `data-dock-theme`, the pill's computed `background-color`, the label's `textContent` and `aria-valuenow`; read `data-active` counts |
| **R-4** | **The anchor landing + the focus move** — the phase's highest-value read: after a page-dispatched click on `Skills`, `document.activeElement.id === 'skills-heading'`, the heading's `getBoundingClientRect().top` is **not** 0 (the −56px landing survived), the settle is ≈ 1.2 s, and `location.hash` is recorded | HEADER-04, criterion 4 | needs a real click and the live engine — and Lenis's handler runs second | 1440px, production: dispatch the click from the page, then sample `activeElement`, the heading rect and the elapsed time; also remove `#skills-heading` and confirm no console error |
| **R-5** | **The focus move under reduce**: focus still moves, `location.hash === '#skills'`, and no Lenis class is on `<html>` | HEADER-04 | needs the media preference | 1440px + `reducedMotion: 'reduce'`: click `Skills` and assert `activeElement` and the hash; repeat with JS off (native jump, no focus move) |
| **R-6** | **The 320px wrap**: `documentElement.scrollWidth <= 320`; computed `overflow-x` is **`visible`** on `html` and `body`; the nav wraps to two rows; the dock's fixed chrome fits with the label truncated while `textContent` is the full string; the toggle's ~80px and the CV affordance's ~114px fit | criterion 5 / QUALITY-05 / I18N-02 | a layout fact | 320px, production: read `scrollWidth`, the computed `overflow-x`, the dock label's `scrollWidth`/`clientWidth` and its `textContent` |
| **R-7** | **The no-JS axis**: the top-state nav renders 4 real `<a>` with `#` hrefs, **zero** dock elements exist, the CV affordance's `href` resolves to a real PDF under `public/cv/`, and the toggle renders but does nothing | HEADER-01, HEADER-04, I18N-03 | **no hydration signal is possible** on this axis; state that rather than inventing one | `javaScriptEnabled: false`: count the nav `<a>`, the dock elements and the CV `href`; record the toggle's inert state as the documented limitation |
| **R-8** | **The share preview of both locales** — the phase's second-highest-value read: both locales' OG routes exist in the build output, each image is exactly 1200 × 630, and each document's `<html lang>`, `<title>`, `<link rel="canonical">` and the full `hreflang` set incl. `x-default` are correct | SEO-01, criterion 6 | a server-rendered binary and the served document | production build: `ls .next/server/app/{en,pt-BR}/opengraph-image.png`; fetch each PNG and read its dimensions; fetch `/pt-BR` and `/en` and read the four head facts |

**Also manual-only, recorded with the read that takes it:** the visual quality of the morph is a
judgement, not a measurement — it lifts as `human_judgment: true` on the wave's coverage block.

---

## Validation Sign-Off

- [ ] All tasks have an `<automated>` verify or Wave 0 dependency (the `7-04-04` row is the
      rendered-read + evidence task; its obligation is a recorded read, not a behaviour to assert)
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (the four probes, the `run.cjs` append, the
      `tsconfig.probe.json` `include` change, the baseline file, the six-carrier clause, and the one
      charged `anchors` amendment in one commit with its record)
- [ ] No watch-mode flags
- [ ] Feedback latency < 200 s (build-dominated — the template default of 3 s does not apply)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set: seeded PARTIAL.** Every requirement has a
      green automated assertion for its **structural** half, but HEADER-01…04, I18N-02, SEO-01 and
      criteria 1–6 each have a **rendered** half that no in-process harness can reach. That is the same
      shape Phase 5 and Phase 6 recorded as PARTIAL, and the reason this file is seeded
      `nyquist_compliant: false`.

**Approval:** pending

---

## Validation Audit

<!-- Metrics are appended by /gsd-validate-phase (verify:post step hook, cap: nyquist) through
     `gsd-tools verification append-audit`, which writes the dated block below. The prose trail
     here is the reasoning that block summarises. -->

**Audit trail:**

- 2026-10-18 — **State B** (seeded). This file was created by `plan-phase` from `07-RESEARCH.md`
  §Validation Architecture (lines 1063–1141) and the completed-shape precedent `06-VALIDATION.md`,
  matching `gsd-core/templates/VALIDATION.md`'s section order and frontmatter keys. No Phase 7 plan has
  executed, so the Per-Task Verification Map is keyed by the research's recommended structure (four
  waves, sixteen tasks) and every status is `⬜ pending`. The budget line is the measured live line
  (`61355 / 61440 / 85`); the phase must re-capture its own baseline **before** the `anchors` amendment,
  which is the phase's **one charged edit**. `nyquist_compliant: false` and `wave_0_complete: false` are
  the honest seeded values: the four probes, the `run.cjs` append, the `include` change, the baseline
  file and the six-carrier clause do not yet exist. The UI-SPEC this strategy samples against was
  reconciled the same day (`docs(07): reconcile the UI contract with the checker and research findings`)
  — the `anchors` object now carries `duration`, the dock tracks **six** sections, the props probe is
  recorded as a positive allowlist, the six carriers are an owed per-file assertion, and Satori's
  `oklch()` support is stated.
