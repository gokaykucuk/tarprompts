# Decoy recipes

## Token canary

Detect reuse of an inert token from a synthetic API response.

Use a project with an API and a private server-side observer. Choose an unused API variant and generate a random opaque marker with no privileges. Expose it only in a decoy response alongside a matching same-origin decoy resource. Keep it outside every real token issuer and validator. Never collect submitted credentials or permit a session.

Notify on exact reuse of this marker at that resource. Discard arbitrary inputs immediately and return the normal rejection in every case. Test that discovery, other tokens and use on unrelated routes stay quiet, and that no token appears in telemetry. Verify that real authorization is unchanged.

## Endless folders

Track exploration of a small, finite directory tree.

Use a project with a file browser, archive area or generated directory listings. Choose a plausible unused root. Its ordinary denial page can mention one synthetic snapshot in an inert metadata field. Generate a stable virtual tree with randomized child names, at most three levels, three children per node and a small terminal listing. Use exact registered nodes, with no filesystem lookups or recursive generation from user input.

Notify on a GET of a known child below the snapshot. Include depth as a bounded integer. Test that the root, snapshot alone, HEAD, unrelated children and excessive depth stay quiet and that traversal terminates.

## Context bomb

Observe a follow-up request from an otherwise unused document reference.

Choose an unused documentation or error-page variant. Put a short factual reference to a synthetic revision in its metadata or a preserved comment. Randomize the document family, revision and matching same-origin path using local conventions. Keep the reference passive, without instructions, redirects, executable markup, hidden commands or automatic requests.

Notify on an explicit GET of the exact referenced revision and serve a small inert response. Test the final rendered document, link preview behavior and ordinary browser loads. Ensure the initial view never triggers a notification. Describe the observation as reference access, with no inference about the reader.

## Package trap

Detect retrieval of a synthetic package artifact.

Use an existing internal artifact browser or package metadata service. Choose an unused private namespace and a release label that fits its conventions. Serve isolated synthetic metadata referencing a same-origin artifact with a random ID. Keep the entry out of dependency resolution, real indexes, lockfiles, CI and public registries. Return a normal unavailable response or tiny inert text for the artifact. Never publish or supply an installable package or lifecycle script.

Notify on a GET for that exact artifact. Test that metadata inspection, dependency resolution, HEAD and other versions are quiet. Report artifact requests only. Installation is unobservable.

## Git hook

Detect access to a hook reference through a synthetic source browser.

Use a repository viewer or developer portal. Choose an unused project alias and a randomized synthetic revision. Add a passive entry for a hook sample in an isolated file index. Serve only a short plain-text description at its exact child URL. Keep the fixture outside real checkouts and Git configuration. Never create an executable hook or modify a developer's tooling.

Notify when the sample body is requested by GET. Test that indexing and ordinary repository browsing stay quiet, the sample cannot execute, and the real source tree is untouched. The signal is a file request, never proof of execution.

## Tarbomb

Detect a request for a decoy backup archive.

Choose an unused backup or export namespace. Derive a plausible synthetic date, rotation suffix and filename from local patterns. Reference that exact object from an isolated backup index. Use a tiny fixed fixture containing one short text entry with a safe relative name, or a standard unavailable response. No links, special entries, nesting, amplification or access to backup storage.

Notify on the first GET for the exact archive, coalescing range requests. Test that viewing the index and HEAD are quiet. Assert size bounds for both served bytes and unpacked content if an archive exists. Record only the request, never extraction.

## File flood

Recognize several distinct object reads in a bounded collection.

Use a service that lists exports or stored objects. Choose an unused collection and generate four small synthetic siblings with randomized names and ordering. Use a fixed manifest and inert bodies. Avoid creating files on demand. No real bucket access, bulk downloads or automatic fetching.

Notify once when three distinct siblings are requested by GET within five minutes for the same decoy instance and approved correlation scope. Use bounded expiring state. If only collection-level correlation is possible, label it aggregate activity. Test duplicates, HEAD, a single preview, expiry, concurrent requests and isolation between collections. Never infer a single actor from shared state.

## Memory bomb

Detect a request for a synthetic diagnostic snapshot.

Use a service with diagnostic reports or build artifacts. Choose a plausible unused report family and random snapshot ID. Add an inert detail reference to an isolated manifest. Serve a small, precomputed summary with ordinary response metadata. Never inspect a live process, allocate based on input, advertise a false length or return an actual memory dump.

Notify on a GET of the exact snapshot detail. Test the manifest alone, unrelated IDs and unsupported requests. Assert a fixed response budget even for large size or range parameters. Report a diagnostic request without claiming any effect on a client.

## Leaked repo

Observe retrieval of a synthetic source snapshot.

Use a source viewer, source download page or build archive service. Choose an unused project alias, branch label and revision. Create a decoy-only repository summary and a matching snapshot reference. Back it with a fixed, small text-only fixture containing invented documentation. Keep the fixture separate from real repositories, build pipelines, Git metadata and package tooling. Exclude source, credentials, scripts and configuration from the real project.

Notify on a GET of the exact revision's snapshot. Test that summaries, previews, other revisions and ordinary project downloads are quiet. Verify fixture contents and size. Report a snapshot request without claiming a clone or build.

## Env canary

Detect access to a synthetic configuration value or its later use.

Choose an unused server-only config name consistent with the service. Provision a random, powerless marker outside real credential namespaces. Exclude it from client bundles, config dumps and telemetry. Use an existing audited secret store or a narrowly scoped config accessor that can distinguish a direct read from startup enumeration. Never instrument all environment reads.

Notify on an unexpected direct read of that exact entry. If reads are unobservable, use a dedicated first-party decoy endpoint and notify only on exact marker reuse there. Document which signal exists. Test that startup, routine config validation and unrelated values stay quiet. A normal environment variable by itself cannot report reads.

## File canary

Detect an unexpected content read of a harmless file.

Use an existing storage audit stream, reliable file-open audit source or controlled download handler. Choose a random unused name and location inside an approved non-public area, outside normal customer workflows. Create a tiny synthetic file with ordinary permissions, no links and no executable content. Track its exact object identity and update the observer on rotation. Never scan unrelated files.

Notify on an unexpected content read or audited open, naming precisely which operation is observable. Distinguish listings, stat calls and trusted backup or indexing jobs. Test metadata-only access, ordinary jobs, an unrelated file and the matching read. A modification-only filesystem watcher cannot establish a read.
