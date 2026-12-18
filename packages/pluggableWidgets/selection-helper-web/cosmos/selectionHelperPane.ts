import { PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/SelectionHelper.editorConfig";
import selectionHelperXml from "../src/SelectionHelper.xml?raw";
import type { SelectionHelperContainerProps, SelectionHelperPreviewProps } from "../typings/SelectionHelperProps";

const definition = parseWidgetXml(selectionHelperXml);

// What Studio Pro shows for properties that hold widgets.
const summaries = {
    customAllSelected: "(widgets)",
    customSomeSelected: "(widgets)",
    customNoneSelected: "(widgets)"
};

export const selectionHelperPaneTitle = "Edit Selection helper 'selectionHelper1'";

/**
 * The Selection helper's Studio Pro tabs with the values of these props. The properties come from
 * SelectionHelper.xml, and SelectionHelper.editorConfig hides the ones that don't apply to the chosen style, so the
 * pane follows the code as Studio Pro does. The caption is shown as the text a developer types.
 */
export function selectionHelperTabs(
    props: SelectionHelperContainerProps,
    caption: string,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    return tabsFromDefinition<SelectionHelperPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries,
        onChange,
        editor: { getProperties },
        editorValues: { checkboxCaption: caption }
    })
        .filter(tab => tab.groups.length > 0)
        .map(tab => ({
            ...tab,
            groups: tab.groups.map(group => ({
                ...group,
                properties: group.properties.map(property =>
                    onChange && property.key === "checkboxCaption"
                        ? {
                              ...property,
                              staticText: undefined,
                              value: caption,
                              onChange: (next: string | number | boolean) => onChange("checkboxCaption", String(next))
                          }
                        : property
                )
            }))
        }));
}
