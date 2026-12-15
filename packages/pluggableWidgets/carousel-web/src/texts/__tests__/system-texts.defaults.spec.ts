import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { carouselTextDefaults } from "../system-texts.defaults";

describe("carouselTextDefaults", () => {
    it("match the en_US system texts in Carousel.xml", () => {
        const xml = readFileSync(join(__dirname, "../../Carousel.xml"), "utf-8");

        expect(carouselTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
