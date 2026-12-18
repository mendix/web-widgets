import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/Accordion.editorConfig";
import accordionXml from "../src/Accordion.xml?raw";
import type {
    AccordionPreviewProps,
    ExpandBehaviorEnum,
    GroupsPreviewType,
    ShowIconEnum
} from "../typings/AccordionProps";

const definition = parseWidgetXml(accordionXml);

export const accordionPaneTitle = "Edit Accordion 'accordion1'";

export type Start = "expanded" | "collapsed";

export interface PaneSettings {
    collapsible: boolean;
    expandBehavior: ExpandBehaviorEnum;
    animate: boolean;
    showIcon: ShowIconEnum;
    animateIcon: boolean;
    /** How each group starts, in the order of the groups. */
    starts: Start[];
}

export const defaultSettings: PaneSettings = {
    collapsible: true,
    expandBehavior: "singleExpanded",
    animate: true,
    showIcon: "right",
    animateIcon: true,
    starts: ["expanded", "collapsed", "collapsed"]
};

const noWidgets = { widgetCount: 0, renderer: () => null };

/** The groups the way the editorConfig gets them. */
function previewGroups(headers: string[], starts: Start[]): GroupsPreviewType[] {
    return headers.map((header, index) => ({
        headerRenderMode: "text",
        headerText: header,
        headerHeading: "headingThree",
        headerContent: noWidgets,
        content: noWidgets,
        visible: "true",
        dynamicClass: "",
        loadContent: "always",
        initialCollapsedState: starts[index] ?? "collapsed",
        initiallyCollapsed: "true",
        collapsed: "",
        onToggleCollapsed: null
    }));
}

/**
 * The Accordion's Studio Pro tabs with the values of these settings. The tabs and properties come from
 * Accordion.xml, and Accordion.editorConfig hides them and reports problems, as it does in Studio Pro. The groups are a
 * list in a dialog there, so here they are a table with the start state of each one.
 */
export function accordionTabs(
    settings: PaneSettings,
    headers: string[],
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const values = { ...settings, groups: [], advancedMode: true };
    const tabs = tabsFromDefinition<AccordionPreviewProps>(definition, values, {
        summaries: {
            groups: `${headers.length} items`,
            icon: "(default icon)",
            expandIcon: "(default)",
            collapseIcon: "(default)"
        },
        onChange,
        editor: { getProperties: (preview, defaults) => getProperties(preview, defaults, "desktop"), check },
        editorValues: { groups: previewGroups(headers, settings.starts) } as Partial<AccordionPreviewProps>
    });
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.flatMap((property): PaneProperty[] => {
                if (property.key !== "groups") {
                    return [property];
                }
                const startAs = settings.collapsible
                    ? headers.map((header, index) =>
                          choiceProperty<Start>(
                              `start${index}`,
                              `${header}: start as`,
                              settings.starts[index],
                              [
                                  ["expanded", "Expanded"],
                                  ["collapsed", "Collapsed"]
                              ],
                              onChange && (next => onChange(`start${index}`, next))
                          )
                      )
                    : [];
                // The widget reports its problem on Expanded groups, and the start states are what causes it.
                return [
                    {
                        ...property,
                        staticText: undefined,
                        table: settings.collapsible
                            ? {
                                  columns: ["Header", "Start as"],
                                  rows: headers.map((header, index) => [header, settings.starts[index]])
                              }
                            : { columns: ["Header"], rows: headers.map(header => [header]) }
                    },
                    ...startAs
                ];
            })
        }))
    }));
}
