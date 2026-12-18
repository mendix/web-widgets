import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { documentViewerPaneTitle, documentViewerTabs } from "../documentViewerPane";
import { SampleKey } from "../samples";
import { defaultDimensions, Dimensions, Viewer } from "../useDocumentViewer";

export default function Overview(): ReactElement {
    const [kind, setKind] = useState<SampleKey>("pdf");
    const [dimensions, setDimensions] = useState<Dimensions>(defaultDimensions);
    const tabs = documentViewerTabs(dimensions, kind, (key, value) => {
        if (key === "file") {
            setKind(value as SampleKey);
        } else {
            setDimensions(current => ({ ...current, [key]: value }));
        }
    });
    return (
        <StudioPro title={documentViewerPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Document viewer is for.</strong> It shows a file that is stored in the app, without
                leaving the page. A Mendix developer binds it to a file document, and the widget picks a viewer from the
                type of the file: PDF, Word, Excel, text, CSV, JSON or an image. People can page through a PDF, search
                in it, zoom and download the file.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Viewer key={kind} file={kind} dimensions={dimensions} />
        </StudioPro>
    );
}
