import { Big } from "big.js";
import { ValueStatus } from "mendix";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dragBy } from "@mendix/component-tests/pointer";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { actionValue, dynamic } from "@mendix/widget-plugin-test-utils";
import { ImageCropper } from "../src/ImageCropper";
import { imageCropperTextDefaults } from "../src/texts/system-texts.defaults";
import type { ImageCropperContainerProps } from "../typings/ImageCropperProps";

const NATURAL_WIDTH = 800;
const NATURAL_HEIGHT = 600;
// Fitted into a 400px square boundary, the 4:3 image shows at half its natural size: 400 x 300.
const BOUNDARY = 400;
const DISPLAY_WIDTH = 400;
const DISPLAY_HEIGHT = 300;
const DISPLAY_SCALE = NATURAL_WIDTH / DISPLAY_WIDTH;

type Box = { x: number; y: number; width: number; height: number };
type ImageProp = ImageCropperContainerProps["image"];

// Red encodes the column and green the row, so any pixel of a crop tells where in the source it came from.
function positionImage(): string {
    const canvas = document.createElement("canvas");
    canvas.width = NATURAL_WIDTH;
    canvas.height = NATURAL_HEIGHT;
    const context = canvas.getContext("2d")!;
    const data = context.createImageData(NATURAL_WIDTH, NATURAL_HEIGHT);
    for (let y = 0; y < NATURAL_HEIGHT; y++) {
        for (let x = 0; x < NATURAL_WIDTH; x++) {
            const i = (y * NATURAL_WIDTH + x) * 4;
            data.data[i] = Math.floor((x * 256) / NATURAL_WIDTH);
            data.data[i + 1] = Math.floor((y * 256) / NATURAL_HEIGHT);
            data.data[i + 3] = 255;
        }
    }
    context.putImageData(data, 0, 0);
    return canvas.toDataURL("image/png");
}

const IMAGE_URI = positionImage();

// The source pixel a color came from, to within one color step (3.1px across, 2.3px down).
function sourceOf([r, g]: number[]): { x: number; y: number } {
    return { x: ((r + 0.5) * NATURAL_WIDTH) / 256, y: ((g + 0.5) * NATURAL_HEIGHT) / 256 };
}
const COLOR_STEP = NATURAL_WIDTH / 256;

function imageProp(): ImageProp {
    return {
        status: ValueStatus.Available,
        value: { uri: IMAGE_URI, name: "photo.png" },
        readOnly: false,
        validation: undefined,
        setValidator: vi.fn(),
        setValue: vi.fn(),
        setThumbnailSize: vi.fn()
    } as unknown as ImageProp;
}

function cropperProps(patch: Partial<ImageCropperContainerProps> = {}): ImageCropperContainerProps {
    return {
        name: "imageCropper1",
        class: "",
        image: imageProp(),
        cropShape: "rect",
        aspectRatio: "free",
        customAspectWidth: dynamic.available(new Big(1)),
        customAspectHeight: dynamic.available(new Big(1)),
        texts: mockTexts(imageCropperTextDefaults),
        initialCropSize: 80,
        onCropAction: actionValue(),
        boundaryWidth: BOUNDARY,
        boundaryHeight: BOUNDARY,
        resizableEnabled: true,
        enableRotation: false,
        enableGrayscale: false,
        showResetButton: false,
        zoomEnabled: false,
        showZoomSlider: false,
        wheelZoomMode: "off",
        minZoom: new Big(1),
        maxZoom: new Big(4),
        outputFormat: "png",
        outputQuality: new Big(1),
        outputSize: "original",
        ...patch
    };
}

async function renderCropper(props: ImageCropperContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: 600 }}>
            <button type="button">Before</button>
            <ImageCropper {...props} />
        </div>
    );
    await expect.element(selectionLocator(screen)).toBeVisible();
    // The selection can render before the fitted image size, which lands in a later render as an inline size.
    await expect.poll(() => image(screen)!.style.width).not.toBe("");
    return screen;
}

function image(screen: RenderResult): HTMLImageElement | null {
    return screen.container.querySelector<HTMLImageElement>(".widget-image-cropper__canvas img");
}

function selectionLocator(screen: RenderResult): ReturnType<typeof screen.getByRole> {
    return screen.getByRole("group", { name: "Use the arrow keys to move the crop selection area" });
}

function handle(screen: RenderResult, ord: "se" | "nw"): ReturnType<typeof page.elementLocator> {
    return page.elementLocator(screen.container.querySelector(`.ReactCrop__drag-handle.ord-${ord}`)!);
}

// The selection in screen px, relative to the displayed image.
function selection(screen: RenderResult): Box {
    const box = selectionLocator(screen).element().getBoundingClientRect();
    const img = image(screen)!.getBoundingClientRect();
    return { x: box.x - img.x, y: box.y - img.y, width: box.width, height: box.height };
}

async function savedFile(props: ImageCropperContainerProps): Promise<File> {
    await expect.poll(() => vi.mocked(props.image.setValue).mock.calls.length).toBeGreaterThan(0);
    return vi.mocked(props.image.setValue).mock.lastCall![0] as File;
}

async function pixels(file: File): Promise<{ width: number; height: number; at: (x: number, y: number) => number[] }> {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(bitmap, 0, 0);
    return {
        width: bitmap.width,
        height: bitmap.height,
        at: (x, y) => Array.from(context.getImageData(x, y, 1, 1).data)
    };
}

// The saved image must be the part of the source under the selection on screen.
async function expectSavedRegion(file: File, onScreen: Box): Promise<void> {
    const expected = {
        x: onScreen.x * DISPLAY_SCALE,
        y: onScreen.y * DISPLAY_SCALE,
        width: onScreen.width * DISPLAY_SCALE,
        height: onScreen.height * DISPLAY_SCALE
    };
    const saved = await pixels(file);
    expect(saved.width).toBeCloseTo(expected.width, -1);
    expect(saved.height).toBeCloseTo(expected.height, -1);

    const topLeft = sourceOf(saved.at(0, 0));
    const bottomRight = sourceOf(saved.at(saved.width - 1, saved.height - 1));
    expect(Math.abs(topLeft.x - expected.x)).toBeLessThanOrEqual(COLOR_STEP * 2);
    expect(Math.abs(topLeft.y - expected.y)).toBeLessThanOrEqual(COLOR_STEP * 2);
    expect(Math.abs(bottomRight.x - (expected.x + expected.width))).toBeLessThanOrEqual(COLOR_STEP * 2);
    expect(Math.abs(bottomRight.y - (expected.y + expected.height))).toBeLessThanOrEqual(COLOR_STEP * 2);
}

describe("ImageCropper", () => {
    test("fits the image into the boundary and starts with a centered selection of the initial size", async () => {
        const screen = await renderCropper(cropperProps());

        const img = image(screen)!.getBoundingClientRect();
        expect(img.width).toBeCloseTo(DISPLAY_WIDTH, 0);
        expect(img.height).toBeCloseTo(DISPLAY_HEIGHT, 0);
        const box = selection(screen);
        expect(box.width).toBeCloseTo(DISPLAY_WIDTH * 0.8, 0);
        expect(box.height).toBeCloseTo(DISPLAY_HEIGHT * 0.8, 0);
        expect(box.x).toBeCloseTo((DISPLAY_WIDTH - box.width) / 2, 0);
        expect(box.y).toBeCloseTo((DISPLAY_HEIGHT - box.height) / 2, 0);
    });

    test("dragging the selection moves it by the distance dragged and saves the region under it", async () => {
        const props = cropperProps();
        const screen = await renderCropper(props);
        const before = selection(screen);

        await dragBy(selectionLocator(screen), 30, 20);

        await expect.poll(() => selection(screen).x).toBeCloseTo(before.x + 30, 0);
        const after = selection(screen);
        expect(after.y).toBeCloseTo(before.y + 20, 0);
        expect(after.width).toBeCloseTo(before.width, 0);
        expect(after.height).toBeCloseTo(before.height, 0);
        await expectSavedRegion(await savedFile(props), after);
        expect(props.onCropAction!.execute).toHaveBeenCalledTimes(1);
    });

    test("keeps the selection inside the image when dragged past its edge", async () => {
        const screen = await renderCropper(cropperProps());
        const before = selection(screen);

        await dragBy(selectionLocator(screen), 500, -500);

        await expect.poll(() => selection(screen).x + before.width).toBeCloseTo(DISPLAY_WIDTH, 0);
        expect(selection(screen).y).toBeCloseTo(0, 0);
        expect(selection(screen).width).toBeCloseTo(before.width, 0);
        const frame = screen.container.querySelector(".widget-image-cropper__canvas")!.getBoundingClientRect();
        const box = selectionLocator(screen).element().getBoundingClientRect();
        expect(box.right).toBeLessThanOrEqual(frame.right + 0.5);
        expect(box.top).toBeGreaterThanOrEqual(frame.top - 0.5);
    });

    test("dragging a corner handle resizes the selection by the distance dragged and saves the new region", async () => {
        const props = cropperProps();
        const screen = await renderCropper(props);
        const before = selection(screen);

        await dragBy(handle(screen, "se"), -100, -60);

        await expect.poll(() => selection(screen).width).toBeCloseTo(before.width - 100, 0);
        const after = selection(screen);
        expect(after.height).toBeCloseTo(before.height - 60, 0);
        expect(after.x).toBeCloseTo(before.x, 0);
        expect(after.y).toBeCloseTo(before.y, 0);
        await expectSavedRegion(await savedFile(props), after);
    });

    test("holds a 16:9 aspect ratio while resizing, on screen and in the saved image", async () => {
        const props = cropperProps({ aspectRatio: "landscape16x9" });
        const screen = await renderCropper(props);
        const before = selection(screen);
        expect(before.width / before.height).toBeCloseTo(16 / 9, 1);

        await dragBy(handle(screen, "nw"), 80, 10);

        await expect.poll(() => selection(screen).width).toBeCloseTo(before.width - 80, 0);
        const after = selection(screen);
        expect(after.height).toBeCloseTo((after.width * 9) / 16, 0);
        expect(after.x + after.width).toBeCloseTo(before.x + before.width, 0);
        expect(after.y + after.height).toBeCloseTo(before.y + before.height, 0);
        const saved = await pixels(await savedFile(props));
        expect(saved.width / saved.height).toBeCloseTo(16 / 9, 1);
    });

    // Known bug: moving the selection with the arrow keys never saves, because only a pointer drag marks the
    // change as the user's (onDragStart), so commitCrop keeps the new box without applying it.
    test.fails("saves the moved region when the selection is moved with the arrow keys", async () => {
        const props = cropperProps();
        const screen = await renderCropper(props);
        const before = selection(screen);

        await screen.getByRole("button", { name: "Before" }).click();
        await userEvent.tab();
        await expect.element(selectionLocator(screen)).toHaveFocus();
        await userEvent.keyboard("{Shift>}{ArrowRight}{ArrowRight}{/Shift}");

        await expect.poll(() => selection(screen).x).toBeCloseTo(before.x + 20, 0);
        await expectSavedRegion(await savedFile(props), selection(screen));
    });
});
