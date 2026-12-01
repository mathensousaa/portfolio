import type { Experience, ExperienceBullet } from '@/types/entities'

/**
 * The six companies and their eight roles: the mock payload `docs/mockup-spec.json`
 * `data.experiences.items` mirrors, both languages on every bilingual field.
 *
 * **Voice.** The site keeps the portfolio's own voice: one short, first-person paragraph per role,
 * not a transcript of the CV. `career-ops/cv.md` stays the source of truth for the facts (titles,
 * dates, metrics) and for the full achievement bullets; this module carries only what the card
 * needs to read like the rest of the site.
 *
 * **Confidentiality.** The public surfaces never name the bank client. CI&T's `text` carries the
 * approved client line instead, and the role copy says "one of the largest banks in Latin America"
 * — never the client's name.
 *
 * **Every employment type here is recorded data, not a classification this module invents.** CI&T,
 * 8 Figure and ABDOU's full-stack role keep `full-time`, Vello keeps `contract`, IFSP keeps
 * `apprenticeship`, Industrial Service keeps `freelance`, and only ABDOU's intern row takes `intern`.
 *
 * `location` is the one company fact the roles cannot derive (D-04), and it is bilingual like every
 * other content field (I18N-01): a single Portuguese string would render `Remoto` on the English
 * page. The company's span and duration are derived from the role ISO dates in
 * `src/lib/experience/dates.ts` (D-02, D-03).
 *
 * The company-level `bullets` relation is derived from the role tags, not transcribed: see
 * `toTagBullets` below.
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
// source, two fields.
const CI_T_SENIOR_TAGS = ['AWS', 'Terraform', 'Agentic Engineering', 'Event-Driven']
const CI_T_TAGS = ['AI-DLC', 'Distributed Systems', 'AI Governance', 'Agentic Workflows']
const FIGURE_AGENCY_TAGS = ['LLMs', 'RAG', 'n8n', 'NestJS', 'Next.js', 'Supabase']
const VELLO_TAGS = ['Shopify', 'VTEX', 'Google Ads', 'Arquitetura']
const ABDOU_INTERN_TAGS = ['Next.js', 'Vue', 'WebSocket']
const ABDOU_FULLSTACK_TAGS = ['Flask', 'Django', 'IoT']
const IFSP_TAGS = ['SIRE.EDU']
const INDUSTRIAL_SERVICE_TAGS = ['Landing Page']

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
      'pt-BR': 'Cliente: um dos maiores bancos da América Latina, 50M+ clientes.',
      en: 'Client: one of the largest banks in Latin America, 50M+ customers.',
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
            'Ajudei times de engenharia corporativos a adotar desenvolvimento assistido por IA em escala — saindo do prompt ad-hoc para padrões documentados, etapas de revisão e compliance, dentro de um dos maiores bancos da América Latina, acelerando a entrega em 30%.',
          en: 'Helped enterprise engineering teams adopt AI-assisted development at scale — moving from ad-hoc prompting to documented patterns, review stages and compliance, inside one of the largest banks in Latin America, accelerating delivery by 30%.',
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
            'Modernizo plataformas corporativas críticas com engenharia agêntica — da arquitetura à entrega. O fluxo de integração B2B que reconstruí processa 120.000+ solicitações por ano, com ~35% menos retrabalho e ~40% menos latência de envio.',
          en: 'Modernizing mission-critical enterprise platforms with agentic engineering — from architecture to delivery. The B2B integration flow I rebuilt handles 120,000+ requests a year, with ~35% less rework and ~40% lower submission latency.',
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
        'Agência de marketing com IA sediada nos EUA; clientes que gerenciam US$500M+ em receita.',
      en: 'US-based AI marketing agency; clients managing US$500M+ in revenue.',
    },
    roles: [
      {
        id: 6,
        title: 'Forward Deployed Engineer',
        employmentType: 'full-time',
        startDate: '2025-10-01',
        endDate: '2026-06-01',
        description: {
          'pt-BR':
            'Construí agentes de IA e sistemas com LLMs para agências de marketing que gerenciam US$500M+ em receita — incluindo o AdsReports, um sistema de relatórios em produção que economiza 20+ horas por semana para os clientes.',
          en: 'Built AI agents and LLM systems for marketing agencies managing US$500M+ in revenue — including AdsReports, a production reporting system that saves clients 20+ hours a week.',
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
        'Aceleradora brasileira de e-commerce com soluções SaaS. Contrato de prazo determinado para arquitetar a base de integração de dados.',
      en: 'Brazilian e-commerce accelerator with SaaS solutions. Fixed-term contract to architect the data integration backbone.',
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
            'Projetei uma API unificada para dados de e-commerce e analytics, reduzindo a latência de ingestão de 12s para menos de 3s e o onboarding de novos clientes de 2 semanas para 3 dias.',
          en: 'Designed a unified API for e-commerce and analytics data, taking ingestion latency from 12s to under 3s and cutting new-client onboarding from 2 weeks to 3 days.',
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
        'Agência de design de varejo que constrói sistemas interativos de POS, IoT e web para marcas enterprise (Ambev, Heineken, Diageo).',
      en: 'Retail design agency building interactive POS, IoT, and web systems for enterprise brands (Ambev, Heineken, Diageo).',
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
            'Reescrevi e otimizei aplicações React, Next.js e Vue, e construí totens IoT com WebSocket, Flask, Raspberry Pi e ESP32.',
          en: 'Rewrote and optimized React, Next.js and Vue applications, and built IoT kiosks with WebSocket, Flask, Raspberry Pi and ESP32.',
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
            'Construí sistemas web e IoT interativos para marcas enterprise — de apps POS em Vue.js para a Heineken a um cache de digital signage que reduziu o tráfego de rede em 99,9%.',
          en: 'Built interactive web and IoT systems for enterprise brands — from Vue.js POS apps for Heineken to a digital signage cache that cut network traffic by 99.9%.',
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
      'pt-BR': 'Instituto Federal de São Paulo — projeto de ensino (SIRE.EDU).',
      en: 'Federal Institute of São Paulo — teaching project (SIRE.EDU).',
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
            'SIRE.EDU: melhorei o design de um sistema de recomendação de produtos e metodologias de ensino, e desenvolvi o software de meta-análise de suporte.',
          en: 'SIRE.EDU: improved the design of a recommendation system for educational products and teaching methodologies, and developed the supporting meta-analysis software.',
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
      'pt-BR': 'Industrial Service — trabalho freelance de desenvolvimento web.',
      en: 'Industrial Service — freelance web development engagement.',
    },
    roles: [
      {
        id: 1,
        title: 'Web Developer',
        employmentType: 'freelance',
        startDate: '2023-02-01',
        endDate: '2023-03-01',
        description: {
          'pt-BR': 'Desenvolvi a landing page da Industrial Service.',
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
