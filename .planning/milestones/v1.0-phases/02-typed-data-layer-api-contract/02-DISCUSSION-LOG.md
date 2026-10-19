# Phase 2: Typed Data Layer & API Contract - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-16
**Phase:** 2-typed-data-layer-api-contract
**Areas discussed:** Scope confirmation (frontend-only vs backend), Mock ↔ live seam, Contract surface & naming, Locale / content language, Mock content sourcing, Verification surface

---

## Scope confirmation — frontend-only vs backend

| Option | Description | Selected |
|--------|-------------|----------|
| Frontend-only, data mocked in the frontend | Phase 2 delivers the typed pipes; the mock dataset stands in for the API. The backend milestone migrates data and connects the live service. | ✓ |
| Connect the real backend now | Requires standing up `portfolio-api`, migrating data, and resolving the connection inside this milestone. | |

**User's choice:** Frontend-only. *"I don't want to use the backend for now … this milestone is focused on frontend only and mocked data in frontend, data in frontend basically."*
**Notes:** The user confirmed this **aligns** with, rather than contradicts, `ROADMAP.md` and `PROJECT.md` — the roadmap already scopes the live wiring to `LIVE-01` (v2). This became D-01 and is the scope anchor for the whole phase.

---

## Mock ↔ live seam (`NEXT_PUBLIC_USE_MOCK`)

| Option | Description | Selected |
|--------|-------------|----------|
| **A** — Build the switch now | The mock path works end-to-end; the live path is wired, actually issues a request, and fails safely into a loading/error state. Roadmap-faithful (`ROADMAP` success criterion 2 / `DATA-03`). | ✓ |
| **B** — Mock only | No live-branch code at all. Simplest, but directly contradicts `DATA-03` and roadmap success criterion 2. | |
| **C** — Thin client interface, mock-only implementation | `api.getResume()` shape preserved with a mock implementation only; no HTTP code. One file to swap later. | |

**User's choice:** **A.**
**Notes:** Because no backend is running, `NEXT_PUBLIC_USE_MOCK=false` firing a request that fails *is* the passing state for criterion 2 — the assertion is the rendered error state, not a log line. Explicitly **not** "fix" by standing up a backend. Real data remains `LIVE-01`, deferred to v2. Recorded as D-14 and D-19.

---

## Contract surface & naming

| Option | Description | Selected |
|--------|-------------|----------|
| 8 types only | Exactly the list in `DATA-01` (`Profile`, `SocialLink`, `SkillCategory`, `Skill`, `Experience`, `ExperienceBullet`, `SideProject`, `ResumeResponse`). | |
| All 12 backend entities | The 8 above plus `Education`, `Language`, `Volunteering`, `GitHubMetric`. | ✓ (agent) |
| Mirror the backend's snake_case wire shape | Types match the backend response JSON literally (`company_name`, `start_date`, …). | |
| Normalise to camelCase on the wire | Frontend contract declares camelCase; the backend converts at its serializer. | ✓ (agent) |

**User's choice:** Deferred to the agent (*"tell me A/B/C and I'll lock the other three myself"*).
**Notes:** 12 types won because `ResumeResponse` is the aggregate over all of them — the backend's own `GET /resume` returns `profile, socialLinks, skills, experiences, projects, education, languages, volunteering, githubMetrics` — so typing it without the four v2 types is incoherent. camelCase won because `PROJECT.md` says the frontend types *become the contract the backend must honor*, the backend is unbuilt (docs only, and its example JSON already mixes casing), and strict TS in this repo prefers camelCase. Flagged in the confirmation summary as the decision most worth reviewing (D-03, `costly` reversibility). Recorded as D-02, D-03, D-04.

---

## Locale / content language

| Option | Description | Selected |
|--------|-------------|----------|
| Bilingual content in the contract (`Localized<T>`) | Every content field carries `{ 'pt-BR', en }`, exactly as `docs/mockup-spec.json` stores it. | ✓ (agent) |
| Single-language payload + next-intl for everything | Data ships one language; every string including content lives in `messages/*.json`. | |
| Backend locale-negotiated (`?locale=` / `Accept-Language`) | The API returns one language chosen by the request. | |

**User's choice:** Deferred to the agent.
**Notes:** Resolved as a **content vs chrome** split (D-06): content is localized data on the wire (both languages), chrome (headings, eyebrows, CTAs, a11y labels) stays in next-intl. Rationale: the spec already stores content bilingually, `implementation.i18n.keysToAdd` names content-shaped keys (`experience.items.*`, `skills.categories.*`), and duplicating content into `messages/*.json` as well would be worse than either alternative. Recorded as D-05, D-06, D-07.

---

## Mock content sourcing

| Option | Description | Selected |
|--------|-------------|----------|
| Spec content verbatim | Use `docs/mockup-spec.json` as-is, placeholders included. | |
| Spec content where real, CV where the spec has placeholders | Spec for approved/presentational content; real CV values replace `TODO` / `[NOME DO PROJETO]` / bare `github.com`. | ✓ (agent) |
| Derive everything from the CV | Rebuild skills, tiles and projects from `../../career-ops/cv.md`. | |

**User's choice:** Deferred to the agent.
**Notes:** Spec's approved content is used verbatim where it exists (6 experience items incl. the ABDOU sub-role, 6 skill categories, 4 nav items, the 27 tile slugs with seeded `x`/`y`/`rotation`/`fill`) — D-08, D-11. Real values replace placeholders: email, GitHub, LinkedIn, location, phone, portfolio — D-09. Projects: cards 01–03 take the 3 real CV projects (Taskion, orcaAi, Wedhub); card 04 stays an explicit stub rather than inventing a fourth project — D-10. CV download reuses the two existing PDFs in `public/cv/` — D-12.

---

## Verification surface

| Option | Description | Selected |
|--------|-------------|----------|
| Temporary scratch route | A `/scratch` route renders every hook's payload and the cache keys, then is deleted at phase end. | ✓ (agent) |
| Wire a real section shell | Prove the layer through Phase 4+ section content — requires pulling section work forward. | |
| Assertions only | No rendered surface; rely on build/type assertions. | |

**User's choice:** Deferred to the agent (the user picked Option A on the seam, which already implies a live-failure surface).
**Notes:** The scratch route is the proof surface for criteria 1, 4, 5 and 6, and is deleted in the phase's final task after the SUMMARY captures the evidence — the shipped app stays clean. Recorded as D-18, with the failure half of criterion 2 proven by running it with `NEXT_PUBLIC_USE_MOCK=false` against nothing (D-19).

---

## the agent's Discretion

The user explicitly delegated the non-seam decisions ("tell me A/B/C and I'll lock the other three myself"). Decisions taken under that delegation:

- **Contract surface** — all 12 entities, camelCase wire casing, `| null` (never `?`) nullability — D-02..D-04.
- **Locale strategy** — `Localized<T>` content + next-intl chrome, single resolution helper — D-05..D-07.
- **Mock content sourcing** — spec-first, CV where the spec has placeholders, honest stubs over invented content — D-08..D-12.
- **Presentation split** — tile `fill`/`x`/`y`/`rotation` in a UI-only module and view-model, joined by `slug` — D-13.
- **Fetch strategy** — the aggregate `GET /resume` as the single fetch, with the other four hooks `select`-derived — D-16.
- **Dependency + provider placement** — install `@tanstack/react-query` (+ devtools), mount a client `QueryClientProvider` in the `[locale]` layout — D-20, D-21.
- **Query defaults** and **data-layer file layout** — named constants (no magic numbers); `src/lib/api/`, `src/lib/mock/`, `src/lib/presentation/`, flat `src/hooks/`.

---

## Deferred Ideas

- **The real content for project card 04** — the author supplies a fourth project; card 04 ships as an explicit spec placeholder (`[NOME DO PROJETO]`) until then.
- **The portrait** — `Profile.avatarUrl` is `null`; the real photo is a content gap the author supplies before Phase 4.
- **Project screenshots** — `SideProject.imageUrl` has no assets yet.
- **Education / Languages / Volunteering section** (`EDUC-01`) — data typed and seeded in this phase, section deferred to v2.
- **GitHub Metrics section** (`GHMT-01`) — cache shape typed and seeded, section deferred to v2.
- **`LIVE-01`** — flipping `NEXT_PUBLIC_USE_MOCK=false` against the shipped backend; depends on the backend existing.
- **Per-resource endpoints as the fetch strategy** — the D-16 alternative; adoptable later with zero component edits if payload size or freshness ever justifies it.
