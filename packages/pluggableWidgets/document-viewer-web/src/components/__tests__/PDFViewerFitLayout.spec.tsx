import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Document, Page } from "react-pdf";
import type { DocumentRendererProps } from "../documentRenderer";
import PDFViewer from "../PDFViewer";

jest.mock("react-pdf", () => ({
    Document: jest.fn((props: { children?: unknown }) => props.children ?? null),
    Page: jest.fn(() => null),
    pdfjs: {
        GlobalWorkerOptions: {} as { workerSrc: string },
        version: "4.8.69"
    }
}));

const LETTER_WIDTH = 612;

function buildProps(overrides: Partial<DocumentRendererProps> = {}): DocumentRendererProps {
    return {
        file: {
            status: "available",
            value: { uri: "https://apps.example.com/file/123.pdf", name: "file.pdf" }
        },
        pdfjsWorkerUrl: { status: "available", value: "https://apps.example.com/worker.js" },
        setDocumentStatus: jest.fn(),
        documentStatus: { status: "available" as never },
        widthUnit: "percentage",
        width: 100,
        ...overrides
    } as unknown as DocumentRendererProps;
}

function lastProps<T>(component: unknown): T {
    const calls = (component as jest.Mock).mock.calls;
    return calls[calls.length - 1][0];
}

function loadDocumentAndPage(): void {
    act(() =>
        lastProps<{ onLoadSuccess: (pdf: { numPages: number }) => void }>(Document).onLoadSuccess({ numPages: 1 })
    );
    act(() =>
        lastProps<{ onLoadSuccess?: (page: { originalWidth: number }) => void }>(Page).onLoadSuccess?.({
            originalWidth: LETTER_WIDTH
        })
    );
}

function renderedPageWidth(): number | undefined {
    const { width, scale = 1 } = lastProps<{ width?: number; scale?: number }>(Page);
    return width === undefined ? undefined : width * scale;
}

function reservedContentWidth(container: HTMLElement): number | undefined {
    const reserve = container.querySelector<HTMLCanvasElement>(
        ".widget-document-viewer-content > canvas[aria-hidden='true']"
    );
    return reserve ? reserve.width : undefined;
}

describe("PDFViewer fit to width layout", () => {
    const OriginalResizeObserver = window.ResizeObserver;
    let availableWidth: number;

    beforeEach(() => {
        (Page as unknown as jest.Mock).mockClear();
        window.ResizeObserver = class {
            constructor(private readonly callback: ResizeObserverCallback) {}
            observe(target: Element): void {
                this.callback(
                    [
                        {
                            target,
                            contentRect: { width: availableWidth } as DOMRect,
                            contentBoxSize: [{ inlineSize: availableWidth, blockSize: 600 }]
                        } as unknown as ResizeObserverEntry
                    ],
                    this as unknown as ResizeObserver
                );
            }
            unobserve(): void {}
            disconnect(): void {}
        } as unknown as typeof ResizeObserver;
    });

    afterEach(() => {
        window.ResizeObserver = OriginalResizeObserver;
    });

    it("keeps the page readable and scrollable in a very narrow widget", () => {
        availableWidth = 5;
        render(<PDFViewer {...buildProps({ widthUnit: "pixels", width: 120 })} />);
        loadDocumentAndPage();

        expect(renderedPageWidth()).toBe(200);
    });

    it("fits the page exactly when the widget is wider than the readable minimum", () => {
        availableWidth = 320;
        render(<PDFViewer {...buildProps()} />);
        loadDocumentAndPage();

        expect(renderedPageWidth()).toBe(320);
    });

    it("lets a content-sized parent size the viewer to the natural page width, whatever the zoom", () => {
        availableWidth = 900;
        const { container } = render(<PDFViewer {...buildProps()} />);
        loadDocumentAndPage();

        expect(reservedContentWidth(container)).toBe(LETTER_WIDTH);

        fireEvent.click(screen.getByLabelText("Zoom in"));
        fireEvent.click(screen.getByLabelText("Zoom in"));

        expect(reservedContentWidth(container)).toBe(LETTER_WIDTH);
    });

    it("does not reserve a width when the widget width is fit to content", () => {
        availableWidth = 900;
        const { container } = render(<PDFViewer {...buildProps({ widthUnit: "contentFit" })} />);
        loadDocumentAndPage();

        expect(reservedContentWidth(container)).toBeUndefined();
    });
});
