import { observable } from "mobx";
import { ComputedAtom } from "@mendix/widget-plugin-mobx-kit/main";
import { TextsService } from "../services/Texts.service";

export interface SelectionCounterTexts {
    clearSelectionButtonLabel: string;
    selectedCountText: string;
}

/** @injectable */
export function selectionCounterTextsStore(
    texts: TextsService,
    selectedCount: ComputedAtom<number>
): SelectionCounterTexts {
    return observable({
        get clearSelectionButtonLabel() {
            return texts.clearSelectionButtonLabel;
        },
        get selectedCountText() {
            return texts.selectedCountText(selectedCount.get());
        }
    });
}
