import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { textFilterTextDefaults } from "../system-texts.defaults";

describe("textFilterTextDefaults", () => {
    it("match the en_US system texts in DatagridTextFilter.xml", () => {
        const xml = readFileSync(join(__dirname, "../DatagridTextFilter.xml"), "utf-8");

        expect(textFilterTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
