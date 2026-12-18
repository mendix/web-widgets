import { ReactElement } from "react";
import type { DatagridDateFilterContainerProps } from "../../../typings/DatagridDateFilterProps";
import { DateGrid, day, filterProps, formatDate, Log, useSavedDate } from "../../useDateFilter";

function SingleDay(): ReactElement {
    const [valueAttribute, saved] = useSavedDate();
    const filter = filterProps({ defaultFilter: "greaterEqual", defaultValue: day(2021, 6, 1), valueAttribute });
    return (
        <>
            <p className="proto-idea">
                The Saved attribute keeps the last day a person picked, so the page can show it again or use it in a
                microflow. Pick a day and read it below.
            </p>
            <DateGrid filter={filter as DatagridDateFilterContainerProps} />
            <Log title="Saved attribute">
                <span>{formatDate(saved)}</span>
            </Log>
        </>
    );
}

function Range(): ReactElement {
    const [startDateAttribute, start] = useSavedDate();
    const [endDateAttribute, end] = useSavedDate();
    const filter = filterProps({
        defaultFilter: "between",
        defaultStartDate: day(2021, 1, 1),
        defaultEndDate: day(2021, 12, 31),
        startDateAttribute,
        endDateAttribute
    });
    return (
        <>
            <p className="proto-idea">
                With Between, the Saved start date attribute and the Saved end date attribute keep the two days of the
                range.
            </p>
            <DateGrid filter={filter} />
            <Log title="Saved start and end date">
                <span>Start: {formatDate(start)}</span>
                <span>End: {formatDate(end)}</span>
            </Log>
        </>
    );
}

export default {
    "A single day": () => <SingleDay />,
    "A range": () => <Range />
};
