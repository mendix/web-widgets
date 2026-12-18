import { ReactElement } from "react";
import { Page } from "../../Demo";
import { Viewer } from "../../useDocumentViewer";

export default function PdfPages(): ReactElement {
    return (
        <Page hint="The handbook has five pages. Next and previous move one page, and the page number box goes to the page you type when you press Enter or leave the box. A number outside the pages puts the box back to the current page. Previous is disabled on page 1 and next on page 5.">
            <Viewer file="pdf" />
        </Page>
    );
}
