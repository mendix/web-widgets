import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { ColorPickerContainerProps } from "../../typings/ColorPickerProps";
import { ColorPicker } from "../ColorPicker";
import { colorPickerTextDefaults } from "../texts/system-texts.defaults";

const dutchTexts = mockTexts(colorPickerTextDefaults, {
    invalidFormatMessage: "De opgegeven kleurcode is ongeldig, gebruik bijvoorbeeld {1}"
});

function makeProps(color: string, overrides: Partial<ColorPickerContainerProps> = {}): ColorPickerContainerProps {
    return {
        name: "colorPicker",
        id: "colorPicker1",
        colorAttribute: new EditableValueBuilder<string>().withValue(color).build(),
        advanced: true,
        mode: "input",
        type: "sketch",
        format: "hex",
        defaultColors: [],
        texts: mockTexts(colorPickerTextDefaults),
        ...overrides
    };
}

describe("ColorPicker system texts", () => {
    beforeEach(() => {
        jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("shows the invalid format message with the sample format for a wrong color value", () => {
        render(<ColorPicker {...makeProps("not-a-color", { texts: dutchTexts })} />);

        expect(
            screen.getByText("De opgegeven kleurcode is ongeldig, gebruik bijvoorbeeld '#0d0', '#d0d0d0'")
        ).toBeInTheDocument();
    });

    it("puts the sample of the configured format in the message", () => {
        render(<ColorPicker {...makeProps("#ffffff", { format: "rgb" })} />);

        expect(
            screen.getByText("Invalid format, color value should be of format like 'rgb(115,159,159)'")
        ).toBeInTheDocument();
    });

    it("shows no message for a valid color value", () => {
        render(<ColorPicker {...makeProps("#ffffff", { texts: dutchTexts })} />);

        expect(screen.queryByText(/De opgegeven kleurcode is ongeldig/)).not.toBeInTheDocument();
    });

    it("uses the invalid format message for a wrong default color", () => {
        const props = makeProps("#ffffff", { defaultColors: [{ color: "red" }], texts: dutchTexts });
        render(<ColorPicker {...props} />);

        expect(
            screen.getByText(
                "Configuration error in widget colorPicker1: red, De opgegeven kleurcode is ongeldig, gebruik bijvoorbeeld '#0d0', '#d0d0d0'"
            )
        ).toBeInTheDocument();
    });

    it("shows the message of the new language after a re-render", () => {
        const props = makeProps("not-a-color");
        const { rerender } = render(<ColorPicker {...props} />);
        expect(
            screen.getByText("Invalid format, color value should be of format like '#0d0', '#d0d0d0'")
        ).toBeInTheDocument();

        rerender(<ColorPicker {...props} texts={dutchTexts} />);

        expect(
            screen.getByText("De opgegeven kleurcode is ongeldig, gebruik bijvoorbeeld '#0d0', '#d0d0d0'")
        ).toBeInTheDocument();
    });
});
