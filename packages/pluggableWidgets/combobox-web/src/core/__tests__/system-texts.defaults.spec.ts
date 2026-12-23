import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { comboboxTextDefaults } from "../system-texts.defaults";

describe("comboboxTextDefaults", () => {
    it("match the en_US system texts in Combobox.xml", () => {
        const xml = readFileSync(join(__dirname, "../../Combobox.xml"), "utf-8");

        expect(comboboxTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
