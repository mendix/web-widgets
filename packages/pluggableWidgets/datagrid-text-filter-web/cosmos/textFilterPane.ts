import { textFilterTexts } from "./useTextFilter";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/DatagridTextFilter.editorConfig";
import textFilterXml from "../src/DatagridTextFilter.xml?raw";
import type {
    DatagridTextFilterContainerProps,
    DatagridTextFilterPreviewProps
} from "../typings/DatagridTextFilterProps";

const definition = parseWidgetXml(textFilterXml);

// What Studio Pro would show for the fixtures' mock entity.
const summaries = {
    attributes: "",
    valueAttribute: "(none)",
    onChange: "(none)"
};

export const textFilterPaneTitle = "Edit Text filter 'textFilter1'";

/**
 * The Text filter's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * DatagridTextFilter.xml, and DatagridTextFilter.editorConfig hides them, so the pane follows the code as Studio Pro
 * does. The widget has no `check`, so every setting is allowed, except that a filter in a column of a Data grid takes
 * the column's attribute.
 */
export function textFilterTabs(
    props: DatagridTextFilterContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void,
    host: "column" | "list" = "column"
): PaneTab[] {
    const tabs = tabsFromDefinition<DatagridTextFilterPreviewProps>(
        definition,
        props as unknown as Record<string, unknown>,
        { summaries, onChange, editor: { getProperties }, editorValues: { attributes: [] } }
    );
    const texts: Record<string, string | undefined> = {
        defaultValue: props.defaultValue?.value,
        placeholder: props.placeholder?.value,
        screenReaderButtonCaption: props.screenReaderButtonCaption?.value,
        screenReaderInputCaption: props.screenReaderInputCaption?.value
    };
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (onChange && (textFilterTexts as readonly string[]).includes(property.key)) {
                    return {
                        ...property,
                        staticText: undefined,
                        value: texts[property.key] ?? "",
                        onChange: next => onChange(property.key, String(next))
                    };
                }
                if (host === "column" && property.key === "attrChoice" && props.attrChoice === "linked") {
                    return {
                        ...property,
                        problem: {
                            property: "attrChoice",
                            severity: "error",
                            message:
                                "A filter in the Filter placeholder of a column takes that column's attribute. Custom attributes are for a filter placed in the filters of a Gallery."
                        }
                    };
                }
                return property;
            })
        }))
    }));
}
