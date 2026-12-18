import { ReactElement, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { PieChart } from "../../src/PieChart";
import type { PieChartContainerProps } from "../../typings/PieChartProps";
import { ActionLog, describe, makePie, slices, useActionLog } from "../pieChart";
import { pieChartPaneTitle, pieChartTabs } from "../pieChartPane";

type Settings = Partial<PieChartContainerProps>;

export default function Overview(): ReactElement {
    const [log, add] = useActionLog();
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({ holeRadius: 40 });
    const [applied, setApplied] = useState(settings);
    const [made] = useState(() =>
        makePie(slices, { colors: true, tooltip: row => row.note, onClick: row => add(`Clicked ${describe(row)}`) })
    );
    const props = { ...made.props, ...applied };
    const tabs = pieChartTabs({ ...props, ...settings }, (key, next) => {
        const following = { ...settings, [key]: next };
        setSettings(following);
        if (errorsIn(pieChartTabs({ ...made.props, ...following })).length === 0) {
            setApplied(following);
        }
    });
    return (
        <StudioPro title={pieChartPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Pie chart is for.</strong> It shows how a whole is divided: one slice for each object
                of a list, as big as its value. A Mendix developer gives it a list of objects with a name and a value,
                and can add a color, a sort order, a tooltip and an action for a click on a slice. A hole radius above 0
                turns the pie into a doughnut. It suits a few parts of a whole; for many categories, or to compare
                amounts, a bar chart reads better.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <div className="proto-chart">
                <PieChart key={JSON.stringify(applied)} {...props} />
            </div>
            <ActionLog log={log} />
        </StudioPro>
    );
}
