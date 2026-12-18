import { Big } from "big.js";
import type { AttributeMetaData } from "mendix";
import { ReactElement, useCallback, useMemo } from "react";
import { dynamic, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import { employees } from "../../datagrid-web/cosmos/employees";
import { employeeColumns, useDatagrid } from "../../datagrid-web/cosmos/useDatagrid";
import Datagrid from "../../datagrid-web/src/Datagrid";
import { products } from "../../gallery-web/cosmos/products";
import { useGallery } from "../../gallery-web/cosmos/useGallery";
import { Gallery } from "../../gallery-web/src/Gallery";
import DatagridNumberFilter from "../src/DatagridNumberFilter";
import type { DatagridNumberFilterContainerProps, DefaultFilterEnum } from "../typings/DatagridNumberFilterProps";

/** The simple properties of the Number filter, as plain values so a page can keep them stable between renders. */
export interface FilterSettings {
    defaultFilter: DefaultFilterEnum;
    adjustable: boolean;
    delay: number;
    /** A number as text; empty for no default value. */
    defaultValue: string;
    placeholder: string;
    screenReaderButtonCaption: string;
    screenReaderInputCaption: string;
}

/** The defaults of DatagridNumberFilter.xml. */
export const defaultSettings: FilterSettings = {
    defaultFilter: "equal",
    adjustable: true,
    delay: 500,
    defaultValue: "",
    placeholder: "",
    screenReaderButtonCaption: "",
    screenReaderInputCaption: "Search"
};

export function parseNumber(text: string): Big | undefined {
    if (text.trim() === "") {
        return undefined;
    }
    try {
        return new Big(text);
    } catch {
        return undefined;
    }
}

export type FilterExtras = Partial<DatagridNumberFilterContainerProps>;

// One object for every render: a new one each time would rebuild the filter and make it start over.
const noExtras: FilterExtras = {};

function filterProps(settings: FilterSettings, extras: FilterExtras): DatagridNumberFilterContainerProps {
    const text = (value: string): ReturnType<typeof dynamic.available<string>> | undefined =>
        value === "" ? undefined : dynamic.available(value);
    const defaultValue = parseNumber(settings.defaultValue);
    return {
        name: "numberFilter1",
        class: "",
        attrChoice: "auto",
        attributes: [],
        defaultFilter: settings.defaultFilter,
        adjustable: settings.adjustable,
        delay: settings.delay,
        defaultValue: defaultValue && dynamic.available(defaultValue),
        placeholder: text(settings.placeholder),
        screenReaderButtonCaption: text(settings.screenReaderButtonCaption),
        screenReaderInputCaption: text(settings.screenReaderInputCaption),
        ...extras
    };
}

/**
 * Data grid 2 with a Number filter in the Filter placeholder of its Salary column, which is where a Mendix developer
 * puts it. `settings` and `extras` must keep their identity between renders, or the filter starts over.
 */
export function SalaryGrid({
    settings,
    extras = noExtras
}: {
    settings: FilterSettings;
    extras?: FilterExtras;
}): ReactElement {
    const filter = useMemo(() => <DatagridNumberFilter {...filterProps(settings, extras)} />, [settings, extras]);
    const columns = useCallback(
        (rowOf: Parameters<typeof employeeColumns>[0]) => {
            const { name, department, city, salary } = employeeColumns(rowOf, { salary: filter });
            return [name, department, city, salary];
        },
        [filter]
    );
    const props = useDatagrid(employees, columns, { columnsFilterable: true, pageSize: 10 });
    return <Datagrid {...props} />;
}

const priceAttribute = (): AttributeMetaData<Big> =>
    new ListAttributeValueBuilder<Big>()
        .withId("price")
        .withType("Decimal")
        .withFormatter(
            value => (value === undefined || value === null ? "" : String(value)),
            text => {
                const value = parseNumber(text);
                return text.trim() === "" || value ? { valid: true, value } : { valid: false };
            }
        )
        .withFilterable(true)
        .build() as AttributeMetaData<Big>;

/** The same filter above a Gallery, linked to the Price attribute of its items. */
export function PriceGallery({
    settings,
    extras = noExtras
}: {
    settings: FilterSettings;
    extras?: FilterExtras;
}): ReactElement {
    const attribute = useMemo(() => priceAttribute(), []);
    const filter = useMemo(
        () => (
            <DatagridNumberFilter
                {...filterProps(settings, { attrChoice: "linked", attributes: [{ attribute }], ...extras })}
            />
        ),
        [settings, extras, attribute]
    );
    return <Gallery {...useGallery(products)} filtersPlaceholder={filter} />;
}
