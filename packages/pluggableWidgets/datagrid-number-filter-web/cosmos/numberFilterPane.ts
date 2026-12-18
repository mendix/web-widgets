import { type FilterSettings, parseNumber } from "./numberFilter";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/DatagridNumberFilter.editorConfig";
import filterXml from "../src/DatagridNumberFilter.xml?raw";
import type { DatagridNumberFilterPreviewProps } from "../typings/DatagridNumberFilterProps";

const definition = parseWidgetXml(filterXml);

// What Studio Pro would show for the fixtures' Data grid.
const summaries = {
    valueAttribute: "[None]",
    onChange: "Do nothing"
};

export const numberFilterPaneTitle = "Edit Number filter 'numberFilter1'";

// Properties Studio Pro shows as text, which the widget gets as a text template or an expression.
const textProperties = [
    "defaultValue",
    "placeholder",
    "screenReaderButtonCaption",
    "screenReaderInputCaption"
] as const satisfies ReadonlyArray<keyof FilterSettings>;

/**
 * The Number filter's Studio Pro tabs with these settings. The tabs, groups and properties come from
 * DatagridNumberFilter.xml, and DatagridNumberFilter.editorConfig hides them, so the pane follows the code as Studio
 * Pro does. The widget has no `check`, so every setting is allowed.
 */
export function numberFilterTabs(
    settings: FilterSettings,
    onChange?: (key: keyof FilterSettings, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<DatagridNumberFilterPreviewProps>(
        definition,
        { ...settings, attrChoice: "auto" },
        {
            summaries,
            onChange: onChange && ((key, value) => onChange(key as keyof FilterSettings, value)),
            editor: { getProperties },
            editorValues: { attrChoice: "auto", attributes: [] }
        }
    );
    const invalidDefault = settings.defaultValue.trim() !== "" && !parseNumber(settings.defaultValue);
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (property.key === "attrChoice") {
                    // A filter in a Data grid column takes the column's attribute, the Custom choice is for other hosts.
                    return { ...property, onChange: undefined };
                }
                if ((textProperties as readonly string[]).includes(property.key)) {
                    return {
                        ...property,
                        staticText: undefined,
                        value: settings[property.key as (typeof textProperties)[number]] as string,
                        onChange: onChange && (next => onChange(property.key as keyof FilterSettings, String(next))),
                        problem:
                            property.key === "defaultValue" && invalidDefault
                                ? { property: "defaultValue", severity: "error", message: "Enter a number." }
                                : undefined
                    };
                }
                return property;
            })
        }))
    }));
}
