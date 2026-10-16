---
phase: "2"
slug: "typed-data-layer-api-contract"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-16"
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `02-RESEARCH.md` § Validation Architecture (lines 1566–1626).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **None.** No jest/vitest config, no `tests/`, no `e2e/`. `playwright@1.64.1` is a library dependency only (no runner config). |
| **Config file** | none — Wave 0 addresses the runner question (Open Question 2) |
| **Quick run command** | `npx tsc --noEmit && npx next lint` |
| **Full suite command** | `npx tsc --noEmit && npx next lint && npx next build` |
| **Estimated runtime** | ~60 seconds (type-check + lint) / ~150 seconds with `next build` |

Both commands are already the project's own gate: the husky pre-commit hook runs
`npx lint-staged`, `next lint --fix` and `tsc --noEmit`, and `docs/CONVENTIONS.md` (d) requires
`npx tsc --noEmit && npx next lint` green on every commit.

---

## Sampling Rate

- **After every task commit:** Run `npx tsc --noEmit && npx next lint`
- **After every plan wave:** Run `npx tsc --noEmit && npx next lint && npx next build`
- **Before `/gsd-verify-work`:** Full suite must be green **plus** the manual `/scratch` evidence for
  criteria 1, 2 and 4 captured into the SUMMARY (D-18 deletes the route in the final task, so the
  evidence must outlive it).
- **Max feedback latency:** ~60 seconds (quick gate), ~150 seconds (wave gate)

---

## Per-Task Verification Map

Task IDs are assigned by the planner; the map below is keyed to the phase requirements and success
criteria the planner must bind each task to.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | W0 | DATA-02 | — | Mock contains no placeholder strings | source assertion | `node` mock-vs-spec comparator (Wave 0) | ❌ W0 | ⬜ pending |
| TBD | TBD | 1 | DATA-01 | — | 12 types mirror backend columns, camelCase, `\| null`, no `any` | build-time type check + source assertion | `npx tsc --noEmit` and `rg -n "\bany\b" src/types/` (expect 0) | ✅ `tsconfig.json` | ⬜ pending |
| TBD | TBD | 1 | DATA-03 | T-2-01 (4xx/5xx-as-success) | `!response.ok` throws; switch is static | source assertion + manual | `rg -n "NEXT_PUBLIC_USE_MOCK" src/lib/api/config.ts` (expect exactly one, static) then `/scratch` at `true`/`false` after server restart | ❌ W0 | ⬜ pending |
| TBD | TBD | 2 | DATA-04 | — | One cache entry; provider mounted; 5 hooks exported | manual (devtools) + source assertion | `/scratch` renders `useQueryClient().getQueryCache().getAll().map(q => q.queryKey)` → exactly `[['resume']]`; `rg -n "export function use(Resume\|Profile\|Experiences\|Skills\|Projects)" src/hooks/` (expect 5) | ❌ W0 | ⬜ pending |
| TBD | TBD | 2 | DATA-05 | — | No component imports the fetch layer | source assertion | `rg -n "lib/api\|fetch(" src/components/` → expect **0 hits** | ✅ command only | ⬜ pending |
| TBD | TBD | 1 | QUALITY-02 | — | One component per new file; sections never fetch | source assertion | `rg -c "export (function\|const)" src/providers/query-provider.tsx` → 1; `rg -n "useQuery\|useResume" src/components/` → 0 | ✅ command only | ⬜ pending |
| TBD | TBD | 1 | Criterion 6 | — | Payload has API fields only — no tile `fill`/`x`/`y`/`rotation` | source assertion | `rg -n "fill\|rotation\|positionX\|\bx:\|y:" src/types/` → **0 hits**; `rg -n "fill\|x\|y\|rotation" src/lib/presentation/` → 27 entries | ✅ command only | ⬜ pending |
| TBD | TBD | 2 | Criterion 1 | — | Scratch page resolves all five resources through the hooks | manual | `/scratch` with `USE_MOCK=true`: 1 profile, 6 categories, 27 tiles, 4 projects, 6 roles; route reads no literals | ❌ W0 | ⬜ pending |
| TBD | TBD | 2 | Criterion 2 | T-2-01 | Flip → same hooks hit base URL, zero component edits, failure is loading/error not crash | manual + source assertion | `git status --short` before/after flip (only `.env` changed); `/scratch` with `USE_MOCK=false`, nothing on `:3001` → error state renders (wait past `retry`) | ❌ W0 | ⬜ pending |
| TBD | TBD | 2 | Criterion 4 | — | Devtools show one cache entry, no duplicate request | manual (devtools) | devtools panel + network tab on one `/scratch` load: one `GET /api/v1/resume`, one cache entry | ❌ W0 | ⬜ pending |
| TBD | TBD | 2 | Criterion 3 | — | **Re-scope required** — see Pitfall 6 / Open Question 1 | manual | the amended criterion from Open Question 1 | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] **`.gitignore` negation for `.env.example`** — `!.env.example` after the `.env*` line, verified
      with `git check-ignore -v .env.example` (expect no output) and `git status --short` (expect the
      file to appear). Without this, D-15's deliverable is invisible to git (Pitfall 1).
- [ ] **A decision on the test runner** — record it explicitly in the plan (Open Question 2). If the
      answer is "none", the Wave 0 task is the comparator script below instead of a framework.
- [ ] **A mock-vs-spec comparator** — a small Node script (no new dependency; `docs/mockup-spec.json`
      is readable with `require`) asserting: 6 experiences, 6 skill categories, 27 tiles with the
      spec's `x`/`y`/`rotation`/`fill`, 4 project cards with `variant` 0–3, and that `src/lib/mock/**`
      contains no `"TODO"` / `[NOME` / `[TECH]` placeholder string. Makes DATA-02 and criterion 3
      checkable without a runner.
- [ ] **The `/scratch` route** — `src/app/[locale]/scratch/page.tsx`, client component, deleted in the
      final task (D-18).
- [ ] **Framework install: none** — deliberately. If the user opts into Playwright's runner instead,
      it becomes a new dependency and needs its own legitimacy checkpoint.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Scratch page resolves all five resources from the data layer | Criterion 1 | No runner; evidence is a rendered page | `USE_MOCK=true`, load `/scratch`, assert 1 profile / 6 categories / 27 tiles / 4 projects / 6 roles, and that the route reads no literals |
| Live branch fails safely with zero component edits | Criterion 2 | Requires a server restart to re-inline `NEXT_PUBLIC_*` and a dead backend | `git status --short` before/after the flip (only `.env` changes); `USE_MOCK=false` with nothing on `:3001` → error state renders, no crash |
| One cache entry per resource key, no duplicate request | Criterion 4 | Requires reading the devtools panel + network tab | Devtools + network on a single `/scratch` load: one `GET /api/v1/resume`, one cache entry |
| Mock content matches CV / spec | Criterion 3 | **Re-scope required** (cv.md has 4 roles; spec has 6 incl. ABDOU) | Resolve Open Question 1 with the user, then apply the amended criterion |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 150s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
