import type { SeriesType } from "../../../typings/AreaChartProps";
import { Demo, staticSeries, visitsOf } from "../../areaChart";

const one =
    (customSeriesOptions = ""): (() => SeriesType[]) =>
    () => [staticSeries("2026", visitsOf("2026"), { customSeriesOptions })];

export default {
    Default: () => <Demo hint="No custom options, for comparison." series={one()} patch={{ showLegend: false }} />,
    "Custom layout": () => (
        <Demo
            hint={`Custom layout is JSON for the layout of the chart library. This one adds a title: {"title":{"text":"Visits 2026"}}.`}
            series={one()}
            patch={{ showLegend: false, customLayout: '{"title":{"text":"Visits 2026"}}' }}
        />
    ),
    "Custom configuration": () => (
        <Demo
            hint={`Custom configuration is JSON for the configuration of the chart library. This one keeps the toolbar of the chart visible: {"displayModeBar":true}.`}
            series={one()}
            patch={{ showLegend: false, customConfigurations: '{"displayModeBar":true}' }}
        />
    ),
    "Custom series options": () => (
        <Demo
            hint={`Each series has its own JSON for the options of its line. This one makes the line dotted: {"line":{"dash":"dot"}}.`}
            series={one('{"line":{"dash":"dot"}}')}
            patch={{ showLegend: false }}
        />
    )
};
