// A simulated choice advances the clock. Keep only the current screen, the
// latest alert group and the four possible file timestamps. No wall timers.
export function simulate(scene, previous, choice) {
  const start = !previous
  if (!start && !previous.choices.includes(choice)) throw new Error('Action unavailable on this screen')
  const screen = start ? scene.start : scene.actions[choice]
  const seconds = start ? 0 : previous.seconds + (screen.seconds ?? 15)
  const timestamp = new Date(Date.UTC(2026, 3, 16, 14, 30, seconds)).toISOString().replace('.000Z', 'Z')
  const windowSize = 300
  const files = Object.fromEntries(Object.entries(previous?.files ?? {}).filter(
    ([, time]) => seconds - time < windowSize
  ))
  const repeat = screen.file && Object.hasOwn(files, screen.file)
  if (screen.file) files[screen.file] = seconds
  const count = Object.keys(files).length
  const hit = screen.hit || (screen.file && !repeat && count >= 3)
  let reason = screen.reason
  let alert = previous?.alert ?? null
  let lastSent = previous?.lastSent ?? null
  let notifications = previous?.notifications ?? 0
  let hits = previous?.hits ?? 0

  if (hit && alert && seconds - lastSent < windowSize) {
    hits++
    reason = 'Repeat grouped with the previous alert. No new message.'
  } else if (hit) {
    notifications++
    hits = 1
    lastSent = seconds
    reason = 'New alert for the security team.'
    // Keep this allowlist independent from the text in the simulated service.
    alert = {
      timestamp,
      event_id: scene.decoy + '-' + String(notifications).padStart(3, '0'),
      service: scene.service,
      environment: 'demo',
      decoy_id: scene.decoy,
      confidence: scene.confidence,
      subject: scene.subject,
      observation: scene.observation,
      triage: scene.triage
    }
  } else if (screen.file) {
    reason = repeat
      ? 'Repeat read. The count stays at ' + count + ' distinct files.'
      : count + ' of 3 distinct files requested in the last five minutes.'
  }
  if (alert && !hit) reason = 'No new alert. ' + reason
  return {
    screen, choices: screen.choices ?? scene.start.choices, seconds, timestamp,
    files, reason, alert, lastSent, notifications, hits
  }
}
