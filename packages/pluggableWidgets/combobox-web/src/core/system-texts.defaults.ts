import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../typings/ComboboxProps";

/** The en_US system texts declared in Combobox.xml. */
export const comboboxTextDefaults: SystemTextDefaults<Translations> = {
    selectAllButtonCaption: "Select all",
    clearButtonAriaLabel: "Clear selection",
    removeValueAriaLabel: "Remove value",
    a11ySelectedValue: "Selected value: {1}",
    a11yOptionSelected: "{1} has been selected.",
    a11yValueRemoved: "{1} has been removed.",
    a11yNoOptionSelected: "No options selected.",
    a11yOptionsAvailable: "Number of options available: {1}",
    a11yNoOptions: "No options available.",
    a11yInstructions: "Use up and down arrow keys to navigate. Press Enter or Space Bar keys to select."
};
