import type { Language } from '@/types/entities'

/**
 * The CV's two spoken languages, in the CV's own order (D-02, D-09).
 *
 * The `proficiency` wording is the CV's verbatim ("Full professional proficiency", "Native") — a
 * level the CV does not state is not invented, and no third language is added. `flagIcon` is
 * `null` on both: the spec's tiles carry no flag and the column is nullable (D-04).
 *
 * `EDUC-01` covers the section that will render this resource in a later milestone; the rows ship
 * here because `ResumeResponse` types them and the CV supplies them.
 */
export const languages = [
  {
    id: 1,
    language: 'English',
    proficiency: 'Full professional proficiency',
    flagIcon: null,
    displayOrder: 0,
  },
  {
    id: 2,
    language: 'Portuguese',
    proficiency: 'Native',
    flagIcon: null,
    displayOrder: 1,
  },
] as const satisfies Language[]
