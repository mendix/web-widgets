import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextReplacementsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";

const removedTextProperties = {
    filterSectionTitle: "filterSectionTitle",
    emptyMessageTitle: "emptyMessageTitle",
    ariaLabelListBox: "ariaLabelListBox",
    selectedCountTemplateSingular: "selectedCountTemplateSingular",
    selectedCountTemplatePlural: "selectedCountTemplatePlural",
    clearSelectionButtonLabel: "clearSelectionButtonLabel",
    loadMoreButtonCaption: "loadMoreButtonCaption"
};

const expectedReplacements = removedTextProperties;

describe("Gallery.xml system texts", () => {
    it("replace the removed text properties, so updating the widget keeps their app values as overrides", () => {
        const xml = readFileSync(join(__dirname, "../../../Gallery.xml"), "utf-8");

        expect(readSystemTextReplacementsFromXml(xml)).toEqual(expectedReplacements);
    });
});
