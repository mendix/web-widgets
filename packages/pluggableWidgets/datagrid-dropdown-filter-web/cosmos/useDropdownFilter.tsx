import type { AttributeMetaData } from "mendix";
import { ReactElement, RefObject, useEffect, useMemo, useRef } from "react";
import { dynamic, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import { employees } from "../../datagrid-web/cosmos/employees";
import { employeeColumns, useDatagrid } from "../../datagrid-web/cosmos/useDatagrid";
import Datagrid from "../../datagrid-web/src/Datagrid";
import { products } from "../../gallery-web/cosmos/products";
import { useGallery } from "../../gallery-web/cosmos/useGallery";
import { Gallery } from "../../gallery-web/src/Gallery";
import DatagridDropdownFilter from "../src/DatagridDropdownFilter";
import type { DatagridDropdownFilterContainerProps } from "../typings/DatagridDropdownFilterProps";

const inputValueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;

/** The props of the widget with the defaults of DatagridDropdownFilter.xml. */
export function dropdownFilterProps(
    overrides: Partial<DatagridDropdownFilterContainerProps> = {}
): DatagridDropdownFilterContainerProps {
    return {
        name: "dropdownFilter",
        class: "",
        tabIndex: 0,
        baseType: "attr",
        attrChoice: "auto",
        attr: undefined as never,
        auto: true,
        filterOptions: [],
        refEntity: undefined as never,
        refCaptionSource: "attr",
        fetchOptionsLazy: false,
        filterable: false,
        multiSelect: false,
        clearable: true,
        selectedItemsStyle: "text",
        selectionMethod: "checkbox",
        emptyOptionCaption: dynamic.available("None"),
        emptySelectionCaption: dynamic.available("Select"),
        filterInputPlaceholderCaption: dynamic.available("Search"),
        ariaLabel: dynamic.available("Filter"),
        ...overrides
    };
}

/**
 * Opens the filter's menu as a person would: it clicks the real trigger once the widget is ready, and types into the
 * real search input. The widget closes its menu when it loses focus, so this only opens it, and never again once the
 * person has closed it.
 */
function useOpenFilter(open: boolean, search?: string, choose?: string[]): RefObject<HTMLDivElement | null> {
    const ref = useRef<HTMLDivElement>(null);
    const chooseKey = JSON.stringify(choose ?? []);
    useEffect(() => {
        if (!open) {
            return;
        }
        const toChoose = [...(JSON.parse(chooseKey) as string[])];
        let tries = 0;
        let lastClick = 0;
        const timer = setInterval(() => {
            const root = ref.current;
            // A searchable list is an input with a toggle button; the others open from the whole control.
            const trigger = (root?.querySelector<HTMLElement>(".widget-dropdown-filter-toggle") ??
                root?.querySelector<HTMLElement>(".widget-dropdown-filter")) as HTMLElement | undefined;
            // The widget keeps its menu in the page and hides it while closed.
            const menu = document.querySelector<HTMLElement>(".widget-dropdown-filter-popover:not([hidden])");
            const input = root?.querySelector<HTMLInputElement>("input.widget-dropdown-filter-input");
            if (trigger && !menu) {
                if (Date.now() - lastClick > 400) {
                    lastClick = Date.now();
                    trigger.click();
                }
            } else if (menu && search !== undefined && input && input.value !== search) {
                inputValueSetter.call(input, search);
                input.dispatchEvent(new Event("input", { bubbles: true }));
            } else if (menu && toChoose.length > 0) {
                const option = Array.from(menu.querySelectorAll<HTMLElement>("[role=option]")).find(
                    candidate => candidate.textContent?.trim() === toChoose[0]
                );
                if (option) {
                    option.click();
                    toChoose.shift();
                }
            } else if (menu) {
                clearInterval(timer);
            }
            if (++tries > 80) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [open, search, chooseKey]);
    return ref;
}

interface HostProps {
    filter: DatagridDropdownFilterContainerProps;
    /** Open the menu on load, so a page can show it without a click. */
    open?: boolean;
    /** Text typed into the search input once the menu is open. */
    search?: string;
    /** Options to pick once the menu is open, by caption. */
    choose?: string[];
}

/**
 * The widget in the Filter placeholder of the Department column of a real Data grid 2. The grid gives it the column's
 * enumeration, as it does in an app.
 */
export function EmployeeGrid({ filter, open = false, search, choose }: HostProps): ReactElement {
    const signature = JSON.stringify(filter);
    // A new element for each render would rebuild the grid's columns.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the signature stands for the props
    const element = useMemo(() => <DatagridDropdownFilter {...filter} />, [signature]);
    const columns = useMemo(
        () => (rowOf: Parameters<typeof employeeColumns>[0]) => {
            const { name, department, city, status } = employeeColumns(rowOf, { department: element });
            return [name, department, city, status];
        },
        [element]
    );
    const props = useDatagrid(employees, columns, { columnsFilterable: true, pageSize: 8 });
    const ref = useOpenFilter(open, search, choose);
    return (
        <div ref={ref} className={open ? "proto-filter-host proto-filter-host-open" : "proto-filter-host"}>
            <Datagrid {...props} />
        </div>
    );
}

export type GalleryAttribute = "category" | "inStock";

const attributes: Record<GalleryAttribute, () => AttributeMetaData<string | boolean>> = {
    category: () =>
        new ListAttributeValueBuilder<string>()
            .withId("category")
            .withType("Enum")
            .withUniverse(["Chairs", "Tables", "Lamps", "Sofas", "Storage"])
            .withFormatter(
                v => v,
                () => undefined
            )
            .withFilterable(true)
            .build() as unknown as AttributeMetaData<string>,
    inStock: () =>
        new ListAttributeValueBuilder<boolean>()
            .withId("inStock")
            .withType("Boolean")
            .withUniverse([true, false])
            .withFormatter(
                v => (v ? "In stock" : "Out of stock"),
                () => undefined
            )
            .withFilterable(true)
            .build() as unknown as AttributeMetaData<boolean>
};

/** The widget in the Filters placeholder of a real Gallery, with the attribute it filters set to Custom. */
export function ProductGallery({
    filter,
    attribute,
    open = false,
    search,
    choose
}: HostProps & { attribute: GalleryAttribute }): ReactElement {
    const signature = JSON.stringify(filter);

    const element = useMemo(
        () => <DatagridDropdownFilter {...filter} attrChoice="linked" attr={attributes[attribute]()} />,
        // eslint-disable-next-line react-hooks/exhaustive-deps -- the signature stands for the props
        [signature, attribute]
    );
    const props = useGallery(products, { desktopItems: 4, pageSize: 8 });
    const ref = useOpenFilter(open, search, choose);
    return (
        <div ref={ref} className="proto-filter-host proto-filter-host-gallery">
            <Gallery {...props} filtersPlaceholder={element} />
        </div>
    );
}
