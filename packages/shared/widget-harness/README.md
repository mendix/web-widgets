# @mendix/widget-harness

Runs the datagrid-web test project on a real Mendix runtime and records every pluggable widget API props object
Datagrid receives, so Playwright specs can drive those props and assert how the Mendix client behaves.
Nothing here fakes the `mendix` API: the props, the data and the requests all come from the running app.

## Layout

- `probe/probe.mjs`: records every props object a widget receives on `window.__probes[name]`.
- `runtime/make-probe-mpk.mjs`: copies a widget MPK and wraps its default export with the probe.
  The widget's own code is unchanged.
- `runtime/mx-runtime.sh`: runs the datagrid-web test project, with the probe Datagrid, on a real Mendix runtime.
- `e2e/behavior/`: Playwright behavior specs (`store-behavior.spec.ts`) and the page helpers they use (`target.ts`).

## Run

`runtime/mx-runtime.sh` runs the app with the Docker setup of `automation/run-e2e`. It uses that setup's
`docker-compose.yml`, `m2ee.yml` and `runtime.sh`, and the `mxbuild:<version>` / `mxruntime:<version>` images,
which must already exist locally. The version is 11.15.0, as in datagrid-web's e2e script; set
`MENDIX_VERSION` to change it.

On each start the script:

1. Copies the datagrid-web test project fresh into its own folder.
2. Builds Datagrid and puts a probe build of it into the project.
3. Runs mxbuild and the runtime as compose project `runx-widget-harness`.
4. Publishes the app on `:8280`.

Settings:

- **Folder:** `${XDG_CACHE_HOME:-~/.cache}/runx-widget-harness`; `MXRT_DIR` overrides it. Everything the setup
  writes goes there: the test project copy, deployment, database and logs.
- **Port:** `MX_RUNTIME_PORT` overrides `:8280`. The script stops if the port is already in use.
- **Docker access:** if the Docker socket refuses access, the script runs Docker through `sg docker`.

```sh
cd packages/shared/widget-harness
pnpm exec playwright install chromium     # once
runtime/mx-runtime.sh start
MX_RUNTIME_URL=http://localhost:8280 pnpm run test:e2e
runtime/mx-runtime.sh stop
```

`MX_RUNTIME_URL` is required: the Playwright config has a single `runtime` project and no other target.

Specs drive the real props and observe the next ones. Data changes go through the documented client API
(`mx.data`). The probe build also exposes the client's `mendix/filters/builders`, so specs build filters
the way a widget does.

## Observed runtime behavior

Observed with Mendix 11.15.0, the React client (`--modern-web-client`) and the datagrid-web test project
on 2026-11-27, and rerun on the Docker setup on 2026-12-01 and 2026-12-03.

Source: "spec" means a spec in `e2e/behavior/store-behavior.spec.ts` asserts it and passes on the runtime;
"seen" means it was seen in the running app but no spec asserts it; "docs" means the `mendix` typings document it.

| Behavior                                                           | Observed                                                                                                                                | Source                                                |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Initial value                                                      | `loading`, no items, offset 0, limit `Infinity`                                                                                         | spec, docs                                            |
| `contains` / `equals` on strings                                   | case-insensitive                                                                                                                        | spec                                                  |
| `setFilter(undefined)`                                             | removes the filter                                                                                                                      | spec, docs                                            |
| An equal filter, sort order, offset or limit set again             | no request, no new props                                                                                                                | spec (filter, sort order), seen (offset, limit), docs |
| `setSortOrder(undefined)`                                          | restores the data source's own sort order                                                                                               | spec, docs                                            |
| `setLimit` / `setOffset`                                           | pages through rows; `hasMoreItems` true when rows remain past the page                                                                  | spec                                                  |
| `setLimit(0)`                                                      | empty list, no `totalCount`, no request                                                                                                 | spec, docs                                            |
| `setLimit(undefined)`                                              | limit back to `Infinity`                                                                                                                | seen, docs                                            |
| `requestTotalCount`                                                | `false` drops `totalCount`, `true` brings it back; each change reloads                                                                  | spec                                                  |
| `reload()`                                                         | new value with the same parameters                                                                                                      | spec, docs                                            |
| Fast request                                                       | goes straight to the next `available` value, no `loading` value                                                                         | spec                                                  |
| Slow request                                                       | `loading` with the previous items and parameters, then `available` with the new ones (threshold between 50 and 100 ms of added latency) | spec                                                  |
| Limit change over rows already fetched                             | served without a request or `loading` value                                                                                             | spec                                                  |
| Committed change to a listed object                                | list refreshes; the widget shows the new value                                                                                          | spec                                                  |
| Created and committed object                                       | appears in the list                                                                                                                     | spec                                                  |
| Object deleted with `mx.data.remove`                               | list keeps the item, with its last values, until it reloads                                                                             | spec (gone after reload), seen (kept until then)      |
| Uncommitted change (`mx.data` `set` without commit)                | no new props                                                                                                                            | seen                                                  |
| Attribute ids                                                      | opaque (`attr_xxx_N`), new on each page load                                                                                            | seen                                                  |
| `ListAttributeValue.get(item).displayValue`                        | Integer `10`, String as is, date `11/5/2020`                                                                                            | spec                                                  |
| `ListAttributeValue.formatter`                                     | numbers: `type: "number"`, config `{ groupDigits: false }`; dates: `type: "datetime"`, config `{ type: "date" }`; strings: no type      | spec                                                  |
| `ListAttributeValue.get(item).readOnly`                            | `true`                                                                                                                                  | spec                                                  |
| Attribute that cannot be sorted or read (e.g. over an association) | `sortable: false`, value `unavailable`                                                                                                  | seen                                                  |
| `EditableValue` initial value                                      | `loading` and read-only, then `available`                                                                                               | seen                                                  |
| `EditableValue.setValue`                                           | next props carry `value` and `displayValue`                                                                                             | spec                                                  |
| `EditableValue.setValidator`                                       | an invalid value is still set, with the validator's message in `validation`; a valid one clears it                                      | spec                                                  |
| `EditableValue.setTextValue`, string formatter                     | parses through the formatter; string formatter has no `type`                                                                            | spec                                                  |
| `ListActionValue` initial                                          | `canExecute: true`, `isExecuting: false`                                                                                                | spec                                                  |
| `execute()`                                                        | a fresh `get(item)` reports `isExecuting: true`, the executed object stays unchanged, then it clears                                    | spec, docs                                            |
| `execute()` when `canExecute` is false                             | does nothing                                                                                                                            | docs                                                  |
| `setSelection`                                                     | next props carry the selection; an equal selection is ignored                                                                           | spec                                                  |
| Selecting an object that is not in the list                        | throws `... is not assignable to selection of type Multi`                                                                               | spec                                                  |
| Selection across `reload()`                                        | kept                                                                                                                                    | spec                                                  |
| Selected objects the list no longer holds (filter, paging)         | dropped on load unless the `setKeepSelection` predicate keeps them                                                                      | spec                                                  |
| Single selection: select, deselect, reload                         | same as multi                                                                                                                           | spec                                                  |
