import { Demo, dynamicSeries, staticSeries, visitsOf, allVisits } from "../../areaChart";

export default {
    "Static series": () => (
        <Demo
            hint="Each series has its own list of objects and its own name. Use it when you know the series up front, for example one per year. The visits of the two channels are added up for each month."
            series={() => [staticSeries("2025", visitsOf("2025")), staticSeries("2026", visitsOf("2026"))]}
        />
    ),
    "How several areas are filled": () => (
        <Demo
            hint="Each series is filled down to the line of the series before it, and the first one down to the zero line. So the 2026 area is the band between its line and the 2025 line, and the areas do not pile up on each other."
            series={() => [staticSeries("2025", visitsOf("2025")), staticSeries("2026", visitsOf("2026"))]}
        />
    ),
    "Dynamic series, grouped by year": () => (
        <Demo
            hint="One list of objects, and the widget makes a series for each value of the group-by attribute (the year here). The name comes from an expression."
            series={() => [dynamicSeries(allVisits, { groupBy: "year" })]}
        />
    ),
    "Dynamic series, grouped by channel": () => (
        <Demo
            hint="The same list grouped by another attribute (the channel): two series again, with different lines."
            series={() => [dynamicSeries(visitsOf("2026"), { groupBy: "channel" })]}
        />
    ),
    "Two kinds together": () => (
        <Demo
            hint="A chart can have more than one series setting: a static series for 2025 beside the dynamic series by channel."
            series={() => [
                staticSeries("2025", visitsOf("2025")),
                dynamicSeries(visitsOf("2026"), { groupBy: "channel" })
            ]}
        />
    )
};
