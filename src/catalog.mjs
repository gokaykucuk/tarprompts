import { readFileSync } from 'node:fs'

const skill = new URL('../skills/tarprompts/', import.meta.url)
const read = file => readFileSync(new URL(file, skill), 'utf8').replaceAll('\r\n', '\n').trim()

// The installable skill doubles as the source for every portable prompt.
export function readCatalog() {
  const skillBody = read('SKILL.md').replace(/^---\n[^]*?\n---\n+# Tarprompts\n+/, '')
  const marker = 'Read [the recipes](references/recipes.md).'
  const parts = skillBody.split(marker)
  if (parts.length !== 2 || parts[0].startsWith('---')) {
    throw new Error('Expected the skill header and one recipe reference in SKILL.md')
  }
  const [start, afterReference] = parts
  const [modes, ...common] = afterReference.trim().split('\n\n')
  const [explicit, automatic] = modes.split('\n').map(line => line.split(' — ')[1])
  const rules = common.join('\n\n')
  if (!explicit || !automatic || !rules.includes('## Notify the right people')) {
    throw new Error('Missing selection modes or notification instructions')
  }
  const sections = read('references/recipes.md').split(/^## /m).slice(1)
  const recipes = sections.map(section => {
    const [title, summary, ...instructions] = section.trim().split('\n\n')
    const id = title.toLowerCase().replaceAll(' ', '-')
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || ['auto', 'all'].includes(id) || !summary || !instructions.length) {
      throw new Error('Invalid recipe section ' + title)
    }
    return { id, title, summary, text: section.trim() }
  })
  if (!recipes.length || new Set(recipes.map(r => r.id)).size !== recipes.length) {
    throw new Error('Missing or duplicate recipe names')
  }
  const channels = {
    auto: { name: 'Project default', instruction: '' },
    webhook: { name: 'Internal webhook', instruction: 'Use an approved internal HTTPS webhook for owner notifications. Require a configured destination and authentication secret.' },
    email: { name: 'Team email', instruction: 'Use the approved server-side mailer or implement a configurable mail adapter. Require a verified team alias and a configured mail transport.' },
    'on-call': { name: 'On-call integration', instruction: 'Use the project’s on-call integration. Require a valid service routing key and the responsible rotation.' }
  }
  return { start, explicit, automatic, rules, recipes, channels }
}
