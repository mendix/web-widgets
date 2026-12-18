import { choiceProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/Timeline.editorConfig";
import timelineXml from "../src/Timeline.xml?raw";
import type {
    GroupByDayOptionsEnum,
    GroupByKeyEnum,
    GroupByMonthOptionsEnum,
    TimelinePreviewProps,
    UngroupedEventsPositionEnum
} from "../typings/TimelineProps";

const definition = parseWidgetXml(timelineXml);

export const timelinePaneTitle = "Edit Timeline 'timeline1'";

export interface PaneSettings {
    customVisualization: boolean;
    groupEvents: boolean;
    groupByKey: GroupByKeyEnum;
    groupByDayOptions: GroupByDayOptionsEnum;
    groupByMonthOptions: GroupByMonthOptionsEnum;
    ungroupedEventsPosition: UngroupedEventsPositionEnum;
    icon: "circle" | "glyph";
    onClick: "nothing" | "microflow";
}

export const defaultSettings: PaneSettings = {
    customVisualization: false,
    groupEvents: true,
    groupByKey: "day",
    groupByDayOptions: "dayName",
    groupByMonthOptions: "month",
    ungroupedEventsPosition: "end",
    icon: "circle",
    onClick: "nothing"
};

const noWidgets = { widgetCount: 0, renderer: () => null };

/**
 * The Timeline's Studio Pro tabs with the values of these settings. The tabs and properties come from Timeline.xml, and
 * Timeline.editorConfig hides them and reports problems, as it does in Studio Pro. The data source, the text templates
 * and the Group attribute are bound to the sample ticket history, so they only show what they are bound to.
 */
export function timelineTabs(
    settings: PaneSettings,
    onChange?: (key: keyof PaneSettings, value: string | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<TimelinePreviewProps>(
        definition,
        { ...settings },
        {
            summaries: {
                data: "Ticket events",
                title: "{Title}",
                description: "{Description}",
                timeIndication: "{Time}",
                groupAttribute: "Date",
                icon: settings.icon === "glyph" ? "Glyphicon: ok" : "(default circle)"
            },
            onChange:
                onChange &&
                ((key, value) =>
                    onChange(key as keyof PaneSettings, typeof value === "number" ? String(value) : value)),
            editor: { getProperties, check },
            editorValues: {
                title: "{Title}",
                groupAttribute: "Date",
                customIcon: noWidgets,
                customGroupHeader: noWidgets,
                customTitle: noWidgets,
                customEventDateTime: noWidgets,
                customDescription: noWidgets
            }
        }
    );
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map(property => {
                if (property.key === "icon") {
                    return choiceProperty(
                        "icon",
                        property.caption,
                        settings.icon,
                        [
                            ["circle", "(default circle)"],
                            ["glyph", "Glyphicon: ok"]
                        ],
                        onChange && (next => onChange("icon", next))
                    );
                }
                if (property.key === "onClick") {
                    return choiceProperty(
                        "onClick",
                        property.caption,
                        settings.onClick,
                        [
                            ["nothing", "Do nothing"],
                            ["microflow", "Call a microflow"]
                        ],
                        onChange && (next => onChange("onClick", next))
                    );
                }
                return property;
            })
        }))
    }));
}
