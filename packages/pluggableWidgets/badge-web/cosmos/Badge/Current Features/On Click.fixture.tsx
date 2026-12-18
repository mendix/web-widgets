import { Demo } from "../../Demo";

export default {
    "With an action": () => (
        <Demo
            showLog
            action="run"
            value="3 new"
            className="label-primary"
            hint="With an On click action, the badge acts as a button and runs it once per click."
        />
    ),
    "Without an action": () => (
        <Demo
            showLog
            value="3 new"
            className="label-primary"
            hint="Without an action, the badge is plain text. Clicking does nothing."
        />
    ),
    "Action that cannot run": () => (
        <Demo
            showLog
            action="blocked"
            value="3 new"
            className="label-primary"
            hint="When the action cannot run, for example when the user has no access, the badge is plain text."
        />
    ),
    "Label with an action": () => (
        <Demo
            showLog
            action="run"
            type="label"
            value="Open"
            className="label-info"
            hint="A label can run an action too."
        />
    )
};
