# Design

## Context

`ProgressBar.tsx` (container) resolves current/min/max for the three types into numbers, falling back to 0 for a missing current value, and builds the progress label. `components/ProgressBar.tsx` renders `.widget-progress-bar > .progress > .progress-bar` plus an error `Alert` sibling of `.progress`. No ARIA exists. The widget has no name property; the progress label describes the value. A twin change exists for `progress-circle-web` with the same decisions.

## Goals / Non-Goals

**Goals:**

- All ARIA computed from props in React, unit-testable with RTL queries (`getByRole("progressbar", { name })`).
- Non-breaking for existing apps and themes.

**Non-Goals:**

- No live region, no indeterminate visual, no change to the error alert, no keyboard support for `On click`.
- No shared package: the logic is a few lines and the two widgets are released independently.

## Decisions

1. **Role on `.progress`, not the outer wrapper.** It contains exactly the fill and progress label; the error alert stays outside it and is read as its own content (it has no `role="alert"` today; unchanged here). `progressbar` children are presentational, so the progress label is not read twice. Alternative (outer div) would swallow the alert.
2. **Name from `ariaLabel` only, no `Label` system property.** Adding `<systemProperty key="Label" />` makes the client stop passing `class` and `style` to the widget (they move to the form-group wrapper; regenerated typings drop both). Atlas styles these widgets with selectors that need the design-property class on the widget root (e.g. `.widget-progress-bar.progress-bar-success .progress-bar`), so Color, text-contrast and custom classes would break in every app on upgrade. `ariaLabel` (textTemplate) gives a name without that. It defaults to "Progress" / "Voortgang", like Combobox's `ariaLabel` default, because an unnamed `progressbar` is a serious axe violation (`aria-progressbar-name`): without a default, every existing app would gain that violation on upgrade. The ticket's `aria-labelledby` case for visible text is not covered; noted on WC-3419.
3. **Container passes resolved ARIA inputs; component renders them.** Container adds `ariaLabel` (string, empty → undefined), `isLoading` (Dynamic/Expression current value `status === "loading"`), `valueText` (string label for Text/Percentage, `undefined` otherwise). Component derives clamped `aria-valuenow` and omits value attributes when `isLoading` (valuenow/valuetext only) or `maxValue < minValue` (all value attributes).
4. **Clamping via existing bounds, not percentage.** `aria-valuenow = min(max(current, min), max)`; raw numbers, screen readers compute percent.
5. **No live region.** Native value-change events on `progressbar` drive NVDA/JAWS progress reporting; a live region would double-announce.

## Risks / Trade-offs

- [Authors who place a visible text label next to the widget get no programmatic link to it] → `Aria label` description tells them to set it; a `Label`-based option needs a coordinated Atlas change (follow-up).
- [Interactive content in a Custom label is flattened by the presentational-children rule] → documented edge case; custom label is a value display.
- [VoiceOver does not announce value changes unless focused] → accepted; matches native `<progress>`.
