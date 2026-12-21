import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dynamic, EditableValueBuilder, ReferenceValueBuilder } from "@mendix/widget-plugin-test-utils";
import { CheckboxRadioSelectionContainerProps } from "../../typings/CheckboxRadioSelectionProps";
import CheckboxRadioSelection from "../CheckboxRadioSelection";
import { optionSelectorTextDefaults } from "../texts/system-texts.defaults";

function enumAttribute(universe: string[]): CheckboxRadioSelectionContainerProps["attributeEnumeration"] {
    return new EditableValueBuilder<string>().withUniverse(...universe).build();
}

const dutchTexts = mockTexts(optionSelectorTextDefaults, { noOptionsText: "Geen opties beschikbaar" });

const defaultProps: CheckboxRadioSelectionContainerProps = {
    name: "optionSelector1",
    id: "optionSelector1",
    source: "context",
    optionsSourceType: "enumeration",
    attributeEnumeration: enumAttribute([]),
    attributeBoolean: new EditableValueBuilder<boolean>().build(),
    attributeAssociation: new ReferenceValueBuilder().build(),
    staticAttribute: new EditableValueBuilder<string>().build(),
    optionsSourceStaticDataSource: [],
    optionsSourceAssociationCaptionType: "attribute",
    optionsSourceDatabaseCaptionType: "attribute",
    optionsSourceCustomContentType: "no",
    customEditability: "default",
    customEditabilityExpression: dynamic.available(false),
    readOnlyStyle: "bordered",
    ariaRequired: dynamic.available(false),
    controlType: "radio",
    texts: mockTexts(optionSelectorTextDefaults)
};

describe("Option Selector system texts", () => {
    it("shows the no options text when there are no options", () => {
        render(<CheckboxRadioSelection {...defaultProps} texts={dutchTexts} />);

        expect(screen.getByText("Geen opties beschikbaar")).toBeInTheDocument();
    });

    it("shows the no options text while the attribute is unavailable", () => {
        const attributeEnumeration = new EditableValueBuilder<string>().isUnavailable().build();
        render(
            <CheckboxRadioSelection {...defaultProps} attributeEnumeration={attributeEnumeration} texts={dutchTexts} />
        );

        expect(screen.getByText("Geen opties beschikbaar")).toBeInTheDocument();
    });

    it("doesn't show the no options text when there are options", () => {
        render(
            <CheckboxRadioSelection
                {...defaultProps}
                attributeEnumeration={enumAttribute(["a", "b"])}
                texts={dutchTexts}
            />
        );

        expect(screen.getAllByRole("radio")).toHaveLength(2);
        expect(screen.queryByText("Geen opties beschikbaar")).not.toBeInTheDocument();
    });

    it("shows the no options text of the new language after a re-render", () => {
        const { rerender } = render(<CheckboxRadioSelection {...defaultProps} />);
        expect(screen.getByText("No options available")).toBeInTheDocument();

        rerender(
            <CheckboxRadioSelection {...defaultProps} attributeEnumeration={enumAttribute([])} texts={dutchTexts} />
        );

        expect(screen.getByText("Geen opties beschikbaar")).toBeInTheDocument();
        expect(screen.queryByText("No options available")).not.toBeInTheDocument();
    });
});
