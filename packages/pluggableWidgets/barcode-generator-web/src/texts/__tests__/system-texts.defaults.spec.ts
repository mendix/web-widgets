import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { barcodeGeneratorTextDefaults } from "../system-texts.defaults";

describe("barcodeGeneratorTextDefaults", () => {
    it("match the en_US system texts in BarcodeGenerator.xml", () => {
        const xml = readFileSync(join(__dirname, "../../BarcodeGenerator.xml"), "utf-8");

        expect(barcodeGeneratorTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
