import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { ColumnChart } from "../../src/ColumnChart";
import type { ColumnChartContainerProps } from "../../typings/ColumnChartProps";
import { ActionLog, chartProps, salesOf, staticSeries, useActionLog } from "../columnChart";
import { columnChartPaneTitle, columnChartTabs, textSettings } from "../columnChartPane";

type Settings = Partial<ColumnChartContainerProps>;

export default function Overview(): ReactElement {
    const [log, add] = useActionLog();
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        xAxisLabel: dynamic.available("Product"),
        yAxisLabel: dynamic.available("Sales")
    });
    const [applied, setApplied] = useState(settings);
    const [series] = useState(() => [
        staticSeries("2025", salesOf("2025"), { onClick: row => add(`Clicked ${row.product}, ${row.year}`) }),
        staticSeries("2026", salesOf("2026"), { onClick: row => add(`Clicked ${row.product}, ${row.year}`) })
    ]);
    const props = chartProps(series, applied);
    const tabs = columnChartTabs({ ...props, ...settings }, (key, next) => {
        const converted = textSettings.includes(key) ? dynamic.available(String(next)) : next;
        const following = { ...settings, [key]: converted };
        setSettings(following);
        if (errorsIn(columnChartTabs(chartProps(series, following))).length === 0) {
            setApplied(following);
        }
    });
    return (
        <StudioPro title={columnChartPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Column chart is for.</strong> It compares amounts between categories, one column per
                category. A Mendix developer gives it one or more series, each from a list of objects: an attribute for
                the category and one for the amount, and an aggregation function (sum, average, count and so on)
                combines the amounts of objects in the same category. Several series can be shown side by side or
                stacked, and clicking a column can run an action. It suits comparing a few categories at a glance; for a
                trend over time a line chart is the usual choice.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <div className="proto-chart">
                <ColumnChart key={JSON.stringify({ ...applied, series: undefined })} {...props} />
            </div>
            <ActionLog log={log} />
        </StudioPro>
    );
}
