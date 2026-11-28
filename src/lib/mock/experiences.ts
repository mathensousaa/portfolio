import type { Experience, ExperienceBullet } from '@/types/entities'

/**
 * The six companies and their seven roles: the mock payload `docs/mockup-spec.json`
 * `data.experiences.items` mirrors, both languages on every bilingual field.
 *
 * Each company carries `roles` (D-01), earliest first, and its own role ids. ABDOU | Retail Design
 * alone has two — the Front-end Software Development Intern row and the Full-stack Software Engineer
 * row the owner's LinkedIn export records — so the data can state the real history instead of pairing
 * the latest title with the whole company tenure.
 *
 * **Every employment type here is recorded data, not a classification this module invents.** CI&T,
 * 8 Figure and ABDOU's full-stack role keep `full-time`, Vello keeps `contract` (the spec's
 * `Contrato` line), IFSP keeps `apprenticeship`, Industrial Service keeps `freelance` (the spec's
 * `Freelance` line), and only ABDOU's intern row takes `intern` — the export's `internship`, which
 * the union already carries.
 *
 * `location` is the one company fact the roles cannot derive (D-04), and it is bilingual like every
 * other content field (I18N-01): a single Portuguese string would render `Remoto` on the English
 * page. The company's span and duration are derived from the role ISO dates in
 * `src/lib/experience/dates.ts` (D-02, D-03).
 * `companyDescription` and `scopeLine` are `null` on every row. `companyLogoUrl` is the local
 * asset under `public/logos/`, never a remote URL (D-06).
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
 * This is the module's only bullet construction site, so the six rows cannot drift apart — a role
 * that gains or loses a tag changes its company's bullet list in lockstep, by construction rather
 * than by transcription.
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

// Each role's tags, hoisted so the role and its company's bullets read the same array — one
// source, two fields. ABDOU carries two role lists; its bullet list is their flattening, so every
// one of the six tags survives exactly once across the two roles.
const CI_T_SENIOR_TAGS = ['AWS', 'Terraform', 'Agentic Engineering', 'Event-Driven']
const CI_T_TAGS = ['AI-DLC', 'Distributed Systems', 'AI Governance', 'Agentic Workflows']
const FIGURE_AGENCY_TAGS = ['LLMs', 'RAG', 'n8n', 'NestJS', 'Next.js', 'Supabase']
const VELLO_TAGS = ['Shopify', 'VTEX', 'Google Ads', 'Arquitetura']
const ABDOU_INTERN_TAGS = ['Next.js', 'Vue', 'WebSocket']
const ABDOU_FULLSTACK_TAGS = ['Flask', 'Django', 'IoT']
const IFSP_TAGS = ['Vercel', 'Amazon RDS']
const INDUSTRIAL_SERVICE_TAGS = ['Next.js', 'Figma']

export const experiences: Experience[] = [
  {
    id: 1,
    companyName: 'CI&T',
    companyDescription: null,
    companyLogoUrl: '/logos/ciandt.jpg',
    location: { 'pt-BR': 'Remoto', en: 'Remote' },
    scopeLine: null,
    isVisible: true,
    displayOrder: 0,
    parentId: null,
    metadata: {},
    text: {
      'pt-BR':
        'Consultoria global de tecnologia; a atuação acontece dentro de um dos maiores bancos privados da América Latina (Itaú Unibanco, 50M+ de clientes).',
      en: "Global technology consultancy; the engagement runs inside one of Latin America's largest private banks (Itau Unibanco, 50M+ customers).",
    },
    roles: [
      {
        id: 8,
        title: 'AI Advocate',
        employmentType: 'full-time',
        startDate: '2026-06-01',
        endDate: '2026-10-01',
        description: {
          'pt-BR':
            'Evangelista de IA: ajudo times de engenharia enterprise a adotar práticas estruturadas de desenvolvimento com IA em escala. Atualmente contribuo como engenheiro técnico central no programa Acelera AI, apoiando uma transformação de larga escala em uma das maiores instituições financeiras da América Latina.',
          en: "AI Evangelist: helping enterprise engineering teams adopt structured AI development practices at scale. Currently contributing as a core technical engineer within the Acelera AI program, supporting large-scale transformation in one of Latin America's largest financial institutions.",
        },
        tags: CI_T_TAGS,
      },
      {
        id: 7,
        title: 'Senior Software Engineer',
        employmentType: 'full-time',
        startDate: '2026-10-01',
        endDate: null,
        description: {
          'pt-BR':
            'Conduzo a modernização ponta a ponta de plataformas corporativas críticas por meio de Agentic Engineering em escala. Atualmente atuo no domínio de Corporate & Investment Banking em uma das maiores instituições financeiras da América Latina, incorporando fluxos AI-first para acelerar a velocidade de entrega e a confiabilidade do produto.',
          en: "Driving end-to-end modernization of mission-critical enterprise platforms through Agentic Engineering at scale. Currently operating within the Corporate & Investment Banking domain at one of Latin America's largest financial institutions, embedding AI-first workflows to accelerate delivery velocity and product reliability.",
        },
        tags: CI_T_SENIOR_TAGS,
      },
    ],
    node: 'active',
    bullets: toTagBullets(1, [...CI_T_TAGS, ...CI_T_SENIOR_TAGS]),
    children: [],
  },
  {
    id: 2,
    companyName: '8 Figure Agency',
    companyDescription: null,
    companyLogoUrl: '/logos/8figure.jpg',
    location: {
      'pt-BR': 'Santa Mónica, Califórnia · Remoto',
      en: 'Santa Monica, California · Remote',
    },
    scopeLine: null,
    isVisible: true,
    displayOrder: 1,
    parentId: null,
    metadata: {},
    text: {
      'pt-BR':
        'Automações, agentes de IA e sistemas com LLMs para agências de marketing com mais de US$500M em receita: relatórios gerados automaticamente, pipelines com n8n, RabbitMQ, PostgreSQL e Supabase, além de RAG, embeddings e busca semântica.',
      en: 'Automations, AI agents and LLM systems for marketing agencies with over US$500M in revenue: auto-generated reports, pipelines with n8n, RabbitMQ, PostgreSQL and Supabase, plus RAG, embeddings and semantic search.',
    },
    roles: [
      {
        id: 6,
        title: 'AI Engineer',
        employmentType: 'full-time',
        startDate: '2025-10-01',
        endDate: '2026-06-01',
        description: {
          'pt-BR':
            'Automações, agentes de IA e sistemas com LLMs para agências de marketing com mais de US$500M em receita: relatórios gerados automaticamente, pipelines com n8n, RabbitMQ, PostgreSQL e Supabase, além de RAG, embeddings e busca semântica.',
          en: 'Automations, AI agents and LLM systems for marketing agencies with over US$500M in revenue: auto-generated reports, pipelines with n8n, RabbitMQ, PostgreSQL and Supabase, plus RAG, embeddings and semantic search.',
        },
        tags: FIGURE_AGENCY_TAGS,
      },
    ],
    node: 'active',
    bullets: toTagBullets(2, FIGURE_AGENCY_TAGS),
    children: [],
  },
  {
    id: 3,
    companyName: 'Vello Aceleradora de E-commerces',
    companyDescription: null,
    companyLogoUrl: '/logos/vello.jpg',
    location: {
      'pt-BR': 'São José dos Campos, SP · Presencial',
      en: 'São José dos Campos, SP · On-site',
    },
    scopeLine: null,
    isVisible: true,
    displayOrder: 2,
    parentId: null,
    metadata: {},
    text: {
      'pt-BR':
        'Liderei o desenho e a implementação de uma API unificada integrando e-commerce (Shopify, VTEX) e analytics (Google Ads, Google Analytics), definindo a arquitetura para facilitar onboarding e entregas.',
      en: 'Led the design and implementation of a unified API integrating e-commerce (Shopify, VTEX) and analytics (Google Ads, Google Analytics), defining the architecture to ease onboarding and delivery.',
    },
    roles: [
      {
        id: 5,
        title: 'Software Engineer',
        employmentType: 'contract',
        startDate: '2025-09-01',
        endDate: '2025-10-01',
        description: {
          'pt-BR':
            'Liderei o desenho e a implementação de uma API unificada integrando e-commerce (Shopify, VTEX) e analytics (Google Ads, Google Analytics), definindo a arquitetura para facilitar onboarding e entregas.',
          en: 'Led the design and implementation of a unified API integrating e-commerce (Shopify, VTEX) and analytics (Google Ads, Google Analytics), defining the architecture to ease onboarding and delivery.',
        },
        tags: VELLO_TAGS,
      },
    ],
    node: 'active',
    bullets: toTagBullets(3, VELLO_TAGS),
    children: [],
  },
  {
    id: 4,
    companyName: 'ABDOU | Retail Design',
    companyDescription: null,
    companyLogoUrl: '/logos/abdou.jpg',
    location: { 'pt-BR': 'Jacareí, SP · Presencial', en: 'Jacareí, SP · On-site' },
    scopeLine: null,
    isVisible: true,
    displayOrder: 3,
    parentId: null,
    metadata: {},
    text: {
      'pt-BR':
        'Aplicações web e sistemas interativos de ponta a ponta, com Vue, React, Next.js, Flask e Django. Chatbot de atendimento com n8n e EvolutionAPI e sistemas IoT em tempo real com Raspberry Pi e ESP32.',
      en: 'End-to-end web applications and interactive systems with Vue, React, Next.js, Flask and Django. Support chatbot with n8n and EvolutionAPI, and real-time IoT systems with Raspberry Pi and ESP32.',
    },
    roles: [
      {
        id: 3,
        title: 'Software Engineer Intern',
        employmentType: 'intern',
        startDate: '2023-07-01',
        endDate: '2024-09-01',
        description: {
          'pt-BR':
            'Reescrita e otimização de aplicações em React, Next.js e Vue, dashboards personalizáveis e totens IoT com WebSocket.',
          en: 'Rewrote and optimized React, Next.js and Vue applications, customizable dashboards and IoT kiosks with WebSocket.',
        },
        tags: ABDOU_INTERN_TAGS,
      },
      {
        id: 4,
        title: 'Software Engineer',
        employmentType: 'full-time',
        startDate: '2024-09-01',
        endDate: '2025-09-01',
        description: {
          'pt-BR':
            'Aplicações web e sistemas interativos de ponta a ponta, com Vue, React, Next.js, Flask e Django. Chatbot de atendimento com n8n e EvolutionAPI e sistemas IoT em tempo real com Raspberry Pi e ESP32.',
          en: 'End-to-end web applications and interactive systems with Vue, React, Next.js, Flask and Django. Support chatbot with n8n and EvolutionAPI, and real-time IoT systems with Raspberry Pi and ESP32.',
        },
        tags: ABDOU_FULLSTACK_TAGS,
      },
    ],
    node: 'active',
    bullets: toTagBullets(4, [...ABDOU_INTERN_TAGS, ...ABDOU_FULLSTACK_TAGS]),
    children: [],
  },
  {
    id: 5,
    companyName: 'IFSP · Instituto Federal de São Paulo',
    companyDescription: null,
    companyLogoUrl: '/logos/ifsp.jpg',
    location: { 'pt-BR': 'Jacareí, SP · Remoto', en: 'Jacareí, SP · Remote' },
    scopeLine: null,
    isVisible: true,
    displayOrder: 4,
    parentId: null,
    metadata: {},
    text: {
      'pt-BR':
        'Projeto SIRE.EDU: sistema de recomendação de produtos educacionais e metodologias de ensino, com desenvolvimento de software de meta-análise.',
      en: 'SIRE.EDU project: recommendation system for educational products and teaching methodologies, with meta-analysis software development.',
    },
    roles: [
      {
        id: 2,
        title: 'Teaching Project Scholarship Holder',
        employmentType: 'apprenticeship',
        startDate: '2023-04-01',
        endDate: '2023-12-01',
        description: {
          'pt-BR':
            'Projeto SIRE.EDU: sistema de recomendação de produtos educacionais e metodologias de ensino, com desenvolvimento de software de meta-análise.',
          en: 'SIRE.EDU project: recommendation system for educational products and teaching methodologies, with meta-analysis software development.',
        },
        tags: IFSP_TAGS,
      },
    ],
    node: 'past',
    bullets: toTagBullets(5, IFSP_TAGS),
    children: [],
  },
  {
    id: 6,
    companyName: 'Industrial Service',
    companyDescription: null,
    companyLogoUrl: '/logos/industrial-service.jpg',
    location: { 'pt-BR': 'Jacareí, SP · Remoto', en: 'Jacareí, SP · Remote' },
    scopeLine: null,
    isVisible: true,
    displayOrder: 5,
    parentId: null,
    metadata: {},
    text: {
      'pt-BR': 'Desenvolvimento da landing page da Industrial Service.',
      en: 'Developed the Industrial Service landing page.',
    },
    roles: [
      {
        id: 1,
        title: 'Web Developer',
        employmentType: 'freelance',
        startDate: '2023-02-01',
        endDate: '2023-03-01',
        description: {
          'pt-BR': 'Desenvolvimento da landing page da Industrial Service.',
          en: 'Developed the Industrial Service landing page.',
        },
        tags: INDUSTRIAL_SERVICE_TAGS,
      },
    ],
    node: 'past',
    bullets: toTagBullets(6, INDUSTRIAL_SERVICE_TAGS),
    children: [],
  },
]
