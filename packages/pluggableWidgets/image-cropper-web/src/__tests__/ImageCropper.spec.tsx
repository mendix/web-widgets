import { act, fireEvent, render, screen } from "@testing-library/react";
import { Big } from "big.js";
import { ValueStatus } from "mendix";
import { Ref } from "react";
import type { Crop, PixelCrop } from "react-image-crop";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { actionValue, dynamic } from "@mendix/widget-plugin-test-utils";
import type { ImageCropperContainerProps } from "../../typings/ImageCropperProps";

// Capture the container's callbacks via a mocked CropArea. Real ReactCrop only fires
// onComplete on pointer drags, which jsdom cannot simulate — so we drive the wiring directly.
interface CapturedCropArea {
    onImageLoad: (percentCrop: Crop, pixelCrop: PixelCrop) => void;
    onCropComplete: (pixelCrop: PixelCrop) => void;
    onUserInteractStart?: () => void;
    setZoom: (next: number) => void;
    wheelZoomMode: string;
    crop: Crop | undefined;
}
let captured: CapturedCropArea;

jest.mock("../components/CropArea", () => ({
    CropArea: (props: {
        imageRef: Ref<HTMLImageElement>;
        onImageLoad: CapturedCropArea["onImageLoad"];
        onCropComplete: CapturedCropArea["onCropComplete"];
        onUserInteractStart?: CapturedCropArea["onUserInteractStart"];
        setZoom: CapturedCropArea["setZoom"];
        wheelZoomMode: string;
        crop: Crop | undefined;
    }) => {
        captured = {
            onImageLoad: props.onImageLoad,
            onCropComplete: props.onCropComplete,
            onUserInteractStart: props.onUserInteractStart,
            setZoom: props.setZoom,
            wheelZoomMode: props.wheelZoomMode,
            crop: props.crop
        };
        return (
            <img
                alt=""
                ref={node => {
                    if (node) {
                        Object.defineProperty(node, "naturalWidth", { value: 400, configurable: true });
                        Object.defineProperty(node, "naturalHeight", { value: 300, configurable: true });
                        Object.defineProperty(node, "width", { value: 400, configurable: true });
                        Object.defineProperty(node, "height", { value: 300, configurable: true });
                    }
                    if (typeof props.imageRef === "function") {
                        props.imageRef(node);
                    } else if (props.imageRef) {
                        (props.imageRef as { current: HTMLImageElement | null }).current = node;
                    }
                }}
            />
        );
    }
}));

import { ImageCropper } from "../ImageCropper";
import { imageCropperTextDefaults } from "../texts/system-texts.defaults";

type ImageProp = ImageCropperContainerProps["image"];
type WebImage = NonNullable<ImageProp["value"]>;

const PIXEL_CROP: PixelCrop = { unit: "px", x: 10, y: 10, width: 100, height: 100 };
const PERCENT_CROP: Crop = { unit: "%", x: 5, y: 5, width: 50, height: 50 };

function makeImageProp(overrides: Partial<ImageProp> = {}): ImageProp {
    return {
        status: ValueStatus.Available,
        value: { uri: "http://localhost/img.png", name: "img.png" } as WebImage,
        readOnly: false,
        validation: undefined,
        setValidator: jest.fn(),
        setValue: jest.fn(),
        setThumbnailSize: jest.fn(),
        ...overrides
    } as ImageProp;
}

function makeProps(overrides: Partial<ImageCropperContainerProps> = {}): ImageCropperContainerProps {
    return {
        name: "imageCrop",
        class: "",
        style: undefined,
        tabIndex: 0,
        image: makeImageProp(),
        cropShape: "rect",
        aspectRatio: "free",
        customAspectWidth: dynamic.available(new Big(1)),
        customAspectHeight: dynamic.available(new Big(1)),
        texts: mockTexts(imageCropperTextDefaults),
        boundaryWidth: 300,
        boundaryHeight: 300,
        initialCropSize: 80,
        resizableEnabled: true,
        zoomEnabled: true,
        showZoomSlider: true,
        wheelZoomMode: "onWithCtrl",
        minZoom: new Big(1),
        maxZoom: new Big(4),
        outputFormat: "png",
        outputQuality: new Big(0.92),
        outputSize: "original",
        enableRotation: true,
        enableGrayscale: false,
        showResetButton: true,
        onCropAction: actionValue(),
        ...overrides
    };
}

// Flush cropImage's async chain: microtasks + toBlob's setTimeout(0).
async function flushApply(): Promise<void> {
    await act(async () => {
        jest.runOnlyPendingTimers();
        await Promise.resolve();
        await Promise.resolve();
    });
}

describe("<ImageCropper>", () => {
    beforeEach(() => {
        jest.useFakeTimers();
        global.fetch = jest.fn().mockRejectedValue(new Error("no-net")) as jest.Mock;
        // jsdom lacks blob URL APIs used by the live-preview hook (Reset drives it too).
        (URL as unknown as { createObjectURL: () => string }).createObjectURL = () => "blob:test";
        (URL as unknown as { revokeObjectURL: () => void }).revokeObjectURL = () => undefined;
    });
    afterEach(() => {
        jest.runOnlyPendingTimers();
        jest.useRealTimers();
        jest.clearAllMocks();
    });

    test("renders skeleton while image is loading", () => {
        const props = makeProps({ image: makeImageProp({ status: ValueStatus.Loading, value: undefined }) });
        const { container } = render(<ImageCropper {...props} />);
        expect(container.querySelector(".widget-image-cropper--loading")).not.toBeNull();
    });

    test("renders empty state when image has no value", () => {
        const props = makeProps({ image: makeImageProp({ value: undefined }) });
        render(<ImageCropper {...props} />);
        expect(screen.getByText("No uploaded image to crop")).toBeInTheDocument();
    });

    test("does NOT auto-apply on initial image load (no data mutation without user intent)", async () => {
        const image = makeImageProp();
        render(<ImageCropper {...makeProps({ image })} />);
        act(() => {
            captured.onImageLoad(PERCENT_CROP, PIXEL_CROP);
        });
        await flushApply();
        expect(image.setValue).not.toHaveBeenCalled();
    });

    test("auto-applies on crop release (setValue called once with a File)", async () => {
        const image = makeImageProp();
        render(<ImageCropper {...makeProps({ image })} />);
        act(() => {
            captured.onImageLoad(PERCENT_CROP, PIXEL_CROP);
            captured.onUserInteractStart?.();
            captured.onCropComplete(PIXEL_CROP);
        });
        await flushApply();
        expect(image.setValue).toHaveBeenCalledTimes(1);
        expect((image.setValue as jest.Mock).mock.calls[0][0]).toBeInstanceOf(File);
    });

    test("debounces zoom changes into a single apply", async () => {
        const image = makeImageProp();
        render(<ImageCropper {...makeProps({ image })} />);
        act(() => {
            captured.onImageLoad(PERCENT_CROP, PIXEL_CROP);
            captured.onUserInteractStart?.();
            captured.onCropComplete(PIXEL_CROP);
        });
        await flushApply();
        (image.setValue as jest.Mock).mockClear();

        act(() => {
            captured.setZoom(1.5);
            captured.setZoom(2);
            captured.setZoom(2.5);
        });
        // before the debounce window elapses, nothing applied
        expect(image.setValue).not.toHaveBeenCalled();
        await act(async () => {
            jest.advanceTimersByTime(400);
        });
        await flushApply();
        expect(image.setValue).toHaveBeenCalledTimes(1);
    });

    test("fires onCropAction after an applied crop", async () => {
        const action = actionValue();
        const image = makeImageProp();
        render(<ImageCropper {...makeProps({ image, onCropAction: action })} />);
        act(() => {
            captured.onImageLoad(PERCENT_CROP, PIXEL_CROP);
            captured.onUserInteractStart?.();
            captured.onCropComplete(PIXEL_CROP);
        });
        await flushApply();
        expect(action.execute).toHaveBeenCalledTimes(1);
    });

    test("read-only image does not apply on crop release", async () => {
        const image = makeImageProp({ readOnly: true });
        render(<ImageCropper {...makeProps({ image })} />);
        act(() => {
            captured.onImageLoad(PERCENT_CROP, PIXEL_CROP);
            captured.onCropComplete(PIXEL_CROP);
        });
        await flushApply();
        expect(image.setValue).not.toHaveBeenCalled();
    });

    test("shows zoom slider when zoomEnabled && showZoomSlider", () => {
        const { container } = render(<ImageCropper {...makeProps({ zoomEnabled: true, showZoomSlider: true })} />);
        expect(container.querySelector(".widget-image-cropper__zoom")).not.toBeNull();
    });

    test("hides slider when showZoomSlider is false (wheel zoom still wired via CropArea)", () => {
        const { container } = render(<ImageCropper {...makeProps({ zoomEnabled: true, showZoomSlider: false })} />);
        expect(container.querySelector(".widget-image-cropper__zoom")).toBeNull();
        // CropArea (wheel-zoom owner) still rendered
        expect(container.querySelector("img")).not.toBeNull();
    });

    test("hides slider when zoom disabled entirely", () => {
        const { container } = render(<ImageCropper {...makeProps({ zoomEnabled: false, showZoomSlider: true })} />);
        expect(container.querySelector(".widget-image-cropper__zoom")).toBeNull();
    });

    test("passes wheelZoomMode=off to CropArea when zoomEnabled is false", () => {
        render(<ImageCropper {...makeProps({ zoomEnabled: false, wheelZoomMode: "on" })} />);
        expect(captured.wheelZoomMode).toBe("off");
    });

    test("reset restores the captured original via setValue", async () => {
        const blob = new Blob(["x"], { type: "image/png" });
        global.fetch = jest.fn().mockResolvedValue({ ok: true, blob: () => Promise.resolve(blob) }) as jest.Mock;
        const image = makeImageProp();
        render(<ImageCropper {...makeProps({ image, showResetButton: true })} />);
        await act(async () => {
            await Promise.resolve();
            await Promise.resolve();
        });
        (image.setValue as jest.Mock).mockClear();
        fireEvent.click(screen.getByRole("button", { name: "Reset crop" }));
        await flushApply();
        expect((image.setValue as jest.Mock).mock.calls[0]?.[0]).toBeInstanceOf(File);
    });

    test("reset re-seeds the default cropbox instead of clearing it", async () => {
        const blob = new Blob(["x"], { type: "image/png" });
        global.fetch = jest.fn().mockResolvedValue({ ok: true, blob: () => Promise.resolve(blob) }) as jest.Mock;
        const image = makeImageProp();
        render(<ImageCropper {...makeProps({ image, showResetButton: true })} />);
        await act(async () => {
            await Promise.resolve();
            await Promise.resolve();
        });
        // Seed then move the box off its default so we can prove reset restores the default.
        act(() => {
            captured.onImageLoad(PERCENT_CROP, PIXEL_CROP);
        });
        fireEvent.click(screen.getByRole("button", { name: "Reset crop" }));
        await flushApply();
        // Box is re-seeded (not undefined) to the default 80%-centered percent crop.
        expect(captured.crop).toBeDefined();
        expect(captured.crop!.unit).toBe("%");
        expect(captured.crop!.width).toBeCloseTo(80, 5);
        // centered horizontally: x = (100 - 80) / 2 = 10
        expect(captured.crop!.x).toBeCloseTo(10, 5);
    });

    test("reset re-seeds the cropbox at a configured initial crop size", async () => {
        const blob = new Blob(["x"], { type: "image/png" });
        global.fetch = jest.fn().mockResolvedValue({ ok: true, blob: () => Promise.resolve(blob) }) as jest.Mock;
        const image = makeImageProp();
        render(<ImageCropper {...makeProps({ image, showResetButton: true, initialCropSize: 50 })} />);
        await act(async () => {
            await Promise.resolve();
            await Promise.resolve();
        });
        act(() => {
            captured.onImageLoad(PERCENT_CROP, PIXEL_CROP);
        });
        fireEvent.click(screen.getByRole("button", { name: "Reset crop" }));
        await flushApply();
        expect(captured.crop).toBeDefined();
        expect(captured.crop!.unit).toBe("%");
        expect(captured.crop!.width).toBeCloseTo(50, 5);
        // centered horizontally: x = (100 - 50) / 2 = 25
        expect(captured.crop!.x).toBeCloseTo(25, 5);
    });

    test("reset button disabled when original capture failed", async () => {
        global.fetch = jest.fn().mockRejectedValue(new Error("CORS")) as jest.Mock;
        render(<ImageCropper {...makeProps({ showResetButton: true })} />);
        await act(async () => {
            await Promise.resolve();
            await Promise.resolve();
        });
        expect(screen.getByRole("button", { name: "Reset crop" })).toBeDisabled();
    });

    test("system texts flow through to the toolbar", () => {
        render(
            <ImageCropper
                {...makeProps({
                    enableRotation: true,
                    showResetButton: true,
                    texts: mockTexts(imageCropperTextDefaults, {
                        resetCaption: "Herstellen",
                        resetAriaLabel: "Uitsnede herstellen",
                        rotateLeftLabel: "Naar links draaien"
                    })
                })}
            />
        );
        expect(screen.getByLabelText("Naar links draaien")).toBeInTheDocument();
        const resetBtn = screen.getByRole("button", { name: "Uitsnede herstellen" });
        expect(resetBtn).toHaveTextContent("Herstellen");
    });
});
