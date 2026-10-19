---
phase: "1"
slug: "foundations-design-system"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-15"
---

# Phase 1 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Register authored at plan time (all five PLAN files carry a parseable `<threat_model>` block —
> 01-05's T-1-09…T-1-11 were folded into this register on the 2026-10-16 re-audit), so each run
> verifies that every mitigation exists — it does not retroactively scan for new threats.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| npm registry → `node_modules` | The only path by which third-party code enters the build. | Third-party package code |
| `components.json` registries → `npx shadcn` CLI | A declared registry would let the CLI pull unaudited CSS/JSX into the design system. | Registry-fetched component source |
| third-party font CDN → page load | The duplicate Google Fonts `@import` was the one outbound third-party origin reachable from the phase's stylesheet. | Font files + referrer |
| stylesheet text → the browser's CSS parser | Token values are hand-authored text; no runtime value is interpolated into the stylesheet. | CSS declarations |
| component prop → shell attribute | `index` and the derived surface name cross from typed props into DOM attributes. | `data-bg` / `data-index` / z-index |
| `data-bg` attribute → consuming phase | Phase 7's dock theme and Phase 8's cursor inversion read this attribute. | Surface name |
| stacked panel → pointer input | Overlapping full-width panels stack above one another; the topmost element receives every click in its box. | Pointer/selection events |
| full-viewport overlay → page input | The grain overlay spans the entire viewport above all content. | Pointer/selection events |
| runtime theme state → rendered token set | The provider mutates the document class after hydration. | Theme selection |
| pre-commit hook → the repository history | A bypassable or absent hook lets a type/lint-breaking tree enter history. | Committed source |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-1-01 | Tampering | `src/lib/utils.ts` (`cn`) and its dependency surface | medium | mitigate | Zero new dependencies — the merge config is an object on the already-installed `tailwind-merge@3.3.1`; the plan deletes a duplicate helper instead of adding a library. **Verified:** `git log e15b5c0..HEAD -- package.json package-lock.json` → 0 commits. | closed |
| T-1-02 | Tampering | `.prettierrc` `tailwindFunctions` | low | accept | Cosmetic only (class-order sorting), no code-execution or data path; `tsc`/`lint` still gate behaviour. **Verified:** `.prettierrc` `tailwindFunctions` retargeted `cc` → `cn` in 01-01. | closed |
| T-1-03 | Information Disclosure | `src/globals.css` Google Fonts `@import` | medium | mitigate | Delete the `@import` (D-18) — a duplicate render-blocking request to a third-party origin per page load, exposing it as a referrer; `next/font/google` already self-hosts the same families. **Verified:** `grep -c "fonts.googleapis.com" src/globals.css` → `0`. | closed |
| T-1-04 | Tampering | `@theme inline` / `@utility` block gaining an out-of-repo value | medium | mitigate | The token layer stays hand-authored in one tracked stylesheet; no package installed, no third-party stylesheet imported, no value read from the DOM. **Verified:** the only stylesheet authoring change in the phase is `src/globals.css` itself, and T-1-SC holds. | closed |
| T-1-05 | Tampering | `Section` — `data-bg` → class mapping | high | mitigate | `data-bg` is a closed TypeScript union (`dark` \| `green` \| `cream`) whose class string is chosen by a literal `SURFACES[...]` lookup — never interpolated into a class name. **Verified:** `src/components/sections/section.tsx` declares both tables `as const` and resolves the surface via `SURFACES[shell.surface]`. | closed |
| T-1-06 | Spoofing | shell z-index stack / full-bleed panels | medium | mitigate | Shell z-index is exactly 1..7 ascending in document order, sourced from the numeric `SHELLS` entry, with no ad-hoc value between the shell range and 60; the shell root must not clip overflow. **Verified:** `style={{ zIndex: shell.index }}` is the only z-index in the module and `grep -c overflow src/components/sections/section.tsx` → 0. | closed |
| T-1-07 | Spoofing | `GrainOverlay` — fixed full-viewport layer at the grain z-index | high | mitigate | `pointer-events-none` is mandated and asserted: an overlay above the content that still receives pointer events is a clickjacking-shaped defect. The layer is inert markup — no handler, no state, no client directive — and no z-index above 60 is introduced except the chrome's 70. **Verified:** `className="pointer-events-none fixed inset-0 z-60 h-full w-full opacity-15"` present in `src/components/grain-overlay.tsx`. | closed |
| T-1-08 | Elevation | theme provider / server-rendered `<html>` class | low | mitigate | Both halves pinned: `enableSystem={false}` + explicit `defaultTheme="dark"`, a server-rendered `dark` class so first paint is already dark, `suppressHydrationWarning` retained, and zero runtime theme setter or toggle. **Verified:** each of the three anchors appears exactly once in `src/app/[locale]/layout.tsx` and `setTheme\|ThemeToggle\|theme-toggle` → 0 hits under `src/`. | closed |
| T-1-09 | Spoofing | `Header` chrome z-index / the locked layering contract (D-08, UI-SPEC § z-index stack, CONVENTIONS (e)) | high | mitigate | The chrome is pinned to the locked 70 and asserted on **both** sides of the boundary: `z-70` exactly once in `src/components/sections/header.tsx`, no z-index token in the 8–59 band in `header.tsx`/`section.tsx`, the overlay's `z-60` still in `src/components/grain-overlay.tsx`, and `z-index:70` + `z-index:60` emitted in the built stylesheet. **Verified (2026-10-16):** all four assertions green; no gap-closure commit disturbed the overlay's `pointer-events-none`. | closed |
| T-1-10 | Spoofing | `NavBarLink` — locale selection on navigation | medium | mitigate | The component renders next-intl's locale-aware `Link` from `@/i18n/navigation` instead of the raw Next.js router. **Verified (2026-10-16):** `navbar-link.tsx:3,25` imports `Link`/`usePathname` from `@/i18n/navigation`, nothing from `next/link`; exactly one raw-Next `Link` remains in `src/` (`hero.tsx`, absolute external URLs). | closed |
| T-1-11 | Tampering | `docs/CONVENTIONS.md` (b) — the published surface rule | medium | mitigate | The rule is split by surface with measured ratios (cream `text-muted-on-cream` 8.91:1; green `text-tertiary-foreground` 5.03:1) and `text-muted-on-cream` on green recorded at 1.76:1 as prohibited. **Verified (2026-10-16):** `docs/CONVENTIONS.md:18-19` matches implementation (`page.tsx:20,30,35`). | closed |
| T-1-SC | Tampering | npm/pip/cargo installs | high | accept | **CLOSED (owner decision, 2026-10-16) — accepted as R-1-02.** The no-install posture was violated mid-phase: commit `1839e7b` added `"playwright": "^1.64.1"` to `devDependencies` (19 `pnpm-lock.yaml` lines) with no recorded `checkpoint:human-verify`. The owner reviewed the package (playwright — Microsoft's browser-automation CLI, devDependency only, no runtime or data path) and accepted it rather than removing it, because it is the tooling this phase's own UI audits use. Corrected evidence: 1 commit touches `package.json`; the repo lockfile is `pnpm-lock.yaml`, which the earlier recorded grep never examined. Logged as R-1-02. | closed |

*Status: open · closed · open — below {block_on} threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-1-01 | T-1-02 | A stale `.prettierrc` `tailwindFunctions` entry only stops enforcing Tailwind class ordering — cosmetic, with no code-execution or data path. `tsc --noEmit` and `next lint` still gate behaviour, and the hook runs both on every commit. | plan-time disposition (severity: low) | 2026-10-15 |
| R-1-02 | T-1-SC | `playwright@^1.64.1` entered `devDependencies` via `1839e7b` without the declared human-legitimacy checkpoint. Owner-accepted 2026-10-16: a first-party Microsoft browser-automation CLI, dev-only (never reaches the runtime bundle), and the tool the phase's UI audits depend on — removing it would break that capability for later phases. Residual risk: a compromised devDependency in the same position would not have been human-gated at install time; mitigated going forward by the standing package-legitimacy gate for the remaining phases. | owner (accept) | 2026-10-16 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-15 | 9 | 9 | 0 | /gsd-execute-phase (verify:post step hook, cap: security) — State B, run from artifacts |
| 2026-10-16 | 12 | 11 | 1 | /gsd-execute-phase (verify:post step hook, cap: security) — re-audit after gap-closure plan 01-05; register grew to 12 (T-1-09…T-1-11 folded in, all closed); T-1-SC reopened at high (unverified `playwright` install) |
| 2026-10-16 | 12 | 11 | 0 | owner decision (ACCEPT) — T-1-SC closed; the `playwright` devDependency is accepted with the risk logged as R-1-02 |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` — T-1-SC closed by owner decision (accepted, R-1-02)
- [x] `status: verified` set in frontmatter (register audited; the open count above is authoritative)

**Approval:** verified 2026-10-15
