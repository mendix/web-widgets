import { Demo } from "../../Demo";

export default {
    Action: () => (
        <Demo
            showLog
            onClickType="action"
            action="run"
            hint="Tab moves focus to the picture. Enter or Space runs the On click action."
        />
    ),
    Enlarge: () => (
        <Demo
            onClickType="enlarge"
            hint="Tab moves focus to the picture. Enter or Space opens the enlarged view, and Escape closes it."
        />
    ),
    "Nothing to do": () => (
        <Demo
            showLog
            onClickType="action"
            action="none"
            hint="Without an action, the picture is not a stop for Tab and Enter does nothing."
        />
    ),
    "Tab index": () => (
        <Demo
            showLog
            onClickType="action"
            action="run"
            tabIndex={3}
            hint="The Tab index property of the widget is the tab index of the picture."
        />
    )
};
