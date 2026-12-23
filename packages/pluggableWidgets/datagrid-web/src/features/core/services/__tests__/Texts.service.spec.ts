import { mockContainerProps, mockTexts } from "../../../../__tests__/test-utils";
import { createDatagridContainer } from "../../../../createDatagridContainer";
import { CORE_TOKENS as CORE } from "../../tokens";

describe("TextsService", () => {
    it("reads aria labels from system texts", () => {
        const [container] = createDatagridContainer(mockContainerProps());
        const texts = container.get(CORE.texts);

        expect(texts.headerAriaLabel).toBe("Filters");
        expect(texts.exportDialogLabel).toBe("Export progress");
        expect(texts.cancelExportLabel).toBe("Cancel data export");
        expect(texts.selectRowAriaLabel(1)).toBe("Select row 1");
        expect(texts.selectAllRowsLabel).toBe("Select all rows");
        expect(texts.singleSelectionColumnLabel).toBe("Select single row");
        expect(texts.selectingAllLabel).toBe("Selecting all items...");
        expect(texts.cancelSelectionLabel).toBe("Cancel selection");
    });

    it("reads selection and load more texts from system texts", () => {
        const [container] = createDatagridContainer(mockContainerProps());
        const texts = container.get(CORE.texts);

        expect(texts.selectedCountSingularText(1)).toBe("1 row selected");
        expect(texts.selectedCountPluralText(7)).toBe("7 rows selected");
        expect(texts.selectAllText).toBe("Select all rows in the data source");
        expect(texts.selectAllCountText(250)).toBe("Select all 250 rows in the data source");
        expect(texts.allSelectedCountText(250)).toBe("All 250 rows selected.");
        expect(texts.clearSelectionButtonLabel).toBe("Clear selection");
        expect(texts.loadMoreButtonCaption).toBe("Load More");
    });

    it("passes the count as a positional parameter to translate", () => {
        const texts = mockTexts({ selectedCountTemplatePlural: "{1} rijen geselecteerd" });
        const [container] = createDatagridContainer(mockContainerProps({ texts }));

        expect(container.get(CORE.texts).selectedCountPluralText(12)).toBe("12 rijen geselecteerd");
    });

    it("provides the selection counter texts", () => {
        const texts = mockTexts({ clearSelectionButtonLabel: "Selectie wissen" });
        const [container] = createDatagridContainer(mockContainerProps({ texts }));

        expect(container.get(CORE.selection.selectedCounterTextsStore).clearSelectionButtonLabel).toBe(
            "Selectie wissen"
        );
    });

    it("passes the system text key to translate", () => {
        const texts = mockTexts();
        const translate = jest.spyOn(texts, "translate");
        const [container] = createDatagridContainer(mockContainerProps({ texts }));

        expect(container.get(CORE.texts).headerAriaLabel).toBe("Filters");
        expect(translate).toHaveBeenCalledWith("filterSectionTitle");
    });

    it("returns translated texts, including widget level overrides", () => {
        const [container] = createDatagridContainer(
            mockContainerProps({ texts: mockTexts({ selectRowAriaLabel: "Rij {1} selecteren" }) })
        );

        expect(container.get(CORE.texts).selectRowAriaLabel(3)).toBe("Rij 3 selecteren");
    });

    it("falls back to the en_US texts when the runtime provides no texts", () => {
        const props = mockContainerProps();
        // @ts-expect-error -- design mode preview renders the widget without the texts prop
        delete props.texts;
        const [container] = createDatagridContainer(props);

        expect(container.get(CORE.texts).headerAriaLabel).toBe("Filters");
        expect(container.get(CORE.texts).selectRowAriaLabel(1)).toBe("Select row 1");
    });
});
