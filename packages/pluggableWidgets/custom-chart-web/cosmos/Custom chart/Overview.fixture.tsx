import { ReactElement, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import CustomChart from "../../src/CustomChart";
import type { CustomChartContainerProps } from "../../typings/CustomChartProps";
import { ActionLog, chartProps, EventData, json, linesData, titledLayout, useEvents } from "../customChart";
import { customChartPaneTitle, customChartTabs } from "../customChartPane";

type Settings = Partial<CustomChartContainerProps>;

export default function Overview(): ReactElement {
    const { patch, log, eventData } = useEvents({ action: true, attribute: true });
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>(() => ({
        dataStatic: json(linesData),
        layoutStatic: json(titledLayout)
    }));
    const [applied, setApplied] = useState(settings);
    const props = chartProps({ ...applied, ...patch });
    const tabs = customChartTabs(chartProps({ ...settings, ...patch }), (key, next) => {
        const following = { ...settings, [key]: next };
        setSettings(following);
        if (errorsIn(customChartTabs(chartProps({ ...following, ...patch }))).length === 0) {
            setApplied(following);
        }
    });
    return (
        <StudioPro title={customChartPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Custom chart is for.</strong> It draws a chart from JSON written for Plotly, the
                library behind the other chart widgets. A Mendix developer gives it the data as a list of traces, the
                layout and the configuration as objects, either as fixed text or from attributes the app fills, so any
                chart Plotly can draw from JSON is possible. Clicking a point can run an action and save the point to an
                attribute. It suits charts the other chart widgets do not offer; for a plain bar, line or pie chart
                those are simpler to set up.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <div className="proto-chart">
                <CustomChart key={JSON.stringify(applied)} {...props} />
            </div>
            <ActionLog log={log} />
            <EventData value={eventData} />
        </StudioPro>
    );
}
