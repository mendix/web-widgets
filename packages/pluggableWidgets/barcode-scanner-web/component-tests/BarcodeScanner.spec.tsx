import { describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { actionValue, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { BarcodeScanner } from "../src/BarcodeScanner";
import type { BarcodeFormatEnum, BarcodeScannerContainerProps } from "../typings/BarcodeScannerProps";

// The fake camera plays fixtures/camera.mjpeg (componentTests.fakeCamera in package.json): one white 1280×720
// frame with a 290 px QR code in the middle and an EAN-13 in the bottom-left corner, at x 40–328, y 480–680.
const FRAME_WIDTH = 1280;
const FRAME_HEIGHT = 720;
const QR_SIZE = 290;
const QR_TEXT = "https://example.com/scanned";
const EAN13_TEXT = "5901234123457";
// Not in the frame: the widget keeps scanning, so the preview stays live while a test looks at it.
const ABSENT_FORMAT: BarcodeFormatEnum = "PDF_417";
// The mask dims everything outside the target area with rgba(0, 0, 0, 0.7) over the white frame.
const DIMMED_WHITE = 255 * 0.3;

type Luminance = (x: number, y: number) => number;

function scannerProps(patch: Partial<BarcodeScannerContainerProps> = {}): BarcodeScannerContainerProps {
    return {
        name: "barcodeScanner1",
        class: "",
        datasource: new EditableValueBuilder<string>().build(),
        showMask: true,
        useAllFormats: true,
        barcodeFormats: [],
        onDetect: actionValue(),
        widthUnit: "pixels",
        width: 640,
        heightUnit: "pixels",
        height: 360,
        // Chromium has BarcodeDetector only on some platforms (macOS, not Linux); ZXing runs the same everywhere.
        detectionLogic: "zxing",
        ...patch
    };
}

function onlyFormat(barcodeFormat: BarcodeFormatEnum): Partial<BarcodeScannerContainerProps> {
    return { useAllFormats: false, barcodeFormats: [{ barcodeFormat }] };
}

function scanner(screen: RenderResult): HTMLElement {
    return screen.container.querySelector<HTMLElement>(".mx-barcode-scanner")!;
}

async function renderLiveScanner(props: BarcodeScannerContainerProps, parentWidth = 800): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: parentWidth }}>
            <BarcodeScanner {...props} />
        </div>
    );
    await expect
        .poll(() => screen.container.querySelector("video")?.readyState ?? 0, { timeout: 10_000 })
        .toBeGreaterThanOrEqual(HTMLMediaElement.HAVE_CURRENT_DATA);
    return screen;
}

// What the page shows over the element, read from a screenshot.
async function paintedLuminance(element: HTMLElement): Promise<Luminance> {
    const image = new Image();
    image.src = `data:image/png;base64,${await page.screenshot({ element, save: false })}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    return (x, y) => {
        const i = (Math.floor(y) * canvas.width + Math.floor(x)) * 4;
        return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    };
}

// The bounding box of the dark pixels between `left` and `right`.
function darkBox(luminance: Luminance, left: number, right: number, height: number): DOMRect {
    let [top, bottom, start, end] = [height, 0, right, left];
    for (let y = 0; y < height; y++) {
        for (let x = left; x < right; x++) {
            if (luminance(x, y) < 128) {
                [top, bottom, start, end] = [
                    Math.min(top, y),
                    Math.max(bottom, y + 1),
                    Math.min(start, x),
                    Math.max(end, x + 1)
                ];
            }
        }
    }
    return new DOMRect(start, top, end - start, bottom - top);
}

describe("BarcodeScanner", () => {
    test("reads the QR code in the target area, stores its text in the attribute and runs the on-detect action", async () => {
        const props = scannerProps({ showMask: true });

        await render(<BarcodeScanner {...props} />);

        await expect.poll(() => props.datasource.setValue, { timeout: 10_000 }).toHaveBeenCalledWith(QR_TEXT);
        expect(props.datasource.setValue).toHaveBeenCalledTimes(1);
        expect(props.onDetect!.execute).toHaveBeenCalledTimes(1);
    });

    test("without the mask, reads a barcode anywhere in the camera image", async () => {
        const props = scannerProps({ showMask: false, ...onlyFormat("EAN_13") });

        await render(<BarcodeScanner {...props} />);

        await expect.poll(() => props.datasource.setValue, { timeout: 10_000 }).toHaveBeenCalledWith(EAN13_TEXT);
        expect(props.onDetect!.execute).toHaveBeenCalledTimes(1);
    });

    test("fills the widget with the camera image, scaled without distortion and centered", async () => {
        const width = 480;
        const height = width * 0.75;
        const screen = await renderLiveScanner(
            scannerProps({
                showMask: false,
                widthUnit: "percentage",
                width: 100,
                heightUnit: "percentageOfWidth",
                height: 75,
                ...onlyFormat(ABSENT_FORMAT)
            }),
            width
        );
        const box = scanner(screen).getBoundingClientRect();
        const video = screen.container.querySelector("video")!.getBoundingClientRect();
        expect(box.width).toBeCloseTo(width, 0);
        expect(box.height).toBeCloseTo(height, 0);
        expect(video.width).toBeCloseTo(box.width, 0);
        expect(video.height).toBeCloseTo(box.height, 0);

        const luminance = await paintedLuminance(scanner(screen));
        // A 16:9 image covering a 4:3 box is scaled to its height and cropped at the sides.
        const scale = Math.max(width / FRAME_WIDTH, height / FRAME_HEIGHT);
        // The EAN-13 shows at the left edge; the QR code is the only dark shape in the middle half.
        const qr = darkBox(luminance, width / 4, (width * 3) / 4, height);
        // Up to 2 px for the video scaling and JPEG edges.
        for (const side of [qr.width, qr.height]) {
            expect(side).toBeGreaterThan(QR_SIZE * scale - 2);
            expect(side).toBeLessThan(QR_SIZE * scale + 2);
        }
        expect(Math.abs(qr.x + qr.width / 2 - width / 2)).toBeLessThan(2);
        expect(Math.abs(qr.y + qr.height / 2 - height / 2)).toBeLessThan(2);
        // No letterboxing: the widget's black background doesn't show at the edges.
        for (const [x, y] of [
            [2, 2],
            [width - 3, 2],
            [2, height - 3],
            [width - 3, height - 3]
        ]) {
            expect(luminance(x, y), `pixel at ${x},${y}`).toBeGreaterThan(200);
        }
    });

    test("shows the mask as a square target area, a third of the widget wide, in the middle, and dims the rest", async () => {
        const width = 640;
        const height = 360;
        const screen = await renderLiveScanner(
            scannerProps({ showMask: true, width, height, ...onlyFormat(ABSENT_FORMAT) })
        );
        const box = scanner(screen).getBoundingClientRect();
        const target = screen.container.querySelector(".canvas-middle-middle")!.getBoundingClientRect();
        const side = width / 3;

        expect(target.width).toBeCloseTo(side, 0);
        expect(target.height).toBeCloseTo(side, 0);
        expect(target.left - box.left).toBeCloseTo((width - side) / 2, 0);
        expect(target.top - box.top).toBeCloseTo((height - side) / 2, 0);

        const luminance = await paintedLuminance(scanner(screen));
        // White parts of the frame: inside the target, clear of its corner marks, and left and below it.
        expect(luminance(width / 2 - 90, height / 2 - 80)).toBeGreaterThan(240);
        expect(luminance(width / 6, height / 2)).toBeCloseTo(DIMMED_WHITE, -1);
        expect(luminance(width / 2, height - 20)).toBeCloseTo(DIMMED_WHITE, -1);
    });

    test("is accessible while scanning", async () => {
        const screen = await renderLiveScanner(scannerProps({ ...onlyFormat(ABSENT_FORMAT) }));

        await expectAccessible(scanner(screen));
    });

    test("shows the camera error instead of the preview when the camera can't be opened", async () => {
        // A user who blocks camera access; the fake camera can't be turned off for one test.
        vi.spyOn(navigator.mediaDevices, "getUserMedia").mockRejectedValue(
            new DOMException("Permission denied", "NotAllowedError")
        );
        const props = scannerProps();

        const screen = await render(<BarcodeScanner {...props} />);

        await expect.element(screen.getByText("Permission denied")).toBeVisible();
        expect(screen.container.querySelector("video")).toBeNull();
        expect(props.datasource.setValue).not.toHaveBeenCalled();
        await expectAccessible(screen.container);
    });
});
