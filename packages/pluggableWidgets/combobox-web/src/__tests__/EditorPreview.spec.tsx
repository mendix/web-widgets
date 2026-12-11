import { render, screen } from "@testing-library/react";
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

describe("editor preview", () => {
    beforeAll(() => setupIntersectionObserverStub());

    it("renders in design mode, where the Mendix client modules are not available", () => {
        const { preview } = jest.requireActual<typeof import("../Combobox.editorPreview")>("../Combobox.editorPreview");
        const Preview = (props: ComboboxPreviewProps): ReactNode => preview(props);

        render(<Preview {...previewProps({})} />);

        expect(screen.getByText("Countries")).toBeInTheDocument();
    });
});
