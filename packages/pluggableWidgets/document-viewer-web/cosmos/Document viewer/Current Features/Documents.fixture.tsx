import { Page } from "../../Demo";
import { Viewer } from "../../useDocumentViewer";

export default {
    PDF: () => (
        <Page hint="A PDF shows one page at a time, with the page controls, search, download and zoom buttons.">
            <Viewer file="pdf" />
        </Page>
    ),
    Word: () => (
        <Page hint="A Word file (.docx) is drawn with its heading, text and table. It has download and zoom buttons, but no page controls.">
            <Viewer file="docx" />
        </Page>
    ),
    Excel: () => (
        <Page hint="An Excel file (.xlsx) shows its first sheet, here Traffic, as a table. The second sheet, Regions, is not shown.">
            <Viewer file="xlsx" />
        </Page>
    ),
    Text: () => (
        <Page hint="A text file is shown as plain text.">
            <Viewer file="txt" />
        </Page>
    ),
    CSV: () => (
        <Page hint="A CSV file is shown as plain text, not as a table.">
            <Viewer file="csv" />
        </Page>
    ),
    JSON: () => (
        <Page hint="A JSON file is shown as plain text.">
            <Viewer file="json" />
        </Page>
    ),
    Image: () => (
        <Page hint="An image is shown as it is, with the download and zoom buttons.">
            <Viewer file="png" />
        </Page>
    )
};
