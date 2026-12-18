import { ReactElement } from "react";
import { Page } from "../../Demo";
import { Viewer } from "../../useDocumentViewer";

export default function Download(): ReactElement {
    return (
        <Page hint="The download button opens the file in a new window and adds target=window to its address, which tells the Mendix runtime to send it as a download.">
            <Viewer file="docx" />
        </Page>
    );
}
