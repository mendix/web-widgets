import { ReactElement } from "react";
import { Page } from "../../Demo";
import { Viewer } from "../../useDocumentViewer";

export default function KeyboardAndScreenReader(): ReactElement {
    return (
        <Page hint="Every control is a button or a box with a name. Tab goes through them in order: previous page, the page number, next page, search, download, zoom out, zoom in and fit to width. On page 1 the previous button is disabled, so Tab starts at the page number. The page number box takes digits only and goes to the page when you press Enter. The search button says whether the bar is open, and the match count is announced politely when it changes. Escape closes the search bar, but the focus does not go back to the search button.">
            <Viewer file="pdf" />
        </Page>
    );
}
