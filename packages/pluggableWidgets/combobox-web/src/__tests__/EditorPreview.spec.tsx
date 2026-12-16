import { render, RenderResult, screen } from "@testing-library/react";
import { ReactNode } from "react";
import { setupIntersectionObserverStub } from "@mendix/widget-plugin-test-utils";
import { ComboboxPreviewProps } from "../../typings/ComboboxProps";

// Studio Pro's design mode provides React but not the Mendix client modules the runtime selectors use.
jest.mock("mendix/filters/builders", () => {
    throw new Error("Studio Pro design mode does not provide mendix/filters/builders");
});

function Dropzone({ children, caption }: { children: ReactNode; caption?: string }): ReactNode {
    return (
        <div>
            {caption}
            {children}
        </div>
    );
}

const slot = { widgetCount: 0, renderer: Dropzone };

function previewProps(overrides: Partial<ComboboxPreviewProps>): ComboboxPreviewProps {
    return {
        readOnly: false,
        renderMode: "design",
        translate: text => text,
        source: "database",
        optionsSourceType: "association",
        attributeEnumeration: "",
        attributeBoolean: "",
        optionsSourceDatabaseDataSource: { caption: "Countries" },
        optionsSourceDatabaseItemSelection: "Single",
        optionsSourceAssociationCaptionType: "attribute",
        optionsSourceDatabaseCaptionType: "attribute",
        optionsSourceAssociationCaptionAttribute: "",
        optionsSourceDatabaseCaptionAttribute: "Name",
        optionsSourceAssociationCaptionExpression: "",
        optionsSourceDatabaseCaptionExpression: "",
        databaseAttributeString: "Code",
        optionsSourceDatabaseValueAttribute: "Code",
        attributeAssociation: "",
        optionsSourceAssociationDataSource: null,
        staticAttribute: "",
        optionsSourceStaticDataSource: [],
        emptyOptionText: "",
        noOptionsText: "",
        clearable: true,
        optionsSourceAssociationCustomContentType: "no",
        optionsSourceAssociationCustomContent: slot,
        optionsSourceDatabaseCustomContentType: "no",
        optionsSourceDatabaseCustomContent: slot,
        staticDataSourceCustomContentType: "no",
        showFooter: false,
        menuFooterContent: slot,
        selectionMethod: "checkbox",
        selectedItemsStyle: "text",
        selectAllButton: false,
        selectAllButtonCaption: "",
        customEditability: "default",
        customEditabilityExpression: "",
        readOnlyStyle: "bordered",
        onChangeEvent: null,
        onChangeDatabaseEvent: null,
        onEnterEvent: null,
        onLeaveEvent: null,
        onChangeFilterInputEvent: null,
        ariaRequired: "",
        ariaLabel: "",
        clearButtonAriaLabel: "",
        removeValueAriaLabel: "",
        a11ySelectedValue: "",
        a11yOptionsAvailable: "",
        a11yNoOptions: "",
        a11yInstructions: "",
        lazyLoading: true,
        loadingType: "spinner",
        selectedItemsSorting: "none",
        filterType: "contains",
        filterInputDebounceInterval: 200,
        ...overrides
    };
}

const staticEntries = [
    { staticDataSourceValue: "one", staticDataSourceCaption: "One", staticDataSourceCustomContent: slot },
    { staticDataSourceValue: "two", staticDataSourceCaption: "Two", staticDataSourceCustomContent: slot }
];

function renderPreview(overrides: Partial<ComboboxPreviewProps> = {}): RenderResult {
    const { preview } = jest.requireActual<typeof import("../Combobox.editorPreview")>("../Combobox.editorPreview");
    const Preview = (props: ComboboxPreviewProps): ReactNode => preview(props);
    return render(<Preview {...previewProps(overrides)} />);
}

describe("editor preview", () => {
    beforeAll(() => setupIntersectionObserverStub());

    it("renders in design mode, where the Mendix client modules are not available", () => {
        renderPreview();

        expect(screen.getByText("Countries")).toBeInTheDocument();
        expect(screen.queryByText("CUSTOM CONTENT")).toBeNull();
    });

    it.each(["yes", "listItem"] as const)("shows a custom content dropzone in the input area for '%s'", type => {
        renderPreview({ optionsSourceDatabaseCustomContentType: type });

        expect(screen.getByText("CUSTOM CONTENT")).toBeInTheDocument();
        expect(screen.queryByText("Countries")).toBeNull();
    });

    it("shows a dropzone per static entry in the open menu", () => {
        renderPreview({
            source: "static",
            optionsSourceStaticDataSource: staticEntries,
            staticDataSourceCustomContentType: "listItem"
        });

        expect(screen.getAllByRole("option").map(option => option.textContent)).toEqual([
            "Custom content for One",
            "Custom content for Two"
        ]);
    });

    it("shows the static entry captions without custom content", () => {
        renderPreview({ source: "static", optionsSourceStaticDataSource: staticEntries, showFooter: true });

        expect(screen.getAllByRole("option").map(option => option.textContent)).toEqual(["One", "Two"]);
    });

    it("shows a footer dropzone in the open menu", () => {
        renderPreview({ showFooter: true });

        expect(screen.getByText("Place footer widget here")).toBeInTheDocument();
    });
});
