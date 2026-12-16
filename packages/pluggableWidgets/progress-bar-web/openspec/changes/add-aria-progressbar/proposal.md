# Proposal

## Why

The Progress Bar is invisible to assistive technologies: it renders plain divs with no role, name or value, so screen reader users get no progress information (WC-3419, discovery AT-176, WCAG 1.3.1 and 4.1.2).

## What Changes

- The bar track is exposed as a `progressbar` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow` taken from the configured minimum, maximum and current value, updated as the value changes.
- The visible text or percentage progress label is exposed as `aria-valuetext`.
- New optional `Aria label` text property: names the progress bar for screen readers.
- Values outside the range are reported clamped to the range; when the maximum is lower than the minimum, no value is reported.
- While a dynamic or expression current value is loading, the bar is reported as indeterminate instead of 0.
- Changes are announced only through the value attributes; no live region is added.

Out of scope: naming through a visible form label (`Label` system property, see design), keyboard access for the `On click` action (separate ticket), any visual change.

## Capabilities

### New Capabilities

- `progress-bar-accessibility`: How the progress bar is exposed to assistive technologies — role, accessible name, value range, value text, out-of-range and loading values.

### Modified Capabilities

None.

## Impact

- `src/ProgressBar.xml`: `ariaLabel` textTemplate property; regenerated `typings/ProgressBarProps.d.ts`.
- `src/ProgressBar.tsx`, `src/components/ProgressBar.tsx`: ARIA attributes on the `.progress` element.
- Unit tests, one e2e spec, and the `progress-bar-web-atlas4` branch of `mendix/testProjects`.
- `.maia/SKILL.md`, `CHANGELOG.md`. Minor version bump at release.
