import { Demo, dynamicSeries, sales, salesOf, staticSeries } from "../../barChart";

export default {
    "Default colors": () => (
        <Demo
            hint="Without a bar color the chart uses its own default colors, one per series (blue, then orange)."
            series={() => [staticSeries("2025", salesOf("2025")), staticSeries("2026", salesOf("2026"))]}
        />
    ),
    "Bar color per series": () => (
        <Demo
            hint="The bar color is an expression. The series 2025 is blue and the series 2026 is orange."
            series={() => [
                staticSeries("2025", salesOf("2025"), { color: "#264ae5" }),
                staticSeries("2026", salesOf("2026"), { color: "#ff8a00" })
            ]}
        />
    ),
    "Colors of a dynamic series": () => (
        <Demo
            hint="For a dynamic series the expression runs for the objects of each group: 2025 is blue and 2026 is orange."
            series={() => [dynamicSeries(sales, { groupBy: "year", colorByGroup: true })]}
        />
    )
};
