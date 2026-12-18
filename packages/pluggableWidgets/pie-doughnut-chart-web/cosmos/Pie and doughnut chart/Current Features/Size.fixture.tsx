import { ReactElement, useState } from "react";
import { PieChart } from "../../../src/PieChart";
import { Demo, makePie, slices } from "../../pieChart";

function InParent(): ReactElement {
    const [made] = useState(() => makePie(slices, { colors: true }, { heightUnit: "percentageOfParent", height: 100 }));
    return (
        <div className="proto-chart">
            <p className="proto-idea">Height 100 percent of the parent, which here is 360 pixels high.</p>
            <div className="proto-chart-parent">
                <PieChart {...made.props} />
            </div>
        </div>
    );
}

export default {
    "Full width, height 75% of the width": () => (
        <Demo hint="The default: 100% of the width, and a height of 75% of that width." options={{ colors: true }} />
    ),
    "Half the width": () => (
        <Demo hint="A width of 50 percent." options={{ colors: true }} patch={{ widthUnit: "percentage", width: 50 }} />
    ),
    Pixels: () => (
        <Demo
            hint="Width 420 pixels and height 260 pixels."
            options={{ colors: true }}
            patch={{ widthUnit: "pixels", width: 420, heightUnit: "pixels", height: 260 }}
        />
    ),
    "Height from the parent": () => <InParent />
};
