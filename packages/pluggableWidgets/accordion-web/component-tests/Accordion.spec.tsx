import { ReactElement, ReactNode, useState } from "react";
import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Accordion } from "../src/Accordion";
import type { AccordionContainerProps, GroupsType } from "../typings/AccordionProps";

const CONTENT_HEIGHT = 120;

function group(
    header: string,
    content: ReactNode = <div style={{ height: CONTENT_HEIGHT }}>{header} content</div>
): GroupsType {
    return {
        headerRenderMode: "text",
        headerText: dynamic.available(header),
        headerHeading: "headingThree",
        content,
        visible: dynamic.available(true),
        loadContent: "always",
        initialCollapsedState: "collapsed",
        initiallyCollapsed: dynamic.available(true)
    };
}

function accordionProps(
    groups: GroupsType[],
    expandBehavior: AccordionContainerProps["expandBehavior"] = "multipleExpanded"
): AccordionContainerProps {
    return {
        name: "accordion",
        class: "",
        advancedMode: false,
        groups,
        collapsible: true,
        expandBehavior,
        animate: true,
        showIcon: "right",
        animateIcon: true
    };
}

async function renderAccordion(props: AccordionContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: 600 }}>
            <Accordion {...props} />
        </div>
    );
    await expect.element(screen.getByRole("button", { name: props.groups[0].headerText.value })).toBeVisible();
    return screen;
}

function headerOf(screen: RenderResult, name: string): ReturnType<RenderResult["getByRole"]> {
    return screen.getByRole("button", { name });
}

function panelOf(screen: RenderResult, name: string): HTMLElement {
    return document.getElementById(headerOf(screen, name).element().getAttribute("aria-controls")!)!;
}

function contentOf(screen: RenderResult, name: string): HTMLElement {
    return panelOf(screen, name).querySelector<HTMLElement>(".widget-accordion-group-content")!;
}

// The group animates its content row (grid-template-rows). Resolves with the panel's height when that transition
// ends, before the widget reacts to the end.
function nextRowTransitionEnd(screen: RenderResult, name: string): Promise<number> {
    const panel = panelOf(screen, name);
    const groupElement = panel.closest("section")!;
    return new Promise(resolve => {
        const listener = (event: TransitionEvent): void => {
            if (event.target === groupElement && event.propertyName === "grid-template-rows") {
                screen.container.removeEventListener("transitionend", listener, true);
                resolve(panel.getBoundingClientRect().height);
            }
        };
        screen.container.addEventListener("transitionend", listener, true);
    });
}

// Waits until the element's height holds for 10 frames.
async function settledHeight(element: HTMLElement): Promise<number> {
    let last = -1;
    for (let stable = 0; stable < 10;) {
        await new Promise(requestAnimationFrame);
        const height = element.getBoundingClientRect().height;
        stable = height === last ? stable + 1 : 0;
        last = height;
    }
    return last;
}

async function toggle(screen: RenderResult, name: string): Promise<number> {
    const ended = nextRowTransitionEnd(screen, name);
    await headerOf(screen, name).click();
    return ended;
}

describe("Accordion animation", () => {
    test("expanding a group animates its panel to the content's height", async () => {
        const screen = await renderAccordion(accordionProps([group("Fruits"), group("Vegetables")]));

        const height = await toggle(screen, "Fruits");

        expect(height).toBeCloseTo(contentOf(screen, "Fruits").getBoundingClientRect().height, 0);
        await expect.element(headerOf(screen, "Fruits")).toHaveAttribute("aria-expanded", "true");
        expect(panelOf(screen, "Fruits").getBoundingClientRect().height).toBeCloseTo(height, 0);
        await expect.element(screen.getByText("Fruits content")).toBeInViewport({ ratio: 1 });
    });

    test("collapsing a group animates its panel to 0 and hides it", async () => {
        const screen = await renderAccordion(accordionProps([group("Fruits"), group("Vegetables")]));
        await toggle(screen, "Fruits");

        const height = await toggle(screen, "Fruits");

        expect(height).toBe(0);
        await expect.element(headerOf(screen, "Fruits")).toHaveAttribute("aria-expanded", "false");
        await expect.element(screen.getByText("Fruits content")).not.toBeVisible();
    });

    test("a group that loads its content when expanded opens to the content's height", async () => {
        const screen = await renderAccordion(
            accordionProps([{ ...group("Fruits"), loadContent: "whenExpanded" }, group("Vegetables")])
        );
        expect(contentOf(screen, "Fruits").childElementCount).toBe(0);

        const height = await toggle(screen, "Fruits");

        expect(height).toBeGreaterThan(CONTENT_HEIGHT);
        expect(height).toBeCloseTo(contentOf(screen, "Fruits").getBoundingClientRect().height, 0);
    });

    test("an open panel grows with its content", async () => {
        function Growing(): ReactElement {
            const [height, setHeight] = useState(CONTENT_HEIGHT);
            return (
                <button style={{ display: "block", height }} onClick={() => setHeight(CONTENT_HEIGHT * 2)}>
                    Grow
                </button>
            );
        }
        const screen = await renderAccordion(
            accordionProps([{ ...group("Fruits", <Growing />), initialCollapsedState: "expanded" }])
        );

        await settledHeight(panelOf(screen, "Fruits"));

        await screen.getByRole("button", { name: "Grow" }).click();

        await expect
            .poll(() => contentOf(screen, "Fruits").getBoundingClientRect().height)
            .toBeGreaterThan(CONTENT_HEIGHT * 2);
        expect(await settledHeight(panelOf(screen, "Fruits"))).toBeCloseTo(
            contentOf(screen, "Fruits").getBoundingClientRect().height,
            0
        );
    });
});

describe("Accordion expand behavior", () => {
    test("in single expanded mode, opening a group closes the open one", async () => {
        const screen = await renderAccordion(accordionProps([group("Fruits"), group("Vegetables")], "singleExpanded"));
        await toggle(screen, "Fruits");

        const closed = nextRowTransitionEnd(screen, "Fruits");
        const opened = await toggle(screen, "Vegetables");

        expect(await closed).toBe(0);
        expect(opened).toBeCloseTo(contentOf(screen, "Vegetables").getBoundingClientRect().height, 0);
        await expect.element(headerOf(screen, "Fruits")).toHaveAttribute("aria-expanded", "false");
        await expect.element(headerOf(screen, "Vegetables")).toHaveAttribute("aria-expanded", "true");
    });

    test("in multiple expanded mode, opening a group keeps the open one open", async () => {
        const screen = await renderAccordion(
            accordionProps([group("Fruits"), group("Vegetables")], "multipleExpanded")
        );
        await toggle(screen, "Fruits");

        await toggle(screen, "Vegetables");

        await expect.element(headerOf(screen, "Fruits")).toHaveAttribute("aria-expanded", "true");
        await expect.element(screen.getByText("Fruits content")).toBeVisible();
        await expect.element(headerOf(screen, "Vegetables")).toHaveAttribute("aria-expanded", "true");
    });
});

describe("Accordion keyboard", () => {
    test("Enter and Space toggle the focused group, arrow keys, Home and End move between headers", async () => {
        const screen = await renderAccordion(accordionProps([group("Fruits"), group("Vegetables"), group("Grains")]));
        await userEvent.tab();
        await expect.element(headerOf(screen, "Fruits")).toHaveFocus();

        let ended = nextRowTransitionEnd(screen, "Fruits");
        await userEvent.keyboard("{Enter}");
        await ended;
        await expect.element(headerOf(screen, "Fruits")).toHaveAttribute("aria-expanded", "true");
        await expect.element(headerOf(screen, "Fruits")).toHaveFocus();

        ended = nextRowTransitionEnd(screen, "Fruits");
        await userEvent.keyboard(" ");
        await ended;
        await expect.element(headerOf(screen, "Fruits")).toHaveAttribute("aria-expanded", "false");
        await expect.element(headerOf(screen, "Fruits")).toHaveFocus();

        await userEvent.keyboard("{ArrowDown}");
        await expect.element(headerOf(screen, "Vegetables")).toHaveFocus();
        await userEvent.keyboard("{End}");
        await expect.element(headerOf(screen, "Grains")).toHaveFocus();
        await userEvent.keyboard("{ArrowUp}");
        await expect.element(headerOf(screen, "Vegetables")).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect.element(headerOf(screen, "Fruits")).toHaveFocus();
    });
});
