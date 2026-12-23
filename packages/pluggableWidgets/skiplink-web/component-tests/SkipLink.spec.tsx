import { ReactElement, ReactNode } from "react";
import { beforeEach, describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { SkipLink } from "../src/SkipLink";
import type { SkipLinkContainerProps } from "../typings/SkipLinkProps";

const LINK_TEXT = "Skip to main content";

function skipLinkProps(
    mainContentId: string,
    listContentId: SkipLinkContainerProps["listContentId"] = []
): SkipLinkContainerProps {
    return {
        name: "skipLink1",
        class: "mx-skiplink",
        linkText: dynamic.available("main content"),
        skipToPrefix: dynamic.available("Skip to"),
        mainContentId,
        listContentId,
        rootElementId: "root"
    };
}

// A Mendix page: navigation on top and the main content below the fold.
function Page(props: { children?: ReactNode; main?: ReactNode }): ReactElement {
    return (
        <div>
            {props.children}
            <nav aria-label="Menu">
                <a href="#home">Home</a>
                <a href="#orders">Orders</a>
            </nav>
            <div style={{ height: 2000 }} />
            {props.main}
        </div>
    );
}

function MainContent(props: { id?: string }): ReactElement {
    return (
        <main id={props.id}>
            <h1>Orders</h1>
            <a href="#first-order">First order</a>
        </main>
    );
}

// Mendix renders the app into #root; the widget puts its link in there.
async function renderPage(ui: ReactElement): Promise<RenderResult> {
    const root = document.getElementById("root")!;
    const screen = await render(ui, { container: root.appendChild(document.createElement("div")) });
    await expect.element(link()).toBeInTheDocument();
    return screen;
}

function link(): ReturnType<typeof page.getByRole> {
    return page.getByRole("link", { name: LINK_TEXT });
}

describe("SkipLink", () => {
    beforeEach(() => {
        document.getElementById("root")?.remove();
        const root = document.createElement("div");
        root.id = "root";
        document.body.prepend(root);
        window.scrollTo(0, 0);
    });

    test.each([
        ["hidden", false],
        ["focused", true]
    ])("is accessible when %s", async (_, focused) => {
        await renderPage(
            <Page main={<MainContent id="main-content" />}>
                <SkipLink {...skipLinkProps("main-content")} />
            </Page>
        );
        if (focused) {
            await userEvent.tab();
            await expect.element(link()).toBeInViewport({ ratio: 1 });
        }
        await expectAccessible(document.getElementById("root")!);
    });

    test("stays out of sight until the first Tab on the page focuses it and shows it", async () => {
        await renderPage(
            <Page main={<MainContent id="main-content" />}>
                <SkipLink {...skipLinkProps("main-content")} />
            </Page>
        );
        await expect.element(link()).not.toBeInViewport();

        await userEvent.tab();

        await expect.element(link()).toHaveFocus();
        await expect.element(link()).toBeInViewport({ ratio: 1 });
    });

    test("Enter moves focus to the main content, scrolls to it, and the next Tab continues inside it", async () => {
        await renderPage(
            <Page main={<MainContent id="main-content" />}>
                <SkipLink {...skipLinkProps("main-content")} />
            </Page>
        );
        const main = page.getByRole("main");
        await expect.element(main).not.toBeInViewport();

        await userEvent.tab();
        await userEvent.keyboard("{Enter}");

        await expect.element(main).toHaveFocus();
        await expect.element(page.getByRole("heading", { name: "Orders" })).toBeInViewport();

        await userEvent.tab();
        await expect.element(page.getByRole("link", { name: "First order" })).toHaveFocus();
        await expect.element(main).not.toHaveAttribute("tabindex");
    });

    test("without an id it finds the main element, also when the page adds it after the link", async () => {
        const skipLink = <SkipLink {...skipLinkProps("")} />;
        const screen = await renderPage(<Page>{skipLink}</Page>);
        await expect.element(page.getByRole("main")).not.toBeInTheDocument();

        await screen.rerender(<Page main={<MainContent />}>{skipLink}</Page>);
        await expect.element(page.getByRole("main")).toBeInTheDocument();
        await userEvent.tab();
        await userEvent.keyboard("{Enter}");

        await expect.element(page.getByRole("main")).toHaveFocus();
        await expect.element(page.getByRole("heading", { name: "Orders" })).toBeInViewport();
    });

    test("shows every link while any of them has focus, and an additional link moves focus to its target", async () => {
        const listContentId = [
            { linkTextInList: dynamic.available("navigation"), contentIdInList: dynamic.available("menu") }
        ];
        await renderPage(
            <Page main={<MainContent id="main-content" />}>
                <SkipLink {...skipLinkProps("main-content", listContentId)} />
            </Page>
        );
        document.querySelector("nav")!.id = "menu";
        const navLink = page.getByRole("link", { name: "Skip to navigation" });

        await userEvent.tab();
        await userEvent.tab();

        await expect.element(navLink).toHaveFocus();
        await expect.element(navLink).toBeInViewport({ ratio: 1 });
        await expect.element(link()).toBeInViewport({ ratio: 1 });

        await userEvent.keyboard("{Enter}");
        await expect.element(page.getByRole("navigation", { name: "Menu" })).toHaveFocus();
        await expect.element(link()).not.toBeInViewport();
    });

    test("draws a dark focus ring of at least 2px that contrasts with the white link box", async () => {
        await renderPage(
            <Page main={<MainContent id="main-content" />}>
                <SkipLink {...skipLinkProps("main-content")} />
            </Page>
        );
        await userEvent.tab();
        await expect.element(link()).toHaveFocus();

        const style = getComputedStyle(link().element());
        // Atlas transitions link colors, so the ring fades in from the link color.
        await expect.poll(() => style.outlineColor).toBe("rgb(10, 10, 10)");
        expect(style.outlineStyle).toBe("solid");
        expect(parseFloat(style.outlineWidth)).toBeGreaterThanOrEqual(2);
        expect(getComputedStyle(document.querySelector(".widget-skip-link-container")!).backgroundColor).toBe(
            "rgb(255, 255, 255)"
        );
    });
});
