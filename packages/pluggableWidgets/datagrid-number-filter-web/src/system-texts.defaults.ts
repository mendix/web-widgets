import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../typings/DatagridNumberFilterProps";

/** The en_US system texts declared in DatagridNumberFilter.xml. */
export const numberFilterTextDefaults: SystemTextDefaults<Translations> = {
    placeholder: "",
    screenReaderButtonCaption: "Select filter type",
    screenReaderInputCaption: "Search",
    filterTypeGreaterThan: "Greater than",
    filterTypeGreaterThanOrEqual: "Greater than or equal",
    filterTypeEqual: "Equal",
    filterTypeNotEqual: "Not equal",
    filterTypeSmallerThan: "Smaller than",
    filterTypeSmallerThanOrEqual: "Smaller than or equal",
    filterTypeEmpty: "Empty",
    filterTypeNotEmpty: "Not empty"
};
