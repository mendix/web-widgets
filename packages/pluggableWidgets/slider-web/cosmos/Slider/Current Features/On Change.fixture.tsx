import { ReactElement } from "react";
import { Demo } from "../../useSlider";

export default function OnChange(): ReactElement {
    return (
        <Demo
            hint="The action runs once, half a second after the value stops changing, and not on every move while dragging."
            showLog
            overrides={{ tooltipAlwaysVisible: true }}
        />
    );
}
