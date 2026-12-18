import type { LinesType } from "../../../typings/BubbleChartProps";
import { companiesIn, Demo, staticLine } from "../../bubbleChart";

const one =
    (customSeriesOptions = ""): (() => LinesType[]) =>
    () => [staticLine("Europe", companiesIn("Europe"), { customSeriesOptions })];

export default {
    Default: () => <Demo hint="No custom options, for comparison." lines={one()} patch={{ showLegend: false }} />,
    "Custom layout": () => (
        <Demo
            hint={`Custom layout is JSON for the layout of the chart library. This one adds a title: {"title":{"text":"Companies in Europe"}}.`}
            lines={one()}
            patch={{ showLegend: false, customLayout: '{"title":{"text":"Companies in Europe"}}' }}
        />
    ),
    "Custom configuration": () => (
        <Demo
            hint={`Custom configuration is JSON for the configuration of the chart library. This one keeps the toolbar of the chart visible: {"displayModeBar":true}.`}
            lines={one()}
            patch={{ showLegend: false, customConfigurations: '{"displayModeBar":true}' }}
        />
    ),
    "Custom line options": () => (
        <Demo
            hint={`Each line has its own JSON for the options of its bubbles. This one makes the bubbles see-through: {"opacity":0.4}.`}
            lines={one('{"opacity":0.4}')}
            patch={{ showLegend: false }}
        />
    )
};
