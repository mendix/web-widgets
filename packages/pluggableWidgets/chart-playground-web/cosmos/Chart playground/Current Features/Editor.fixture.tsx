import { PlaygroundDemo } from "../../playgroundHost";

export default {
    "Closed, as placed": () => (
        <PlaygroundDemo hint="The widget only draws a Toggle Editor button, under the chart. The editor is closed until it is pressed." />
    ),
    Open: () => (
        <PlaygroundDemo
            open
            hint="The editor slides in over the page, with a close button in its header. While it is open, a transparent layer covers the rest of the page, and a click on it closes the editor."
        />
    )
};
