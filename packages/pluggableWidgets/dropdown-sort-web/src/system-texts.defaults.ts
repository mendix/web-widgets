import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../typings/DropdownSortProps";

/** The en_US system texts declared in DropdownSort.xml. */
export const dropdownSortTextDefaults: SystemTextDefaults<Translations> = {
    emptyOptionCaption: "",
    screenReaderButtonCaption: "Sort order",
    screenReaderInputCaption: "Sort by"
};
