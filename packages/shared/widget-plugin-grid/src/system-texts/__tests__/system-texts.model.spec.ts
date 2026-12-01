import { formatText } from "../system-texts.model";

describe("formatText", () => {
    it("replaces positional placeholders with parameters", () => {
        expect(formatText("{2} of {1}, {2}", [["10", "3"]])).toBe("3 of 10, 3");
    });

    it("keeps placeholders without a parameter", () => {
        expect(formatText("{1} of {2}", [["3"]])).toBe("3 of {2}");
    });

    it("returns the template when there are no parameters", () => {
        expect(formatText("Filters {1}")).toBe("Filters {1}");
        expect(formatText("Filters {1}", [])).toBe("Filters {1}");
    });
});
