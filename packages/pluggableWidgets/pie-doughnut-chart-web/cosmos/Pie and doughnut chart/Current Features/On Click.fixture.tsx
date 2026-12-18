import { ReactElement, useState } from "react";
import { PieChart } from "../../../src/PieChart";
import { ActionLog, describe, makePie, slices, useActionLog, useSingleSelection } from "../../pieChart";

function Clicks({ hint, action, selection }: { hint: string; action: boolean; selection: boolean }): ReactElement {
    const [log, add] = useActionLog();
    const [made] = useState(() =>
        makePie(slices, {
            colors: true,
            onClick: action ? row => add(`On click ran for: ${describe(row)}`) : undefined
        })
    );
    const [value, selected] = useSingleSelection();
    const props = { ...made.props, seriesItemSelection: selection ? value : undefined };
    const name = selected ? slices[made.items.indexOf(selected)]?.name : undefined;
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <PieChart {...props} />
            {selection ? <p className="proto-selected">Selected slice: {name ?? "none"}</p> : null}
            {action ? <ActionLog log={log} /> : null}
        </div>
    );
}

export default {
    "On click action": () => (
        <Clicks
            action
            selection={false}
            hint="Click a slice: the on click action runs once, for the object the slice was drawn from. The slices show a pointer cursor when the chart has an action or a selection, and not otherwise."
        />
    ),
    Selection: () => (
        <Clicks
            action={false}
            selection
            hint="With a single selection the click selects the object of the slice, so a page next to the chart can show it."
        />
    ),
    "Action and selection": () => (
        <Clicks action selection hint="Both together: a click runs the action and selects the object." />
    )
};
