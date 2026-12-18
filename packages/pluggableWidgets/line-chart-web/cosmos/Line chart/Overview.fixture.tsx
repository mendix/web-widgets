import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { LineChart } from "../../src/LineChart";
import type { LineChartContainerProps } from "../../typings/LineChartProps";
import { ActionLog, chartProps, describe, readingsOf, staticLine, useActionLog } from "../lineChart";
import { lineChartPaneTitle, lineChartTabs, textSettings } from "../lineChartPane";

type Settings = Partial<LineChartContainerProps>;

export default function Overview(): ReactElement {
    const [log, add] = useActionLog();
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        xAxisLabel: dynamic.available("Month"),
        yAxisLabel: dynamic.available("Sales")
    });
    const [applied, setApplied] = useState(settings);
    const [lines] = useState(() => {
        const onClick = (row: Parameters<typeof describe>[0]): void => add(`Clicked ${describe(row)}`);
        return [
            staticLine("North", readingsOf("North"), { lineStyle: "lineWithMarkers", onClick }),
            staticLine("South", readingsOf("South"), { lineStyle: "lineWithMarkers", onClick })
        ];
    });
    const props = chartProps(lines, applied);
    const tabs = lineChartTabs({ ...props, ...settings }, (key, next) => {
        const converted = textSettings.includes(key) ? dynamic.available(String(next)) : next;
        const following = { ...settings, [key]: converted };
        setSettings(following);
        if (errorsIn(lineChartTabs(chartProps(lines, following))).length === 0) {
            setApplied(following);
        }
    });
    return (
        <StudioPro title={lineChartPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Line chart is for.</strong> It shows how a value changes along an axis, usually time,
                with one line per series. A Mendix developer gives it one or more lines, each from a list of objects: an
                attribute for the X axis (a date, a number or a text) and one for the value, and the widget can add up
                the values of objects that share the same X. Lines can be straight or curved, with or without markers,
                and clicking a point can run an action. It suits a trend over time; to compare a few categories a bar
                chart is the usual choice.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <div className="proto-chart">
                <LineChart key={JSON.stringify({ ...applied, lines: undefined })} {...props} />
            </div>
            <ActionLog log={log} />
        </StudioPro>
    );
}
