# Proposal

## Why

The Progress Circle is invisible to assistive technologies: it renders an SVG and plain divs with no role, name or value, so screen reader users get no progress information (WC-3419, discovery AT-176, WCAG 1.3.1 and 4.1.2).

## What Changes

- The element that wraps the circle and its progress label is exposed as a `progressbar` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow` taken from the configured minimum, maximum and current value, updated as the value changes.
- The visible text or percentage progress label is exposed as `aria-valuetext`.
- New optional `Aria label` text property: names the progress circle for screen readers.
- Values outside the range are reported clamped to the range; with `Allow values above maximum`, the value text still carries the real percentage. When the maximum is lower than the minimum, no value is reported.
- While a dynamic or expression current value is loading, the circle is reported as indeterminate instead of 0.
- Changes are announced only through the value attributes; no live region is added.

Out of scope: naming through a visible form label (`Label` system property, see design), keyboard access for the `On click` action (separate ticket), any visual change.

## Capabilities

### New Capabilities

- `progress-circle-accessibility`: How the progress circle is exposed to assistive technologies — role, accessible name, value range, value text, out-of-range, overflow and loading values.

### Modified Capabilities

None.

## Impact

- `src/ProgressCircle.xml`: `ariaLabel` textTemplate property; regenerated `typings/ProgressCircleProps.d.ts`.
- `src/ProgressCircle.tsx`, `src/components/ProgressCircle.tsx`: ARIA attributes on the `.progress-circle-label-container` element. The imperatively created SVG is not changed.
- Unit tests, one e2e spec, and the `progress-circle-web-atlas4` branch of `mendix/testProjects`.
- `.maia/SKILL.md`, `CHANGELOG.md`. Minor version bump at release.
