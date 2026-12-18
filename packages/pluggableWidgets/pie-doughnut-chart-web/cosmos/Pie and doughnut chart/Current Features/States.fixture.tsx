import { Demo } from "../../pieChart";

export default {
    "Loading list": () => (
        <Demo
            hint="The list has not arrived yet: the chart draws no slices and shows no message."
            options={{ loading: true }}
        />
    ),
    "No objects": () => <Demo hint="The list is empty: the chart draws no slices and shows no message." rows={[]} />,
    "Every value is 0": () => (
        <Demo
            hint="All slices have the value 0: the chart draws no slices and shows no message."
            rows={[
                { id: "a", name: "Chairs", value: 0, order: 1, color: "#264ae5", note: "" },
                { id: "b", name: "Tables", value: 0, order: 2, color: "#ff8a00", note: "" }
            ]}
        />
    )
};
