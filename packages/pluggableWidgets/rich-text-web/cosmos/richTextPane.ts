import { PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/RichText.editorConfig";
import richTextXml from "../src/RichText.xml?raw";
import type { RichTextContainerProps, RichTextPreviewProps } from "../typings/RichTextProps";

const definition = parseWidgetXml(richTextXml);

// What Studio Pro would show for the fixtures' data.
const summaries = {
    stringAttribute: "Article.Body (Unlimited string)",
    imageSource: "(empty)",
    imageSourceContent: "(empty)"
};

export const richTextPaneTitle = "Edit Rich text 'richText1'";

/**
 * The Rich text widget's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * RichText.xml, and RichText.editorConfig hides them, so the pane follows the code as Studio Pro does.
 */
export function richTextTabs(
    props: RichTextContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    return tabsFromDefinition<RichTextPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries,
        onChange,
        editor: { getProperties },
        editorValues: { readOnly: false }
        // Studio Pro doesn't show a tab whose properties are all hidden.
    }).filter(tab => tab.groups.length > 0);
}
