import type { DynamicValue } from "mendix";
import { ReactElement } from "react";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import Tooltip from "../src/Tooltip";
import type { TooltipContainerProps } from "../typings/TooltipProps";

// Mirrors offset(8) in src/utils/useFloatingUI.ts: the gap between the trigger and the tooltip.
const GAP = 8;
const VIEWPORT = { width: 1280, height: 800 };

function tooltipProps(overrides: Partial<TooltipContainerProps> = {}): TooltipContainerProps {
    return {
        name: "tooltip1",
        class: "",
        trigger: <button type="button">Save</button>,
        renderMethod: "text",
        textMessage: { status: "available", value: "Saves your changes" } as DynamicValue<string>,
        tooltipPosition: "top",
        arrowPosition: "none",
        openOn: "hoverFocus",
        ...overrides
    };
}

async function renderTooltip(
    props: TooltipContainerProps,
    position: { top: number; left: number }
): Promise<RenderResult> {
    const Layout = (): ReactElement => (
        <div style={{ position: "absolute", ...position }}>
            <Tooltip {...props} />
        </div>
    );
    await page.viewport(VIEWPORT.width, VIEWPORT.height);
    return render(<Layout />);
}

function rect(element: Element): DOMRect {
    return element.getBoundingClientRect();
}

const centerX = (r: DOMRect): number => r.left + r.width / 2;
const centerY = (r: DOMRect): number => r.top + r.height / 2;

// The arrow is a square whose ::before is rotated 45°, so what users see is a diamond around the square's center.
function diamond(arrow: HTMLElement): DOMRect {
    const r = rect(arrow);
    const half = (r.width * Math.SQRT2) / 2;
    return new DOMRect(centerX(r) - half, centerY(r) - half, half * 2, half * 2);
}

async function shownTooltip(screen: RenderResult): Promise<{ tooltip: HTMLElement; arrow: HTMLElement }> {
    const tooltip = screen.getByRole("tooltip");
    await expect.element(tooltip).toBeVisible();
    const element = tooltip.element() as HTMLElement;
    // Floating UI positions in a frame after opening; wait until the tooltip stops moving.
    let last = "";
    await expect
        .poll(() => {
            const now = JSON.stringify(rect(element));
            const stable = now === last;
            last = now;
            return stable;
        })
        .toBe(true);
    return { tooltip: element, arrow: element.querySelector<HTMLElement>("[class^='widget-tooltip-arrow']")! };
}

function trigger(screen: RenderResult): DOMRect {
    return rect(screen.getByRole("button", { name: "Save" }).element());
}

async function moveMouseTo(x: number, y: number): Promise<void> {
    await userEvent.hover(document.documentElement, { position: { x, y } });
}

describe("Tooltip", () => {
    test("shows on hover above the trigger, centered, with the arrow pointing down at it", async () => {
        const screen = await renderTooltip(tooltipProps(), { top: 300, left: 400 });

        await screen.getByRole("button", { name: "Save" }).hover();

        const { tooltip, arrow } = await shownTooltip(screen);
        expect(rect(tooltip).bottom).toBeCloseTo(trigger(screen).top - GAP, 0);
        expect(centerX(rect(tooltip))).toBeCloseTo(centerX(trigger(screen)), 0);
        expect(centerX(rect(arrow))).toBeCloseTo(centerX(trigger(screen)), 0);
        expect(diamond(arrow).top).toBeLessThan(rect(tooltip).bottom);
        expect(diamond(arrow).bottom).toBeGreaterThan(rect(tooltip).bottom);

        await moveMouseTo(5, 5);

        await expect.element(screen.getByRole("tooltip")).not.toBeInTheDocument();
    });

    test("shows on keyboard focus on the configured side and hides on Escape", async () => {
        const screen = await renderTooltip(tooltipProps({ tooltipPosition: "right" }), { top: 300, left: 400 });

        await userEvent.tab();

        await expect.element(screen.getByRole("button", { name: "Save" })).toHaveFocus();
        const { tooltip, arrow } = await shownTooltip(screen);
        expect(rect(tooltip).left).toBeCloseTo(trigger(screen).right + GAP, 0);
        expect(centerY(rect(tooltip))).toBeCloseTo(centerY(trigger(screen)), 0);
        expect(centerY(rect(arrow))).toBeCloseTo(centerY(trigger(screen)), 0);
        expect(diamond(arrow).left).toBeLessThan(rect(tooltip).left);
        expect(diamond(arrow).right).toBeGreaterThan(rect(tooltip).left);

        await userEvent.keyboard("{Escape}");

        await expect.element(screen.getByRole("tooltip")).not.toBeInTheDocument();
        await expect.element(screen.getByRole("button", { name: "Save" })).toHaveFocus();
    });

    test("flips above the trigger when there is no room below it", async () => {
        const screen = await renderTooltip(tooltipProps({ tooltipPosition: "bottom" }), {
            top: VIEWPORT.height - 40,
            left: 400
        });

        await screen.getByRole("button", { name: "Save" }).hover();

        const { tooltip, arrow } = await shownTooltip(screen);
        expect(rect(tooltip).bottom).toBeCloseTo(trigger(screen).top - GAP, 0);
        expect(rect(tooltip).top).toBeGreaterThanOrEqual(0);
        expect(diamond(arrow).top).toBeLessThan(rect(tooltip).bottom);
        expect(diamond(arrow).bottom).toBeGreaterThan(rect(tooltip).bottom);
    });

    test("stays open while the mouse crosses the gap onto custom content, so a link in it can be clicked", async () => {
        const onLinkClick = vi.fn((event: MouseEvent) => event.preventDefault());
        const screen = await renderTooltip(
            tooltipProps({
                renderMethod: "custom",
                htmlMessage: (
                    <a href="#help" onClick={e => onLinkClick(e.nativeEvent)}>
                        Read more
                    </a>
                )
            }),
            { top: 300, left: 400 }
        );

        await screen.getByRole("button", { name: "Save" }).hover();
        await shownTooltip(screen);
        await moveMouseTo(centerX(trigger(screen)), trigger(screen).top - GAP / 2);
        await screen.getByRole("link", { name: "Read more" }).click();

        expect(onLinkClick).toHaveBeenCalledTimes(1);
        await expect.element(screen.getByRole("tooltip")).toBeVisible();

        await moveMouseTo(5, 5);

        await expect.element(screen.getByRole("tooltip")).not.toBeInTheDocument();
    });

    test("in click mode, opens on a click on the left of the trigger and closes on a click outside", async () => {
        const screen = await renderTooltip(tooltipProps({ openOn: "click", tooltipPosition: "left" }), {
            top: 300,
            left: 400
        });

        await screen.getByRole("button", { name: "Save" }).hover();
        await expect.element(screen.getByRole("tooltip")).not.toBeInTheDocument();

        await screen.getByRole("button", { name: "Save" }).click();

        const { tooltip } = await shownTooltip(screen);
        expect(rect(tooltip).right).toBeCloseTo(trigger(screen).left - GAP, 0);
        expect(centerY(rect(tooltip))).toBeCloseTo(centerY(trigger(screen)), 0);

        await userEvent.click(document.documentElement, { position: { x: 5, y: 5 } });

        await expect.element(screen.getByRole("tooltip")).not.toBeInTheDocument();
    });

    // Known bug: with the arrow at the start, the arrow is moved left by its own width (alignmentOffset in
    // src/utils/useFloatingUI.ts), so for a 16px icon trigger it hangs off the tooltip's corner, left of the trigger.
    test.fails("points the start arrow at a narrow trigger", async () => {
        const screen = await renderTooltip(
            tooltipProps({
                arrowPosition: "start",
                trigger: (
                    <button type="button" aria-label="Save" style={{ width: 16, padding: 0 }}>
                        S
                    </button>
                )
            }),
            { top: 300, left: 400 }
        );

        await screen.getByRole("button", { name: "Save" }).hover();

        const { tooltip, arrow } = await shownTooltip(screen);
        expect(rect(tooltip).left).toBeCloseTo(trigger(screen).left, 0);
        // Half the 8px arrow: the arrow's tip is above some part of the trigger's middle.
        expect(Math.abs(centerX(rect(arrow)) - centerX(trigger(screen)))).toBeLessThanOrEqual(4);
    });
});
