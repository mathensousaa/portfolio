import type { SocialLink } from '@/types/entities'

/**
 * The spec's approved social set (D-08), carrying the CV's real destinations (D-09).
 *
 * The spec's `data.socialLinks` fixes the order, the platform ids and the labels, but points both
 * rows at a bare domain — that is the placeholder half D-09 replaces. The labels and ids are the
 * spec's verbatim; the URLs are the CV's.
 *
 * Exactly two rows ship. The CV's portfolio link has no approved third row, so it is carried on
 * `Profile.metadata.portfolioUrl` instead of being added here.
 */
export const socialLinks: SocialLink[] = [
  {
    id: 1,
    platform: 'github',
    label: 'Github',
    url: 'https://github.com/mathensousaa',
    icon: 'github',
    isVisible: true,
    displayOrder: 0,
  },
  {
    id: 2,
    platform: 'linkedin',
    label: 'Linkedin',
    url: 'https://www.linkedin.com/in/matheus-de-sousa',
    icon: 'linkedin',
    isVisible: true,
    displayOrder: 1,
  },
]
