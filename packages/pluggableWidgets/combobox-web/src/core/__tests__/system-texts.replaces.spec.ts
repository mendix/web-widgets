import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextReplacementsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";

const removedTextProperties = {
    selectAllButtonCaption: "selectAllButtonCaption",
    clearButtonAriaLabel: "clearButtonAriaLabel",
    removeValueAriaLabel: "removeValueAriaLabel",
    a11ySelectedValue: "a11ySelectedValue",
    a11yOptionsAvailable: "a11yOptionsAvailable",
    a11yNoOptions: "a11yNoOptions",
    a11yInstructions: "a11yInstructions"
};

const keptWithoutReplaces: Record<string, string> = {
    a11ySelectedValue:
        "Old values lack the {1} parameter, so the overrides the conversion creates would drop the announced value.",
    a11yOptionsAvailable:
        "Old values lack the {1} parameter, so the overrides the conversion creates would drop the announced value."
};

const expectedReplacements = Object.fromEntries(
    Object.entries(removedTextProperties).filter(([property]) => !(property in keptWithoutReplaces))
);

describe("Combobox.xml system texts", () => {
    it("replace the removed text properties, so updating the widget keeps their app values as overrides", () => {
        const xml = readFileSync(join(__dirname, "../../Combobox.xml"), "utf-8");

        expect(readSystemTextReplacementsFromXml(xml)).toEqual(expectedReplacements);
    });
});
