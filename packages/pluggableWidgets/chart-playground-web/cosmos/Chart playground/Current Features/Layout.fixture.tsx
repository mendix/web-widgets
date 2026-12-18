import { PlaygroundDemo, Snippet } from "../../playgroundHost";

export default {
    Title: () => (
        <PlaygroundDemo
            open
            hint="The Layout view is open. Replace the text in the editor with the JSON below and the chart gets a title as you type."
        >
            <Snippet>{'{"title": {"text": "Sales"}}'}</Snippet>
        </PlaygroundDemo>
    ),
    "Hide the legend": () => (
        <PlaygroundDemo
            open
            hint="Type the JSON below in the Layout view and the legend goes away. Replace it with {} and the legend comes back."
        >
            <Snippet>{'{"showlegend": false}'}</Snippet>
        </PlaygroundDemo>
    ),
    "Invalid JSON": () => (
        <PlaygroundDemo
            open
            hint="Type a title, then add a stray character at the end of the JSON. The editor shows the error in a red bar, and the chart keeps the last valid layout. Delete the character and the error goes away."
        >
            <Snippet>{'{"title": {"text": "Sales"}}'}</Snippet>
        </PlaygroundDemo>
    )
};
