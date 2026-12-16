## ADDED Requirements

### Requirement: ValidationAlert requires an id

The `ValidationAlert` component SHALL require an `id` prop. The TypeScript compiler MUST reject a `ValidationAlert` without one.

#### Scenario: Component used without id fails type checking

- **WHEN** a widget renders `<ValidationAlert>Error message</ValidationAlert>`
- **THEN** TypeScript reports that property `id` is missing

#### Scenario: Id is rendered on the alert

- **WHEN** `ValidationAlert` renders a message with `id="my-field-validation-message"`
- **THEN** the element with `role="alert"` has `id="my-field-validation-message"`

### Requirement: Validation id helper

`getValidationErrorId(inputId)` SHALL return `inputId` followed by `-validation-message`.

#### Scenario: Generate validation id

- **WHEN** called with `"myInput"`
- **THEN** it returns `"myInput-validation-message"`

### Requirement: Inputs point at their validation message

A widget that shows a validation message SHALL set `aria-describedby` to the message id on the element that receives focus, and `aria-invalid="true"` where the element's role supports it, while the message is shown. It SHALL remove both when the message is gone.

#### Scenario: Message shown

- **WHEN** the widget's attribute has a validation message
- **THEN** the focusable input has `aria-describedby` that contains the alert's id
- **AND** it has `aria-invalid="true"`

#### Scenario: Message cleared

- **WHEN** the validation message is cleared
- **THEN** the input has no `aria-describedby` for the message and no `aria-invalid`

#### Scenario: Slider handle with tooltip

- **WHEN** a slider handle has a tooltip and its attribute has a validation message
- **THEN** the handle's `aria-describedby` contains the message id whether the tooltip is open or closed

#### Scenario: Range slider shares one message

- **WHEN** either bound of a range slider has a validation message
- **THEN** one alert shows the message of each bound that has one
- **AND** both handles point at that alert

#### Scenario: Group of radio buttons or checkboxes

- **WHEN** a group of radio buttons or of several checkboxes has a validation message
- **THEN** the group points at the message with `aria-describedby`
- **AND** the radiogroup, or each checkbox, has `aria-invalid="true"`
