import { paginationTextDefaults } from "@mendix/widget-plugin-grid/components/Pagination";
import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../../../typings/DatagridProps";

/** The en_US system texts declared in Datagrid.xml. */
export const datagridTextDefaults: SystemTextDefaults<Translations> = {
    filterSectionTitle: "Filters",
    exportDialogLabel: "Export progress",
    cancelExportLabel: "Cancel data export",
    selectRowAriaLabel: "Select row {1}",
    selectAllRowsLabel: "Select all rows",
    singleSelectionColumnLabel: "Select single row",
    selectingAllLabel: "Selecting all items...",
    cancelSelectionLabel: "Cancel selection",
    selectedCountTemplateSingular: "{1} row selected",
    selectedCountTemplatePlural: "{1} rows selected",
    selectAllText: "Select all rows in the data source",
    selectAllTemplate: "Select all {1} rows in the data source",
    allSelectedText: "All {1} rows selected.",
    clearSelectionButtonLabel: "Clear selection",
    loadMoreButtonCaption: "Load More",
    ...paginationTextDefaults,
    columnSelectorLabel: "Column selector",
    sortColumnAriaLabel: "sort {1}"
};
