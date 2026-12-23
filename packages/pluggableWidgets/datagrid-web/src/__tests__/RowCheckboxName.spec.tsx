import { render, screen } from "@testing-library/react";
import { list, SelectionMultiValueBuilder, setupIntersectionObserverStub } from "@mendix/widget-plugin-test-utils";
import { mockContainerProps, mockTexts } from "./test-utils";
import { DatagridContainerProps } from "../../typings/DatagridProps";
import Datagrid from "../Datagrid";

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

function renderGrid(texts?: DatagridContainerProps["texts"]): void {
    render(
        <Datagrid
            {...mockContainerProps({
                datasource: list(2),
                itemSelection: new SelectionMultiValueBuilder().build(),
                ...(texts && { texts })
            })}
        />
    );
}

describe("row selection checkbox", () => {
    it("is named with the select row text and the row number", () => {
        renderGrid();

        expect(screen.getByRole("checkbox", { name: "Select row 1" })).toBeInTheDocument();
        expect(screen.getByRole("checkbox", { name: "Select row 2" })).toBeInTheDocument();
    });

    it("puts the row number where the translation places it", () => {
        renderGrid(mockTexts({ selectRowAriaLabel: "{1}e rij selecteren" }));

        expect(screen.getByRole("checkbox", { name: "1e rij selecteren" })).toBeInTheDocument();
        expect(screen.getByRole("checkbox", { name: "2e rij selecteren" })).toBeInTheDocument();
    });
});
