import { Page } from "../../Demo";
import { Viewer } from "../../useDocumentViewer";

const hint =
    "Zoom in makes the document 1.2 times larger and zoom out 0.8 times. Fit to width goes back to the start. The zoom stops at 30% and at 1000%, where the button is disabled.";

export default {
    PDF: () => (
        <Page hint={hint}>
            <Viewer file="pdf" />
        </Page>
    ),
    Word: () => (
        <Page hint={hint}>
            <Viewer file="docx" />
        </Page>
    ),
    Image: () => (
        <Page hint={hint}>
            <Viewer file="png" />
        </Page>
    )
};
