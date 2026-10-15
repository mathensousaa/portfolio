# Phase 1 — UI Review

**Audited:** 2026-10-15
**Baseline:** `01-UI-SPEC.md` (status: verified) — the design contract, audited clause by clause
**Screenshots:** captured — 3/3 viewports (`desktop 1440×900`, `tablet 768×1024`, `mobile 375×812`) in `.planning/ui-reviews/01-20261015-200449/`, plus a `--full-page` capture (1440×5964), a 320px hard-floor capture, and pixel crops of every seam and of the nav pill
**Interaction captures:** off (workflow.ui_interaction_capture is false) — interaction findings below are code-derived where they are not visible in the static captures

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | All 6 placeholders byte-exact and zero i18n keys added, but shell 1 carries a full headline + sentence + link labels, which copywriting rule 3 forbids in any of the 7 shells |
| 2. Visuals | 2/4 | Panel sequence and rounded seams render correctly, but every section heading is painted inside the 56px seam band (partly on the *previous* panel's surface) and the grain overlay sits **on top of** the chrome |
| 3. Color | 2/4 | Surface distribution measured at 57.5% dark / 28.3% green / 14.2% cream — substantively the 60/30/10 intent; but `text-muted-foreground` on the two green shells measures **2.03:1 live**, the exact ratio the UI-SPEC labels "prohibited" |
| 4. Typography | 3/4 | 13/13 role utilities verified emitted, single-sourced and value-exact — but the page's only real headline renders **~128px instead of the contract's 97.9px (31% over)** because the hero bypasses the scale |
| 5. Spacing | 2/4 | `--section-overlap` mechanism is arithmetically perfect (900 + 6×844 = 5964, exact) — but 8 of 11 published rhythm variables have **zero consumers**, so every shell's content is flush to (0,0) |
| 6. Experience Design | 3/4 | Dark pinned on both halves, `pointer-events-none` held, states honestly scoped — but no `<main>` landmark, an unverified stale-`localStorage` light path, and a `z-[999]` the phase gate's pattern could not catch |

**Overall: 15/24**

---

## Top 3 Priority Fixes

1. **`text-muted-foreground` is used on both green shells (`page.tsx:20` skills, `page.tsx:35` contato) — measured 2.03:1.** The UI-SPEC's own contrast table computes this pair as `2.03 : 1` and marks it "**Fails (< 3:1) — prohibited**", and § Blocked reuse states flatly: *"Using `text-muted-foreground` inside the Experiência (cream) or Skills (green) sections is a defect."* The contract contradicts itself — its Copywriting Contract table mandates `text-muted-foreground` for `[ skills ]` and `[ contato ]`, while its contrast section forbids it. The executor followed the copy table (plan 01-03 task 2 codifies it verbatim). Net effect: the pair measures **2.03:1 on the green surface**, and while the heading is legible today only because part of the glyph run escapes onto the previous dark panel, applying fix 3 below will land it wholly on green and make it genuinely unreadable. Worse, the failing pairing is now the *established pattern* for the two green surfaces that Phase 5 (skills) and Phase 6 (contato) will build real editorial headings on. **Fix:** switch both to `text-tertiary-foreground` (5.03:1, the token the contract says *is* the green surface's text token), and amend the UI-SPEC Copywriting Contract table in the same commit so the two sections stop disagreeing.

2. **The grain overlay renders above the chrome.** `src/components/sections/header.tsx:15` sets `z-50`; `src/components/grain-overlay.tsx:6` sets `z-60`. Both are `position: fixed`, so the grain paints over the header — visible as speckle across the cream nav pill in `crop-nav.png`. Three separate Phase-1 authorities lock the chrome at **70**: D-08 (*"the header and dock must be above z-60 so nav text stays pixel-crisp"*), the UI-SPEC § z-index stack ("Header / docked pill | `70` | the locked value"), and the phase's own deliverable `docs/CONVENTIONS.md:33` ("Chrome: 70"). The code contradicts all three, so "nav text stays pixel-crisp" is not met. **Fix:** `header.tsx` → `z-70` (or publish a `--z-chrome: 70` token in `globals.css` and consume it from the header), then the CONVENTIONS claim becomes true rather than aspirational.

3. **The shell interior spacing contract is entirely unimplemented.** `grep` across all `src/**/*.tsx` and `src/**/*.css` finds **zero** consumers of `--gutter`, `--gutter-hero`, `--pad-section-top` (112px), `--pad-section-bottom` (200px), `--pad-hero-top`, `--pad-hero-bottom`, `--pad-skills-top` or `--pad-skills-bottom`. The UI-SPEC assigns `--gutter` to "`.container` used by every section" and `--pad-section-*` to "Shells 2–6"; `section.tsx` applies neither. Consequence, screenshot-backed: every heading is painted at (0,0) of its panel — inside the 56px top-radius band — so `[ skills ]` and `[ experiencia ]` render half on the *previous* panel's surface (`crop-skills-placeholder.png`, `crop-exp-placeholder.png`). The 320px manual check ("`--gutter` clamps to 20px") is also unobservable for the same reason. **Fix:** apply the vertical padding and the horizontal `--gutter` inset inside `Section`, not in the shells.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

**Contract met, exactly.** The Shell placeholder copy table lists six strings; all six render byte-identically, ASCII, lowercase, bracket-wrapped, single-spaced:

| Shell | Contract string | Rendered at | Match |
|-------|-----------------|-------------|-------|
| sobre | `[ sobre ]` | `page.tsx:16` | ✅ |
| skills | `[ skills ]` | `page.tsx:21` | ✅ |
| projetos | `[ projetos ]` | `page.tsx:26` | ✅ |
| experiencia | `[ experiencia ]` | `page.tsx:31` | ✅ |
| contato | `[ contato ]` | `page.tsx:36` | ✅ |
| footer | `[ footer ]` | `page.tsx:42` (`aria-hidden`) | ✅ |
| hero | *(none)* | — | ✅ |

- Every placeholder renders in `text-mono-tiny` (verified as a real emitted utility: `.text-mono-tiny{…font-family:var(--type-mono-tiny-family)…}`), never a display/heading role — rule 4 holds.
- **Zero i18n keys added:** `git diff --name-only e15b5c0..HEAD | grep messages` → none. Rule 2 holds.
- No CTA, no sentence, no label introduced in `globals.css`, `section.tsx`, `grain-overlay.tsx` or shells 2–7. No generic-label leakage (`Submit`/`OK`/`Cancel`/`Save`) in any Phase-1 file.
- Empty/error/destructive rows are correctly "not applicable" for this phase and the milestone's single designed empty state (the Sobre portrait slot) is recorded for Phase 4 rather than invented.

**Finding (WARNING) — shell 1 violates copywriting rule 3.** Rule 3: *"No sentence, headline, label, button, link or CTA copy may appear in `globals.css`, the shell primitive, `GrainOverlay`, or any of the 7 shells."* `hero.tsx` is composed as `<Section index={1}>` (`page.tsx:11-13`) and contains an `<h1>` headline, a full sentence (`hero.tsx:14`), and two link labels (`hero.tsx:24,32`). D-17 deliberately keeps the hero, so the intent is right — but the contract states the rule unconditionally and the phase records no reconciliation, so the contract and the shipped UI disagree. `01-03-PLAN` task 2's assertion counted only `text-mono-tiny text-muted-foreground` occurrences in `page.tsx`, so it could never have surfaced this.

**Finding (minor, plan artifact) — the ≤12-char must-have is unsatisfiable.** `01-03-PLAN` must-have truth: *"Every Phase 1 string is 12 ASCII characters or fewer."* `[ experiencia ]` is 15 characters. The binding Copywriting Contract table fixes that exact string, so the executor followed the contract and honestly recorded the drift (`01-03-SUMMARY` § Issues Encountered). The truth statement — not the UI — is what needs correcting.

### Pillar 2: Visuals (2/4)

**What is right.** The 7-panel stacked document renders with the correct surface sequence and top-only radii; the hero is a strong, unambiguous focal point; hierarchy reads display headline → serif subtitle → inline links. Layout arithmetic is exact and was verified numerically from the full-page capture rather than eyeballed:

```
hero            0     → 900     (900px  = max(--hero-min-height 900, 100svh 900))
sobre           843   → 1687    (844px  = 900 − 56)
skills          1687  → 2531    (844px)
projetos        2531  → 3375    (844px)
experiencia     3375  → 4219    (844px)
contato         4219  → 5063    (844px)
footer          5063  → 5964    (844px)
total = 900 + 6×844 = 5964 = exact image height
```

Six seams, each exactly −56px, measured at the pixel. This PASSES ROADMAP success criterion 1.

**Finding (BLOCKER) — section headings are painted outside their own panel surface.** Cropping the seam at every panel boundary shows the heading text sitting in the 56px top-radius band, straddling the previous panel. `crop-skills-placeholder.png`: `[ skills ]` renders across the seam — the left third on the **dark** strip above the green panel's rounded corner, the rest on the green itself. `crop-exp-placeholder.png`: `[ experiencia ]` renders with its opening glyphs on the dark `projetos` panel and the remainder on the cream panel, so `text-muted-on-cream` is applied to a dark surface for part of the string — measured at ≈**1.95:1** on that escaped portion, i.e. the first characters of the Experiência heading are effectively invisible. A heading that is half-off its own surface does not read as a heading slot; it reads as misplaced text, and its apparent legibility is accidental. Root cause is Finding 3 of the priority list (zero interior padding).

**Finding (BLOCKER) — the chrome is under the grain.** See priority fix 2. Pixel evidence: `crop-nav.png` (4× nearest-neighbour of the nav pill from the 1440px capture) shows the noise texture resolved across the cream `--nav-pill-surface` fill and the `HOME`/`LINKS`/`Download CV` glyphs. D-08 exists precisely to prevent this. Deterministic CSS (`z-50` < `z-60`, both `fixed`) plus the three-phase contradiction with `CONVENTIONS.md:33`.

**Finding (WARNING) — `hero.tsx:11` paints the entire `<h1>` with `text-tertiary`.** The UI-SPEC's accent list is explicitly closed ("permitted on exactly these") and does not include a whole hero title; item 5 is the *hero flashlight green layers*, not the headline. Contrast itself is acceptable (`--tertiary` on `--background` = 3.76:1, "passes AA large only", and the h1 is very large), so this is brand-contract overreach rather than a legibility defect — but it is the single most prominent element on the page.

**Finding (informational) — uniform grain over cream is visibly dirtying.** D-09 locks opacity 0.15 on every surface including cream and the UI-SPEC pre-recognises that "the dark scrim reads noticeably stronger over the cream Experiência section". The cream panel does read slightly greyed in the capture. Locked decision, not a defect; recorded so Phase 6 knows the surface is not pristine.

### Pillar 3: Color (2/4)

**60/30/10 — measured, and it holds.** Panel areas read from the render: dark surfaces (hero 900 + sobre 844 + projetos 844 + footer 844) = **57.5%**; green (skills + contato) = **28.3%**; cream (experiencia) = **14.2%**. That is the contract's intent (dominant ≈60% dark, secondary 30% across green + cream, accent lightness inside it). The background sequence `dark, dark, green, dark, cream, green, dark` matches `pageArchitecture.backgroundSequence` exactly. Surface literals verified in the built stylesheet: `--tertiary:oklch(52.134% .08465 157.641)` ✅; cream samples at `rgb(255,252,224)` ≈ `oklch(98.611% 0.03648 102.074)` ✅; dark panels at `rgb(24,22,21)` ≈ `oklch(0.147 0.004 49.25)` ✅.

- No hardcoded hex/oklch/rgb introduced in any Phase-1 file. The only grep hits are inside pre-existing shadcn primitives (`chart.tsx`) — out of this phase's scope.
- `--destructive` correctly declared and unused, as the contract requires.
- The two-set token structure survives intact: `:root` and `.dark` both present, light values unreachable not deleted ✅.
- Accent-adjacent wiring is correct: `section.tsx:7` binds the green surface to `bg-tertiary text-tertiary-foreground` ✅.

**Finding (BLOCKER) — `text-muted-foreground` on `--tertiary` measures 2.03:1 in the live page.** Measured directly off the rendered pixels at the `[ skills ]` heading, using WCAG 2.1 relative luminance:

```
skills placeholder:  background rgb(58,120,86)  ← --tertiary (green)
                     text       rgb(166,160,155) ← --muted-foreground
                     contrast   2.03 : 1
```

That is **numerically identical** to the UI-SPEC's own computed value for this pair, which it prints in bold as "**Fails (< 3:1) — prohibited**". The same pairing is used for `[ contato ]` (`page.tsx:35`). The UI-SPEC's § Blocked reuse is unambiguous: *"`--muted-foreground` is a dark-surface token. It is not valid on cream or green … Using `text-muted-foreground` inside the Experiência (cream) or Skills (green) sections is a defect."*

This is a **contract-internal contradiction that shipped in favour of the wrong half**: the Copywriting Contract table (`text-mono-tiny text-muted-foreground` for skills/contato) contradicts the Contrast Constraint section (prohibited on green), and `01-03-PLAN` task 2 encodes the table's version.

Measured geometry, to be precise about it: the `[ skills ]` glyph run spans x 0–65 at the panel's top edge, where the 56px corner arc puts the green surface's left boundary at x ≈ 27. Roughly the right 60% of the string therefore sits **on the green surface at 2.03:1**; the remainder escapes onto the previous dark panel, where the same token reads 6.98:1. The heading is legible today only *because it is misplaced* — the moment the interior padding in Spacing finding 3 is applied and the heading lands wholly on its own surface, it becomes measurably illegible. That is the trap this fix must close before Phase 5's real `section-display.xl` heading inherits the same pairing.

**The cream shell got this right, and the token wiring is verified correct.** `[ experiencia ]` renders in `--muted-on-cream` — confirmed by exact colour match, `rgb(76,70,67)` = `oklch(0.4 0.01 56)` — at a measured **8.94:1** on cream, versus the UI-SPEC's predicted 8.91:1. `.text-muted-on-cream{color:var(--muted-on-cream)}` is emitted and `--muted-on-cream` is declared in both `:root` and `.dark`. So the executor applied the blocked-reuse rule correctly on 1 of the 2 surfaces where it mattered, which isolates the failure to the green pairing rather than to a broken token.

**Finding (WARNING) — the failing pairing is now the precedent.** Skills (Phase 5) and Contato (Phase 6) are the two green surfaces that will receive real `section-display.xl` / `section-display.xxl` headings and body copy. Phase 1 leaves `text-muted-foreground` as the demonstrated pattern on exactly those surfaces.

### Pillar 4: Typography (3/4)

**This is the phase's strongest deliverable, and it is verified end to end.**

- All **13/13** role utilities are present in the built stylesheet, each exactly once, each resolving through its own variables: `hero-display, section-display-xxl, section-display-xl, section-display-lg, section-display-md, card-title-lg, card-title-md, email-link, eyebrow, serif-lead, body, body-compact, mono-tiny`.
- The cross-plan contract holds: `TYPE_ROLES` (`src/lib/utils.ts`) and the `@source inline(...)` safelist (`src/globals.css:413`) compare equal — `role-contract-ok`, 13 names each, each once.
- Values are value-exact against the UI-SPEC 13-role table (spot-verified in the built CSS): `hero-display` clamp(44px,6.8vw,140px)/800/−0.055em/1; `eyebrow` 13px/500/0.08em/1.4 + `text-transform:uppercase`; `serif-lead` clamp(18px,1.5vw,22px)/400/−0.01em/1.45 + `font-style:italic`; `email-link` clamp(24px,3.6vw,56px)/700/−0.04em/1.1 + `border-bottom:3px solid currentColor`.
- Spec literals exist exactly once, in the token set; the `@utility` bodies read only `var(...)`. No spec number is typed twice.
- Weight contract honoured inside the role system: only 400/500/700/800 appear.
- **D-20 verified as achieved in outcome, not just in method.** The UI-SPEC prescribed "rewiring" the three `@theme inline` font entries to real stacks; the plan instead deleted them (CC-3). The audit confirms the *observable contract* is satisfied either way: `.font-sans{font-family:var(--font-sans)}` is emitted, `--font-sans` resolves via `:root` → `Inter, sans-serif` and via `next/font` on `<body>`, and the self-reference count `--font-sans:var(--font-sans)` in the built CSS is **0**. Benign deviation from the letter of the spec; recorded for completeness.

**Finding (WARNING) — the page's only real headline renders 31% over the contract.** `hero.tsx:11`:

```
text-4xl font-extrabold tracking-tighter … sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl
```

Measured from the 1440px capture: the `matheus de sousa` glyph run spans **y 365→458 = 94px** ascender height, which resolves to a font-size of ≈128px (`xl:text-9xl`). The contract's `text-hero-display` at 1440px is `clamp(44px, 6.8vw, 140px)` = **97.92px**. That is **30.7% larger than the editorial scale allows**, with `tracking-tighter` (−0.05em) instead of the locked −0.055em. The role class `text-hero-display` is not used anywhere on the page.

This is precisely what ROADMAP success criterion 2 exists to prevent ("each render at their spec size / weight / letter-spacing from shared reusable classes rather than one-off inline values"), and the UI-SPEC states its own test: *"Searching any section file for `text-[`, `font-size:`, `letter-spacing`, `font-weight:` or `line-height:` must return zero hits. That is the check."* `hero.tsx` is a section file, and Phase 1 composes it as shell 1. The check fails on it. Mitigating context: the UI-SPEC's 13-role table assigns `hero.display` to "Hero title (**Phase 4**)", so the restyle is contractually deferred — but the phase gate's assertion was scoped to `section.tsx` and `page.tsx` only (`01-03-PLAN` task 2 `<verify>`), so this could not have failed the gate, and `01-03-SUMMARY` records no explicit carve-out.

**Finding (WARNING) — same class of violation in a second section file.** `entrance-screen.tsx:133` uses `text-3xl font-semibold tracking-tight text-primary sm:text-5xl lg:text-7xl`. Untouched by this phase, but it is a `src/components/sections/` file living under the standard the phase just wrote.

### Pillar 5: Spacing (2/4)

**The seam mechanism is textbook-correct and measurable.**
- `section.tsx:44` → `mt-[var(--section-overlap)]`, `:45` → `rounded-t-[var(--radius-section-top)]`, `:43` → `min-h-[max(var(--hero-min-height),100svh)]`. Every number exists once, in `globals.css`; no section writes `mt-[-56px]`, `pt-[112px]` or `-top-14`. The "no magic numbers" rule holds in the shell primitive.
- No `overflow-hidden` on the shell root (grep count 0) — the sticky-children prohibition is respected.
- `min-h-svh` (not `min-h-screen`) is used for shells 2–7, correct per CC-1.
- 6 radii and 3 shadows are declared as `@theme inline` values only, with **0** duplicate `@utility rounded-*`/`shadow-*` blocks — CC-2 satisfied, no rule emitted twice.
- The −56px pull-up is confirmed arithmetically at every one of the six seams (see the Pillar 2 table).
- **320px hard floor: no horizontal overflow.** Verified from the dedicated 320×800 capture — the right-edge pixel columns at x=319/318/315 contain only background luminance variation, no clipped or overflowing content. `[ experiencia ]` (15 characters) fits.

**Finding (BLOCKER) — 8 of 11 published rhythm variables are dead, and the panel interior is unspaced.** `--gutter`, `--gutter-hero`, `--pad-section-top`, `--pad-section-bottom`, `--pad-hero-top`, `--pad-hero-bottom`, `--pad-skills-top`, `--pad-skills-bottom` and `--touch-target` are declared in `globals.css` and referenced **nowhere**. The UI-SPEC's Spacing Scale table assigns each an explicit consumer (`--gutter` → "`.container` used by every section"; `--pad-section-top/bottom` → "Shells 2–6"; `--pad-hero-*` → "The hero shell"), and the Responsive rules add "the shells use the `--gutter` / `--gutter-hero` variables, which clamp to 20px". `section.tsx` consumes none of them.

Consequences, all screenshot-verified:
1. Every shell's content is flush at (0,0) of its panel — no inset at all.
2. Because (0,0) lies inside the 56px top-radius band, every heading is painted partly on the previous panel's colour (Pillar 2 BLOCKER).
3. The phase's own held-out check — "at 320px … `--gutter` clamps to 20px" — is untestable, because nothing reads `--gutter`.
4. Panels 2–7 read as empty rooms with a label dropped in the corner, which undersells the stacked-panel composition the phase exists to establish.

**Finding (minor) — one pre-existing magic number is re-passed by the new page.** `page.tsx:10` passes `className="max-w-[1920px]"` to `Header`; `1920px` is not in the token set. Pre-existing, but it is a bracketed literal in a file this phase authored.

### Pillar 6: Experience Design (3/4)

**State coverage is honestly scoped and correctly reasoned.** Phase 1 performs no IO, so there is no loading, error, partial or populated state to design; the UI-SPEC's UI Considerations section records all of them as dismissed with reasons, and the single designed empty state (the Sobre portrait slot, `[SUA FOTO]`, 16/10, 1px dashed, `--radius-photo`) is carried into Phase 4 rather than invented. No destructive action exists, and `--destructive` is unused as designed. No disabled states are needed because no action exists.

**Dark-only runtime is pinned on both halves, correctly.**
- `layout.tsx:81` → server-rendered `<html lang={locale} className="dark" suppressHydrationWarning>`, so the first paint is dark before hydration ✅.
- `layout.tsx:83-88` → `attribute="class"`, `defaultTheme="dark"`, **`enableSystem={false}`**, `disableTransitionOnChange`. Both counts are exactly 1 ✅.
- `grep -rn 'setTheme\|ThemeToggle\|theme-toggle' src/` → **0 hits** ✅. No runtime path to leave the dark set.
- Two-set structure retained, light set unreachable not deleted ✅.

**Grain contract fully honoured.** `grain-overlay.tsx` is a server component (no `'use client'`, no state, no props), mounted exactly once (`layout.tsx:91`); it owns both the `<filter id="noiseFilter">` definition and the applied `<rect>` ✅. Parameters are verbatim: `type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"` + `<feColorMatrix type="saturate" values="0" />` ✅. `pointer-events-none fixed inset-0 z-60 h-full w-full opacity-15` — verified emitted as `.z-60{z-index:60}` and `opacity:.15` ✅. Static: zero `animate`/`keyframes`/`will-change` markers ✅. `aria-hidden="true"` + `focusable="false"` ✅. Uniform 0.15 across every surface including cream, verified visually ✅. The overlay does not intercept input (confirmed by the contract-prescribed mechanism; interaction capture was off, so this is code-derived, not click-tested).

**Accessibility floor.** Exactly one `<h1>` (inside `hero.tsx`) ✅ and five `<h2>` elements plus the `aria-hidden` footer marker ✅ — QUALITY-04's one-real-heading-per-section shape is structurally satisfiable from Phase 1 without inventing copy. Heading levels are not skipped.

**Finding (WARNING) — no `<main>` landmark.** `grep -rn '<main' src/app src/components/sections` → **0 hits** (the only `<main>` anywhere in `src/` is inside the unused `src/components/ui/sidebar.tsx` primitive). The 7 shells and the fixed `<header>` are siblings directly under `<body>`, so the page's primary content is not inside a `main` region and a screen-reader user has no top-level jump target for it. The UI-SPEC's accessibility floor names the `<h1>`, the five `<h2>`s, the `<footer>` landmark and the grain's `aria-hidden`, but is silent on `<main>` — a genuine gap in the contract that shipped.

**Finding (WARNING) — the stale-`localStorage` light path is unverified.** The UI-SPEC records this as an "Explicit assumption": because the stored value outranks `defaultTheme`, a visitor carrying `theme=light` from an earlier build is flipped to light *after* hydration, bounded to one frame by the server-rendered class. `forcedTheme="dark"` is documented as "the one-prop escalation" but was not applied. `01-04-SUMMARY` coverage D2 carries `human_judgment: true` for exactly this, and that manual emulation was not run — so FOUND-05 is pinned against the OS preference but not proven against storage.

**Finding (WARNING) — `z-[999]` bypasses the standard the phase wrote, and the gate tested the wrong pattern.** `entrance-screen.tsx:103`, `:113`, `:119` use `z-[999]` — an ad-hoc z-index above 60, which `docs/CONVENTIONS.md:34` forbids ("No other value may sit between the shell range and 60") and `:21` (no magic numbers) forbids. The phase gate's assertion was the literal pattern `z-\[9999` — the value belonging to the *deleted* legacy rule — so `z-[999]` could not fail it. The gate tested for the old defect rather than for the rule. The file is untouched by this phase, which is exactly why the gate pattern matters for the phases that will touch it.

**Finding (minor) — the pre-existing entrance animation is not covered by the reduced-motion statement.** The UI-SPEC records "Phase 1 ships zero animation — a rendered Phase 1 page must be byte-identical with and without the preference set." Within the phase's own files that holds. But the page as shipped mounts `entrance-screen.tsx`'s ~4s entrance sequence, which is animated and is *not* byte-identical under `prefers-reduced-motion`. Out of Phase 1's declared scope, recorded so the statement is not read as a property of the shipped page.

---

Registry audit: 0 third-party blocks checked — `components.json` declares `"registries": {}`, matching the UI-SPEC Registry Safety table ("third-party: none declared"). No flags, so no Registry Safety section is warranted. `components.json` itself remains valid and resolvable (all 9 aliases intact, `css: src/globals.css`, no new file landed under `src/components/ui/`).

---

## Files Audited

**Phase 1 deliverables (created / modified):**
- `src/components/grain-overlay.tsx` *(created)*
- `src/components/sections/section.tsx` *(created)*
- `src/app/[locale]/page.tsx` *(modified — 7-shell composition)*
- `src/app/[locale]/layout.tsx` *(modified — dark class, provider pin, overlay mount, `cn`)*
- `src/globals.css` *(modified — 13 role sets + `@utility` blocks + `@source inline` safelist, 4 derived colours, 6 radii, 3 shadows, 11 rhythm vars, 3 deletions)*
- `src/lib/utils.ts` *(modified — `extendTailwindMerge` + `TYPE_ROLES`)*
- `.prettierrc`, `src/components/sections/header.tsx`, `navbar.tsx`, `navbar-link.tsx`, `src/components/ui/logo.tsx`, `number-ticker.tsx`, `text-fill.tsx` *(modified — `cc` → `cn` migration)*
- `src/libs/classes-combine.ts` *(deleted)*
- `src/components/ui/noise-filter.tsx` *(deleted)*
- `docs/CONVENTIONS.md` *(created)*

**Read for contract comparison (not modified):**
- `src/components/sections/hero.tsx`, `entrance-screen.tsx`
- `src/components/theme-provider.tsx`
- `components.json`
- Built stylesheet `.next/static/css/*.css` (127,132 bytes concatenated)

**Screenshot evidence** (`.planning/ui-reviews/01-20261015-200449/`, git-ignored):
- `desktop.png`, `tablet.png`, `mobile.png`, `w320.png`, `desktop-fullpage.png`
- `crop-skills-placeholder.png`, `crop-sobre-placeholder.png`, `crop-exp-placeholder.png`, `crop-contato-placeholder.png`, `crop-nav.png`

**Phase artifacts read:** `01-UI-SPEC.md`, `01-CONTEXT.md`, `01-01…01-04-PLAN.md`, `01-01…01-04-SUMMARY.md`
