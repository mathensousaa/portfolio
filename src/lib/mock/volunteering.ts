import type { Volunteering } from '@/types/entities'

/**
 * The CV's single volunteering row (D-02, D-09).
 *
 * The organization and role are the CV's verbatim. The CV states no description, so `description`
 * ships as `null` rather than a written one, and `organizationLogoUrl` is `null` because no logo
 * exists — both columns are nullable and neither value is invented (D-04).
 *
 * As with `education` and `languages`, no section renders this resource in this milestone
 * (`EDUC-01` is deferred); it ships because `ResumeResponse` types it and the CV supplies it.
 */
export const volunteering = [
  {
    id: 1,
    organization: 'Watch Tower Bible & Tract Society of Pennsylvania',
    role: 'Publisher',
    organizationLogoUrl: null,
    description: null,
    isVisible: true,
    displayOrder: 0,
  },
] as const satisfies Volunteering[]
