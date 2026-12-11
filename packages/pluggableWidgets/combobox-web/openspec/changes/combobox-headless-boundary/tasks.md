## 1. Test Setup

<!-- RED: Write failing tests first -->

- [x] 1.1 `settings` reports the configured values (fails: `hints` renames `customContentType`)
- [x] 1.2 No React element outside `slots`; `slots.optionContent(id)` per source (fails: options carry `content`)
- [x] 1.3 Custom content placement per `customContentType` at component level, replacing the provider `render` tests
- [x] 1.4 No interaction state in the snapshot; the search term follows the input text through typing, selecting, Escape, toggle and leave
- [x] 1.5 Editor preview: design-mode dropzones per source, `listItem` shown everywhere, the footer
- [x] 1.6 Unchanged options keep their objects; an arrow key re-renders only the rows whose highlight changed (fails: every pass builds new options and every row renders)

## 2. Implementation

<!-- GREEN: one commit per part, component specs and DOM snapshots unchanged at each -->

- [x] 2.1 Settings: `hints` becomes `settings`; views read the configured `customContentType`
- [x] 2.2 Options as data: providers' `render` becomes `customContent`; `slots.optionContent`; views render captions, custom content and the input area; `selectedContent` goes
- [x] 2.3 Interaction state: downshift uncontrolled for open, input and highlight; Core gets `searchTerm`, `search`, `resetSearch`, `requestOptions`; `leave` only runs the action; the view closes the menu on leave
- [x] 2.4 Editor preview on the new contract; harness comparison with 2.11.0
- [x] 2.5 Option reuse: `OptionList` for options, chips and the selected option; memoised rows; stable `getOptionProps`

## 3. Refactoring

- [x] 3.1 Remove what the moves leave unused (`CaptionPlacement`, `ComboboxHints`, Core UI-state code)
- [x] 3.2 Update doc comments on the snapshot, the Core and the Behavior to the new boundary
- [x] 3.3 Archive note in `design.md` of `combobox-mobx-rewrite` superseded parts (snapshot shape, controlled downshift)

## 4. Verification

- [x] 4.1 Every commit: `tsc --noEmit`, unit tests, lint 0 errors; DOM snapshots not updated
- [x] 4.2 `test:browser` and the e2e suite in CI
- [x] 4.3 The tester's 11.17 project and the Studio Pro preview checked by hand
- [x] 4.4 Option reuse measured in the tester's 11.17 project with captions and with custom content; selection from a filtered list and a later page

## Notes
