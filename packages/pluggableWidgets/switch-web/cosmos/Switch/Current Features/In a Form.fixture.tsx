import { ReactElement, useId } from "react";
import { Switch } from "../../../src/Switch";
import { Labelled } from "../../Demo";
import { useSwitch } from "../../useSwitch";

function Setting({ label, value = false }: { label: string; value?: boolean }): ReactElement {
    const id = `switch${useId().replace(/:/g, "")}`;
    const { props } = useSwitch({ id, value });
    return (
        <Labelled id={id} label={label}>
            <Switch {...props} />
        </Labelled>
    );
}

export default function InAForm(): ReactElement {
    return (
        <div className="switch-form">
            <Setting label="Email notifications" value />
            <Setting label="Weekly summary" />
            <Setting label="Share my activity" />
        </div>
    );
}
