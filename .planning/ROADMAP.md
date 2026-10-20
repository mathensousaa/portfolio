# Roadmap: portfolio-2

## Milestones

- ✅ **v1.0 — Portfolio build from MockupSpec** — Phases 1-8 (shipped 2026-10-19)
- ✅ **v1.1 — Editorial Refresh** — Phases 1-4 (shipped 2026-10-20)

## Phases

<details>
<summary>✅ v1.0 — Portfolio build from MockupSpec (Phases 1-8) — SHIPPED 2026-10-19</summary>

- [x] Phase 1: Foundation (5/5 plans) — completed 2026-10-17
- [x] Phase 2: Typed Data Layer & API Contract (5/5 plans) — completed 2026-10-17
- [x] Phase 3: Motion Scaffold & Reveal Primitives (5/5 plans) — completed 2026-10-17
- [x] Phase 4: Hero & Sobre (7/7 plans) — completed 2026-10-18
- [x] Phase 5: Skills (5/5 plans) — completed 2026-10-18
- [x] Phase 6: Projects, Experience, Contact & Footer (5/5 plans) — completed 2026-10-18
- [x] Phase 7: Header, i18n & Metadata (5/5 plans) — completed 2026-10-19
- [x] Phase 8: Motion Polish, Cursor, Fallbacks & Performance (6/6 plans) — completed 2026-10-19

Full phase detail, decisions and technical debt: `.planning/milestones/v1.0-ROADMAP.md`.
Requirement outcomes: `.planning/milestones/v1.0-REQUIREMENTS.md`.

</details>

<details>
<summary>✅ v1.1 — Editorial Refresh (Phases 1-4) — SHIPPED 2026-10-20</summary>

- [x] Phase 1: Experience Data Model & Logo Assets (2/2 plans) — completed 2026-10-20
- [x] Phase 2: Hero Identity & Section Heights (1/1 plan) — completed 2026-10-20
- [x] Phase 3: Horizontal Experiência (4/4 plans) — completed 2026-10-20
- [x] Phase 4: Glass Chrome (4/4 plans) — completed 2026-10-20

**Shipped:** `roles[]` per company with derived spans and durations and six local logo marks; the hero
at the editorial display scale in one viewport with a separated three-layer colour treatment;
Contato and the footer sized to content; a pinned horizontal seven-card Experiência with its dates on
the rail and a real reading list under reduce and below `md`; one glass recipe serving an expanded
labelled pill and a six-icon dock, with a capsule bound to the active **section** and one
proximity-magnify model in both states.

- 16/16 V2 requirements delivered on evidence (phase probe clause + rendered read).
- Gate: `✓ all 37 probes passed`, byte line `61378 / 61440 / 62` — **unmoved across all four phases**.
- Full phase detail, decisions and technical debt: `.planning/milestones/v1.1-ROADMAP.md`.
- Requirement outcomes: `.planning/milestones/v1.1-REQUIREMENTS.md`.
- Audit: `.planning/milestones/v1.1-MILESTONE-AUDIT.md` (`status: tech_debt`).

</details>

## Milestone Audit Disposition — v1.1

**v1.1 closed under an accepted-debt override.** The milestone audit
(`.planning/milestones/v1.1-MILESTONE-AUDIT.md`, head `bb551f8`) returned **`tech_debt`**, not
`passed`. It found **16 of 16** requirements delivered, all four phases verifying on measurement,
12 cross-phase connections with 11 WIRED and 1 ORPHANED, and a green canonical gate at 37 probes from
a removed build. What kept it out of `passed` is residue, not breakage: one phase's verification is
deferred on a perceptual item, and two debts were recorded nowhere.

**The user was unavailable at close time, and the autonomous run's objective authorized the lifecycle
step.** The orchestrator therefore took the **"continue anyway / accept the debt"** route. The debt is
**accepted and recorded, not hidden**, and this is the record.

**Accepted debt (resume commands in `STATE.md` → `## Deferred Verification`):**

1. **Phase 4 verification deferred (`human_needed`).** 8/8 criteria verified programmatically on a
   production build; one perceptual item remains — whether the glass pill's blur is *perceived* over
   moving content. Resume: `/gsd-verify-work 4`.
2. **Hero base layer contrast** — `text-tertiary/50` measures **1.76:1** at rest (mid 3.76:1, core
   19:1, reduce path 19:1), below the 3:1 large-text floor. A recorded owner decision under **D-03**:
   SC2 asks the layers be *distinct*, which they are, and changing the alpha is a design call.
   Owner's call to keep or raise (`WINDOWS.md` entry 27's sibling decision).
3. **Probe-only helpers** — `companySpan`, `formatCompanyDuration` and `formatCompanyPeriod` have no
   `src/` consumer; only `scripts/probe/phase-01-experience.ts` calls them. By design (v2 proposal row
   29: no company total is printed). `WINDOWS.md` entry 28.
4. **Hero display floor shipped at `44px`** where the delta said `48px`. **No phase recorded this.**
   Impact confined below ~545px; 390 and 360 were measured wrapping to two lines with no clipping, so
   nothing breaks. Now recorded: `WINDOWS.md` entry 27.
5. **Ledger drift — repaired at this close.** `REQUIREMENTS.md`'s corrupted first line, its four
   Phase-2 rows still reading `Pending`, `ROADMAP.md`'s `Plans: TBD` line, a YAML syntax error that
   made `04-VERIFICATION.md` unparseable, and a `WINDOWS.md` register that v1.1 never wrote to. See
   `## Bookkeeping Repairs — v1.1` below.
6. **Accepted falsifications** — card **`540px`** (correct: `612` would leave no peek, breaking the
   two-per-viewport rule) and travel **`2.40`** viewports (2.33 measured against the proposal's
   `2.4–2.8` band — a taste call, the formula is implemented as written). Two others were real bugs and
   are **fixed**: a probe pin defect, and the pre-existing active-section division bug that made
   `projetos` and `experiencia` unreachable.

**Carried v1.0 debt is not re-litigated and is unchanged:** `WINDOWS.md` entries 2, 3, 4, 15 and 19;
the Lighthouse LCP (3906.6 ms) and handoff frame delta (30.81 ms) that `phase-08-perf` still prints;
`email.copy` (POLISH-04). None is a v1.1 regression.

## Bookkeeping Repairs — v1.1

Repaired in commit `4c771a2` (`docs(v1.1): repair the requirement ledger, the phase-2 plan line and the
windows register`), before the archive was taken so that the archived copies are clean:

| Defect | Repair |
|--------|--------|
| `REQUIREMENTS.md` line 1 carried a corrupted tabular fragment (`\| V2-EXP-04 \| Phase 3 \| Complete \|\| …`) before the H1 | fragment deleted; the H1 is now line 1 |
| The four Phase-2 traceability rows still read `Pending` although `02-VERIFICATION.md` passed 7/7 | marked `Complete (02-01)` with the verification result AND the one honest caveat (the 44px floor, `WINDOWS.md` 27) |
| `ROADMAP.md:84` read `**Plans:** TBD` under a 1/1-complete phase | `1/1 plan complete` plus the plan line |
| `04-VERIFICATION.md` frontmatter was unparseable YAML (`inline ""` inside a double-quoted scalar), so `init.manager` reported `verification_status: unparseable` | quoted literal replaced with `inline style empty`; the file now parses and reports `human_needed` |
| `WINDOWS.md` was untouched by v1.1 (5 open, all carried from v1.0) — the two v1.1 debts were in no register | entries **27** and **28** added, `open_count` 5 → 7, `total_count` 26 → 28, table + JSON mirror + frontmatter reconciled |
| `ROADMAP.md` had no versioned milestone heading, so `milestone complete` refused to scope the phase window | a versioned milestone heading now opens the phase section |

**Nothing was waived.** All seven open `WINDOWS.md` entries are genuine open items, so `/gsd-ship`
still blocks at `open_count > 0`. Waiver is an owner decision and the owner was unavailable; the
orchestrator recorded instead of suppressing.

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Experience Data Model & Logo Assets | 2/2 | Complete | 2026-10-20 |
| 2. Hero Identity & Section Heights | 1/1 | Complete | 2026-10-20 |
| 3. Horizontal Experiência | 4/4 | Complete | 2026-10-20 |
| 4. Glass Chrome | 4/4 | Complete (verification deferred — `human_needed`) | 2026-10-20 |

## Milestone Audit Disposition — v1.0

**v1.0 closed under an accepted-gaps override.** The milestone audit
(`.planning/milestones/v1.0-MILESTONE-AUDIT.md`, head `39f0c19`) returned **`gaps_found`**, not
`passed`: 56 of 59 v1 requirements wired, 2 partial, 1 failed. The user was unavailable at close
time, and the autonomous run's objective authorized the lifecycle step, so the orchestrator took the
**"accept gaps"** route — the gaps are **accepted and recorded, not hidden**.

**Accepted gaps (resume commands in `STATE.md` → `## Deferred Verification`):**

1. **Phase 8 criterion 8 / QUALITY-06 — FAILED.** Lighthouse LCP 3906.6 / 3875.7 ms simulated and
   2471.3 ms devtools against the < 2.0 s target; handoff mean frame delta 30.81 ms (~32 fps) against
   the ~60 fps target, worst seam 16.6 fps. Resume: `/gsd-plan-phase 8 --gaps`.
2. **Phase 8 criterion 2 / CURSOR-02 — PARTIAL.** The green-background inversion is a `backstop`
   (~1.26:1 difference-blend crossover); the `elementFromPoint` fallback is unexercisable in
   Chromium.
3. **SEO-01 — PARTIAL.** The per-locale documents verify; the OG image route 500s on this Windows
   host (`WINDOWS.md` entry 19).
4. **Deferred phase verifications** for v1.0 phases 1, 2, 4, 6, 7 and 8 — see `STATE.md`.
5. **Accepted debt:** card 04's zero sticky travel, `WINDOWS.md` entries 2/3/4/15/19, and
   `email.copy` (POLISH-04, a v2 requirement).

The v1.0 phase detail, decisions and technical debt live in
`.planning/milestones/v1.0-ROADMAP.md`; the requirement outcomes in
`.planning/milestones/v1.0-REQUIREMENTS.md`.
