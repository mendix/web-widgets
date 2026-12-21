import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import { ContainerProvider } from "brandi-react";
import { list } from "@mendix/widget-plugin-test-utils";
import { GalleryContainerProps } from "../../../typings/GalleryProps";
import { createGalleryContainer } from "../../model/containers/createGalleryContainer";
import { mockContainerProps, mockTexts } from "../../utils/mock-container-props";
import { Pagination } from "../Pagination";

function renderPagination(overrides: Partial<GalleryContainerProps> = {}): void {
    const datasource = { ...list(10), totalCount: 25, hasMoreItems: true };
    const [container] = createGalleryContainer({
        ...mockContainerProps(),
        datasource,
        pageSize: 10,
        showPagingButtons: "always",
        ...overrides
    });
    render(
        <ContainerProvider container={container} isolated>
            <Pagination />
        </ContainerProvider>
    );
}

describe("Gallery pagination texts", () => {
    it("labels the pagination with the default system texts", () => {
        renderPagination();

        const pagination = screen.getByLabelText("Pagination");
        for (const name of ["Go to first page", "Go to previous page", "Go to next page", "Go to last page"]) {
            expect(within(pagination).getByRole("button", { name })).toBeInTheDocument();
        }
        expect(within(pagination).getByText("Currently showing 1 to 10 of 25")).toBeInTheDocument();
        expect(within(pagination).getByText("1 to 10 of 25")).toBeInTheDocument();
    });

    it("uses translated or overridden system texts", () => {
        renderPagination({
            texts: mockTexts({
                paginationAriaLabel: "Paginering",
                firstPageAriaLabel: "Eerste pagina",
                previousPageAriaLabel: "Vorige pagina",
                nextPageAriaLabel: "Volgende pagina",
                lastPageAriaLabel: "Laatste pagina",
                pagingStatusRangeWithTotal: "{1}-{2} van {3}",
                pagingStatusAriaLabel: "Weergegeven: {1}"
            })
        });

        const pagination = screen.getByLabelText("Paginering");
        for (const name of ["Eerste pagina", "Vorige pagina", "Volgende pagina", "Laatste pagina"]) {
            expect(within(pagination).getByRole("button", { name })).toBeInTheDocument();
        }
        expect(within(pagination).getByText("Weergegeven: 1-10 van 25")).toBeInTheDocument();
        expect(within(pagination).getByText("1-10 van 25")).toBeInTheDocument();
    });

    it("falls back to the en_US texts when the runtime provides no texts", () => {
        renderPagination({ texts: undefined });

        expect(screen.getByRole("button", { name: "Go to next page" })).toBeInTheDocument();
        expect(screen.getByText("Currently showing 1 to 10 of 25")).toBeInTheDocument();
    });
});
