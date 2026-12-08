# CI reports

Test reporters and job summaries for the `Run build jobs` workflow ([`BuildJobs.yml`](../../.github/workflows/BuildJobs.yml)). Plain Node scripts, no dependencies.

## Stages

| Job               | Runs                                                                                                            | Job summary                                                                                                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Static checks`   | `lint`, `verify`, changelog check                                                                               | Per-package table of `lint` and `verify`, with the log of each failure                                                                                                                         |
| `Unit tests`      | Jest (`test`)                                                                                                   | One table with a row per package and a total, then each failed test with its error                                                                                                             |
| `Component tests` | Vitest browser mode (`test:browser`)                                                                            | Same as unit tests                                                                                                                                                                             |
| `Build`           | `release` of the affected packages                                                                              | Per-package table, with the log of each failure                                                                                                                                                |
| `E2E tests (n/N)` | Playwright, one job per chunk of ~3 affected packages, up to 8; none when no package with e2e specs is affected | `E2E report`: the same table, over all chunks                                                                                                                                                  |
| `CI result`       | Nothing: needs every other job                                                                                  | One row per stage, also as a PR comment (except when a newer push cancelled the run). Its last step fails when a stage failed or was cancelled; the summary step only fails if it can't report |

Failed unit, component and E2E tests are also annotated in the PR diff, by the runners' own GitHub Actions reporters.

## How the reports are made

All three test runners write [CTRF](https://ctrf.io) JSON, which [`bin/test-summary.mjs`](bin/test-summary.mjs) turns into one summary per stage. Below the table it lists what the table can't show: each failed test with its error, the log of a package that failed without a failed test (a type error, a dependency that didn't build), flaky tests, and the number of known bugs (`test.fails`).

- **Jest:** CI adds [`lib/jest-reporter.mjs`](lib/jest-reporter.mjs) with `--reporters`, so no Jest config changes. It writes `<package>/.ctrf/unit.json`.
- **Vitest:** [the shared config](../component-tests/vitest.config.mjs) adds [`lib/vitest-reporter.mjs`](lib/vitest-reporter.mjs) on GitHub Actions. It writes `<package>/.ctrf/component.json`.
- **Playwright:** `playwright-ctrf-json-reporter` in [the shared config](../run-e2e/playwright.config.cjs).

Our reporters record each test's package; for Playwright it comes from the file path. A test file that fails to load, or a failing `beforeAll`/`afterAll`, becomes a failed test, because otherwise it would not show up at all.

The runners' own job summaries are off: every package runs its tests on its own, so they would repeat once per package.

The `.ctrf` reports are turbo outputs of `test` and `test:browser`: when turbo restores a task from cache, it restores its report too, so cached packages still count.

Which packages ran, failed or came from cache comes from turbo's run summaries (`turbo run --summarize`, in `.turbo/runs`).

## Scripts

```sh
# Summary of a test stage from CTRF reports; --task adds the packages of the turbo runs in .turbo/runs
node bin/test-summary.mjs --title "Unit tests" --reports "packages/*/*/.ctrf/unit.json" --task test

# Per-package table of turbo tasks without test reports, such as lint and verify
node bin/turbo-summary.mjs --title "Static checks" --task lint --task verify

# The CI summary of the jobs in NEEDS (the workflow's `toJSON(needs)`); sets the `problems` output
NEEDS='{"unit-tests":{"result":"success","outputs":{}}}' node bin/ci-summary.mjs --stage "unit-tests=Unit tests"
```

Outside GitHub Actions they print the markdown instead of writing the job summary. On GitHub Actions they also set the `details` output: the one-line result that the CI summary shows for the stage.

To see the reports of a local run, add the Jest reporter yourself:

```sh
pnpm run test --filter=@mendix/badge-web -- --testLocationInResults --reporters=default --reporters="$PWD/automation/ci-reports/lib/jest-reporter.mjs"
```

## Tests

```sh
pnpm --filter @mendix/ci-reports run test
```
