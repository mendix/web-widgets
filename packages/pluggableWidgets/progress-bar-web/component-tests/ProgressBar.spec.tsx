import type { DynamicValue } from "mendix";
import { describe, expect, test } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { ProgressBar } from "../src/ProgressBar";
import type { ProgressBarContainerProps } from "../typings/ProgressBarProps";

const TRACK_WIDTH = 400;

function progressProps(patch: Partial<ProgressBarContainerProps> = {}): ProgressBarContainerProps {
    return {
        name: "progressBar1",
        class: "",
        type: "static",
        staticCurrentValue: 50,
        staticMinValue: 0,
        staticMaxValue: 100,
        showLabel: false,
        labelType: "percentage",
        ariaLabel: { status: "available", value: "Progress" } as DynamicValue<string>,
        ...patch
    };
}

async function renderProgressBar(props: ProgressBarContainerProps): Promise<RenderResult> {
    return render(
        <div style={{ width: TRACK_WIDTH }}>
            <ProgressBar {...props} />
        </div>
    );
}

function track(screen: RenderResult): HTMLElement {
    return screen.container.querySelector<HTMLElement>(".progress")!;
}

function fill(screen: RenderResult): HTMLElement {
    return screen.container.querySelector<HTMLElement>(".progress-bar")!;
}

// WCAG relative luminance of an `rgb()` or `color(srgb …)` value.
function luminance(color: string): number {
    const scale = color.startsWith("color(") ? 1 : 255;
    const [r, g, b] = color
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(c => Number(c) / scale)
        .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
}

describe("ProgressBar", () => {
    test.each([
        [0, false],
        [50, false],
        [100, false],
        [0, true],
        [50, true],
        [100, true]
    ])("at %i (label: %s) has no accessibility violations", async (value, showLabel) => {
        const screen = await renderProgressBar(progressProps({ staticCurrentValue: value, showLabel }));

        await expectAccessible(screen.container);
    });

    test("with a value above the maximum, the error message has no accessibility violations", async () => {
        const screen = await renderProgressBar(progressProps({ staticCurrentValue: 120 }));

        await expect.element(screen.getByText(/higher than the maximum/)).toBeVisible();
        await expectAccessible(screen.container);
    });

    test.each([
        [0, 0, 100, 0],
        [50, 0, 100, 0.5],
        [100, 0, 100, 1],
        [70, 20, 220, 0.25]
    ])("at %i between %i and %i, the fill covers %d of the track", async (value, min, max, fraction) => {
        const screen = await renderProgressBar(
            progressProps({ staticCurrentValue: value, staticMinValue: min, staticMaxValue: max })
        );

        const trackWidth = track(screen).getBoundingClientRect().width;
        expect(trackWidth).toBeCloseTo(TRACK_WIDTH, 0);
        await expect.poll(() => fill(screen).getBoundingClientRect().width).toBeCloseTo(trackWidth * fraction, 0);
        expect(fill(screen).getBoundingClientRect().left).toBeCloseTo(track(screen).getBoundingClientRect().left, 0);
    });

    // axe skips the label because the fill is 0px wide; the text overflows it onto the track, white on near-white.
    test.fails("at 0% the percentage label is readable against what is behind it", async () => {
        const screen = await renderProgressBar(progressProps({ staticCurrentValue: 0, showLabel: true }));
        await expect.element(screen.getByText("0%")).toBeInTheDocument();

        const range = document.createRange();
        range.selectNodeContents(fill(screen));
        const text = range.getBoundingClientRect();
        const fillRect = fill(screen).getBoundingClientRect();
        expect(text.width).toBeGreaterThan(0);
        const behind = text.right <= fillRect.right + 0.5 ? fill(screen) : track(screen);
        const ratio = contrast(getComputedStyle(fill(screen)).color, getComputedStyle(behind).backgroundColor);
        expect(ratio).toBeGreaterThanOrEqual(4.5);
    });

    test("exposes the value to assistive technology as a progressbar", async () => {
        const screen = await renderProgressBar(
            progressProps({ staticCurrentValue: 70, staticMinValue: 20, staticMaxValue: 220 })
        );

        const bar = screen.getByRole("progressbar", { name: "Progress" }).query();
        expect(bar).not.toBeNull();
        expect(bar).toHaveAttribute("aria-valuenow", "70");
        expect(bar).toHaveAttribute("aria-valuemin", "20");
        expect(bar).toHaveAttribute("aria-valuemax", "220");
    });
});
