import { makeAutoObservable } from "mobx";
import { DropdownFilterTexts } from "@mendix/widget-plugin-dropdown-filter/typings/texts";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { dropdownFilterTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../typings/DatagridDropdownFilterProps";

export class TextsService implements DropdownFilterTexts {
    private readonly systemTexts: SystemTextsService<Translations>;

    constructor(gate: DerivedPropsGate<{ texts?: SystemTexts<Translations> }>) {
        this.systemTexts = new SystemTextsService(gate, dropdownFilterTextDefaults);
        makeAutoObservable(this, { selectionNotAppliedCaption: false });
    }

    get ariaLabel(): string {
        return this.systemTexts.translate("ariaLabel");
    }

    get emptyOptionCaption(): string {
        return this.systemTexts.translate("emptyOptionCaption");
    }

    get emptySelectionCaption(): string {
        return this.systemTexts.translate("emptySelectionCaption");
    }

    get placeholder(): string {
        return this.systemTexts.translate("filterInputPlaceholderCaption");
    }

    get clearSelectionButtonLabel(): string {
        return this.systemTexts.translate("clearSelectionButtonLabel");
    }

    get showOptionsButtonLabel(): string {
        return this.systemTexts.translate("showOptionsButtonLabel");
    }

    get currentFilterValuesLabel(): string {
        return this.systemTexts.translate("currentFilterValuesLabel");
    }

    selectionNotAppliedCaption = (count: number): string => {
        return this.systemTexts.translate("selectionNotAppliedCaption", [`${count}`]);
    };
}
