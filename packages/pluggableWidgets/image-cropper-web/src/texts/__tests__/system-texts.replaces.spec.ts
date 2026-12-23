import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextReplacementsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";

const removedTextProperties = {
    grayscaleCaption: "grayscaleCaption",
    resetCaption: "resetCaption",
    zoomCaption: "zoomCaption",
    noImageCaption: "noImageCaption",
    rotateLeftLabel: "rotateLeftLabel",
    rotateRightLabel: "rotateRightLabel",
    grayscaleAriaLabel: "grayscaleAriaLabel",
    resetAriaLabel: "resetAriaLabel",
    zoomAriaLabel: "zoomAriaLabel"
};

const expectedReplacements = removedTextProperties;

describe("ImageCropper.xml system texts", () => {
    it("replace the removed text properties, so updating the widget keeps their app values as overrides", () => {
        const xml = readFileSync(join(__dirname, "../../ImageCropper.xml"), "utf-8");

        expect(readSystemTextReplacementsFromXml(xml)).toEqual(expectedReplacements);
    });
});
