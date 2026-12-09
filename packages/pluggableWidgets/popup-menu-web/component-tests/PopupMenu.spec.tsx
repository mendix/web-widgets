import { CSSProperties, ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { actionValue, dynamic } from "@mendix/widget-plugin-test-utils";
import PopupMenu from "../src/PopupMenu";
import type { BasicItemsType, PopupMenuContainerProps } from "../typings/PopupMenuProps";

// Mirrors offset(5) in src/hooks/usePopup.ts: the gap between the trigger and the menu.
const GAP = 5;
const VIEWPORT = { width: 1280, height: 800 };

function item(caption: string): BasicItemsType {
    return { itemType: "item", caption: dynamic.available(caption), styleClass: "defaultStyle", action: actionValue() };
}

function menuProps(overrides: Partial<PopupMenuContainerProps> = {}): PopupMenuContainerProps {
    return {
        name: "popupMenu1",
        class: "",
        advancedMode: false,
        menuTrigger: <button type="button">Actions</button>,
        basicItems: [item("Edit"), item("Duplicate"), item("Delete")],
        customItems: [],
        trigger: "onclick",
        clickCloseOn: "onClickAnywhere",
        hoverCloseOn: "onHoverLeave",
        position: "bottom",
        clippingStrategy: "absolute",
        menuToggle: false,
        ...overrides
    };
}

async function renderMenu(props: PopupMenuContainerProps, position: CSSProperties): Promise<RenderResult> {
    const Layout = (): ReactElement => (
        <div style={{ position: "absolute", ...position }}>
            <PopupMenu {...props} />
        </div>
    );
    await page.viewport(VIEWPORT.width, VIEWPORT.height);
    return render(<Layout />);
}

const rect = (element: Element): DOMRect => element.getBoundingClientRect();
const centerX = (r: DOMRect): number => r.left + r.width / 2;
const centerY = (r: DOMRect): number => r.top + r.height / 2;

function triggerButton(screen: RenderResult): ReturnType<RenderResult["getByRole"]> {
    return screen.getByRole("button", { name: "Actions" });
}

// Floating UI positions the menu in a frame after it opens; wait until it stops moving.
async function shownMenu(screen: RenderResult): Promise<HTMLElement> {
    const menu = screen.getByRole("menu");
    await expect.element(menu).toBeVisible();
    const element = menu.element() as HTMLElement;
    let last = "";
    await expect
        .poll(() => {
            const now = JSON.stringify(rect(element));
            const stable = now === last;
            last = now;
            return stable;
        })
        .toBe(true);
    return element;
}

// The share of the element that is visible, after clipping by the viewport and by ancestors with overflow: hidden.
function visibleRatio(element: Element): Promise<number> {
    return new Promise(resolve => {
        const observer = new IntersectionObserver(([entry]) => {
            observer.disconnect();
            resolve(entry.intersectionRatio);
        });
        observer.observe(element);
    });
}

async function moveMouseTo(x: number, y: number): Promise<void> {
    await userEvent.hover(document.documentElement, { position: { x, y } });
}

describe("Popup menu", () => {
    test("opens on click centered below the trigger, with focus on the first item", async () => {
        const screen = await renderMenu(menuProps(), { top: 300, left: 400 });

        await triggerButton(screen).click();

        const menu = await shownMenu(screen);
        const trigger = rect(triggerButton(screen).element());
        expect(rect(menu).top).toBeCloseTo(trigger.bottom + GAP, 0);
        expect(centerX(rect(menu))).toBeCloseTo(centerX(trigger), 0);
        await expect.element(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus();
        await expect.element(triggerButton(screen)).toHaveAttribute("aria-expanded", "true");
    });

    test.each([
        { position: "top", expected: (m: DOMRect, t: DOMRect) => [m.bottom, t.top - GAP, centerX(m), centerX(t)] },
        { position: "right", expected: (m: DOMRect, t: DOMRect) => [m.left, t.right + GAP, centerY(m), centerY(t)] },
        { position: "left", expected: (m: DOMRect, t: DOMRect) => [m.right, t.left - GAP, centerY(m), centerY(t)] }
    ] as const)("opens on the $position of the trigger when configured", async ({ position, expected }) => {
        const screen = await renderMenu(menuProps({ position }), { top: 300, left: 400 });

        await triggerButton(screen).click();

        const menu = await shownMenu(screen);
        const [edge, expectedEdge, center, expectedCenter] = expected(
            rect(menu),
            rect(triggerButton(screen).element())
        );
        expect(edge).toBeCloseTo(expectedEdge, 0);
        expect(center).toBeCloseTo(expectedCenter, 0);
    });

    test("flips above the trigger and stays inside the viewport near its bottom-right corner", async () => {
        const screen = await renderMenu(menuProps(), { bottom: 10, right: 10 });

        await triggerButton(screen).click();

        const menu = await shownMenu(screen);
        const trigger = rect(triggerButton(screen).element());
        expect(rect(menu).bottom).toBeCloseTo(trigger.top - GAP, 0);
        expect(rect(menu).top).toBeGreaterThanOrEqual(0);
        // Floating UI rounds the menu's position to whole pixels, so it may stick out by less than one.
        expect(rect(menu).right).toBeLessThan(VIEWPORT.width + 1);
    });

    test("with the fixed clipping strategy, a parent with overflow: hidden doesn't cut the menu off", async () => {
        const Clipped = ({ props }: { props: PopupMenuContainerProps }): ReactElement => (
            <div style={{ position: "absolute", top: 200, left: 400, width: 300, height: 60, overflow: "hidden" }}>
                <PopupMenu {...props} />
            </div>
        );
        await page.viewport(VIEWPORT.width, VIEWPORT.height);

        const absolute = await render(<Clipped props={menuProps({ clippingStrategy: "absolute" })} />);
        await triggerButton(absolute).click();
        await shownMenu(absolute);
        expect(await visibleRatio(absolute.getByRole("menuitem", { name: "Delete" }).element())).toBe(0);
        await absolute.unmount();

        const fixed = await render(<Clipped props={menuProps({ clippingStrategy: "fixed" })} />);
        await triggerButton(fixed).click();
        await shownMenu(fixed);
        for (const menuItem of fixed.getByRole("menuitem").elements()) {
            expect(await visibleRatio(menuItem)).toBe(1);
        }
    });

    test("on hover, opens, stays open while the mouse moves onto it, and runs the item clicked", async () => {
        const props = menuProps({ trigger: "onhover" });
        const screen = await renderMenu(props, { top: 300, left: 400 });

        await triggerButton(screen).hover();
        await shownMenu(screen);
        const trigger = rect(triggerButton(screen).element());
        await moveMouseTo(centerX(trigger), trigger.bottom + GAP / 2);
        await screen.getByRole("menuitem", { name: "Delete" }).click();

        expect(props.basicItems[2].action!.execute).toHaveBeenCalledTimes(1);
        expect(props.basicItems[0].action!.execute).not.toHaveBeenCalled();
        await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();

        await triggerButton(screen).hover();
        await shownMenu(screen);
        await moveMouseTo(5, 5);

        await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();
    });

    test("closes on a click outside without running an action", async () => {
        const props = menuProps();
        const screen = await renderMenu(props, { top: 300, left: 400 });

        await triggerButton(screen).click();
        await shownMenu(screen);
        await userEvent.click(document.documentElement, { position: { x: 5, y: 5 } });

        await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();
        for (const { action } of props.basicItems) {
            expect(action!.execute).not.toHaveBeenCalled();
        }
    });
});
