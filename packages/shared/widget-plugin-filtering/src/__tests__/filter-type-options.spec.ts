import { filterTypeOptions } from "../controls/filter-selector/filter-type-options";

describe("filterTypeOptions", () => {
    it("labels each filter type with its system text, in the given order", () => {
        const texts: Record<string, string> = {
            filterTypeBetween: "Tussen",
            filterTypeContains: "Bevat",
            filterTypeNotEmpty: "Niet leeg"
        };

        const options = filterTypeOptions(["notEmpty", "between", "contains"], key => texts[key]);

        expect(options).toEqual([
            { value: "notEmpty", label: "Niet leeg" },
            { value: "between", label: "Tussen" },
            { value: "contains", label: "Bevat" }
        ]);
    });
});
