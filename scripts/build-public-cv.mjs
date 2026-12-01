/**
 * Build a CV HTML file from one of the public markdown variants and the approved classic template.
 *
 * Usage:
 *   node scripts/build-public-cv.mjs \
 *     --input ../../career-ops/cv-public.md \
 *     --output ../../career-ops/output/cv-public-en.html \
 *     --lang en --format a4
 *
 * The parser is deliberately narrow: it understands the section shapes `career-ops/cv.md` uses
 * (summary, skill rows, company + role blocks, project blocks, education lines, language lines,
 * volunteering). It refuses to emit a document that still contains the private client name.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const argv = process.argv.slice(2)
const args = {}
for (let index = 0; index < argv.length; index += 1) {
  const arg = argv[index]
  if (!arg.startsWith('--')) continue
  const [key, ...rest] = arg.slice(2).split('=')
  if (rest.length > 0) {
    args[key] = rest.join('=')
  } else {
    const next = argv[index + 1]
    if (next && !next.startsWith('--')) {
      args[key] = next
      index += 1
    } else {
      args[key] = 'true'
    }
  }
}

const inputPath = resolve(args.input ?? '../../career-ops/cv-public.md')
const outputPath = resolve(args.output ?? '../../career-ops/output/cv-public.html')
const templatePath = resolve(
  args.template ?? '../../career-ops/templates/cv-template-classic.html',
)
const lang = args.lang ?? 'en'
const format = (args.format ?? 'a4').toLowerCase()

const page = format === 'letter' ? { width: '8.5in', label: 'letter' } : { width: '210mm', label: 'A4' }

const SECTION_TITLES = {
  en: {
    summary: 'Summary',
    skills: 'Technical Skills',
    experience: 'Experience',
    projects: 'Side Projects',
    education: 'Education',
    languages: 'Languages',
    volunteering: 'Volunteering',
  },
  'pt-BR': {
    summary: 'Resumo',
    skills: 'Habilidades Técnicas',
    experience: 'Experiência',
    projects: 'Projetos Pessoais',
    education: 'Formação Acadêmica',
    languages: 'Idiomas',
    volunteering: 'Trabalho Voluntário',
  },
}

const SECTION_ALIASES = {
  summary: ['summary', 'resumo'],
  skills: ['technical skills', 'habilidades técnicas', 'habilidades tecnicas'],
  experience: ['experience', 'experiência', 'experiencia'],
  projects: ['side projects', 'projetos pessoais'],
  education: ['education', 'formação acadêmica', 'formacao academica'],
  certifications: ['certifications', 'certificações', 'certificacoes'],
  languages: ['languages', 'idiomas'],
  volunteering: ['volunteering', 'trabalho voluntário', 'trabalho voluntario'],
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function inline(value) {
  let out = escapeHtml(value.trim())
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  return out
}

function sectionKey(heading) {
  const normalized = heading.trim().toLowerCase()
  for (const [key, aliases] of Object.entries(SECTION_ALIASES)) {
    if (aliases.includes(normalized)) return key
  }
  return null
}

const markdown = readFileSync(inputPath, 'utf8')
const lines = markdown.split(/\r?\n/)

// ── Header ────────────────────────────────────────────────────────────────────────────────────
const nameLine = lines.find((line) => line.startsWith('# '))
if (!nameLine) throw new Error(`No H1 name in ${inputPath}`)
const name = nameLine.slice(2).trim()

const contactLine = lines.find(
  (line, index) => index > lines.indexOf(nameLine) && line.includes('@') && line.includes('|'),
)
if (!contactLine) throw new Error(`No contact line in ${inputPath}`)

const contactParts = contactLine.split('|').map((part) => part.trim())
const location = contactParts[0] ?? ''
const email = contactParts[1] ?? ''
const phone = contactParts[2] ?? ''
const linkFor = (label) => {
  const part = contactParts.find((candidate) => candidate.toLowerCase().includes(label.toLowerCase()))
  if (!part) return ''
  const match = part.match(/\((https?:\/\/[^)]+)\)/)
  return match ? match[1] : ''
}

// ── Sections ──────────────────────────────────────────────────────────────────────────────────
const sections = {}
let current = null
for (const line of lines) {
  const h2 = line.match(/^##\s+(.+)$/)
  if (h2) {
    current = sectionKey(h2[1])
    if (current) sections[current] = []
    continue
  }
  if (current) sections[current].push(line)
}

function clean(linesToClean) {
  return linesToClean.map((line) => line.trim()).filter((line) => line.length > 0 && line !== '---')
}

// Summary
const summaryText = clean(sections.summary ?? []).join(' ')

// Skills
const skillsHtml = clean(sections.skills ?? [])
  .map((line) => {
    const match = line.match(/^\*\*(.+?):\*\*\s*(.+)$/)
    if (!match) return `<div class="skill-row">${inline(line)}</div>`
    return `<div class="skill-row"><strong>${escapeHtml(match[1])}:</strong> ${inline(match[2])}</div>`
  })
  .join('\n')

// Experience
const experienceHtml = []
{
  let company = null
  let descriptor = null
  let openRole = false
  let openList = false
  const closeList = () => {
    if (openList) {
      experienceHtml.push('</ul>')
      openList = false
    }
  }
  const closeRole = () => {
    closeList()
    if (openRole) {
      experienceHtml.push('</div>')
      openRole = false
    }
  }
  const closeCompany = () => {
    closeRole()
    company = null
    descriptor = null
  }

  for (const line of clean(sections.experience ?? [])) {
    const h3 = line.match(/^###\s+(.+)$/)
    if (h3) {
      closeCompany()
      company = h3[1].trim()
      continue
    }
    const italic = line.match(/^\*(?!\*)(.+)\*$/)
    if (italic) {
      descriptor = italic[1].trim()
      continue
    }
    const role = line.match(/^\*\*(.+?)\*\*\s*\|\s*(.+)$/)
    if (role) {
      closeRole()
      experienceHtml.push('<div class="job">')
      experienceHtml.push(`<div class="job-company">${inline(company ?? '')}</div>`)
      if (descriptor) {
        experienceHtml.push(`<div class="job-desc">${inline(descriptor)}</div>`)
      }
      experienceHtml.push(
        `<div class="job-meta"><strong>${inline(role[1])}</strong><span class="job-meta-right">${inline(role[2])}</span></div>`,
      )
      openRole = true
      continue
    }
    if (line.startsWith('- ')) {
      if (!openList) {
        experienceHtml.push('<ul>')
        openList = true
      }
      experienceHtml.push(`<li>${inline(line.slice(2))}</li>`)
      continue
    }
    // A plain paragraph inside a role (e.g. Vello's contract note).
    closeList()
    experienceHtml.push(`<div class="job-desc" style="font-style: normal">${inline(line)}</div>`)
  }
  closeCompany()
}

// Projects
const projectsHtml = []
{
  let open = false
  for (const line of clean(sections.projects ?? [])) {
    const h3 = line.match(/^###\s+(.+)$/)
    if (h3) {
      if (open) projectsHtml.push('</div>')
      projectsHtml.push('<div class="project">')
      projectsHtml.push(`<div class="project-title">${inline(h3[1])}</div>`)
      open = true
      continue
    }
    projectsHtml.push(`<div class="project-desc">${inline(line)}</div>`)
  }
  if (open) projectsHtml.push('</div>')
}

// Education + certifications
const educationLines = clean(sections.education ?? []).map((line) => {
  return `<div class="edu-line">${inline(line)}</div>`
})
const certificationLines = clean(sections.certifications ?? []).map((line) => {
  const text = line.startsWith('- ') ? line.slice(2) : line
  return `<div class="edu-line">• ${inline(text)}</div>`
})
const educationHtml = [...educationLines, ...certificationLines].join('\n')

// Languages
const languagesHtml = clean(sections.languages ?? [])
  .map((line) => {
    const text = line.startsWith('- ') ? line.slice(2) : line
    return `<div class="lang-line">${inline(text)}</div>`
  })
  .join('\n')

// Volunteering
const volunteeringHtml = clean(sections.volunteering ?? [])
  .map((line) => `<div class="vol-line">${inline(line)}</div>`)
  .join('\n')

const titles = SECTION_TITLES[lang] ?? SECTION_TITLES.en
const template = readFileSync(templatePath, 'utf8')

const replacements = {
  '{{LANG}}': lang,
  '{{NAME}}': escapeHtml(name),
  '{{LOCATION}}': escapeHtml(location),
  '{{EMAIL}}': escapeHtml(email),
  '{{PHONE}}': escapeHtml(phone),
  '{{LINKEDIN_URL}}': linkFor('LinkedIn'),
  '{{GITHUB_URL}}': linkFor('Github'),
  '{{PORTFOLIO_URL}}': linkFor('Portfolio'),
  '{{SECTION_SUMMARY}}': titles.summary,
  '{{SECTION_SKILLS}}': titles.skills,
  '{{SECTION_EXPERIENCE}}': titles.experience,
  '{{SECTION_PROJECTS}}': titles.projects,
  '{{SECTION_EDUCATION}}': titles.education,
  '{{SECTION_LANGUAGES}}': titles.languages,
  '{{SECTION_VOLUNTEERING}}': titles.volunteering,
  '{{SUMMARY_TEXT}}': inline(summaryText),
  '{{SKILLS}}': skillsHtml,
  '{{EXPERIENCE}}': experienceHtml.join('\n'),
  '{{PROJECTS}}': projectsHtml.join('\n'),
  '{{EDUCATION}}': educationHtml,
  '{{LANGUAGES}}': languagesHtml,
  '{{VOLUNTEERING}}': volunteeringHtml,
  '{{PAGE_WIDTH}}': page.width,
  '{{PAGE_FORMAT}}': page.label,
}

let html = template
for (const [token, value] of Object.entries(replacements)) {
  html = html.split(token).join(value)
}
// The template's contact row is missing a space after the email link; normalize it.
html = html.replace('</a>|', '</a> |')
html = html.replaceAll('|<a', '| <a')

const forbidden = [
  new RegExp('Ita' + '[uú]', 'i'),
  new RegExp('largest' + ' private bank', 'i'),
  new RegExp('maior' + ' banco privado', 'i'),
]
for (const pattern of forbidden) {
  if (pattern.test(html)) {
    throw new Error(`Refusing to write ${outputPath}: forbidden client string ${pattern}`)
  }
}

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, html)
console.log(`Wrote ${outputPath}`)
