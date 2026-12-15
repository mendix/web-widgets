import { render, screen } from "@testing-library/react";
import { Big } from "big.js";
import { ValueStatus } from "mendix";
import { ReactElement } from "react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { ImageCropperContainerProps } from "../../typings/ImageCropperProps";
import { ImageCropper } from "../ImageCropper";
import { imageCropperTextDefaults } from "../texts/system-texts.defaults";
import { TextsService } from "../texts/Texts.service";

jest.mock("../components/CropArea", () => ({
    CropArea: (): ReactElement => <img alt="" />
}));

jest.mock("../texts/Texts.service", () => {
    const actual = jest.requireActual("../texts/Texts.service");
    return {
        ...actual,
        TextsService: jest.fn(
            (...args: ConstructorParameters<typeof actual.TextsService>) => new actual.TextsService(...args)
        )
    };
});

type ImageProp = ImageCropperContainerProps["image"];

function makeImageProp(overrides: Partial<ImageProp> = {}): ImageProp {
    return {
        status: ValueStatus.Available,
        value: { uri: "http://localhost/img.png", name: "img.png" },
        readOnly: false,
        validation: undefined,
        setValidator: jest.fn(),
        setValue: jest.fn(),
        setThumbnailSize: jest.fn(),
        ...overrides
    } as ImageProp;
}

const dutchTexts = mockTexts(imageCropperTextDefaults, {
    grayscaleCaption: "Grijstinten",
    resetCaption: "Herstellen",
    zoomCaption: "Zoomen",
    noImageCaption: "Geen afbeelding om bij te snijden",
    rotateLeftLabel: "Naar links draaien",
    rotateRightLabel: "Naar rechts draaien",
    grayscaleAriaLabel: "Grijstinten aan of uit",
    resetAriaLabel: "Uitsnede herstellen",
    zoomAriaLabel: "Zoomniveau"
});

function makeProps(overrides: Partial<ImageCropperContainerProps> = {}): ImageCropperContainerProps {
    return {
        name: "imageCrop",
        class: "",
        image: makeImageProp(),
        cropShape: "rect",
        aspectRatio: "free",
        customAspectWidth: dynamic.available(new Big(1)),
        customAspectHeight: dynamic.available(new Big(1)),
        boundaryWidth: 300,
        boundaryHeight: 300,
        initialCropSize: 80,
        resizableEnabled: true,
        zoomEnabled: true,
        showZoomSlider: true,
        wheelZoomMode: "onWithCtrl",
        minZoom: new Big(1),
        maxZoom: new Big(4),
        enableRotation: true,
        enableGrayscale: true,
        showResetButton: true,
        outputFormat: "png",
        outputSize: "original",
        outputQuality: 90,
        texts: dutchTexts,
        ...overrides
    } as ImageCropperContainerProps;
}

describe("ImageCropper system texts", () => {
    beforeEach(() => {
        global.fetch = jest.fn().mockRejectedValue(new Error("no network in tests")) as jest.Mock;
    });

    test("names the rotate buttons", () => {
        render(<ImageCropper {...makeProps()} />);

        expect(screen.getByRole("button", { name: "Naar links draaien" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Naar rechts draaien" })).toBeInTheDocument();
    });

    test("names the grayscale toggle with its aria label and shows its caption", () => {
        render(<ImageCropper {...makeProps()} />);

        expect(screen.getByRole("button", { name: "Grijstinten aan of uit" })).toHaveTextContent("Grijstinten");
    });

    test("names the reset button with its aria label and shows its caption", () => {
        render(<ImageCropper {...makeProps()} />);

        expect(screen.getByRole("button", { name: "Uitsnede herstellen" })).toHaveTextContent("Herstellen");
    });

    test("names the zoom slider with its aria label and shows its caption", () => {
        render(<ImageCropper {...makeProps()} />);

        expect(screen.getByRole("slider", { name: "Zoomniveau" })).toBeInTheDocument();
        expect(screen.getByText("Zoomen")).toBeInTheDocument();
    });

    test("shows the no image message when no image is bound", () => {
        render(<ImageCropper {...makeProps({ image: makeImageProp({ value: undefined }) })} />);

        expect(screen.getByText("Geen afbeelding om bij te snijden")).toBeInTheDocument();
    });

    test("shows the texts of the new language after a re-render", async () => {
        const props = makeProps({ texts: mockTexts(imageCropperTextDefaults) });
        const { rerender } = render(<ImageCropper {...props} />);
        expect(screen.getByRole("button", { name: "Reset crop" })).toHaveTextContent("Reset");

        rerender(<ImageCropper {...props} texts={dutchTexts} />);

        expect(await screen.findByRole("button", { name: "Uitsnede herstellen" })).toHaveTextContent("Herstellen");
        expect(screen.queryByRole("button", { name: "Reset crop" })).not.toBeInTheDocument();
    });

    test("builds the texts service once per widget instance", () => {
        jest.mocked(TextsService).mockClear();
        const props = makeProps();
        const { rerender } = render(<ImageCropper {...props} />);

        rerender(<ImageCropper {...props} />);
        rerender(<ImageCropper {...props} texts={mockTexts(imageCropperTextDefaults)} />);

        expect(TextsService).toHaveBeenCalledTimes(1);
    });
});
