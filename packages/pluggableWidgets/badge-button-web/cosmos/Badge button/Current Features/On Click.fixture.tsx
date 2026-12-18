import { Demo } from "../../Demo";

export default {
    "Without an action": () => <Demo label="Messages" value="3" showLog />,
    "With an action": () => <Demo label="Messages" value="3" action="runs" showLog />,
    "Action that cannot run": () => (
        <Demo
            label="Messages"
            value="3"
            action="cannot-run"
            showLog
            note="The widget does not run an action whose canExecute is false."
        />
    ),
    "Action that is running": () => (
        <Demo
            label="Messages"
            value="3"
            action="running"
            showLog
            note="The widget does not start an action again while it is still running."
        />
    )
};
