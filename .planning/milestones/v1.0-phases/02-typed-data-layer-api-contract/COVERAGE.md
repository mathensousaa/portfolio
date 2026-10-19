# API Coverage — portfolio-api

> Full coverage by default. Opt-outs are explicit, reasoned decisions.

| capability | decision | reason |
|---|---|---|
| resume (aggregate read) | INTEGRATE | |
| profile | OPT-OUT | Served inside the aggregate; the per-resource route stays reachable with zero component edits (D-16). |
| social-links | OPT-OUT | Served inside the aggregate; the per-resource route stays reachable with zero component edits (D-16). |
| skills | OPT-OUT | Served inside the aggregate; the per-resource route stays reachable with zero component edits (D-16). |
| experiences | OPT-OUT | Served inside the aggregate; the per-resource route stays reachable with zero component edits (D-16). |
| projects | OPT-OUT | Served inside the aggregate; the per-resource route stays reachable with zero component edits (D-16). |
| education | OPT-OUT | Served inside the aggregate; the per-resource route stays reachable with zero component edits (D-16). |
| languages | OPT-OUT | Served inside the aggregate; the per-resource route stays reachable with zero component edits (D-16). |
| volunteering | OPT-OUT | Served inside the aggregate; the per-resource route stays reachable with zero component edits (D-16). |
| admin writes (POST / PATCH / DELETE behind the API-key header) | OPT-OUT | Not needed — this milestone ships a read-only public site with no admin consumer. |

## Status

Phase: `02-typed-data-layer-api-contract`.

The one operation this phase consumes is `GET {NEXT_PUBLIC_API_URL}/api/v1/resume`. The backend is
unbuilt, so the live branch is wired and proven to *fail safely* — a typed error surfaced
through the error boundary, never a crash —
rather than verified against real data; live verification is a separate requirement deferred out of this
milestone (D-14). The whole surface is reached through exactly one file, `src/lib/api/client.ts`, which
is why the eight sibling reads above can be adopted later with zero component edits.
