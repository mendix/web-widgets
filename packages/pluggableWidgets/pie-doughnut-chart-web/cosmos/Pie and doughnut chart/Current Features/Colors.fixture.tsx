import { Demo, slices, type Slice } from "../../pieChart";

const someWithout: Slice[] = slices.map((row, index) => (index % 2 === 0 ? row : { ...row, color: "" }));

export default {
    "Default colors": () => <Demo hint="Without a slice color setting the chart uses the colors of its own palette." />,
    "Colors from the data": () => (
        <Demo hint="The slice color expression returns a color for each object." options={{ colors: true }} />
    ),
    "Some objects without a color": () => (
        <Demo
            hint="The expression returns an empty text for Tables and Sofas: those two slices take colors from the chart's own palette."
            options={{ colors: true }}
            rows={someWithout}
        />
    )
};
