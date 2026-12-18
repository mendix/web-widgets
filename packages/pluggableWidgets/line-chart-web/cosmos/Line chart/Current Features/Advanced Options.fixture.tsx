import type { LinesType } from "../../../typings/LineChartProps";
import { Demo, readingsOf, staticLine } from "../../lineChart";

const one =
    (customSeriesOptions = ""): (() => LinesType[]) =>
    () => [staticLine("North", readingsOf("North"), { customSeriesOptions })];

export default {
    Default: () => <Demo hint="No custom options, for comparison." lines={one()} patch={{ showLegend: false }} />,
    "Custom layout": () => (
        <Demo
            hint={`Custom layout is JSON for the layout of the chart library. This one adds a title and a gray plot area: {"title":{"text":"Sales by month"},"plot_bgcolor":"#f2f3f7"}.`}
            lines={one()}
            patch={{
                showLegend: false,
                customLayout: '{"title":{"text":"Sales by month"},"plot_bgcolor":"#f2f3f7"}'
            }}
        />
    ),
    "Custom configuration": () => (
        <Demo
            hint={`Custom configuration is JSON for the configuration of the chart library. This one keeps the toolbar of the chart visible: {"displayModeBar":true}.`}
            lines={one()}
            patch={{ showLegend: false, customConfigurations: '{"displayModeBar":true}' }}
        />
    ),
    "Custom series options": () => (
        <Demo
            hint={`Each series has its own JSON for the options of its line. This one makes the line dotted: {"line":{"dash":"dot"}}.`}
            lines={one('{"line":{"dash":"dot"}}')}
            patch={{ showLegend: false }}
        />
    )
};
