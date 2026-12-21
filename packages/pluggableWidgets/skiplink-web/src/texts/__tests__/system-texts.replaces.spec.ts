import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextReplacementsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";

const removedTextProperties = {
    linkText: "linkText"
};

const keptWithoutReplaces: Record<string, string> = {
    linkText: "linkText was a string property; Studio Pro only keeps the values of replaced text template properties."
};

const expectedReplacements = Object.fromEntries(
    Object.entries(removedTextProperties).filter(([property]) => !(property in keptWithoutReplaces))
);

describe("SkipLink.xml system texts", () => {
    it("replace the removed text properties, so updating the widget keeps their app values as overrides", () => {
        const xml = readFileSync(join(__dirname, "../../SkipLink.xml"), "utf-8");

        expect(readSystemTextReplacementsFromXml(xml)).toEqual(expectedReplacements);
    });
});
