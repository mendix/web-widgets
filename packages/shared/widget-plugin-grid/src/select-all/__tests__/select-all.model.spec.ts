import { observable } from "mobx";
import { SelectAllTexts, selectAllTextsStore } from "../select-all.model";

const texts: SelectAllTexts = {
    selectAllText: "Select all rows in the data source",
    selectAllCountText: total => `Select all ${total} rows in the data source`,
    allSelectedCountText: count => `All ${count} rows selected.`
};

function setup({ total = 0, selected = 0, allSelected = false } = {}): ReturnType<typeof selectAllTextsStore> {
    return selectAllTextsStore(
        texts,
        observable.box(selected),
        { selectedCountText: `${selected} rows selected` },
        observable.box(total),
        observable.box(allSelected)
    );
}

describe("selectAllTextsStore", () => {
    it("shows the total count in the select all label when the total count is known", () => {
        expect(setup({ total: 120 }).selectAllLabel).toBe("Select all 120 rows in the data source");
    });

    it("uses the text without count when the total count is unknown", () => {
        expect(setup({ total: 0 }).selectAllLabel).toBe("Select all rows in the data source");
        expect(setup({ total: -1 }).selectAllLabel).toBe("Select all rows in the data source");
    });

    it("shows the all selected text with the selected count when all items are selected", () => {
        expect(setup({ selected: 120, allSelected: true }).selectionStatus).toBe("All 120 rows selected.");
    });

    it("shows the selected count text when not all items are selected", () => {
        expect(setup({ selected: 20, allSelected: false }).selectionStatus).toBe("20 rows selected");
    });
});
