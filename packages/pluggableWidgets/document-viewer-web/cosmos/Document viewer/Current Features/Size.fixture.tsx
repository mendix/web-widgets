import { Page } from "../../Demo";
import { Viewer } from "../../useDocumentViewer";

export default {
    "Fit to content": () => (
        <Page hint="With the width set to fit the content, the widget is as wide as the page of the PDF, 612 px for US Letter, plus the space around it, here 712 px.">
            <Viewer file="pdf" dimensions={{ widthUnit: "contentFit" }} />
        </Page>
    ),
    "Width in percent": () => (
        <Page hint="A width of 50% is half of the width of the container.">
            <Viewer file="pdf" dimensions={{ widthUnit: "percentage", width: 50 }} />
        </Page>
    ),
    "Width in pixels": () => (
        <Page hint="A width of 500 pixels is exactly 500 pixels, and the PDF page is made to fit it.">
            <Viewer file="pdf" dimensions={{ widthUnit: "pixels", width: 500 }} />
        </Page>
    ),
    "Height in pixels": () => (
        <Page hint="A height of 300 pixels is exactly 300 pixels, and the page scrolls inside.">
            <Viewer file="pdf" dimensions={{ heightUnit: "pixels", height: 300 }} />
        </Page>
    ),
    "Height in viewport": () => (
        <Page hint="A height of 50 viewport is half of the height of the browser window.">
            <Viewer file="pdf" dimensions={{ heightUnit: "percentageOfView", height: 50 }} />
        </Page>
    ),
    "Automatic height with a maximum": () => (
        <Page hint="With the height set to auto, the widget grows with its content up to the maximum height, here 320 pixels, and then scrolls.">
            <Viewer
                file="pdf"
                dimensions={{ heightUnit: "percentageOfWidth", maxHeightUnit: "pixels", maxHeight: 320 }}
            />
        </Page>
    )
};
