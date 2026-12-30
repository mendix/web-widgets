## 1. Baseline and failing tests

- [x] 1.1 Confirm the facts in the Context of `design.md` in a browser, with a throwaway component test: a cut-off caption measures wider than its element, the root gets `mouseenter` in both read-only styles, and Tab focuses the input without opening the menu. Update the design first if one is wrong.
    - Result: all confirmed. It also showed that a popup opening under a resting pointer fires `mouseenter`, which added a rule to decision 2 and two scenarios to the spec.
- [x] 1.2 Confirm `pnpm run test` and `pnpm run test:browser` pass before any change.
- [x] 1.3 In `component-tests/Combobox.spec.tsx`, let the render helper take a field width, and add failing tests for a cut-off single-select caption: shown on hover, shown on Tab with the menu closed.
- [x] 1.4 Add the counterpart: a caption that fits shows no tooltip on hover or focus, and neither does one that was cut off before the field became wider.

## 2. Implementation

- [x] 2.1 Add `src/hooks/useCaptionTooltip.ts`: measure on hover and focus, the hover delay, the resting-pointer rule from decision 2, and the state from decisions 3 and 5. Clear the timer on unmount.
- [x] 2.2 Add `src/components/CaptionTooltip.tsx`: the positioned element from decision 6, with `role="tooltip"`, its id, `data-overlay-content` and Escape handling.
- [x] 2.3 Let `InputPlaceholder` forward a ref to its element.
- [x] 2.4 Use both in `SingleSelection`. Combine the handlers with `getRootProps()` and `getInputProps()` without replacing theirs, and add the tooltip id to `aria-describedby`.
- [x] 2.5 Use both in `MultiSelection`, with the joined captions or the placeholder as the text.
- [x] 2.6 Style the tooltip in `src/ui/Combobox.scss` with the menu's variables: capped width, wrapping text, z-index at the menu's level, and the gap inside its box.
- [x] 2.7 Stub `Range.prototype.getBoundingClientRect` in `jest.setup.ts`, with a comment that jsdom doesn't implement it.

## 3. Coverage

Component tests, unless marked otherwise.

- [x] 3.1 Variants with a tooltip: multi select as text, "List items only", the placeholder.
- [x] 3.2 Variants without one: labels, and custom content "Yes".
- [x] 3.3 Read-only in both styles: shown on hover, and Tab skips the field.
- [x] 3.4 Closing: leaving with pointer and focus, Escape (focus and selection unchanged), opening the menu by click, arrow key and typing, and a changed value.
- [x] 3.5 Not reopening: after picking an option with the keyboard and with the mouse, after a click on the field, and after a click on the clear button while the old caption is still shown.
- [x] 3.6 Resting pointer: the tooltip opened by focus under it closes on Tab, and a keyboard selection with the menu over it shows no tooltip.
- [x] 3.7 The tooltip stays open while the pointer crosses the gap to it. Move the pointer into the gap first, because `hover()` jumps straight to its target.
- [x] 3.8 Accessibility: the description of the input with and without a validation message, no reference left after closing, and `expectAccessible` with the tooltip open.
- [x] 3.9 e2e, in `e2e/ComboboxLayout.spec.js` on the existing page: hovering `comboLong` and `comboReadOnly` shows the full caption. This checks the read-only case inside Mendix's own page markup.
    - Result: the full combobox suite passes locally on Mendix 11.17.0 (66 passed, 9 skipped).
- [x] 3.10 Break the behavior and confirm the tests fail: always treat the text as cut off, never treat it as cut off, reopen after a selection, drop the validation id from `aria-describedby`.
    - Result: 12 breaks, all caught. The first version of the clear-button test missed one, so it now keeps the old caption while the new value is pending.

## 4. Verification

- [x] 4.1 `pnpm run test` passes and the 5 DOM snapshots are not updated.
- [x] 4.2 `pnpm run test:browser`, `pnpm run lint` and `pnpm turbo build` pass.
- [ ] 4.3 In a running app, check a combo box in a Data Grid 2 cell: hover, keyboard navigation into the cell, the first row under the sticky header, and scrolling with virtual scrolling on. The combobox e2e specs don't cover a grid.
    - Checked so far with the real Data Grid 2 and its theme in a throwaway component test: the tooltip lies above the sticky header, is not clipped, opens with Tab from the cell, closes on Escape, and hides when its row is scrolled out of view. Still to do in a running app.
- [ ] 4.4 Check with a screen reader that the full caption is read on focus.
- [x] 4.5 On a page with a few hundred combo boxes, confirm that idle ones add no listeners or DOM and that scrolling is as fast as before.
    - Result for 300 combo boxes: same DOM, no listeners added per combo box, and a median mount of 299 ms against 289 ms without the change, within the spread between runs.

## 5. Release housekeeping

- [x] 5.1 Add a user-facing entry under `## [Unreleased]` in `CHANGELOG.md`: the full value is shown in a tooltip when it is cut off, on hover and on keyboard focus. No version bump.
- [ ] 5.2 Create the follow-up tickets: cut-off options in the menu, and linking the selected caption to the input for screen readers.
- [ ] 5.3 Archive this change in the implementing PR before merge.
