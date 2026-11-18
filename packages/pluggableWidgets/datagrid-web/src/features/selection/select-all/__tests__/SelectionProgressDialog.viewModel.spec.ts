import { mockContainerProps, mockTexts } from "../../../../__tests__/test-utils";
import { createDatagridContainer } from "../../../../createDatagridContainer";
import { SA_TOKENS } from "../tokens";

describe("SelectionProgressDialogViewModel", () => {
    it("uses the 'selecting all' text for the dialog label", () => {
        const [, selectAllModule] = createDatagridContainer(
            mockContainerProps({
                texts: mockTexts({ selectingAllLabel: "Alle items selecteren...", selectAllRowsLabel: "Select all" })
            })
        );
        const vm = selectAllModule.get(SA_TOKENS.selectionDialogVM);

        expect(vm.selectingAllLabel).toBe("Alle items selecteren...");
        expect(vm.cancelSelectionLabel).toBe("Cancel selection");
    });
});
