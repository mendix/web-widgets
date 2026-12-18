import type { CarouselSettings } from "./useCarousel";
import { PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/Carousel.editorConfig";
import carouselXml from "../src/Carousel.xml?raw";
import type { CarouselPreviewProps } from "../typings/CarouselProps";

const definition = parseWidgetXml(carouselXml);

export const carouselPaneTitle = "Edit Carousel 'carousel1'";

export const defaultSettings: Required<CarouselSettings> = {
    showPagination: true,
    navigation: true,
    autoplay: false,
    delay: 1000,
    loop: true,
    slidesPerView: 1,
    slidesPerGroup: 1,
    animation: true
};

/**
 * The Carousel's Studio Pro tabs with the values of these settings. The tabs and properties come from Carousel.xml, and
 * Carousel.editorConfig hides Delay until Auto play is on and Animation once more than one slide is shown, as it does in
 * Studio Pro. The widget has no `check`, so every value is allowed.
 */
export function carouselTabs(
    settings: Required<CarouselSettings>,
    onChange?: (key: keyof CarouselSettings, value: string | number | boolean) => void
): PaneTab[] {
    return tabsFromDefinition<CarouselPreviewProps>(definition, settings, {
        summaries: { dataSource: "Place (database)", content: "(widgets)", onClickAction: "Do nothing" },
        onChange: onChange && ((key, value) => onChange(key as keyof CarouselSettings, value)),
        editor: { getProperties: (preview, defaults) => getProperties(preview, defaults, "desktop") }
    });
}
