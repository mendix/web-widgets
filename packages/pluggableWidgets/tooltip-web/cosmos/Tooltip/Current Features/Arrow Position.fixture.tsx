import { ReactElement } from "react";
import { Demo } from "../../Demo";
import { tooltipProps } from "../../useTooltip";

const wide = (
    <button type="button" className="btn btn-default" style={{ width: 280 }}>
        A wide button, to see where the tooltip lines up
    </button>
);

function Row({ arrowPosition, hint }: { arrowPosition: "start" | "none" | "end"; hint: string }): ReactElement {
    return <Demo props={tooltipProps({ arrowPosition, text: "Saves", trigger: wide })} hint={hint} />;
}

export default {
    Start: () => (
        <Row
            arrowPosition="start"
            hint="Arrow position Start: the tooltip lines up with the start (left side) of the trigger."
        />
    ),
    "Center (default)": () => (
        <Row
            arrowPosition="none"
            hint="Arrow position Center, the default in Studio Pro: the tooltip is centered on the trigger."
        />
    ),
    End: () => (
        <Row
            arrowPosition="end"
            hint="Arrow position End: the tooltip lines up with the end (right side) of the trigger."
        />
    ),
    "Start, tooltip on the left": () => (
        <Demo
            props={tooltipProps({ tooltipPosition: "left", arrowPosition: "start", text: "Saves", trigger: wide })}
            hint="With the tooltip on the left or right, Start lines it up with the top of the trigger."
        />
    )
};
