import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { optionSelectorTextDefaults } from "../system-texts.defaults";

describe("optionSelectorTextDefaults", () => {
    it("match the en_US system texts in CheckboxRadioSelection.xml", () => {
        const xml = readFileSync(join(__dirname, "../../CheckboxRadioSelection.xml"), "utf-8");

        expect(optionSelectorTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
