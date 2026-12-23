import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { colorPickerTextDefaults } from "../system-texts.defaults";

describe("colorPickerTextDefaults", () => {
    it("match the en_US system texts in ColorPicker.xml", () => {
        const xml = readFileSync(join(__dirname, "../../ColorPicker.xml"), "utf-8");

        expect(colorPickerTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
