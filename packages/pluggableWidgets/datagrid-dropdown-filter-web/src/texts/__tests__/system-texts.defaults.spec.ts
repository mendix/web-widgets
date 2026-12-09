import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dropdownFilterTextDefaults } from "../system-texts.defaults";

describe("dropdownFilterTextDefaults", () => {
    it("match the en_US system texts in DatagridDropdownFilter.xml", () => {
        const xml = readFileSync(join(__dirname, "../../DatagridDropdownFilter.xml"), "utf-8");

        expect(dropdownFilterTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
