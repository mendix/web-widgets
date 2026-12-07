# CI reports

Test reporters and job summaries for the `Run build jobs` workflow ([`BuildJobs.yml`](../../.github/workflows/BuildJobs.yml)). Plain Node scripts, no dependencies.

## Stages

| Job               | Runs                                                                                                            | Job summary                                                                           |
| ----------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `Static checks`   | `lint`, `verify`, changelog check                                                                               | Per-package table of `lint` and `verify`, with the log of each failure                |
| `Unit tests`      | Jest (`test`)                                                                                                   | Test report (failed and flaky tests), then the test counts of each package            |
| `Component tests` | Vitest browser mode (`test:browser`)                                                                            | Same as unit tests                                                                    |
| `Build`           | `release` of the affected packages                                                                              | Per-package table, with the log of each failure                                       |
| `E2E tests (n/N)` | Playwright, one job per chunk of ~3 affected packages, up to 8; none when no package with e2e specs is affected | `E2E report` merges the chunks into one test report                                   |
| `CI summary`      | Nothing: needs every other job                                                                                  | One row per stage. Fails when any job failed; comments it on PRs from this repository |

Failed unit, component and E2E tests are also annotated in the PR diff, by the runners' own GitHub Actions reporters.

## How the reports are made

All three test runners write [CTRF](https://ctrf.io) JSON, which [ctrf-io/github-test-reporter](https://github.com/ctrf-io/github-test-reporter) turns into the test report.

- **Jest:** CI adds [`lib/jest-reporter.mjs`](lib/jest-reporter.mjs) with `--reporters`, so no Jest config changes. It writes `<package>/.ctrf/unit.json`.
- **Vitest:** [the shared config](../component-tests/vitest.config.mjs) adds [`lib/vitest-reporter.mjs`](lib/vitest-reporter.mjs) on GitHub Actions. It writes `<package>/.ctrf/component.json`.
- **Playwright:** `playwright-ctrf-json-reporter` in [the shared config](../run-e2e/playwright.config.cjs).

Each test has the package as its suite, so failures read `@mendix/badge-web - Badge › renders`. A test file that fails to load becomes a failed test, because otherwise it would not show up at all.

The `.ctrf` reports are turbo outputs of `test` and `test:browser`: when turbo restores a task from cache, it restores its report too, so cached packages still count.

The per-package tables come from turbo's run summaries (`turbo run --summarize`, in `.turbo/runs`).

## Scripts

```sh
# Per-package table of the turbo runs in .turbo/runs; --ctrf adds each package's test counts
node bin/turbo-summary.mjs --title "Unit tests per package" --task test --ctrf unit

# One-line result of CTRF reports, as the `details` output for the CI summary
node bin/test-stats.mjs "packages/*/*/.ctrf/unit.json"

# The CI summary of the jobs in NEEDS (the workflow's `toJSON(needs)`)
NEEDS='{"unit-tests":{"result":"success","outputs":{}}}' node bin/ci-summary.mjs --stage "unit-tests=Unit tests"
```

Outside GitHub Actions they print the markdown instead of writing the job summary.

To see the reports of a local run, add the Jest reporter yourself:

```sh
pnpm run test --filter=@mendix/badge-web -- --testLocationInResults --reporters=default --reporters="$PWD/automation/ci-reports/lib/jest-reporter.mjs"
```

## Tests

```sh
pnpm --filter @mendix/ci-reports run test
```
