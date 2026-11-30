import { Big } from "big.js";
import { EditableValue } from "mendix";
import { ReactElement, useEffect, useReducer } from "react";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dragBy } from "@mendix/component-tests/pointer";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import Slider from "../src/Slider";
import type { SliderContainerProps } from "../typings/SliderProps";

const MIN = 0;
const MAX = 200;

const formatter = {
    type: "number",
    config: { groupDigits: false },
    format: (value?: Big) => value?.toFixed(0) ?? "",
    parse: vi.fn(),
    withConfig: () => formatter
} as unknown as EditableValue<Big>["formatter"];

function valueAttribute(value: number): EditableValueBuilder<Big> {
    return new EditableValueBuilder<Big>().withValue(new Big(value)).withFormatter(formatter);
}

function sliderProps(patch: Partial<SliderContainerProps> = {}): SliderContainerProps {
    return {
        name: "slider1",
        id: "slider1",
        valueAttribute: valueAttribute(50).build(),
        advanced: false,
        minValueType: "static",
        staticMinimumValue: new Big(MIN),
        maxValueType: "static",
        staticMaximumValue: new Big(MAX),
        stepSizeType: "static",
        stepValue: new Big(1),
        showTooltip: false,
        tooltipType: "value",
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
function LiveSlider(props: SliderContainerProps): ReactElement {
    const [, rerender] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
        const setValue = vi.mocked(props.valueAttribute.setValue);
        const store = setValue.getMockImplementation()!;
        setValue.mockImplementation(value => {
            store(value);
            rerender();
        });
    }, [props.valueAttribute]);
    return <Slider {...props} />;
}

async function renderSlider(props: SliderContainerProps): Promise<RenderResult> {
    // Room above the slider, or the tooltip flips below the handle.
    const screen = await render(
        <div style={{ width: 600, paddingTop: 60 }}>
            <LiveSlider {...props} />
        </div>
    );
    await expect.element(screen.getByRole("slider")).toBeVisible();
    return screen;
}

function rail(screen: RenderResult): DOMRect {
    return screen.container.querySelector(".rc-slider-rail")!.getBoundingClientRect();
}

// Where a value sits on the track, in viewport pixels.
function xOf(screen: RenderResult, value: number): number {
    const track = rail(screen);
    return track.left + ((value - MIN) / (MAX - MIN)) * track.width;
}

function centerX(element: Element): number {
    const rect = element.getBoundingClientRect();
    return rect.left + rect.width / 2;
}

function handle(screen: RenderResult): HTMLElement {
    return screen.getByRole("slider").element() as HTMLElement;
}

function shownValue(screen: RenderResult): number {
    return Number(handle(screen).getAttribute("aria-valuenow"));
}

describe("Slider", () => {
    test("dragging the handle a quarter of the track moves the value a quarter of the range", async () => {
        const props = sliderProps({ stepValue: new Big(10) });
        const screen = await renderSlider(props);
        expect(centerX(handle(screen))).toBeCloseTo(xOf(screen, 50), 0);

        await dragBy(screen.getByRole("slider"), rail(screen).width / 4, 0);

        await expect.poll(() => props.valueAttribute.setValue).toHaveBeenLastCalledWith(new Big(100));
        await expect.poll(() => centerX(handle(screen))).toBeCloseTo(xOf(screen, 100), 0);
    });

    test("clicking the track moves the handle to the nearest step", async () => {
        const props = sliderProps({ stepValue: new Big(25) });
        const screen = await renderSlider(props);
        const track = rail(screen);
        // The rail is covered by rc-slider's step layer; the slider's root takes the click.
        const root = screen.container.querySelector<HTMLElement>(".rc-slider")!;
        const { left, top } = root.getBoundingClientRect();

        // 40% of 0..200 is 80; the nearest multiple of 25 is 75.
        await page.elementLocator(root).click({
            position: { x: track.left - left + track.width * 0.4, y: track.top - top + track.height / 2 }
        });

        await expect.poll(() => props.valueAttribute.setValue).toHaveBeenLastCalledWith(new Big(75));
        await expect.poll(() => centerX(handle(screen))).toBeCloseTo(xOf(screen, 75), 0);
    });

    test("the keyboard moves the value by the step and to the ends of the range", async () => {
        const props = sliderProps({ stepValue: new Big(5) });
        const screen = await renderSlider(props);

        await userEvent.tab();
        await expect.element(screen.getByRole("slider")).toHaveFocus();

        await userEvent.keyboard("{ArrowRight}");
        await expect.poll(() => shownValue(screen)).toBe(55);
        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
        await expect.poll(() => shownValue(screen)).toBe(45);
        await userEvent.keyboard("{End}");
        await expect.poll(() => shownValue(screen)).toBe(MAX);
        await userEvent.keyboard("{Home}");
        await expect.poll(() => shownValue(screen)).toBe(MIN);
        expect(props.valueAttribute.setValue).toHaveBeenLastCalledWith(new Big(MIN));
    });

    test("a read-only value can't be dragged or focused", async () => {
        const props = sliderProps({ valueAttribute: valueAttribute(50).isReadOnly().build() });
        const screen = await renderSlider(props);
        const before = centerX(handle(screen));

        await dragBy(screen.getByRole("slider"), rail(screen).width / 4, 0);
        await userEvent.tab();

        expect(props.valueAttribute.setValue).not.toHaveBeenCalled();
        expect(centerX(handle(screen))).toBeCloseTo(before, 0);
        await expect.element(screen.getByRole("slider")).not.toHaveFocus();
    });

    test("places the marks and the tooltip at their values", async () => {
        const props = sliderProps({
            valueAttribute: valueAttribute(120).build(),
            noOfMarkers: 4,
            showTooltip: true,
            tooltipAlwaysVisible: true
        });
        const screen = await renderSlider(props);

        for (const value of [0, 50, 100, 150, 200]) {
            const label = screen.getByText(String(value), { exact: true }).element();
            expect(centerX(label)).toBeCloseTo(xOf(screen, value), 0);
        }

        await expect.element(screen.getByRole("tooltip")).toHaveTextContent("120");
        const tooltip = screen.getByRole("tooltip").element();
        expect(centerX(tooltip)).toBeCloseTo(xOf(screen, 120), 0);
        expect(tooltip.getBoundingClientRect().bottom).toBeLessThanOrEqual(handle(screen).getBoundingClientRect().top);
    });
});
