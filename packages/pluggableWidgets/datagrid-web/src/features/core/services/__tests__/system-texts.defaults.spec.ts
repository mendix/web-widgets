import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { datagridTextDefaults } from "../system-texts.defaults";

describe("datagridTextDefaults", () => {
    it("match the en_US system texts in Datagrid.xml", () => {
        const xml = readFileSync(join(__dirname, "../../../../Datagrid.xml"), "utf-8");

        expect(datagridTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
