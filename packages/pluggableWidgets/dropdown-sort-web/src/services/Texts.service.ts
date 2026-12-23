import { makeAutoObservable } from "mobx";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { Translations } from "../../typings/DropdownSortProps";
import { dropdownSortTextDefaults } from "../system-texts.defaults";

export class TextsService {
    private readonly systemTexts: SystemTextsService<Translations>;

    constructor(gate: DerivedPropsGate<{ texts?: SystemTexts<Translations> }>) {
        this.systemTexts = new SystemTextsService(gate, dropdownSortTextDefaults);
        makeAutoObservable(this);
    }

    get placeholder(): string {
        return this.systemTexts.translate("placeholder");
    }

    get emptyOptionCaption(): string {
        return this.systemTexts.translate("emptyOptionCaption");
    }

    get screenReaderButtonCaption(): string {
        return this.systemTexts.translate("screenReaderButtonCaption");
    }

    get screenReaderInputCaption(): string {
        return this.systemTexts.translate("screenReaderInputCaption");
    }
}
