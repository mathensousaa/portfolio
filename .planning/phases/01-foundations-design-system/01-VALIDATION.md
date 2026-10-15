---
phase: "1"
slug: "foundations-design-system"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false)
status: draft
nyquist_compliant: false
wave_0_complete: false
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
| _populated by the planner — every Phase 1 task maps to FOUND-01..05 / QUALITY-01 / QUALITY-03_ | | | | | | | | | ⬜ pending |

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

- [ ] Built-CSS path discovery helper — the stylesheet filename under `.next/static/css/` is content-hashed, so the FOUND-02 grep must glob (`find .next -name "*.css"`) rather than hard-code a name
- [ ] A single assertion script covering FOUND-01/02/03/04/05 + the QUALITY-03 literal checks (a `scripts/verify-phase-1.sh` or inline `<verify>` `grep`/`node -e` blocks are both acceptable)
- [ ] **Pair every built-stylesheet assertion with a source-file assertion** — `.planning/**` is inside Tailwind's auto-detected source set (the default extension glob includes `md`), so the prose in these planning documents already compiles arbitrary-value utilities such as `mt-[var(--section-overlap)]` and `min-h-[max(var(--hero-min-height),100svh)]` into the built stylesheet. A built-CSS grep alone therefore cannot show that a class came from the file the plan mandates; assert the class token in that file too. (This does not affect the FOUND-02 role assertions: a candidate produces a rule only where a matching `@utility` is declared, so `text-<role>` still requires plan 01-02's work.)
- [ ] **Do NOT install a test framework** — explicitly out of scope; it would breach the no-install posture that keeps the Package Legitimacy Audit trivially clean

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

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
