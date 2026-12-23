import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextReplacementsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";

const removedTextProperties = {
    ariaLabel: "ariaLabel",
    emptyOptionCaption: "emptyOptionCaption",
    emptySelectionCaption: "emptySelectionCaption",
    filterInputPlaceholderCaption: "filterInputPlaceholderCaption"
};

const expectedReplacements = removedTextProperties;

describe("DatagridDropdownFilter.xml system texts", () => {
    it("replace the removed text properties, so updating the widget keeps their app values as overrides", () => {
        const xml = readFileSync(join(__dirname, "../../DatagridDropdownFilter.xml"), "utf-8");

        expect(readSystemTextReplacementsFromXml(xml)).toEqual(expectedReplacements);
    });
});
