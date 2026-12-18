import { PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import markdownXml from "../src/Markdown.xml?raw";
import type { MarkdownPreviewProps } from "../typings/MarkdownProps";

const definition = parseWidgetXml(markdownXml);

export const markdownPaneTitle = "Edit Markdown viewer 'markdown1'";

/**
 * The Markdown viewer's Studio Pro tabs, from Markdown.xml. Its only setting is the attribute, and Label and
 * Visibility are system properties that Studio Pro adds, so the pane shows the one row. The widget's editorConfig
 * has no `getProperties` or `check`.
 */
export function markdownTabs(): PaneTab[] {
    return tabsFromDefinition<MarkdownPreviewProps>(
        definition,
        {},
        { summaries: { stringAttribute: "Task.Description (String)" } }
    )
        .map(tab => ({ ...tab, groups: tab.groups.filter(group => group.properties.length > 0) }))
        .filter(tab => tab.groups.length > 0);
}
