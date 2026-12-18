import { Demo, sampleDate } from "../../useDateTimePicker";

export default {
    "Date, month first": () => (
        <Demo
            hint="The date format is a setting. This one is MM/dd/yyyy, the default."
            overrides={{ type: "date", dateFormat: "MM/dd/yyyy" }}
            options={{ start: sampleDate }}
        />
    ),
    "Date, day first with dots": () => (
        <Demo
            hint="Date format dd.MM.yyyy."
            overrides={{ type: "date", dateFormat: "dd.MM.yyyy" }}
            options={{ start: sampleDate }}
        />
    ),
    "Date, long": () => (
        <Demo
            hint="Date format EEEE, d MMMM yyyy writes the weekday and the month in words."
            overrides={{ type: "date", dateFormat: "EEEE, d MMMM yyyy" }}
            options={{ start: sampleDate }}
        />
    ),
    "Time, 12 hours": () => (
        <Demo
            hint="Time format hh:mm a, the default."
            overrides={{ type: "time", timeFormat: "hh:mm a" }}
            options={{ start: sampleDate }}
        />
    ),
    "Time, 24 hours": () => (
        <Demo
            hint="Time format HH:mm."
            overrides={{ type: "time", timeFormat: "HH:mm" }}
            options={{ start: sampleDate }}
        />
    ),
    "Date and time, day first": () => (
        <Demo
            hint="Date and time format dd/MM/yyyy HH:mm."
            overrides={{ type: "datetime", dateTimeFormat: "dd/MM/yyyy HH:mm", timeFormat: "HH:mm" }}
            options={{ start: sampleDate }}
        />
    )
};
