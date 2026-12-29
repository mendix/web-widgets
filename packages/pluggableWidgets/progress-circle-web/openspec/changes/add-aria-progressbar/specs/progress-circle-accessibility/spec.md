# Spec Delta

## Purpose

Defines how the Progress Circle is exposed to assistive technologies so screen reader users can perceive what it measures and how far it has progressed.

## ADDED Requirements

### Requirement: Progress circle has the progressbar role

The element that wraps the circle and its progress label SHALL have `role="progressbar"`. The error message shown for invalid values SHALL stay outside that element.

#### Scenario: Role is exposed

- **WHEN** the progress circle renders
- **THEN** exactly one element with role `progressbar` is in the accessibility tree

#### Scenario: Error stays separate

- **WHEN** the current value is higher than the maximum value
- **THEN** the error alert is not a descendant of the `progressbar` element

### Requirement: Progress circle has an accessible name

The progress circle SHALL be named through `aria-label` by `Aria label`, which defaults to "Progress" (en_US) / "Voortgang" (nl_NL), so widgets that are not configured still have a name. When an author clears `Aria label`, the progress circle SHALL have no `aria-label`. The progress label (text, percentage or custom) SHALL NOT be used as the name.

#### Scenario: Named by Aria label

- **WHEN** `Aria label` is "Upload progress"
- **THEN** the progressbar's accessible name is "Upload progress"

#### Scenario: Name follows the expression

- **WHEN** `Aria label` changes from "Upload progress" to "Download progress"
- **THEN** the progressbar's accessible name is "Download progress"

#### Scenario: Default name

- **WHEN** `Aria label` is left at its default
- **THEN** the progressbar's accessible name is "Progress"

#### Scenario: Name cleared

- **WHEN** an author clears `Aria label`
- **THEN** the progressbar has no `aria-label`

### Requirement: Progress circle reports its range and value

The progress circle SHALL set `aria-valuemin`, `aria-valuemax` and `aria-valuenow` to the configured minimum, maximum and current values (not percentages), for static, dynamic and expression types, and SHALL update `aria-valuenow` when the current value changes.

#### Scenario: Raw values are reported

- **WHEN** minimum is 0, maximum is 200 and current value is 50
- **THEN** `aria-valuemin` is "0", `aria-valuemax` is "200" and `aria-valuenow` is "50"

#### Scenario: Value updates

- **WHEN** the current value attribute changes from 50 to 120
- **THEN** `aria-valuenow` is "120"

### Requirement: Progress circle reports the progress label as value text

When the progress label is shown with label type Text, `aria-valuetext` SHALL be the label text. With label type Percentage, `aria-valuetext` SHALL be the displayed percentage string. With label type Custom, or when the label is not shown, `aria-valuetext` SHALL be absent.

#### Scenario: Text label

- **WHEN** label type is Text and label text is "3 of 10 files"
- **THEN** `aria-valuetext` is "3 of 10 files"

#### Scenario: Percentage label

- **WHEN** label type is Percentage, minimum 0, maximum 200, current value 50
- **THEN** `aria-valuetext` is "25%"

#### Scenario: Custom label or label hidden

- **WHEN** label type is Custom, or Show label is off
- **THEN** the progressbar has no `aria-valuetext`

### Requirement: Out-of-range values are reported within the range

When the current value is below the minimum or above the maximum, `aria-valuenow` SHALL be the nearest bound. When the maximum is lower than the minimum, `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext` SHALL be absent. The existing error alert SHALL still be shown. With `Allow values above maximum` on, a value above the maximum SHALL still report `aria-valuenow` as the maximum, and a Percentage label SHALL report the real percentage as `aria-valuetext`.

#### Scenario: Value above maximum

- **WHEN** minimum is 0, maximum is 100, current value is 150 and `Allow values above maximum` is off
- **THEN** `aria-valuenow` is "100" and the error alert is shown

#### Scenario: Value above maximum with overflow allowed

- **WHEN** minimum is 0, maximum is 100, current value is 150, `Allow values above maximum` is on and label type is Percentage
- **THEN** `aria-valuenow` is "100", `aria-valuetext` is "150%" and no error alert is shown

#### Scenario: Value below minimum

- **WHEN** minimum is 10, maximum is 100 and current value is 5
- **THEN** `aria-valuenow` is "10"

#### Scenario: Invalid range

- **WHEN** minimum is 100 and maximum is 10
- **THEN** the progressbar has no `aria-valuemin`, `aria-valuemax`, `aria-valuenow` or `aria-valuetext`

### Requirement: Loading values are reported as indeterminate

When the type is Dynamic or Expression and the current value is loading, `aria-valuenow` and `aria-valuetext` SHALL be absent. When the current value is unavailable or empty, the progress circle SHALL report `aria-valuenow` as 0, matching what is drawn. The visual rendering SHALL NOT change.

#### Scenario: Loading

- **WHEN** type is Dynamic and the current value attribute is loading
- **THEN** the progressbar has no `aria-valuenow` and no `aria-valuetext`

#### Scenario: Loaded after loading

- **WHEN** the current value attribute becomes available with value 40
- **THEN** `aria-valuenow` is "40"

#### Scenario: Empty value

- **WHEN** type is Dynamic and the current value attribute is available but empty
- **THEN** `aria-valuenow` is "0"
