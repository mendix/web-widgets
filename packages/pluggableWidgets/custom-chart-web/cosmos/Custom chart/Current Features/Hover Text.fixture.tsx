import { colors, Demo, json, months, north, south, titledLayout } from "../../customChart";

const trace = (name: string, y: number[], color: string, extra: object = {}): object => ({
    type: "scatter",
    mode: "lines+markers",
    name,
    x: months,
    y,
    line: { color },
    ...extra
});

const patch = (extra: object = {}, layout: object = {}): { dataStatic: string; layoutStatic: string } => ({
    dataStatic: json([trace("North", north, colors.north, extra), trace("South", south, colors.south, extra)]),
    layoutStatic: json({ ...titledLayout, ...layout })
});

export default {
    "Default tooltip": () => (
        <Demo
            hint="Hover a point. Plotly shows its own tooltip with the x value, the y value and the name of the trace. The widget has no hover action; the tooltip comes from the JSON."
            patch={patch()}
        />
    ),
    "Hover template": () => (
        <Demo
            hint="A hovertemplate in the trace JSON sets the text of the tooltip. Here it reads: the month in bold, then Revenue and the value in k."
            patch={patch({ hovertemplate: "<b>%{x}</b><br>Revenue %{y}k<extra>%{fullData.name}</extra>" })}
        />
    ),
    "No tooltip": () => (
        <Demo
            hint='hoverinfo set to "none" in the trace JSON turns the tooltip off for that trace.'
            patch={patch({ hoverinfo: "none" })}
        />
    ),
    "One tooltip for the month": () => (
        <Demo
            hint='hovermode "x unified" in the layout shows one tooltip for the month, with the value of every trace in it.'
            patch={patch({}, { hovermode: "x unified" })}
        />
    )
};
