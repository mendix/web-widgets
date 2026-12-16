## Why

Several widgets render `ValidationAlert` without an id, so their input cannot point at the message. Screen reader users then hear no validation error when they focus the invalid input. Combo Box (WC-3039) and Checkbox Radio Selection already connect their message with `aria-describedby` and `aria-invalid`; the other widgets that show a validation message must do the same (WC-3447).

## What Changes

- **BREAKING (internal)**: `ValidationAlert`'s `id` prop is required. A widget that renders a validation message without an id no longer compiles. `widget-plugin-component-kit` is a private workspace package, so only widgets in this repository are affected.
- `getValidationErrorId(inputId)` in `@mendix/widget-plugin-component-kit/Alert` builds the message id. Combo Box and Checkbox Radio Selection use it instead of their own copies.
- `connectHandleToValidation(handle, messageId)` in `@mendix/widget-plugin-component-kit/SliderHandleValidation` connects an rc-slider handle to the message, also when the handle has a tooltip.
- Widgets connect their input to the message while one is shown:
    - Slider: the handle
    - Range Slider: both handles, to one alert that shows the messages of both bounds
    - Rich Text: the editable area
    - Signature: the drawing area (`aria-describedby` only)
    - Switch: the switch, which now renders its message with `ValidationAlert`
    - Checkbox Radio Selection: also in group mode, not only as a single checkbox

Out of scope: Date Time Picker, which renders its own validation markup from a separate property.

## Capabilities

### New Capabilities

- `validation-id-enforcement`: validation messages have an id, and the input that shows them points at it with `aria-describedby` and `aria-invalid`.

### Modified Capabilities

None.

## Impact

- `widget-plugin-component-kit`: `Alert.tsx`, new `SliderHandleValidation.tsx`
- Widgets: combobox-web, checkbox-radio-selection-web, slider-web, range-slider-web, rich-text-web, signature-web, switch-web
- No XML or runtime behavior changes beyond ARIA attributes, Range Slider's combined message and Switch's message style
