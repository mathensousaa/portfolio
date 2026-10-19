# Phase 1 — UI Review (RE-AUDIT)

**Audited:** 2026-10-16
**Baseline:** `01-UI-SPEC.md` (status: verified) — the design contract, audited clause by clause
**Screenshots:** captured — 7/7 (`en-desktop 1440×900`, `en-tablet 768×1024`, `en-mobile 375×812`, `en-w320 320×800`, `pt-desktop 1440×900`, `pt-w320 320×800`, `en-fullpage 1440×5964`) in `.planning/ui-reviews/01-20261016-101732/`, plus seam crops (`crop-skills-seam.png`, `crop-exp-seam.png`) and one defect-evidence capture (`crop-stale-light-flip.png`). Served from `localhost:3001` (port 3000 was held by an unrelated stale process answering 500 — left untouched). The circular "N" badge in captures is the Next.js dev-tools indicator, not app UI.
**Interaction captures:** off (workflow.ui_interaction_capture is false) — CR-03's nav click and the theme-pin checks below were verified live via the Playwright MCP instead (runtime evidence cited inline); no interaction-state captures were stored.

---

## Change Verification (the reason this re-audit exists)

| Change request | Verdict | Evidence |
|---|---|---|
| **CR-01** green-shell placeholder contrast | **RESOLVED** | `page.tsx:20,35` render `[ skills ]` / `[ contato ]` in `text-tertiary-foreground`. Live computed styles: text `oklch(0.985 0.001 106.423)` on panel `oklch(0.52134 0.08465 157.641)` = **5.03 : 1** (WCAG 2.1, OKLab→sRGB→relative-luminance), on both green shells — exactly the UI-SPEC contrast table's value, AA at every size. All six placeholder strings byte-identical (`[ sobre ]` `[ skills ]` `[ projetos ]` `[ experiencia ]` `[ contato ]` `[ footer ]`). The prohibited 2.03:1 pair is gone from the rendered page. |
| **CR-02** chrome above grain | **RESOLVED** | `header.tsx:17` `z-70`; `grain-overlay.tsx:6` `z-60`. Live computed styles: header `z-index: 70 / position: fixed` over grain `z-index: 60 / position: fixed / pointer-events: none / opacity: 0.15`. Built stylesheet `.next/static/css/44b54b3c13d7141b.css` contains `z-index:70` and `z-index:60` exactly once each. Hit-test at the nav link's center returns the `<a>` inside `<header>` — the grain never intercepts and the cream nav pill paints un-speckled (`crop-skills-seam.png`, `crop-exp-seam.png` header region). D-08 is now true in the rendered UI. |
| **CR-03** locale-aware nav links | **RESOLVED** | `navbar-link.tsx:3` imports `Link, usePathname` from `@/i18n/navigation` (no raw `next/link` in any nav file; the single remaining raw import is `hero.tsx:2`, deliberately, for absolute external URLs). Live click from `/pt-BR`: link hrefs are locale-prefixed (`Início → /pt-BR`, `Links → /pt-BR/links`), a real click on `Links` navigated to **`/pt-BR/links`** — the pt-BR locale survived navigation (html `lang="pt-BR"` throughout). The 404 on `/pt-BR/links` is the not-yet-written Links route (pre-existing, Phase 7+ scope), not a routing defect. |

All three gap-closure fixes are genuinely present in the rendered UI. The re-score below moves Color up (CR-01) and Experience Design down (a previously "unverified" dark-mode edge case is now proven to fail — see Pillar 6).

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | All 6 placeholders byte-exact and zero i18n keys added in the phase range, but shell 1 still carries a headline + sentence + link labels, which copywriting rule 3 forbids in any of the 7 shells |
| 2. Visuals | 2/4 | Chrome now paints above the grain (CR-02), but every section heading is still painted at its panel's (0,0) — inside the 56px seam band, partly on the *previous* panel's surface, with `[ experiencia ]`'s opening glyphs near-invisible there |
| 3. Color | 3/4 | Every rendered text/surface pair now meets its contract ratio (green 5.03:1, cream 8.91:1, dark 7.63:1, measured live); residual: the whole hero title wears `text-tertiary`, outside the closed accent list |
| 4. Typography | 3/4 | 13/13 role utilities verified present, single-sourced and value-exact — but the page's only real headline renders at 128px vs the contract's 97.9px (31% over) with −0.05em vs the locked −0.055em |
| 5. Spacing | 2/4 | Seam mechanism arithmetically perfect at 1440, 720 and 320 viewports (900 + 6×(100svh−56) exact) — but 8 of 11 published rhythm variables still have **zero consumers**, so every shell's content sits flush at (0,0) |
| 6. Experience Design | 2/4 | Grain and dark-first-paint contracts hold, but a stale `theme=light` in localStorage **reproducibly flips the page to the light set** (verified live — the "no runtime path exists to leave the dark set" claim is false), plus no `<main>` landmark and `z-[999]` still bypassing the z-band |

**Overall: 15/24** (prior audit: 15/24 — composition changed: Color +1 via CR-01, Experience Design −1 via the now-proven stale-storage flip)

---

## Top 3 Priority Fixes

1. **A stale `localStorage.theme = "light"` reproducibly flips the shipped page to the light token set** (`crop-stale-light-flip.png`). The Dark-Only Runtime Contract states "no runtime path exists to leave the dark set" and `01-04-SUMMARY` D2 claims the same — both are disproven by a two-line live test: set `localStorage.setItem('theme','light')`, reload `/en`, and `documentElement.className` becomes `"light"` with `body` background `oklch(1 0 0)` (white). In that state the identity is visibly broken: the cream `ms` logo and the link labels vanish on white. `enableSystem={false}` correctly holds against the OS preference (verified: `prefers-color-scheme: light` + clean storage → stays `dark`), but the stored value outranks `defaultTheme`, exactly the edge case the UI-SPEC flagged as an "explicit assumption" and answered with "forcedTheme='dark' is the one-prop escalation". **Fix:** add `forcedTheme="dark"` to `ThemeProvider` (`layout.tsx:83-88`) — one prop, closes FOUND-05 for real — and drop the "no runtime path" claim from `01-04-SUMMARY`/CONVENTIONS until it is true.
2. **The shell interior spacing contract is still entirely unimplemented, so every heading straddles its seam.** `grep` over all of `src/` finds **zero** consumers of `--gutter`, `--gutter-hero`, `--pad-section-top/bottom`, `--pad-hero-top/bottom`, `--pad-skills-top/bottom` (only their declarations at `globals.css:275-282` exist). Live geometry: all five placeholder headings sit at `topOffsetInPanel = 0.0px, leftOffsetInPanel = 0.0px` — inside the 56px top-radius arc, where the panel's own background has not yet begun. `crop-skills-seam.png` shows `[ skills ]` painted on the dark strip above the green panel's corner; `crop-exp-seam.png` shows `[ experiencia ]`'s opening glyphs as `text-muted-on-cream` **on the dark panel** at ≈2:1 — ghosted, effectively invisible. The UI-SPEC assigns `--gutter` to "`.container` used by every section", but `.container` (`globals.css:295-297`) uses `px-3/4/6/8` (12–32px), not the 20–80px `--gutter` clamp — measured hero inset at 320px is 12px where the contract's hard floor expects 20px. **Fix:** apply `--pad-section-top/bottom`, `--pad-hero-*`, `--gutter`/`--gutter-hero` inside `Section` (`section.tsx:41-48`) and retarget `.container` to the gutter variables, so headings land wholly on their own surface.
3. **The hero headline bypasses the editorial scale and wears the whole-title accent.** Measured live at 1440px: `font-size: 128px`, `letter-spacing: -6.4px` (−0.05em), from `hero.tsx:11`'s `text-4xl … xl:text-9xl font-extrabold tracking-tighter` — vs `text-hero-display`'s `clamp(44px, 6.8vw, 140px)` = **97.92px** at 1440 (30.7% over) and locked −0.055em. The role class is used nowhere on the page. The same line paints the entire `<h1>` with `text-tertiary`, while the accent list is explicitly closed ("permitted on exactly these") and contains hero flashlight layers and accent *words*, not a whole title. This is precisely what ROADMAP success criterion 2 exists to prevent, and the UI-SPEC's own zero-hit test (`text-[`, `font-size:`, `letter-spacing`, `font-weight:`, `line-height:`) passes only on a literal grep — `tracking-tighter`/`leading-tight` utilities violate the same rule's intent. Context: D-17 defers the hero restyle to Phase 4, and `01-VERIFICATION` records it as deferred — but the rendered page is what this audit scores. **Fix:** `hero.tsx:11` → `text-hero-display lowercase` with `text-tertiary` limited to the accent word, or, if Phase 4 truly owns it, amend the UI-SPEC to say the hero is out of Phase 1's rendered scope so the contract and the page stop disagreeing.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

**Contract met, exactly, and re-verified on both locales.** All six Shell placeholder copy strings render byte-identically (ASCII, lowercase, bracket-wrapped, single-spaced) — `page.tsx:15-43` (`[ sobre ]` `:16`, `[ skills ]` `:21`, `[ projetos ]` `:26`, `[ experiencia ]` `:31`, `[ contato ]` `:36`, `[ footer ]` `:42`), confirmed live in the DOM on `/en` and `/pt-BR` (placeholders are locale-independent by contract, rule 1).

- Every placeholder renders in the `text-mono-tiny` role (live computed `font-size: 10px` at 1440 via `clamp(10px, 0.72vw, 12px)`) — rule 4 holds.
- **Zero i18n keys added:** `git log --oneline e15b5c0..HEAD -- messages/` → empty. Rule 2 holds for every commit the phase shipped. (The working tree carries pre-existing CRLF-only modifications to both message files — recorded by `01-01-SUMMARY`, untouched by this audit.)
- Generic-label scan (`Submit|Click Here|No data|No results|went wrong|try again|error occurred`) across `src/` → 0 hits. No CTA, sentence or label in `globals.css`, `section.tsx`, `grain-overlay.tsx` or shells 2–7.
- Footer marker `aria-hidden="true"` inside a `<footer>` landmark ✅; the 5 heading slots carry ids `sobre-heading`…`contato-heading` ✅.
- The ≤12-char plan-artifact inconsistency is now formally superseded by `01-05-RECONCILIATION.md` (gap 2) — the record is closed correctly; no UI change was needed.

**Finding (WARNING) — shell 1 still violates copywriting rule 3.** Rule 3: *"No sentence, headline, label, button, link or CTA copy may appear in … any of the 7 shells."* `page.tsx:11-13` composes `<Hero />` as shell 1, and `hero.tsx:11-33` renders an `<h1>` headline, a full sentence (`:14`) and two link labels (`:24,:32`). D-17 deliberately keeps the hero, so the intent is defensible — but the contract states the rule unconditionally and still records no reconciliation, so contract and shipped UI disagree. Unchanged from the prior audit; `01-05-RECONCILIATION.md` covered the character bound and the token conflict but not this rule.

**Finding (minor, informational) — the nav and hero already carry real translated copy** (`navbar-link.tsx:26` `t(item.key)`, `hero.tsx:12,15,24,32`) via pre-Phase-1 message keys. Correct per D-16/D-17's boundary (Phase 1 adds nothing), noted so the "Phase 1 ships no human-readable copy" phrasing is read as *adds* none, not *renders* none.

### Pillar 2: Visuals (2/4)

**What is right.** The 7-panel stacked document renders with the correct surface sequence `dark, dark, green, dark, cream, green, dark` (live `data-bg` census matches `pageArchitecture.backgroundSequence` exactly), top-only 56px radii on shells 2–7 (`border-top-left-radius: 56px`, shell 1 `0px`), the hero as a strong focal point, and correct hierarchy (display headline → serif italic subline → inline links). Seam arithmetic verified numerically at three viewport sizes, not eyeballed:

```
1440×900 capture:  900 + 6×844 = 5964 px (full-page image height, exact)
live @720vh:       900 + 6×664 = 4884 = document.scrollHeight
live @320×800:     900 + 6×744 = 5364 = document.scrollHeight
```

Six seams, each exactly −56px (`margin-top: -56px` from `--section-overlap`, never a transform). ROADMAP success criterion 1 PASSES.

**CR-02 is fixed and visible** — the chrome sits above the grain (see Change Verification). The prior "chrome under grain" BLOCKER is closed.

**Finding (BLOCKER, carried over) — every section heading is still painted outside its own panel surface.** All five heading slots measure `topOffsetInPanel = 0.0px / leftOffsetInPanel = 0.0px` (live), i.e. flush into the 56px top-radius arc where the panel's background has not yet begun. `crop-skills-seam.png`: `[ skills ]` renders on the dark strip above the green panel's rounded corner. `crop-exp-seam.png`: `[ experiencia ]` renders with its opening glyphs on the dark `projetos` panel — `text-muted-on-cream` (oklch(0.4 0.01 56)) on `--background`, ≈**2:1** (prior audit measured 1.95:1; recomputed ≈1.98:1) — ghosted and effectively invisible, clearly visible in the crop. CR-01 changed the green shells' token (their escaped portion now reads fine on dark), but the geometric defect itself is untouched since the prior audit, because its root cause (priority fix 3 then, 2 now — zero interior padding) was not implemented. A heading half-off its own surface reads as misplaced text; the same placement will afflict the real `section-display` headings Phase 4–6 inherit.

**Finding (WARNING) — `hero.tsx:11` paints the entire `<h1>` with `text-tertiary`.** See priority fix 3. Contrast is acceptable at this size (green on dark, AA-large territory per the contract's own 3.76:1 row), so this is brand-contract overreach rather than a legibility defect — but the accent list is closed and the h1 is the most prominent element on the page.

**Finding (informational) — uniform grain over cream is visibly dirtying** (both seam crops show the cream panel greyed). D-09 locks this deliberately; recorded so Phase 6 knows the surface is not pristine.

### Pillar 3: Color (3/4)

**Every rendered text/surface pair now meets its contract — measured live** (computed styles through OKLab→sRGB→WCAG 2.1):

| Element | Token pair | Measured | Contract | Verdict |
|---|---|---|---|---|
| `[ skills ]`, `[ contato ]` | `--tertiary-foreground` on `--tertiary` | **5.03 : 1** | 5.03 : 1 | ✅ AA all sizes (CR-01) |
| `[ sobre ]`, `[ projetos ]` | `--muted-foreground` on `--background` | **7.63 : 1** | 7.63 : 1 | ✅ AAA |
| `[ experiencia ]` | `--muted-on-cream` on `--primary` | **8.91 : 1** | 8.91 : 1 | ✅ AAA |
| hero `<h1>` | `--tertiary` on `--background` | ≈4 : 1 | 3.76 : 1 | ✅ AA large (display size) |

- **60/30/10 holds**, measured from the render: dark 57.5% / green 28.3% / cream 14.2% — the contract's intent.
- `page.tsx` colour class census: `text-tertiary-foreground` ×2 (green shells), `text-muted-on-cream` ×1 (cream shell), `text-muted-foreground` ×3 (dark shells only) — the Blocked-reuse rule is now satisfied on every surface: no dark-muted token on cream or green.
- No hardcoded hex/oklch/rgb in any Phase-1 file (grep hits are pre-existing shadcn primitives only). `--destructive` declared and unused ✅. Two-set `:root`/`.dark` structure intact ✅. Four derived colours, no fifth (`--photo-placeholder` = 0 hits) ✅. Surface wiring `section.tsx:5-9` correct.

**Finding (WARNING, carried over) — the failing pairing is no longer the precedent, but one geometry/token clash remains.** `[ experiencia ]`'s `text-muted-on-cream` is correct *on cream* (8.91:1) but its escaped opening glyphs land on the dark panel at ≈2:1 (Pillar 2 BLOCKER's second symptom). Fixing the interior padding (priority fix 2) resolves it; nothing in the token layer needs to change.

**Finding (WARNING) — whole-title hero accent** (see priority fix 3): `text-tertiary` outside the closed reserved-for list.

### Pillar 4: Typography (3/4)

**The role system is the phase's strongest deliverable and re-verifies clean.** `globals.css:192-258` holds all 13 `--type-{role}-*` token sets with the spec's exact literals (spot-checked: `hero-display` clamp(44px,6.8vw,140px)/800/−0.055em/1; `eyebrow` 13px/500/0.08em/1.4 + uppercase; `serif-lead` clamp(18px,1.5vw,22px)/400/−0.01em/1.45 + italic; `email-link` clamp(24px,3.6vw,56px)/700/−0.04em/1.1 + `border-bottom: 3px solid currentColor`); `globals.css:305-410` emits all 13 `@utility text-{role}` classes reading only `var(...)`; the `@source inline(...)` safelist (`:413`) enumerates all 13 names. Spec literals appear exactly once. Weight contract honoured inside the role system (only 400/500/700/800). D-20 verified as a clean deletion (0 self-references). The TYPE_ROLES ↔ `@source inline` cross-file contract was green at the phase gate (`role-contract-ok`).

**Finding (WARNING, carried over) — the page's only real headline renders 31% over the contract.** Measured live: `font-size: 128px` (`xl:text-9xl`), `font-weight: 800`, `letter-spacing: -6.4px`, against `text-hero-display`'s 97.92px and −0.055em at 1440. `text-hero-display` has zero consumers on the rendered page. See priority fix 3.

**Finding (WARNING, carried over) — the same class of violation in a second section file.** `entrance-screen.tsx:133` (`text-3xl font-semibold tracking-tight … sm:text-5xl lg:text-7xl`) and `hero.tsx:14` (`text-sm leading-tight font-medium … sm:text-base md:text-lg lg:text-xl`) write size/weight/tracking/leading utilities directly. Untouched by this phase, but both are `src/components/sections/` files living under the standard the phase published. The UI-SPEC's literal zero-hit test (`text-[`, `font-size:`, …) passes — `calendar.tsx:79,85`'s `text-[0.8rem]` hits are a shadcn primitive, out of scope — but `tracking-*`/`leading-*`/`text-{size}` utilities achieve the same bypass.

### Pillar 5: Spacing (2/4)

**The seam mechanism remains textbook-correct and measurable** — `section.tsx:43-45` (`min-h-[max(var(--hero-min-height),100svh)]` / `mt-[var(--section-overlap)]` / `rounded-t-[var(--radius-section-top)]`), no `overflow-hidden` on the shell root (live `overflow: visible` on all 7), `min-h-svh` not `min-h-screen`, every number single-sourced in `globals.css`. Seam arithmetic exact at 1440/720/320 (Pillar 2 table). **320px hard floor: no horizontal overflow on either locale** (live `scrollWidth == clientWidth` on `/pt-BR` @320; `[ experiencia ]` and the 36px h1 both fit).

**Finding (BLOCKER, carried over verbatim — plan 01-05 did not touch it) — 8 of 11 published rhythm variables are dead and the panel interior is unspaced.** `--gutter`, `--gutter-hero`, `--pad-section-top`, `--pad-section-bottom`, `--pad-hero-top`, `--pad-hero-bottom`, `--pad-skills-top`, `--pad-skills-bottom` (+ `--touch-target`) are declared (`globals.css:275-284`) and referenced **nowhere** in `src/`. Consequences, all screenshot- and measurement-backed: content flush at (0,0) of every panel; headings inside the seam band (Pillar 2 BLOCKER); the held-out check "at 320px `--gutter` clamps to 20px" remains unobservable (`.container` uses `px-3 md:px-4 lg:px-6 xl:px-8`, measured 12px inset at 320px, not the 20px floor). See priority fix 2.

**Finding (minor, carried over) — bracketed literal re-passed by the new page.** `page.tsx:10` passes `className="max-w-[1920px]"` to `Header` — pre-existing, but a magic number in a file this phase authored, against CONVENTIONS (no magic numbers).

### Pillar 6: Experience Design (2/4)

**What is right.** State coverage honestly scoped (no IO in Phase 1; UI Considerations rows correctly dismissed; the one designed empty state carried to Phase 4). Grain contract fully honoured and live-verified: single mount (`layout.tsx:91`), server component, `fixed inset-0 z-60 opacity-15 pointer-events-none`, filter params verbatim (`fractalNoise baseFrequency 0.8 numOctaves 3 stitchTiles stitch` + `feColorMatrix saturate 0`), static, `aria-hidden` + `focusable="false"`, uniform 0.15 over every surface. First paint is dark (`<html className="dark" suppressHydrationWarning>` server-rendered, `layout.tsx:81`). Heading census live: exactly 1 `<h1>`, 5 `<h2>`, 1 `<footer>`, heading levels not skipped. Console clean (only dev Fast Refresh entries). `--destructive` unused; no destructive flows.

**Finding (BLOCKER, NEW — the prior audit's "unverified" item fails) — a stale `theme=light` in localStorage leaves the dark set.** Live test, reproducible: `localStorage.setItem('theme','light')` → reload `/en` → `documentElement.className === "light"`, `body` background `oklch(1 0 0)`. `crop-stale-light-flip.png` shows the result: white board, the cream `ms` logo and the link labels invisible — the identity broken for that visitor. This directly falsifies the Dark-Only Runtime Contract's "no runtime path exists to leave the dark set" and `01-04-SUMMARY` D2's "no runtime path exists to leave it". The UI-SPEC anticipated exactly this ("a visitor carrying a stale `theme=light` value … would be flipped to light by next-themes after hydration") and named the fix (`forcedTheme="dark"`, "the one-prop escalation") but left it unapplied. Scoping facts, for fairness: the OS-preference half passes (`prefers-color-scheme: light` + clean storage → `htmlClass: "dark"`, dark body — ROADMAP criterion 4 holds), and the trigger population is narrow (no shipped build ever wrote `theme`), but the contract claims a guarantee it does not deliver, and the failure mode is a visually broken page. Classification: BLOCKER on contract-violation grounds; the fix is one prop.

**Finding (WARNING, carried over) — no `<main>` landmark.** Live census `mainCount: 0` — the 7 shells and the fixed `<header>` are `<body>` siblings; a screen-reader user has no top-level jump target. The UI-SPEC's accessibility floor names the `<h1>`, five `<h2>`s and the `<footer>` but is silent on `<main>` — a contract gap that shipped.

**Finding (WARNING, carried over) — `entrance-screen.tsx:103,113,119` use `z-[999]`**, an ad-hoc z-index above the locked band that `docs/CONVENTIONS.md` forbids. The phase gate asserted the literal `z-\[9999` pattern (the deleted legacy value), so `z-[999]` could not fail it — the gate tested the old defect, not the rule.

**Finding (minor, carried over) — the entrance sequence's ~4s animation is outside the "byte-identical under prefers-reduced-motion" statement.** True for Phase 1's own files; not true of the page as rendered.

---

## Registry Safety

Registry audit: 0 third-party blocks checked — `components.json` declares `"registries": {}`, matching the UI-SPEC Registry Safety table ("third-party: none declared"). No flags; no Registry Safety section warranted. `components.json` remains valid (no new file landed under `src/components/ui/` since `noise-filter.tsx` was deleted).

---

## Files Audited

**Phase 1 deliverables (created / modified):**
- `src/components/grain-overlay.tsx` *(created)*
- `src/components/sections/section.tsx` *(created)*
- `src/app/[locale]/page.tsx` *(modified — 7-shell composition; green-shell tokens changed by plan 01-05)*
- `src/app/[locale]/layout.tsx` *(modified — dark class, provider pin, overlay mount)*
- `src/globals.css` *(modified — 13 role sets + utilities + safelist, 4 derived colours, 6 radii, 3 shadows, 11 rhythm vars, 3 deletions)*
- `src/lib/utils.ts` *(modified — `extendTailwindMerge` + `TYPE_ROLES`)*
- `src/components/sections/header.tsx` *(modified — `z-70` per plan 01-05)*
- `src/components/sections/navbar-link.tsx` *(modified — locale-aware `Link` per plan 01-05)*
- `docs/CONVENTIONS.md` *(created / amended by plan 01-05)*
- `.planning/phases/01-foundations-design-system/01-05-RECONCILIATION.md` *(created)*

**Read for contract comparison (not modified):**
- `src/components/sections/hero.tsx`, `entrance-screen.tsx`, `navbar.tsx`
- `src/app/[locale]/layout.tsx`, `components.json`
- Built stylesheet `.next/static/css/44b54b3c13d7141b.css`

**Screenshot evidence** (`.planning/ui-reviews/01-20261016-101732/`, git-ignored):
- `en-desktop.png`, `en-tablet.png`, `en-mobile.png`, `en-w320.png`, `pt-desktop.png`, `pt-w320.png`, `en-fullpage.png`
- `crop-skills-seam.png`, `crop-exp-seam.png` (heading straddle), `crop-stale-light-flip.png` (Pillar 6 blocker)

**Live runtime evidence (Playwright MCP against `localhost:3001`, dev server stopped after capture):** contrast ratios and seam geometry computed from rendered styles; z-index/pointer-events census; nav hit-test; `/pt-BR` nav click → `/pt-BR/links`; 320px overflow census; theme-pin tests (clean-storage OS-light → dark; stale-storage → light).

**Phase artifacts read:** `01-UI-SPEC.md`, `01-CONTEXT.md`, `01-01…01-05-SUMMARY.md`, prior `01-UI-REVIEW.md`
