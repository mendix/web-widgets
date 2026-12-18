import { ReactElement } from "react";
import type { DatagridDateFilterContainerProps } from "../../../typings/DatagridDateFilterProps";
import { DateGrid, day, filterProps } from "../../useDateFilter";

function Page({
    note,
    filter,
    open
}: {
    note: string;
    filter: Partial<DatagridDateFilterContainerProps>;
    open: "calendar" | "comparison";
}): ReactElement {
    return (
        <>
            <p className="proto-idea">{note}</p>
            <DateGrid filter={filterProps(filter)} open={open} />
        </>
    );
}

export default {
    "Adjustable, comparison menu open": () => (
        <Page
            note="With Adjustable by user on, a button beside the input lets people change how the day is compared."
            filter={{ adjustable: true, defaultFilter: "greaterEqual", defaultValue: day(2021, 6, 1) }}
            open="comparison"
        />
    ),
    "Fixed comparison": () => (
        <Page
            note="With Adjustable by user off, the comparison stays as the developer set it and the button is gone."
            filter={{ adjustable: false, defaultFilter: "greaterEqual", defaultValue: day(2021, 6, 1) }}
            open="calendar"
        />
    )
};
