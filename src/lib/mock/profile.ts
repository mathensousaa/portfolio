import type { Profile } from '@/types/entities'

/**
 * The CV-backed profile singleton (D-09).
 *
 * Every value below is published by `career-ops/cv.md`; the spec's never-resolved contact sentinel
 * is the one placeholder this literal replaces with a real value. `avatarUrl` points at the
 * author-supplied portrait under `public/` — a 16:10 crop of the original photograph that matches
 * the Sobre slot's aspect ratio. The spec's dashed slot is the fallback if the file ever fails to
 * load, not the shipped state.
 *
 * `portfolioUrl` lives on `metadata` because the spec's approved social set is exactly two rows
 * (D-08) and the CV's portfolio link has no approved third row to occupy; `metadata` is the
 * entity's own open column for exactly this kind of extra.
 *
 * `as const satisfies Profile` keeps every value literal while checking every field name and
 * nullability against the D-04 contract, so a drifted profile is a compile error rather than a
 * runtime surprise.
 */
export const profile = {
  id: 1,
  name: 'Matheus de Sousa',
  title: 'Software Engineer',
  subtitle: 'Scalable products, end to end',
  location: 'São Paulo, Brazil',
  email: 'mhenrique.sousa43@gmail.com',
  phone: '+55 (12) 98144-3446',
  avatarUrl: '/portrait.jpg',
  summary:
    "Software Engineer with 3+ years building enterprise platforms and integrations. I like owning the whole thing: architecture, code, deploy. Lately I've been applying AI where it pays off — from LLM reporting to agentic development workflows.",
  metadata: { portfolioUrl: 'https://www.matheusousa.dev' },
  updatedAt: '2026-10-16T00:00:00.000Z',
} as const satisfies Profile
