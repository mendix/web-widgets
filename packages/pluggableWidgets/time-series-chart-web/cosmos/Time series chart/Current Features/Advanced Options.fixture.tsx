import type { LinesType } from "../../../typings/TimeSeriesProps";
import { Demo, staticLine, visitsOf } from "../../timeSeries";

const one =
    (customSeriesOptions = ""): (() => LinesType[]) =>
    () => [staticLine("Web", visitsOf("Web", 30), { customSeriesOptions })];

export default {
    Default: () => (
        <Demo
            hint="No custom options, for comparison."
            lines={one()}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    ),
    "Custom layout": () => (
        <Demo
            hint={`Custom layout is JSON for the layout of the chart library. This one adds a title: {"title":{"text":"Visits per day"}}.`}
            lines={one()}
            patch={{ showLegend: false, showRangeSlider: false, customLayout: '{"title":{"text":"Visits per day"}}' }}
        />
    ),
    "Custom configuration": () => (
        <Demo
            hint={`Custom configuration is JSON for the configuration of the chart library. This one keeps the toolbar of the chart visible: {"displayModeBar":true}.`}
            lines={one()}
            patch={{ showLegend: false, showRangeSlider: false, customConfigurations: '{"displayModeBar":true}' }}
        />
    ),
    "Custom series options": () => (
        <Demo
            hint={`Each line has its own JSON for the options of the trace. This one draws a dashed line: {"line":{"dash":"dot"}}.`}
            lines={one('{"line":{"dash":"dot"}}')}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    ),
    "Range selector buttons": () => (
        <Demo
            hint={`The widget has no range selector buttons of its own, but custom layout can add them. This layout adds buttons for 2 weeks, 1 month and all: {"xaxis":{"rangeselector":{"buttons":[{"count":14,"label":"2 weeks","step":"day","stepmode":"backward"},{"count":1,"label":"1 month","step":"month","stepmode":"backward"},{"step":"all"}]}}}.`}
            lines={() => [staticLine("Web", visitsOf("Web"))]}
            patch={{
                showLegend: false,
                showRangeSlider: false,
                customLayout:
                    '{"xaxis":{"rangeselector":{"buttons":[{"count":14,"label":"2 weeks","step":"day","stepmode":"backward"},{"count":1,"label":"1 month","step":"month","stepmode":"backward"},{"step":"all"}]}}}'
            }}
        />
    )
};
