import type { AttributeSetup, EventSetup } from "./useHtmlElement";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/HTMLElement.editorConfig";
import htmlElementXml from "../src/HTMLElement.xml?raw";
import type {
    AttributesPreviewType,
    EventsPreviewType,
    HTMLElementPreviewProps,
    TagContentModeEnum,
    TagNameEnum
} from "../typings/HTMLElementProps";

const definition = parseWidgetXml(htmlElementXml);

export const htmlElementPaneTitle = "Edit HTML Element 'htmlElement1'";

export interface PaneSettings {
    tagName: TagNameEnum;
    tagNameCustom: string;
    repeat: boolean;
    mode: TagContentModeEnum;
    html: string;
    sanitization: string;
}

export const defaultSettings: PaneSettings = {
    tagName: "a",
    tagNameCustom: "",
    repeat: false,
    mode: "container",
    html: "<strong>Open</strong> the documentation",
    sanitization: ""
};

const noWidgets = { widgetCount: 0, renderer: () => null };

const valueOf = (attribute: AttributeSetup): string =>
    typeof attribute.value === "string" ? attribute.value : "(each)";

/**
 * The HTML Element's Studio Pro tabs with the values of these settings. The tabs and properties come from
 * HTMLElement.xml, and HTMLElement.editorConfig hides them and reports problems, as it does in Studio Pro. The
 * attributes and events are lists in a dialog there, so here they are tables.
 */
export function htmlElementTabs(
    settings: PaneSettings,
    attributes: AttributeSetup[],
    events: EventSetup[],
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const attributesPreview: AttributesPreviewType[] = attributes.map(attribute => ({
        attributeName: attribute.name,
        attributeValueType: attribute.type ?? "expression",
        attributeValueTemplate: valueOf(attribute),
        attributeValueExpression: valueOf(attribute),
        attributeValueTemplateRepeat: valueOf(attribute),
        attributeValueExpressionRepeat: valueOf(attribute)
    }));
    const eventsPreview: EventsPreviewType[] = events.map(event => ({
        eventName: event.name,
        eventAction: {},
        eventActionRepeat: {},
        eventStopPropagation: event.stopPropagation ?? false,
        eventPreventDefault: event.preventDefault ?? false
    }));
    const tabs = tabsFromDefinition<HTMLElementPreviewProps>(
        definition,
        {
            tagName: settings.tagName,
            tagNameCustom: settings.tagNameCustom,
            tagUseRepeat: settings.repeat,
            tagContentMode: settings.mode,
            sanitizationConfigFull: settings.sanitization
        },
        {
            onChange: onChange && ((key, value) => onChange(key, value)),
            editor: { getProperties, check },
            editorValues: {
                tagContentHTML: settings.html,
                tagContentRepeatHTML: settings.html,
                tagContentContainer: noWidgets,
                tagContentRepeatContainer: noWidgets,
                tagContentRepeatDataSource: null,
                attributes: attributesPreview,
                events: eventsPreview
            }
        }
    );
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                switch (property.key) {
                    case "tagContentHTML":
                    case "tagContentRepeatHTML":
                        return {
                            ...property,
                            staticText: undefined,
                            value: settings.html,
                            onChange: onChange && (next => onChange("html", String(next)))
                        };
                    case "attributes":
                        return {
                            ...property,
                            staticText: undefined,
                            table: {
                                columns: ["Name", "Value based on", "Value"],
                                rows: attributes.map(attribute => [
                                    attribute.name,
                                    attribute.type === "template" ? "Text template" : "Expression",
                                    valueOf(attribute)
                                ])
                            }
                        };
                    case "events":
                        return {
                            ...property,
                            staticText: undefined,
                            table: {
                                columns: ["Name", "Action", "Stop propagation", "Prevent default"],
                                rows: events.map(event => [
                                    event.name,
                                    event.action === "none" ? "Do nothing" : "Call an action",
                                    event.stopPropagation ? "Yes" : "No",
                                    event.preventDefault ? "Yes" : "No"
                                ])
                            }
                        };
                    default:
                        return property;
                }
            })
        }))
    }));
}
