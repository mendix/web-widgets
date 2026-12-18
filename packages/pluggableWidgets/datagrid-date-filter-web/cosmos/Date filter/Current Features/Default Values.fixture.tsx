import { ReactElement, useEffect, useMemo, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import DatagridDateFilter from "../../../src/DatagridDateFilter";
import type { DatagridDateFilterContainerProps } from "../../../typings/DatagridDateFilterProps";
import { DateGrid, day, filterProps } from "../../useDateFilter";

function Page({
    note,
    filter,
    open = "calendar"
}: {
    note: string;
    filter: Partial<DatagridDateFilterContainerProps>;
    open?: "calendar" | "none";
}): ReactElement {
    return (
        <>
            <p className="proto-idea">{note}</p>
            <DateGrid filter={filterProps(filter)} open={open} />
        </>
    );
}

function DelayedFilter(): ReactElement {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setReady(true), 3000);
        return () => clearTimeout(timer);
    }, []);
    return (
        <DatagridDateFilter
            {...filterProps({
                defaultFilter: "greaterEqual",
                defaultValue: ready ? day(2021, 6, 1) : dynamic.loading()
            })}
        />
    );
}

function LoadingDefault(): ReactElement {
    const element = useMemo(() => <DelayedFilter />, []);
    return (
        <>
            <p className="proto-idea">
                While a default expression is still loading, the filter stays hidden. It shows up, with its default, as
                soon as the value arrives. Here that takes three seconds.
            </p>
            <DateGrid element={element} />
        </>
    );
}

export default {
    "A default day": () => (
        <Page
            note="The grid starts filtered: the Default value is an expression, here the 1st of January 2023."
            filter={{ defaultFilter: "greaterEqual", defaultValue: day(2023, 1, 1) }}
        />
    ),
    "A default range": () => (
        <Page
            note="With Between, the Default start date and Default end date set the range the grid starts with."
            filter={{ defaultFilter: "between", defaultStartDate: day(2019, 1, 1), defaultEndDate: day(2021, 6, 1) }}
        />
    ),
    "A placeholder": () => (
        <Page
            note="Without a default the input is empty, and the Placeholder tells people what to type or pick."
            filter={{ placeholder: dynamic.available("Pick a join date") }}
            open="none"
        />
    ),
    "While the default loads": () => <LoadingDefault />
};
