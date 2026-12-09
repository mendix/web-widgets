import { DropdownFilterTexts } from "@mendix/widget-plugin-dropdown-filter/typings/texts";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { dropdownFilterTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../typings/DatagridDropdownFilterProps";

export function dropdownFilterTexts(texts: SystemTexts<Translations> | undefined): DropdownFilterTexts {
    const service = new SystemTextsService<Translations>({ props: { texts } }, dropdownFilterTextDefaults);
    return {
        ariaLabel: service.translate("ariaLabel"),
        emptyOptionCaption: service.translate("emptyOptionCaption"),
        emptySelectionCaption: service.translate("emptySelectionCaption"),
        placeholder: service.translate("filterInputPlaceholderCaption"),
        clearSelectionButtonLabel: service.translate("clearSelectionButtonLabel"),
        showOptionsButtonLabel: service.translate("showOptionsButtonLabel"),
        currentFilterValuesLabel: service.translate("currentFilterValuesLabel")
    };
}
