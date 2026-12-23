import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../typings/DropdownSortProps";

/** The en_US system texts declared in DropdownSort.xml. */
export const dropdownSortTextDefaults: SystemTextDefaults<Translations> = {
    placeholder: "",
    emptyOptionCaption: "Select an attribute",
    screenReaderButtonCaption: "Sort order",
    screenReaderInputCaption: "Sort by"
};
