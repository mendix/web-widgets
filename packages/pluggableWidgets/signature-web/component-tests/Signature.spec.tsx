import { EditableValue } from "mendix";
import { describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dragBy } from "@mendix/component-tests/pointer";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { actionValue, dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import Signature from "../src/Signature";
import { signatureTextDefaults } from "../src/texts/system-texts.defaults";
import type { SignatureContainerProps } from "../typings/SignatureProps";

const WIDTH = 400;
const HEIGHT = 200;
const RED: Rgb = [255, 0, 0];

type Rgb = [r: number, g: number, b: number];
type Point = { x: number; y: number };

// The widget only starts the pad once the image attribute has loaded with a value.
function imageAttribute(readOnly = false): SignatureContainerProps["imageSource"] {
    const builder = new EditableValueBuilder<string>();
    const image = builder.build() as unknown as SignatureContainerProps["imageSource"];
    Object.assign(image, { value: { uri: "existing-signature.png" }, readOnly });
    return image;
}

function hasSignature(value: boolean): EditableValue<boolean> {
    return new EditableValueBuilder<boolean>().withValue(value).build();
}

function signatureProps(patch: Partial<SignatureContainerProps> = {}): SignatureContainerProps {
    return {
        name: "signature1",
        class: "",
        imageSource: imageAttribute(),
        penType: "marker",
        penColor: "#ff0000",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: HEIGHT,
        minHeightUnit: "none",
        minHeight: 0,
        maxHeightUnit: "none",
        maxHeight: 0,
        overflowY: "auto",
        ariaRequired: dynamic.available(false),
        texts: mockTexts(signatureTextDefaults),
        showGrid: false,
        gridBorderColor: "#cccccc",
        gridCellHeight: 50,
        gridCellWidth: 50,
        gridBorderWidth: 1,
        ...patch
    };
}

async function renderSignature(props: SignatureContainerProps, width = WIDTH): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width }}>
            <Signature {...props} />
        </div>
    );
    await expect.poll(() => canvas(screen).width).toBe(width);
    return screen;
}

function canvas(screen: RenderResult): HTMLCanvasElement {
    return screen.container.querySelector<HTMLCanvasElement>(".widget-signature-canvas")!;
}

function canvasCenter(screen: RenderResult): Point {
    const rect = canvas(screen).getBoundingClientRect();
    return { x: rect.width / 2, y: rect.height / 2 };
}

function pixel(source: CanvasImageSource & { width: number; height: number }, { x, y }: Point): number[] {
    const copy = document.createElement("canvas");
    copy.width = source.width;
    copy.height = source.height;
    const context = copy.getContext("2d")!;
    context.drawImage(source, 0, 0);
    return Array.from(context.getImageData(Math.round(x), Math.round(y), 1, 1).data);
}

function inkedPixels(screen: RenderResult): number {
    const element = canvas(screen);
    const { data } = element.getContext("2d")!.getImageData(0, 0, element.width, element.height);
    let count = 0;
    for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 0) {
            count++;
        }
    }
    return count;
}

// A stroke is anti-aliased at its edges, so the color is checked where it is fully opaque.
function expectInk([r, g, b, a]: number[], [er, eg, eb]: Rgb): void {
    expect(a).toBe(255);
    expect([r, g, b]).toEqual([er, eg, eb]);
}

async function drawFromCenter(screen: RenderResult, dx: number, dy: number): Promise<void> {
    await dragBy(page.elementLocator(canvas(screen)), dx, dy);
}

describe("Signature", () => {
    test("draws ink in the pen color where the mouse went, and nowhere else", async () => {
        const screen = await renderSignature(signatureProps());
        const start = canvasCenter(screen);

        await drawFromCenter(screen, 120, 0);

        // signature_pad paints each curve segment one pointer sample behind, so the last few px stay unpainted.
        await expect.poll(() => pixel(canvas(screen), { x: start.x + 60, y: start.y })[3]).toBe(255);
        expectInk(pixel(canvas(screen), { x: start.x + 10, y: start.y }), RED);
        expectInk(pixel(canvas(screen), { x: start.x + 60, y: start.y }), RED);
        expectInk(pixel(canvas(screen), { x: start.x + 90, y: start.y }), RED);
        expect(pixel(canvas(screen), { x: start.x - 60, y: start.y })[3]).toBe(0);
        expect(pixel(canvas(screen), { x: start.x + 60, y: start.y + 30 })[3]).toBe(0);
        expect(pixel(canvas(screen), { x: start.x + 60, y: start.y - 30 })[3]).toBe(0);
    });

    test("saves the drawing as a PNG, marks it signed and passes it to the sign-end action", async () => {
        const props = signatureProps({
            hasSignatureAttribute: hasSignature(false),
            onSignEndAction: actionValue()
        });
        const screen = await renderSignature(props);
        const start = canvasCenter(screen);

        await drawFromCenter(screen, 0, 60);

        await expect.poll(() => props.imageSource.setValue).toHaveBeenCalledTimes(1);
        const file = vi.mocked(props.imageSource.setValue).mock.calls[0][0] as File;
        expect(file.type).toBe("image/png");
        expect(file.name).toMatch(/\.png$/);
        const saved = await createImageBitmap(file);
        expect([saved.width, saved.height]).toEqual([WIDTH, HEIGHT]);
        expectInk(pixel(saved, { x: start.x, y: start.y + 30 }), RED);
        expect(pixel(saved, { x: start.x + 30, y: start.y + 30 })[3]).toBe(0);

        expect(props.hasSignatureAttribute!.setValue).toHaveBeenCalledWith(true);
        expect(props.onSignEndAction!.execute).toHaveBeenCalledTimes(1);
        const [{ signatureImage }] = vi.mocked(props.onSignEndAction!.execute).mock.calls[0] as [
            { signatureImage: string }
        ];
        const passed = new Image();
        passed.src = signatureImage;
        await passed.decode();
        expectInk(pixel(passed, { x: start.x, y: start.y + 30 }), RED);
    });

    test("sizes the canvas to its container, keeps the drawing on resize and draws under the pointer after it", async () => {
        const props = signatureProps();
        const screen = await renderSignature(props, 500);
        expect(canvas(screen).height).toBe(HEIGHT);
        const before = canvasCenter(screen);
        await drawFromCenter(screen, 0, 60);
        await expect.poll(() => pixel(canvas(screen), { x: before.x, y: before.y + 30 })[3]).toBe(255);

        await screen.rerender(
            <div style={{ width: 300 }}>
                <Signature {...props} />
            </div>
        );

        await expect.poll(() => canvas(screen).width).toBe(300);
        expect(canvas(screen).getBoundingClientRect().width).toBeCloseTo(300, 0);
        await expect.poll(() => pixel(canvas(screen), { x: before.x, y: before.y + 30 })[3]).toBe(255);

        const after = canvasCenter(screen);
        await drawFromCenter(screen, 0, -60);
        await expect.poll(() => pixel(canvas(screen), { x: after.x, y: after.y - 30 })[3]).toBe(255);
        expectInk(pixel(canvas(screen), { x: after.x, y: after.y - 30 }), RED);
    });

    test("clears the canvas when the has-signature attribute turns false", async () => {
        const props = signatureProps({ hasSignatureAttribute: hasSignature(false) });
        const screen = await renderSignature(props);
        await drawFromCenter(screen, 100, 0);
        await expect.poll(() => inkedPixels(screen)).toBeGreaterThan(0);

        await screen.rerender(
            <div style={{ width: WIDTH }}>
                <Signature {...props} hasSignatureAttribute={hasSignature(true)} />
            </div>
        );
        expect(inkedPixels(screen)).toBeGreaterThan(0);
        await screen.rerender(
            <div style={{ width: WIDTH }}>
                <Signature {...props} hasSignatureAttribute={hasSignature(false)} />
            </div>
        );

        await expect.poll(() => inkedPixels(screen)).toBe(0);
    });

    test("does not draw or save when read-only", async () => {
        const props = signatureProps({ imageSource: imageAttribute(true), onSignEndAction: actionValue() });
        const screen = await renderSignature(props);
        const start = canvasCenter(screen);

        await drawFromCenter(screen, 120, 0);
        await drawFromCenter(screen, 0, 60);

        expect(inkedPixels(screen)).toBe(0);
        expect(pixel(canvas(screen), { x: start.x + 60, y: start.y })[3]).toBe(0);
        expect(props.imageSource.setValue).not.toHaveBeenCalled();
        expect(props.onSignEndAction!.execute).not.toHaveBeenCalled();
    });
});
