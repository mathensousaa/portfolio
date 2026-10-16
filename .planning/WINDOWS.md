---
schema_version: 1
open_count: 1
waived_count: 0
fixed_count: 0
total_count: 1
last_updated: 2026-10-16T19:41:32.535Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 02 | unmet-truth | .planning/phases/02-typed-data-layer-api-contract/02-02-SUMMARY.md |  | Rendered career read (six roles + four project cards) is carried as a backstop truth: the scratch route calls only getProfile(), so the plan's stated end-of-phase human check is not reachable through it. Plan 02-05 owns the scratch route. | open |  | 2026-10-16T19:41:32.535Z |  |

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
  }
]
````
