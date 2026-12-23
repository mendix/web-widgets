import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../typings/DatagridTextFilterProps";

/** The en_US system texts declared in DatagridTextFilter.xml. */
export const textFilterTextDefaults: SystemTextDefaults<Translations> = {
    placeholder: "",
    screenReaderButtonCaption: "Select filter type",
    screenReaderInputCaption: "Search",
    filterTypeContains: "Contains",
    filterTypeStartsWith: "Starts with",
    filterTypeEndsWith: "Ends with",
    filterTypeGreaterThan: "Greater than",
    filterTypeGreaterThanOrEqual: "Greater than or equal",
    filterTypeEqual: "Equal",
    filterTypeNotEqual: "Not equal",
    filterTypeSmallerThan: "Smaller than",
    filterTypeSmallerThanOrEqual: "Smaller than or equal",
    filterTypeEmpty: "Empty",
    filterTypeNotEmpty: "Not empty"
};
