import { Demo, sampleDate } from "../../useDateTimePicker";

export default {
    "Open with the calendar button": () => (
        <Demo
            hint="Tab to the calendar button after the input and press Enter or Space. The calendar opens under the input."
            overrides={{ type: "date" }}
            options={{ start: sampleDate }}
            open={false}
        />
    ),
    "Move in the calendar": () => (
        <Demo
            hint="With the calendar open, press the Down arrow in the input to move into the calendar. Then the arrow keys move between days and Enter chooses the day."
            overrides={{ type: "date" }}
            options={{ start: sampleDate }}
        />
    )
};
