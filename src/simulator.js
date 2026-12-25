// Bind only the local simulation controls. The prompt selection stays independent.
function mountSimulator() {
  const selector = $('sim-scenario')
  const destination = $('sim-channel')
  const controls = $('sim-choices')
  const recipes = catalog.recipes
  for (const recipe of recipes) selector.add(new Option(recipe.title, recipe.id))
  let state
  function displayMessage() {
    const event = state.alert
    $('sim-empty').hidden = !!event
    $('sim-message').hidden = !event
    $('sim-reason').textContent = state.reason
    $('sim-count').textContent = state.notifications + (state.notifications === 1 ? ' alert' : ' alerts') +
      (state.hits > 1 ? ' · ' + state.hits + ' grouped hits' : '')
    if (!event) return
    const routes = {
      auto: 'Security inbox',
      email: 'To security@example.invalid',
      webhook: 'Internal webhook',
      'on-call': 'Security on-call'
    }
    const webhook = destination.value === 'webhook'
    $('sim-target').textContent = routes[destination.value]
    $('sim-stamp').textContent = event.timestamp.slice(11, 19) + ' UTC'
    $('sim-json').hidden = !webhook
    $('sim-card').hidden = webhook
    $('sim-json').textContent = webhook ? JSON.stringify(event, null, 2) : ''
    $('sim-subject').textContent = (destination.value === 'on-call' ? '[Investigate] ' : '') + event.subject
    $('sim-observation').textContent = event.observation
    $('sim-triage').textContent = event.triage
    $('sim-fields').textContent = [
      event.service, event.environment, event.confidence + ' confidence',
      'Decoy ' + event.decoy_id, 'Event ' + event.event_id
    ].join(' · ')
  }

  function show(choice) {
    const scene = scenarios[selector.value]
    const before = state
    state = simulate(scene, choice ? before : null, choice)
    $('sim-time').textContent = state.timestamp.slice(11, 19) + ' UTC'
    $('sim-location').textContent = state.screen.title
    $('sim-status').textContent = state.screen.status
    $('sim-body').textContent = state.screen.body
    $('sim-guide').href = '#guide-' + selector.value
    if (before?.choices !== state.choices) {
      const wasFocused = controls.contains(document.activeElement)
      controls.replaceChildren()
      for (const key of state.choices) {
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.action = key
        if (scene.actions[key].file) button.className = 'file-action'
        button.textContent = scene.actions[key].label
        button.onclick = () => show(key)
        controls.append(button)
      }
      if (wasFocused) controls.firstElementChild.focus({ preventScroll: true })
    }
    for (const button of controls.children) {
      const file = scene.actions[button.dataset.action].file
      button.classList.toggle('read-file', !!file && Object.hasOwn(state.files, file))
    }
    displayMessage()
  }

  function changeScene(offset) {
    selector.selectedIndex = (selector.selectedIndex + offset + recipes.length) % recipes.length
    show()
    history.replaceState(null, '', '#sim-' + selector.value)
  }
  function followLink() {
    const recipe = recipes.find(r => location.hash === '#sim-' + r.id)
    if (!recipe) return
    selector.value = recipe.id
    show()
    $('simulations').scrollIntoView()
    selector.focus({ preventScroll: true })
  }
  selector.onchange = () => changeScene(0)
  $('sim-next').onclick = () => changeScene(1)
  $('sim-prev').onclick = () => changeScene(-1)
  $('sim-reset').onclick = () => show()
  destination.onchange = displayMessage
  channel.addEventListener('change', () => {
    destination.value = channel.value
    displayMessage()
  })
  for (const link of document.querySelectorAll('.sim-launch')) {
    link.addEventListener('click', event => {
      if (link.hash === location.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault()
        followLink()
      }
    })
  }
  window.addEventListener('hashchange', followLink)
  show()
  followLink()
}
mountSimulator()
