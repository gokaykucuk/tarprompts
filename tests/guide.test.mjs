import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readCatalog } from '../src/catalog.mjs'
import { guide, renderGuide } from '../src/guide.mjs'

const { recipes } = readCatalog()

test('the offline guide covers every prompt with placement, behavior and notification criteria', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.deepEqual(Object.keys(guide).sort(), recipes.map(r => r.id).sort())
  assert.ok(page.includes(renderGuide(recipes)))
  for (const recipe of recipes) {
    const { id, title } = recipe
    const entry = renderGuide([recipe])
    assert.equal(page.split('id="guide-' + id + '"').length, 2)
    assert.ok(entry.includes(title))
    assert.ok(entry.includes('href="#sim-' + id + '"'))
    for (const field of ['area', 'how', 'where', 'trigger']) {
      const value = guide[id][field]
      assert.ok(value.trim(), id + ' is missing ' + field)
      assert.ok(entry.includes(value.replaceAll('&', '&amp;')))
    }
  }
})

test('the guide escapes displayed text and initially opens only the first entry', () => {
  const html = renderGuide([{ ...recipes[0], title: 'Docs & <sample> "v2"' }, recipes[1]])
  assert.ok(html.includes('aria-label="Simulate Docs &amp; &lt;sample&gt; &quot;v2&quot;"'))
  assert.equal(html.match(/<details [^>]+ open>/g).length, 1)
  assert.ok(html.startsWith('<details id="guide-' + recipes[0].id + '" open>'))
})
