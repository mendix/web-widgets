## Context

In every text mode the field shows its text in `.widget-combobox-placeholder-text`, next to the input in the same grid cell (WC-3664). That element cuts the text off with an ellipsis. Four facts shape the solution:

- **The text ignores the pointer.** `.widget-combobox-placeholder-text` has `pointer-events: none`, so clicks reach the field.
- **A read-only field ignores the pointer too.** `.widget-combobox-input-container-disabled` has `pointer-events: none !important`, and the input is `disabled`, so it can't get focus.
- **Focus doesn't open the menu.** The state reducer in `useComboboxBehavior` keeps `isOpen` on `InputFocus`, so there is a moment to show a tooltip to keyboard users.
- **Pages can hold hundreds of combo boxes**, for example in a Data Grid 2 column. 2.11.0 fixed slow scrolling on such pages by tracking the menu position only while the menu is open.

The first three were confirmed in headless Chromium with a throwaway component test (task 1.1). In a 200px field, a caption of 586px gets 135px, or 162px without a clear button, and the same caption gets 180px as an option in the menu.

## Goals / Non-Goals

**Goals:**

- The user can read the full text of the field with the mouse and with the keyboard.
- A combo box that isn't hovered or focused does no extra work.
- The tooltip stays a view concern: the Core and the snapshot don't change, in line with `combobox-swappable-ui-boundary`.

**Non-Goals:**

- Cut-off options in the menu (follow-up ticket).
- Keyboard access to the text of a read-only field. It would need a tab stop on a disabled field.
- Custom content set to "Yes". An app developer can put a Tooltip widget in the custom content.
- Touch. There is no hover, and a tap opens the menu as it does today.
- Linking the selected caption to the input for screen readers in general. The input's value is empty while an option is selected, and nothing refers to the caption, so screen readers may not announce it on focus. That is a separate problem from the ellipsis and needs its own ticket.

## Decisions

### 1. A custom tooltip, not the `title` attribute

The ticket asks to evaluate both. Browsers don't show `title` on keyboard focus, so it fails the first acceptance criterion. On the caption element, which the ticket suggests, it wouldn't show on hover either, because of `pointer-events: none`.

The Tooltip widget isn't reused: widgets are separate packages, and an app may not include it.

### 2. Hover on the root element, focus on the input

Hover is detected on the root `.widget-combobox`, because in read-only mode it is the innermost element that still gets pointer events. The menu and the tooltip are its descendants, so moving onto the tooltip doesn't count as leaving.

Only focus on the input opens the tooltip. Focus on the clear button doesn't.

**A popup that opens under a resting pointer isn't a hover.** The menu and the tooltip are descendants of the root, so when one opens under a pointer that isn't moving, the browser fires `mouseenter` on the root. Task 1.1 showed this for the menu during a keyboard-only selection, and for a stand-in tooltip opened by focus. Without a rule for it, the tooltip would stay open after the user tabs away, or appear when the menu closes. So `mouseenter` counts only when the pointer is within the root's own box, which the menu and the tooltip lie outside of.

Hover opens the tooltip after a short delay (300 ms), so moving the mouse across a grid doesn't flash tooltips. Keyboard focus opens it at once.

### 3. Measure when the pointer enters or focus arrives

Whether the text is cut off is checked at that moment, by comparing the width of a `Range` over the text with the width of its element. The result is never stored for later, so there is nothing to keep in sync when the field is resized.

_Alternatives considered:_

- **`scrollWidth > clientWidth`.** Both are rounded to whole pixels, so a sub-pixel overflow that shows an ellipsis counts as fitting. In task 1.1 it missed overflows of up to 0.1px that the `Range` found. `e2e/ComboboxLayout.spec.js` uses a `Range` for the same reason.
- **A `ResizeObserver` per combo box.** Always up to date, but it adds work for every idle combo box on the page.

While typed text replaces the caption, the caption is `display: none` and measures 0, so no special case is needed. This also holds inside the focus event, for a multi select that kept typed text from before.

### 4. Mount the tooltip only while it is shown

`useCaptionTooltip` holds the state and returns handlers for the root and the input. `CaptionTooltip` calls `useFloating` and `useDismiss`, and is mounted only while the tooltip is shown. A closed tooltip leaves no DOM, no listeners and no position tracking behind.

Floating UI's `useHover` and `useFocus` aren't used. They have to run in the always-mounted part, and in the installed version (0.26.28) `useFocus` adds two `window` listeners per instance even while closed.

### 5. The state remembers which text it was opened for

The tooltip is shown while its stored text equals the current text of the field and the menu is closed. A value change therefore hides it in the same render, and the old text is never shown next to the new value.

A mismatch or an open menu also clears the state, and so do Escape and a mouse press. Only a new `mouseenter` on the root or `focus` on the input sets it again. Picking an option causes neither, so the tooltip doesn't pop up after every selection. Focus that follows a mouse press is ignored. `:focus-visible` can't tell the two apart, because it also matches a text input focused by the mouse. The clear button is where this matters: clicking it focuses the input while the menu is closed and the old caption is still shown, so the tooltip would flash until the cleared value arrives.

### 6. Positioned like the menu, above the field

- It is rendered inside the root, like the menu, with the `fixed` strategy, so scroll containers such as the grid don't clip it.
- It carries `data-overlay-content`, like the menu. Data Grid 2 (sticky header, virtual scrolling) and Tree node use that marker to lift the part of the page that holds an open popup.
- It opens above the field and flips below when there is no room. Above, it doesn't cover the validation message or the place where the menu opens.
- The gap to the field is part of the tooltip's own box, so the pointer can cross it without leaving the root. With a real gap, `mouseleave` fires halfway.
- It follows the field on scroll and hides once the field is scrolled out of view. It doesn't close on scroll, because moving focus to a field outside the viewport scrolls the page and would close it immediately.
- Long text wraps. The width is capped, and the height is limited to the viewport.

### 7. ARIA tooltip pattern

The tooltip has `role="tooltip"` and an id derived from the widget id. The view adds that id to the `aria-describedby` from `getInputProps()`, which holds the validation message id when there is one.

### 8. Tests in the browser layer

Truncation, hover and focus depend on layout, so they are component tests. jsdom doesn't implement `Range.getBoundingClientRect`, and existing unit tests focus the input, so `jest.setup.ts` gets a stub that returns an empty rectangle. In jsdom nothing is ever cut off, which matches a DOM without layout.

## Risks / Trade-offs

- **Escape also closes a Mendix popup page.** The Mendix client closes the page on Escape, and pressing Escape in the combo box menu already does that today. The tooltip behaves the same, and this change doesn't alter it.
- **A screen reader may miss a description that is added on focus.** The reference is set in the same event as the focus, but support differs. → Check with NVDA or VoiceOver (task 4.4). If it isn't read, keep the description in the DOM while the input has focus.
- **Hovering the validation message opens the tooltip too**, because it is inside the root. Harmless, and avoiding it would need a separate hover target for read-only.
- **The field can become wider while the tooltip is open.** The tooltip then stays until the pointer and focus leave. Accepted, as the text is still correct.
- **The tooltip covers the label** when the label sits above the field. The user has just reached the field, and the tooltip closes on Escape or when the pointer leaves.

- **Only Chromium was checked.** Browsers differ in when they fire `mouseenter` for a pointer that isn't moving. The rule in decision 2 doesn't depend on whether the event fires.

## Open Questions

None. Three scope questions were settled before this proposal and are noted in WC-3725: read-only is hover only, menu options are a follow-up, and the placeholder is included.
