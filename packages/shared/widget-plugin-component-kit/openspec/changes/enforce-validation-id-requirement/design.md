## Context

`ValidationAlert` renders a widget's validation message. Its `id` prop was optional, and only Combo Box and Checkbox Radio Selection (single checkbox mode) set it and pointed their input at it. WCAG 2.2 AA (1.3.1, 3.3.1) needs the error to be programmatically associated with the input.

## Goals / Non-Goals

**Goals:**

- Compile-time guarantee that every `ValidationAlert` has an id
- One naming convention for message ids
- Every widget that shows a validation message connects it to its input

**Non-Goals:**

- Runtime checks or warnings
- Date Time Picker (own markup, separate `validationMessage` property)
- Visual changes, except that Switch now uses the standard validation message style

## Decisions

### Required `id: string`

`ValidationAlertProps.id` is `string`, not optional. TypeScript fails the build of any widget that leaves it out. The package is private, so no external consumers break.

### `getValidationErrorId(inputId: string): string`

Returns `${inputId}-validation-message`, the convention Combo Box already used. It takes and returns `string`: every caller has a string id, and a `string | undefined` result could not be passed to the required `id`.

### ARIA only while a message is shown

`ValidationAlert` renders nothing without a message, so `aria-describedby` would point at a missing element. Inputs set `aria-describedby` and `aria-invalid="true"` only while a message exists.

### Where each widget puts the attributes

| Widget                   | Element                                    | Notes                                                                                       |
| ------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Slider, Range Slider     | `role="slider"` handle(s)                  | Through `connectHandleToValidation`                                                         |
| Rich Text                | TipTap editable (`role="textbox"`)         | `editorProps.attributes`, which TipTap reapplies on every render                            |
| Signature                | `<canvas>` (carries `aria-label`)          | `aria-describedby` only; a canvas has no role that supports `aria-invalid`                  |
| Switch                   | `role="switch"`                            |                                                                                             |
| Checkbox Radio Selection | single checkbox, or the group / radiogroup | `aria-invalid` on `radiogroup`, or on each checkbox; ARIA 1.2 doesn't support it on `group` |
| Combo Box                | input (unchanged)                          | Uses the shared helper                                                                      |

### Slider handles and tooltips

rc-slider has no prop that reaches the handle element, and `@rc-component/tooltip` clones its child with `aria-describedby` set to the tooltip id while open and `undefined` while closed, which would drop the message id. `connectHandleToValidation` wraps the handle in a component that keeps the handle's props and ref and appends the message id to whatever `aria-describedby` it receives. Call it on the handle node before the node goes into a tooltip.

### Signature has no widget id

Signature has no Label system property, so the runtime passes no `id`. It builds the message id from React's `useId()`. Adding the Label system property would change the widget in Studio Pro.

### Range Slider shows one alert

Both handles point at one message id. When both bounds have a message, the alert shows both, each on its own line; a message both bounds share is shown once.

## Risks / Trade-offs

- Switch's message gains the `mx-validation-message` class, so it now looks like other widgets' validation messages.
- Range Slider no longer shows two separate alerts.
