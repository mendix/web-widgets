import { Demo } from "../../Demo";

export default {
    "No slides": () => (
        <Demo
            rows={[]}
            hint="The data source is available and has no objects. The widget draws nothing: no slides, no arrows and no dots."
        />
    ),
    Loading: () => (
        <Demo status="loading" hint="The data source is still loading: the widget shows a small spinning circle." />
    ),
    Unavailable: () => (
        <Demo
            status="unavailable"
            hint="The data source is unavailable: the widget shows the same spinning circle as when it loads."
        />
    )
};
