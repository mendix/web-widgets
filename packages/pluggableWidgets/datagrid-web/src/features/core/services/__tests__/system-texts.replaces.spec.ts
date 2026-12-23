import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextReplacementsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";

const removedTextProperties = {
    filterSectionTitle: "filterSectionTitle",
    exportDialogLabel: "exportDialogLabel",
    cancelExportLabel: "cancelExportLabel",
    selectAllRowsLabel: "selectAllRowsLabel",
    singleSelectionColumnLabel: "singleSelectionColumnLabel",
    selectingAllLabel: "selectingAllLabel",
    cancelSelectionLabel: "cancelSelectionLabel",
    selectedCountTemplateSingular: "selectedCountTemplateSingular",
    selectedCountTemplatePlural: "selectedCountTemplatePlural",
    selectAllText: "selectAllText",
    selectAllTemplate: "selectAllTemplate",
    allSelectedText: "allSelectedText",
    clearSelectionButtonLabel: "clearSelectionButtonLabel",
    loadMoreButtonCaption: "loadMoreButtonCaption",
    selectRowLabel: "selectRowAriaLabel"
};

const keptWithoutReplaces: Record<string, string> = {
    selectRowLabel:
        "Old values lack the {1} parameter, so the overrides the conversion creates would drop the row number."
};

const expectedReplacements = Object.fromEntries(
    Object.entries(removedTextProperties).filter(([property]) => !(property in keptWithoutReplaces))
);

describe("Datagrid.xml system texts", () => {
    it("replace the removed text properties, so updating the widget keeps their app values as overrides", () => {
        const xml = readFileSync(join(__dirname, "../../../../Datagrid.xml"), "utf-8");

        expect(readSystemTextReplacementsFromXml(xml)).toEqual(expectedReplacements);
    });
});
