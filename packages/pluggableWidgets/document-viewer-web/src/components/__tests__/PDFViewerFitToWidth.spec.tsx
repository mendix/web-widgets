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

function loadDocument(): void {
    const calls = (Document as unknown as jest.Mock).mock.calls;
    const { onLoadSuccess } = calls[calls.length - 1][0] as { onLoadSuccess: (pdf: { numPages: number }) => void };
    act(() => onLoadSuccess({ numPages: 1 }));
}

function lastPageProps(): { width?: number; scale?: number } {
    const calls = (Page as unknown as jest.Mock).mock.calls;
    return calls[calls.length - 1][0];
}

function renderedPageWidth(): number | undefined {
    const { width, scale = 1 } = lastPageProps();
    return width === undefined ? undefined : width * scale;
}

describe("PDFViewer fit to width", () => {
    const OriginalResizeObserver = window.ResizeObserver;
    let availableWidth = 900;
    let observers: Array<{ callback: ResizeObserverCallback; targets: Element[] }> = [];
    let clientWidthSpy: jest.SpyInstance;
    let rectSpy: jest.SpyInstance;

    function rect(): DOMRect {
        return {
            width: availableWidth,
            height: 600,
            top: 0,
            left: 0,
            right: availableWidth,
            bottom: 600,
            x: 0,
            y: 0,
            toJSON: () => ({})
        } as DOMRect;
    }

    function resizeAvailableWidth(width: number): void {
        availableWidth = width;
        act(() => {
            for (const observer of observers) {
                const entries = observer.targets.map(
                    target =>
                        ({
                            target,
                            contentRect: rect(),
                            borderBoxSize: [{ inlineSize: width, blockSize: 600 }],
                            contentBoxSize: [{ inlineSize: width, blockSize: 600 }]
                        }) as unknown as ResizeObserverEntry
                );
                observer.callback(entries, {} as ResizeObserver);
            }
        });
    }

    beforeEach(() => {
        availableWidth = 900;
        observers = [];
        (Page as unknown as jest.Mock).mockClear();
        clientWidthSpy = jest
            .spyOn(HTMLElement.prototype, "clientWidth", "get")
            .mockImplementation(() => availableWidth);
        rectSpy = jest.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(rect);
        window.ResizeObserver = class {
            private readonly entry: { callback: ResizeObserverCallback; targets: Element[] };
            constructor(callback: ResizeObserverCallback) {
                this.entry = { callback, targets: [] };
                observers.push(this.entry);
            }
            observe(target: Element): void {
                this.entry.targets.push(target);
                this.entry.callback(
                    [
                        {
                            target,
                            contentRect: rect(),
                            borderBoxSize: [{ inlineSize: availableWidth, blockSize: 600 }],
                            contentBoxSize: [{ inlineSize: availableWidth, blockSize: 600 }]
                        } as unknown as ResizeObserverEntry
                    ],
                    this as unknown as ResizeObserver
                );
            }
            unobserve(target: Element): void {
                this.entry.targets = this.entry.targets.filter(t => t !== target);
            }
            disconnect(): void {
                this.entry.targets = [];
            }
        } as unknown as typeof ResizeObserver;
    });

    afterEach(() => {
        clientWidthSpy.mockRestore();
        rectSpy.mockRestore();
        window.ResizeObserver = OriginalResizeObserver;
    });

    it("initially renders the page at the available width of the widget", () => {
        render(<PDFViewer {...buildProps()} />);
        loadDocument();

        expect(renderedPageWidth()).toBeCloseTo(900, 0);
    });

    it("fits the page to the available width again after zooming in", () => {
        render(<PDFViewer {...buildProps()} />);
        loadDocument();

        fireEvent.click(screen.getByLabelText("Zoom in"));
        fireEvent.click(screen.getByLabelText("Zoom in"));
        fireEvent.click(screen.getByLabelText("Fit to width"));

        expect(renderedPageWidth()).toBeCloseTo(900, 0);
    });

    it("shrinks the page when the widget gets narrower", () => {
        render(<PDFViewer {...buildProps()} />);
        loadDocument();

        resizeAvailableWidth(500);

        expect(renderedPageWidth()).toBeCloseTo(500, 0);
    });

    it("keeps the natural page size when the widget width is fit to content", () => {
        render(<PDFViewer {...buildProps({ widthUnit: "contentFit" })} />);
        loadDocument();

        expect(lastPageProps().width).toBeUndefined();
        expect(lastPageProps().scale ?? 1).toBe(1);
    });
});
