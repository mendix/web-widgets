import { ReactElement } from "react";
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
            <DateGrid filter={filterProps({ name: "joinedFilter", ...filter })} open={open} />
        </>
    );
}

const from = { defaultValue: day(2021, 6, 1) };
// The one day in the sample data that someone joined on, in 2021.
const joinedOn = { defaultValue: day(2021, 9, 18) };

export default {
    Equal: () => <Page note="Rows that joined on exactly this day." filter={{ defaultFilter: "equal", ...joinedOn }} />,
    "Not equal": () => (
        <Page
            note="Every row except the ones that joined on this day."
            filter={{ defaultFilter: "notEqual", ...joinedOn }}
        />
    ),
    "Greater than": () => (
        <Page note="Rows that joined after this day." filter={{ defaultFilter: "greater", ...from }} />
    ),
    "Greater than or equal": () => (
        <Page note="Rows that joined on this day or after it." filter={{ defaultFilter: "greaterEqual", ...from }} />
    ),
    "Smaller than": () => (
        <Page note="Rows that joined before this day." filter={{ defaultFilter: "smaller", ...from }} />
    ),
    "Smaller than or equal": () => (
        <Page note="Rows that joined on this day or before it." filter={{ defaultFilter: "smallerEqual", ...from }} />
    ),
    Between: () => (
        <Page
            note="Rows that joined between two days. The calendar picks the first day, then the last."
            filter={{ defaultFilter: "between", defaultStartDate: day(2021, 1, 1), defaultEndDate: day(2021, 12, 31) }}
        />
    ),
    Empty: () => (
        <Page
            note="Rows without a date. The input is off, because the comparison needs no day."
            filter={{ defaultFilter: "empty" }}
            open="none"
        />
    ),
    "Not empty": () => (
        <Page
            note="Rows that have a date. The input is off, because the comparison needs no day."
            filter={{ defaultFilter: "notEmpty" }}
            open="none"
        />
    )
};
