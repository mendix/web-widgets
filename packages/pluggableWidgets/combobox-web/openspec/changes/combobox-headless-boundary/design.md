## Test Cases

A refactoring: the released behaviour is the contract. The component specs and the 5 DOM snapshots must pass unchanged at every commit. New tests pin the new boundary and the cases the moves could break.

### Reproduction Tests

The boundary itself, which nothing checks today.

- The snapshot holds no React element outside its slots (unit, `ComboboxCore.spec`)
    - **Given**: a Core for each family (enumeration, static, association single and multi, database single and multi), with custom content configured
    - **When**: the snapshot is read with an option selected
    - **Then**: walking every field except `slots` and the functions finds no React element; options are `{ id, caption, selected }`
- `settings` reports the Studio Pro values as configured (unit, `ComboboxCore.spec`)
    - **Given**: `customContentType` set to each of `no`, `yes`, `listItem`, and the other four settings set to a non-default value
    - **When**: the snapshot is read
    - **Then**: `settings` holds those values unchanged, under the XML names
- The snapshot holds no interaction state (unit, `ComboboxCore.spec`)
    - **Then**: no `isOpen`, `inputValue`, `highlightedIndex` or `highlighted`; `searchTerm` is present
- `slots.optionContent(id)` returns the configured custom content (unit, selector specs)
    - **Given**: association, database and static sources with custom content
    - **Then**: the item's content for an id with content; `undefined` without custom content or for an unknown id

### Edge Cases

Placement moves from the providers to the views; interaction state moves from the Core to downshift.

- Custom content placement per `customContentType` (component, `SingleSelection.spec`, `MultiSelection.spec`, `StaticSelection.spec`); replaces the provider-level `render` tests in `AssociationSingleSelector.spec`
    - **Given**: `no`, `yes` and `listItem`
    - **When**: the menu is open with an option selected
    - **Then**: `no` shows captions everywhere; `yes` shows the custom content in the options and the input area; `listItem` shows it in the options and the caption in the input area; nothing selected shows the empty-option text
- The search term follows the input text (component, `KeyboardAndEvents.spec`)
    - **Given**: single and multi, lazy database and static
    - **When**: typing, selecting, Escape, the toggle button, leaving the widget
    - **Then**: after each step the input's value equals the Core's `searchTerm`, and the datasource filter matches it
- Typed text runs the filter-input action and a reset does not (component, `KeyboardAndEvents.spec`)
    - **When**: the user types, then selects (single) or presses Escape
    - **Then**: the action ran for the typed text only
- Leaving closes the menu and runs the action once (component; the existing "enter and leave" spec covers it)
    - **When**: focus leaves the widget with the menu open, in single and multi
    - **Then**: the menu is closed, `onLeave` ran once; focus moving inside the widget runs nothing
- The lazy first page is requested once per opening need (component; existing "loads no options until the menu opens" and "calls loadMore only when menu opens")
    - **Then**: `requestOptions()` on the first open; again only after the datasource filter or read-only state changed
- The highlighted option after the list changes (component; existing highlight specs in `SingleSelection`, `MultiSelection`, `KeyboardAndEvents`)
    - **Then**: unchanged from 2.11.0: single opens on the first option, multi with none; Space in multi toggles downshift's highlighted option

### Regression Tests

- All component specs unchanged: `SingleSelection`, `MultiSelection`, `StaticSelection`, `KeyboardAndEvents`, `DatasourceLoading`; the 5 DOM snapshots not updated.
- `EditorPreview.spec`: the preview renders without the Mendix client modules; extend it to the design-mode dropzones (custom content per source, `listItem` shown everywhere, the footer).
- Editor preview markup compared with 2.11.0 in the preview harness (association, database, enumeration, static, read-only, footer, custom content): unchanged except the static placeholder element, noted in the proposal.
- Component tests in headless Chromium (`test:browser`) and the e2e suite in CI as on `main`.

## Notes

- **Slots stay React.** Custom content and the footer are widgets Mendix hands over as React nodes; no UI can draw them without React. The snapshot exposes them as slots the UI places but never produces; everything else is data.
- **The view closes the menu on leave** with downshift's `closeMenu`, as 2.11.0 did; the single-select reducer keeps the state on `InputBlur`, so downshift would not close it by itself.
- **`selectedContent` goes**: the multi-select text style (joined captions) and the empty-option text are presentation, decided by the view from `chips`, `settings` and `t("emptyOption")`.
- **Preview.** The preview config already maps `listItem` to `yes`; the preview providers' `customContent` returns the design-mode dropzone, so the view places it like any custom content. The datasource preview returns it only for the value, so its option list keeps showing captions.
- **No content falls back to the caption.** With custom content configured, an option the slot has no content for (an item outside the loaded page, a static entry without widgets) shows its caption; 2.11.0 showed an empty custom-content wrapper.
- **`settings` are the applied values.** `selectedItemsStyle` is `boxes` when row-click selection or custom content everywhere requires it, and single selection reports `text` and `checkbox`, as the widget applies them.
- **Preview markup compared** with the merged rewrite for database, association and static sources with each custom content type, with and without the footer, plus enumeration and read-only: identical except the static placeholder.
- **Mutation checks.** Without the view's `resetSearch` on a cleared input, 4 tests fail (the drift tests among them); without `closeMenu` on leave, 5 fail.
