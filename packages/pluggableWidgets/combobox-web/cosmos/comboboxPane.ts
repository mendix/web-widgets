import type { ComponentType, ReactNode } from "react";
import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/Combobox.editorConfig";
import comboboxXml from "../src/Combobox.xml?raw";
import type { ComboboxContainerProps, ComboboxPreviewProps } from "../typings/ComboboxProps";

const definition = parseWidgetXml(comboboxXml);

// What Studio Pro would show for the fixtures' mock entities.
const summaries = {
    attributeEnumeration: "Task.Priority",
    attributeBoolean: "Task.IsActive",
    optionsSourceDatabaseDataSource: "[Database] Directory.Country",
    optionsSourceAssociationDataSource: "[Database] Directory.Country",
    optionsSourceAssociationCaptionAttribute: "Country.Name",
    optionsSourceDatabaseCaptionAttribute: "Country.Name",
    optionsSourceAssociationCaptionExpression: "$currentObject/Name",
    optionsSourceDatabaseCaptionExpression: "$currentObject/Name",
    optionsSourceDatabaseValueAttribute: "Country.Code",
    databaseAttributeString: "Task.CountryCode",
    staticAttribute: "Task.Language",
    optionsSourceAssociationCustomContent: "(widgets)",
    optionsSourceDatabaseCustomContent: "(widgets)",
    menuFooterContent: "(widgets)"
};

export const comboboxPaneTitle = "Edit Combo box 'comboBox1'";

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

const textProperties = ["emptyOptionText", "noOptionsText", "selectAllButtonCaption"] as const;

/**
 * The Combo box's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * Combobox.xml, and Combobox.editorConfig hides them, so the pane follows the code as Studio Pro does. The widget has no
 * `check`, so every setting is allowed.
 */
export function comboboxTabs(
    props: ComboboxContainerProps,
    multi: boolean,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<ComboboxPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries,
        onChange,
        editor: { getProperties },
        editorValues: {
            attributeEnumeration: "Task.Priority",
            attributeBoolean: "Task.IsActive",
            optionsSourceDatabaseDataSource: {},
            optionsSourceAssociationDataSource: {},
            optionsSourceDatabaseItemSelection: multi ? "Multi" : "Single",
            databaseAttributeString: multi ? "" : "Task.CountryCode",
            optionsSourceAssociationCustomContent: noWidgets,
            optionsSourceDatabaseCustomContent: noWidgets,
            menuFooterContent: noWidgets,
            optionsSourceStaticDataSource: props.optionsSourceStaticDataSource.map(entry => ({
                staticDataSourceValue: String(entry.staticDataSourceValue.value),
                staticDataSourceCustomContent: noWidgets,
                staticDataSourceCaption: entry.staticDataSourceCaption.value ?? ""
            }))
        }
    });
    const dynamicText: Record<(typeof textProperties)[number], string | undefined> = {
        emptyOptionText: props.emptyOptionText?.value,
        noOptionsText: props.noOptionsText?.value,
        selectAllButtonCaption: props.selectAllButtonCaption.value
    };
    return tabs.map(tab => ({
        ...tab,
        // These settings only apply to a reference set (or a multi database list), so Studio Pro has nothing to set here.
        groups: tab.groups
            .filter(group => multi || !group.caption.startsWith("Multiple-selection"))
            .map(group => ({
                ...group,
                properties: group.properties.map((property): PaneProperty => {
                    if (onChange && (textProperties as readonly string[]).includes(property.key)) {
                        return {
                            ...property,
                            staticText: undefined,
                            value: dynamicText[property.key as (typeof textProperties)[number]] ?? "",
                            onChange: next => onChange(property.key, String(next))
                        };
                    }
                    if (onChange && property.key === "attributeAssociation") {
                        return {
                            ...choiceProperty<"single" | "multi">(
                                "attributeAssociation",
                                property.caption,
                                multi ? "multi" : "single",
                                [
                                    ["single", "Task_Country (reference)"],
                                    ["multi", "Task_Countries (reference set)"]
                                ],
                                next => onChange("multi", next === "multi")
                            ),
                            description: property.description
                        };
                    }
                    if (onChange && property.key === "optionsSourceDatabaseItemSelection") {
                        return {
                            ...choiceProperty<"single" | "multi">(
                                "optionsSourceDatabaseItemSelection",
                                property.caption,
                                multi ? "multi" : "single",
                                [
                                    ["single", "Single"],
                                    ["multi", "Multi"]
                                ],
                                next => onChange("multi", next === "multi")
                            ),
                            description: property.description
                        };
                    }
                    return property;
                })
            }))
    }));
}
