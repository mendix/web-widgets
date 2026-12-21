import { EditableValue } from "mendix";
import { ReactElement, useMemo, useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dragBy } from "@mendix/component-tests/pointer";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { ColorPicker } from "../src/ColorPicker";
import { colorPickerTextDefaults } from "../src/texts/system-texts.defaults";
import type { ColorPickerContainerProps } from "../typings/ColorPickerProps";

type Rgb = [r: number, g: number, b: number];

// The standard HSV to RGB conversion, for hue in degrees and saturation and value from 0 to 1.
function hsvToRgb(h: number, s: number, v: number): Rgb {
    const f = (n: number): number => {
        const k = (n + h / 60) % 6;
        return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
    };
    return [f(5), f(3), f(1)];
}

function hexToRgb(hex: string): Rgb {
    const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex)!;
    return [parseInt(match[1], 16), parseInt(match[2], 16), parseInt(match[3], 16)];
}

// A pixel of pointer position is about 1/180 of the area, so a channel may be off by a couple of steps.
const CHANNEL_TOLERANCE = 3;

// The largest channel difference between the last stored color and the expected one.
function distanceOfLast(setValue: { mock: { lastCall?: [string] } }, expected: Rgb): number {
    const last = setValue.mock.lastCall?.[0];
    if (!last) {
        return Infinity;
    }
    const actual = hexToRgb(last);
    return Math.max(...actual.map((channel, i) => Math.abs(channel - expected[i])));
}

// Like the Mendix runtime, a stored value comes back as a new attribute object and a rerender.
function StatefulColorPicker({
    initial,
    onSet,
    ...props
}: Omit<ColorPickerContainerProps, "colorAttribute"> & {
    initial: string;
    onSet: (value: string) => void;
}): ReactElement {
    const [value, setValue] = useState(initial);
    const colorAttribute = useMemo((): EditableValue<string> => {
        const attribute = new EditableValueBuilder<string>().withValue(value).build();
        return {
            ...attribute,
            setValue: (next?: string): void => {
                onSet(next!);
                setValue(next!);
            }
        };
    }, [value, onSet]);
    return <ColorPicker {...props} colorAttribute={colorAttribute} />;
}

async function renderPicker(
    initial: string,
    patch: Partial<ColorPickerContainerProps> = {}
): Promise<{ screen: RenderResult; setValue: ReturnType<typeof vi.fn<(value: string) => void>> }> {
    const setValue = vi.fn<(value: string) => void>();
    const screen = await render(
        <div className="mendix-dialog" style={{ width: 400, padding: 20 }}>
            <StatefulColorPicker
                name="colorPicker1"
                id="colorPicker1"
                advanced={false}
                mode="popover"
                type="sketch"
                format="hex"
                defaultColors={[]}
                texts={mockTexts(colorPickerTextDefaults)}
                initial={initial}
                onSet={setValue}
                {...patch}
            />
        </div>
    );
    return { screen, setValue };
}

// The trigger has no text, only a swatch of the current color.
function trigger(screen: RenderResult): HTMLButtonElement {
    return screen.container.querySelector<HTMLButtonElement>(".widget-color-picker button.btn")!;
}

function swatch(screen: RenderResult): HTMLElement {
    return trigger(screen).firstElementChild as HTMLElement;
}

function picker(screen: RenderResult): HTMLElement | null {
    return screen.container.querySelector<HTMLElement>(".sketch-picker");
}

async function open(screen: RenderResult): Promise<HTMLElement> {
    await page.elementLocator(trigger(screen)).click();
    await expect.poll(() => picker(screen)).toBeTruthy();
    return picker(screen)!;
}

function saturationArea(screen: RenderResult): HTMLElement {
    return screen.container.querySelector(".saturation-white")!.parentElement!;
}

function hueSlider(screen: RenderResult): HTMLElement {
    return picker(screen)!.querySelector<HTMLElement>(".hue-horizontal")!;
}

// The number of calls once no new call arrived for 10 frames.
async function settledCallCount(fn: { mock: { calls: unknown[] } }): Promise<number> {
    let count = fn.mock.calls.length;
    for (let quiet = 0; quiet < 10; quiet++) {
        await new Promise(requestAnimationFrame);
        if (fn.mock.calls.length !== count) {
            count = fn.mock.calls.length;
            quiet = -1;
        }
    }
    return count;
}

describe("ColorPicker", () => {
    test("opens the picker right below the trigger and closes it on a click outside", async () => {
        const { screen } = await renderPicker("#ff0000");

        const popover = (await open(screen)).getBoundingClientRect();

        const button = trigger(screen).getBoundingClientRect();
        expect(popover.top - button.bottom).toBeGreaterThanOrEqual(0);
        expect(popover.top - button.bottom).toBeLessThanOrEqual(5);
        expect(popover.left).toBeCloseTo(button.left, 0);
        await expect.element(page.elementLocator(picker(screen)!)).toBeInViewport({ ratio: 1 });

        // A transparent cover over the page takes the outside click.
        await page.elementLocator(screen.container.querySelector(".widget-color-picker-cover")!).click();

        await expect.poll(() => picker(screen)).toBeNull();
    });

    test("dragging in the saturation area picks the color under the pointer", async () => {
        const { screen, setValue } = await renderPicker("#ff0000");
        await open(screen);
        const area = saturationArea(screen).getBoundingClientRect();

        // From the center to three quarters across and a quarter of the way down: saturation 0.75, value 0.75.
        await dragBy(page.elementLocator(saturationArea(screen)), area.width / 4, -area.height / 4);

        await expect
            .poll(() => distanceOfLast(setValue, hsvToRgb(0, 0.75, 0.75)))
            .toBeLessThanOrEqual(CHANNEL_TOLERANCE);
        await expect
            .poll(() => getComputedStyle(swatch(screen)).backgroundColor)
            .toBe(`rgb(${hexToRgb(setValue.mock.lastCall![0]).join(", ")})`);
    });

    test("dragging the hue slider changes the hue by the position along it", async () => {
        const { screen, setValue } = await renderPicker("#ff0000", { mode: "inline" });
        const slider = hueSlider(screen).getBoundingClientRect();

        // From the center (180 degrees) to three quarters along (270 degrees), keeping full saturation and value.
        await dragBy(page.elementLocator(hueSlider(screen)), slider.width / 4, 0);

        await expect.poll(() => distanceOfLast(setValue, hsvToRgb(270, 1, 1))).toBeLessThanOrEqual(CHANNEL_TOLERANCE);
    });

    // Known bug: `.widget-color-picker-no-popover .hue-horizontal { margin-top: 10px }` pushes the Sketch hue bar
    // below its 10px track, which clips it, so outside inline mode the bar is hidden and can't be dragged.
    test.fails("dragging the hue slider of the popover changes the hue", async () => {
        const { screen, setValue } = await renderPicker("#ff0000");
        await open(screen);
        const slider = hueSlider(screen).getBoundingClientRect();

        await dragBy(page.elementLocator(hueSlider(screen)), slider.width / 4, 0);

        await expect.poll(() => distanceOfLast(setValue, hsvToRgb(270, 1, 1))).toBeLessThanOrEqual(CHANNEL_TOLERANCE);
    });

    test("typing a hex code in the picker stores it and paints the trigger swatch", async () => {
        const { screen, setValue } = await renderPicker("#ff0000");
        await open(screen);
        const hex = screen.getByLabelText("hex");

        await hex.fill("00a0ff");

        await expect.poll(() => setValue.mock.lastCall?.[0]?.toLowerCase()).toBe("#00a0ff");
        await expect.poll(() => getComputedStyle(swatch(screen)).backgroundColor).toBe("rgb(0, 160, 255)");
    });

    // A Mendix dialog stops mouseup from reaching window, where react-color ends its drag.
    test("ends a drag released inside a container that stops mouseup", async () => {
        const { screen, setValue } = await renderPicker("#ff0000");
        screen.container.querySelector(".mendix-dialog")!.addEventListener("mouseup", event => event.stopPropagation());
        await open(screen);
        const area = saturationArea(screen).getBoundingClientRect();

        await dragBy(page.elementLocator(saturationArea(screen)), 20, 10);
        const end = hsvToRgb(0, (area.width / 2 + 20) / area.width, 1 - (area.height / 2 + 10) / area.height);
        await expect.poll(() => distanceOfLast(setValue, end)).toBeLessThanOrEqual(CHANNEL_TOLERANCE);
        // The end color can be reported again after the mouse is released; count from when the calls stop.
        const afterDrag = await settledCallCount(setValue);

        // The hex field is below the area, so a drag still in progress would pick black there.
        const hex = screen.getByLabelText("hex");
        await userEvent.hover(hex);
        await hex.fill("00a0ff");

        await expect.poll(() => setValue.mock.lastCall?.[0]?.toLowerCase()).toBe("#00a0ff");
        expect(setValue.mock.calls.slice(afterDrag).map(([color]) => color.toLowerCase())).toEqual(["#00a0ff"]);
    });

    // Known bug: the popover has no keyboard dismissal; Escape leaves it open.
    test.fails("closes the picker with Escape", async () => {
        const { screen } = await renderPicker("#ff0000");
        await open(screen);
        await screen.getByLabelText("hex").click();

        await userEvent.keyboard("{Escape}");

        await expect.poll(() => picker(screen)).toBeNull();
    });
});
