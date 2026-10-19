---
phase: 01-foundations-design-system
reviewed: 2026-10-16T13:35:00Z
depth: deep
review_scope: gap-closure re-review (01-05, commits c1224b6 / 85a23ae / 64b10ce / 6494422 / 86333c2) + full sweep of the in-scope implementation files
files_reviewed: 15
files_reviewed_list:
  - ".prettierrc"
  - "docs/CONVENTIONS.md"
  - "src/app/[locale]/layout.tsx"
  - "src/app/[locale]/page.tsx"
  - "src/components/grain-overlay.tsx"
  - "src/components/sections/header.tsx"
  - "src/components/sections/hero.tsx"
  - "src/components/sections/navbar-link.tsx"
  - "src/components/sections/navbar.tsx"
  - "src/components/sections/section.tsx"
  - "src/components/ui/logo.tsx"
  - "src/components/ui/number-ticker.tsx"
  - "src/components/ui/text-fill.tsx"
  - "src/lib/utils.ts"
  - "src/globals.css"
findings:
  critical: 0
  warning: 9
  info: 17
  total: 26
severity_buckets:
  critical: 0
  major: 9
  minor: 16
  nit: 1
prior_findings_reassessed:
  CR-01: RESOLVED
  CR-02: RESOLVED
  CR-03: RESOLVED
  WR-01: RESOLVED
status: issues_found
---

# Phase 1: Code Review Report (gap-closure re-review)

**Reviewed:** 2026-10-16T13:35:00Z
**Depth:** deep
**Files Reviewed:** 15
**Status:** issues_found

## Summary

Re-reviewed Phase 01 against the current tree after the five gap-closure commits (`c1224b6`, `85a23ae`, `64b10ce`, `6494422`, `86333c2`), then swept every in-scope implementation file again for defects the prior review may have missed. Findings are classified **critical / major / minor / nit**; the canonical `findings:` block maps major→warning-tier and minor+nit→info-tier for downstream tooling. Prior finding IDs are preserved (`WR-02`…`WR-09`, `IN-01`…`IN-13`) so `01-REVIEW-DISPOSITION.md` rows keep their meaning.

**All four priority findings are RESOLVED in the current code** (CR-01, CR-02, CR-03, WR-01 — evidence in the re-assessment section below). The three former ship-blockers were fixed exactly at the sites the prior review named, and the fixes were verified beyond the source strings: the emitted stylesheet was checked for the locked `z-index: 70` / `60` pair, and the green/cream/dark placeholder token counts match the reconciliation record (2× `text-tertiary-foreground`, 1× `text-muted-on-cream`, 3× `text-muted-foreground`).

**No critical issues remain.** One new major defect was found that the prior review missed: `--font-serif: Source Serif 4, serif` is declared **unquoted** in `globals.css`, which is an invalid `font-family` value once it is substituted through the `text-serif-lead` type role — the role silently falls back to the inherited sans instead of rendering Source Serif 4. This was verified empirically in Chromium (see WR-10). It is latent today (the role has no Phase-1 consumer) but it is a silent correctness break baked into the FOUND-02 type-scale contract that Phases 4–6 are about to consume.

The eight previously reported warnings (WR-02…WR-09) and thirteen info items (IN-01…IN-13) remain **not resolved** in the current code. This is consistent with the 01-05 plan, which explicitly dispositioned all of them as `deferred`/`recorded` in its ledger (`01-05-PLAN.md` § "Gap-closure scope and finding dispositions") rather than closing them — they are re-listed here with current line evidence so the deferral does not silently become acceptance. Four new findings (WR-10, IN-14, IN-15, IN-16, IN-17) were added.

Verification performed for this review: `npx tsc --noEmit` (green, exit 0), `npx prettier --check` on all 11 source files (fails on `src/globals.css` only — confirms IN-09), inspection of the built stylesheet `.next/static/chunks/src_globals_b52d8e88.css` (contains `.z-70{z-index:70}`, `.z-60{z-index:60}`, `--type-serif-lead-family: var(--font-serif)`), message-bundle inspection (`metadata`, `navbar.*`, `hero.*` keys present in both locales), and two Chromium cascade experiments for WR-10.

---

## Prior findings re-assessment (the 5 gap-closure commits)

### CR-01 — green-shell placeholder contrast → **RESOLVED**

**Evidence:** `src/app/[locale]/page.tsx:20` and `:35` now render the two green-shell headings in the green surface's own text token:

```tsx
<h2 id="skills-heading" className="text-mono-tiny text-tertiary-foreground">
<h2 id="contato-heading" className="text-mono-tiny text-tertiary-foreground">
```

`--tertiary-foreground` on `--tertiary` is the pairing `01-UI-SPEC.md` measures at **5.03:1 (AA at any size)** and designates as "the green surface's text token". The prohibited `text-muted-foreground` (2.03:1 on green) remains only on the dark shells (`:15` sobre, `:25` projetos, `:41` footer — 7.63:1, correct) and the cream shell keeps `text-muted-on-cream` (`:30`, 8.91:1, correct). Landed in commit `85a23ae`. Residual risk: `01-UI-SPEC.md`'s copy table still literally says `text-muted-foreground` for these two rows — recorded as deliberate in `01-05-RECONCILIATION.md` Entry 2 (the signed contract is not edited), so a future reader of that table alone could regress this; the reconciliation record is the guard.

### CR-02 — chrome above the grain overlay → **RESOLVED**

**Evidence:** `src/components/sections/header.tsx:17` is now `'fixed inset-x-0 z-70 …'` (was `z-50`), matching the locked z-index stack (`01-UI-SPEC.md` § "The z-index stack (locked)": header/docked pill = `70`, `GrainOverlay` = `60`). `src/components/grain-overlay.tsx:6` still carries `z-60` with `pointer-events-none`, and `src/components/sections/section.tsx:49` keeps the shells at inline `zIndex: 1..7` — no ad-hoc value sits between the shell range and 60 in the phase-authored layering files. Verified in the emitted stylesheet: `.z-70 { z-index: 70 }` and `.z-60 { z-index: 60 }` both compile (Tailwind 4.1.14 `z-<number>` dynamic utilities). Landed in commit `c1224b6`. Residual risk (tracked, not a regression): `src/components/sections/entrance-screen.tsx:103,113,119` still use `z-[999]` — pre-existing, outside this phase's authorship, and recorded as its own row in the 01-05 ledger.

### CR-03 — locale-aware nav links → **RESOLVED**

**Evidence:** `src/components/sections/navbar-link.tsx:3` now reads `import { Link, usePathname } from '@/i18n/navigation'` and `:25` renders that `Link` — the `createNavigation(routing)` wrapper from `src/i18n/navigation.ts:6`, which adds the `/pt-BR` / `/en` prefix that `next/link` drops. The raw `next/link` import is gone from this file; exactly one raw `next/link` remains in the phase scope (`src/components/sections/hero.tsx:2`), where it serves absolute external URLs and is correct as-is. The active-state comparison (`navbar-link.tsx:22`, `pathname === item.href`) and the navigation target now agree on the same locale-stripped path space. Landed in commit `64b10ce`.

### WR-01 — `docs/CONVENTIONS.md` green-panel rule → **RESOLVED**

**Evidence:** `docs/CONVENTIONS.md:17-19` now splits the rule per surface and quotes the measured ratios: `text-muted-on-cream` on cream (8.91:1), `text-tertiary-foreground` on green (5.03:1) "or simply inherit the surface token", and an explicit "`text-muted-on-cream` on green measures 1.76:1 and is therefore prohibited there too". This matches the UI-SPEC contrast table row-for-row, so the published standard no longer prescribes the 1.76:1 pairing. Landed in commit `85a23ae`.

---

## Critical Issues

**None.** All three prior critical findings (CR-01, CR-02, CR-03) are resolved with evidence above; this review found no new critical defects. (Category statement, per instruction: the critical category is explicitly empty.)

---

## Major

### WR-10: Unquoted `Source Serif 4` — the `text-serif-lead` role silently renders the wrong family (NEW)

**File:** `src/globals.css:71` and `src/globals.css:127` (declaration) · consumer chain `src/globals.css:242` (`--type-serif-lead-family: var(--font-serif)`) and `:379-386` (`@utility text-serif-lead`)

**Issue:** Both token blocks declare the family unquoted:

```css
--font-serif: Source Serif 4, serif;
```

Per css-fonts-4, an unquoted `<family-name>` is `<custom-ident>+`; `4` is a number token, so `Source Serif 4` is **not a valid `font-family` value** once the custom property is substituted. When `text-serif-lead` computes `font-family: var(--type-serif-lead-family)`, the chain resolves to the literal `Source Serif 4, serif` and the declaration becomes invalid-at-computed-value-time — `font-family` falls back to the **inherited value (Inter)** and the role silently renders in the sans face. The next/font shadowing on `<body>` does not rescue it: `--type-serif-lead-family` is emitted in `:root` (confirmed in the built stylesheet: `--type-serif-lead-family: var(--font-serif)`), so its `var()` substitution computes at `:root`, where `--font-serif` is the unquoted literal; descendants inherit the already-substituted tokens and never consult the body's quoted `"Source Serif 4", "Source Serif 4 Fallback"`.

Verified empirically in Chromium (Playwright, clean page): `font-family: Source Serif 4, serif` → the declaration is dropped at parse (`#broken {}` serializes empty, computed falls back to the inherited face); `font-family: var(--y)` with `:root { --y: Source Serif 4, serif }` → same fallback; quoted control `"Source Serif 4", serif` → computed `"Source Serif 4", serif` as expected. Latent only in the sense that 12 of 13 roles have no Phase-1 consumer (`01-VERIFICATION.md` `behavior_unverified_items[0]`) — the live `font-serif` class at `src/components/sections/hero.tsx:14` is saved purely because it reads `--font-serif` at the element, where body's quoted value applies. The first phase to ship `text-serif-lead` (Phase 6, per the token table) gets the wrong typography with no error anywhere.

**Fix:** Quote the family in both blocks (and ideally match next/font's fallback list):

```css
--font-serif: "Source Serif 4", serif;
```

---

### WR-02: The page has no `<main>` landmark and the footer is not exposed as `contentinfo` (prior, deferred in 01-05 — NOT RESOLVED)

**File:** `src/app/[locale]/page.tsx:8-47` (bare fragment, no `<main>`) and `:39-45` (`<footer>` nested inside `Section`'s `<section>`)

**Issue:** Unchanged from the prior report. Per HTML-AAM, `<footer>` maps to `contentinfo` only when not nested in `sectioning` content — inside `<section>` its role computes to `generic`, so the landmark the UI-SPEC accessibility floor requires ("The footer shell is a `<footer>` landmark") does not exist; its only child is also `aria-hidden="true"` (`:41`). With no `<main>` anywhere, the exposed structure is `banner` + `nav` only. 01-05 disposition: deferred to Phase 7 (footer content) / Phase 8 (a11y sweep).

**Fix:** Wrap shells 1–6 in `<main>` and promote the footer role explicitly (`<footer role="contentinfo">`) as shown in the prior review.

### WR-03: The shell primitive consumes none of the rhythm tokens the spec assigns to the shells (prior, deferred in 01-05 — NOT RESOLVED)

**File:** `src/components/sections/section.tsx:41-49`

**Issue:** Re-verified live: `--gutter`, `--gutter-hero`, `--pad-section-top`, `--pad-section-bottom`, `--pad-hero-top`, `--pad-hero-bottom`, `--pad-skills-top`, `--pad-skills-bottom`, `--touch-target` have **zero consumers outside `src/globals.css`** (grep across `src/**/*.{ts,tsx,css}`). `globals.css:273` still labels the block "the single source of truth the shell primitive reads", but the primitive applies only the seam (`--section-overlap`), the radius and the min-heights — every shell's content sits flush at (0,0) inside the −56px band. 01-05 disposition: deferred deliberately (applying padding now would move every seam before Phases 4–6 land content).

**Fix:** Consume the rhythm in the primitive with an `isFirst` branch for the hero (padding/paddingInline from `--pad-*`/`--gutter*`), keeping `className` last so callers can still override.

### WR-04: Missing `GA_ID` still ships a broken gtag request (prior, deferred in 01-05 — NOT RESOLVED)

**File:** `src/app/[locale]/layout.tsx:95` with `src/config/environment.ts:1`

**Issue:** `GA_ID = process.env.GA_ID ?? ''` and `<GoogleAnalytics gaId={GA_ID} />` remains unguarded — with no `GA_ID`, `@next/third-parties` requests `gtag/js?id=` and configures a tracker with an empty id. `.env` is untracked, so every fresh clone, CI run, or preview that omits the variable takes this path; `?? ''` also treats an intentionally blank value as valid. 01-05 disposition: deferred as app-root hardening.

**Fix:** `{GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}` (and validate the `G-…` shape in `environment.ts`).

### WR-05: Unchecked `as` cast over runtime message JSON (prior, deferred in 01-05 — NOT RESOLVED)

**File:** `src/app/[locale]/layout.tsx:46-50`

**Issue:** `messages.metadata as { title: string; … }` is erased at runtime; a locale bundle that omits `metadata` makes `metadata.title` a `TypeError` that 500s the whole route at render/build time. Today both `messages/en.json` and `messages/pt-BR.json` carry the key (verified), and `src/i18n/messages.ts`'s typed alternative is still imported by nothing. 01-05 disposition: deferred.

**Fix:** Use `Messages` from `@/i18n/messages` and fail softly (`if (!metadata) return {}`), as in the prior report.

### WR-06: `NumberTicker` is a hook-using client component with no `'use client'` (prior, deferred in 01-05 — NOT RESOLVED)

**File:** `src/components/ui/number-ticker.tsx:1`

**Issue:** Still no directive (line 1 is `import { cn } …`), while sibling `text-fill.tsx:1` has one. Builds today only because its sole importer (`entrance-screen.tsx:1`, `'use client'`) drags it into the client graph; the first Server-Component import fails the build at the *importing* file. 01-05 disposition: deferred to the first reusing phase.

**Fix:** Add `'use client'` as the first line.

### WR-07: `NumberTicker` latches forever and mixes React/imperative ownership of one text node (prior, deferred in 01-05 — NOT RESOLVED)

**File:** `src/components/ui/number-ticker.tsx:27` (`hasAnimated`), `:36-38` (one-shot latch), `:51-54` (`textContent` write), `:73` (JSX renders `{startValue}`)

**Issue:** Unchanged: `value`/`locale` are effect deps but the latch never resets, so a changed `value` or a language switch re-runs the effect into a no-op and the element keeps the stale formatted number; the display has two owners (React `{startValue}` vs `onUpdate`'s `textContent`), so any React re-render reverts the animated value. Additionally the GSAP tween (`:43-56`) is never killed on unmount — the effect cleanup (`:64`) only disconnects the observer. 01-05 disposition: deferred.

**Fix:** Drive the text through state, reset the latch when `value`/`startValue`/`direction` change, and `return () => tween.kill()` in the effect cleanup.

### WR-08: Mobile loses the language switcher; desktop chrome flashes on first paint (prior, deferred in 01-05 — NOT RESOLVED)

**File:** `src/components/sections/header.tsx:23-29` with `src/hooks/use-mobile.ts:6,18`

**Issue:** Still live and user-visible on mobile today: the `isMobile` branch renders `<NavBar className="bg-transparent text-foreground/50" />` with **no `LanguageSwitcher`**, on a bilingual site. `useIsMobile` still initialises `undefined` → `false` during SSR and the first client render, so mobile visitors paint the desktop arrangement and swap after hydration (first-paint layout shift, wrong layout without JS). The spec-named mobile mechanism, `MobileHeaderContent` (`src/components/sections/mobile-header-content.tsx:7`), is still imported by nothing (grep confirms its only "reference" is its own export). The mobile nav also inherits `text-foreground/50` over a transparent background — half-opacity text over whatever surface scrolls beneath, which no contrast pair in the spec's table covers. 01-05 disposition: deferred.

**Fix:** Render the mobile path via `MobileHeaderContent` (which should carry the switcher), or at minimum add `<LanguageSwitcher />` to the mobile branch; derive the first paint from CSS (`md:hidden`/`hidden md:flex`) instead of a post-hydration JS swap.

### WR-09: `TextFill` never kills its tween; `onComplete` in the deps restarts the animation (prior, deferred in 01-05 — NOT RESOLVED)

**File:** `src/components/ui/text-fill.tsx:20-28`

**Issue:** Unchanged: the effect creates a `gsap.fromTo(..., { onComplete })` and returns nothing. Any identity change of `onComplete` replays the wipe from zero while the previous tween is still alive on the same rect (racing over `y`/`height`, `onComplete` can fire twice), and nothing kills the tween on unmount — the callback can land after the component is gone (`entrance-screen.tsx` passes `setPhase`-bound handlers). 01-05 disposition: deferred.

**Fix:** `const tween = gsap.fromTo(...); return () => tween.kill()` (as in the prior report).

---

## Minor

### IN-14: `<GoogleAnalytics>` is mounted outside `<body>` (NEW)

**File:** `src/app/[locale]/layout.tsx:95` (sibling of `<body>` inside the `<>…</>` wrapping `<html>`, `:80-97`)

**Issue:** `<html>` may only contain `<head>` and `<body>`; rendering the GA `<Script>` output as a direct child of `<html>` is an invalid content model. The HTML parser re-parents such scripts into `<body>` during parse, which can desynchronize React's hydration tree (only `<html>` carries `suppressHydrationWarning`) and is the kind of placement that breaks subtly on streaming. Compound with WR-04: with an empty `GA_ID` this invalid placement still renders.

**Fix:** Move the tag inside `<body>` (typically last): `{GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}` as the final body child.

### IN-15: `TextFill` server-renders the finished frame, then snaps to the wipe start (NEW)

**File:** `src/components/ui/text-fill.tsx:36` (initial `<rect … height="110">`) vs `:24` (tween from `{ y: 100, height: 0 }`)

**Issue:** SSR paints the clip rect fully open (`y=0 height=110`) — the filled text is visible before any JS runs — and the effect then snaps it to closed and replays the wipe. On slow connections the "loader" text flashes complete, disappears, and fills in again. The initial attribute values and the tween's `from` values encode the same geometry in two disagreeing places (same root cause as IN-05).

**Fix:** Render the rect in its start state (`y="100" height="0"`) and tween to the open state, sharing one set of named geometry constants (see IN-05).

### IN-16: External links use `target="_blank"` without `rel="noopener noreferrer"` (NEW)

**File:** `src/components/sections/hero.tsx:18-22` and `:26-30`

**Issue:** Security hardening: modern engines imply `noopener` for `target="_blank"`, so `window.opener` is null there, but older engines allow the opened page to navigate the opener (reverse tabnabbing) and `noreferrer` (referrer-policy hygiene) is never implied. Cheap, conventional hardening — and CONVENTIONS (d)-adjacent hygiene for a public portfolio.

**Fix:** Add `rel="noopener noreferrer"` to both external links.

### IN-01: Convention (a)'s `data-slot` is absent from every phase primitive; `Section` cannot receive `aria-labelledby` (prior — NOT RESOLVED)

**File:** `src/components/sections/section.tsx:24-53`, `src/components/ui/logo.tsx:4-10`, `src/components/ui/number-ticker.tsx:67-75`, `src/components/ui/text-fill.tsx:31`

**Issue:** Re-verified: `data-slot` appears throughout the untouched shadcn primitives but nowhere in the phase-authored ones, and `Section` destructures only `{ index, className, children }` — no rest-props spread, so the `*-heading` ids in `page.tsx` remain inert (no `aria-labelledby` can reference them). 01-05 disposition: deferred ("revisit when a later phase needs `aria-labelledby`").

**Fix:** Emit `data-slot` on each root and give `Section` a `...props: ComponentProps<'section'>` spread.

### IN-02: `TYPE_ROLES` duplicates the CSS `@utility` names with nothing coupling them (prior — NOT RESOLVED)

**File:** `src/lib/utils.ts:4-18`

**Issue:** The 13 names exist verbatim in `globals.css`'s `@utility text-*` + `@source inline(...)` list and in this module-local (unexported) array; nothing asserts parity, so a 14th role added to CSS only would be classified by tw-merge as a text *colour* and `cn` would silently drop or keep the wrong class. The 01-01/01-04 key-link promises a parity assertion "plan 01-04 task 3" — no such assertion exists in `src/` today.

**Fix:** Export `TYPE_ROLES` and add a source-parity test over the `@utility text-` lines in `globals.css`.

### IN-03: `SHELLS[index - 1]` positional coupling (prior — NOT RESOLVED)

**File:** `src/components/sections/section.tsx:33` (vs `:14-22`)

**Issue:** Lookup by array position while each entry also carries its own `index`, used for different things (`shell.index` → z-index, `index` → `isFirst`/min-height). Inserting or reordering an entry silently desynchronizes the stacking scale from the ordering with no type error.

**Fix:** `const shell = SHELLS.find((s) => s.index === index)!` or drop the redundant `index` field.

### IN-04: Redundant breakpoint class on the logo (prior — NOT RESOLVED)

**File:** `src/components/ui/logo.tsx:6`

**Issue:** `lg:text-2xl` restates the unbounded `text-2xl`; dead class kept alive by tw-merge's variant grouping.

**Fix:** Drop `lg:text-2xl`.

### IN-05: Magic geometry in `text-fill.tsx`, duplicated across JSX and the tween (prior — NOT RESOLVED)

**File:** `src/components/ui/text-fill.tsx:22-25`, `:32`, `:36`, `:43`, `:53`

**Issue:** `viewBox="0 0 1000 150"`, `height="110"`, `y="100"`, `fontSize="110"` and the tween's `y: 100 → 0` / `height: 0 → 110` encode one geometry in four places; changing the font size silently breaks the wipe (and see IN-15, where the duplication already disagrees). Also violates CONVENTIONS (c)'s named-value rule and its type-role rule (`fontSize="110"`, `font-extrabold` inline).

**Fix:** Hoist named constants (`VIEWBOX_W`, `TEXT_SIZE`, `TEXT_BASELINE`, `CLIP_OPEN`) and reference them from both the SVG attributes and the tween.

### IN-06: Hard-coded DOM id `text-clip` (prior — NOT RESOLVED)

**File:** `src/components/ui/text-fill.tsx:35` and `:55`

**Issue:** A second `TextFill` on a page produces duplicate ids and the wrong clip resolution. (`grain-overlay.tsx:8`'s `noiseFilter` is fine — spec-mandated single mount.)

**Fix:** `React.useId()` interpolated into both the id and `url(#…)`.

### IN-07: `direction="down"` starts from the wrong value; `decimalPlaces` is unvalidated (prior — NOT RESOLVED)

**File:** `src/components/ui/number-ticker.tsx:40-41`, `:54`, `:73`

**Issue:** For `direction="down"` the JSX shows `startValue` (the *end* of the count-down) before the observer fires, then jumps; `Number(obj.val.toFixed(decimalPlaces))` and `Intl.NumberFormat` throw `RangeError` for negative or >100 `decimalPlaces`. Effect deps also include `delay` (`:65`), so a changed delay replays into the latched no-op (WR-07).

**Fix:** Render `{direction === 'down' ? value : startValue}` initially and clamp `decimalPlaces` to `[0, 20]`.

### IN-08: Theme-independent tokens duplicated across `:root` and `.dark` (prior — NOT RESOLVED)

**File:** `src/globals.css:70-72` / `:126-128`, `:75-78` / `:131-134`

**Issue:** `--font-sans/serif/mono` and the four derived mockup colours are byte-identical in both blocks — two homes per value that can drift (and the serif duplication is exactly how WR-10 got two chances to be wrong). CONVENTIONS (c): "one source of truth per rule".

**Fix:** Declare them once in `:root`; leave `.dark` with only the values that change.

### IN-09: Mixed tab/space indentation; `prettier --check` fails and the pre-commit hook cannot catch it (prior — NOT RESOLVED)

**File:** `src/globals.css:137-167`, `:288-293` (tab-indented vs the file's space majority) with `package.json:13-14` (`lint-staged` glob `src/**/*.{ts,js,jsx,tsx}`)

**Issue:** Re-verified live this review: `npx prettier --check` on the 11 in-scope source files reports exactly one failure — `src/globals.css`. The lint-staged glob still never matches `.css`, so the declared pre-commit gate can neither fix nor detect the drift in the file this phase edits most.

**Fix:** `npx prettier --write src/globals.css` and widen lint-staged to `src/**/*.{ts,js,jsx,tsx,css}`.

### IN-10: The seam's two literals are independent (prior — NOT RESOLVED)

**File:** `src/globals.css:261` (`--radius-section-top: 56px`) and `:274` (`--section-overlap: -56px`)

**Issue:** One magnitude, two free literals; editing one without the other reveals a sliver or double band at every seam.

**Fix:** `--section-overlap: calc(-1 * var(--radius-section-top));`

### IN-11: Convention (f)'s rationale is stale for this repo (prior — NOT RESOLVED)

**File:** `docs/CONVENTIONS.md:43` vs `src/globals.css:7`

**Issue:** The standard asserts as present fact that "Tailwind's auto-detected scan set includes `.planning/**` … so planning prose compiles into the shipped stylesheet", but `globals.css:7` now ships `@source not "../.planning"` (commit `b547b96`), which neutralizes exactly that hazard. A reader cannot tell whether the exclusion or the rule is authoritative.

**Fix:** Restate as history — "planning prose quotes utility syntax; `globals.css` excludes `.planning` (`@source not`), but keep pairing built-CSS greps with a source assertion so the boundary is never load-bearing."

### IN-12: Duplicate imports and a redundant fragment in the layout (prior — NOT RESOLVED)

**File:** `src/app/[locale]/layout.tsx:2,6` (`next-intl` twice), `:3,5` (`next-intl/server` twice), `:80,97` (`<>…</>` with one child)

**Issue:** Unchanged. (The fragment also hosts the misplaced GA scripts — see IN-14.)

**Fix:** Merge each import pair and return the `<html>` element directly.

### IN-13: The hero child re-declares the shell's responsibilities (prior — NOT RESOLVED, deferred to Phase 4)

**File:** `src/app/[locale]/page.tsx:11-13` with `src/components/sections/hero.tsx:10-14`

**Issue:** `<Section index={1}><Hero /></Section>` nests a competing `min-h-svh`/`container` inside the shell primitive; `hero.tsx` also still hard-codes `text-white` and raw `text-4xl sm:text-6xl …` / `leading-tight` values that CONVENTIONS (b)/(c) prohibit. This matches the recorded deferral (`01-VERIFICATION.md` `deferred[0]`, D-17 — hero typography migrates to the type roles in Phase 4); flagged so the composition point stays visible.

**Fix:** Have `Hero` inherit the shell's geometry and migrate it to the type roles in the phase that owns it.

---

## Nit

### IN-17: Placeholder a11y name baked into a reusable primitive (NEW)

**File:** `src/components/ui/text-fill.tsx:33`

**Issue:** The SVG carries `<title>loader</title>` — announced as the graphic's accessible name — while the component is a general text-fill primitive every later phase is expected to reuse (and unlike `grain-overlay.tsx` it is not `aria-hidden`).

**Fix:** Either `aria-hidden="true"` the decorative SVG or take the title as a prop (`<title>{label ?? children}</title>`).

---

## Category coverage statement (explicit)

- **Bugs — issues found:** the type-role font cascade break (WR-10), the animation/latch/ownership defects in the two GSAP primitives (WR-07, WR-09, IN-07, IN-15), the shell rhythm contract (WR-03), landmark structure (WR-02), and the mobile/hydration behavior (WR-08).
- **Security — no critical or major issues found.** The reviewed surface is static presentation code: no injection sinks (no `eval`, no dynamic `dangerouslySetInnerHTML`, no shell/SQL), no hardcoded secrets or credentials (the only env reads are `GA_ID` / `NEXT_PUBLIC_BASE_URL` in `src/config/environment.ts`, both defaulted), no authn/authz surface, no unsafe deserialization, no user-controlled input paths. `tsc --noEmit` is green under strict. The single security-adjacent item is hardening: missing `rel="noopener noreferrer"` on `target="_blank"` links (IN-16, minor).
- **Code quality — issues found:** dead/unconsumed tokens and classes (WR-03, IN-04), duplication without a coupling guarantee (IN-02, IN-05, IN-08, IN-10), convention violations against `docs/CONVENTIONS.md` (IN-01, IN-05, IN-09, IN-11, IN-13), and hygiene (IN-12, IN-17).

## What this review explicitly cleared (checked and rejected)

- **`cn`/tw-merge typing of the 13 roles is sound for current call sites:** `text-mono-tiny` (custom `font-size` group) + `text-tertiary-foreground` / `text-muted-on-cream` (default `text-color` group) are in different class groups, so both survive `cn`; no current call site merges two conflicting roles. (The parity hazard is IN-02.)
- **All message keys referenced by in-scope components exist in both bundles:** `metadata.{title,description,keywords}`, `navbar.{ariaLabel,home,links,downloadCV}`, `hero.{title,description,github,linkedin}` verified in `messages/en.json` and `messages/pt-BR.json` — no missing-message crash path today (WR-05 is about future bundles).
- **`z-70` / `z-60` / `opacity-15` compile under Tailwind 4.1.14** — verified in the emitted stylesheet (`.z-70 { z-index: 70 }`, `.z-60 { z-index: 60 }`).
- **`generateMetadata`'s `getMessages({ locale })` cannot crash on an unknown locale:** `src/i18n/request.ts:8` falls back to `routing.defaultLocale` for non-validated locales.
- **Deletions hold:** `src/libs/classes-combine.ts` and `src/components/ui/noise-filter.tsx` are both gone from the tree; the single `GrainOverlay` mount at `layout.tsx:91` matches the grain contract (filter id, `baseFrequency 0.8`, `numOctaves 3`, `stitchTiles`, `saturate 0`, `opacity-15`, `pointer-events-none`, server component).

---

_Reviewed: 2026-10-16T13:35:00Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_
