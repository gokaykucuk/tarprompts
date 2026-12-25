import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { compose } from '../src/compose.mjs'
import { readCatalog } from '../src/catalog.mjs'

const catalog = readCatalog()
const ids = catalog.recipes.map(r => r.id)
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const cli = (...args) => spawnSync(process.execPath, [
  fileURLToPath(new URL('../tarprompts.mjs', import.meta.url)), ...args
], { encoding: 'utf8', cwd: fileURLToPath(new URL('./', import.meta.url)) })

test('every catalog entry has a standalone prompt and a picker control', () => {
  const picker = read('src/picker.html')
  assert.deepEqual(ids, [
    'token-canary', 'endless-folders', 'context-bomb', 'package-trap', 'git-hook',
    'tarbomb', 'file-flood', 'memory-bomb', 'leaked-repo', 'env-canary', 'file-canary'
  ])
  for (const recipe of catalog.recipes) {
    const prompt = read('prompts/' + recipe.id + '.md')
    assert.ok(picker.includes("['" + recipe.id + "', '" + recipe.title + "'"))
    assert.equal(prompt, compose(catalog, [recipe.id]))
    assert.ok(prompt.includes(recipe.text))
    for (const other of catalog.recipes.filter(r => r !== recipe)) {
      assert.ok(!prompt.includes(other.text))
    }
  }
})

test('automatic and explicit selections use different instructions with the same full catalog', () => {
  const automatic = compose(catalog)
  const all = compose(catalog, ['all'])
  assert.equal(automatic, compose(catalog, ['auto']))
  assert.equal(all, compose(catalog, [...ids].reverse()))
  for (const { text } of catalog.recipes) {
    assert.ok(automatic.includes(text) && all.includes(text))
  }
  assert.ok(automatic.includes(catalog.automatic) && !automatic.includes(catalog.explicit))
  assert.ok(all.includes(catalog.explicit) && !all.includes(catalog.automatic))
})

test('all subsets and channels retain the shared implementation and notification requirements once', () => {
  const required = [
    catalog.start,
    "## Randomize within the project's conventions",
    "Use the platform's secure random generator",
    'Persist the selection',
    '## Notify the right people',
    'Resolve ownership from trusted configuration',
    'Keep the affected decoy and its hints disabled until routing is configured',
    'through routing to a fake receiver'
  ]
  for (let mask = 0; mask < 2 ** ids.length; mask++) {
    const chosen = ids.filter((id, i) => mask & (1 << i))
    for (const [channel, { instruction }] of Object.entries(catalog.channels)) {
      const result = compose(catalog, chosen, channel)
      assert.ok(!result.includes('references/recipes.md'))
      for (const rule of required) assert.equal(result.split(rule).length, 2, rule)
      if (instruction) assert.equal(result.split(instruction).length, 2)
      assert.equal(result.split('\n### ').length - 1, chosen.length || ids.length)
    }
  }
})

test('combining choices does not duplicate recipes or depend on selection order', () => {
  const pair = compose(catalog, ['file-canary', 'token-canary'])
  assert.equal(compose(catalog, ['token-canary', 'file-canary', 'token-canary']), pair)
  assert.ok(!pair.includes(catalog.channels.email.instruction))
  assert.ok(!pair.includes(catalog.channels.webhook.instruction))
})

test('CLI resolves its own resources and emits clean Markdown from another directory', () => {
  const run = cli('file-canary', '--notify', 'email', 'token-canary')
  assert.equal(run.status, 0)
  assert.equal(run.stderr, '')
  assert.equal(run.stdout, compose(catalog, ['token-canary', 'file-canary'], 'email'))
  assert.equal(cli().stdout, read('prompts/auto.md'))
  assert.equal(cli('all').stdout, read('prompts/all.md'))
})

test('mistyped or contradictory requests never fall back to another prompt', () => {
  for (const args of [['other'], ['auto', 'file-canary'], ['--notify','constructor'], ['all', 'auto']]) {
    const result = cli(...args)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.ok(result.stderr)
  }
})
