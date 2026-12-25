// Explanations for readers of the builder. Keep implementation instructions in the skill.
export const guide = {
  'token-canary': {
    area: 'API endpoints',
    how: 'A sample API response contains a random token and a link to a matching resource. The token grants no access. The server rejects the request even when the token matches.',
    where: 'Add a separate route to the API service, outside the real sign-in and token validation code.',
    trigger: 'A client sends the exact token to the paired route. Viewing the sample or sending a different token triggers no alert.'
  },
  'endless-folders': {
    area: 'File browsers',
    how: 'An access-denied page mentions an archive snapshot. Its listing opens into a small tree of invented folders, at most three levels deep. The server never touches the real filesystem.',
    where: 'Use an unused path in a file browser, archive viewer or directory listing service.',
    trigger: 'A client opens a listed folder below the snapshot. Reading the denial page or the snapshot listing alone won’t trigger an alert.'
  },
  'context-bomb': {
    area: 'Docs & error pages',
    how: 'A document mentions a fictional revision in its metadata or an HTML comment. The reference is passive, so a normal page load won’t fetch it.',
    where: 'Put the reference in a documentation or error-page template and serve the revision from a separate path on the same site.',
    trigger: 'A client requests the exact revision with GET. Viewing the original page alone sends no alert.'
  },
  'package-trap': {
    area: 'Package registries',
    how: 'A fictional release lists a downloadable file. Its URL returns a small text response or the usual unavailable message. There is no package to install.',
    where: 'Use an isolated entry in an internal package browser. Keep it out of the indexes that builds and dependency installers use.',
    trigger: 'A client requests that release’s file with GET. The service ignores metadata requests and checks for other versions.'
  },
  'git-hook': {
    area: 'Developer portals',
    how: 'A fictional source tree lists a hook sample. Opening it returns a plain-text description. Nothing runs and no Git settings change.',
    where: 'Add the sample to an isolated file listing in a source browser or developer portal, separate from real checkouts.',
    trigger: 'A client requests the contents of the hook sample. The alert records only the file request. Browsing the list won’t trigger it.'
  },
  tarbomb: {
    area: 'Backup services',
    how: 'A backup listing names a plausible dated archive. Its URL returns a tiny archive with one text file or the usual unavailable response.',
    where: 'Use a separate backup or export listing with no connection to real backup storage.',
    trigger: 'The first GET for the named archive sends an alert. Partial requests are grouped together. The service ignores directory views and header checks.'
  },
  'file-flood': {
    area: 'Object storage',
    how: 'A collection lists four small, invented files. The service counts distinct files requested within five minutes. Repeated requests for one file count once.',
    where: 'Use an unused collection in an export or object storage browser. Keep the count separate for each collection.',
    trigger: 'The third distinct file request in the same collection within five minutes triggers one alert. A single preview won’t reach the threshold. Several visitors can contribute to the count.'
  },
  'memory-bomb': {
    area: 'Diagnostics',
    how: 'A report index points to a fictional diagnostic snapshot. The server returns a short, prewritten summary without reading process memory or generating a dump.',
    where: 'Add a separate report entry to a diagnostics dashboard or build artifact service.',
    trigger: 'A client requests the exact snapshot detail with GET. The service ignores index views and requests for other snapshots.'
  },
  'leaked-repo': {
    area: 'Source downloads',
    how: 'A fictional project page names a branch and revision. Its snapshot contains only invented documentation, with no source code, secrets or executable files.',
    where: 'Use an isolated project page in a source viewer, download portal or build archive service.',
    trigger: 'A client requests the snapshot for that revision. Project previews and real release downloads won’t trigger this alert.'
  },
  'env-canary': {
    area: 'Server configuration',
    how: 'An unused server setting holds a random value with no privileges. An audit log can reveal a direct read. If reads are invisible, a dedicated endpoint can detect later reuse of the value.',
    where: 'Use an audited secret store or a server-side configuration reader. A plain environment variable cannot report its own reads.',
    trigger: 'An unexpected direct read of that entry sends an alert. In reuse mode, only the exact value reaching the paired endpoint counts. Routine startup checks are excluded.'
  },
  'file-canary': {
    area: 'Private storage',
    how: 'A harmless file sits outside normal user workflows. The service watches its exact identity for an open or a content read, depending on what the storage system can observe.',
    where: 'Use a private folder or object store with file access auditing, or a download handler you control. A watcher that only sees edits can’t detect reads.',
    trigger: 'The audit log records an unexpected open or read of that file. The service ignores directory listings, metadata checks and recognized backup jobs.'
  }
}

function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function renderGuide(recipes) {
  return recipes.map(({ id, title }, i) => {
    const { area, how, where, trigger } = guide[id]
    return `<details id="guide-${id}"${i === 0 ? ' open' : ''}>
  <summary>
    <span class="entry-title">${escape(title)}</span>
    <span class="area">${escape(area)}</span>
    <span class="chevron" aria-hidden="true"></span>
  </summary>
  <div class="explanation">
    <h3>How it works</h3>
    <p>${escape(how)}</p>
    <h3>Where to implement it</h3>
    <p>${escape(where)}</p>
    <div class="trigger">
      <h3><svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 0 0-12 0c0 6-2 6-2 8h16c0-2-2-2-2-8M10 21h4M12 3V2"/></svg>Notification trigger</h3>
      <p>${escape(trigger)}</p>
    </div>
    <div class="guide-actions">
      <a class="sim-launch" href="#sim-${id}" aria-label="Simulate ${escape(title)}"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2l10 6-10 6z"/></svg>Simulate</a>
      <button class="pick-recipe" type="button" aria-controls="grid preview">Add to prompt</button>
      <a href="#prompt" hidden>View prompt ↑</a>
    </div>
  </div>
</details>`
  }).join('\n')
}
