import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { readCatalog } from './src/catalog.mjs'
import { compose } from './src/compose.mjs'
import { renderGuide } from './src/guide.mjs'
import { scenarios } from './src/scenarios.mjs'
import { simulate } from './src/simulation.mjs'

const root = new URL('./', import.meta.url)
const read = file => readFileSync(new URL(file, root), 'utf8')
const check = process.argv.includes('--check')
const catalog = readCatalog()
const inlineData = value => JSON.stringify(value).replaceAll('<', '\\u003c')
const html = read('src/picker.html')
  .replace('<!-- SIMULATOR -->', () => read('src/simulator.html').trimEnd())
  .replace('/* SIMULATOR_CSS */', () => read('src/simulator.css').trimEnd())
  .replace('/* SIMULATOR_JS */', () => [
    'const scenarios = ' + inlineData(scenarios), simulate.toString(), read('src/simulator.js').trimEnd()
  ].join('\n'))
  .replace('<!-- GUIDE -->', () => renderGuide(catalog.recipes))
  .replace('/* CATALOG */', () => 'const catalog = ' + inlineData(catalog))
  .replace('/* COMPOSE */', () => compose.toString())

const files = new Map([
  ['index.html', html],
  ['prompts/auto.md', compose(catalog)],
  ['prompts/all.md', compose(catalog, ['all'])]
])
for (const { id } of catalog.recipes) files.set('prompts/' + id + '.md', compose(catalog, [id]))
const dir = new URL('prompts/', root)
if (!check) mkdirSync(dir, { recursive: true })
for (const name of readdirSync(dir)) {
  if (name.endsWith('.md') && !files.has('prompts/' + name)) {
    throw new Error('Review obsolete prompt ' + fileURLToPath(new URL(name, dir)))
  }
}
for (const [file, content] of files) {
  if (check) {
    if (read(file) !== content) throw new Error(file + ' is stale. Run node build.mjs')
  } else {
    writeFileSync(new URL(file, root), content)
  }
}
console.log((check ? 'Verified ' : 'Built ') + (files.size - 1) + ' prompts and the offline picker.')
