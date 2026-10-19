# Phase 6 — API Coverage

No external API integration: this phase integrates no external API, SDK or service. Every byte the
four sections render arrives as **props** from `src/app/[locale]/page.tsx`'s single existing
`await getResume()` (D-05) — a server-only, `cache()`-wrapped projection of the Phase 2 aggregate
whose live branch is a plain `fetch` inside `src/lib/api/`, already exercised by the Phase 2
probes. What Phase 6 touches instead is the in-repo presentation surface: the mock payload's
`projects` / `experiences` slices, the pure `visibleSocialLinks` helper, the existing
`useCvDownload()` hook, the existing `useLenis()` engine handle, and `docs/mockup-spec.json` read at
run time by the new probes. No request is issued by this phase that the tree did not already issue,
and `package.json` / the lockfile are untouched.
