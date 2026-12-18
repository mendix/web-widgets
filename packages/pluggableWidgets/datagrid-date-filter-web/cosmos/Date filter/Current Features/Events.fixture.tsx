import { ActionValue } from "mendix";
import { ReactElement, useMemo, useState } from "react";
import { DateGrid, day, filterProps, Log } from "../../useDateFilter";

function OnChange(): ReactElement {
    const [count, setCount] = useState(0);
    const onChange = useMemo<ActionValue>(
        () => ({ canExecute: true, isExecuting: false, execute: () => setCount(current => current + 1) }),
        []
    );
    const filter = useMemo(
        () => filterProps({ defaultFilter: "greaterEqual", defaultValue: day(2021, 6, 1), onChange }),
        [onChange]
    );
    return (
        <>
            <p className="proto-idea">
                The On change action runs each time the day or the comparison changes. A Mendix developer uses it to run
                a microflow, for example to save the choice.
            </p>
            <DateGrid filter={filter} />
            <Log title="On change">
                <span>
                    Ran {count} {count === 1 ? "time" : "times"}
                </span>
            </Log>
        </>
    );
}

export default {
    "On change": () => <OnChange />
};
