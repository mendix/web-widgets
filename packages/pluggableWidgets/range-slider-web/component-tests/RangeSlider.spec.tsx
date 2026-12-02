import { Big } from "big.js";
import { EditableValue } from "mendix";
import { ReactElement, useEffect, useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dragBy } from "@mendix/component-tests/pointer";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { RangeSlider } from "../src/RangeSlider";
import type { RangeSliderContainerProps } from "../typings/RangeSliderProps";

const MIN = 0;
const MAX = 200;
const STEP = 10;

const formatter = {
    type: "number",
    config: { groupDigits: false },
    format: (value?: Big) => value?.toFixed(0) ?? "",
    parse: vi.fn(),
    withConfig: () => formatter
} as unknown as EditableValue<Big>["formatter"];

function bound(value: number): EditableValueBuilder<Big> {
    return new EditableValueBuilder<Big>().withValue(new Big(value)).withFormatter(formatter);
}

interface Bounds {
    lower: EditableValueBuilder<Big>;
    upper: EditableValueBuilder<Big>;
}

function bounds(lower = bound(40), upper = bound(160)): Bounds {
    return { lower, upper };
}

type Options = Partial<Omit<RangeSliderContainerProps, "lowerBoundAttribute" | "upperBoundAttribute">>;

function rangeProps({ lower, upper }: Bounds, options: Options): RangeSliderContainerProps {
    return {
        name: "rangeSlider1",
        id: "rangeSlider1",
        lowerBoundAttribute: lower.build(),
        upperBoundAttribute: upper.build(),
        advanced: false,
        minValueType: "static",
        staticMinimumValue: new Big(MIN),
        maxValueType: "static",
        staticMaximumValue: new Big(MAX),
        stepSizeType: "static",
        stepValue: new Big(STEP),
        showTooltip: false,
        tooltipTypeLower: "value",
        tooltipTypeUpper: "value",
        tooltipAlwaysVisible: false,
        noOfMarkers: 0,
        decimalPlaces: 0,
        orientation: "horizontal",
        heightUnit: "pixels",
        height: 200,
        ...options
    };
}

// After setValue the runtime renders the widget again with new attribute objects that hold the new values.
function LiveRangeSlider({ bounds, options }: { bounds: Bounds; options: Options }): ReactElement {
    const [props, setProps] = useState(() => rangeProps(bounds, options));
    useEffect(() => {
        for (const attribute of [bounds.lower, bounds.upper]) {
            const setValue = vi.mocked(attribute.build().setValue);
            const store = setValue.getMockImplementation()!;
            setValue.mockImplementation(value => {
                store(value);
                setProps(rangeProps(bounds, options));
            });
        }
    }, [bounds, options]);
    return <RangeSlider {...props} />;
}

async function renderRangeSlider(bounds: Bounds, options: Options = {}): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: 600 }}>
            <LiveRangeSlider bounds={bounds} options={options} />
        </div>
    );
    await expect.element(upperHandle(screen)).toBeVisible();
    return screen;
}

function lowerHandle(screen: RenderResult): ReturnType<RenderResult["getByRole"]> {
    return screen.getByRole("slider").nth(0);
}

function upperHandle(screen: RenderResult): ReturnType<RenderResult["getByRole"]> {
    return screen.getByRole("slider").nth(1);
}

function rail(screen: RenderResult): DOMRect {
    return screen.container.querySelector(".rc-slider-rail")!.getBoundingClientRect();
}

// Where a value sits on the track, in viewport pixels.
function xOf(screen: RenderResult, value: number): number {
    const track = rail(screen);
    return track.left + ((value - MIN) / (MAX - MIN)) * track.width;
}

function centerX(handle: ReturnType<RenderResult["getByRole"]>): number {
    const rect = handle.element().getBoundingClientRect();
    return rect.left + rect.width / 2;
}

// The bounds the runtime passes on the next render.
function values({ lower, upper }: Bounds): [number | undefined, number | undefined] {
    return [lower.build().value?.toNumber(), upper.build().value?.toNumber()];
}

// rc-slider's step layer covers the rail, so the click lands on the slider's root.
async function clickTrackAt(screen: RenderResult, value: number): Promise<void> {
    const root = screen.container.querySelector<HTMLElement>(".rc-slider")!;
    const { left, top } = root.getBoundingClientRect();
    const track = rail(screen);
    await page.elementLocator(root).click({
        position: { x: xOf(screen, value) - left, y: track.top - top + track.height / 2 }
    });
}

describe("RangeSlider", () => {
    test("dragging the upper handle a quarter of the track moves only the upper bound", async () => {
        const range = bounds();
        const screen = await renderRangeSlider(range);
        expect(centerX(lowerHandle(screen))).toBeCloseTo(xOf(screen, 40), 0);
        expect(centerX(upperHandle(screen))).toBeCloseTo(xOf(screen, 160), 0);

        await dragBy(upperHandle(screen), -rail(screen).width / 4, 0);

        await expect.poll(() => values(range)).toEqual([40, 110]);
        await expect.poll(() => centerX(upperHandle(screen))).toBeCloseTo(xOf(screen, 110), 0);
        expect(centerX(lowerHandle(screen))).toBeCloseTo(xOf(screen, 40), 0);
    });

    test("the lower handle stops at the upper handle when dragged past it", async () => {
        const range = bounds();
        const screen = await renderRangeSlider(range);

        await dragBy(lowerHandle(screen), xOf(screen, 190) - xOf(screen, 40), 0);

        await expect.poll(() => values(range)).toEqual([160, 160]);
        expect(centerX(lowerHandle(screen))).toBeCloseTo(xOf(screen, 160), 0);
        expect(centerX(upperHandle(screen))).toBeCloseTo(xOf(screen, 160), 0);
    });

    test("clicking the track moves the nearer handle", async () => {
        const range = bounds();
        const screen = await renderRangeSlider(range);

        await clickTrackAt(screen, 130);
        await expect.poll(() => values(range)).toEqual([40, 130]);

        await clickTrackAt(screen, 70);
        await expect.poll(() => values(range)).toEqual([70, 130]);
        expect(centerX(lowerHandle(screen))).toBeCloseTo(xOf(screen, 70), 0);
    });

    test("the keyboard moves each handle by the step, but not past the other", async () => {
        const range = bounds();
        const screen = await renderRangeSlider(range);

        await userEvent.tab();
        await expect.element(lowerHandle(screen)).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await expect.poll(() => values(range)).toEqual([40 + STEP, 160]);

        await userEvent.tab();
        await expect.element(upperHandle(screen)).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect.poll(() => values(range)).toEqual([40 + STEP, 160 - STEP]);
        await userEvent.keyboard("{Home}");
        await expect.poll(() => values(range)).toEqual([40 + STEP, 40 + STEP]);
    });

    test("can't be dragged when either bound is read-only", async () => {
        const range = bounds(bound(40).isReadOnly());
        const screen = await renderRangeSlider(range);

        await dragBy(upperHandle(screen), -rail(screen).width / 4, 0);

        expect(range.lower.build().setValue).not.toHaveBeenCalled();
        expect(range.upper.build().setValue).not.toHaveBeenCalled();
        expect(centerX(upperHandle(screen))).toBeCloseTo(xOf(screen, 160), 0);
    });
});
