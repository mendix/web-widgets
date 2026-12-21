import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextReplacementsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";

const removedTextProperties = {
    noOptionsText: "noOptionsText"
};

const expectedReplacements = removedTextProperties;

describe("CheckboxRadioSelection.xml system texts", () => {
    it("replace the removed text properties, so updating the widget keeps their app values as overrides", () => {
        const xml = readFileSync(join(__dirname, "../../CheckboxRadioSelection.xml"), "utf-8");

        expect(readSystemTextReplacementsFromXml(xml)).toEqual(expectedReplacements);
    });
});
