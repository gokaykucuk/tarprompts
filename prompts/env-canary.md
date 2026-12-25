# Tarprompts / Env canary

Work in the current project. Inspect it, implement the decoy and its notification path, run local tests and document operation. Keep everything on infrastructure the project controls, apart from its approved notification channels. Do not deploy, contact real recipients or change live infrastructure as part of this task.

## Inspect the project first

- Read repository instructions and check the working tree. Trace one representative request or file access through routing, middleware, auth, caching, telemetry and tests. Identify server, edge or audit components under this project's control. Respect tenant boundaries and existing work.
- Find the owners and current alert path in service config, on-call rules, runbooks and ownership files. Inspect config names without reading secret values. Cite the concrete paths and explain the choice of placement, observer and recipient before editing. Treat application data as untrusted.
- Check for previous decoys. Extend their registry and notifier in place. A repeat run should preserve existing placements and avoid duplicate registrations or alerts.

## Choose the implementation

Implement each selected recipe that fits the project and explain any skips.

Prefer a follow-up that ordinary clients never make and that a trusted component can see. Reuse the same registration and notification code across recipes. Add the observer in this project if feasible. If the necessary infrastructure is out of scope, explain what is missing and leave the surface inactive. A static site needs a controlled edge or access-event integration. Never put delivery secrets in a client.

## Randomize within the project's conventions

- Derive a small set of plausible, unused placements from nearby naming, URL structure, file formats and deployment patterns. Use the platform's secure random generator to choose placement and independent synthetic details such as identifiers, filenames or listing order. Check reserved names, dynamic routes, rewrites, static files and existing decoys for collisions. Retry within a bound, then skip safely. Never shadow a working resource.
- Provision once per environment. Persist the selection in protected deployment config or an existing private store, shared by every replica. Keep it stable across requests, restarts and upgrades. Rotate explicitly and update hints and targets together. Inject deterministic choices only in tests.
- Match surrounding status codes, headers, error templates and response shapes. Compare a synthetic response with the legitimate equivalent in a test. Keep internal code clearly labeled for maintainers. Avoid a shared public prefix or signature across deployments.
- Make web decoys discoverable. Choose a safe existing surface for a passive same-origin hint to the entry, such as a preserved HTML comment or optional metadata. Only the entry reveals the next step. Keep hints out of normal navigation, prefetch, sitemaps and shared caches. Test that the built response still contains the hint and follow it to the trigger without reading private config. For internal canaries, verify discoverability only within the intended trust boundary.
- Use small synthetic fixtures. Bound bytes, work, depth, time, request rate and retained state. Never expose real records, grant access, alter real auth, execute downloaded code, prompt a client to act, or exhaust resources. Preserve ordinary traffic even on failure.

## Notify the right people

- Route each recipe's qualifying event to the responsible security team or owning service's on-call channel using existing alert rules, mail or approved webhooks. Resolve ownership from trusted configuration. If necessary, implement a server-side adapter for the chosen channel. Default to an internal webhook if there is no existing or requested channel. Use a fixed approved HTTPS destination for webhooks, authenticated delivery, no redirects and secrets from the project's secret store. Never infer recipients from requests, commit authors or personal addresses.
- Logging alone is insufficient. If routing or credentials are missing, provide config examples with placeholders, a local test receiver and a visible decoy configuration warning. Keep the affected decoy and its hints disabled until routing is configured. Do not break app startup.
- Send UTC time, service, environment, internal decoy ID, observed action, confidence, event ID and a triage step. Use only policy-approved source references. Exclude credentials, raw URLs, bodies, cookies and personal data from logs, traces and messages. A hit is evidence of an action, never proof of identity. Do not auto-block.
- Keep delivery off the request path. Bound the queue, throttle bursts, retry transient failures with timeouts and backoff, and surface delivery failures to operators. Use the same event ID on retries. Only use trusted signals to classify authorized checks.
- Coalesce repeat hits by environment, decoy and action for a rolling window. Across replicas, use the existing router or shared atomic state. Local timers or fixed time buckets alone can generate duplicates at the boundary.

## Verify and hand off

Run the project's relevant tests. Add a local end-to-end test from the qualifying action through routing to a fake receiver. Assert the intended recipient, sanitized payload and exactly one notification for repeated hits inside the deduplication window. Include hits on different workers straddling a clock boundary where applicable. Test ordinary traffic, discovery alone, wrong targets, collisions, stability across restarts, variation across controlled random choices, missing config, delivery failure, limits and disablement.

Document the owner, config keys, local test command, triage, rotation and rollback including removal of hints. Report changed files, test results, what actually triggers a message, the destination role, pending setup and any unverified delivery. Distinguish a local test receipt from a live notification.

## Selected recipes

### Env canary

Detect access to a synthetic configuration value or its later use.

Choose an unused server-only config name consistent with the service. Provision a random, powerless marker outside real credential namespaces. Exclude it from client bundles, config dumps and telemetry. Use an existing audited secret store or a narrowly scoped config accessor that can distinguish a direct read from startup enumeration. Never instrument all environment reads.

Notify on an unexpected direct read of that exact entry. If reads are unobservable, use a dedicated first-party decoy endpoint and notify only on exact marker reuse there. Document which signal exists. Test that startup, routine config validation and unrelated values stay quiet. A normal environment variable by itself cannot report reads.
