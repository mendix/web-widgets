# Tasks

## 1. XML and typings

- [x] 1.1 Add an optional `ariaLabel` textTemplate property (caption "Aria label", default "Progress" / "Voortgang") in a new "Accessibility" group in `src/ProgressCircle.xml`; verify `pnpm run build` regenerates `typings/ProgressCircleProps.d.ts` with `ariaLabel?: DynamicValue<string>` and keeps `class`/`style`

## 2. Implementation

- [x] 2.1 Container `ProgressCircle.tsx`: pass `ariaLabel` value (empty → undefined), `isLoading` (Dynamic/Expression current value status loading) and `valueText` (Text or Percentage label string, else undefined) to the component; verify via tests in 3.x
- [x] 2.2 Component `components/ProgressCircle.tsx`: set `role="progressbar"`, `aria-label`, `aria-valuemin/max`, clamped `aria-valuenow`, `aria-valuetext` on `.progress-circle-label-container` (not the SVG); omit per spec for loading and max < min; verify `pnpm run test` and lint pass

## 3. Unit tests (Jest + RTL)

- [x] 3.1 Component spec: role, raw min/max/now, clamping above max and below min, overflow with `allowValueAboveMax` (valuenow = max, valuetext "150%"), no value attributes when max < min, alert outside progressbar
- [x] 3.2 Component spec: name from `ariaLabel` via `getByRole("progressbar", { name })`; no `aria-label` when unset
- [x] 3.3 Container spec: valuetext for Text/Percentage, absent for Custom and hidden label; loading Dynamic value → no valuenow, then rerender with new builder object (available 40) → valuenow "40"; empty → "0"
- [x] 3.4 Each new test fails when the corresponding attribute is removed or wrong (break-the-behavior check)

- [x] 3.5 Component tests (`component-tests/`): existing axe checks pass with the default name; the `test.fails` progressbar placeholder becomes a passing test; verify `pnpm run test:browser`

## 4. E2E

- [x] 4.1 Confirm no test project edit is needed: `run-e2e` runs `mx update-widgets`, so existing circles get the default `Aria label` "Progress"
- [ ] 4.2 Add `e2e/accessibility.spec.js`: on `p/Playground`, `getByRole("progressbar", { name: "Progress" })` gets `aria-valuetext` "67%" after the value changes to 67; verify with `pnpm run e2e`

## 5. Docs and release notes

- [x] 5.1 `CHANGELOG.md` `[Unreleased]` → `### Added`: screen reader support (role, name via Aria label, value and value text); verify no version bump in `package.json`/`package.xml`
- [x] 5.2 `.maia/SKILL.md`: document `ariaLabel` and when to set it

## Workflow follow-up

- Comment on WC-3419: `aria-labelledby` for visible text not covered (Label system property breaks Atlas design properties) — review draft before posting
- Draft follow-up Jira ticket: On click not keyboard accessible (WCAG 2.1.1) — review draft before creating
- Archive this change in the implementing PR before merge
