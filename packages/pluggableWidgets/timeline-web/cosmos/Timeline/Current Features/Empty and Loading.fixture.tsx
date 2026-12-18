import { Demo } from "../../Demo";

export default {
    "No events": () => (
        <Demo events={[]} hint="The list has no events. The widget has no empty message, so it draws nothing." />
    ),
    Loading: () => (
        <Demo
            status="loading"
            hint="The list is still loading. The widget has no loading state, so it draws nothing until the events arrive."
        />
    )
};
