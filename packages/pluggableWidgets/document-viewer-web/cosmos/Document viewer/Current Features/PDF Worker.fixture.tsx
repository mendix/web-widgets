import { Page } from "../../Demo";
import { Viewer } from "../../useDocumentViewer";

export default {
    "Worker given": () => (
        <Page hint="The PDF.js worker URL gives the address of the script that draws PDFs. Here it is a script from this site, so the PDF opens without a network.">
            <Viewer file="pdf" worker="local" />
        </Page>
    ),
    "Worker unavailable": () => (
        <Page hint='When the worker address is not available, the widget shows the error "Failed to load PDF document : pdfjsWorker unavailable".'>
            <Viewer file="pdf" worker="unavailable" />
        </Page>
    ),
    "Worker loading": () => (
        <Page hint="While the worker address is loading, the widget shows the toolbar and no page.">
            <Viewer file="pdf" worker="loading" />
        </Page>
    ),
    "Worker left empty": () => (
        <Page hint="With an empty address the widget asks unpkg.com for the worker script that matches its PDF.js version. This page needs a network, so the PDF only opens when unpkg.com can be reached.">
            <Viewer file="pdf" worker="empty" />
        </Page>
    ),
    "Worker not set": () => (
        <Page hint="Without the property the widget shows the toolbar and no page.">
            <Viewer file="pdf" worker="none" />
        </Page>
    )
};
