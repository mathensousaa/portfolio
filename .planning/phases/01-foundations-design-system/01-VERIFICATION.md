---
phase: 01-foundations-design-system
verified: 2026-10-15T23:59:43Z
status: gaps_found
score: 9/13 must-haves verified
covered_files: [".planning/phases/01-foundations-design-system/01-01-PLAN.md", ".planning/phases/01-foundations-design-system/01-01-SUMMARY.md", ".planning/phases/01-foundations-design-system/01-02-PLAN.md", ".planning/phases/01-foundations-design-system/01-02-SUMMARY.md", ".planning/phases/01-foundations-design-system/01-03-PLAN.md", ".planning/phases/01-foundations-design-system/01-03-SUMMARY.md", ".planning/phases/01-foundations-design-system/01-04-PLAN.md", ".planning/phases/01-foundations-design-system/01-04-SUMMARY.md", ".prettierrc", "docs/CONVENTIONS.md", "src/app/[locale]/layout.tsx", "src/app/[locale]/page.tsx", "src/components/grain-overlay.tsx", "src/components/sections/header.tsx", "src/components/sections/navbar-link.tsx", "src/components/sections/navbar.tsx", "src/components/sections/section.tsx", "src/components/ui/logo.tsx", "src/components/ui/number-ticker.tsx", "src/components/ui/text-fill.tsx", "src/globals.css", "src/lib/utils.ts"]
covered_digest: "v3:sha256:45756b971e19bbc2ecb42fca5ca4e5c2e69e6e7c869b77a09600d95b5b278ae0"
behavior_unverified: 1
gaps:
  - truth: "The grain layer sits under the chrome (D-08): the shell range is z-index 1–7, the grain overlay is 60, and the header/dock resolve above it so nav text stays pixel-crisp."
    status: failed
    reason: "The grain overlay is z-60 (verified in the built stylesheet: `z-index:60`), but the header — the phase's only chrome — is still `z-50` (`src/components/sections/header.tsx:17`, confirmed in the built CSS: `z-index:50`; `z-index:70` appears nowhere). The fixed full-viewport grain therefore paints ON TOP of the nav pill, logo and language switcher. This fails plan 01-04's must-have truth #5 and violates plan 01-03's prohibition 'No element may set a z-index above 60 except the chrome (70) … with no ad-hoc value between that range and 60'. `docs/CONVENTIONS.md` (e) publishes the locked stack (chrome 70) that the code contradicts. Independently flagged as CR-02 (critical) in 01-REVIEW.md and corroborated by 01-UI-REVIEW.md."
    artifacts:
      - path: "src/components/sections/header.tsx"
        issue: "Header root is `z-50`; the D-08 contract requires the chrome at 70 so it sits above the z-60 grain."
    missing:
      - "Move the header (chrome) to the locked z-index 70 (or otherwise lift it above z-60), so the grain stays under the chrome as D-08 / CONVENTIONS (e) require."
  - truth: "Every Phase 1 string is 12 ASCII characters or fewer, renders on one non-wrapping line in the mono-tiny role."
    status: partial
    reason: "`[ experiencia ]` is 15 characters (the plan's own SUMMARY acknowledges this cannot hold). The other five placeholders (`[ sobre ]`, `[ skills ]`, `[ projetos ]`, `[ contato ]`, `[ footer ]`) are within the bound. This is a planner-internal inconsistency, not a goal miss: the binding copy contract (01-UI-SPEC § Shell placeholder copy) and plan 01-03 task 2's <action> both fix `[ experiencia ]` verbatim, so the <=12 bound is superseded. The observable intent (one non-wrapping line in the mono-tiny role) holds at the rendered size. Recorded so the drift is not silently reconciled."
    artifacts:
      - path: "src/app/[locale]/page.tsx"
        issue: "Line 31 renders `[ experiencia ]` (15 chars) against the must-have's <=12-char bound."
    missing:
      - "No code change required if the explicit UI-SPEC string is authoritative; otherwise reconcile the must-have's character bound with the binding copy contract."
deferred:
  - truth: "No inline size/weight/tracking/leading declarations in any shell, section or overlay file (plan 01-02 truth #5, part B)."
    addressed_in: "Phase 4"
    evidence: "Phase 4 deliverable: 'Reworked `src/components/sections/hero.tsx` with the three masked flashlight layers…'; D-17 records the hero as 'restyled properly in Phase 4'. `hero.tsx:10-14` still carries one-off `text-4xl sm:text-6xl …` / `leading-tight` values. The phase-authored files (section.tsx, page.tsx, grain-overlay.tsx) return 0 hits for `text-[`/`font-size:`/`font-weight:`/`letter-spacing:`/`line-height:`."
  - truth: "A display heading, an eyebrow, a serif italic accent line and a body paragraph each render at their spec size/weight/letter-spacing from the shared reusable classes (ROADMAP SC2)."
    addressed_in: "Phases 4–6"
    evidence: "D-16 keeps shells to mono placeholder labels only; the sections that consume the display/eyebrow/serif/body roles are Phase 4 (hero + sobre), Phase 5 (skills) and Phase 6 (projects/experience/contact). The reusable classes themselves are delivered and emitted in Phase 1."
behavior_unverified_items:
  - truth: "Each of the 13 type roles renders at its locked size, weight, tracking and leading through its shared utility class."
    test: "Apply `text-hero-display`, `text-eyebrow`, `text-serif-lead` and `text-body` to a specimen element and read the computed font-size/weight/letter-spacing/line-height in the browser."
    expected: "Each role matches its locked clamp/weight/tracking/leading from the UI-SPEC 13-role table (e.g. eyebrow 13px/500/0.08em/1.4)."
    why_human: "All 13 `@utility text-{role}` classes are present and emitted into the built stylesheet (verified by grep of the compiled CSS), but 12 of the 13 have no consumer anywhere in the app — only `text-mono-tiny` is applied (to the placeholders). Presence + emitted CSS is necessary but not sufficient: no rendered output exercises the roles, so 'renders at spec values' cannot be proven by static inspection."
human_verification:
  - test: "Run `npm run dev`, scroll top to bottom, and count the seams where the previous panel is revealed by 56px."
    expected: "6 seams, each showing the −56px overlap and the 56px top-only radius; the panels stack in the spec background order dark, dark, green, dark, cream, green, dark."
    why_human: "The overlap/radius/z-index wiring is verified in source and built CSS, but the visible seam count at true scroll scale is a held-out visual check (ROADMAP SC1)."
  - test: "Apply the 13 type-role classes to specimen text and measure each."
    expected: "Every role renders at its locked size/weight/tracking/leading from the shared class."
    why_human: "See `behavior_unverified_items` — no consumer renders 12 of the 13 roles."
  - test: "Emulate `prefers-color-scheme: light`, reload; then set `theme` to `light` in localStorage and hard-reload."
    expected: "The site stays dark with no light flash on first paint."
    why_human: "The structural halves (server-rendered `dark` class, `enableSystem={false}`, `defaultTheme=\"dark\"`, `suppressHydrationWarning`) are verified in source, but the absence of a flash under an OS-light preference is a browser-only observation (ROADMAP SC4)."
  - test: "With the site running, select text through the grain overlay and click a link beneath it — including over the cream (experiência) panel."
    expected: "Neither the click nor the text selection is intercepted by the overlay."
    why_human: "`pointer-events-none` is present on the overlay, but the pass-through must be confirmed interactively over every surface (ROADMAP SC3)."
  - test: "At a 320px viewport, check every section for horizontal overflow."
    expected: "No shell introduces horizontal overflow and the horizontal gutter clamps to 20px."
    why_human: "Held-out visual UI-state check (plan 01-03 truth #5, marked `verification: backstop`; 01-UI-SPEC 'overflow → backstop')."
  - test: "Run `npx shadcn@latest add <primitive>` against the repo."
    expected: "The CLI resolves cleanly against the untouched `components.json`."
    why_human: "Requires the shadcn CLI/registry over the network; the local config is verified valid and registry-free but the CLI run itself is not reproducible offline (ROADMAP SC7)."
  - test: "Commit a deliberate type error through `git commit`."
    expected: "The husky pre-commit hook refuses the commit (non-zero exit)."
    why_human: "The hook is wired and the commands are verified to pass on the real tree; that the hook actively blocks a broken tree is the behavioural half the plan recorded as a manual check (ROADMAP SC6)."
  - test: "Load the page and compare the grain texture to the previously flat black scrim."
    expected: "The texture is visibly different (real film-grain noise, not a flat scrim)."
    why_human: "The rebuild changing the texture is the intended fix; the visual result is not grep-observable."
---

# Phase 1: Foundations & Design System Verification Report

**Phase Goal:** The page renders as the editorial stacked-panel document — every design token mapped to an existing CSS variable, the full type scale available as reusable classes, grain over the top, dark-only at runtime.
**Verified:** 2026-10-15T23:59:43Z
**Status:** gaps_found
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #   | Truth   | Status     | Evidence       |
| --- | ------- | ---------- | -------------- |
| 1   | Seven stacked panels in spec order; one primitive owns the −56px pull-up, the 56px top-only radius, the per-shell surface and z-index 1–7 (pull-up applies to shells 2–7 only) | ✓ VERIFIED | `SHELLS` holds the 7 entries in spec order with surfaces `dark,dark,green,dark,cream,green,dark`; `section.tsx:41-49` composes `mt-[var(--section-overlap)]` + `rounded-t-[var(--radius-section-top)]` for non-first shells and `min-h-[max(var(--hero-min-height),100svh)]` for shell 1. Built CSS contains `margin-top:var(--section-overlap)`, `border-top-left-radius:var(--radius-section-top)`, `min-height:max(var(--hero-min-height),100svh)`, `min-height:100svh`. `page.tsx` composes exactly 7 `<Section>` in order. |
| 2   | The full 13-role type scale exists as reusable, safelisted utilities whose names match `TYPE_ROLES` byte-for-byte | ✓ VERIFIED | 13 top-level `@utility text-{role}` blocks + a 13-name `@source inline(...)` safelist in `globals.css`; all 13 emit into the built CSS (`text-{role}{` = 1 each, each body reads `var(--type-{role}-size)`). Cross-plan contract check printed `role-contract-ok` (TS `TYPE_ROLES` == CSS safelist, 13 each). |
| 3   | Each of the 13 roles renders at its locked size/weight/tracking/leading through its shared class (no inline typography in phase files) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | The classes are present and emitted, but only `text-mono-tiny` has a consumer — no rendered output exercises the other 12. See `behavior_unverified_items` / Human Verification. |
| 4   | Every design token maps to a CSS variable: the 4 derived mockup literals are byte-identical, declared in both `:root` and `.dark`, mapped in `@theme inline`; no 5th colour; zero dangling theme references | ✓ VERIFIED | Derived literals match the spec exactly (`oklch(0.86 0.03 102)`, `oklch(0.3 0.01 56)`, `oklch(36% 0.07 157.6)`, `oklch(0.4 0.01 56)`), 2 declarations each (both blocks), each mapped to `--color-*`. Scripted check: 38 `--color-*` theme entries, **0 dangling** references. `--photo-placeholder` count = 0. |
| 5   | A single grain overlay covers the viewport above every shell, is mounted once, is static, carries the spec turbulence params, and never intercepts input | ✓ VERIFIED | `grain-overlay.tsx` is a server component (no `'use client'`) with `pointer-events-none fixed inset-0 z-60 h-full w-full opacity-15`, `feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"` + `feColorMatrix type="saturate" values="0"`; no animate/keyframes/will-change. Exactly one `<GrainOverlay />` in `layout.tsx`. Built CSS: `z-index:60`, `pointer-events:none`, `opacity:.15`. |
| 6   | The grain layer sits **under** the chrome — the header resolves above z-60 so nav text stays crisp (D-08) | ✗ FAILED | Header is `z-50` (`header.tsx:17`); grain is `z-60`. Built CSS shows `z-index:50` and `z-index:60` and **no** `z-index:70`. The fixed grain paints over the nav pill/logo/switcher. See Gaps. |
| 7   | Dark-only at runtime: server-rendered `dark` class + `enableSystem={false}` + `defaultTheme="dark"`, exactly one provider mount, zero `setTheme` call sites | ✓ VERIFIED | `layout.tsx:81` `<html lang={locale} className="dark" suppressHydrationWarning>`; provider props at `:83-88`; one `ThemeProvider` mount. `grep setTheme\|ThemeToggle\|theme-toggle src/` = 0 (only a read-only `useTheme` in the pre-existing shadcn `sonner.tsx`). |
| 8   | No theme toggle anywhere in the UI; the site stays dark even when the OS prefers light | ✓ VERIFIED | No toggle/setter exists in `src/`. The structural guarantee is in place; the OS-light observation is routed to human verification. |
| 9   | `cn` is the single, type-role-aware class-merge helper; the duplicate `cc` module is deleted and unreferenced | ✓ VERIFIED | `src/lib/utils.ts` uses `extendTailwindMerge({ extend: { classGroups: { 'font-size': [{ text: [...TYPE_ROLES] }] } } })`. `sys/libs/classes-combine.ts` absent (`src/libs` does not exist); `grep classes-combine src/ .prettierrc` = 0. `.prettierrc` `tailwindFunctions` lists `cn`, no `cc`. |
| 10  | `tsc --noEmit` and `next lint` are green; no explicit `any`; the husky pre-commit hook runs both | ✓ VERIFIED | Ran both: `tsc --noEmit` exit 0; `next lint` "No ESLint warnings or errors". `grep ': any' src/` = 0 hits. `.husky/pre-commit` runs `npx next lint --fix` + `npx tsc --noEmit`; `core.hooksPath=.husky/_` (husky active). |
| 11  | Every Phase-1 placeholder string is ≤12 ASCII characters and renders on one non-wrapping line in the mono-tiny role | ✗ FAILED | `[ experiencia ]` is 15 chars (`page.tsx:31`). The other five placeholders are within the bound. Superseded by the binding UI-SPEC string — recorded as a gap for visibility (see Gaps). |
| 12  | `components.json` stays registry-free and valid so the shadcn CLI still resolves; the shell follows the shadcn component convention | ✓ VERIFIED | `components.json` parses, `registries: {}`, aliases intact, `css: src/globals.css`; no file was added under `src/components/ui/`. `Section` composes `className` last through `cn`. (CLI run itself → human.) |
| 13  | At 320px no shell introduces horizontal overflow and `--gutter` clamps to 20px | ? UNCERTAIN | Held-out backstop visual check (plan 01-03 truth #5). Static evidence: `--gutter: clamp(20px, 5vw, 80px)` exists and no shell uses `overflow-hidden` as the fix; the rendered behaviour is not grep-observable. |

**Score:** 9/13 truths verified (1 present, behavior-unverified; 2 failed; 1 uncertain)

### Deferred Items

Items not yet met but explicitly addressed in later milestone phases.

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | `hero.tsx` inline typography (`text-4xl sm:text-6xl …`, `leading-tight`) violates "no inline size/weight/tracking/leading in any section file" | Phase 4 | Phase 4 deliverable: "Reworked `src/components/sections/hero.tsx`…"; D-17: hero "restyled properly in Phase 4". |
| 2 | Display / eyebrow / serif-accent / body roles render at spec values (ROADMAP SC2) | Phases 4–6 | D-16 keeps shells to mono placeholders; the consuming sections are hero+sobre (P4), skills (P5), projects/experience/contact (P6). |

### Required Artifacts

| Artifact | Expected    | Status | Details |
| -------- | ----------- | ------ | ------- |
| `src/globals.css` | token surface: 4 derived colours, 6 radii, 3 shadows, 11 rhythm vars, 13 type-role token sets + 13 `@utility` classes + safelist, 3 deletions | ✓ VERIFIED | All present; `fonts.googleapis.com` = 0, `body::before` = 0, self-referential `--font-sans` = 0 in source and built CSS. |
| `src/lib/utils.ts` | canonical type-role-aware `cn` + `TYPE_ROLES` | ✓ VERIFIED | `extendTailwindMerge` additive merge; 13 role names. |
| `src/libs/classes-combine.ts` | retired/deleted | ✓ VERIFIED | `src/libs/` does not exist; 0 references. |
| `.prettierrc` | `tailwindFunctions` includes `cn` | ✓ VERIFIED | Line 9 lists `cn, clsx, twMerge, cva`. |
| `src/components/sections/section.tsx` | `Section` + `SURFACES` + `SHELLS`, seam single source of truth | ✓ VERIFIED | Exported `Section`; both tables `as const`; no overflow-clipping utility. |
| `src/app/[locale]/page.tsx` | 7-shell document + footer landmark | ✓ VERIFIED | 7 `<Section>`; 5 placeholder `<h2>`; `<footer>` with aria-hidden `<p>`; 0 typographic literals. |
| `src/components/grain-overlay.tsx` | one self-contained server grain overlay | ✓ VERIFIED | Both filter halves in one component; spec params; static; pointer-events-none. |
| `src/app/[locale]/layout.tsx` | server-rendered dark class, provider pinned dark, single overlay mount | ✓ VERIFIED | All three settings present; one `<GrainOverlay />`. |
| `src/components/ui/noise-filter.tsx` | retired/deleted | ✓ VERIFIED | Absent; 0 references under `src/`. |
| `docs/CONVENTIONS.md` | inherited working standard incl. verification-integrity pairing rule | ✓ VERIFIED | Sections (a)–(f) present; contains `components.json`, `data-slot`, `tsc --noEmit`, `source-file assertion`. |

### Key Link Verification

| From | To  | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `TYPE_ROLES` (`src/lib/utils.ts`) | `@utility text-{role}` suffixes + safelist (`src/globals.css`) | byte-identical 13-name contract | ✓ WIRED | `role-contract-ok` (13 names, each once, both sides sorted-equal). |
| `src/components/sections/section.tsx` | `globals.css` (`--section-overlap`, `--radius-section-top`, `--hero-min-height`) | arbitrary-value brackets | ✓ WIRED | Source tokens present; compiled declarations verified in built CSS. |
| `src/app/[locale]/layout.tsx` | `src/components/grain-overlay.tsx` | single mount at the app root | ✓ WIRED | Exactly one `<GrainOverlay />`; imported once. |
| `src/app/[locale]/layout.tsx` (`<html className="dark">`) | `globals.css` (`.dark` token set) | server-rendered class selects the dark set on first paint | ✓ WIRED | `<html className="dark">` present; `.dark` block intact. |
| `src/components/sections/section.tsx` (`data-bg`) | Phase 7 dock theme / Phase 8 cursor inversion | closed union attribute | ✓ WIRED | `data-bg`/`data-index` rendered on all 7 shells, selected via literal `SURFACES[...]` lookup (never interpolated). |
| `src/lib/utils.ts` (`cn`) | shell/placeholder markup | 13 role names registered in the `font-size` class group | ✓ WIRED | `cn('text-mono-tiny','text-muted-foreground')` keeps both (probe + class group verified). |

### Data-Flow Trace (Level 4)

Not applicable — Phase 1 renders no dynamic data. The only rendered content is static placeholder labels and the existing hero (which reads next-intl messages, unchanged this phase). No fetch/query/store feeds any Phase-1 artifact.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Type check green | `npx tsc --noEmit` | exit 0 | ✓ PASS |
| Lint green | `npx next lint` | "No ESLint warnings or errors" | ✓ PASS |
| Production build green | `npm run build` | "✓ Compiled successfully", 8/8 static pages | ✓ PASS |
| 13 role utilities emit | grep built CSS for `.text-{role}{` + `var(--type-{role}-size)` | 13/13 present | ✓ PASS |
| Role-name contract | node compare `TYPE_ROLES` ↔ `@source inline(...)` | `role-contract-ok` | ✓ PASS |
| No dangling theme refs | node: every `--color-*` → var declared in `:root` + `.dark` | 38 entries, 0 dangling | ✓ PASS |
| Grain z + pointer events | grep built CSS for `z-index:60`, `pointer-events:none`, `opacity:.15` | all present | ✓ PASS |
| Chrome z-index | grep built CSS for `z-index:70` | **absent** (`z-index:50` present) | ✗ FAIL |
| No `any` | `grep -rn ': any' src/` | 0 hits | ✓ PASS |

### Probe Execution

Step 7c: SKIPPED — no `scripts/*/tests/probe-*.sh` exist and no probe is declared in the plan/summary files. The phase's own `<verify>` commands are grep/tsc/lint/build assertions, run above.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| FOUND-01 | 01-02 | Every design token maps to a declared CSS variable; 4 mockup-only values to named vars holding exact literals; no new palette colours | ✓ SATISFIED | 4 derived vars byte-identical in `:root`+`.dark`, mapped in `@theme inline`; no 5th colour; 8 base colours untouched. |
| FOUND-02 | 01-02 | Full type scale implemented as reusable classes | ✓ SATISFIED | 13 `@utility text-{role}` classes + safelist; all emitted. (Rendering at spec → human.) |
| FOUND-03 | 01-03 | 7 stacked sections with −56px overlap, 56px top radius, per-section z-index | ✓ SATISFIED | `Section` primitive + 7-shell page; compiled declarations verified. (6-seam visual → human.) |
| FOUND-04 | 01-04 | Grain overlay mounted once at the app root (feTurbulence, opacity 0.15, z-60, pointer-events:none) | ✓ SATISFIED | Verified in source + built CSS + single mount. |
| FOUND-05 | 01-04 | Dark-only at runtime — provider forced dark, no theme toggle | ✓ SATISFIED | Server `dark` class + `enableSystem={false}` + `defaultTheme="dark"`; no toggle/setter. (OS-light → human.) |
| QUALITY-01 | 01-01, 01-03, 01-04 | New primitives follow the shadcn convention and `components.json` stays valid for the CLI | ✓ SATISFIED | Single `cn` helper; `components.json` registry-free/valid; no new `src/components/ui/` file. (CLI resolution → human; `Section` lacks `data-slot` — see Anti-Patterns/IN-01.) |
| QUALITY-03 | 01-01, 01-02, 01-03, 01-04 | Strict TypeScript, no `any`, no magic numbers; `next lint` + `tsc --noEmit` green | ✓ SATISFIED | tsc/lint green; 0 `any`; phase-authored files free of typographic literals; `--section-overlap`, radii, shadows, rhythm are named vars. (Pre-existing `hero.tsx` magic numbers → deferred Phase 4.) |

**Coverage:** all 7 phase-1 requirement IDs appear in PLAN frontmatter and all 7 are accounted for. REQUIREMENTS.md maps exactly FOUND-01..05, QUALITY-01, QUALITY-03 to Phase 1 — **no orphaned requirements**.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `src/components/sections/header.tsx` | 17 | `z-50` between the shell range and 60 (contract violation) | ⚠️ Warning (blocking truth #6) | Grain paints over the chrome — see Gaps / CR-02. |
| `src/app/[locale]/page.tsx` | 20, 35 | `text-muted-foreground` on the green shells (skills, contato) — 2.03:1, prohibited by `docs/CONVENTIONS.md` (b) | ⚠️ Warning | Phase-authored markup contradicts the phase's own published rule and the UI-SPEC's contrast table (CR-01). The placeholders are throwaway stubs replaced in Phases 5–6, so no Phase-1 must-have truth is falsified; fix is to inherit the surface token. |
| `src/components/sections/section.tsx` | 37-50 | No `data-slot` and no rest-props spread on the shell root | ℹ️ Info | `CONVENTIONS.md` (a) requires `data-slot`; also prevents later phases passing `aria-labelledby` (IN-01). |
| `src/globals.css` | 138-167, 288-293 | Mixed tab/space indentation (`prettier --check` fails; `lint-staged` glob excludes `.css`) | ℹ️ Info | Cosmetic; the declared pre-commit gate cannot catch a `.css` drift (IN-09). |
| `src/sections/entrance-screen.tsx` | 103,113,119 | `z-[999]` above the chrome/grain | ℹ️ Info | Pre-existing loading screen, untouched this phase; not a Phase-1 artifact, noted for the z-index contract. |

No unreferenced `TBD`/`FIXME`/`XXX` debt markers exist in any Phase-1 file (grep = 0), so the debt-marker gate does not fire.

### Human Verification Required

#### 1. The six −56px seams at true scroll scale

**Test:** Run `npm run dev`, scroll the full page, and count where the previous panel is revealed by 56px.
**Expected:** 6 seams, each with the 56px top-only radius; backgrounds in the order dark, dark, green, dark, cream, green, dark.
**Why human:** ROADMAP SC1 is a held-out visual check; source + built CSS confirm the wiring but not the rendered seam count.

#### 2. The 13 type roles render at their locked values

**Test:** Apply `text-hero-display`, `text-eyebrow`, `text-serif-lead`, `text-body` (etc.) to specimen text and read the computed styles.
**Expected:** Each matches its UI-SPEC size/weight/tracking/leading.
**Why human:** 12 of 13 roles have no consumer yet (see `behavior_unverified_items`).

#### 3. Dark survives a light OS preference

**Test:** Emulate `prefers-color-scheme: light` and reload; then set `theme=light` in storage and hard-reload.
**Expected:** The site stays dark with no first-paint flash.
**Why human:** ROADMAP SC4; the structural halves are verified but the flash absence is browser-only.

#### 4. Grain never intercepts click or selection (incl. over cream)

**Test:** Click a link and drag-select text through the overlay over the cream panel.
**Expected:** Neither is intercepted.
**Why human:** ROADMAP SC3; `pointer-events-none` is present but pass-through is interactive.

#### 5. 320px horizontal overflow

**Test:** Set the viewport to 320px and inspect every section.
**Expected:** No horizontal overflow; gutter clamps to 20px.
**Why human:** Backstop visual check; not grep-observable.

#### 6. shadcn CLI still resolves

**Test:** `npx shadcn@latest add <primitive>`.
**Expected:** Resolves cleanly against `components.json`.
**Why human:** ROADMAP SC7; needs the CLI/registry over the network.

#### 7. Husky refuses a broken commit

**Test:** Commit a deliberate type error.
**Expected:** The pre-commit hook exits non-zero and blocks the commit.
**Why human:** ROADMAP SC6; the hook is wired and both commands pass, but the blocking behaviour is the manual half.

#### 8. Grain texture visibly changed

**Test:** Load the page and compare the grain to the old flat black scrim.
**Expected:** Real film-grain noise, visibly different.
**Why human:** The texture change is the intended fix; not grep-observable.

### Gaps Summary

The foundation is largely delivered and verified: the token surface is complete and self-consistent (4 derived mockup colours byte-identical in both token sets, no fifth colour, zero dangling `--color-*` references), all 13 type roles exist as safelisted reusable utilities whose names match `TYPE_ROLES` byte-for-byte, the `Section` primitive single-sources the −56px pull-up / 56px top radius / per-shell surface + z-index across 7 shells in spec order, the grain overlay is one static server-rendered mount with the spec's verbatim turbulence parameters and `pointer-events-none`, dark is pinned on both halves with no authorable escape, `cn` is the single type-role-aware merge helper, and `tsc --noEmit` + `next lint` are green with no explicit `any`.

**One must-have fails and blocks the goal.** The phase's own D-08 contract — "grain over the top, under the chrome" — does not hold: the grain is `z-60` but the header (the phase's only chrome) is still `z-50`, so the grain paints **on top of** the nav. This falsifies plan 01-04's must-have truth #5 and violates plan 01-03's prohibition against any ad-hoc z-index between the shell range and 60, and it directly contradicts the locked stack the phase published in `docs/CONVENTIONS.md` (e). It is CR-02 in `01-REVIEW.md`. The fix is a one-line lift of the chrome to the locked `z-70`.

A second, non-blocking gap is recorded for visibility: `[ experiencia ]` (15 chars) exceeds plan 01-03's ≤12-character must-have bound. The plan's own SUMMARY acknowledges this, and the binding UI-SPEC copy contract fixes the string verbatim, so this is a planner-internal inconsistency rather than a goal miss — no code change is required unless the character bound is meant to be authoritative.

The remaining coverage question — SC2's "each role renders at its spec size" — is not observable in Phase 1 because only `text-mono-tiny` has a consumer; it is recorded as a behaviour-unverified truth routed to human verification, with the underlying rendering work deferred to Phases 4–6 by design (D-16/D-17).

---

_Verified: 2026-10-15T23:59:43Z_
_Verifier: the agent (gsd-verifier)_
