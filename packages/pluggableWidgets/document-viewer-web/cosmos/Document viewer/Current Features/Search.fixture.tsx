import { ReactElement } from "react";
import { Page } from "../../Demo";
import { Viewer } from "../../useDocumentViewer";

export default function Search(): ReactElement {
    return (
        <Page hint='Search is only in the PDF viewer. The search button opens a bar. Type a word and the bar says how many matches there are, for example "1 of 7" for "widget" in the handbook. The matches on the page are highlighted, and the arrows go to the next and previous match, also on other pages. A word that is not in the document gives "No results". Escape closes the bar.'>
            <Viewer file="pdf" />
        </Page>
    );
}
