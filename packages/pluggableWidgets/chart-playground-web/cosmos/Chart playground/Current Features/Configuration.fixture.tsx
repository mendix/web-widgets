import { PlaygroundDemo, Snippet } from "../../playgroundHost";

export default {
    "Show the mode bar": () => (
        <PlaygroundDemo
            open
            hint="Choose Configuration in the list. The panel under the editor shows that the chart hides the Plotly mode bar. Type the JSON below and the mode bar is drawn."
        >
            <Snippet>{'{"displayModeBar": true}'}</Snippet>
        </PlaygroundDemo>
    )
};
