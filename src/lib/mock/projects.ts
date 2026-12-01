import type { SideProject } from '@/types/entities'

/**
 * The four project cards (D-10), in the spec's card order.
 *
 * Cards 01–03 carry the CV's three real side projects — names, links and the English copy come
 * from `career-ops/cv.md`, with the PT-BR side authored as a natural translation rather than a
 * literal one. orcaAi's `techStack` comes from `career-ops/cv-ptbr.md`, the one source that states
 * its stack (React + TypeScript + Supabase); the English CV omits it, so the PT CV supplies the
 * gap rather than a guess.
 *
 * Card 04 is Ads Reports, the internal reporting system the owner built at 8 Figure Agency and was
 * given permission to showcase. Its `techStack` is transcribed from the two private repositories'
 * own `package.json` files (`ads-report-agent` + `brain-app-ads-reports`); its description states
 * the product's outcome in the owner's own framing — manual reporting replaced by a scheduled,
 * verified narrative — rather than the PRD's implementation detail. It ships with `url` and
 * `githubUrl` null because the code is private and the deploy is not live yet — the honest state,
 * not a placeholder.
 *
 * `variant` is the spec's card variant; it rides on `metadata` because the entity has no column for
 * a layout value. Every `imageUrl` points at a screenshot shipped in `public/projects/`; the image
 * slot uses its tinted label state only while the asset loads or if it fails.
 */
export const projects: SideProject[] = [
  {
    id: 1,
    name: 'Taskion',
    tagline: { 'pt-BR': 'Gestão de tarefas com IA', en: 'AI-Powered Task Management' },
    description: {
      'pt-BR':
        'Plataforma Next.js + Supabase com fluxos OpenAI e n8n que transformam mensagens do WhatsApp em tarefas estruturadas, com categorização e priorização automáticas. Em produção.',
      en: 'Next.js + Supabase platform with OpenAI and n8n workflows that convert WhatsApp messages into structured tasks with automatic categorization and prioritization. Production-deployed.',
    },
    imageUrl: '/projects/taskion.png',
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
    tagline: { 'pt-BR': 'Gerador de orçamentos com IA', en: 'AI Quotation Generator' },
    description: {
      'pt-BR':
        'Fluxo automatizado de orçamentos com cálculo de margem de lucro, histórico de cotações e acompanhamento de status para operações comerciais de pequenos negócios.',
      en: 'Automated quotation workflow with profit-margin calculations, quote history, and status tracking for small-business sales operations.',
    },
    imageUrl: '/projects/orcaai.png',
    techStack: ['React', 'TypeScript', 'Supabase'],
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
    tagline: { 'pt-BR': 'Plataforma completa para casamentos', en: 'Full-Stack Wedding Platform' },
    description: {
      'pt-BR':
        'Sistema de gestão de casamentos (Next.js + Nest.js) com verificação de convidados por PIN e dashboard de acompanhamento de RSVP, usado em produção em um casamento real com mais de 50 convidados.',
      en: 'Wedding management system (Next.js + Nest.js) with PIN-based guest verification and RSVP tracking dashboard, used in production for a real wedding event with 50+ guests.',
    },
    imageUrl: '/projects/wedhub.png',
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
    name: 'Ads Reports',
    tagline: { 'pt-BR': 'Relatórios de anúncios no automático', en: 'Ads reporting on autopilot' },
    description: {
      'pt-BR':
        'Horas de relatórios manuais de anúncios viram uma atualização agendada e pronta para decisão. O cliente recebe um relatório que explica o que mudou e por quê, com cada número conferido na fonte antes de ser enviado.',
      en: 'Hours of manual ad reporting become one scheduled, decision-ready update. The client gets a report that explains what moved and why, with every number checked against the source before it ships.',
    },
    imageUrl: '/projects/ads-reports.png',
    techStack: ['NestJS', 'LangGraph', 'OpenAI', 'MongoDB', 'React'],
    url: null,
    githubUrl: null,
    isVisible: true,
    isFeatured: true,
    displayOrder: 3,
    metadata: { variant: 3 },
  },
]
