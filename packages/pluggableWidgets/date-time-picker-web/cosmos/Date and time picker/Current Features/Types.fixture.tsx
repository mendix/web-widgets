import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Demo, sampleDate, sampleEndDate } from "../../useDateTimePicker";

export default {
    Date: () => (
        <Demo
            hint="A date. The calendar has drop-downs for the month and the year."
            overrides={{ type: "date" }}
            options={{ start: sampleDate }}
        />
    ),
    Time: () => (
        <Demo
            hint="A time, chosen from a list in steps of 15 minutes."
            overrides={{ type: "time", placeholder: dynamic.available("Pick a time") }}
            options={{ start: sampleDate }}
        />
    ),
    "Date and time": () => (
        <Demo
            hint="A date and a time in one input. The time list sits beside the calendar."
            overrides={{ type: "datetime" }}
            options={{ start: sampleDate }}
        />
    ),
    Range: () => (
        <Demo
            hint="Two dates, a start and an end, from two attributes."
            overrides={{ type: "range" }}
            options={{ start: sampleDate, end: sampleEndDate }}
        />
    )
};
