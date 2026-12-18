import { ReactElement, useMemo, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import type { DatagridDateFilterContainerProps } from "../../typings/DatagridDateFilterProps";
import {
    ChosenDates,
    dateFilterPaneTitle,
    dateFilterTabs,
    dateKeys,
    DatePreset,
    presets,
    textKeys
} from "../dateFilterPane";
import { DateGrid, filterProps } from "../useDateFilter";

type Settings = Partial<DatagridDateFilterContainerProps>;

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<Settings>({ defaultFilter: "greaterEqual" });
    const [chosen, setChosen] = useState<ChosenDates>({
        defaultValue: "y2021",
        defaultStartDate: "none",
        defaultEndDate: "none"
    });
    const filter = useMemo(
        () =>
            filterProps({
                ...settings,
                defaultValue: toDynamic(chosen.defaultValue),
                defaultStartDate: toDynamic(chosen.defaultStartDate),
                defaultEndDate: toDynamic(chosen.defaultEndDate)
            }),
        [settings, chosen]
    );
    const tabs = dateFilterTabs(filter, chosen, (key, value) => {
        if ((dateKeys as readonly string[]).includes(key)) {
            setChosen(current => ({ ...current, [key]: value as DatePreset }));
        } else if ((textKeys as readonly string[]).includes(key)) {
            setSettings(current => ({
                ...current,
                [key]: value === "" ? undefined : dynamic.available(String(value))
            }));
        } else {
            setSettings(current => ({ ...current, [key]: value }));
        }
    });
    return (
        <StudioPro title={dateFilterPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Date filter is for.</strong> It filters the rows of a Data grid 2, or the items of a
                Gallery, by a date: one day, a range, before or after a day, or rows that have no date. A Mendix
                developer puts it in a column&apos;s Filter placeholder, where it takes the column&apos;s date attribute
                by itself. People choose how to compare, then pick a day in the calendar, and the list shows the rows
                that match.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <DateGrid key={JSON.stringify(filter)} filter={filter} />
        </StudioPro>
    );
}

const toDynamic = (preset: DatePreset): ReturnType<typeof dynamic.available<Date>> | undefined =>
    presets[preset].date ? dynamic.available(presets[preset].date) : undefined;
