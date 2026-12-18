import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../typings/DatagridDropdownFilterProps";

/** The en_US system texts declared in DatagridDropdownFilter.xml. */
export const dropdownFilterTextDefaults: SystemTextDefaults<Translations> = {
    ariaLabel: "Filter",
    emptyOptionCaption: "None",
    emptySelectionCaption: "Select",
    filterInputPlaceholderCaption: "Search",
    clearSelectionButtonLabel: "Clear selection",
    showOptionsButtonLabel: "Show options",
    currentFilterValuesLabel: "Current filter values:",
    selectionNotAppliedCaption: "{1} item selected (but not applied)"
};
