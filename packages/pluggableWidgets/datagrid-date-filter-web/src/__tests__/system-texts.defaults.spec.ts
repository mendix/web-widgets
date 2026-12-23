import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dateFilterTextDefaults } from "../system-texts.defaults";

describe("dateFilterTextDefaults", () => {
    it("match the en_US system texts in DatagridDateFilter.xml", () => {
        const xml = readFileSync(join(__dirname, "../DatagridDateFilter.xml"), "utf-8");

        expect(dateFilterTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
