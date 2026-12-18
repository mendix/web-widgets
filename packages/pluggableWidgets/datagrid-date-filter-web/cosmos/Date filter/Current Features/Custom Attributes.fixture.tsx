import { ReactElement } from "react";
import type { DatagridDateFilterContainerProps } from "../../../typings/DatagridDateFilterProps";
import { day, filterProps, ReleasesGallery } from "../../useDateFilter";

function Page({ note, filter }: { note: string; filter: Partial<DatagridDateFilterContainerProps> }): ReactElement {
    return (
        <>
            <p className="proto-idea">{note}</p>
            <ReleasesGallery filter={filterProps({ name: "releasedFilter", ...filter })} />
        </>
    );
}

export default {
    "In a Gallery": () => (
        <Page
            note="Outside a grid column, Filter attributes is set to Custom: the developer picks the date attributes of the list, and the filter goes in the Gallery's Filters placeholder."
            filter={{ defaultFilter: "greaterEqual", defaultValue: day(2022, 1, 1) }}
        />
    ),
    "In a Gallery, between": () => (
        <Page
            note="The same filter with Between filters the Gallery's items by a range."
            filter={{ defaultFilter: "between", defaultStartDate: day(2021, 1, 1), defaultEndDate: day(2022, 12, 31) }}
        />
    )
};
