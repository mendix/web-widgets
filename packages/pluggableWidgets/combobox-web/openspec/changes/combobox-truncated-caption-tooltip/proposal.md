## Why

A combo box cuts off a selected caption that is longer than the field and ends it with an ellipsis. The user then has no way to read the full value ([WC-3725](https://mendix.atlassian.net/browse/WC-3725), split from WC-3664, which restored the ellipsis in 2.11.1).

Opening the menu rarely helps: it is as wide as the field, so an option gets only a little more room, and a long caption is cut off there too. In read-only mode there is no menu to open at all.

## What Changes

- When the text in the field is cut off, the combo box shows it in full in a tooltip, on hover and when the input gets keyboard focus.
- No tooltip appears when the text fits.
- This covers every mode that shows plain text in the field: single select, single select with custom content set to "List items only", multi select shown as text, and the placeholder.
- A read-only combo box shows the tooltip on hover only. Its input is disabled, so it can't get keyboard focus.
- The tooltip closes when the menu opens, on Escape, on a mouse press, and when the pointer and focus have left.

Not included:

- **Options in the menu** that are cut off. They need different handling, because focus stays in the input while the user moves through them. Follow-up ticket.
- **Labels** (multi select shown as labels). They wrap, so nothing is cut off.
- **Custom content set to "Yes".** The field shows the app's own widgets, and the combo box doesn't know their text.

## Capabilities

### New Capabilities

- `truncated-caption-tooltip`: when the full text of the field is shown in a tooltip, how it is dismissed, and how it is exposed to assistive technology.

### Modified Capabilities

<!-- None. -->

## Impact

- **Code**: the views in `src/components/` (`SingleSelection`, `MultiSelection`, `InputPlaceholder`), a new view hook and tooltip component, and `src/ui/Combobox.scss`. The Core, the snapshot and `useComboboxBehavior` don't change.
- **App developers**: no new Studio Pro property and nothing to configure. The DOM changes only while a tooltip is shown.
- **Dependencies**: none added. `@floating-ui/react` is already used for the menu.
- **Tests**: component tests for the behavior, and one e2e case on the existing `combobox-layout` page.
- **Release**: a user-facing entry under `## [Unreleased]` in `CHANGELOG.md`.
