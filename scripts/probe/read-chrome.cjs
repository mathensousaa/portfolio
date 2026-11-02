/**
 * Reads the two prerendered documents for the phase's rendered evidence.
 *
 * One pass, no browser: both locales are static, so `.next/server/app/<locale>.html` is the served
 * text. It prints one line per fact, so the evidence file can quote the command and its output.
 */
const fs = require('node:fs')

const LOCALES = ['en', 'pt-BR']
const HEADING_IDS = [
  'sobre-heading',
  'skills-heading',
  'projetos-heading',
  'experiencia-heading',
  'contato-heading',
]
const TAG_RE = /<[^>]*>/g
const EYEBROW_PATTERN = /\b0[1-5]\s*(?:—|–|-)\s*[a-zà-ú]/i

function textOf(html) {
  return html
    .replace(TAG_RE, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function headingRegion(html, id) {
  const at = html.indexOf(`id="${id}"`)
  if (at < 0) return null
  const openAt = html.lastIndexOf('<', at)
  const closeAt = html.indexOf('</h2>', at)
  if (openAt < 0 || closeAt < 0) return null
  return html.slice(openAt, closeAt)
}

for (const locale of LOCALES) {
  const file = `.next/server/app/${locale}.html`
  const html = fs.readFileSync(file, 'utf8')
  console.log(`document ${file} bytes ${Buffer.byteLength(html, 'utf8')}`)
  console.log(`  section-heading-ids ${HEADING_IDS.filter((id) => html.includes(`id="${id}"`)).length}/5`)
  for (const id of HEADING_IDS) {
    const region = headingRegion(html, id)
    if (region === null) {
      console.log(`  ${id} MISSING`)
      continue
    }
    console.log(`  ${id} text ${JSON.stringify(textOf(region))}`)
    console.log(`  ${id} text-eyebrow-in-region ${(region.match(/text-eyebrow/g) || []).length}`)
  }
  const eyebrowNodes = (html.match(/text-eyebrow/g) || []).length
  console.log(`  text-eyebrow-in-document ${eyebrowNodes}`)
  const plains = textOf(html).match(EYEBROW_PATTERN) || []
  console.log(`  nn-dash-name-matches ${plains.length}`)
  const projects = headingRegion(html, 'projetos-heading')
  if (projects !== null) {
    const parts = textOf(projects).split(' ')
    console.log(`  projetos-order ${JSON.stringify(parts)}`)
  }
}
