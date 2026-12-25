// Shared verbatim by the static picker, CLI and Markdown build.
export function compose(catalog, ids = [], channel = 'auto') {
  const { start, rules, recipes, channels } = catalog
  if (!Object.hasOwn(channels, channel)) throw new Error('Unknown alert channel ' + channel)
  const wanted = new Set(ids)
  if ((wanted.has('auto') || wanted.has('all')) && wanted.size > 1) {
    throw new Error('Choose auto, all or specific recipes')
  }
  if (wanted.delete('all')) recipes.forEach(r => wanted.add(r.id))
  wanted.delete('auto')
  for (const id of wanted) {
    if (!recipes.some(r => r.id === id)) throw new Error('Unknown recipe ' + id)
  }
  const selected = wanted.size ? recipes.filter(r => wanted.has(r.id)) : recipes
  const all = wanted.size === recipes.length
  const title = all ? 'All compatible decoys' :
    wanted.size ? selected.map(r => r.title).join(' + ') : 'Choose for this project'
  const choice = wanted.size ? catalog.explicit : catalog.automatic
  const routing = channel === 'auto' ? '' : '\n\n' + channels[channel].instruction +
    ' This is the requested delivery method. If unavailable, provide setup instructions and leave activation disabled.'
  const body = rules.replace('## Notify the right people', '## Notify the right people' + routing)
  const details = selected.map(r => '### ' + r.text).join('\n\n')
  return '# Tarprompts / ' + title + '\n\n' + start + choice + '\n\n' + body +
    '\n\n## ' + (wanted.size ? 'Selected recipes' : 'Available recipes') + '\n\n' + details + '\n'
}
