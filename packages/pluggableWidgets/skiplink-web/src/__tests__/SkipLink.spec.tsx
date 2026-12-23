import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { ListContentIdType, SkipLinkContainerProps, SkipLinkPreviewProps } from "../../typings/SkipLinkProps";
import { SkipLink } from "../SkipLink";
import { check } from "../SkipLink.editorConfig";

function props(overrides: Partial<SkipLinkContainerProps> = {}): SkipLinkContainerProps {
    return {
        name: "skipLink1",
        class: "mx-name-skipLink1",
        linkText: dynamic.available("main content"),
        mainContentId: "main-content",
        skipToPrefix: dynamic.available("Skip to"),
        listContentId: [],
        rootElementId: "root",
        ...overrides
    };
}

function listItem(text: string, id: ReturnType<typeof dynamic.available<string>>): ListContentIdType {
    return { linkTextInList: dynamic.available(text), contentIdInList: id };
}

function addTarget(tag: string, id?: string): HTMLElement {
    const element = document.createElement(tag);
    if (id) {
        element.id = id;
    }
    document.body.appendChild(element);
    return element;
}

describe("SkipLink", () => {
    beforeEach(() => {
        document.body.innerHTML = '<div id="root"><div id="page"></div></div>';
    });

    describe("rendering", () => {
        it("renders the main link with prefix and target as the first element in #root", () => {
            render(<SkipLink {...props()} />);

            const link = screen.getByRole("link", { name: "Skip to main content" });
            expect(link).toHaveAttribute("href", "#main-content");
            expect(document.getElementById("root")!.firstElementChild).toContainElement(link);
        });

        it("renders the text without a leading space when the prefix is empty", () => {
            render(<SkipLink {...props({ skipToPrefix: dynamic.available("") })} />);

            expect(screen.getByRole("link")).toHaveTextContent(/^main content$/);
        });

        it("renders an additional link for each list item whose target ID is available", () => {
            const listContentId = [
                listItem("navigation", dynamic.available("nav")),
                listItem("loading", dynamic.loading<string>()),
                listItem("empty", dynamic.available("")),
                listItem("footer", dynamic.available("footer"))
            ];
            render(<SkipLink {...props({ listContentId })} />);

            expect(screen.getAllByRole("link").map(link => [link.textContent, link.getAttribute("href")])).toEqual([
                ["Skip to main content", "#main-content"],
                ["Skip to navigation", "#nav"],
                ["Skip to footer", "#footer"]
            ]);
        });

        it("applies the class and style from Studio Pro to the container, not to each link", () => {
            render(<SkipLink {...props({ class: "my-class", style: { color: "red" } })} />);

            const container = document.querySelector(".widget-skip-link-container");
            expect(container).toHaveClass("my-class");
            expect(container).toHaveStyle({ color: "rgb(255, 0, 0)" });
            expect(screen.getByRole("link")).not.toHaveClass("my-class");
        });

        it("removes the links from #root on unmount", () => {
            const { unmount } = render(<SkipLink {...props()} />);
            unmount();

            expect(document.querySelector(".widget-skip-link-container")).not.toBeInTheDocument();
            expect(document.getElementById("root")!.firstElementChild!.id).toBe("page");
        });

        it("renders the links as the first element of a custom root element", () => {
            document.body.innerHTML = '<div id="root"></div><div id="app"><div id="page"></div></div>';
            render(<SkipLink {...props({ rootElementId: "app" })} />);

            expect(document.getElementById("app")!.firstElementChild).toContainElement(screen.getByRole("link"));
        });

        it("renders the links as the first element of the body when the root element ID is empty", () => {
            const warn = jest.spyOn(console, "warn").mockImplementation();
            render(<SkipLink {...props({ rootElementId: "" })} />);

            expect(document.body.firstElementChild).toContainElement(screen.getByRole("link"));
            expect(warn).not.toHaveBeenCalled();
            warn.mockRestore();
        });

        it("falls back to the body and warns when the root element is not on the page", () => {
            const warn = jest.spyOn(console, "warn").mockImplementation();
            render(<SkipLink {...props({ rootElementId: "missing" })} />);

            expect(document.body.firstElementChild).toContainElement(screen.getByRole("link"));
            expect(warn).toHaveBeenCalledWith(
                "Root element ID 'missing' was not found on the page, the skip links are added to the body"
            );
            warn.mockRestore();
        });
    });

    describe("activation", () => {
        it("moves focus to the target and removes the temporary tabindex when focus leaves", () => {
            const target = addTarget("div", "main-content");
            render(<SkipLink {...props()} />);

            fireEvent.click(screen.getByRole("link"));

            expect(target).toHaveFocus();
            expect(target).toHaveAttribute("tabindex", "-1");

            target.blur();
            expect(target).not.toHaveAttribute("tabindex");
        });

        it("keeps a tabindex the target already had", () => {
            const target = addTarget("div", "main-content");
            target.tabIndex = 0;
            render(<SkipLink {...props()} />);

            fireEvent.click(screen.getByRole("link"));
            target.blur();

            expect(target).toHaveAttribute("tabindex", "0");
        });

        it("moves focus to the target of an additional link", () => {
            addTarget("div", "main-content");
            const nav = addTarget("nav", "nav");
            render(<SkipLink {...props({ listContentId: [listItem("navigation", dynamic.available("nav"))] })} />);

            fireEvent.click(screen.getByRole("link", { name: "Skip to navigation" }));

            expect(nav).toHaveFocus();
        });

        it("moves focus to the <main> element when no target ID is set", () => {
            const main = addTarget("main");
            render(<SkipLink {...props({ mainContentId: "" })} />);

            fireEvent.click(screen.getByRole("link"));

            expect(main).toHaveFocus();
        });

        it("logs an error and keeps focus on the link when the target is not on the page", () => {
            const error = jest.spyOn(console, "error").mockImplementation();
            render(<SkipLink {...props({ mainContentId: "missing" })} />);
            const link = screen.getByRole("link");
            link.focus();

            fireEvent.click(link);

            expect(link).toHaveFocus();
            expect(error).toHaveBeenCalledWith("Target element ID 'missing' was not found on the page");
            error.mockRestore();
        });

        it("logs an error when no target ID is set and the page has no <main> element", () => {
            const error = jest.spyOn(console, "error").mockImplementation();
            render(<SkipLink {...props({ mainContentId: "" })} />);

            fireEvent.click(screen.getByRole("link"));

            expect(error).toHaveBeenCalledWith(
                "Could not find a main element on page and no target element ID specified in widget properties."
            );
            error.mockRestore();
        });

        it("does not navigate to the fragment", () => {
            addTarget("div", "main-content");
            render(<SkipLink {...props()} />);

            const notCancelled = fireEvent.click(screen.getByRole("link"));

            expect(notCancelled).toBe(false);
        });
    });
});

describe("check", () => {
    function values(overrides: Partial<SkipLinkPreviewProps> = {}): SkipLinkPreviewProps {
        return {
            linkText: "main content",
            mainContentId: "main-content",
            skipToPrefix: "Skip to",
            listContentId: [],
            rootElementId: "root",
            ...overrides
        } as SkipLinkPreviewProps;
    }

    it("accepts a valid configuration, also without a target ID", () => {
        expect(check(values())).toEqual([]);
        expect(check(values({ mainContentId: "" }))).toEqual([]);
        expect(check(values({ rootElementId: "" }))).toEqual([]);
    });

    it("reports an invalid root element ID", () => {
        expect(check(values({ rootElementId: "#root" }))).toEqual([
            { property: "rootElementId", message: "Root element ID '#root' contains invalid characters" }
        ]);
    });

    it.each(["", "   "])("reports empty link text %p", linkText => {
        expect(check(values({ linkText }))).toEqual([
            { property: "linkText", message: "Skip link text cannot be empty" }
        ]);
    });

    it.each(["'main nav'", "'#nav'", " '#nav' "])(
        "reports an invalid target ID %p of an additional link",
        contentIdInList => {
            const listContentId = [
                { linkTextInList: "navigation", contentIdInList: "'nav'" },
                { linkTextInList: "footer", contentIdInList }
            ];
            const targetId = contentIdInList.trim().slice(1, -1);
            expect(check(values({ listContentId }))).toEqual([
                {
                    property: "listContentId/2/contentIdInList",
                    message: `Target element ID '${targetId}' contains invalid characters`
                }
            ]);
        }
    );

    it.each(["'nav'", "$currentObject/TargetId", "'nav' + ' bar'", ""])(
        "does not report the target ID %p of an additional link that is valid or not a plain string literal",
        contentIdInList => {
            expect(check(values({ listContentId: [{ linkTextInList: "navigation", contentIdInList }] }))).toEqual([]);
        }
    );

    it.each(["main content", "#main", "main\tcontent"])("reports invalid target ID %p", mainContentId => {
        expect(check(values({ mainContentId }))).toEqual([
            { property: "mainContentId", message: `Target element ID '${mainContentId}' contains invalid characters` }
        ]);
    });
});
