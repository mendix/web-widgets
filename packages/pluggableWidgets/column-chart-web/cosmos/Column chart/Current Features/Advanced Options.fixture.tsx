import type { SeriesType } from "../../../typings/ColumnChartProps";
import { Demo, salesOf, staticSeries } from "../../columnChart";

const one =
    (customSeriesOptions = ""): (() => SeriesType[]) =>
    () => [staticSeries("2026", salesOf("2026"), { customSeriesOptions })];

export default {
    Default: () => <Demo hint="No custom options, for comparison." series={one()} patch={{ showLegend: false }} />,
    "Custom layout": () => (
        <Demo
            hint={`Custom layout is JSON for the layout of the chart library. This one adds a title and makes the columns thinner: {"title":{"text":"Sales 2026"},"bargap":0.6}.`}
            series={one()}
            patch={{ showLegend: false, customLayout: '{"title":{"text":"Sales 2026"},"bargap":0.6}' }}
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
            hint={`Each series has its own JSON for the options of its columns. This one makes the columns see-through: {"opacity":0.4}.`}
            series={one('{"opacity":0.4}')}
            patch={{ showLegend: false }}
        />
    )
};
