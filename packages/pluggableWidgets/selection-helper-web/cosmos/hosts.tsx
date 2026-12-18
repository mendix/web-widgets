import type { ObjectItem, SelectionMultiValue } from "mendix";
import { ReactElement, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dynamic, SelectionMultiValueBuilder } from "@mendix/widget-plugin-test-utils";
import { employees } from "../../datagrid-web/cosmos/employees";
import { employeeColumns, useDatagrid } from "../../datagrid-web/cosmos/useDatagrid";
import Datagrid from "../../datagrid-web/src/Datagrid";
import { products } from "../../gallery-web/cosmos/products";
import { useGallery } from "../../gallery-web/cosmos/useGallery";
import { Gallery } from "../../gallery-web/src/Gallery";
import { SelectionHelper } from "../src/SelectionHelper";
import type { SelectionHelperContainerProps } from "../typings/SelectionHelperProps";

export const pageSize = 4;

/** The three states the custom style takes widgets for. A Mendix developer would drop their own widgets in. */
const customStates = {
    customAllSelected: (
        <span>
            <strong>Everything on this page is selected.</strong> Click to clear the page.
        </span>
    ),
    customSomeSelected: (
        <span>
            <strong>Some items are selected.</strong> Click to select the rest of the page.
        </span>
    ),
    customNoneSelected: (
        <span>
            <strong>Nothing is selected.</strong> Click to select the whole page.
        </span>
    )
};

/** The widget's props as Mendix gives them. Studio Pro hides the placeholders in check box mode and the caption in custom mode. */
export function helperProps(
    renderStyle: SelectionHelperContainerProps["renderStyle"] = "checkbox",
    caption = "Select all on this page"
): SelectionHelperContainerProps {
    return renderStyle === "checkbox"
        ? {
              name: "selectionHelper1",
              class: "",
              renderStyle,
              checkboxCaption: dynamic.available(caption),
              customAllSelected: undefined,
              customSomeSelected: undefined,
              customNoneSelected: undefined
          }
        : { name: "selectionHelper1", class: "", renderStyle, ...customStates };
}

/** A multi selection the host can change, as the Mendix client gives it: a new object for each change. */
function useMultiSelection(items: ObjectItem[] | undefined, initial: number): SelectionMultiValue {
    const [selected, setSelected] = useState<ObjectItem[]>([]);
    const seededRef = useRef(initial === 0);
    useEffect(() => {
        if (!seededRef.current && items?.length) {
            seededRef.current = true;
            setSelected(items.slice(0, initial));
        }
    }, [items, initial]);
    const setKeepSelection = useCallback(() => undefined, []);
    return useMemo(
        () => ({
            ...new SelectionMultiValueBuilder().withSelected(selected).build(),
            setSelection: setSelected,
            setKeepSelection
        }),
        [selected, setKeepSelection]
    );
}

/** A real Gallery of eight products, four to a page, with the helper in its filters placeholder. */
export function GalleryHost({
    helper,
    initialSelected = 0,
    multi = true
}: {
    helper: ReactNode;
    initialSelected?: number;
    multi?: boolean;
}): ReactElement {
    const props = useGallery(products.slice(0, 8), {
        pageSize,
        showPagingButtons: "always",
        itemSelectionMode: "toggle",
        selectionCountPosition: "bottom",
        filtersPlaceholder: helper
    });
    const selection = useMultiSelection(props.datasource.items, initialSelected);
    return <Gallery {...props} itemSelection={multi ? selection : undefined} />;
}

const columns = (rowOf: Parameters<typeof employeeColumns>[0]): Array<ReturnType<typeof employeeColumns>["name"]> => {
    const { name, department, city, salary } = employeeColumns(rowOf);
    return [name, department, city, salary];
};

/** A real Data grid 2 of employees, four rows to a page, with check boxes and the helper in its filters placeholder. */
export function DatagridHost({
    helper,
    initialSelected = 0
}: {
    helper: ReactNode;
    initialSelected?: number;
}): ReactElement {
    const props = useDatagrid(employees, columns, {
        pageSize,
        showPagingButtons: "always",
        itemSelectionMethod: "checkbox",
        selectionCounterPosition: "bottom",
        filtersPlaceholder: helper
    });
    const selection = useMultiSelection(props.datasource.items, initialSelected);
    return <Datagrid {...props} itemSelection={selection} />;
}

export function Helper({ props }: { props: SelectionHelperContainerProps }): ReactElement {
    return <SelectionHelper {...props} />;
}
