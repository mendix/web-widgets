import { renderHook, waitFor } from "@testing-library/react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { usePDFHighlightPositions } from "../usePDFHighlightPositions";
import type { SearchMatch } from "../usePDFSearch";

const PAGE_WIDTH = 600;
const PAGE_HEIGHT = 800;

function viewport({ scale }: { scale: number }): { width: number; transform: number[] } {
    return { width: PAGE_WIDTH * scale, transform: [scale, 0, 0, -scale, 0, PAGE_HEIGHT * scale] };
}

function buildDoc(): PDFDocumentProxy {
    const page = {
        getViewport: viewport,
        getTextContent: async () => ({
            items: [{ str: "abcdefghij", transform: [10, 0, 0, 10, 100, 700], width: 100 }]
        })
    };
    return { getPage: async () => page } as unknown as PDFDocumentProxy;
}

const matches: SearchMatch[] = [{ page: 1, itemIndex: 0, matchStart: 2, matchEnd: 4 } as SearchMatch];

describe("usePDFHighlightPositions", () => {
    beforeEach(() => {
        jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    });

    afterEach(() => jest.restoreAllMocks());

    it("positions highlights at the zoom level when the page has its natural size", async () => {
        const doc = buildDoc();
        const { result } = renderHook(() => usePDFHighlightPositions(doc, 1, 2, undefined, matches));

        await waitFor(() => expect(result.current).toHaveLength(1));
        expect(result.current[0]).toMatchObject({ x: 240, y: 180, width: 40, height: 20 });
    });

    it("positions highlights on the page scaled to the fit width and then zoomed", async () => {
        const doc = buildDoc();
        // 900px fit width on a 600pt page is 1.5x, zoomed 2x gives an effective scale of 3.
        const { result } = renderHook(() => usePDFHighlightPositions(doc, 1, 2, 900, matches));

        await waitFor(() => expect(result.current).toHaveLength(1));
        expect(result.current[0]).toMatchObject({ x: 360, y: 270, width: 60, height: 30 });
    });
});
