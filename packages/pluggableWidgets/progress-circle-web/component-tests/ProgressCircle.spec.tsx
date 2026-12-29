import type { DynamicValue } from "mendix";
import { describe, expect, test, vi } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { ProgressCircle } from "../src/ProgressCircle";
import type { ProgressCircleContainerProps } from "../typings/ProgressCircleProps";

// shifty is CommonJS with __esModule and no default export. The widget build's default import falls back to the
// whole module (as Rollup's commonjs plugin does); Vite's pre-bundling gives undefined, so do what the build does.
vi.mock("shifty", async importOriginal => {
    const shifty = await importOriginal<Record<string, unknown>>();
    return { ...shifty, default: shifty };
});

function circleProps(patch: Partial<ProgressCircleContainerProps> = {}): ProgressCircleContainerProps {
    return {
        name: "progressCircle1",
        class: "",
        type: "static",
        staticCurrentValue: 50,
        staticMinValue: 0,
        staticMaxValue: 100,
        allowValueAboveMax: false,
        showLabel: false,
        labelType: "percentage",
        ariaLabel: { status: "available", value: "Progress" } as DynamicValue<string>,
        ...patch
    };
}

async function renderCircle(props: ProgressCircleContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: 200 }}>
            <ProgressCircle {...props} />
        </div>
    );
    await expect.poll(() => screen.container.querySelector(".widget-progress-circle-path")).not.toBeNull();
    return screen;
}

// The share of the circle the progress path draws: the dash pattern shows `length - offset` of the path.
function drawnFraction(screen: RenderResult): number {
    const path = screen.container.querySelector<SVGPathElement>(".widget-progress-circle-path")!;
    const style = getComputedStyle(path);
    const dash = parseFloat(style.strokeDasharray);
    expect(dash).toBeCloseTo(path.getTotalLength(), 1);
    return 1 - parseFloat(style.strokeDashoffset) / dash;
}

describe("ProgressCircle", () => {
    test.each([
        [0, false],
        [50, false],
        [100, false],
        [0, true],
        [50, true],
        [100, true]
    ])("at %i (label: %s) has no accessibility violations", async (value, showLabel) => {
        const screen = await renderCircle(circleProps({ staticCurrentValue: value, showLabel }));

        await expectAccessible(screen.container);
    });

    test("with a value above the maximum, the error message has no accessibility violations", async () => {
        const screen = await renderCircle(circleProps({ staticCurrentValue: 120, showLabel: true }));

        await expect.element(screen.getByRole("alert")).toMatchTextContent(/higher than the maximum/);
        await expectAccessible(screen.container);
    });

    // Each case starts at the other end of the range, so the arc has to move to the value.
    test.each([
        [0, 0, 100, 0],
        [50, 0, 100, 0.5],
        [100, 0, 100, 1],
        [70, 20, 220, 0.25]
    ])("moving to %i between %i and %i, the arc covers %d of the circle", async (value, min, max, fraction) => {
        const range = { staticMinValue: min, staticMaxValue: max };
        const screen = await renderCircle(circleProps({ staticCurrentValue: fraction < 0.5 ? max : min, ...range }));
        await expect.poll(() => drawnFraction(screen), { timeout: 3000 }).toBeCloseTo(fraction < 0.5 ? 1 : 0, 2);

        await screen.rerender(
            <div style={{ width: 200 }}>
                <ProgressCircle {...circleProps({ staticCurrentValue: value, ...range })} />
            </div>
        );

        await expect.poll(() => drawnFraction(screen), { timeout: 3000 }).toBeCloseTo(fraction, 2);
        const trail = screen.container.querySelector<SVGPathElement>(".widget-progress-circle-trail-path")!;
        expect(getComputedStyle(trail).strokeDasharray).toBe("none");
    });

    test("exposes the value to assistive technology as a progressbar", async () => {
        const screen = await renderCircle(
            circleProps({ staticCurrentValue: 70, staticMinValue: 20, staticMaxValue: 220 })
        );

        const circle = screen.getByRole("progressbar", { name: "Progress" }).query();
        expect(circle).not.toBeNull();
        expect(circle).toHaveAttribute("aria-valuenow", "70");
        expect(circle).toHaveAttribute("aria-valuemin", "20");
        expect(circle).toHaveAttribute("aria-valuemax", "220");
    });
});
