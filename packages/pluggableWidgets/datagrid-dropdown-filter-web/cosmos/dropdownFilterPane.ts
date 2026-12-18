import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/DatagridDropdownFilter.editorConfig";
import dropdownFilterXml from "../src/DatagridDropdownFilter.xml?raw";
import type {
    DatagridDropdownFilterContainerProps,
    DatagridDropdownFilterPreviewProps
} from "../typings/DatagridDropdownFilterProps";

const definition = parseWidgetXml(dropdownFilterXml);

// What Studio Pro would show for the pages' mock entity.
const summaries = {
    linkedDs: "(data source)",
    attr: "Employee.Department",
    refEntity: "(association)",
    refOptions: "(data source)",
    valueAttribute: "(none)",
    onChange: "Do nothing"
};

export const dropdownFilterPaneTitle = "Edit Drop-down filter 'dropdownFilter1'";

/** The texts a person edits in the pane; the widget gets them as text templates and expressions. */
export const textProperties = [
    "emptyOptionCaption",
    "emptySelectionCaption",
    "filterInputPlaceholderCaption",
    "ariaLabel",
    "defaultValue"
] as const;

// The pages host the widget in a column of a Data grid 2, filtering the Department enumeration: these settings pick
// another kind of source, so they are shown but fixed.
const fixed: Record<string, string> = {
    baseType: "Attribute",
    attrChoice: "Auto",
    fetchOptionsLazy: "No"
};

/**
 * The Drop-down filter's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * DatagridDropdownFilter.xml, and its editorConfig hides and checks them, so the pane follows the code as Studio Pro
 * does.
 */
export function dropdownFilterTabs(
    props: DatagridDropdownFilterContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<DatagridDropdownFilterPreviewProps>(
        definition,
        props as unknown as Record<string, unknown>,
        {
            summaries,
            onChange,
            editor: { getProperties, check },
            editorValues: {
                attr: "Employee.Department",
                refEntity: "",
                refOptions: {},
                onChange: null,
                filterOptions: props.filterOptions.map(option => ({
                    caption: option.caption.value ?? "",
                    value: option.value.value ?? ""
                })),
                // The widget's own text properties arrive as text; the pane lists them as templates and expressions.
                emptyOptionCaption: props.emptyOptionCaption?.value ?? "",
                emptySelectionCaption: props.emptySelectionCaption?.value ?? "",
                filterInputPlaceholderCaption: props.filterInputPlaceholderCaption?.value ?? "",
                ariaLabel: props.ariaLabel?.value ?? "",
                defaultValue: props.defaultValue?.value ?? "",
                valueAttribute: ""
            }
        }
    );
    const dynamicText: Record<(typeof textProperties)[number], string | undefined> = {
        emptyOptionCaption: props.emptyOptionCaption?.value,
        emptySelectionCaption: props.emptySelectionCaption?.value,
        filterInputPlaceholderCaption: props.filterInputPlaceholderCaption?.value,
        ariaLabel: props.ariaLabel?.value,
        defaultValue: props.defaultValue?.value
    };
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (property.key in fixed) {
                    return {
                        key: property.key,
                        caption: property.caption,
                        description: property.description,
                        staticText: fixed[property.key]
                    };
                }
                if (onChange && (textProperties as readonly string[]).includes(property.key)) {
                    return {
                        ...property,
                        staticText: undefined,
                        value: dynamicText[property.key as (typeof textProperties)[number]] ?? "",
                        onChange: next => onChange(property.key, String(next))
                    };
                }
                if (property.key === "filterOptions") {
                    return {
                        ...property,
                        staticText: undefined,
                        table: {
                            columns: ["Caption", "Value"],
                            rows: props.filterOptions.map(option => [
                                option.caption.value ?? "",
                                option.value.value ?? ""
                            ])
                        }
                    };
                }
                return property;
            })
        }))
    }));
}
