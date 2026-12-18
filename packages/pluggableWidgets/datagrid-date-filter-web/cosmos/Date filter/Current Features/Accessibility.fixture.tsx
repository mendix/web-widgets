import { ReactElement, useMemo, useRef } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { DatagridDateFilterContainerProps } from "../../../typings/DatagridDateFilterProps";
import { DateGrid, day, filterProps, Log, useAnnouncements } from "../../useDateFilter";

function Page({ note, filter }: { note: string; filter: Partial<DatagridDateFilterContainerProps> }): ReactElement {
    const ref = useRef<HTMLDivElement>(null);
    const props = useMemo(() => filterProps({ defaultValue: day(2021, 6, 1), ...filter }), [filter]);
    const lines = useAnnouncements(ref, props);
    return (
        <div ref={ref}>
            <p className="proto-idea">{note}</p>
            <DateGrid filter={props} open="none" />
            <Log title="What a screen reader announces">
                {lines.map(line => (
                    <span key={line}>{line}</span>
                ))}
            </Log>
        </div>
    );
}

const custom = {
    screenReaderButtonCaption: dynamic.available("Compare the join date with"),
    screenReaderCalendarCaption: dynamic.available("Open the join date calendar"),
    screenReaderInputCaption: dynamic.available("Join date")
};

export default {
    "Default captions": () => (
        <Page
            note="Without captions the filter announces its built-in texts, in English."
            filter={{ defaultFilter: "greaterEqual" }}
        />
    ),
    "Custom captions": () => (
        <Page
            note="The Screen reader captions replace the built-in texts, for example with a translation."
            filter={{ defaultFilter: "greaterEqual", ...custom }}
        />
    )
};
