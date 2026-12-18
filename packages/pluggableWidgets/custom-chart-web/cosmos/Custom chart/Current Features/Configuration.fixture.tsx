import { barsData, Demo, json, linesData, titledLayout } from "../../customChart";

const patch = (configuration: object | undefined, data: unknown[] = barsData): Parameters<typeof Demo>[0]["patch"] => ({
    dataStatic: json(data),
    layoutStatic: json(titledLayout),
    configurationOptions: configuration ? json(configuration) : ""
});

export default {
    Default: () => (
        <Demo
            hint="With no configuration options the widget hides Plotly's tool bar (it sets displayModeBar to false), so the chart shows no buttons."
            patch={patch(undefined)}
        />
    ),
    "Tool bar": () => (
        <Demo
            hint="The configuration is Plotly's config object. Turning displayModeBar on brings Plotly's tool bar back: it appears in the top right when you hover the chart."
            patch={patch({ displayModeBar: true })}
        />
    ),
    "Fewer tool bar buttons": () => (
        <Demo
            hint="The tool bar can be trimmed: this one has the select and lasso buttons and the Plotly logo removed."
            patch={patch({
                displayModeBar: true,
                displaylogo: false,
                modeBarButtonsToRemove: ["select2d", "lasso2d"]
            })}
        />
    ),
    "Static chart": () => (
        <Demo
            hint="staticPlot turns the interaction off: no tooltips on hover, no zooming and no clicks on points."
            patch={patch({ staticPlot: true })}
        />
    ),
    "Scroll to zoom": () => (
        <Demo
            hint="scrollZoom lets the mouse wheel zoom the chart. Scroll the mouse wheel over the plot and the axes change."
            patch={patch({ scrollZoom: true }, linesData)}
        />
    )
};
