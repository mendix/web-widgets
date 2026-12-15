import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { imageCropperTextDefaults } from "../system-texts.defaults";

describe("imageCropperTextDefaults", () => {
    it("match the en_US system texts in ImageCropper.xml", () => {
        const xml = readFileSync(join(__dirname, "../../ImageCropper.xml"), "utf-8");

        expect(imageCropperTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
