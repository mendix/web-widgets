## Why

The MobX rewrite (#2572) gave the combo box a Core and a plain snapshot, but the snapshot is still shaped for the Atlas views and for downshift in controlled mode:

- **React in the snapshot.** Option content, the selected content and the menu footer are React elements. The captions providers decide the markup: the caption element, the custom-content wrapper, and where custom content shows.
- **Presentation hints.** `hints` copies five Studio Pro settings and renames one (`customContentType` `no`/`yes`/`listItem` becomes `none`/`everywhere`/`menuOnly`). That is the Core describing the default UI, not reporting configuration.
- **Interaction state in the Core.** The Core holds the open flag, the input text and the highlighted index because #2572 runs downshift fully controlled from it. None of them drives a domain decision: the Core only needs "the user wants the options now" (the lazy first page) and the typed text (the search term).

A different UI, as discussed in #2582, would have to keep its own active item, open flag and input text in sync with ours, and could not use the snapshot without React.

## Root Cause

#2572 kept the released views working while moving the state into MobX, so it moved downshift's state along with it and kept the providers' rendering. Both were the shortest path to an unchanged DOM, not a design choice for the boundary.

## What Changes

One commit per part. Behaviour and DOM stay as released; the 5 DOM snapshots and the component specs pass unchanged.

1. **Settings, not hints.** `hints` becomes `settings`: `readOnlyStyle`, `selectedItemsStyle`, `selectionMethod`, `loadingType` and `customContentType`, with the values and names configured in Studio Pro. Derived flags (`clearable`, `filterable`, `canSelectAll`, `mode`, `loading`) stay derived.
2. **Options as data, rendered by the views.** An option is `{ id, caption, selected }`. Widget content that Mendix provides, which only React can render, is a slot: `slots.optionContent(id)` returns an option's configured custom content, `slots.menuFooter` the footer widgets. The views decide markup and placement: the caption element, the custom-content wrapper, and `customContentType` per placement. `selectedContent` goes; the snapshot gives `placeholder`, the caption for no selection, and the views compose the input area from it, `selected`, `chips` and the settings. The captions providers lose `render` and gain `customContent`, so the editor preview keeps its design-mode dropzones.
3. **Interaction state in the view.** Downshift owns the open flag, the input text and the highlight, uncontrolled as in 2.11.0; only the selected item stays controlled. The Core keeps the search term and exposes `search(text)` (typed text, runs the filter-input action), `resetSearch()`, `requestOptions()` (the lazy first page) and `leave()`, which only runs the action. The view closes the menu on leave with downshift's `closeMenu`, as 2.11.0 did. `isOpen`, `inputValue`, `highlightedIndex`, `option.highlighted`, `open`, `close`, `toggle`, `highlight` and `setInputValue` leave the snapshot.

## Impact

- `src/core/` (Core, snapshot types), `src/helpers/` (captions providers, preview providers), `src/hooks/useComboboxBehavior.ts`, `useComboboxPopover.ts`, and the single and multi views.
- No change for app developers: no CHANGELOG entry. The snapshot contract changes, but nothing outside the widget consumes it yet.
- The editor preview of a static combo box renders its placeholder in the caption element instead of a bare `div`, so it gets the runtime's one-line caption style. Design mode only.
