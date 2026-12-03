# Datasource harness (test only)

A pluggable widget that is never released. It takes real Pluggable Widgets API props (a list data source, item selection, pagination attributes, an on click action), feeds them through the real `GateProvider` and builds the data grid models from `@mendix/widget-plugin-grid` the way `datagrid-web` wires them. It renders a status line and a values panel (see below), and records every model value in `window.__harness[harnessName]`, so a test runner can check the models against a real Mendix runtime.

## Build and test

```sh
pnpm turbo build --filter=@mendix/datasource-harness-web   # dist/0.1.0/com.mendix.widget.harness.DatasourceHarness.mpk
pnpm run test:browser                                      # component tests of the contract
```

## Values panel

Under the status line the widget shows the recorded values as JSON in three sections (datasource, paging, selection) and the newest 10 changes, so a person can watch the models while using the page. It renders the values the recorder logged, in the same JSON-safe form, and reads no atom itself, so it does not keep computeds alive or change when they are evaluated. Long lists of ids show their first and last entries and a count. Set `showValues` to false to hide it.

## Contract

```ts
window.__harness[harnessName] = {
    ready, // true once the models are set up and recording; false after unmount
    atoms, // names of the recorded values
    actions, // names accepted by call()
    log, // { seq, t, atom, value }[]
    props, // number of props objects received, the first one included
    snapshot(), // current value of every atom
    call(action, ...args),
    reset() // empties the log; state and seq continue
};
```

- Each atom logs its value when recording starts, then once per change (structural comparison).
- Atoms that change in the same MobX batch log in the order of `atoms`.
- `seq` grows by one per entry, also across `reset()`. `t` is `performance.now()`.
- Values are JSON-safe: `undefined` is `null`, `Infinity` and `NaN` are the strings `"Infinity"` and `"NaN"`, items are their ids.
- `call` returns the action's result; `reload` and `fetchPage` return promises. An unknown action throws.

## Atoms

| Atom                                                                                        | Source                                                              |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `ds.status`, `ds.items`, `ds.rows`                                                          | raw `datasource` props (ids; name and amount per row)               |
| `itemCount`, `totalCount`, `offset`, `limit`, `hasMoreItems`                                | `core/models/datasource.model`                                      |
| `isAllItemsPresent`, `emptyState`                                                           | `datasource.model`, `empty-state.model`                             |
| `query.isFirstLoad`, `.isRefreshing`, `.isFetchingNextBatch`, `.isSilentRefresh`            | `DatasourceService`                                                 |
| `selection.ids`                                                                             | raw `itemSelection` props                                           |
| `selectedCount`, `isAllItemsSelected`, `isCurrentPageSelected`                              | `core/models/selection.model`                                       |
| `selectionStatus`                                                                           | `MultiSelectionHelper` from `createSelectionHelper`                 |
| `counter.*`                                                                                 | `selectionCounterTextsStore`, `SelectionCounterViewModel`           |
| `selectAll.*`                                                                               | select-all texts, `SelectAllBarStore`, `SelectAllService`, progress |
| `pageSize`, `currentPage`, `dynamicPage`, `dynamicPageSize`, `pagination.visible`           | `pagination.model`, `PaginationViewModel`                           |
| `attr.dynamicPage`, `attr.dynamicPageSize`, `attr.totalCountValue`, `attr.dynamicItemCount` | raw attribute props: `{ status, readOnly, value }`                  |

## Actions

`setLimit(n)`, `setOffset(n)`, `setPage(n)`, `setPageSize(n)`, `requestTotalCount(bool)`, `reload()`, `backgroundRefresh()`, `fetchPage({ limit, offset })`, `select(id, shiftKey?, toggleMode?)`, `selectPage()`, `clearSelection()`, `selectAll()`, `abortSelectAll()`, `clearAll()`, `executeClick(id)`.

Ids are `ObjectItem.id` values from `ds.items`; an id that is not loaded throws.
