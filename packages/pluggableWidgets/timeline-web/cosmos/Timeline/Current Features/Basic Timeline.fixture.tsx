import { Demo } from "../../Demo";

export default {
    "Title, description and time": () => (
        <Demo hint="The basic timeline shows the Title, the Description and the Time indication of each event." />
    ),
    "Title and time": () => (
        <Demo texts={{ description: false }} hint="Without a Description, an event shows its time and its title." />
    ),
    "Title and description": () => (
        <Demo texts={{ time: false }} hint="Without a Time indication, the event has no time above its title." />
    ),
    "Title only": () => (
        <Demo
            texts={{ description: false, time: false }}
            hint="Only the Title is required, so an event can be just a line of text."
        />
    )
};
