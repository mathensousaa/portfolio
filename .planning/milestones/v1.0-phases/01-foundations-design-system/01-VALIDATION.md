---
phase: "1"
slug: "foundations-design-system"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false)
status: validated
# PARTIAL: every requirement ID has a green automated (static/built-CSS) assertion, but 4
# requirement behaviors are visual/interaction facts no grep can reach — see Manual-Only
# Verifications. Per the template's lifecycle comment, validated + false == PARTIAL (#2117).
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-15"
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Derived from `01-RESEARCH.md` § Validation Architecture. This phase installs **no test framework** —
> every assertion is static (source grep / built-CSS grep) or a manual browser check.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | none installed — verification runs on the existing toolchain (`next lint`, `tsc --noEmit`, `next build`, `grep` over the built stylesheet) |
| **Config file** | `eslint.config.mjs`, `tsconfig.json`, `postcss.config.mjs`, `.husky/pre-commit` |
| **Quick run command** | `npx tsc --noEmit && npx next lint` |
| **Full suite command** | `npm run build && npx tsc --noEmit && npx next lint` then the built-CSS greps |
| **Estimated runtime** | ~30–60 seconds (build dominated) |

---

## Sampling Rate

- **After every task commit:** Run `npx tsc --noEmit && npx next lint` (mirrors `.husky/pre-commit`, so a green local run predicts a green hook)
- **After every plan wave:** Run `npm run build && npx tsc --noEmit && npx next lint` plus the built-CSS grep set
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01-T1 | 01-01 | 1 | QUALITY-01, QUALITY-03 | — | N/A | static (probe + compile) | role+colour probe on the post-fix `cn` (prints `cn-ok`); `npx tsc --noEmit` | ✅ | ✅ green |
| 01-01-T2 | 01-01 | 1 | QUALITY-01, QUALITY-03 | — | N/A | static (grep + compile) | `grep -rn "libs/classes-combine" src/` == 0; `npx tsc --noEmit && npx next lint` | ✅ | ✅ green |
| 01-02-T1 | 01-02 | 1 | FOUND-01, FOUND-02 | — | N/A | static (built CSS) | built-CSS grep `.text-hero-display{` == 1 and body references `var(--type-hero-display-size)`; `--nav-pill-surface` 2× | ✅ | ✅ green |
| 01-02-T2 | 01-02 | 1 | FOUND-02 | — | N/A | static (built CSS) | for each of the 13 roles `grep -c "\.text-<role>{" <built css>` == 1 | ✅ | ✅ green |
| 01-02-T3 | 01-02 | 1 | FOUND-01, FOUND-02, QUALITY-03 | — | N/A | static (compile + build) | `npm run build && npx tsc --noEmit && npx next lint`; `--photo-placeholder` 0× | ✅ | ✅ green |
| 01-03-T1 | 01-03 | 2 | FOUND-03, QUALITY-01 | — | N/A | static (built CSS + source pair) | `npm run build`; `margin-top:var(--section-overlap)` + `border-top-left-radius:var(--radius-section-top)` present in the built CSS **and** their class tokens asserted in `src/components/sections/section.tsx` | ✅ | ✅ green |
| 01-03-T2 | 01-03 | 2 | FOUND-03, QUALITY-03 | — | N/A | static (grep) | `grep -c "<Section" "src/app/[locale]/page.tsx"` == 7; `grep -rnE "text-\[|font-size:\|font-weight:\|letter-spacing:\|line-height:"` on the two task files → 0 hits | ✅ | ✅ green |
| 01-04-T1 | 01-04 | 3 | FOUND-04 | — | `pointer-events-none` on the fixed full-viewport overlay keeps every click/selection reachable beneath it | static (build + grep) | `npm run build`; `grep -c "<GrainOverlay" "src/app/[locale]/layout.tsx"` == 1; `baseFrequency="0.6"` → 0 hits; `grep -c "noiseFilter" src/components/ui/` == 0 | ✅ | ✅ green |
| 01-04-T2 | 01-04 | 3 | FOUND-05 | — | N/A | static (grep) | `grep -c "enableSystem={false}"` == 1; `defaultTheme="dark"` == 1; `className="dark"` == 1; `setTheme\|ThemeToggle\|theme-toggle` → 0 hits | ✅ | ✅ green |
| 01-04-T3 | 01-04 | 3 | FOUND-01, FOUND-02, FOUND-03, FOUND-04, FOUND-05, QUALITY-01, QUALITY-03 | — | N/A | static (phase gate) | `npm run build && npx tsc --noEmit && npx next lint`; role-contract-ok (13 `TYPE_ROLES` == 13 safelist names); `components.json` resolves; `grep -rn ": any" src/` → 0 | ✅ | ✅ green |
| 01-05-T1 | 01-05 | 4 | FOUND-04, QUALITY-03 | — | chrome stays above the grain: header at locked `z-70`, grain overlay at `z-60`, nothing between the shell range (1–7) and 60 | static (source + built CSS) | `grep -c "z-70" src/components/sections/header.tsx` == 1; built CSS `z-index:70` == 1 AND `z-index:60` == 1 (verified 2026-10-16) | ✅ | ✅ green |
| 01-05-T2 | 01-05 | 4 | FOUND-01, QUALITY-03 | — | green-shell placeholders resolve on the green surface's own text token (5.03:1), never the prohibited dark-only muted token (2.03:1) | static (grep) | `skills`/`contato` headings in `src/app/[locale]/page.tsx` carry `text-mono-tiny text-tertiary-foreground` == 2; 5 placeholder strings byte-identical; `text-muted-foreground` on green shells → 0 | ✅ | ✅ green |
| 01-05-T3 | 01-05 | 4 | FOUND-03, QUALITY-03 | — | N/A | static (grep) | `NavBarLink` imports `Link` from `@/i18n/navigation` == 1; raw `next/link` imports in `src/` == 1 (`hero.tsx`, external URLs only); `01-05-RECONCILIATION.md` exists | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Requirement → assertion map (from RESEARCH.md § Validation Architecture):

| Req ID | Behavior | Test Type | Automated check |
|--------|----------|-----------|-----------------|
| FOUND-01 | 8 base spec colours in `.dark`; exactly 4 derived vars in `:root` + `.dark`; no 5th; each `--color-*` mapped in `@theme inline` | static (grep) | `--nav-pill-surface`, `--nav-idle-text`, `--green-deep`, `--muted-on-cream` appear 2× each; `--photo-placeholder` 0×; `--color-nav-pill-surface` etc. present |
| FOUND-02 | all 13 role classes emit as real utilities with resolved size/weight/tracking/leading | static (built CSS) | for each of the 13 names `grep -c "\.text-<role>{" <built css>` == 1 (the built stylesheet is minified — no space before the brace, so a `<role> {` pattern matches 0) and the rule body references `var(--type-<role>-size)` |
| FOUND-02 | no section/shell file writes typographic literals | static (grep) | `grep -rnE "text-\[|font-size:|font-weight:|letter-spacing:|line-height:" src/components/sections/section.tsx "src/app/[locale]/page.tsx"` → 0 hits (this is plan 01-03 task 2's executable scope, verbatim; no task asserts the same literals for `src/components/grain-overlay.tsx`) |
| FOUND-03 | 7 shells in order; non-first shells get `mt: var(--section-overlap)` + top-only radius `var(--radius-section-top)`; z-index 1..7 | static (grep) | `grep -c "<Section" src/app/[locale]/page.tsx` == 7 |
| FOUND-04 | `GrainOverlay` mounted once; filter chain verbatim (`baseFrequency 0.8`); `z-60`; `pointer-events: none`; static | static (grep) | `grep -c "<GrainOverlay" src/app/[locale]/layout.tsx` == 1; `baseFrequency="0.6"` → 0 hits; `grep -c "noiseFilter" src/components/ui/` == 0 |
| FOUND-05 | `enableSystem={false}` + `defaultTheme="dark"` + server-rendered `html.dark`; no `setTheme`; no toggle | static (grep) | `grep -c "enableSystem={false}"` == 1; `setTheme\|ThemeToggle\|theme-toggle` → 0 hits |
| QUALITY-01 | `components.json` valid; no new file under `src/components/ui/` | static (grep) | `git status --short src/components/ui` zero additions; `npx shadcn@latest info` resolves |
| QUALITY-03 | `tsc --noEmit` green; `next lint` green; no `any`; no magic numbers | static | `npx tsc --noEmit && npx next lint`; `grep -rn ": any" src/` → 0 hits; `grep -rn "mt-\[-\|rounded-\[56\|z-\[9999" src/` → 0 hits |

---

## Wave 0 Requirements

- [x] Built-CSS path discovery helper — the stylesheet filename under `.next/static/css/` is content-hashed, so the FOUND-02 grep must glob (`find .next -name "*.css"`) rather than hard-code a name
- [x] A single assertion script covering FOUND-01/02/03/04/05 + the QUALITY-03 literal checks (a `scripts/verify-phase-1.sh` or inline `<verify>` `grep`/`node -e` blocks are both acceptable) — delivered as the inline `<verify><automated>` blocks on all 10 tasks; plan 01-04 task 3 additionally runs the cross-plan role-contract assertion
- [x] **Pair every built-stylesheet assertion with a source-file assertion** — `.planning/**` is inside Tailwind's auto-detected source set (the default extension glob includes `md`), so the prose in these planning documents already compiles arbitrary-value utilities such as `mt-[var(--section-overlap)]` and `min-h-[max(var(--hero-min-height),100svh)]` into the built stylesheet. A built-CSS grep alone therefore cannot show that a class came from the file the plan mandates; assert the class token in that file too. (This does not affect the FOUND-02 role assertions: a candidate produces a rule only where a matching `@utility` is declared, so `text-<role>` still requires plan 01-02's work.)
- [x] **Do NOT install a test framework** — explicitly out of scope; it would breach the no-install posture that keeps the Package Legitimacy Audit trivially clean

*No `tests/conftest.py` analogue, no shared fixtures, no framework install.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| The overlap is visible at every one of the 6 seams at true scroll scale | FOUND-03 | Visual proof of the −56px pull-up cannot be asserted by grep | `npm run dev`; scroll top→bottom; count 6 seams where the previous panel is revealed by 56px |
| The grain overlay never intercepts a click or a text selection across the full scroll | FOUND-04 | Pointer/selection behavior is a runtime interaction fact | select text through the overlay; click a link beneath it; repeat over the cream section |
| The site stays dark when the OS prefers light, and with a stale `theme=light` in localStorage | FOUND-05 | Requires OS emulation + a returning-visitor state | DevTools → emulate `prefers-color-scheme: light` → reload; then `localStorage.setItem('theme','light')` → hard reload. If it flashes light, apply `forcedTheme="dark"` (Open Question 1) |
| The pre-commit hook actually refuses a breaking commit | QUALITY-03 | Filesystem/git hook behavior | `git commit` with a deliberate type error; confirm `.husky/pre-commit` blocks it (ROADMAP criterion 6) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter — **not set: PARTIAL by design.** All 7
      requirement IDs have a green automated assertion, but 4 requirement *behaviors* (the 6 visible
      seams, overlay pointer/selection passthrough, dark under OS-light with a stale `theme`, and the
      hook refusing a deliberate type error) are visual/interaction facts with no automated verdict.
      They are listed under Manual-Only Verifications and are closed by `/gsd-verify-work 1`.

**Approval:** validated 2026-10-15 (PARTIAL — automated coverage complete, 4 behaviors manual-only)

---

## Validation Audit

<!-- appended by /gsd-validate-phase (verify:post step hook, cap: nyquist). The
     `verification.append-audit` verb does not exist in gsd-tools 1.16.0 (only
     `verification status`), so this block is written directly. -->

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
| Manual-only | 4 |
| Tasks audited | 10 |
| Requirements with an automated assertion | 7 / 7 |

**Audit trail:**

- 2026-10-15 — State A (existing `VALIDATION.md`, `status: draft`). Audited all 10 tasks across
  01-01…01-04 and all 7 requirement IDs (FOUND-01..05, QUALITY-01, QUALITY-03). Every task carries
  an `<automated>` verify block and every one exited green on the committed tree.
- No automatable gaps found → the nyquist auditor was **not** spawned (Step 3 "no gaps" rule).
- The Per-Task Verification Map was populated from the four PLAN + four SUMMARY files; each
  built-stylesheet assertion is paired with a source-file assertion per the Wave 0 rule (the
  `.planning/**` prose is inside Tailwind's source set, so a built-CSS grep alone proves only that
  *some* candidate emitted the class).
- Independent orchestrator re-runs at each wave close (`npx tsc --noEmit`, `npm run lint`,
  `npm run build`) all exited 0.
- Residue: the 4 Manual-Only behaviors above have no automated verdict by construction (no test
  framework in the repo — installing one is explicitly out of scope). They are closed by
  `/gsd-verify-work 1`.
- 2026-10-16 — Gap-closure plan **01-05** (3 tasks) mapped. | Gaps found: 3 | Resolved: 3 |
  Escalated: 0 |. Each task's static assertion was re-run green on the committed tree
  (`z-70`/`z-index:70`/`z-index:60` source+built-CSS pair; `text-tertiary-foreground` green-shell
  pair with byte-identical placeholders; `@/i18n/navigation` locale-aware `Link` with exactly one
  raw `next/link` left for external URLs) before the rows were recorded — same convention as the
  2026-10-15 pass, so the nyquist auditor was again not spawned (no automatable gap needs test
  generation in a framework-less repo). `nyquist_compliant` remains `false`: the same 4
  Manual-Only behaviors stand, and 01-05's must-have truth #5 deliberately records the
  `[ experiencia ]` bound reconciliation as an artifact rather than asserting rendered
  single-line behavior at Phase 1 scale.
