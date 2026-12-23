import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { ContainerProvider } from "brandi-react";
import { ListValueBuilder, SelectionMultiValueBuilder } from "@mendix/widget-plugin-test-utils";
import { GalleryContainerProps } from "../../../typings/GalleryProps";
import { createGalleryContainer } from "../../model/containers/createGalleryContainer";
import { mockContainerProps, mockTexts } from "../../utils/mock-container-props";
import { GalleryFooterControls } from "../GalleryFooterControls";

function renderFooter(overrides: Partial<GalleryContainerProps> = {}): void {
    const [container] = createGalleryContainer({ ...mockContainerProps(), ...overrides });
    render(
        <ContainerProvider container={container} isolated>
            <GalleryFooterControls />
        </ContainerProvider>
    );
}

function withSelected(count: number): Partial<GalleryContainerProps> {
    const datasource = new ListValueBuilder().withSize(5).build();
    const itemSelection = new SelectionMultiValueBuilder().withSelected(datasource.items!.slice(0, count)).build();
    return { datasource, itemSelection };
}

const loadMore: Partial<GalleryContainerProps> = {
    pagination: "loadMore",
    datasource: new ListValueBuilder().withSize(10).withHasMore(true).build()
};

describe("Gallery captions", () => {
    describe("selection counter", () => {
        it("shows the singular count text when one item is selected", () => {
            renderFooter(withSelected(1));

            expect(screen.getByText("1 item selected")).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Clear selection" })).toBeInTheDocument();
        });

        it("shows the plural count text when several items are selected", () => {
            renderFooter(withSelected(3));

            expect(screen.getByText("3 items selected")).toBeInTheDocument();
        });

        it("uses translated or overridden system texts", () => {
            renderFooter({
                ...withSelected(2),
                texts: mockTexts({
                    selectedCountTemplatePlural: "{1} items geselecteerd",
                    clearSelectionButtonLabel: "Selectie wissen"
                })
            });

            expect(screen.getByText("2 items geselecteerd")).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Selectie wissen" })).toBeInTheDocument();
        });

        it("falls back to the en_US texts when the runtime provides no texts", () => {
            renderFooter({ ...withSelected(1), texts: undefined });

            expect(screen.getByText("1 item selected")).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Clear selection" })).toBeInTheDocument();
        });
    });

    describe("load more button", () => {
        it("shows the default caption", () => {
            renderFooter(loadMore);

            expect(screen.getByRole("button", { name: "Load More" })).toBeInTheDocument();
        });

        it("uses a translated or overridden caption", () => {
            renderFooter({ ...loadMore, texts: mockTexts({ loadMoreButtonCaption: "Laad meer" }) });

            expect(screen.getByRole("button", { name: "Laad meer" })).toBeInTheDocument();
        });
    });
});
