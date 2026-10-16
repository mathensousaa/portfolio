import type { Experience, ExperienceBullet } from '@/types/entities'

/**
 * The six spec-authored roles (D-08), copied verbatim from `docs/mockup-spec.json`
 * `data.experiences.items` — both languages on every bilingual field (D-05), the ABDOU sub-role
 * nested at index 3 rather than flattened, and the employment type taken from each item's own
 * `meta` line.
 *
 * Two gaps are declared rather than guessed. The spec carries no company description and its `meta`
 * already states the location as prose, so `companyDescription` and `location` stay `null` and the
 * free-text `meta` remains the field a section renders. `startDate` / `endDate` are the backend's
 * required ISO columns and the spec states the period as prose only — each pair below is the
 * month-precision reading of that item's own `period.en` ("Jun 2026 – Present" -> `2026-06-01`,
 * end `null`), never a new fact.
 *
 * The `bullets` relation is derived, not transcribed: see `toTagBullets` below.
 */

/** The one category a tag-derived bullet carries. Declared once, beside its single mapper. */
const TAG_BULLET_CATEGORY = 'tech'

/**
 * Bullet ids must be unique across the aggregate while staying derivable from the row they belong
 * to, so a row's bullet id is `experienceId * BULLET_ID_STRIDE + tagIndex`. The stride exceeds any
 * row's tag count, so two rows can never produce the same id.
 */
const BULLET_ID_STRIDE = 100

/**
 * The spec's own `implementation.dataContract` mapping for `data.experiences.items`: one
 * `ExperienceBullet` per tag, in tag order.
 *
 * This is the module's only bullet construction site, so the six rows cannot drift apart — a row
 * that gains or loses a tag changes its bullet list in lockstep, by construction rather than by
 * transcription.
 */
function toTagBullets(experienceId: number, tags: readonly string[]): ExperienceBullet[] {
  return tags.map((tag, index) => ({
    id: experienceId * BULLET_ID_STRIDE + index,
    experienceId,
    content: tag,
    category: TAG_BULLET_CATEGORY,
    isHighlighted: false,
    displayOrder: index,
  }))
}

// Each row's tags, hoisted so `tags` and `bullets` read the same array — one source, two fields.
const CI_T_TAGS = ['AI-DLC', 'Distributed Systems', 'AI Governance', 'Agentic Workflows']
const FIGURE_AGENCY_TAGS = ['LLMs', 'RAG', 'n8n', 'NestJS', 'Next.js', 'Supabase']
const VELLO_TAGS = ['Shopify', 'VTEX', 'Google Ads', 'Arquitetura']
const ABDOU_TAGS = ['Next.js', 'Vue', 'Flask', 'Django', 'IoT', 'WebSocket']
const IFSP_TAGS = ['Vercel', 'Amazon RDS']
const INDUSTRIAL_SERVICE_TAGS = ['Next.js', 'Figma']

export const experiences: Experience[] = [
  {
    id: 1,
    companyName: 'CI&T',
    companyDescription: null,
    companyLogoUrl: null,
    role: 'Senior AI Engineer',
    location: null,
    employmentType: 'full-time',
    startDate: '2026-06-01',
    endDate: null,
    scopeLine: null,
    isVisible: true,
    displayOrder: 0,
    parentId: null,
    metadata: {},
    period: { 'pt-BR': 'jun 2026 – atual', en: 'Jun 2026 – Present' },
    meta: { 'pt-BR': 'Tempo integral · Remoto', en: 'Full-time · Remote' },
    text: {
      'pt-BR':
        'AI Evangelist no programa Acelera AI: levo práticas estruturadas de desenvolvimento com IA (AI-DLC) a times de engenharia de uma das maiores instituições financeiras da América Latina, com automações que elevam produtividade e qualidade em ambientes regulados.',
      en: "AI Evangelist in the Acelera AI program: I bring structured AI-driven development practices (AI-DLC) to engineering teams at one of Latin America's largest financial institutions, with automations that raise productivity and quality in regulated environments.",
    },
    sub: null,
    tags: CI_T_TAGS,
    node: 'active',
    bullets: toTagBullets(1, CI_T_TAGS),
    children: [],
  },
  {
    id: 2,
    companyName: '8 Figure Agency',
    companyDescription: null,
    companyLogoUrl: null,
    role: 'AI Engineer',
    location: null,
    employmentType: 'full-time',
    startDate: '2025-10-01',
    endDate: '2026-06-01',
    scopeLine: null,
    isVisible: true,
    displayOrder: 1,
    parentId: null,
    metadata: {},
    period: { 'pt-BR': 'out 2025 – jun 2026', en: 'Oct 2025 – Jun 2026' },
    meta: {
      'pt-BR': 'Tempo integral · Santa Mónica, Califórnia · Remoto',
      en: 'Full-time · Santa Monica, California · Remote',
    },
    text: {
      'pt-BR':
        'Automações, agentes de IA e sistemas com LLMs para agências de marketing com mais de US$500M em receita: relatórios gerados automaticamente, pipelines com n8n, RabbitMQ, PostgreSQL e Supabase, além de RAG, embeddings e busca semântica.',
      en: 'Automations, AI agents and LLM systems for marketing agencies with over US$500M in revenue: auto-generated reports, pipelines with n8n, RabbitMQ, PostgreSQL and Supabase, plus RAG, embeddings and semantic search.',
    },
    sub: null,
    tags: FIGURE_AGENCY_TAGS,
    node: 'active',
    bullets: toTagBullets(2, FIGURE_AGENCY_TAGS),
    children: [],
  },
  {
    id: 3,
    companyName: 'Vello Aceleradora de E-commerces',
    companyDescription: null,
    companyLogoUrl: null,
    role: 'Full-stack Software Engineer',
    location: null,
    employmentType: 'contract',
    startDate: '2025-09-01',
    endDate: '2025-10-01',
    scopeLine: null,
    isVisible: true,
    displayOrder: 2,
    parentId: null,
    metadata: {},
    period: { 'pt-BR': 'set 2025 – out 2025', en: 'Sep 2025 – Oct 2025' },
    meta: {
      'pt-BR': 'Contrato · São José dos Campos, SP · Presencial',
      en: 'Contract · São José dos Campos, SP · On-site',
    },
    text: {
      'pt-BR':
        'Liderei o desenho e a implementação de uma API unificada integrando e-commerce (Shopify, VTEX) e analytics (Google Ads, Google Analytics), definindo a arquitetura para facilitar onboarding e entregas.',
      en: 'Led the design and implementation of a unified API integrating e-commerce (Shopify, VTEX) and analytics (Google Ads, Google Analytics), defining the architecture to ease onboarding and delivery.',
    },
    sub: null,
    tags: VELLO_TAGS,
    node: 'active',
    bullets: toTagBullets(3, VELLO_TAGS),
    children: [],
  },
  {
    id: 4,
    companyName: 'ABDOU | Retail Design',
    companyDescription: null,
    companyLogoUrl: null,
    role: 'Full-stack Software Engineer',
    location: null,
    employmentType: 'full-time',
    startDate: '2023-07-01',
    endDate: '2025-09-01',
    scopeLine: null,
    isVisible: true,
    displayOrder: 3,
    parentId: null,
    metadata: {},
    period: { 'pt-BR': 'jul 2023 – set 2025', en: 'Jul 2023 – Sep 2025' },
    meta: {
      'pt-BR': '2 anos 3 meses · Jacareí, SP · Presencial',
      en: '2 yrs 3 mos · Jacareí, SP · On-site',
    },
    text: {
      'pt-BR':
        'Aplicações web e sistemas interativos de ponta a ponta, com Vue, React, Next.js, Flask e Django. Chatbot de atendimento com n8n e EvolutionAPI e sistemas IoT em tempo real com Raspberry Pi e ESP32.',
      en: 'End-to-end web applications and interactive systems with Vue, React, Next.js, Flask and Django. Support chatbot with n8n and EvolutionAPI, and real-time IoT systems with Raspberry Pi and ESP32.',
    },
    sub: {
      role: 'Front-end Software Development Intern',
      period: { 'pt-BR': 'jul 2023 – set 2024', en: 'Jul 2023 – Sep 2024' },
      text: {
        'pt-BR':
          'Reescrita e otimização de aplicações em React, Next.js e Vue, dashboards personalizáveis e totens IoT com WebSocket.',
        en: 'Rewrote and optimized React, Next.js and Vue applications, customizable dashboards and IoT kiosks with WebSocket.',
      },
    },
    tags: ABDOU_TAGS,
    node: 'active',
    bullets: toTagBullets(4, ABDOU_TAGS),
    children: [],
  },
  {
    id: 5,
    companyName: 'IFSP · Instituto Federal de São Paulo',
    companyDescription: null,
    companyLogoUrl: null,
    role: 'Bolsista de Projeto de Ensino',
    location: null,
    employmentType: 'apprenticeship',
    startDate: '2023-04-01',
    endDate: '2023-12-01',
    scopeLine: null,
    isVisible: true,
    displayOrder: 4,
    parentId: null,
    metadata: {},
    period: { 'pt-BR': 'abr 2023 – dez 2023', en: 'Apr 2023 – Dec 2023' },
    meta: {
      'pt-BR': 'Aprendizagem · Jacareí, SP · Remoto',
      en: 'Apprenticeship · Jacareí, SP · Remote',
    },
    text: {
      'pt-BR':
        'Projeto SIRE.EDU: sistema de recomendação de produtos educacionais e metodologias de ensino, com desenvolvimento de software de meta-análise.',
      en: 'SIRE.EDU project: recommendation system for educational products and teaching methodologies, with meta-analysis software development.',
    },
    sub: null,
    tags: IFSP_TAGS,
    node: 'past',
    bullets: toTagBullets(5, IFSP_TAGS),
    children: [],
  },
  {
    id: 6,
    companyName: 'Industrial Service',
    companyDescription: null,
    companyLogoUrl: null,
    role: 'Web Developer',
    location: null,
    employmentType: 'freelance',
    startDate: '2023-02-01',
    endDate: '2023-03-01',
    scopeLine: null,
    isVisible: true,
    displayOrder: 5,
    parentId: null,
    metadata: {},
    period: { 'pt-BR': 'fev 2023 – mar 2023', en: 'Feb 2023 – Mar 2023' },
    meta: { 'pt-BR': 'Freelance · Jacareí, SP · Remoto', en: 'Freelance · Jacareí, SP · Remote' },
    text: {
      'pt-BR': 'Desenvolvimento da landing page da Industrial Service.',
      en: 'Developed the Industrial Service landing page.',
    },
    sub: null,
    tags: INDUSTRIAL_SERVICE_TAGS,
    node: 'past',
    bullets: toTagBullets(6, INDUSTRIAL_SERVICE_TAGS),
    children: [],
  },
]
