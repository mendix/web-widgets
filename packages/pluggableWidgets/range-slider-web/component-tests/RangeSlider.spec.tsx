import { Big } from "big.js";
import { EditableValue } from "mendix";
import { ReactElement, useEffect, useReducer } from "react";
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

function rangeProps(patch: Partial<RangeSliderContainerProps> = {}): RangeSliderContainerProps {
    return {
        name: "rangeSlider1",
        id: "rangeSlider1",
        lowerBoundAttribute: bound(40).build(),
        upperBoundAttribute: bound(160).build(),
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
        ...patch
    };
}

// The runtime renders the widget again after setValue; the builder's mock only stores the value.
function LiveRangeSlider(props: RangeSliderContainerProps): ReactElement {
    const [, rerender] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
        for (const attribute of [props.lowerBoundAttribute, props.upperBoundAttribute]) {
            const setValue = vi.mocked(attribute.setValue);
            const store = setValue.getMockImplementation()!;
            setValue.mockImplementation(value => {
                store(value);
                rerender();
            });
        }
    }, [props.lowerBoundAttribute, props.upperBoundAttribute]);
    return <RangeSlider {...props} />;
}

async function renderRangeSlider(props: RangeSliderContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: 600 }}>
            <LiveRangeSlider {...props} />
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

function values(props: RangeSliderContainerProps): [number | undefined, number | undefined] {
    return [props.lowerBoundAttribute.value?.toNumber(), props.upperBoundAttribute.value?.toNumber()];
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
        const props = rangeProps();
        const screen = await renderRangeSlider(props);
        expect(centerX(lowerHandle(screen))).toBeCloseTo(xOf(screen, 40), 0);
        expect(centerX(upperHandle(screen))).toBeCloseTo(xOf(screen, 160), 0);

        await dragBy(upperHandle(screen), -rail(screen).width / 4, 0);

        await expect.poll(() => values(props)).toEqual([40, 110]);
        await expect.poll(() => centerX(upperHandle(screen))).toBeCloseTo(xOf(screen, 110), 0);
        expect(centerX(lowerHandle(screen))).toBeCloseTo(xOf(screen, 40), 0);
    });

    test("the lower handle stops at the upper handle when dragged past it", async () => {
        const props = rangeProps();
        const screen = await renderRangeSlider(props);

        await dragBy(lowerHandle(screen), xOf(screen, 190) - xOf(screen, 40), 0);

        await expect.poll(() => values(props)).toEqual([160, 160]);
        expect(centerX(lowerHandle(screen))).toBeCloseTo(xOf(screen, 160), 0);
        expect(centerX(upperHandle(screen))).toBeCloseTo(xOf(screen, 160), 0);
    });

    test("clicking the track moves the nearer handle", async () => {
        const props = rangeProps();
        const screen = await renderRangeSlider(props);

        await clickTrackAt(screen, 130);
        await expect.poll(() => values(props)).toEqual([40, 130]);

        await clickTrackAt(screen, 70);
        await expect.poll(() => values(props)).toEqual([70, 130]);
        expect(centerX(lowerHandle(screen))).toBeCloseTo(xOf(screen, 70), 0);
    });

    test("the keyboard moves each handle by the step, but not past the other", async () => {
        const props = rangeProps();
        const screen = await renderRangeSlider(props);

        await userEvent.tab();
        await expect.element(lowerHandle(screen)).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await expect.poll(() => values(props)).toEqual([40 + STEP, 160]);

        await userEvent.tab();
        await expect.element(upperHandle(screen)).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect.poll(() => values(props)).toEqual([40 + STEP, 160 - STEP]);
        await userEvent.keyboard("{Home}");
        await expect.poll(() => values(props)).toEqual([40 + STEP, 40 + STEP]);
    });

    test("can't be dragged when either bound is read-only", async () => {
        const props = rangeProps({ lowerBoundAttribute: bound(40).isReadOnly().build() });
        const screen = await renderRangeSlider(props);

        await dragBy(upperHandle(screen), -rail(screen).width / 4, 0);

        expect(props.lowerBoundAttribute.setValue).not.toHaveBeenCalled();
        expect(props.upperBoundAttribute.setValue).not.toHaveBeenCalled();
        expect(centerX(upperHandle(screen))).toBeCloseTo(xOf(screen, 160), 0);
    });
});
