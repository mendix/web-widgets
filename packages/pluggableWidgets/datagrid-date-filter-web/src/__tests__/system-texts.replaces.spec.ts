import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextReplacementsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";

const removedTextProperties = {
    placeholder: "placeholder",
    screenReaderButtonCaption: "screenReaderButtonCaption",
    screenReaderCalendarCaption: "screenReaderCalendarCaption",
    screenReaderInputCaption: "screenReaderInputCaption"
};

const keptWithoutReplaces: Record<string, string> = {
    placeholder:
        "The placeholder is not replaced until it is decided whether one instance value may become the app-wide placeholder, which the conversion does while the system text is empty."
};

const expectedReplacements = Object.fromEntries(
    Object.entries(removedTextProperties).filter(([property]) => !(property in keptWithoutReplaces))
);

describe("DatagridDateFilter.xml system texts", () => {
    it("replace the removed text properties, so updating the widget keeps their app values as overrides", () => {
        const xml = readFileSync(join(__dirname, "../DatagridDateFilter.xml"), "utf-8");

        expect(readSystemTextReplacementsFromXml(xml)).toEqual(expectedReplacements);
    });
});
