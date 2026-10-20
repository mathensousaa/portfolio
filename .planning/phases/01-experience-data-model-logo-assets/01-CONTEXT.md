# Phase 1: Experience Data Model & Logo Assets - Context

**Gathered:** 2026-10-19
**Status:** Ready for planning
**Mode:** Direct — the design is already decided and prototyped.

The v2 design is fixed: `mockups/Portfólio — Matheus de Sousa v2 (hero + experiência horizontal).html`
is the visual reference and `docs/v2-proposal-hero-experience.md` holds the 45 spec deltas. There are
no grey areas to re-open in this phase; it is a data-shape problem.

<domain>
## Purpose

The horizontal Experiência timeline renders **one card per role**, and one company has two roles. The
current `Experience` entity hardcodes exactly one `role` plus a single optional `sub`, and it stores a
prose `period` that describes the **company** rather than the role. That shape cannot express the
LinkedIn truth without lying about the dates, and the lie is already visible: the ABDOU row reads
`role: 'Full-stack Software Engineer'` with `period: 'jul 2023 – set 2025'`, pairing the latest title
with the whole company tenure.

This phase fixes the shape and loads the company logos, so Phase 3 can render roles honestly.
</domain>

<decisions>
## Implementation Decisions

- **D-01 — `roles[]` replaces `role` + `sub`.** `Experience` carries
  `roles: ExperienceRole[]` and no singular `role` and no `sub`. Each role is
  `{ id, title, employmentType, startDate, endDate, description, tags }`, where `endDate` is `null`
  while the role is current. A company with zero roles is a type error.
- **D-02 — The company span is derived, never stored.** Company `startDate` = the earliest role
  start; `endDate` = the latest role end, or `null` if any role is open. Do not keep a stored
  company-level date pair.
- **D-03 — Duration is derived as an inclusive month count.** Sep 2024 → Sep 2025 inclusive is 13
  months = `1 ano 1 mês`; Jul 2023 → Sep 2024 inclusive is 15 = `1 ano 3 meses`; Jul 2023 → Sep 2025
  inclusive is 27 = `2 anos 3 meses`. The value is computed and localized at render time
  (`pt-BR` / `en`), never typed into data.
- **D-04 — The prose `period` field is retired; `meta` is split.** `period` was a rendered string of
  the company span and is now derivable, so it goes. `meta` currently concatenates duration + location
  + work mode; keep only what cannot be derived — `location: string | null` (e.g.
  `"Jacareí, SP · Presencial"`). Any date or duration that appears in the UI comes from the ISO fields.
- **D-05 — ABDOU carries the real two-role history.** Per the owner's LinkedIn export: Front-end
  Software Development Intern, Jul 2023 – Sep 2024, `internship`; Full-stack Software Engineer,
  Sep 2024 – Sep 2025, `full-time`. The company resolves to Jul 2023 – Sep 2025.
- **D-06 — Logos are local assets referenced by `companyLogoUrl`.** The six logos already live at
  `public/logos/{ciandt,8figure,vello,ifsp,industrial-service,abdou}.jpg`. `companyLogoUrl` becomes
  the string path `/logos/<slug>.jpg` on every company. No `next.config.ts` `remotePatterns`, no CDN
  reference — the source URLs LinkedIn served are token-signed and expire.
- **D-07 — One flattening helper, one order.** The timeline needs seven role cards in chronological
  order from six companies. Provide a single pure helper that flattens `roles[]` across companies and
  returns them **oldest → newest** with a stable tiebreak, so the section and the probe read the same
  order. No consumer re-sorts.
- **D-08 — The mock data is the source of truth; the contract and the accessor move with it.** The
  API-contract types under `src/types/` must mirror the new shape, and the accessors keep passing the
  aggregate through unchanged (still one `getResume()`, still server-only, still `cache()`-wrapped).

### the agent's Discretion
- The exact `ExperienceRole` field order, whether `tags` stays on the company or moves per-role, and
  the flattening helper's module location are at the agent's discretion — subject to the existing
  conventions (one concern per file, no magic numbers, no `any`).
</decisions>

<code_context>
## Existing Code Insights

### The files that move together
- `src/types/entities.ts` — `Experience` (lines ~86-124): `role`, `period`, `meta`, `sub`, `tags`,
  `node`, `bullets`, `children`.
- `src/lib/mock/experiences.ts` — the six seed rows; ABDOU is `id: 4`.
- `src/lib/api/accessors.ts` — the frozen five-accessor surface (`getResume()` is the aggregate).
- `docs/mockup-spec.json` — `data.experiences.items[]` and `items[3].sub`.

### Probe fallout to expect
- `scripts/probe/phase-06-timeline.ts` reads the experience fixtures and the node/state counts.
- `scripts/probe/phase-06-a11y.ts` and `phase-08-*` may read company/role strings.
- The four ABDOU/period assertions are the ones most likely to be pinned to the old shape.

A probe is corrected only when the change is the intended one — never loosened to accommodate a bug.

### Constraints
- Strict TypeScript, no `any`, no magic numbers.
- One fetch: `src/app/[locale]/page.tsx` still awaits `getResume()` exactly once.
- `public/logos/` is already committed (`3d4ab74`).
</code_context>

<specifics>
## Specific Values

- Seven roles, chronological: Industrial Service (Web Developer, Feb–Mar 2023), IFSP (Bolsista,
  Abr–Dez 2023), ABDOU (Intern, Jul 2023 – Sep 2024), ABDOU (Full-stack, Sep 2024 – Sep 2025),
  Vello (Full-stack, Sep–Oct 2025), 8 Figure (AI Engineer, Oct 2025 – Jun 2026),
  CI&T (Senior AI Engineer, Jun 2026 – present).
- Durations: 2 meses · 9 meses · 1 ano 3 meses · 1 ano 1 mês · 2 meses · 9 meses · current.
- Company span: Feb 2023 → present.
</specifics>
