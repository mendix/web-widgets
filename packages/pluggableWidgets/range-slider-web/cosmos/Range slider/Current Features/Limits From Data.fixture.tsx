import { Big } from "big.js";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { Demo } from "../../Demo";

export default {
    "From attributes": () => (
        <Demo
            overrides={{ minValueType: "dynamic", maxValueType: "dynamic", stepSizeType: "dynamic", noOfMarkers: 4 }}
            options={{ lower: 30, upper: 70, limits: { min: 10, max: 90, step: 5 } }}
        />
    ),
    "From expressions": () => (
        <Demo
            overrides={{
                minValueType: "expression",
                maxValueType: "expression",
                stepSizeType: "expression",
                noOfMarkers: 3
            }}
            options={{ lower: 60, upper: 140, limits: { min: 20, max: 200, step: 20 } }}
        />
    ),
    "Fixed minimum, maximum from an attribute": () => (
        <Demo
            overrides={{ maxValueType: "dynamic", noOfMarkers: 5 }}
            options={{ lower: 100, upper: 300, limits: { min: 0, max: 500, step: 1 } }}
        />
    ),
    "While a limit loads": () => (
        <Demo
            overrides={{
                minValueType: "dynamic",
                minAttribute: new EditableValueBuilder<Big>().isLoading().build()
            }}
        />
    )
};
