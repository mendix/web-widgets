# Value harness (test only)

A pluggable widget that is never released. It takes real Pluggable Widgets API props, feeds them through the real `GateProvider`, builds the real filter, sort and query models from the shared packages, and records every value they take in `window.__harness[harnessName]`. A runner on a real Mendix app reads that record.

It is kept out of releases the same way as every package outside `packages/pluggableWidgets` and `packages/modules`: it has no `release`, `verify`, `publish-marketplace` or `update-changelog` script, no `marketplace` field and no `CHANGELOG.md`, and the release tooling (`prepare-release`, `rui-release-status`) only scans those two folders.

## Build and test

```sh
pnpm turbo build --filter=@mendix/value-harness-web   # dist/0.1.0/com.mendix.widget.harness.ValueHarness.mpk
pnpm run test:browser                                   # component tests of the contract
```

## Props

| Prop                                               | Type                          | Used for                                                                                                                                                                          |
| -------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `harnessName`                                      | string                        | key in `window.__harness`                                                                                                                                                         |
| `showValues`                                       | boolean                       | shows the recorded values (values, actions, datasource, filters, sort) and the newest 10 changes on the page; it renders what the recorder logged and reads no model value itself |
| `filterSavesToAttributes`                          | boolean                       | the text and number filters write their value to `stringAttr` / `decimalAttr` and run `action`, as the filter widgets' "Saved attribute" and "On change" do                       |
| `stringAttr`, `decimalAttr`, `enumAttr`            | EditableValue                 | `setValue`, `setTextValue`                                                                                                                                                        |
| `expression`                                       | DynamicValue&lt;string&gt;    | recorded                                                                                                                                                                          |
| `action`                                           | ActionValue                   | `executeAction`                                                                                                                                                                   |
| `items`                                            | ListValue                     | filtered and sorted by the stores                                                                                                                                                 |
| `nameAttr`, `amountAttr`, `dateAttr`, `statusAttr` | ListAttributeValue on `items` | text, number, date and enumeration filters; sort                                                                                                                                  |
| `categoryRef`                                      | ListReferenceValue on `items` | reference filter                                                                                                                                                                  |
| `categoryOptions`, `categoryCaption`               | ListValue, ListAttributeValue | reference filter options and captions                                                                                                                                             |

## Wiring

The same as Gallery's container and the filter and sort widgets, without their UI:

- Root (`src/model/HarnessRoot.ts`): `GateProvider` → `DatasourceService` (the gate gets `items` as `datasource`: mxcli cannot address a property keyed `datasource` on a widget with a second datasource); `CustomFilterHost` → `CombinedFilter` (hydrated from `datasource.filter`); `SortStoreHost` (initial sort from `datasource.sortOrder`); a copy of Gallery's `QueryParamsService` that sends `CombinedFilter.filter` to `setFilter` and the host's sort order to `setSortOrder`. Props reach the gate in an effect after each render, as in `useGalleryContainer`.
- Children (`src/components`), mounted inside the global filter and sort contexts, so their effects run before the root's setup, as with filter widgets in a header:
    - text: `StringStoreProvider` + `StringFilterController` (delay 500 ms) + `useBasicSync`
    - number: `NumberStoreProvider` + `NumberFilterController` + `useBasicSync`
    - date: `DateStoreProvider`, defaults and set-value as `DatePickerController` in datagrid-date-filter-web
    - enumeration: `EnumStoreProvider` (`EnumFilterStore`)
    - reference: `RefFilterStore` behind its own `GateProvider`, as `withLinkedRefStore` in datagrid-dropdown-filter-web, with `fetchOptionsLazy: false`
    - sort: `withSortAPI(withLinkedSortStore(...))`, as dropdown-sort-web

## `window.__harness[harnessName]`

The contract shared by all harnesses (plan section 3.2): `ready`, `atoms`, `actions`, `log`, `props`, `snapshot()`, `call(action, ...args)`, `reset()`.

- `ready` turns true once the root's setup has run, after all filter and sort stores registered.
- `props` counts the props objects Mendix passed (a re-render with the same object is not counted).
- A log entry is added when an atom's value changes (structural comparison of the JSON-safe value), and once for each atom at start.
- Values are JSON-safe: `undefined` → `null`, `Infinity` → `"Infinity"`, `Big` → its string (`"2.25"`), `Date` → ISO string, `Set` → array.
- Runtime ids (attributes, association, category objects) change on every page load, so the record uses names: `name`, `amount`, `date`, `status`, `category`, `category.caption`, and category captions for referenced objects.
- Filter conditions are written as `fn(arg, ...)` with the runtime's function names, for example `and(contains(name, "Item"), =(status, "active"))`, `day:=(date, 2026-02-01T00:00:00.000Z)`, `contains(category, ref("Books"))`. A missing condition is `null`.

### Atoms

| Atom                            | Value                                                                                                                         |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `stringAttr`, `decimalAttr`     | `{ status, value, displayValue, readOnly, validation }`                                                                       |
| `enumAttr`                      | the same, plus `universe` and `captions`                                                                                      |
| `expression`                    | `{ status, value }`                                                                                                           |
| `action`                        | `{ canExecute, isExecuting }`, or `null` when not set                                                                         |
| `datasource`, `categoryOptions` | `{ status, offset, limit, itemCount, hasMoreItems, totalCount, filter, sortOrder }`, read back from the ListValue             |
| `datasource.items`              | the `name` of each item                                                                                                       |
| `query`                         | `DatasourceService`: `{ isFirstLoad, isRefreshing, isFetchingNextBatch, offset, limit, totalCount, hasMoreItems, itemCount }` |
| `filter.text`                   | `{ fn, value, input, condition }` (`input` is the controller's text before the delay)                                         |
| `filter.number`                 | `{ fn, value, condition }`                                                                                                    |
| `filter.date`                   | `{ fn, value, value2, condition }`                                                                                            |
| `filter.enum`                   | `{ selected, options, condition }`                                                                                            |
| `filter.ref`                    | `{ selected, selectedCount, options, isLoading, hasMore, condition }` (captions)                                              |
| `filter.combined`               | `CombinedFilter.filter`: the condition sent to `setFilter`                                                                    |
| `filter.settings`               | `CustomFilterHost.toJSON()`: what personalization would store                                                                 |
| `sort.store`                    | `{ sortOrder, options }` of the `SortOrderStore`                                                                              |
| `sort.host`                     | `SortStoreHost.sortOrder`: the order sent to `setSortOrder`                                                                   |

### Actions

| Action                            | Arguments                                                                   | Does                                                                              |
| --------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `setValue`                        | `"string" \| "decimal" \| "enum"`, value (`null` clears; decimal as string) | `EditableValue.setValue`                                                          |
| `setTextValue`                    | attribute, text                                                             | `EditableValue.setTextValue`                                                      |
| `executeAction`                   |                                                                             | `action.execute()` if `canExecute`; returns `{ executed }`                        |
| `setTextFilter`                   | fn, text                                                                    | `StringFilterController.handleSetValue` (the "set filter value" JS action path)   |
| `typeTextFilter`                  | text                                                                        | the text input, through the controller's 500 ms delay                             |
| `setNumberFilter`                 | fn, value as string                                                         | `NumberFilterController.handleSetValue`                                           |
| `setDateFilter`                   | fn, ISO date, ISO end date (for `between`)                                  | as `DatePickerController.handleSetValue`                                          |
| `selectEnumOptions`               | values                                                                      | `EnumFilterStore.setSelected`                                                     |
| `selectRefOptions`                | captions                                                                    | `RefFilterStore.setSelected` with the options' ids; throws for an unknown caption |
| `searchRefOptions`                | text                                                                        | the reference filter's search (sets the options' filter after 300 ms)             |
| `clearFilters`                    |                                                                             | clears each filter, one after another, as the reset event does                    |
| `setSort`                         | `["amount", "desc"], ["name", "asc"]`; none clears                          | `SortOrderStore.setSortOrder`                                                     |
| `setOffset`, `setLimit`, `reload` | number (`null` limit = Infinity)                                            | `DatasourceService`                                                               |
