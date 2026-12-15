import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { comboboxTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../typings/ComboboxProps";

/** The system texts of the combo box. Falls back to the en_US defaults in Studio Pro's design mode. */
export class TextsService extends SystemTextsService<Translations> {
    constructor(gate: DerivedPropsGate<{ texts?: SystemTexts<Translations> }>) {
        super(gate, comboboxTextDefaults);
    }
}
