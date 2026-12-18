import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { BubbleChart } from "../../src/BubbleChart";
import type { BubbleChartContainerProps } from "../../typings/BubbleChartProps";
import { ActionLog, chartProps, companiesIn, describe, staticLine, useActionLog } from "../bubbleChart";
import { bubbleChartPaneTitle, bubbleChartTabs, textSettings } from "../bubbleChartPane";

type Settings = Partial<BubbleChartContainerProps>;

export default function Overview(): ReactElement {
    const [log, add] = useActionLog();
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        xAxisLabel: dynamic.available("Revenue (millions)"),
        yAxisLabel: dynamic.available("Profit margin (%)")
    });
    const [applied, setApplied] = useState(settings);
    const [lines] = useState(() => [
        staticLine("Europe", companiesIn("Europe"), { onClick: row => add(`Clicked ${describe(row)}`) }),
        staticLine("Asia", companiesIn("Asia"), { onClick: row => add(`Clicked ${describe(row)}`) })
    ]);
    const props = chartProps(lines, applied);
    const tabs = bubbleChartTabs({ ...props, ...settings }, (key, next) => {
        const converted = textSettings.includes(key) ? dynamic.available(String(next)) : next;
        const following = { ...settings, [key]: converted };
        setSettings(following);
        if (errorsIn(bubbleChartTabs(chartProps(lines, following))).length === 0) {
            setApplied(following);
        }
    });
    return (
        <StudioPro title={bubbleChartPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Bubble chart is for.</strong> It shows three values for each object at once: where it
                sits on the X and Y axes, and how big its bubble is. A Mendix developer gives it one or more lines, each
                from a list of objects with an attribute for X, one for Y and one for the size. A line can have its own
                list, or one list can be split into lines by an attribute. Clicking a bubble can run an action. It suits
                comparing a few dozen objects on two measures while a third decides the weight, such as revenue and
                margin sized by headcount.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <div className="proto-chart">
                <BubbleChart key={JSON.stringify({ ...applied, lines: undefined })} {...props} />
            </div>
            <ActionLog log={log} />
        </StudioPro>
    );
}
