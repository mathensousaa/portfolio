---
phase: 02
review: 02-REVIEW.md
titles: json
findings:
  - id: WR-04
    severity: warning
    disposition: open
    title: "the `CR-01` guard still accepts an array for `profile`, so `getProfile()` can resolve with `[]` under `Promise<Profile>`"
  - id: WR-05
    severity: warning
    disposition: open
    title: "the committed probe runner fails the repository's ESLint configuration, and the gate every plan and hook runs cannot see `scripts/` at all"
  - id: WR-06
    severity: warning
    disposition: open
    title: "the `WR-02` timeout classification has no committed assertion — its only evidence is a manual measurement"
  - id: IN-02
    severity: info
    disposition: open
    title: "the boundary probe still does not assert `role=\"alert\"` — the one clause of the original presence-only finding that no assertion covers"
  - id: IN-03
    severity: info
    disposition: open
    title: "`ResumeResponse` carries no CV/resume field, so `D-12`'s \"`ResumeResponse` surfaces the CV download\" is not met by the contract"
  - id: IN-04
    severity: info
    disposition: open
    title: "mock tables are inconsistently mutable, and the mutable ones are process-wide shared singletons"
  - id: IN-05
    severity: info
    disposition: open
    title: "`accessors.ts` omits the `server-only` marker the phase's own pattern map mandates, and four client exports have no consumer"
  - id: IN-06
    severity: info
    disposition: open
    title: "four experience rows claim `node: 'active'` while three of them carry an `endDate`"
  - id: IN-07
    severity: info
    disposition: open
    title: "a non-JSON 200 body is reported as \"could not reach the API\""
  - id: IN-08
    severity: info
    disposition: open
    title: "the third clause of `assertDigestPresence` is unreachable — it can never be the clause that fails"
  - id: IN-09
    severity: info
    disposition: open
    title: "three committed probe files do not satisfy the repository's own Prettier configuration, and nothing checks them"
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "`isResumePayload` is an unsound type predicate — a partial body resolves as a typed resume and the selectors return `undefined`"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "`mergeSkillsWithPresentation` resolves its key through the prototype chain, so a prototype-named skill silently renders at the origin instead of throwing"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "the live branch has no request timeout, so an unresponsive API never becomes the rendered failure state"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "the \"retained probe harness\" has no committed runner — the `@/` resolver shim exists only inside a SUMMARY command string"
  - id: IN-01
    severity: info
    disposition: open
    title: "the typed error's message is a user-visible string, so `DataLayerError`'s format is a UI contract"
open: 12
total: 16
recorded: 2026-10-17T11:51:13.749Z
---

# Phase 02: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| WR-06 | warning | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |
| IN-07 | info | open | - |
| IN-08 | info | open | - |
| IN-09 | info | open | - |
| CR-01 | critical | fixed | 7fbdaf6 - guard now requires profile plus all eight arrays; the failure probe rejects a {"profile":{}} 200 and the compiled guard was reverted to prove the probe fails (not in the current review) |
| WR-01 | warning | fixed | ff92b36 - Object.hasOwn replaces the === undefined test; the presentation probe asserts all four prototype-member keys throw, reverted to prove it fails (not in the current review) |
| WR-02 | warning | fixed | 7fbdaf6 - the live fetch carries AbortSignal.timeout(RESUME_TIMEOUT_MS); measured at 10009ms against a real non-responding server (not in the current review) |
| WR-03 | warning | fixed | 8b31271 - scripts/probe/run.cjs and npm run probe are committed; all seven probes re-run from the tree (not in the current review) |
| IN-01 | info | open | - (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
