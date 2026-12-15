import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../typings/CarouselProps";

/** The en_US system texts declared in Carousel.xml. */
export const carouselTextDefaults: SystemTextDefaults<Translations> = {
    paginationBulletMessage: "Go to slide {1}",
    prevSlideMessage: "Previous slide",
    nextSlideMessage: "Next slide",
    firstSlideMessage: "This is the first slide",
    lastSlideMessage: "This is the last slide"
};
