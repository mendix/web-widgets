import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/DatagridDateFilter.editorConfig";
import dateFilterXml from "../src/DatagridDateFilter.xml?raw";
import type {
    DatagridDateFilterContainerProps,
    DatagridDateFilterPreviewProps
} from "../typings/DatagridDateFilterProps";

const definition = parseWidgetXml(dateFilterXml);

// What Studio Pro would show for the fixtures' data.
const summaries = {
    linkedDs: "(data source)",
    attributes: "(none)",
    valueAttribute: "[None]",
    startDateAttribute: "[None]",
    endDateAttribute: "[None]",
    onChange: "Do nothing"
};

export const dateFilterPaneTitle = "Edit Date filter 'dateFilter1'";

/** The expressions a developer would type for a default date, in the pane as a choice. */
export type DatePreset = "none" | "y2019" | "y2021" | "y2023";

export const presets: Record<DatePreset, { caption: string; date: Date | undefined }> = {
    none: { caption: "(empty)", date: undefined },
    y2019: { caption: "dateTime(2019, 1, 1)", date: new Date(2019, 0, 1) },
    y2021: { caption: "dateTime(2021, 6, 1)", date: new Date(2021, 5, 1) },
    y2023: { caption: "dateTime(2023, 1, 1)", date: new Date(2023, 0, 1) }
};

export interface ChosenDates {
    defaultValue: DatePreset;
    defaultStartDate: DatePreset;
    defaultEndDate: DatePreset;
}

export const dateKeys = ["defaultValue", "defaultStartDate", "defaultEndDate"] as const;

/** Properties that take text, which the pane lets a person type to see the widget react. */
export const textKeys = [
    "placeholder",
    "screenReaderButtonCaption",
    "screenReaderCalendarCaption",
    "screenReaderInputCaption"
] as const;

/**
 * The Date filter's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * DatagridDateFilter.xml, and DatagridDateFilter.editorConfig hides them, so the pane follows the code as Studio Pro
 * does. The filter has no `check`, so every setting is allowed.
 */
export function dateFilterTabs(
    props: DatagridDateFilterContainerProps,
    chosen: ChosenDates,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<DatagridDateFilterPreviewProps>(
        definition,
        props as unknown as Record<string, unknown>,
        { summaries, onChange, editor: { getProperties }, editorValues: { attributes: [] } }
    );
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (property.key === "attrChoice") {
                    // In a column the grid gives the filter its attribute. The other mode is shown in a Gallery.
                    return {
                        ...property,
                        options: undefined,
                        value: undefined,
                        onChange: undefined,
                        staticText: "Auto (the attribute of the column)"
                    };
                }
                if (onChange && (dateKeys as readonly string[]).includes(property.key)) {
                    const key = property.key as (typeof dateKeys)[number];
                    return {
                        ...choiceProperty<DatePreset>(
                            key,
                            property.caption,
                            chosen[key],
                            (Object.keys(presets) as DatePreset[]).map(preset => [preset, presets[preset].caption]),
                            next => onChange(key, next)
                        ),
                        description: property.description
                    };
                }
                if (onChange && (textKeys as readonly string[]).includes(property.key)) {
                    const key = property.key as (typeof textKeys)[number];
                    return {
                        ...property,
                        staticText: undefined,
                        value: props[key]?.value ?? "",
                        onChange: next => onChange(key, String(next))
                    };
                }
                return property;
            })
        }))
    }));
}
