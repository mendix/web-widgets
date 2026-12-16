import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { SignatureContainerProps } from "../../typings/SignatureProps";
import { SignatureComponent } from "../components/Signature";

jest.mock("signature_pad", () => ({
    __esModule: true,
    default: jest.fn().mockImplementation(function (this: Record<string, unknown>) {
        this.on = jest.fn();
        this.off = jest.fn();
        this.redraw = jest.fn();
        this.clear = jest.fn();
        this.addEventListener = jest.fn();
        this.isEmpty = jest.fn(() => true);
    })
}));

global.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn()
}));

function signatureProps(validation?: string): SignatureContainerProps {
    return {
        name: "signature",
        class: "",
        imageSource: new EditableValueBuilder<string>()
            .withValidation(validation)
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
        ariaLabel: dynamic.available("Signature pad"),
        ariaRequired: dynamic.available(false)
    };
}

describe("Signature validation", () => {
    it("connects the drawing area to the validation message", () => {
        render(<SignatureComponent {...signatureProps("Please sign")} />);

        const canvas = screen.getByLabelText("Signature pad");
        const messageId = canvas.getAttribute("aria-describedby");
        expect(messageId).toMatch(/-validation-message$/);
        expect(document.getElementById(messageId!)).toHaveTextContent("Please sign");
        expect(screen.getByRole("alert")).toHaveAttribute("id", messageId);
    });

    it("leaves the drawing area unconnected without a message", () => {
        render(<SignatureComponent {...signatureProps()} />);

        expect(screen.getByLabelText("Signature pad")).not.toHaveAttribute("aria-describedby");
        expect(screen.queryByRole("alert")).toBeNull();
    });

    it("gives each signature its own message", () => {
        render(
            <>
                <SignatureComponent {...signatureProps("First")} />
                <SignatureComponent {...signatureProps("Second")} />
            </>
        );

        const [first, second] = screen.getAllByLabelText("Signature pad");
        expect(document.getElementById(first.getAttribute("aria-describedby")!)).toHaveTextContent("First");
        expect(document.getElementById(second.getAttribute("aria-describedby")!)).toHaveTextContent("Second");
    });
});
