import { Demo, sampleDate } from "../../useDateTimePicker";

export default {
    "Pick a day": () => (
        <Demo
            hint="Choose a day in the calendar. The widget runs On change with the date you chose."
            overrides={{ type: "date" }}
            options={{ start: sampleDate }}
        />
    ),
    "Pick a date and a time": () => (
        <Demo
            hint="Choose a day, then a time from the list. Each choice runs On change."
            overrides={{ type: "datetime" }}
            options={{ start: sampleDate }}
        />
    ),
    "Type a date": () => (
        <Demo
            hint="Select the text in the input and type a date in the format shown, for example 03/15/2026. A complete date runs On change and moves the calendar to that month. Text that is not a complete date changes nothing, and clearing the text shows the placeholder and runs On change with no date."
            overrides={{ type: "date" }}
            options={{}}
            open={false}
        />
    )
};
