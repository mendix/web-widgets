import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { mockTexts as mockSystemTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { list } from "@mendix/widget-plugin-test-utils";
import { GalleryContainerProps, Translations } from "../../typings/GalleryProps";
import { galleryTextDefaults } from "../model/services/system-texts.defaults";

/** Mock of the `texts` prop: the en_US system texts from Gallery.xml, with optional overrides. */
export function mockTexts(overrides?: Partial<SystemTextDefaults<Translations>>): GalleryContainerProps["texts"] {
    return mockSystemTexts(galleryTextDefaults, overrides);
}

export function mockContainerProps(): GalleryContainerProps {
    return {
        class: "gallery-test-class",
        name: "gallery_1",
        texts: mockTexts(),
        tabIndex: 0,
        datasource: list(20),
        refreshInterval: 0,
        refreshIndicator: false,
        itemSelectionMode: "clear",
        keepSelection: false,
        selectionCountPosition: "bottom",
        desktopItems: 4,
        tabletItems: 3,
        phoneItems: 2,
        pageSize: 10,
        pagination: "buttons",
        showTotalCount: false,
        showPagingButtons: "auto",
        pagingPosition: "bottom",
        showEmptyPlaceholder: "none",
        onClickTrigger: "single",
        stateStorageType: "attribute",
        storeFilters: false,
        storeSort: false,
        useCustomPagination: false,
        autoSelect: false,
        loadingType: "spinner"
    };
}
