import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { signatureTextDefaults } from "../system-texts.defaults";

describe("signatureTextDefaults", () => {
    it("match the en_US system texts in Signature.xml", () => {
        const xml = readFileSync(join(__dirname, "../../Signature.xml"), "utf-8");

        expect(signatureTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
