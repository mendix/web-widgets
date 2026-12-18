import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { Big } from "big.js";
import { ValueStatus } from "mendix";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { ImageCropperContainerProps } from "../../typings/ImageCropperProps";
import { ImageCropper } from "../ImageCropper";
import { imageCropperTextDefaults } from "../texts/system-texts.defaults";

const dutchTexts = mockTexts(imageCropperTextDefaults, {
    loadErrorMessage: "Kan deze afbeelding niet laden.",
    cropAreaAriaLabel: "Selectiegebied",
    nwDragHandleAriaLabel: "Greep linksboven",
    nDragHandleAriaLabel: "Greep boven",
    neDragHandleAriaLabel: "Greep rechtsboven",
    eDragHandleAriaLabel: "Greep rechts",
    seDragHandleAriaLabel: "Greep rechtsonder",
    sDragHandleAriaLabel: "Greep onder",
    swDragHandleAriaLabel: "Greep linksonder",
    wDragHandleAriaLabel: "Greep links"
});

function makeProps(overrides: Partial<ImageCropperContainerProps> = {}): ImageCropperContainerProps {
    return {
        name: "imageCrop",
        class: "",
        image: {
            status: ValueStatus.Available,
            value: { uri: "http://localhost/img.png", name: "img.png" },
            readOnly: false,
            validation: undefined,
            setValidator: jest.fn(),
            setValue: jest.fn(),
            setThumbnailSize: jest.fn()
        },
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

function loadImage(container: HTMLElement): void {
    const img = container.querySelector("img") as HTMLImageElement;
    for (const [key, value] of Object.entries({ naturalWidth: 400, naturalHeight: 300, width: 400, height: 300 })) {
        Object.defineProperty(img, key, { value, configurable: true });
    }
    fireEvent.load(img);
}

describe("ImageCropper crop area system texts", () => {
    beforeEach(() => {
        global.fetch = jest.fn().mockRejectedValue(new Error("no network in tests")) as jest.Mock;
    });

    test("shows the load error message when the image fails to load", () => {
        const { container } = render(<ImageCropper {...makeProps()} />);

        fireEvent.error(container.querySelector("img") as HTMLImageElement);

        expect(screen.getByText("Kan deze afbeelding niet laden.")).toBeInTheDocument();
    });

    test("shows the English load error message by default", () => {
        const { container } = render(<ImageCropper {...makeProps({ texts: mockTexts(imageCropperTextDefaults) })} />);

        fireEvent.error(container.querySelector("img") as HTMLImageElement);

        expect(
            screen.getByText(
                "Could not load this image. If it is a remote image, the server must allow cross-origin access."
            )
        ).toBeInTheDocument();
    });

    test("names the crop area and its drag handles", () => {
        const { container } = render(<ImageCropper {...makeProps()} />);

        loadImage(container);

        expect(screen.getByRole("group", { name: "Selectiegebied" })).toBeInTheDocument();
        const handles = screen
            .getAllByRole("button", { name: /^Greep / })
            .map(handle => handle.getAttribute("aria-label"));
        expect(handles).toEqual([
            "Greep linksboven",
            "Greep boven",
            "Greep rechtsboven",
            "Greep rechts",
            "Greep rechtsonder",
            "Greep onder",
            "Greep linksonder",
            "Greep links"
        ]);
    });

    test("names the crop area and its drag handles in English by default", () => {
        const { container } = render(<ImageCropper {...makeProps({ texts: mockTexts(imageCropperTextDefaults) })} />);

        loadImage(container);

        expect(
            screen.getByRole("group", { name: "Use the arrow keys to move the crop selection area" })
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", {
                name: "Use the arrow keys to move the north west drag handle to change the crop selection area"
            })
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", {
                name: "Use the left and right arrow keys to move the east drag handle to change the crop selection area"
            })
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", {
                name: "Use the left and right arrow keys to move the west drag handle to change the crop selection area"
            })
        ).toBeInTheDocument();
    });

    test("follows the texts of a new language after a re-render", () => {
        const props = makeProps({ texts: mockTexts(imageCropperTextDefaults) });
        const { container, rerender } = render(<ImageCropper {...props} />);
        loadImage(container);

        rerender(<ImageCropper {...props} texts={dutchTexts} />);

        expect(screen.getByRole("group", { name: "Selectiegebied" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Greep rechtsonder" })).toBeInTheDocument();
    });
});
