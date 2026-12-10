import { attrId } from "@mendix/widget-plugin-test-utils";
import { datasourceFilter } from "../datasourceFilter";

const id = attrId("caption");

function condition(name: string, text: string): unknown {
    return {
        type: "function",
        name,
        arg1: { type: "attribute", attributeId: id },
        arg2: { type: "literal", value: text, valueType: "string" }
    };
}

describe("datasourceFilter", () => {
    it("returns undefined for filter type 'none'", () => {
        expect(datasourceFilter("none", "ab", id)).toBeUndefined();
    });

    it("returns undefined for an empty search", () => {
        expect(datasourceFilter("contains", "", id)).toBeUndefined();
    });

    it.each(["contains", "containsExact"] as const)("builds a contains condition for '%s'", type => {
        expect(datasourceFilter(type, "ab", id)).toEqual(condition("contains", "ab"));
    });

    it("builds a starts-with condition for 'startsWith'", () => {
        expect(datasourceFilter("startsWith", "ab", id)).toEqual(condition("starts-with", "ab"));
    });
});
