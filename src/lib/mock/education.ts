import type { Education } from '@/types/entities'

/**
 * The CV's two education rows, in the CV's own order (D-02, D-09).
 *
 * Both values come from `career-ops/cv.md`'s `Education` section and nothing is added: the CV
 * states two rows and no third is invented. `institutionLogoUrl` is `null` on both — the CV
 * carries no logo and the column is nullable, so `null` is the honest value rather than a
 * plausible-looking path (D-04).
 *
 * No section renders this resource in this milestone (`EDUC-01` is deferred), but it ships
 * populated because `ResumeResponse` types it and the CV supplies it, so the aggregate is complete
 * and the rows are reachable rather than dead.
 */
export const education = [
  {
    id: 1,
    degree: 'Associate Degree',
    fieldOfStudy: 'Systems Analysis and Development',
    institution: 'IFSP',
    institutionLogoUrl: null,
    startYear: 2022,
    endYear: 2024,
    isVisible: true,
    displayOrder: 0,
  },
  {
    id: 2,
    degree: 'Technical Diploma',
    fieldOfStudy: 'Web Development',
    institution: 'ETEC',
    institutionLogoUrl: null,
    startYear: 2019,
    endYear: 2021,
    isVisible: true,
    displayOrder: 1,
  },
] as const satisfies Education[]
