import type { ComponentType, ReactNode } from "react";
import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition,
    yesNoProperty
} from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/CheckboxRadioSelection.editorConfig";
import checkboxRadioXml from "../src/CheckboxRadioSelection.xml?raw";
import type {
    CheckboxRadioSelectionContainerProps,
    CheckboxRadioSelectionPreviewProps
} from "../typings/CheckboxRadioSelectionProps";

const definition = parseWidgetXml(checkboxRadioXml);

// What Studio Pro would show for the fixtures' mock entities.
const summaries = {
    attributeEnumeration: "Task.Priority",
    attributeBoolean: "Task.Accepted",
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
    optionsSourceDatabaseCustomContent: "(widgets)"
};

export const checkboxRadioPaneTitle = `Edit ${definition.name} 'optionSelector1'`;

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

const textProperties = ["noOptionsText", "ariaLabel", "groupName"] as const;
const yesNoExpressions = ["ariaRequired", "customEditabilityExpression"] as const;

const textOf = (value?: { value?: string }): string => value?.value ?? "";

/**
 * The widget's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * CheckboxRadioSelection.xml, and CheckboxRadioSelection.editorConfig hides them, so the pane follows the code as Studio
 * Pro does. The widget has no `check`, so every setting is allowed.
 */
export function checkboxRadioTabs(
    props: CheckboxRadioSelectionContainerProps,
    multi: boolean,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<CheckboxRadioSelectionPreviewProps>(
        definition,
        props as unknown as Record<string, unknown>,
        {
            summaries,
            onChange,
            editor: { getProperties },
            editorValues: {
                attributeEnumeration: "Task.Priority",
                attributeBoolean: "Task.Accepted",
                optionsSourceDatabaseDataSource: {},
                optionsSourceAssociationDataSource: {},
                optionsSourceDatabaseItemSelection: multi ? "Multi" : "Single",
                databaseAttributeString: multi ? "" : "Task.CountryCode",
                optionsSourceAssociationCustomContent: noWidgets,
                optionsSourceDatabaseCustomContent: noWidgets,
                noOptionsText: textOf(props.noOptionsText),
                groupName: textOf(props.groupName),
                ariaLabel: textOf(props.ariaLabel),
                optionsSourceStaticDataSource: props.optionsSourceStaticDataSource.map(entry => ({
                    staticDataSourceValue: String(entry.staticDataSourceValue.value),
                    staticDataSourceCustomContent: noWidgets,
                    staticDataSourceCaption: entry.staticDataSourceCaption.value ?? ""
                }))
            }
        }
    );
    const texts: Record<(typeof textProperties)[number], string> = {
        noOptionsText: textOf(props.noOptionsText),
        ariaLabel: textOf(props.ariaLabel),
        groupName: textOf(props.groupName)
    };
    const flags: Record<(typeof yesNoExpressions)[number], boolean> = {
        ariaRequired: props.ariaRequired.value === true,
        customEditabilityExpression: props.customEditabilityExpression.value === true
    };
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (onChange && (textProperties as readonly string[]).includes(property.key)) {
                    return {
                        ...property,
                        staticText: undefined,
                        value: texts[property.key as (typeof textProperties)[number]],
                        onChange: next => onChange(property.key, String(next))
                    };
                }
                if (onChange && (yesNoExpressions as readonly string[]).includes(property.key)) {
                    return {
                        ...yesNoProperty(
                            property.key,
                            property.caption,
                            flags[property.key as (typeof yesNoExpressions)[number]],
                            next => onChange(property.key, next)
                        ),
                        description: property.description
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
