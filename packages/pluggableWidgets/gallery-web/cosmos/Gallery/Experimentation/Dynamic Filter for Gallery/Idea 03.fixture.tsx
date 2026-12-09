import { ReactElement } from "react";
import { DynamicFilterIdea } from "./DynamicFilterIdea";

export default function BuiltInButton(): ReactElement {
    return (
        <DynamicFilterIdea trigger="bar" title="Idea 03 · Built-in button above the cards.">
            When dynamic filtering is on, the Gallery draws one slim row with a Filter button. Rules are field ·
            operator · value, and active rules show as chips in the same row.
        </DynamicFilterIdea>
    );
}
