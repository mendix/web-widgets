## Why

With the "Page size" attribute (`dynamicPageSize`) bound, Data Grid 2 and Gallery start with page size 0 so that they don't fetch rows with the wrong size before the attribute has loaded. They only left 0 when the attribute held a size greater than 0. With the attribute empty, the widget stayed at page size 0 and showed no rows. The widget also never wrote its page size to the attribute, so the attribute stayed empty, unlike the page attribute, which is a two-way sync since `dynamic-page-two-way-sync`.

## What Changes

- The page size attribute follows the same two-way rule as the page attribute. Grid to attribute: an empty attribute gets the widget's page size once it is writable. Attribute to grid: a value greater than 0 set elsewhere (a microflow, a preset value, a new data view object) sets the widget's page size, and the widget doesn't write over it.
- When the attribute has loaded without a usable size (empty, or 0 or less), the widget uses its configured page size instead of staying at 0. A value of 0 or less is never applied and never overwritten.
- The widgets have no page size control of their own (no page size selector or action), so the configured size written into an empty attribute is the only page size the widget writes.
- Changing the page size in "load more" and virtual scrolling keeps at least one page loaded. Before, the first page size applied from the attribute repositioned to page 0, which is limit 0 there.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

- `dynamic-pagination-attributes`: adds the page size attribute's two-way sync.

## Impact

- `src/pagination/DynamicPagination.feature.ts` (new `syncEmptyPageSizeAttribute` reaction; the feature's config now includes `constPageSize`) and `createSetPageSizeAction` in `src/pagination/pagination.model.ts`, in `@mendix/widget-plugin-grid`, used by `@mendix/datagrid-web` and `@mendix/gallery-web`. Changelog entries in both widgets.
- No XML, typings or dependency changes.
