# tarprompts

Give a coding agent a prompt that asks it to inspect your repository, implement defensive decoys in your own stack and test that the right team gets an alert. The prompts work without a hosted trap service or an account.

## Start here

1. **[Open the interactive prompt builder](https://gokaykucuk.github.io/tarprompts/)**. Keep **Choose for me** to let the agent pick one good fit, or select any combination.
2. Keep **Project default** to reuse existing incident routing, or choose **Internal webhook**, **Team email** or **On-call integration**.
3. Click **Copy prompt** and paste it into a coding agent working in the repository you own or administer. The agent needs access to the project and its tests. Keep secrets in the project's secret store.
4. Review the patch, the test receipt, the identified owner and any pending configuration before enabling a decoy. Live delivery needs separate verification.

For offline use, save [index.html](https://raw.githubusercontent.com/gokaykucuk/tarprompts/main/index.html) and open it locally. You can also paste [the automatic prompt](prompts/auto.md), [all compatible recipes](prompts/all.md) or any individual Markdown file below. Each prompt stands alone. The builder only composes text. It never opens the target repository or contacts an alert service.

## Simulate a tarpit

[Open the simulator](https://gokaykucuk.github.io/tarprompts/#simulations) or select **Simulate** in a guide entry. The attacker view shows a fictional service. The team view explains which actions stay quiet and previews the latest notification. Switch between inbox, email, on-call and webhook views without changing your prompt.

Try the [token canary](https://gokaykucuk.github.io/tarprompts/#sim-token-canary) with and without the preview token. Both requests show the same denial, but only exact reuse alerts the team. In [File flood](https://gokaykucuk.github.io/tarprompts/#sim-file-flood), open three different files within five simulated minutes. Try a repeat read or choose **Wait 5 min** to see how the count changes.

The demo runs locally with fictional data, an example clock and a five-minute alert grouping window. Each action advances the clock by 15 seconds unless labeled otherwise. No service is contacted, no files are fetched and no alerts are sent. The previews illustrate what a configured notifier could send. They do not verify live delivery.

## What every prompt requires

**Placement that fits the service.** The agent traces existing routes, error responses, storage and deployment conventions. It randomly chooses an unused location and synthetic details once per environment, checks for collisions and keeps the result consistent across replicas and restarts. A repeat run preserves the placement. Web tests follow a passive clue from an existing surface to the decoy.

**A verified route to the owner.** The agent identifies the responsible team, wires the qualifying action to its notifier and tests it with a fake receiver. If there is no notifier, the default is a configurable internal webhook. Missing routing keeps the decoy and hints inactive. The agent must report setup steps. The prompts require sanitized events, retries, bounded queues and duplicate suppression. The event design follows [OWASP's guidance on logging and monitoring](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#monitoring-of-events).

For example, in a local export service test, the normal denial response exposed an archive reference. Following it to the directory listing produced no alert. Fetching one child sent a single event to the simulated export security rotation. A second worker fetched a sibling two seconds later, across a clock boundary. The receiver still had one alert. A later visit after the rolling window expired produced a new one.

## Recipes

The [interactive guide](https://gokaykucuk.github.io/tarprompts/#guide) explains how each decoy works, where it belongs and which action triggers a notification. Open a recipe and choose **Add to prompt** to include it in the builder.

These are independent defensive adaptations of the [Tarpits.ai catalog](https://tarpits.ai/) and [Eye Security's description of its approach](https://labs.eye.security/how-tarpits-ai-started/). The catalog listed the environment and file canaries as upcoming. Both are included here.

| Prompt | What triggers a notification |
| --- | --- |
| [Token canary](prompts/token-canary.md) | Exact reuse of a powerless marker at its dedicated resource |
| [Endless folders](prompts/endless-folders.md) | A visit below a synthetic snapshot in a finite directory tree |
| [Context bomb](prompts/context-bomb.md) | A request for a revision referenced in passive document metadata |
| [Package trap](prompts/package-trap.md) | A request for a synthetic package artifact |
| [Git hook](prompts/git-hook.md) | A request for an inert hook sample in a source viewer |
| [Tarbomb](prompts/tarbomb.md) | A request for the named backup fixture |
| [File flood](prompts/file-flood.md) | Reads of three distinct objects in one small collection within five minutes |
| [Memory bomb](prompts/memory-bomb.md) | A request for a small synthetic diagnostic summary |
| [Leaked repo](prompts/leaked-repo.md) | A request for a text-only source snapshot |
| [Env canary](prompts/env-canary.md) | An audited config read or exact marker reuse, depending on visibility |
| [File canary](prompts/file-canary.md) | A verified open or content read of a specific decoy file |

The original names identify the inspiration. These versions use bounded fixtures and passive signals. They never require client execution, forged credentials, hidden instructions or resource exhaustion. A request can come from an ordinary crawler, backup job or authorized test. Treat the observed action as a lead to investigate.

## Command line

Node.js 18 or newer can compose prompts without installing dependencies. Omit the names for automatic selection. On macOS, pipe the output to `pbcopy` to copy it.

```sh
node tarprompts.mjs --list
node tarprompts.mjs
node tarprompts.mjs endless-folders file-canary --notify email
node tarprompts.mjs all --notify webhook
```

The supported delivery choices are `auto`, `webhook`, `email` and `on-call`.

## Codex skill

The optional [skill](skills/tarprompts/SKILL.md) has the same instructions. Keep the entire `skills/tarprompts/` folder together when installing it. After installation, try the following in a target project.

> Use $tarprompts to add the best-fitting decoy to this project. Reuse our current security alerts and test delivery locally.

> Use $tarprompts to implement endless folders and a file canary where they fit. Route alerts to the owning team's on-call integration.

## Maintain the library

The shared requirements live in [SKILL.md](skills/tarprompts/SKILL.md). The [recipe definitions](skills/tarprompts/references/recipes.md) supply the titles, summaries and trigger instructions. Edit those sources and rebuild the portable files. When adding a new recipe, add its picker control in [the template](src/picker.html), a matching [guide entry](src/guide.mjs) and a [simulation](src/scenarios.mjs). Extend the catalog and simulation tests.

```sh
node build.mjs
npm test
```

GitHub Pages serves the committed `index.html` from the root of `main`. Include the rebuilt files in the same commit as their sources. The `.nojekyll` file keeps the static output intact.

Tests check every subset and delivery choice, CLI errors, standalone output and generated file consistency. They validate prompt composition. Each target project's integration tests must verify the implemented behavior.
