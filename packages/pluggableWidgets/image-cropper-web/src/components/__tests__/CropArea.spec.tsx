import { fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { cropAriaLabels } from "../../texts/cropAriaLabels";
import { imageCropperTextDefaults } from "../../texts/system-texts.defaults";
import { CropArea, type CropAreaProps } from "../CropArea";

function baseProps(overrides: Partial<CropAreaProps> = {}): CropAreaProps {
    return {
        src: "http://localhost/img.png",
        crop: undefined,
        onCropChange: jest.fn(),
        onCropComplete: jest.fn(),
        aspect: undefined,
        initialCropSize: 80,
        circular: false,
        resizable: true,
        boundaryWidth: 300,
        boundaryHeight: 300,
        onImageLoad: jest.fn(),
        zoom: 1,
        zoomAnchor: { x: 0.5, y: 0.5 },
        minZoom: 1,
        maxZoom: 4,
        setZoom: jest.fn(),
        wheelZoomMode: "off" as const,
        grayscale: true,
        imageRef: createRef<HTMLImageElement>(),
        loadErrorMessage: imageCropperTextDefaults.loadErrorMessage,
        ariaLabels: cropAriaLabels(key => imageCropperTextDefaults[key]),
        ...overrides
    };
}

describe("<CropArea>", () => {
    test("applies zoom scale and grayscale filter to the image (no CSS rotation)", () => {
        const { container } = render(<CropArea {...baseProps()} />);
        const img = container.querySelector("img")!;
        expect(img.style.transform).toContain("scale(1)");
        expect(img.style.transform).not.toContain("rotate(");
        expect(img.style.filter).toContain("grayscale(1)");
    });

    test("no grayscale filter when grayscale is false", () => {
        const { container } = render(<CropArea {...baseProps({ grayscale: false })} />);
        const img = container.querySelector("img")!;
        expect(img.style.filter === "" || img.style.filter === "none").toBe(true);
    });

    test("transformOrigin follows the zoomAnchor prop (fractions → percent)", () => {
        const { container } = render(<CropArea {...baseProps({ zoomAnchor: { x: 0.3, y: 0.35 } })} />);
        const img = container.querySelector("img")!;
        expect(img.style.transformOrigin).toBe("30% 35%");
    });

    test("transformOrigin ignores box movement (stays on the frozen anchor)", () => {
        // The image must stay stable while the box moves: origin depends ONLY on zoomAnchor,
        // NOT on the live crop. Moving the crop with the same anchor keeps the origin fixed.
        const anchor = { x: 0.5, y: 0.5 };
        const { container, rerender } = render(
            <CropArea {...baseProps({ zoomAnchor: anchor, crop: { unit: "%", x: 0, y: 0, width: 20, height: 20 } })} />
        );
        const img = container.querySelector("img")!;
        expect(img.style.transformOrigin).toBe("50% 50%");
        rerender(
            <CropArea
                {...baseProps({ zoomAnchor: anchor, crop: { unit: "%", x: 60, y: 70, width: 20, height: 20 } })}
            />
        );
        expect(img.style.transformOrigin).toBe("50% 50%");
    });

    test("seeds the box on image load at the configured initial crop size", () => {
        const onImageLoad = jest.fn();
        const { container } = render(<CropArea {...baseProps({ initialCropSize: 50, onImageLoad })} />);
        const img = container.querySelector("img")!;
        Object.defineProperty(img, "naturalWidth", { value: 400, configurable: true });
        Object.defineProperty(img, "naturalHeight", { value: 300, configurable: true });
        Object.defineProperty(img, "width", { value: 400, configurable: true });
        Object.defineProperty(img, "height", { value: 300, configurable: true });
        fireEvent.load(img);
        expect(onImageLoad).toHaveBeenCalledTimes(1);
        const [percentCrop] = onImageLoad.mock.calls[0];
        expect(percentCrop.width).toBeCloseTo(50, 5);
        // centered horizontally: x = (100 - 50) / 2 = 25
        expect(percentCrop.x).toBeCloseTo(25, 5);
    });
});
