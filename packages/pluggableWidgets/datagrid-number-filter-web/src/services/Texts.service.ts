import { makeAutoObservable } from "mobx";
import { FilterFnList, filterTypeOptions } from "@mendix/widget-plugin-filtering/controls";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { DefaultFilterEnum, Translations } from "../../typings/DatagridNumberFilterProps";
import { numberFilterTextDefaults } from "../system-texts.defaults";

const FILTER_TYPES: readonly DefaultFilterEnum[] = [
    "greater",
    "greaterEqual",
    "equal",
    "notEqual",
    "smaller",
    "smallerEqual",
    "empty",
    "notEmpty"
];

export class TextsService {
    private readonly systemTexts: SystemTextsService<Translations>;

    constructor(gate: DerivedPropsGate<{ texts?: SystemTexts<Translations> }>) {
        this.systemTexts = new SystemTextsService(gate, numberFilterTextDefaults);
        makeAutoObservable(this);
    }

    get placeholder(): string {
        return this.systemTexts.translate("placeholder");
    }

    get screenReaderButtonCaption(): string {
        return this.systemTexts.translate("screenReaderButtonCaption");
    }

    get screenReaderInputCaption(): string {
        return this.systemTexts.translate("screenReaderInputCaption");
    }

    get filterTypeOptions(): FilterFnList<DefaultFilterEnum> {
        return filterTypeOptions(FILTER_TYPES, key => this.systemTexts.translate(key));
    }
}
