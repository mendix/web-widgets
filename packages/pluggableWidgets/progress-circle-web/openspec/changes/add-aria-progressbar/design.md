# Design

## Context

`ProgressCircle.tsx` (container) resolves current/min/max for the three types into numbers, falling back to 0 for a missing current value, and builds the progress label. `components/ProgressCircle.tsx` renders `.widget-progress-circle` containing an error `Alert` and `.progress-circle-label-container`; the `Circle` helper appends an SVG into that container outside React (`Circle/Shape.ts`), next to the `.progressbar-text` label div. `allowValueAboveMax` lets the value exceed the maximum without an error. No ARIA exists. A twin change exists for `progress-bar-web` with the same decisions.

## Goals / Non-Goals

**Goals:**

- All ARIA computed from props in React, unit-testable with RTL queries (`getByRole("progressbar", { name })`).
- Non-breaking for existing apps and themes.

**Non-Goals:**

- No live region, no indeterminate visual, no change to the error alert or the `Circle` helper, no keyboard support for `On click`.
- No shared package: the logic is a few lines and the two widgets are released independently.

## Decisions

1. **Role on `.progress-circle-label-container`, not the SVG.** The ticket names the SVG, but the SVG is created imperatively and the visible label is its sibling, so ARIA on the SVG needs `setAttribute` in the helper and the label would be read separately. The wrapper is React-owned, contains both, and `progressbar` children are presentational, so the SVG and label are not read twice. The alert is a sibling and stays outside.
2. **Name from `ariaLabel` only, no `Label` system property.** Adding `<systemProperty key="Label" />` makes the client stop passing `class` and `style` to the widget (they move to the form-group wrapper; regenerated typings drop both). Custom classes and inline styles would then land on the wrapper instead of `.widget-progress-circle` in every app on upgrade, and the twin Progress Bar can't take the property at all because its Atlas color selectors need the class on the widget root (`.widget-progress-bar.progress-bar-success`). Both widgets stay consistent. `ariaLabel` (textTemplate) gives a name without that. It defaults to "Progress" / "Voortgang", like Combobox's `ariaLabel` default, because an unnamed `progressbar` is a serious axe violation (`aria-progressbar-name`): without a default, every existing app would gain that violation on upgrade. The ticket's `aria-labelledby` case for visible text is not covered; noted on WC-3419.
3. **Container passes resolved ARIA inputs; component renders them.** Container adds `ariaLabel` (string, empty → undefined), `isLoading` (Dynamic/Expression current value `status === "loading"`), `valueText` (string label for Text/Percentage, `undefined` otherwise). Component derives clamped `aria-valuenow` and omits value attributes when `isLoading` (valuenow/valuetext only) or `maxValue < minValue` (all value attributes).
4. **Clamping even with overflow.** `aria-valuenow = min(max(current, min), max)` always, because ARIA requires valuenow within the range. With `allowValueAboveMax`, the Percentage label already shows the real value (e.g. "150%") and becomes `aria-valuetext`, so the overflow is still spoken.
5. **No live region.** Native value-change events on `progressbar` drive NVDA/JAWS progress reporting; a live region would double-announce.

## Risks / Trade-offs

- [Authors who place a visible text label next to the widget get no programmatic link to it] → `Aria label` description tells them to set it; a `Label`-based option needs a coordinated Atlas change (follow-up).
- [Overflow with Text or Custom label reports the clamped maximum only] → accepted; author controls the text label content.
- [Interactive content in a Custom label is flattened by the presentational-children rule] → documented edge case.
- [VoiceOver does not announce value changes unless focused] → accepted; matches native `<progress>`.
