import { Demo } from "../../Demo";

export default {
    "With an action": () => (
        <Demo
            action
            showLog
            hint="The On click action is set. Click a slide: the widget runs it once. Clicking an arrow or a dot only changes the slide and does not run it."
        />
    ),
    "Without an action": () => <Demo hint="No On click action is set: clicking a slide does nothing." />
};
