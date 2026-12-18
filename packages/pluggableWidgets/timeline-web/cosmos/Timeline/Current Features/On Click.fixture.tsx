import { Demo } from "../../Demo";

export default {
    "With an action": () => (
        <Demo showLog action="run" hint="With an On click action, an event is clickable and runs it once per click." />
    ),
    "Without an action": () => (
        <Demo showLog hint="Without an On click action, the events are plain content. Clicking does nothing." />
    ),
    "Custom timeline with an action": () => (
        <Demo
            showLog
            custom
            action="run"
            groupEvents={false}
            hint="The custom timeline runs the On click action in the same way."
        />
    )
};
