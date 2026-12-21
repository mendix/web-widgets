import { PropsWithChildren, ReactElement } from "react";
import { getGlobalFilterContextObject } from "@mendix/widget-plugin-filtering/context";
import { getGlobalSelectionContext, useCreateSelectionContextValue } from "@mendix/widget-plugin-grid/selection";
import { useMainGate, useTexts } from "./features/core/tokens";
import { useDatagridFilterAPI } from "./features/datasource/tokens";
import { useSelectionHelper } from "./features/selection/tokens";

const Selection = getGlobalSelectionContext();
const FilterAPI = getGlobalFilterContextObject();

function HeaderContainer(props: PropsWithChildren): ReactElement {
    const filterAPI = useDatagridFilterAPI();
    const selectionContext = useCreateSelectionContextValue(useSelectionHelper());
    return (
        <FilterAPI.Provider value={filterAPI}>
            <Selection.Provider value={selectionContext}>{props.children}</Selection.Provider>
        </FilterAPI.Provider>
    );
}

export const WidgetHeader = function WidgetHeader(): ReactElement | null {
    const { headerAriaLabel } = useTexts();
    const { filtersPlaceholder } = useMainGate().props;

    if (!filtersPlaceholder) return null;

    return (
        <section className="widget-datagrid-header header-filters" aria-label={headerAriaLabel}>
            <HeaderContainer>{filtersPlaceholder}</HeaderContainer>
        </section>
    );
};
