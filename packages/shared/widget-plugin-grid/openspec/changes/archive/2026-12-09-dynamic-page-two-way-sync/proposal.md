## Why

With the "Page" attribute bound, Data Grid 2 and Gallery left it empty after the first load; it was only set after the user changed the page. `DynamicPaginationFeature.syncCurrentPageToAttribute` reacted only to the current page. Its first run happens while the attribute is still loading and read-only, so it skipped the write, and nothing ran it again once the attribute became writable.

## What Changes

- The page attribute is a two-way sync with the widget's current page. Grid to attribute: whenever the page changes (paging, or the first load while the attribute is empty), the attribute gets the new page. Attribute to grid: whenever the attribute gets a value from elsewhere (a microflow, a new data view object, a value already there when it becomes writable), the widget moves to it and doesn't write an older page over it.
- `syncCurrentPageToAttribute` also runs when the attribute becomes writable or empty. When the page didn't change, it writes only if `syncPageFromAttribute` won't apply the attribute's value.
- The total count and item count attributes stay outputs, written by the widget once known.

## Capabilities

### New Capabilities

- `dynamic-pagination-attributes`: How Data Grid 2 and Gallery sync their pagination attributes (page, total count, item count) with the widget.

### Modified Capabilities

<!-- none -->

## Out of scope

- The page size attribute (`dynamicPageSize`). Today the widget only reads it. Making it two-way (the widget writing its page size) is a separate follow-up PR.

## Impact

- `src/pagination/DynamicPagination.feature.ts` in `@mendix/widget-plugin-grid`, used by `@mendix/datagrid-web` and `@mendix/gallery-web`. Changelog entries in both widgets.
- No XML, typings or dependency changes.
