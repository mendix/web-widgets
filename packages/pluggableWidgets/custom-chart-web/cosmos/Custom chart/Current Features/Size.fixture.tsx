import { ReactElement } from "react";
import CustomChart from "../../../src/CustomChart";
import type { CustomChartContainerProps } from "../../../typings/CustomChartProps";
import { chartProps, Demo, json, linesData, titledLayout } from "../../customChart";

const data = { dataStatic: json(linesData), layoutStatic: json({ ...titledLayout, title: { text: "Size" } }) };

function Sized({ hint, patch }: { hint: string; patch: Partial<CustomChartContainerProps> }): ReactElement {
    return <Demo hint={hint} patch={{ ...data, ...patch }} />;
}

/** The chart sits straight in a box with a height, because a percentage height is a share of the parent. */
function InBox({ hint, patch }: { hint: string; patch: Partial<CustomChartContainerProps> }): ReactElement {
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <div className="proto-box" style={{ height: 400, padding: 0 }}>
                <CustomChart {...chartProps({ ...data, ...patch })} />
            </div>
        </div>
    );
}

export default {
    Pixels: () => (
        <Sized
            hint="Width and height in pixels: this chart is 480 px wide and 240 px high."
            patch={{ widthUnit: "pixels", width: 480, heightUnit: "pixels", height: 240 }}
        />
    ),
    "Percentage width": () => (
        <Sized
            hint="Width as a percentage of the space around it: this chart is 60% of the page column."
            patch={{ widthUnit: "percentage", width: 60, heightUnit: "pixels", height: 280 }}
        />
    ),
    "Auto height": () => (
        <Sized
            hint="Auto height: the box has no height of its own, so Plotly draws the chart at its default height, 450 px. The Height setting is not used with Auto."
            patch={{ heightUnit: "percentageOfWidth", height: 50 }}
        />
    ),
    "Height of the parent": () => (
        <InBox
            hint="Percentage of the parent: the chart takes 50% of the dashed box it sits straight in, which is 400 px high."
            patch={{ heightUnit: "percentageOfParent", height: 50 }}
        />
    ),
    "Height of the viewport": () => (
        <Sized
            hint="Viewport: the chart is 40% of the height of the browser window."
            patch={{ heightUnit: "percentageOfView", height: 40 }}
        />
    ),
    "Minimum height": () => (
        <Sized
            hint="With Auto height a minimum height decides the height: this chart is 300 px high instead of the 450 px of Auto."
            patch={{
                heightUnit: "percentageOfWidth",
                height: 100,
                minHeightUnit: "pixels",
                minHeight: 300
            }}
        />
    ),
    "Maximum height": () => (
        <Sized
            hint="With Auto height a maximum height caps it: this chart is 200 px high instead of the 450 px of Auto."
            patch={{
                heightUnit: "percentageOfWidth",
                height: 100,
                maxHeightUnit: "pixels",
                maxHeight: 200,
                OverflowY: "auto"
            }}
        />
    )
};
