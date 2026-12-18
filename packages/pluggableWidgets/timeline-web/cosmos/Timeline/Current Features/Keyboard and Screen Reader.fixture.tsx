import { Demo } from "../../Demo";

export default {
    Structure: () => (
        <Demo hint="The events are the items of a list. The group header is plain text in a box, not a heading." />
    ),
    "Event with an action": () => (
        <Demo
            showLog
            action="run"
            hint="An event with an On click action can only be run with a mouse. It is not focusable, so Tab skips it, and Enter and Space do nothing. Click an event to run it."
        />
    )
};
