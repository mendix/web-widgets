import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextReplacementsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";

const removedTextProperties = {
    invalidFormatMessage: "invalidFormatMessage"
};

const keptWithoutReplaces: Record<string, string> = {
    invalidFormatMessage:
        'Old values mark the sample format with :colors:, which the conversion does not map to {1}, so every color picker would get an override that shows ":colors:".'
};

const expectedReplacements = Object.fromEntries(
    Object.entries(removedTextProperties).filter(([property]) => !(property in keptWithoutReplaces))
);

describe("ColorPicker.xml system texts", () => {
    it("replace the removed text properties, so updating the widget keeps their app values as overrides", () => {
        const xml = readFileSync(join(__dirname, "../../ColorPicker.xml"), "utf-8");

        expect(readSystemTextReplacementsFromXml(xml)).toEqual(expectedReplacements);
    });
});
