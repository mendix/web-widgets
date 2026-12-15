import "@testing-library/jest-dom";
import { render } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { SignatureContainerProps } from "../../../typings/SignatureProps";
import { signatureTextDefaults } from "../../texts/system-texts.defaults";
import { SignatureComponent } from "../Signature";

jest.mock("signature_pad", () => ({
    __esModule: true,
    default: jest.fn().mockImplementation(function (this: any) {
        this.on = jest.fn();
        this.off = jest.fn();
        this.redraw = jest.fn();
        this.addEventListener = jest.fn();
        this.isEmpty = jest.fn(() => true);
    })
}));

global.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn()
}));

const defaultProps: SignatureContainerProps = {
    name: "signature",
    class: "mx-signature",
    imageSource: new EditableValueBuilder<string>()
        .isUnavailable()
        .build() as unknown as SignatureContainerProps["imageSource"],
    penType: "ballpoint",
    penColor: "#000000",
    widthUnit: "pixels",
    width: 300,
    heightUnit: "pixels",
    height: 200,
    minHeightUnit: "none",
    minHeight: 0,
    maxHeightUnit: "none",
    maxHeight: 0,
    overflowY: "auto",
    showGrid: false,
    gridBorderColor: "#cccccc",
    gridCellHeight: 20,
    gridCellWidth: 20,
    gridBorderWidth: 1,
    ariaRequired: dynamic.available(false),
    texts: mockTexts(signatureTextDefaults)
};

function getCanvas(container: HTMLElement): HTMLCanvasElement {
    return container.querySelector("canvas.widget-signature-canvas") as HTMLCanvasElement;
}

describe("SignatureComponent system texts", () => {
    it("labels the canvas and its fallback content with the aria label system text", () => {
        const texts = mockTexts(signatureTextDefaults, { ariaLabel: "Handtekening canvas" });
        const { container } = render(<SignatureComponent {...defaultProps} texts={texts} />);

        const canvas = getCanvas(container);
        expect(canvas).toHaveAttribute("aria-label", "Handtekening canvas");
        expect(canvas.querySelector("p")).toHaveTextContent("Handtekening canvas");
    });

    it("shows the aria label of the new language after a re-render", () => {
        const { container, rerender } = render(<SignatureComponent {...defaultProps} />);
        expect(getCanvas(container)).toHaveAttribute("aria-label", "Signature canvas");

        const texts = mockTexts(signatureTextDefaults, { ariaLabel: "Handtekening canvas" });
        rerender(<SignatureComponent {...defaultProps} texts={texts} />);

        const canvas = getCanvas(container);
        expect(canvas).toHaveAttribute("aria-label", "Handtekening canvas");
        expect(canvas.querySelector("p")).toHaveTextContent("Handtekening canvas");
    });
});
