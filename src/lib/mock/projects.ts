import type { SideProject } from '@/types/entities'

/**
 * The four project cards (D-10), in the spec's card order.
 *
 * Cards 01–03 carry the CV's three real side projects verbatim — names, taglines, descriptions,
 * tech and links all come from `career-ops/cv.md`, and nothing is invented. The CV states no
 * technology for orcaAi, so its `techStack` ships as an empty array rather than a guess; the gap is
 * recorded for the author to close.
 *
 * Card 04 is the spec's own placeholder, kept because the section renders four cards and because an
 * honest, openly flagged placeholder beats fabricated content. `metadata.stub` true is what makes it
 * visible to every later consumer instead of passing as finished content.
 *
 * `variant` is the spec's card variant; it rides on `metadata` because the entity has no column for
 * a presentation value. Every `imageUrl` is `null` — no real screenshots exist, and the spec's image
 * slots are placeholders like every other field of card 04.
 */
export const projects: SideProject[] = [
  {
    id: 1,
    name: 'Taskion',
    tagline: 'AI-Powered Task Management',
    description:
      'Next.js + Supabase platform with OpenAI and n8n workflows that convert WhatsApp messages into structured tasks with automatic categorization and prioritization. Production-deployed.',
    imageUrl: null,
    techStack: ['Next.js', 'Supabase', 'OpenAI', 'n8n'],
    url: 'https://app.taskion.matheusousa.dev/',
    githubUrl: 'https://github.com/mathensousaa/taskion',
    isVisible: true,
    isFeatured: true,
    displayOrder: 0,
    metadata: { variant: 0 },
  },
  {
    id: 2,
    name: 'orcaAi',
    tagline: 'AI Quotation Generator',
    description:
      'Automated quotation workflow with profit-margin calculations, quote history, and status tracking for small-business sales operations.',
    imageUrl: null,
    techStack: [],
    url: 'https://app.orcaai.matheusousa.dev/',
    githubUrl: 'https://github.com/mathensousaa/orcaai',
    isVisible: true,
    isFeatured: true,
    displayOrder: 1,
    metadata: { variant: 1 },
  },
  {
    id: 3,
    name: 'Wedhub',
    tagline: 'Full-Stack Wedding Platform',
    description:
      'Wedding management system (Next.js + Nest.js) with PIN-based guest verification and RSVP tracking dashboard, used in production for a real wedding event with 50+ guests.',
    imageUrl: null,
    techStack: ['Next.js', 'Nest.js'],
    url: 'https://app.wedhub.com.br/',
    githubUrl: null,
    isVisible: true,
    isFeatured: true,
    displayOrder: 2,
    metadata: { variant: 2 },
  },
  {
    id: 4,
    name: '[NOME DO PROJETO]',
    tagline: null,
    description: '[DESCRIÇÃO DO PROJETO EM UMA OU DUAS LINHAS]',
    imageUrl: null,
    techStack: ['[TECH]', '[TECH]', '[TECH]'],
    url: null,
    githubUrl: null,
    isVisible: true,
    isFeatured: false,
    displayOrder: 3,
    metadata: { variant: 3, stub: true },
  },
]
