import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { skipLinkTextDefaults } from "../system-texts.defaults";

describe("skipLinkTextDefaults", () => {
    it("match the en_US system texts in SkipLink.xml", () => {
        const xml = readFileSync(join(__dirname, "../../SkipLink.xml"), "utf-8");

        expect(skipLinkTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
