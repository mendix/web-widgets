import { ReactElement } from "react";
import { DynamicFilterIdea } from "./DynamicFilterIdea";

export default function DevelopersOwnButton(): ReactElement {
    return (
        <DynamicFilterIdea trigger="own" title="Idea 05 · The developer's own button, anywhere on the page.">
            The Gallery shows no button. The developer places their own button, here in the page title, and links it to
            the Gallery by name with an “Open dynamic filter” action. The Gallery still shows that it is filtered.
        </DynamicFilterIdea>
    );
}
