import { ReactElement } from "react";
import { barsData, Demo, json, linesData, months, north, south } from "../../customChart";

function Type({ type, data, layout = {} }: { type: string; data: unknown[]; layout?: object }): ReactElement {
    return (
        <Demo
            hint={`The widget gives the JSON to Plotly as it is, so the type of the trace decides what is drawn. This one is "${type}".`}
            patch={{ dataStatic: json(data), layoutStatic: json({ title: { text: type }, ...layout }) }}
        />
    );
}

const days = ["2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05", "2026-03-06"];

export default {
    "Lines and markers": () => <Type type="scatter" data={linesData} />,
    Bars: () => <Type type="bar" data={barsData} layout={{ barmode: "stack" }} />,
    Pie: () => (
        <Type
            type="pie"
            data={[
                { type: "pie", labels: ["Chairs", "Lamps", "Sofas", "Tables"], values: [40, 25, 30, 20], hole: 0.4 }
            ]}
        />
    ),
    Histogram: () => (
        <Type
            type="histogram"
            data={[
                {
                    type: "histogram",
                    x: [...north, ...south, 9, 13, 16, 18, 20, 23, 25, 26],
                    marker: { color: "#264ae5" }
                }
            ]}
        />
    ),
    "Box plot": () => (
        <Type
            type="box"
            data={[
                { type: "box", name: "North", y: north },
                { type: "box", name: "South", y: south }
            ]}
        />
    ),
    Heatmap: () => (
        <Type
            type="heatmap"
            data={[
                {
                    type: "heatmap",
                    x: ["Mon", "Tue", "Wed"],
                    y: ["Morning", "Noon", "Evening"],
                    z: [
                        [1, 20, 30],
                        [20, 1, 60],
                        [30, 60, 1]
                    ]
                }
            ]}
        />
    ),
    Sunburst: () => (
        <Type
            type="sunburst"
            data={[
                {
                    type: "sunburst",
                    labels: ["Sales", "North", "South", "Chairs", "Lamps", "Chairs ", "Lamps "],
                    parents: ["", "Sales", "Sales", "North", "North", "South", "South"],
                    values: [0, 0, 0, 40, 25, 20, 15],
                    branchvalues: "remainder"
                }
            ]}
        />
    ),
    Candlestick: () => (
        <Type
            type="candlestick"
            data={[
                {
                    type: "candlestick",
                    x: days,
                    open: [20, 22, 21, 25, 24],
                    high: [24, 26, 25, 28, 27],
                    low: [18, 20, 19, 22, 21],
                    close: [22, 21, 25, 24, 26]
                }
            ]}
            layout={{ xaxis: { rangeslider: { visible: false } } }}
        />
    ),
    "3D scatter": () => (
        <Type
            type="scatter3d"
            data={[
                {
                    type: "scatter3d",
                    mode: "markers",
                    x: [1, 2, 3, 4, 5, 6],
                    y: north,
                    z: south,
                    marker: { size: 5, color: "#264ae5" }
                }
            ]}
        />
    ),
    Polar: () => (
        <Type
            type="scatterpolar"
            data={[{ type: "scatterpolar", r: [...north, north[0]], theta: [...months, months[0]], fill: "toself" }]}
        />
    )
};
