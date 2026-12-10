import { ReactElement } from "react";
import { DynamicFilterIdea } from "./DynamicFilterIdea";

export default function FloatingButton(): ReactElement {
    return (
        <DynamicFilterIdea trigger="floating" title="Idea 04 · Floating button on the Gallery's corner.">
            The Filter button floats over the cards and stays visible while scrolling, so it takes no space in the
            layout. Active rules appear above the cards only while filtering.
        </DynamicFilterIdea>
    );
}
