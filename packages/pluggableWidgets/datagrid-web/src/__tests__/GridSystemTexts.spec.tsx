import { render, screen, within } from "@testing-library/react";
import { ContainerProvider } from "brandi-react";
import { list, setupIntersectionObserverStub } from "@mendix/widget-plugin-test-utils";
import { column, mockContainerProps, mockTexts } from "./test-utils";
import { DatagridContainerProps } from "../../typings/DatagridProps";
import { createDatagridContainer } from "../createDatagridContainer";
import { GridHeader } from "../GridHeader";
import { WidgetFooter } from "../WidgetFooter";

setupIntersectionObserverStub();

beforeAll(() => {
    Object.defineProperty(global, "ResizeObserver", {
        writable: true,
        value: jest.fn().mockImplementation(() => ({
            observe: jest.fn(),
            unobserve: jest.fn(),
            disconnect: jest.fn()
        }))
    });
});

function renderGrid(overrides: Partial<DatagridContainerProps> = {}): void {
    const datasource = list(10);
    datasource.totalCount = 25;
    datasource.hasMoreItems = true;
    const [container] = createDatagridContainer(
        mockContainerProps({
            datasource,
            pageSize: 10,
            showPagingButtons: "always",
            columns: [column("Name", col => (col.sortable = true))],
            ...overrides
        })
    );
    render(
        <ContainerProvider container={container}>
            <GridHeader />
            <WidgetFooter />
        </ContainerProvider>
    );
}

describe("Datagrid system texts", () => {
    it("labels the pagination with the default system texts", () => {
        renderGrid();

        const pagination = screen.getByLabelText("Pagination");
        expect(within(pagination).getByRole("button", { name: "Go to first page" })).toBeDisabled();
        expect(within(pagination).getByRole("button", { name: "Go to previous page" })).toBeDisabled();
        expect(within(pagination).getByRole("button", { name: "Go to next page" })).toBeEnabled();
        expect(within(pagination).getByRole("button", { name: "Go to last page" })).toBeEnabled();
        expect(within(pagination).getByText("Currently showing 1 to 10 of 25")).toBeInTheDocument();
        expect(within(pagination).getByText("1 to 10 of 25")).toBeInTheDocument();
    });

    it("labels the column selector and sortable headers with the default system texts", () => {
        renderGrid();

        expect(screen.getByRole("button", { name: "Column selector" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "sort Name" })).toBeInTheDocument();
    });

    it("uses translated or overridden system texts", () => {
        renderGrid({
            texts: mockTexts({
                paginationAriaLabel: "Paginering",
                firstPageAriaLabel: "Eerste pagina",
                previousPageAriaLabel: "Vorige pagina",
                nextPageAriaLabel: "Volgende pagina",
                lastPageAriaLabel: "Laatste pagina",
                pagingStatusRangeWithTotal: "{1}-{2} van {3}",
                pagingStatusAriaLabel: "Weergegeven: {1}",
                columnSelectorLabel: "Kolommen",
                sortColumnAriaLabel: "Sorteer op {1}"
            })
        });

        const pagination = screen.getByLabelText("Paginering");
        for (const name of ["Eerste pagina", "Vorige pagina", "Volgende pagina", "Laatste pagina"]) {
            expect(within(pagination).getByRole("button", { name })).toBeInTheDocument();
        }
        expect(within(pagination).getByText("Weergegeven: 1-10 van 25")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Kolommen" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Sorteer op Name" })).toBeInTheDocument();
    });

    it("shows the range without a total when the total count is unknown", () => {
        const datasource = list(10);
        datasource.hasMoreItems = true;
        datasource.totalCount = undefined;
        renderGrid({ datasource, texts: mockTexts({ pagingStatusRange: "{1} t/m {2}" }) });

        expect(screen.getByText("1 t/m 10")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Go to last page" })).not.toBeInTheDocument();
    });

    it("shows the loaded item count of the total for virtual scrolling", () => {
        renderGrid({
            pagination: "virtualScrolling",
            showNumberOfRows: true,
            texts: mockTexts({ pagingStatusCountWithTotal: "{1} van {2}" })
        });

        expect(screen.getByText("10 van 25")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Go to next page" })).not.toBeInTheDocument();
    });

    it("falls back to the en_US texts when the runtime provides no texts", () => {
        renderGrid({ texts: undefined as unknown as DatagridContainerProps["texts"] });

        expect(screen.getByRole("button", { name: "Go to next page" })).toBeInTheDocument();
        expect(screen.getByText("Currently showing 1 to 10 of 25")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Column selector" })).toBeInTheDocument();
    });
});
