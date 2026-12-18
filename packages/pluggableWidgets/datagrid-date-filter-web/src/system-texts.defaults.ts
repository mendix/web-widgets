import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../typings/DatagridDateFilterProps";

/** The en_US system texts declared in DatagridDateFilter.xml. */
export const dateFilterTextDefaults: SystemTextDefaults<Translations> = {
    placeholder: "",
    screenReaderButtonCaption: "Select filter type",
    screenReaderCalendarCaption: "Show calendar",
    screenReaderInputCaption: "Date filter",
    screenReaderCalendarDialogCaption: "Choose Date",
    screenReaderPreviousMonthCaption: "Previous Month",
    screenReaderNextMonthCaption: "Next Month",
    screenReaderMonthPrefix: "Month",
    screenReaderDayPrefix: "Choose",
    screenReaderClearButtonCaption: "Close",
    filterTypeBetween: "Between",
    filterTypeGreaterThan: "Greater than",
    filterTypeGreaterThanOrEqual: "Greater than or equal",
    filterTypeEqual: "Equal",
    filterTypeNotEqual: "Not equal",
    filterTypeSmallerThan: "Smaller than",
    filterTypeSmallerThanOrEqual: "Smaller than or equal",
    filterTypeEmpty: "Empty",
    filterTypeNotEmpty: "Not empty"
};
