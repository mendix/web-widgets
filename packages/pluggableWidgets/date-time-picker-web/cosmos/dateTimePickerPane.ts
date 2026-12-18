import { format } from "date-fns";
import type { Problem } from "@mendix/pluggable-widgets-tools";
import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/DateTimePicker.editorConfig";
import dateTimePickerXml from "../src/DateTimePicker.xml?raw";
import type { DateTimePickerContainerProps, DateTimePickerPreviewProps } from "../typings/DateTimePickerProps";

const definition = parseWidgetXml(dateTimePickerXml);

export const dateTimePickerPaneTitle = "Edit Date and time picker 'dateTimePicker1'";

export interface Common {
    label: string;
    editability: "default" | "never";
}

export const defaultCommon: Common = { label: "Due date", editability: "default" };

const formatProperty = {
    date: "dateFormat",
    range: "dateFormat",
    time: "timeFormat",
    datetime: "dateTimeFormat"
} as const;

/**
 * DateTimePicker.editorConfig has no `check`, and a format the date library can't read stops the widget, so the pane
 * reports it as a problem, which keeps the last working settings.
 */
function check(values: DateTimePickerPreviewProps): Problem[] {
    const property = formatProperty[values.type];
    const value = values[property];
    try {
        format(new Date(2026, 0, 5, 13, 5), value);
        return [];
    } catch {
        return [{ property, message: `"${value}" is not a date format.`, severity: "error" }];
    }
}

/**
 * The Date and time picker's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * DateTimePicker.xml, and DateTimePicker.editorConfig hides them, so the pane follows the code as Studio Pro does. Label
 * and Editability are system properties Studio Pro adds to every input widget, so a Common tab is built here.
 */
export function dateTimePickerTabs(
    props: Omit<DateTimePickerContainerProps, "dateAttribute">,
    common: Common,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const general = tabsFromDefinition<DateTimePickerPreviewProps>(
        definition,
        props as unknown as Record<string, unknown>,
        {
            summaries: {
                dateAttribute: "Task.DueDate (Date and time)",
                endDateAttribute: "Task.EndDate (Date and time)",
                customValidation: "(empty)",
                validationMessage: "(empty)",
                onChange: "Call a nanoflow: ACT_DueDateChanged",
                onEnter: "Do nothing",
                onLeave: "Do nothing"
            },
            onChange,
            editor: { getProperties, check },
            editorValues: {
                readOnly: common.editability === "never",
                dateAttribute: "Task.DueDate",
                endDateAttribute: props.type === "range" ? "Task.EndDate" : "",
                placeholder: props.placeholder?.value ?? "",
                customValidation: "",
                validationMessage: ""
            }
        }
    )
        .filter(tab => tab.groups.length > 0)
        .map(tab => ({
            ...tab,
            groups: tab.groups.map(group => ({
                ...group,
                properties: group.properties.map((property): PaneProperty => {
                    if (onChange && property.key === "placeholder") {
                        return {
                            ...property,
                            staticText: undefined,
                            value: props.placeholder?.value ?? "",
                            onChange: next => onChange("placeholder", String(next))
                        };
                    }
                    return property;
                })
            }))
        }));
    const commonTab: PaneTab = {
        caption: "Common",
        groups: [
            {
                caption: "Label",
                properties: [
                    {
                        key: "label",
                        caption: "Caption",
                        value: common.label,
                        onChange: onChange && (next => onChange("label", String(next)))
                    }
                ]
            },
            {
                caption: "Editability",
                properties: [
                    choiceProperty(
                        "editability",
                        "Editable",
                        common.editability,
                        [
                            ["default", "Default"],
                            ["never", "Never"]
                        ],
                        onChange && (next => onChange("editability", next))
                    )
                ]
            }
        ]
    };
    return [...general, commonTab];
}
