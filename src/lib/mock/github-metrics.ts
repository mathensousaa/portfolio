import type { GitHubMetric } from '@/types/entities'

/**
 * Deliberately empty: there is no source for a GitHub statistic in either of this dataset's two
 * authorities (D-02, D-09).
 *
 * `career-ops/cv.md` states no star count, no contribution total and no language breakdown, and
 * `docs/mockup-spec.json` carries none either. The backend's `github_metrics` table is a
 * fetch-time cache rather than authored content, so the numbers will be produced by the backend
 * when it exists — inventing one here would present a fabricated figure to a visitor as a fact.
 *
 * The resource is typed and wired anyway so `ResumeResponse` is complete and the aggregate's key
 * set does not depend on it: `GHMT-01` (the section, deferred to a later milestone) can populate
 * it without a contract change. The gap is recorded here rather than closed with placeholder
 * numbers.
 */
export const githubMetrics = [] as const satisfies GitHubMetric[]
