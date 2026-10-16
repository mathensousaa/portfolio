---
schema_version: 1
open_count: 4
waived_count: 0
fixed_count: 0
total_count: 4
last_updated: 2026-10-16T20:20:14.602Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 02 | unmet-truth | .planning/phases/02-typed-data-layer-api-contract/02-02-SUMMARY.md |  | Rendered career read (six roles + four project cards) is carried as a backstop truth: the scratch route calls only getProfile(), so the plan's stated end-of-phase human check is not reachable through it. Plan 02-05 owns the scratch route. | open |  | 2026-10-16T19:41:32.535Z |  |
| 2 | 02 | deviation | src/lib/mock/skills.ts |  | Plan 02-04 task 1 asked for the spec's string category ids and an isVisible member; the contract's SkillCategory.id is numeric and carries no isVisible. Shipped numeric ids 1..6 with the spec slug in a per-entry comment; recorded as a deviation. | open |  | 2026-10-16T20:07:56.109Z |  |
| 3 | 02 | unrun-verify | .planning/phases/02-typed-data-layer-api-contract/02-04-PLAN.md |  | Plan 02-04 task 1's category isVisible:true acceptance criterion is unsatisfiable (not a contract field); the data-level equivalent is asserted by the content probe. | open |  | 2026-10-16T20:07:56.758Z |  |
| 4 | 02 | stub | src/app/[locale]/error.tsx | 44 | Boundary reset control carries the hardcoded English label 'Try again'; chrome copy for the segment moves to next-intl message files in Phase 7 (D-06 / I18N-01). Deliberate: the plan forbids extra imports so the boundary probe can load the module without a provider. | open |  | 2026-10-16T20:20:14.602Z |  |

````json
[
  {
    "id": 1,
    "kind": "unmet-truth",
    "phase": "02",
    "file": ".planning/phases/02-typed-data-layer-api-contract/02-02-SUMMARY.md",
    "line": null,
    "description": "Rendered career read (six roles + four project cards) is carried as a backstop truth: the scratch route calls only getProfile(), so the plan's stated end-of-phase human check is not reachable through it. Plan 02-05 owns the scratch route.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-16T19:41:32.535Z",
    "resolved_at": null
  },
  {
    "id": 2,
    "kind": "deviation",
    "phase": "02",
    "file": "src/lib/mock/skills.ts",
    "line": null,
    "description": "Plan 02-04 task 1 asked for the spec's string category ids and an isVisible member; the contract's SkillCategory.id is numeric and carries no isVisible. Shipped numeric ids 1..6 with the spec slug in a per-entry comment; recorded as a deviation.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-16T20:07:56.109Z",
    "resolved_at": null
  },
  {
    "id": 3,
    "kind": "unrun-verify",
    "phase": "02",
    "file": ".planning/phases/02-typed-data-layer-api-contract/02-04-PLAN.md",
    "line": null,
    "description": "Plan 02-04 task 1's category isVisible:true acceptance criterion is unsatisfiable (not a contract field); the data-level equivalent is asserted by the content probe.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-16T20:07:56.758Z",
    "resolved_at": null
  },
  {
    "id": 4,
    "kind": "stub",
    "phase": "02",
    "file": "src/app/[locale]/error.tsx",
    "line": 44,
    "description": "Boundary reset control carries the hardcoded English label 'Try again'; chrome copy for the segment moves to next-intl message files in Phase 7 (D-06 / I18N-01). Deliberate: the plan forbids extra imports so the boundary probe can load the module without a provider.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-16T20:20:14.602Z",
    "resolved_at": null
  }
]
````
