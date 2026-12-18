import { documentKinds, SampleKey } from "./samples";
import type { Dimensions } from "./useDocumentViewer";
import { choiceProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/DocumentViewer.editorConfig";
import documentViewerXml from "../src/DocumentViewer.xml?raw";
import type { DocumentViewerPreviewProps } from "../typings/DocumentViewerProps";

const definition = parseWidgetXml(documentViewerXml);

export const documentViewerPaneTitle = "Edit Document Viewer 'documentViewer1'";

/**
 * The Document Viewer's Studio Pro tabs. The tabs, groups and properties come from DocumentViewer.xml, and
 * DocumentViewer.editorConfig hides them, so the pane follows the code as Studio Pro does. The widget has no `check`.
 * The Document property is a file attribute in Studio Pro; here it chooses which sample file the attribute holds.
 */
export function documentViewerTabs(
    dimensions: Dimensions,
    kind: SampleKey,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    return tabsFromDefinition<DocumentViewerPreviewProps>(
        definition,
        dimensions as unknown as Record<string, unknown>,
        {
            summaries: { pdfjsWorkerUrl: "(empty)" },
            onChange,
            editor: { getProperties },
            editorValues: { readOnly: false }
        }
    )
        .filter(tab => tab.groups.length > 0)
        .map(tab => ({
            ...tab,
            groups: tab.groups.map(group => ({
                ...group,
                properties: group.properties.map(property =>
                    property.key === "file"
                        ? {
                              ...choiceProperty<SampleKey>(
                                  "file",
                                  property.caption,
                                  kind,
                                  documentKinds,
                                  onChange && (next => onChange("file", next))
                              ),
                              description: property.description
                          }
                        : property
                )
            }))
        }));
}
