#!/usr/bin/env node
import { parseArgs } from 'node:util'
import { readCatalog } from './src/catalog.mjs'
import { compose } from './src/compose.mjs'

try {
  const { values, positionals } = parseArgs({
    options: {
      list: { type: 'boolean', short: 'l' },
      help: { type: 'boolean', short: 'h' },
      notify: { type: 'string', default: 'auto' }
    },
    allowPositionals: true
  })
  const catalog = readCatalog()
  if (values.help) {
    console.log('Usage: node tarprompts.mjs [--list] [--notify ' + Object.keys(catalog.channels).join('|') + '] [auto|all|recipe ...]')
    console.log('Omit recipe names to let the coding agent choose one after inspecting the project.')
  } else if (values.list) {
    for (const { id, summary } of catalog.recipes) console.log(id.padEnd(19) + summary)
  } else {
    process.stdout.write(compose(catalog, positionals, values.notify))
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
