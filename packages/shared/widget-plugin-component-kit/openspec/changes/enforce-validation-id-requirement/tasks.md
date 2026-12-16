## 1. widget-plugin-component-kit

- [x] 1.1 Export `getValidationErrorId(inputId: string): string` from `Alert.tsx`
- [x] 1.2 Make `ValidationAlertProps.id` required
- [x] 1.3 Add `connectHandleToValidation` for rc-slider handles, merging with the tooltip's `aria-describedby`
- [x] 1.4 Unit tests for the helper, `ValidationAlert` and `connectHandleToValidation`

## 2. Widgets that already had ids

- [x] 2.1 Combo Box: use the shared helper, remove its own copy and the hard-coded id in `ComboboxCore`
- [x] 2.2 Checkbox Radio Selection: use the shared helper, remove its own copy
- [x] 2.3 Checkbox Radio Selection: connect the group / radiogroup in group mode; unit tests

## 3. Widgets without ids

- [x] 3.1 Slider: alert id, handle ARIA with and without tooltip; widget unit tests
- [x] 3.2 Range Slider: one alert with both messages, both handles connected; widget unit tests
- [x] 3.3 Rich Text: alert id, ARIA on the editable area that follows the message; unit tests
- [x] 3.4 Signature: alert id from `useId()`, `aria-describedby` on the canvas; unit tests
- [x] 3.5 Switch: `ValidationAlert` with id, ARIA on the switch; unit tests

## 4. Verification

- [x] 4.1 Type check, lint and unit tests in every changed package
- [x] 4.2 Check the widgets in a running app in Chromium (ARIA state, screenshots); Signature only in unit tests, as mxcli cannot set its image property
- [ ] 4.3 Screen reader check (VoiceOver / NVDA): message announced when focusing the invalid input

## 5. Documentation

- [x] 5.1 Changelog entries for the widgets whose behavior changed
- [x] 5.2 Validation section in `docs/requirements/frontend-guidelines.md`
