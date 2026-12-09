import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { numberFilterTextDefaults } from "../system-texts.defaults";

describe("numberFilterTextDefaults", () => {
    it("match the en_US system texts in DatagridNumberFilter.xml", () => {
        const xml = readFileSync(join(__dirname, "../DatagridNumberFilter.xml"), "utf-8");

        expect(numberFilterTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
