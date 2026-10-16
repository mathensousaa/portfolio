import type { Profile, ResumeResponse } from '@/types/entities'

// The CV-backed mock dataset (D-09): real CV values only — nothing from the spec's unresolved
// sentinels reaches this module. The eight resource arrays are the honest intermediate state:
// each later plan supplies the resource it owns without changing this function's shape.
const PROFILE: Profile = {
  id: 1,
  name: 'Matheus de Sousa',
  title: 'AI Full-Stack Engineer',
  subtitle: 'SaaS, Backend, LLMs, Scalable Systems',
  location: 'São Paulo, Brazil',
  email: 'mhenrique.sousa43@gmail.com',
  phone: '+55 (12) 98144-3446',
  avatarUrl: null,
  summary:
    'AI engineer with 4+ years building production LLM solutions, data pipelines, and scalable web platforms. Shipped AI-powered systems that replaced manual workflows and saved 70+ hours/month for enterprise clients. Strong Python and TypeScript foundation with hands-on experience in RAG pipelines, semantic search, AI agents, and cloud infrastructure. Passionate about using technology for climate action and open-source impact.',
  metadata: {},
  updatedAt: '2026-10-16T00:00:00.000Z',
}

/** The aggregate the mock branch resolves, in the backend's own key order (D-16). */
export function getMockResume(): ResumeResponse {
  return {
    profile: PROFILE,
    socialLinks: [],
    skills: [],
    experiences: [],
    projects: [],
    education: [],
    languages: [],
    volunteering: [],
    githubMetrics: [],
  }
}
