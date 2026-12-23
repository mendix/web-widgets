import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { calendarTextDefaults } from "../system-texts.defaults";

describe("calendarTextDefaults", () => {
    it("match the en_US system texts in Calendar.xml", () => {
        const xml = readFileSync(join(__dirname, "../../Calendar.xml"), "utf-8");

        expect(calendarTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
