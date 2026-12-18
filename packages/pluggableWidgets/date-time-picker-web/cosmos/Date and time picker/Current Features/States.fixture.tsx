import { Demo, sampleDate } from "../../useDateTimePicker";

export default {
    "Empty attribute": () => (
        <Demo
            hint="The attribute has no date. The widget fills the input with today's date, and shows the placeholder only when the text is cleared."
            overrides={{ type: "date" }}
            options={{}}
            open={false}
        />
    ),
    "With a value": () => (
        <Demo
            hint="A date is saved in the attribute."
            overrides={{ type: "date" }}
            options={{ start: sampleDate }}
            open={false}
        />
    ),
    "Read-only": () => (
        <Demo
            hint="The attribute is read-only, so the input is disabled."
            overrides={{ type: "date" }}
            options={{ start: sampleDate, readOnly: true }}
            open={false}
        />
    ),
    "Validation message": () => (
        <Demo
            hint="When the validation message has text, the widget shows it under the input."
            overrides={{ type: "date" }}
            options={{ validationMessage: "Choose a due date." }}
            open={false}
        />
    ),
    "Required for screen readers": () => (
        <Demo
            hint="The Aria required setting marks the input as required for screen readers."
            overrides={{ type: "date", ariaRequired: true }}
            options={{}}
            open={false}
        />
    ),
    "Not required for screen readers": () => (
        <Demo
            hint="With the Aria required setting off, the input is not marked as required."
            overrides={{ type: "date", ariaRequired: false }}
            options={{}}
            open={false}
        />
    )
};
