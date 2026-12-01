import { observable } from "mobx";
import { selectionCounterTextsStore, SelectionCounterTexts } from "../selection.model";

const texts: SelectionCounterTexts = {
    clearSelectionButtonLabel: "Clear selection",
    selectedCountSingularText: count => `${count} row selected`,
    selectedCountPluralText: count => `${count} rows selected`
};

describe("selectionCounterTextsStore", () => {
    function setup(count: number): { store: ReturnType<typeof selectionCounterTextsStore>; setCount(n: number): void } {
        const box = observable.box(count);
        return { store: selectionCounterTextsStore(texts, box), setCount: n => box.set(n) };
    }

    it("returns the clear selection label from the widget texts", () => {
        expect(setup(0).store.clearSelectionButtonLabel).toBe("Clear selection");
    });

    it("uses the singular text for one selected item", () => {
        expect(setup(1).store.selectedCountText).toBe("1 row selected");
    });

    it("uses the plural text for more than one selected item", () => {
        expect(setup(5).store.selectedCountText).toBe("5 rows selected");
    });

    it("returns an empty text when nothing is selected", () => {
        expect(setup(0).store.selectedCountText).toBe("");
        expect(setup(-1).store.selectedCountText).toBe("");
    });

    it("follows changes of the selected count", () => {
        const { store, setCount } = setup(1);
        setCount(3);
        expect(store.selectedCountText).toBe("3 rows selected");
    });
});
