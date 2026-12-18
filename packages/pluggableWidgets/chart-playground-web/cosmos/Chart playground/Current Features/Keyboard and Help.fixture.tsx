import { PlaygroundDemo } from "../../playgroundHost";

export default {
    Keyboard: () => (
        <PlaygroundDemo
            open
            hint="Inside the editor, Tab inserts two spaces and does not move the focus. To leave the editor with the keyboard, press Esc and then Tab."
        />
    ),
    "Help tooltip": () => (
        <PlaygroundDemo
            open
            hint="The small i next to Custom settings opens a note: changes made in the editor are only for preview, and the JSON can be copied into the properties of the chart or trace in Studio Pro. A click outside the note closes it."
        />
    )
};
