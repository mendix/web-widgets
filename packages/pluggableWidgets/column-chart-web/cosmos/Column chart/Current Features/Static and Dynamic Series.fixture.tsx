import { Demo, dynamicSeries, sales, salesOf, staticSeries } from "../../columnChart";

export default {
    "Static series": () => (
        <Demo
            hint="Each series has its own list of objects and its own name. Use it when you know the series up front, for example one per year."
            series={() => [staticSeries("2025", salesOf("2025")), staticSeries("2026", salesOf("2026"))]}
        />
    ),
    "Dynamic series, grouped by year": () => (
        <Demo
            hint="One list of objects, and the widget makes a series for each value of the group-by attribute (the year here). The name comes from an expression."
            series={() => [dynamicSeries(sales, { groupBy: "year" })]}
        />
    ),
    "Dynamic series, grouped by region": () => (
        <Demo
            hint="The same list grouped by another attribute (the region): two series again, with different columns."
            series={() => [dynamicSeries(sales, { groupBy: "region" })]}
        />
    ),
    "Two kinds together": () => (
        <Demo
            hint="A chart can have more than one series setting: a static series for 2025 beside the dynamic series by region."
            series={() => [
                staticSeries("2025", salesOf("2025")),
                dynamicSeries(salesOf("2026"), { groupBy: "region" })
            ]}
        />
    )
};
