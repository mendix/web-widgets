import { PaneTab, parseWidgetXml, tabsFromDefinition } from "./StudioPro";
import { check, getProperties } from "../src/Gallery.editorConfig";
import galleryXml from "../src/Gallery.xml?raw";
import type { GalleryContainerProps, GalleryPreviewProps } from "../typings/GalleryProps";

const definition = parseWidgetXml(galleryXml);

// What Studio Pro would show for the fixtures' mock data.
const summaries = {
    datasource: "[Database] Shop.Product",
    content: "Product card",
    ariaLabelItem: "{Name}"
};

export const galleryPaneTitle = "Edit Gallery 'gallery1'";

/**
 * The Gallery's Studio Pro tabs with the values of these props. The tabs, groups and properties come from Gallery.xml,
 * and Gallery.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function galleryTabs(
    props: GalleryContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    return tabsFromDefinition<GalleryPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries,
        onChange,
        editor: { getProperties, check },
        editorValues: {
            itemSelection: props.itemSelection?.type ?? "None",
            onClick: props.onClick ? {} : null
        }
    });
}

/** Adds a proposed tab after the Behavior tab. */
export function withProposal(tabs: PaneTab[], proposal: PaneTab): PaneTab[] {
    const index = tabs.findIndex(tab => tab.caption === "Behavior") + 1;
    return [...tabs.slice(0, index), { ...proposal, proposal: true }, ...tabs.slice(index)];
}
