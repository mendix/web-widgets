import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { AreaChart } from "../../src/AreaChart";
import type { AreaChartContainerProps } from "../../typings/AreaChartProps";
import { ActionLog, chartProps, staticSeries, useActionLog, visitsOf } from "../areaChart";
import { areaChartPaneTitle, areaChartTabs, textSettings } from "../areaChartPane";

type Settings = Partial<AreaChartContainerProps>;

export default function Overview(): ReactElement {
    const [log, add] = useActionLog();
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        xAxisLabel: dynamic.available("Month"),
        yAxisLabel: dynamic.available("Visits")
    });
    const [applied, setApplied] = useState(settings);
    const [series] = useState(() => [
        staticSeries("2025", visitsOf("2025"), {
            lineStyle: "lineWithMarkers",
            onClick: row => add(`Clicked ${row.month} ${row.year}`)
        }),
        staticSeries("2026", visitsOf("2026"), {
            lineStyle: "lineWithMarkers",
            onClick: row => add(`Clicked ${row.month} ${row.year}`)
        })
    ]);
    const props = chartProps(series, applied);
    const tabs = areaChartTabs({ ...props, ...settings }, (key, next) => {
        const converted = textSettings.includes(key) ? dynamic.available(String(next)) : next;
        const following = { ...settings, [key]: converted };
        setSettings(following);
        if (errorsIn(areaChartTabs(chartProps(series, following))).length === 0) {
            setApplied(following);
        }
    });
    return (
        <StudioPro title={areaChartPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Area chart is for.</strong> It shows how an amount changes along an axis, usually time,
                as a line with the area under it filled. A Mendix developer gives it one or more series, each from a
                list of objects: an attribute for the position on the X axis and one for the amount, and the widget adds
                up the amounts of objects at the same position. Clicking a point can run an action. It suits trends and
                totals over time; for comparing a few categories a bar or column chart is the usual choice.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <div className="proto-chart">
                <AreaChart key={JSON.stringify({ ...applied, series: undefined })} {...props} />
            </div>
            <ActionLog log={log} />
        </StudioPro>
    );
}
