import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { TimeSeries } from "../../src/TimeSeries";
import type { TimeSeriesContainerProps } from "../../typings/TimeSeriesProps";
import { ActionLog, chartProps, describe, staticLine, useActionLog, visitsOf } from "../timeSeries";
import { textSettings, timeSeriesPaneTitle, timeSeriesTabs } from "../timeSeriesPane";

type Settings = Partial<TimeSeriesContainerProps>;

export default function Overview(): ReactElement {
    const [log, add] = useActionLog();
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        xAxisLabel: dynamic.available("Day"),
        yAxisLabel: dynamic.available("Visits")
    });
    const [applied, setApplied] = useState(settings);
    const [lines] = useState(() => [
        staticLine("Web", visitsOf("Web"), { onClick: row => add(`Clicked ${describe(row)}`) }),
        staticLine("App", visitsOf("App"), { onClick: row => add(`Clicked ${describe(row)}`) })
    ]);
    const props = chartProps(lines, applied);
    const tabs = timeSeriesTabs({ ...props, ...settings }, (key, next) => {
        const converted = textSettings.includes(key) ? dynamic.available(String(next)) : next;
        const following = { ...settings, [key]: converted };
        setSettings(following);
        if (errorsIn(timeSeriesTabs(chartProps(lines, following))).length === 0) {
            setApplied(following);
        }
    });
    return (
        <StudioPro title={timeSeriesPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Time series chart is for.</strong> It shows how values change over time: dates run
                along the horizontal axis and each line is a series of values. A Mendix developer gives it one or more
                lines, each from a list of objects with a date attribute and a value attribute, and an aggregation
                function can combine the values of objects that share a date. A range slider under the chart lets a
                person narrow the period they look at, and clicking a point can run an action. It suits trends such as
                visits, orders or readings per day; to compare amounts between categories a column chart is the usual
                choice.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <div className="proto-chart">
                <TimeSeries key={JSON.stringify({ ...applied, lines: undefined })} {...props} />
            </div>
            <ActionLog log={log} />
        </StudioPro>
    );
}
