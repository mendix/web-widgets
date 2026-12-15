import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dropdownSortTextDefaults } from "../system-texts.defaults";

describe("dropdownSortTextDefaults", () => {
    it("match the en_US system texts in DropdownSort.xml", () => {
        const xml = readFileSync(join(__dirname, "../DropdownSort.xml"), "utf-8");

        expect(dropdownSortTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
