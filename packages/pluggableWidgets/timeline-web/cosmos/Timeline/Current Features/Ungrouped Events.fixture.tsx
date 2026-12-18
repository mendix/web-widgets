import { Demo } from "../../Demo";
import { events, undatedEvents } from "../../events";

const mixed = [...events.slice(0, 4), ...undatedEvents];

export default {
    "At the end": () => (
        <Demo
            events={mixed}
            ungroupedEventsPosition="end"
            hint="Events without a date have no group. With Ungrouped events position set to End, they come after the groups."
        />
    ),
    "At the beginning": () => (
        <Demo
            events={mixed}
            ungroupedEventsPosition="beginning"
            hint="With Ungrouped events position set to Beginning, they come before the groups."
        />
    )
};
