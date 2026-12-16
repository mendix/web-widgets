import { paginationTextDefaults } from "@mendix/widget-plugin-grid/components/Pagination";
import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../../typings/GalleryProps";

/** The en_US system texts declared in Gallery.xml. */
export const galleryTextDefaults: SystemTextDefaults<Translations> = {
    filterSectionTitle: "Filters",
    emptyMessageTitle: "No items",
    ariaLabelListBox: "Gallery",
    selectedCountTemplateSingular: "{1} item selected",
    selectedCountTemplatePlural: "{1} items selected",
    clearSelectionButtonLabel: "Clear selection",
    loadMoreButtonCaption: "Load More",
    ...paginationTextDefaults
};
