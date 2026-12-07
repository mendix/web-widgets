import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { galleryTextDefaults } from "../system-texts.defaults";

describe("galleryTextDefaults", () => {
    it("match the en_US system texts in Gallery.xml", () => {
        const xml = readFileSync(join(__dirname, "../../../Gallery.xml"), "utf-8");

        expect(galleryTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
