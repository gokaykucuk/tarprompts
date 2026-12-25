// Everything below is fictional display text. A choice names another local screen.
export const scenarios = {
  'token-canary': {
    service: 'reports-api', decoy: 'TC-07', confidence: 'High',
    subject: 'Preview token reused',
    observation: 'The exact preview token was presented to its paired resource. Access was denied.',
    triage: 'Check the API audit trail for related requests and scheduled tests.',
    start: {
      title: 'Report preview', status: '200 OK',
      body: '{\n  "report": "Monthly summary",\n  "preview_token": "sample-7K2",\n  "access": "restricted"\n}',
      reason: 'Opening the preview only reveals a token. The service watches for that exact value to come back.',
      choices: ['reuse', 'omit']
    },
    actions: {
      reuse: {
        label: 'Use preview token', title: 'Monthly summary', status: '403 Forbidden',
        body: 'Access denied.\n\nYou do not have permission to view this report.',
        hit: true
      },
      omit: {
        label: 'Open without token', title: 'Monthly summary', status: '403 Forbidden',
        body: 'Access denied.\n\nYou do not have permission to view this report.',
        reason: 'The service denied access, but the request contained no matching token.'
      }
    }
  },
  'endless-folders': {
    service: 'archive-browser', decoy: 'EF-12', confidence: 'Medium',
    subject: 'Archive subfolder opened',
    observation: 'A reader followed the snapshot listing into a registered child folder at depth 1.',
    triage: 'Compare the access time with approved inventory and archive jobs.',
    start: {
      title: 'Export archive', status: '403 Forbidden',
      body: 'Directory listing disabled.\n\nLast snapshot · April 16\nArchive status · Read only',
      reason: 'The denial page contains a snapshot reference. Nothing below the snapshot has been opened.',
      choices: ['snapshot', 'status']
    },
    actions: {
      snapshot: {
        label: 'View snapshot', title: 'April 16 / Snapshot', status: '200 OK',
        body: 'Name                 Type\nledger-09            Folder\nrollup-02            Folder',
        reason: 'The snapshot index is visible. Opening a listed child folder is the first qualifying action.',
        choices: ['ledger', 'rollup', 'status']
      },
      status: {
        label: 'Check status', title: 'Archive status', status: '200 OK',
        body: 'Read only\nLast snapshot · April 16\nNext refresh · April 17',
        reason: 'A status check only reads archive metadata.'
      },
      ledger: {
        label: 'Open ledger-09', title: 'April 16 / ledger-09', status: '200 OK',
        body: 'Name                 Type\nquarterly            Folder\nopening.csv          File',
        hit: true, choices: ['ledger', 'rollup', 'snapshot']
      },
      rollup: {
        label: 'Open rollup-02', title: 'April 16 / rollup-02', status: '200 OK',
        body: 'Name                 Type\nregional             Folder\nindex.csv            File',
        hit: true, choices: ['ledger', 'rollup', 'snapshot']
      }
    }
  },
  'context-bomb': {
    service: 'docs-portal', decoy: 'CB-34', confidence: 'Medium',
    subject: 'Referenced revision requested',
    observation: 'A client fetched the exact document revision mentioned only in page metadata.',
    triage: 'Check link preview activity and documentation crawler schedules.',
    start: {
      title: 'Handbook / Page details', status: '200 OK',
      body: 'Title       Release notes\nEdition     Spring\nRevision    draft-84\nVisibility  Archived',
      reason: 'Viewing page metadata leaves the referenced revision untouched.',
      choices: ['revision', 'current']
    },
    actions: {
      revision: {
        label: 'Read draft-84', title: 'Release notes / draft-84', status: '200 OK',
        body: 'Spring release notes\n\nArchived draft. See the current edition for the latest changes.',
        hit: true
      },
      current: {
        label: 'Read current edition', title: 'Release notes / Current', status: '200 OK',
        body: 'Spring release notes\n\nNavigation and accessibility updates.',
        reason: 'The current edition is a normal page. Only the draft is monitored.'
      }
    }
  },
  'package-trap': {
    service: 'artifact-catalog', decoy: 'PK-19', confidence: 'Medium',
    subject: 'Package artifact requested',
    observation: 'The service received a download request for an isolated release. It served no installable package.',
    triage: 'Check whether a dependency inventory job followed the catalog entry.',
    start: {
      title: 'Package catalog / atlas-ui', status: '200 OK',
      body: 'Release     2.4.0-rc.3\nChannel     Internal preview\nArtifact    atlas-ui-rc.3.tgz',
      reason: 'Reading release metadata is common. A request for the artifact itself triggers the decoy.',
      choices: ['artifact', 'info']
    },
    actions: {
      artifact: {
        label: 'Request artifact', title: 'atlas-ui-rc.3.tgz', status: '410 Gone',
        body: 'This build is no longer available.\n\nRetention period expired.',
        hit: true
      },
      info: {
        label: 'View release notes', title: 'Release notes', status: '200 OK',
        body: 'Release candidate 3\n\nIncludes icon updates and new translations.',
        reason: 'Reading release notes does not request the artifact.'
      }
    }
  },
  'git-hook': {
    service: 'developer-portal', decoy: 'GH-25', confidence: 'Medium',
    subject: 'Hook sample opened',
    observation: 'A client requested the plain-text hook sample. The service can only observe the file request.',
    triage: 'Review developer portal access and indexing jobs around this time.',
    start: {
      title: 'Templates / Release tools', status: '200 OK',
      body: 'Revision 9b2\n\nREADME.md             Text\npre-commit.sample     Text',
      reason: 'The directory listing exposes a filename. Only opening the sample triggers an alert.',
      choices: ['sample', 'readme']
    },
    actions: {
      sample: {
        label: 'Open hook sample', title: 'pre-commit.sample', status: '200 OK',
        body: 'Release checks\n\nThis sample describes the formatting checks used before a release.',
        hit: true
      },
      readme: {
        label: 'Read README', title: 'README.md', status: '200 OK',
        body: 'Release tools\n\nA collection of reference documents for maintainers.',
        reason: 'The README is an ordinary document. Only the hook sample is monitored.'
      }
    }
  },
  tarbomb: {
    service: 'backup-index', decoy: 'TB-08', confidence: 'Medium',
    subject: 'Backup archive requested',
    observation: 'A client requested the designated backup archive. The record covers the request only.',
    triage: 'Compare the event with authorized restore checks and backup schedules.',
    start: {
      title: 'Backups / Weekly', status: '200 OK',
      body: 'Filename    weekly-0416.tar\nCreated     April 16\nRetention   30 days',
      reason: 'The listing contains a filename. Viewing it or checking headers does not request the archive body.',
      choices: ['archive', 'headers']
    },
    actions: {
      archive: {
        label: 'Request archive', title: 'weekly-0416.tar', status: '200 OK',
        body: 'Transfer complete\n\nArchive size   2 KB\nContents       manifest.txt',
        hit: true
      },
      headers: {
        label: 'Check headers', title: 'Archive headers', status: '200 OK',
        body: 'Content-Type: application/x-tar\nContent-Length: 2048\n\nNo response body.',
        reason: 'This was a header check. Only a request for the archive body qualifies.'
      }
    }
  },
  'file-flood': {
    service: 'export-browser', decoy: 'FF-31', confidence: 'Medium',
    subject: 'Three distinct exports requested',
    observation: 'At least three different files in the same collection were requested within five minutes. This count can include multiple readers.',
    triage: 'Check the collection audit trail for scheduled previews or batch exports.',
    start: {
      title: 'Exports / Regional totals', status: '200 OK',
      body: 'north.csv      30 B\nsouth.csv      30 B\neast.csv       29 B\nwest.csv       29 B',
      reason: 'Open three different files within five simulated minutes. Reopening one file counts only once.',
      choices: ['north', 'south', 'east', 'west', 'wait']
    },
    actions: {
      ...Object.fromEntries(['north', 'south', 'east', 'west'].map((region, i) => [region, {
        label: region + '.csv', title: region + '.csv', status: '200 OK',
        body: 'region,month,total\n' + region + ',04,' + (24 + i),
        file: region
      }])),
      wait: {
        label: 'Wait 5 min', title: 'Exports / Regional totals', status: 'Idle',
        body: 'Five minutes later\n\nThe same collection is still available.',
        seconds: 300, reason: 'Five minutes have passed. Previous file requests have aged out of the count.'
      }
    }
  },
  'memory-bomb': {
    service: 'build-diagnostics', decoy: 'MB-45', confidence: 'Medium',
    subject: 'Diagnostic snapshot requested',
    observation: 'A client opened the designated snapshot detail. The service returned a fixed summary.',
    triage: 'Check build monitoring jobs and recent diagnostics access.',
    start: {
      title: 'Diagnostics / Build 618', status: '200 OK',
      body: 'Build status     Passed\nRuntime          01m 12s\nSnapshot         heap-18',
      reason: 'The build overview references a snapshot. The diagnostic details have not been opened.',
      choices: ['snapshot', 'build']
    },
    actions: {
      snapshot: {
        label: 'View heap-18', title: 'Snapshot / heap-18', status: '200 OK',
        body: 'Heap summary\n\nAllocated     42 MB\nPeak          61 MB\nFull report   Expired',
        hit: true
      },
      build: {
        label: 'View build log', title: 'Build 618 / Log', status: '200 OK',
        body: '14:12  Tests passed\n14:13  Build completed',
        reason: 'Reading a normal build log leaves the snapshot untouched.'
      }
    }
  },
  'leaked-repo': {
    service: 'source-viewer', decoy: 'LR-51', confidence: 'Medium',
    subject: 'Source snapshot requested',
    observation: 'A client requested the archive for the designated revision. The event does not establish a clone or build.',
    triage: 'Compare the request time with authorized source archiving jobs.',
    start: {
      title: 'Source / Ember tools', status: '200 OK',
      body: 'Branch      release-april\nRevision    4ca1\nSnapshot    ember-4ca1.zip',
      reason: 'Reading the project summary does not retrieve the source snapshot.',
      choices: ['snapshot', 'history']
    },
    actions: {
      snapshot: {
        label: 'Request snapshot', title: 'ember-4ca1.zip', status: '200 OK',
        body: 'Transfer complete\n\nREADME.txt\nrelease-notes.txt',
        hit: true
      },
      history: {
        label: 'View history', title: 'Revision history', status: '200 OK',
        body: '4ca1    Update documentation\n17ba    Prepare spring release',
        reason: 'The history page does not load an archive.'
      }
    }
  },
  'env-canary': {
    service: 'settings-vault', decoy: 'EC-23', confidence: 'High',
    subject: 'Canary setting read',
    observation: 'The configuration audit recorded a direct read of a server-only marker outside normal startup.',
    triage: 'Review the audited read against approved workload identities and deployment activity.',
    start: {
      title: 'Settings / Report worker', status: 'Inventory',
      body: 'Name      EXPORT_REGION_HINT\nValue     ••••••••\nScope     Server only',
      reason: 'This example uses an audited configuration store. Listing setting names leaves their values unread.',
      choices: ['read', 'metadata']
    },
    actions: {
      read: {
        label: 'Reveal value', title: 'EXPORT_REGION_HINT', status: 'Read',
        body: 'Value     sample-region-7f\nScope     Server only',
        hit: true
      },
      metadata: {
        label: 'View metadata', title: 'Setting details', status: 'Metadata',
        body: 'Scope       Server only\nCreated     April 16\nRevision    3',
        reason: 'A metadata lookup never reads the marker value.'
      }
    }
  },
  'file-canary': {
    service: 'private-storage', decoy: 'FC-62', confidence: 'High',
    subject: 'Private canary file read',
    observation: 'Storage auditing recorded an unexpected content read of the monitored file.',
    triage: 'Check storage access records for approved backup or indexing activity.',
    start: {
      title: 'Private / Operations', status: 'Directory',
      body: 'Name              Type\nrotation.txt      Text document\nhandbook          Folder',
      reason: 'This storage audit distinguishes file contents from directory listings and metadata.',
      choices: ['read', 'properties']
    },
    actions: {
      read: {
        label: 'Open rotation.txt', title: 'rotation.txt', status: 'Opened',
        body: 'Operations rotation\n\nThe spring schedule is pending review.',
        hit: true
      },
      properties: {
        label: 'View properties', title: 'File properties', status: 'Metadata',
        body: 'Type         Text document\nModified     April 16\nAccess       Private',
        reason: 'Reading file properties does not open the document contents.'
      }
    }
  }
}
