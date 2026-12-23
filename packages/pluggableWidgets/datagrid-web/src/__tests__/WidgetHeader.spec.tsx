import { render, screen } from "@testing-library/react";
import { ContainerProvider } from "brandi-react";
import { mockContainerProps, mockTexts } from "./test-utils";
import { DatagridContainerProps } from "../../typings/DatagridProps";
import { createDatagridContainer } from "../createDatagridContainer";
import { WidgetHeader } from "../WidgetHeader";

function renderHeader(overrides: Partial<DatagridContainerProps> = {}): void {
    const [container] = createDatagridContainer(
        mockContainerProps({ filtersPlaceholder: <input aria-label="Search" />, ...overrides })
    );
    render(
        <ContainerProvider container={container}>
            <WidgetHeader />
        </ContainerProvider>
    );
}

describe("Datagrid filter section", () => {
    it("exposes the filter section as a region named with the default system text", () => {
        renderHeader();

        expect(screen.getByRole("region", { name: "Filters" })).toContainElement(screen.getByLabelText("Search"));
    });

    it("names the region with a translated or overridden system text", () => {
        renderHeader({ texts: mockTexts({ filterSectionTitle: "Filteren" }) });

        expect(screen.getByRole("region", { name: "Filteren" })).toBeInTheDocument();
        expect(screen.queryByRole("region", { name: "Filters" })).not.toBeInTheDocument();
    });

    it("renders no region when there are no header widgets", () => {
        renderHeader({ filtersPlaceholder: undefined });

        expect(screen.queryByRole("region")).not.toBeInTheDocument();
    });
});
