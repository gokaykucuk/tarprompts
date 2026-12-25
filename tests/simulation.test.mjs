import test from 'node:test'
import assert from 'node:assert/strict'
import { readCatalog } from '../src/catalog.mjs'
import { scenarios } from '../src/scenarios.mjs'
import { simulate } from '../src/simulation.mjs'

const paths = {
  'token-canary': ['omit', 'reuse'],
  'endless-folders': ['status', 'snapshot', 'ledger'],
  'context-bomb': ['current', 'revision'],
  'package-trap': ['info', 'artifact'],
  'git-hook': ['readme', 'sample'],
  tarbomb: ['headers', 'archive'],
  'file-flood': ['north', 'south', 'north', 'east'],
  'memory-bomb': ['build', 'snapshot'],
  'leaked-repo': ['history', 'snapshot'],
  'env-canary': ['metadata', 'read'],
  'file-canary': ['properties', 'read']
}

test('every guide recipe has a distinct simulation with reachable actions', () => {
  const ids = readCatalog().recipes.map(recipe => recipe.id).sort()
  assert.deepEqual(Object.keys(scenarios).sort(), ids)
  assert.deepEqual(Object.keys(paths).sort(), ids)
  assert.equal(new Set(Object.values(scenarios).map(s => s.decoy)).size, ids.length)
  for (const scene of Object.values(scenarios)) {
    const reachable = new Set(scene.start.choices)
    for (const key of reachable) {
      const action = scene.actions[key]
      assert.ok(action.label && action.title && action.status && action.body)
      for (const child of action.choices ?? []) reachable.add(child)
    }
    assert.deepEqual([...reachable].sort(), Object.keys(scene.actions).sort())
  }
})

for (const [id, actions] of Object.entries(paths)) {
  test(id + ' stays quiet up to the qualifying action and groups subsequent hits', () => {
    const scene = scenarios[id]
    let state = simulate(scene)
    for (const key of actions) {
      assert.equal(state.notifications, 0)
      assert.equal(state.alert, null)
      assert.ok(state.reason)
      state = simulate(scene, state, key)
    }
    assert.equal(state.notifications, 1)
    assert.equal(state.hits, 1)
    assert.equal(state.alert.timestamp, state.timestamp)
    assert.equal(state.alert.decoy_id, scene.decoy)
    assert.equal(state.alert.service, scene.service)
    assert.ok(state.alert.triage && state.alert.subject && state.alert.observation)
    assert.ok(!JSON.stringify(state.alert).includes(state.screen.body))
    const grouped = simulate(scene, state, id === 'file-flood' ? 'west' : actions.at(-1))
    assert.equal(grouped.notifications, 1)
    assert.equal(grouped.alert, state.alert)
    assert.equal(grouped.hits, 2)
    assert.equal(state.hits, 1)
    const reset = simulate(scene)
    assert.equal(reset.alert, null)
    assert.equal(reset.seconds, 0)
    assert.deepEqual(reset.files, {})
  })
}

test('the attacker sees the same denial and the alert omits the preview token', () => {
  const scene = scenarios['token-canary']
  const start = simulate(scene)
  const quiet = simulate(scene, start, 'omit')
  const hit = simulate(scene, start, 'reuse')
  for (const key of ['body', 'status', 'title']) assert.equal(hit.screen[key], quiet.screen[key])
  const marker = JSON.parse(start.screen.body).preview_token
  assert.ok(marker && !JSON.stringify(hit.alert).includes(marker))
  const later = simulate(scene, hit, 'omit')
  assert.equal(later.alert, hit.alert)
  assert.match(later.reason, /No new alert/)
})

test('the threshold depends on distinct objects inside a five-minute window', () => {
  const scene = scenarios['file-flood']
  let state = simulate(scene)
  for (const action of ['north', 'north', 'south', 'wait', 'west', 'east', 'west']) {
    state = simulate(scene, state, action)
    assert.equal(state.notifications, 0)
  }
  assert.deepEqual(Object.keys(state.files), ['west', 'east'])
  state = simulate(scene, state, 'south')
  assert.equal(state.notifications, 1)
  assert.equal(simulate(scene, state, 'south').hits, 1)
  for (const action of ['wait', 'north', 'east', 'south']) state = simulate(scene, state, action)
  assert.equal(state.notifications, 2)
  assert.equal(state.hits, 1)
  assert.equal(state.alert.event_id, 'FF-31-002')
})

test('only the snapshot screen offers entry into a child folder', () => {
  const scene = scenarios['endless-folders']
  const start = simulate(scene)
  assert.throws(() => simulate(scene, start, 'ledger'), /unavailable/)
  const listing = simulate(scene, start, 'snapshot')
  assert.equal(listing.alert, null)
  for (const key of ['ledger', 'rollup']) assert.equal(simulate(scene, listing, key).notifications, 1)
})

test('alert grouping spans clock boundaries and expires five minutes after the first event', () => {
  const scene = scenarios['file-canary']
  let state = simulate(scene)
  for (let i = 0; i < 20; i++) state = simulate(scene, state, 'read')
  assert.equal(state.notifications, 1)
  assert.equal(state.hits, 20)
  const next = simulate(scene, state, 'read')
  assert.equal(next.notifications, 2)
  assert.notEqual(next.alert.event_id, state.alert.event_id)
})
