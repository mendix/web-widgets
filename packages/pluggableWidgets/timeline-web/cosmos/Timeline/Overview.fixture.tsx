import { ReactElement, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import Timeline from "../../src/Timeline";
import { ActionLog } from "../Demo";
import { undatedEvents, events } from "../events";
import { defaultSettings, PaneSettings, timelinePaneTitle, timelineTabs } from "../timelinePane";
import { useTimeline } from "../useTimeline";

const allEvents = [...events, ...undatedEvents];

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const [applied, setApplied] = useState(settings);
    const { props, log } = useTimeline({
        events: allEvents,
        custom: applied.customVisualization,
        groupEvents: applied.groupEvents,
        groupByKey: applied.groupByKey,
        groupByDayOptions: applied.groupByDayOptions,
        groupByMonthOptions: applied.groupByMonthOptions,
        ungroupedEventsPosition: applied.ungroupedEventsPosition,
        icon: applied.icon === "glyph" ? { type: "glyph", iconClass: "glyphicon-ok" } : undefined,
        action: applied.onClick === "microflow" ? "run" : "none"
    });
    const tabs = timelineTabs(settings, (key, value) => {
        const next = { ...settings, [key]: value };
        setSettings(next);
        if (errorsIn(timelineTabs(next)).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={timelinePaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Timeline is for.</strong> It shows the events of a list one under the other, joined by
                a line, such as the history of a ticket, an order or a case. A Mendix developer binds it to a list and
                gives each event a title, a description and a time, or designs the parts of an event with widgets in the
                custom timeline. The events can be grouped under a header by day, month or year of a date attribute, and
                an event can run an action when someone clicks it.
            </p>
            <div className="timeline-demo">
                <Timeline {...props} />
                {applied.onClick === "microflow" && <ActionLog log={log} />}
            </div>
        </StudioPro>
    );
}
