import { Demo, sampleDate, sampleEndDate } from "../../useDateTimePicker";

export default {
    "Choose a range": () => (
        <Demo
            hint="Click a start day and then an end day. The widget runs On change after the start day, and again with both dates after the end day."
            overrides={{ type: "range" }}
            options={{}}
        />
    ),
    "With a range": () => (
        <Demo
            hint="A range from the two attributes. Typing in the input does nothing: choose the days in the calendar."
            overrides={{ type: "range" }}
            options={{ start: sampleDate, end: sampleEndDate }}
            open={false}
        />
    )
};
