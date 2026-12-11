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

- Unchanged options keep their objects (Core: a props push that changes nothing, a selection change, a lazy page append, chips)
    - **Then**: the same option objects and array; on a selection change only the two options whose `selected` flipped are new
- An arrow key re-renders only the rows whose highlight changed, single and multi selection (component, `OptionRendering.spec`, custom content that counts its renders)
    - **Then**: the previously and the newly highlighted options render once each, the others not at all
- New custom content from Mendix re-renders every option (component)
    - **Then**: each option renders once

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
- **Reuse is memo state, not copied props.** `OptionList` remembers the last list it returned, an exception to "derive, do not copy" of `combobox-mobx-rewrite`. It never decides anything: it only returns an equal earlier object, so dropping it changes renders, not results.
- **A row re-renders on its own highlight and position.** Downshift's `getItemProps` reads the highlighted index when called: its mouse-move handler compares against it, and the item id and `aria-selected` follow the index. A row memoised on its option alone would keep stale handlers, so `index` and `highlighted` are row props. `getOptionProps` is stable and reads the latest `getItemProps` through a ref, which a row calls while rendering, so it reads the same render's values.
- **New custom content re-renders every row.** Mendix hands over a new widget value on each datasource update, and the slot changes with it. Comparing widget content is not possible, so the rows follow the slot.
- **Measured in the tester's 11.17 app**, 240 options loaded, 6× CPU throttling, median per step until React commits. Captions only: arrow key 9.2 to 7.3 ms, hover 6.3 to 4.9 ms. Custom content (two text widgets per option): arrow key 20–23 to 6.5–7 ms, hover 14–15 to 5 ms; option renders per arrow key 240 to 2. Picking from a filtered list and from the third page saved the right value in both builds.
- **Mutation checks.** Without the view's `resetSearch` on a cleared input, 4 tests fail (the drift tests among them); without `closeMenu` on leave, 5 fail. Without `memo` on the single or multi row, its `OptionRendering` case fails; without the reuse in `OptionList`, the 4 Core tests fail.
