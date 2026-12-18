import { PlaygroundDemo, Snippet } from "../../playgroundHost";

export default {
    "Color one trace": () => (
        <PlaygroundDemo
            open
            hint="Choose 2026 in the list at the top of the editor and type the JSON below. Only the bars of that series change color; the other series keeps its own."
        >
            <Snippet>{'{"marker": {"color": "#ff8a00"}}'}</Snippet>
        </PlaygroundDemo>
    )
};
