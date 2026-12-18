import { ReactElement } from "react";
import type { DefaultFilterEnum } from "../../../typings/DatagridNumberFilterProps";
import { defaultSettings, type FilterSettings, SalaryGrid } from "../../numberFilter";

const types: Array<[DefaultFilterEnum, string]> = [
    ["equal", "Equal"],
    ["notEqual", "Not equal"],
    ["greater", "Greater than"],
    ["greaterEqual", "Greater than or equal"],
    ["smaller", "Smaller than"],
    ["smallerEqual", "Smaller than or equal"],
    ["empty", "Empty"],
    ["notEmpty", "Not empty"]
];

const needsNumber = (type: DefaultFilterEnum): boolean => type !== "empty" && type !== "notEmpty";

function FilterType({ settings, hint }: { settings: FilterSettings; hint: string }): ReactElement {
    return (
        <>
            <p className="proto-idea">{hint}</p>
            <SalaryGrid settings={settings} />
        </>
    );
}

const variants = Object.fromEntries(
    types.map(([type, caption]) => {
        const settings: FilterSettings = {
            ...defaultSettings,
            defaultFilter: type,
            defaultValue: needsNumber(type) ? "50500" : ""
        };
        const hint = needsNumber(type)
            ? `${caption}: the filter starts with 50500, and the Salary column shows only the rows that match.`
            : `${caption}: the filter looks at whether a salary is filled in, so it needs no number and its input is disabled.`;
        return [caption, () => <FilterType settings={settings} hint={hint} />];
    })
);

export default variants;
