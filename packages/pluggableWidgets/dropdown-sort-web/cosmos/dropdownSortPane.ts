import { SortTexts, sortableAttributes } from "./SortDemo";
import { PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import dropdownSortXml from "../src/DropdownSort.xml?raw";

const definition = parseWidgetXml(dropdownSortXml);

export const dropdownSortPaneTitle = "Edit Drop-down sort 'dropdownSort1'";

const textProperties = ["emptyOptionCaption", "screenReaderButtonCaption", "screenReaderInputCaption"] as const;

/**
 * The Drop-down sort's Studio Pro tabs. The tabs, groups and properties come from DropdownSort.xml. The widget has no
 * `getProperties` or `check` in its editorConfig, so every property is shown and every value is allowed.
 */
export function dropdownSortTabs(
    texts: SortTexts,
    onChange?: (key: (typeof textProperties)[number], value: string) => void
): PaneTab[] {
    const tabs = tabsFromDefinition(
        definition,
        {},
        {
            summaries: { linkedDs: "(the data source of the Gallery it is in)" }
        }
    );
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map(property => {
                const key = property.key as (typeof textProperties)[number];
                if (property.key === "attributes") {
                    return {
                        ...property,
                        staticText: undefined,
                        table: {
                            columns: ["Attribute", "Caption"],
                            rows: sortableAttributes.map(({ entityAttribute, caption }) => [entityAttribute, caption])
                        }
                    };
                }
                if (textProperties.includes(key)) {
                    return {
                        ...property,
                        staticText: undefined,
                        value: texts[key] ?? "",
                        onChange: onChange && ((next: string | number) => onChange(key, String(next)))
                    };
                }
                return property;
            })
        }))
    }));
}
