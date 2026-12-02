import { ReactNode } from "react";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { actionValue, dynamic, list } from "@mendix/widget-plugin-test-utils";
import { HTMLElement as HTMLElementWidget } from "../src/HTMLElement";
import type {
    AttributesType,
    EventNameEnum,
    EventsType,
    HTMLElementContainerProps,
    TagNameEnum
} from "../typings/HTMLElementProps";

function attribute(attributeName: string, value: string): AttributesType {
    return { attributeName, attributeValueType: "expression", attributeValueExpression: dynamic.available(value) };
}

function event(eventName: EventNameEnum, patch: Partial<EventsType> = {}): EventsType {
    return {
        eventName,
        eventAction: actionValue(),
        eventStopPropagation: false,
        eventPreventDefault: false,
        ...patch
    };
}

function elementProps(patch: Partial<HTMLElementContainerProps> = {}): HTMLElementContainerProps {
    return {
        name: "htmlElement1",
        class: "",
        tagName: "div",
        tagNameCustom: "",
        tagUseRepeat: false,
        tagContentRepeatDataSource: list(0),
        tagContentMode: "container",
        attributes: [],
        events: [],
        sanitizationConfigFull: "",
        ...patch
    };
}

function container(tagName: TagNameEnum, content: ReactNode): Partial<HTMLElementContainerProps> {
    return { tagName, tagContentMode: "container", tagContentContainer: content };
}

function innerHTML(html: string): Partial<HTMLElementContainerProps> {
    return { tagName: "div", tagContentMode: "innerHTML", tagContentHTML: dynamic.available(html) };
}

function closeButton(): Partial<HTMLElementContainerProps> {
    return {
        ...container("span", <span aria-hidden="true">×</span>),
        attributes: [attribute("role", "button"), attribute("tabindex", "0"), attribute("aria-label", "Close")],
        events: [event("onClick"), event("onKeyDown")]
    };
}

async function renderElement(props: HTMLElementContainerProps): Promise<RenderResult> {
    return render(
        <div style={{ width: 600 }}>
            <HTMLElementWidget {...props} />
        </div>
    );
}

describe("HTMLElement", () => {
    test.each([
        ["a heading with widgets inside", container("h2", <span>Orders</span>)],
        ["a list from HTML", innerHTML("<ul><li>First</li><li>Second</li></ul>")],
        ["a span configured as a button", closeButton()]
    ])("is accessible as %s", async (_, patch) => {
        const screen = await renderElement(elementProps(patch));
        await expect
            .element(page.elementLocator(screen.container.querySelector(".widget-html-element")!))
            .toBeVisible();
        await expectAccessible(screen.container);
    });

    test("renders the configured tag with its attributes, and a click runs the action", async () => {
        const onParentClick = vi.fn();
        const click = event("onClick", { eventStopPropagation: true });
        const screen = await render(
            <div onClick={onParentClick}>
                <HTMLElementWidget
                    {...elementProps({
                        ...container("__customTag__", "Shipping"),
                        tagNameCustom: "section",
                        class: "mx-name-htmlElement1",
                        attributes: [
                            attribute("aria-label", "Shipping"),
                            attribute("class", "card"),
                            attribute("style", "border-left: 4px solid rgb(0, 128, 0); padding: 12px")
                        ],
                        events: [click]
                    })}
                />
            </div>
        );

        const region = screen.getByRole("region", { name: "Shipping" });
        await expect.element(region).toBeVisible();
        const element = region.element();
        expect(element.tagName).toBe("SECTION");
        expect(element).toHaveClass("mx-name-htmlElement1", "card");
        expect(getComputedStyle(element).borderLeftWidth).toBe("4px");
        expect(getComputedStyle(element).borderLeftColor).toBe("rgb(0, 128, 0)");
        expect(getComputedStyle(element).paddingTop).toBe("12px");

        await region.click();
        expect(click.eventAction!.execute).toHaveBeenCalledTimes(1);
        expect(onParentClick).not.toHaveBeenCalled();
    });

    test("a span configured as a button is reached with Tab, named, and runs its action from the keyboard", async () => {
        const props = elementProps(closeButton());
        const screen = await renderElement(props);
        const [click, keyDown] = props.events;

        await userEvent.tab();
        const button = screen.getByRole("button", { name: "Close" });
        await expect.element(button).toHaveFocus();

        await userEvent.keyboard("{Enter}");
        expect(keyDown.eventAction!.execute).toHaveBeenCalledTimes(1);
        await button.click();
        expect(click.eventAction!.execute).toHaveBeenCalledTimes(1);
    });

    test("HTML content keeps its markup but its scripts and event handlers don't run", async () => {
        const ran = vi.fn();
        Object.assign(window, { htmlElementRan: ran });
        const screen = await renderElement(
            elementProps(
                innerHTML(
                    "<p>Hello <b>world</b></p>" +
                        "<script>window.htmlElementRan('script')</script>" +
                        '<img alt="Broken" src="data:image/png;base64,broken" onerror="window.htmlElementRan(\'onerror\')">' +
                        "<a href=\"javascript:window.htmlElementRan('href')\" onclick=\"window.htmlElementRan('onclick')\">Open</a>"
                )
            )
        );

        await expect.element(screen.getByText("world")).toBeVisible();
        expect(screen.getByText("world").element().tagName).toBe("B");
        const image = screen.getByRole("img", { name: "Broken" }).element() as HTMLImageElement;
        await expect.poll(() => image.complete).toBe(true);
        await screen.getByText("Open").click();

        expect(ran).not.toHaveBeenCalled();
        delete (window as { htmlElementRan?: unknown }).htmlElementRan;
    });
});
