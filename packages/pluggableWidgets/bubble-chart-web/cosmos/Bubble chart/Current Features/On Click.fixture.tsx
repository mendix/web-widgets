import { ReactElement } from "react";
import {
    ActionLog,
    companies,
    companiesIn,
    Demo,
    describe,
    dynamicLine,
    staticLine,
    useActionLog
} from "../../bubbleChart";

function Clicks({ hint, kind }: { hint: string; kind: "static" | "dynamic" }): ReactElement {
    const [log, add] = useActionLog();
    const onClick = (row: Parameters<typeof describe>[0]): void => add(`On click ran for: ${describe(row)}`);
    return (
        <Demo
            hint={hint}
            lines={() =>
                kind === "dynamic"
                    ? [dynamicLine(companies, { onClick })]
                    : [staticLine("Europe", companiesIn("Europe"), { onClick })]
            }
            patch={{ showLegend: kind === "dynamic" }}
        >
            <ActionLog log={log} />
        </Demo>
    );
}

export default {
    "Static line": () => (
        <Clicks
            kind="static"
            hint="Click a bubble: the on click action runs once, for the object the bubble was drawn from. The action gets that object."
        />
    ),
    "Dynamic line": () => (
        <Clicks
            kind="dynamic"
            hint="The same for a dynamic line: the action of the line setting runs for the object behind the bubble you click."
        />
    )
};
