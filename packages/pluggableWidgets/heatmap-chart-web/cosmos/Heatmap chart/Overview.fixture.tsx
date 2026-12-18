import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { HeatMap } from "../../src/HeatMap";
import type { HeatMapContainerProps } from "../../typings/HeatMapProps";
import { ActionLog, chartProps, describe, tickets, useActionLog } from "../heatmap";
import { heatMapPaneTitle, heatMapTabs, textSettings } from "../heatmapChartPane";

type Settings = Partial<HeatMapContainerProps>;

export default function Overview(): ReactElement {
    const [log, add] = useActionLog();
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        showScale: true,
        xAxisLabel: dynamic.available("Weekday"),
        yAxisLabel: dynamic.available("Team")
    });
    const [applied, setApplied] = useState(settings);
    const [base] = useState(() =>
        chartProps(tickets, { tooltip: describe, onClick: row => add(`Clicked ${describe(row)}`) })
    );
    const props = { ...base, ...applied };
    const tabs = heatMapTabs({ ...base, ...settings }, (key, next) => {
        const converted = textSettings.includes(key) ? dynamic.available(String(next)) : next;
        const following = { ...settings, [key]: converted };
        setSettings(following);
        if (errorsIn(heatMapTabs({ ...base, ...following })).length === 0) {
            setApplied(following);
        }
    });
    return (
        <StudioPro title={heatMapPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Heatmap chart is for.</strong> It shows how a number varies across two categories, as a
                grid of colored cells. A Mendix developer gives it one list of objects: an attribute for the column (X),
                one for the row (Y) and one for the number, and the widget colors each cell by its number. Here the
                number is the support tickets of a team on a weekday. Hovering a cell can show a text, and clicking it
                can run an action. It suits spotting where the high and low values are in a table of numbers; for one
                category against time a line chart is the usual choice.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <div className="proto-chart">
                <HeatMap key={JSON.stringify({ ...applied })} {...props} />
            </div>
            <ActionLog log={log} />
        </StudioPro>
    );
}
