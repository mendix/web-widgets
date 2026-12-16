import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSystemTextsFromXml } from "@mendix/widget-plugin-grid/system-texts/testing";
import { treeNodeTextDefaults } from "../system-texts.defaults";

describe("treeNodeTextDefaults", () => {
    it("match the en_US system texts in TreeNode.xml", () => {
        const xml = readFileSync(join(__dirname, "../../TreeNode.xml"), "utf-8");

        expect(treeNodeTextDefaults).toEqual(readSystemTextsFromXml(xml, "en_US"));
    });
});
