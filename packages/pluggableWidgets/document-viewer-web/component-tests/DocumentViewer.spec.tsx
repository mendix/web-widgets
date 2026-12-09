import pdfjsWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import DocumentViewer from "../src/DocumentViewer";
import type { DocumentViewerContainerProps } from "../typings/DocumentViewerProps";
import twoPagesLetterPdf from "./fixtures/two-pages-letter.pdf?url";

// The fixture is US Letter: 612 x 792 PDF points, drawn as 612 CSS px at zoom 1.
const LETTER_WIDTH = 612;
const VIEWER_WIDTH = 900;

function viewerProps(widthUnit: DocumentViewerContainerProps["widthUnit"]): DocumentViewerContainerProps {
    return {
        name: "documentViewer1",
        class: "",
        file: { status: "available", value: { uri: twoPagesLetterPdf, name: "two-pages-letter.pdf" } },
        pdfjsWorkerUrl: { status: "available", value: pdfjsWorkerUrl },
        widthUnit,
        width: 100,
        heightUnit: "pixels",
        height: 700,
        minHeightUnit: "none",
        minHeight: 0,
        maxHeightUnit: "none",
        maxHeight: 0,
        overflowY: "auto"
    } as DocumentViewerContainerProps;
}

async function renderViewer(
    widthUnit: DocumentViewerContainerProps["widthUnit"] = "percentage"
): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: VIEWER_WIDTH }}>
            <DocumentViewer {...viewerProps(widthUnit)} />
        </div>
    );
    await expect.element(screen.getByText("Hello component tests")).toBeInTheDocument();
    await expect.poll(() => pageWidth(screen)).toBeGreaterThan(0);
    return screen;
}

function rect(screen: RenderResult, selector: string): DOMRect {
    const element = screen.container.querySelector(selector);
    if (!element) {
        throw new Error(`No element matches ${selector}`);
    }
    return element.getBoundingClientRect();
}

function pageWidth(screen: RenderResult): number {
    return screen.container.querySelector(".react-pdf__Page__canvas")?.getBoundingClientRect().width ?? 0;
}

// The width a page fits to: the viewer's content box, without its padding and scrollbar gutter.
function availableWidth(screen: RenderResult): number {
    return Math.floor(rect(screen, ".widget-document-viewer-pdf-fit-area").width);
}

async function expectPageToFitTheViewer(screen: RenderResult): Promise<void> {
    await expect.poll(() => pageWidth(screen)).toBeCloseTo(availableWidth(screen), 0);
}

// "component" in "Hello component tests": the highlight must sit inside the line, centred on it
// vertically, and leave "Hello" and "tests" uncovered.
function coversOnlyTheMiddleWord(highlight: DOMRect, line: DOMRect): boolean {
    const middle = highlight.top + highlight.height / 2;
    return (
        highlight.left > line.left + line.width * 0.15 &&
        highlight.right < line.right - line.width * 0.15 &&
        middle > line.top &&
        middle < line.bottom
    );
}

async function searchFor(screen: RenderResult, query: string): Promise<void> {
    await screen.getByRole("button", { name: "Search in document" }).click();
    await userEvent.fill(screen.getByRole("searchbox", { name: "Search in document" }), query);
    await expect.element(screen.getByText("1 of 1")).toBeVisible();
}

describe("DocumentViewer with a PDF", () => {
    test("draws the first page at the PDF's own size when the widget fits its content", async () => {
        const screen = await renderViewer("contentFit");

        expect(pageWidth(screen)).toBeCloseTo(LETTER_WIDTH, 0);
        await expect.element(screen.getByRole("textbox", { name: "Page number" })).toHaveValue("1");
    });

    test("fits the first page to the width of the viewer", async () => {
        const screen = await renderViewer();

        await expectPageToFitTheViewer(screen);
        expect(availableWidth(screen)).toBeGreaterThan(LETTER_WIDTH);
    });

    test("goes to the next page", async () => {
        const screen = await renderViewer();

        await screen.getByRole("button", { name: "Go to next page" }).click();

        await expect.element(screen.getByText("Second page")).toBeInTheDocument();
        await expect.element(screen.getByRole("textbox", { name: "Page number" })).toHaveValue("2");
        await expect.element(screen.getByRole("button", { name: "Go to next page" })).toBeDisabled();
    });

    test("zooming in draws the page 1.2 times larger", async () => {
        const screen = await renderViewer();
        await expectPageToFitTheViewer(screen);

        await screen.getByRole("button", { name: "Zoom in" }).click();

        await expect.poll(() => pageWidth(screen)).toBeCloseTo(availableWidth(screen) * 1.2, 0);
    });

    test("places the search highlight on the matching words", async () => {
        const screen = await renderViewer();

        await searchFor(screen, "component");

        const highlight = rect(screen, ".widget-document-viewer-highlight.current");
        const line = screen.getByText("Hello component tests").element().getBoundingClientRect();
        expect(coversOnlyTheMiddleWord(highlight, line)).toBe(true);
    });

    test("keeps the search highlight on the words after zooming in", async () => {
        const screen = await renderViewer();
        await expectPageToFitTheViewer(screen);
        await screen.getByRole("button", { name: "Zoom in" }).click();
        await expect.poll(() => pageWidth(screen)).toBeCloseTo(availableWidth(screen) * 1.2, 0);

        await searchFor(screen, "component");

        const line = screen.getByText("Hello component tests").element().getBoundingClientRect();
        await expect
            .poll(() => coversOnlyTheMiddleWord(rect(screen, ".widget-document-viewer-highlight.current"), line))
            .toBe(true);
    });

    test("fit to width draws a zoomed page at the width of the viewer again", async () => {
        const screen = await renderViewer();
        await expectPageToFitTheViewer(screen);
        await screen.getByRole("button", { name: "Zoom in" }).click();
        await expect.poll(() => pageWidth(screen)).toBeGreaterThan(availableWidth(screen));

        await screen.getByRole("button", { name: "Fit to width" }).click();

        await expectPageToFitTheViewer(screen);
    });
});
