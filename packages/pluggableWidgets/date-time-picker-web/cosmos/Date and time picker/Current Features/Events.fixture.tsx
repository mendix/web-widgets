import { Demo, sampleDate } from "../../useDateTimePicker";

export default {
    "On change": () => (
        <Demo
            hint="Choose another day. The widget runs the On change action."
            overrides={{ type: "date" }}
            options={{ start: sampleDate }}
        />
    ),
    "On enter and on leave": () => (
        <Demo
            hint="Click into the input, then press Tab to leave it. Entering runs On enter, leaving runs On leave, and the calendar closes."
            overrides={{ type: "date" }}
            options={{ start: sampleDate }}
            open={false}
        />
    )
};
