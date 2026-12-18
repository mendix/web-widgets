import { Demo } from "../../Demo";

export default {
    Action: () => (
        <Demo
            showLog
            onClickType="action"
            action="run"
            hint="On click type Action: each click on the picture runs the On click action once."
        />
    ),
    Enlarge: () => (
        <Demo
            onClickType="enlarge"
            hint="On click type Enlarge: a click opens the picture in a full screen view. See the Enlarged View page for the view itself."
        />
    ),
    "Action without an action set": () => (
        <Demo
            showLog
            onClickType="action"
            action="none"
            hint="On click type Action but no action is set: the picture is plain, and a click does nothing."
        />
    ),
    "Action that cannot run": () => (
        <Demo
            showLog
            onClickType="action"
            action="blocked"
            hint="The action reports that it cannot run, for example because the user has no access. The widget still treats the picture as a button and calls the action on a click, as the log shows."
        />
    )
};
