import { Page } from "../../Demo";
import { Viewer } from "../../useDocumentViewer";

export default {
    Loading: () => (
        <Page hint="While the file is loading, the widget shows only the download button and an empty loading area. It does not know the file name yet.">
            <Viewer file="loading" />
        </Page>
    ),
    "No file": () => (
        <Page hint="When the file is not available, the widget shows the same download button and empty loading area.">
            <Viewer file="unavailable" />
        </Page>
    ),
    "Unsupported file type": () => (
        <Page hint='A zip file is not a document the viewer can open, so it says "Unsupported document type" above the download button.'>
            <Viewer file="archive" />
        </Page>
    ),
    "Broken PDF": () => (
        <Page hint='A file that is called PDF but is not one gives the message "Failed to load PDF document".'>
            <Viewer file="brokenPdf" />
        </Page>
    ),
    "File not found": () => (
        <Page hint='Here the address returns a web page, not a file. The widget treats a web page as a PDF, so it shows the same "Failed to load PDF document" message.'>
            <Viewer file="missing" />
        </Page>
    )
};
