# Phase 3 — API Coverage Decision

No external API integration: this phase touches no external API, SDK, service or network path. It
composes in-tree surfaces only — the Phase 1 payload (`Experience.roles[]`, the derived span and
inclusive-month duration, and the six `companyLogoUrl` values served from `public/logos/`), one
scrubbed `ScrollTrigger` over a CSS-sticky stage, a horizontal track translated by the measured
overflow, a static rail whose seven dates are derived by `src/lib/experience/dates.ts`, and a
`<ol>` reading path for reduced motion and below `md`. Every other value is read from
`docs/mockup-spec.json` at runtime by the probe suite. The phase adds no dependency, no fetch, no
`href`, no image loader and no `remotePatterns` entry: `package.json`, `pnpm-lock.yaml` and
`next.config.ts` are byte-untouched, and the logo assets are local files the Phase 1 plan already
committed. The only tool the phase invokes is the already-installed `playwright` dev dependency,
used once to record the rendered evidence on localhost — it is never added, upgraded or called
through `npx --yes`.
