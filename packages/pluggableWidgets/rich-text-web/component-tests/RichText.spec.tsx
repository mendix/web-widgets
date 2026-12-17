import { ReactNode } from "react";
import { describe, expect, test, vi } from "vitest";
import { Locator, page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import RichText from "../src/RichText";
import type { RichTextContainerProps } from "../typings/RichTextProps";

const VIEWPORT_HEIGHT = 800;

function richTextProps(overrides: Partial<RichTextContainerProps> = {}): RichTextContainerProps {
    return {
        name: "RichText",
        id: "RichText1",
        stringAttribute: new EditableValueBuilder<string>().withValue("").build(),
        preset: "basic",
        toolbarLocation: "top",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "percentageOfWidth",
        height: 75,
        minHeightUnit: "none",
        minHeight: 0,
        maxHeightUnit: "none",
        maxHeight: 0,
        OverflowY: "auto",
        toolbarConfig: "basic",
        history: true,
        fontStyle: true,
        fontScript: true,
        fontColor: true,
        code: true,
        indent: true,
        embed: true,
        align: true,
        list: true,
        remove: true,
        header: true,
        view: true,
        tableBetter: false,
        helpButton: false,
        advancedConfig: [],
        readOnlyStyle: "text",
        onChangeType: "onLeave",
        enableStatusBar: false,
        statusBarContent: "wordCount",
        dialogStyle: "inline",
        spellCheck: false,
        customFonts: [],
        enableDefaultUpload: true,
        linkValidation: true,
        styleDataFormat: "inline",
        keepNavigationKeys: false,
        ...overrides
    };
}

// `top` places the widget that many px from the top of the viewport.
async function renderRichText(
    props: RichTextContainerProps,
    { top = 20, before = null }: { top?: number; before?: ReactNode } = {}
): Promise<RenderResult> {
    // The toolbar labels follow the page language.
    document.documentElement.lang = "en";
    await page.viewport(1280, VIEWPORT_HEIGHT);
    const screen = await render(
        <div style={{ position: "absolute", top, left: 40, width: 600 }}>
            {before}
            <RichText {...props} />
        </div>
    );
    await expect.element(editor(screen)).toBeVisible();
    return screen;
}

function editor(screen: RenderResult): Locator {
    return page.elementLocator(screen.container.querySelector(".widget-rich-text")!).getByRole("textbox");
}

// The buttons show their name as a tooltip; see the test on their accessible names.
function toolbarButton(screen: RenderResult, title: string): Locator {
    return screen.getByTitle(title, { exact: true });
}

// The widget writes the value 200 ms after the last edit; assert on it with `expect.poll`.
// The last value the widget passed to setValue.
function written(props: RichTextContainerProps): string | undefined {
    return vi.mocked(props.stringAttribute.setValue).mock.lastCall?.[0];
}

function writtenHtml(props: RichTextContainerProps): Document {
    return new DOMParser().parseFromString(written(props) ?? "", "text/html");
}

function linksIn(props: RichTextContainerProps): Array<[string | null, string | null]> {
    return Array.from(writtenHtml(props).querySelectorAll("a"), a => [a.textContent, a.getAttribute("href")]);
}

describe("RichText", () => {
    test("formats the selected word with Ctrl/Cmd+B and the toolbar, and keeps it selected for the next keystroke", async () => {
        const props = richTextProps();
        const screen = await renderRichText(props);
        await editor(screen).click();
        await userEvent.keyboard("Hello world");
        await userEvent.keyboard("{Shift>}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{/Shift}");

        await userEvent.keyboard("{ControlOrMeta>}b{/ControlOrMeta}");
        await toolbarButton(screen, "Italic").click();
        await userEvent.keyboard("there");

        await expect
            .poll(() => written(props))
            .toMatch(/^<p>Hello <(strong><em|em><strong)>there<\/(em><\/strong|strong><\/em)><\/p>$/);
    });

    // The icon font's glyph, which CSS puts in each button, becomes the accessible name; the title is only read as a description.
    test.fails("names each toolbar button after its title", async () => {
        const screen = await renderRichText(richTextProps());

        await expect.element(screen.getByRole("button", { name: "Italic", exact: true })).toBeInTheDocument();
    });

    test("opens the link dialog below its button and links the selected text", async () => {
        const props = richTextProps();
        const screen = await renderRichText(props);
        await editor(screen).click();
        await userEvent.keyboard("Visit Mendix");
        await userEvent.keyboard(`{Shift>}${"{ArrowLeft}".repeat(6)}{/Shift}`);
        const button = toolbarButton(screen, "Insert Link");

        await button.click();

        const urlField = page.getByLabelText("URL");
        await expect.element(urlField).toHaveFocus();
        const buttonBox = button.element().getBoundingClientRect();
        const dialogBox = urlField.element().closest(".toolbar-dialog")!.getBoundingClientRect();
        // The dialog hangs 4 px under the button, aligned with its left edge.
        expect(dialogBox.top).toBeCloseTo(buttonBox.bottom + 4, 0);
        expect(dialogBox.left).toBeCloseTo(buttonBox.left, 0);

        await userEvent.keyboard("https://www.mendix.com{Enter}");

        await expect.element(urlField).not.toBeInTheDocument();
        await expect.poll(() => linksIn(props)).toEqual([["Mendix", "https://www.mendix.com"]]);
        expect(writtenHtml(props).body.textContent).toBe("Visit Mendix");
    });

    test("opens the link dialog above its button when there is no room below it", async () => {
        const props = richTextProps({ toolbarLocation: "bottom" });
        const screen = await renderRichText(props, { top: VIEWPORT_HEIGHT - 300 });
        const button = toolbarButton(screen, "Insert Link");
        const buttonBox = button.element().getBoundingClientRect();
        expect(VIEWPORT_HEIGHT - buttonBox.bottom).toBeLessThan(100);

        await button.click();

        const urlField = page.getByLabelText("URL");
        await expect.element(urlField).toBeVisible();
        const dialogBox = urlField.element().closest(".toolbar-dialog")!.getBoundingClientRect();
        expect(dialogBox.bottom).toBeCloseTo(buttonBox.top - 4, 0);
        await expect.element(page.getByRole("button", { name: "Insert", exact: true })).toBeInViewport({ ratio: 1 });
    });

    test("keeps the formatting and safe links of pasted HTML and drops javascript: links", async () => {
        const props = richTextProps();
        const screen = await renderRichText(props, {
            before: (
                <div contentEditable suppressContentEditableWarning aria-label="Copied text" role="textbox">
                    <strong>Bold</strong> <a href="https://example.com/">safe</a>{" "}
                    {/* eslint-disable-next-line @eslint-react/dom-no-script-url -- the unsafe link the paste must drop */}
                    <a href="javascript:alert(document.domain)">unsafe</a>
                </div>
            )
        });
        await screen.getByRole("textbox", { name: "Copied text" }).click();
        await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}");
        await userEvent.copy();

        await editor(screen).click();
        await userEvent.paste();

        await expect.poll(() => writtenHtml(props).body.textContent).toBe("Bold safe unsafe");
        expect(writtenHtml(props).querySelector("strong")?.textContent).toBe("Bold");
        expect(linksIn(props)).toEqual([["safe", "https://example.com/"]]);
    });

    test("grows with its content up to the maximum height, then scrolls to keep the typed line in view", async () => {
        const MAX_HEIGHT = 240;
        const props = richTextProps({ maxHeightUnit: "pixels", maxHeight: MAX_HEIGHT, OverflowY: "auto" });
        const screen = await renderRichText(props);
        await editor(screen).click();

        for (let line = 1; line <= 20; line++) {
            await userEvent.keyboard(line === 1 ? "Line 1" : `{Enter}Line ${line}`);
        }

        const content = editor(screen).element();
        const scroller = content.closest<HTMLElement>(".tiptap-editor")!;
        await expect.poll(() => content.querySelectorAll("p").length).toBe(20);
        expect(scroller.getBoundingClientRect().height).toBeCloseTo(MAX_HEIGHT, 0);
        expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
        const lastLine = content.querySelector("p:last-child")!.getBoundingClientRect();
        const box = scroller.getBoundingClientRect();
        expect(lastLine.top).toBeGreaterThanOrEqual(box.top);
        expect(lastLine.bottom).toBeLessThanOrEqual(box.bottom);
    });

    describe("inside a list item that navigates with the keyboard", () => {
        const NAVIGATION_KEYS = [
            "ArrowLeft",
            "ArrowRight",
            "ArrowUp",
            "ArrowDown",
            "Home",
            "End",
            "PageUp",
            "PageDown"
        ];

        // Does what a Gallery item does with the keys it receives.
        async function renderInItem(props: RichTextContainerProps): Promise<{ screen: RenderResult; keys: string[] }> {
            const keys: string[] = [];
            const screen = await render(
                <div
                    onKeyDown={event => {
                        keys.push(event.key);
                        if (NAVIGATION_KEYS.includes(event.key)) {
                            event.preventDefault();
                        }
                    }}
                >
                    <RichText {...props} />
                </div>
            );
            await expect.element(editor(screen)).toBeVisible();
            return { screen, keys };
        }

        test("moves the cursor with the navigation keys when they are kept in the editor", async () => {
            const props = richTextProps({ keepNavigationKeys: true });
            const { screen, keys } = await renderInItem(props);
            await editor(screen).click();

            await userEvent.keyboard("bd{ArrowLeft}c{Home}a{End}e{Enter}g{ArrowUp}{Home}>{ArrowDown}{Home}f");

            await expect.poll(() => written(props)).toBe("<p>&gt;abcde</p><p>fg</p>");
            expect(keys.filter(key => NAVIGATION_KEYS.includes(key))).toEqual([]);
        });

        test("passes navigation keys on to the item by default", async () => {
            const { screen, keys } = await renderInItem(richTextProps());
            await editor(screen).click();

            await userEvent.keyboard(NAVIGATION_KEYS.map(key => `{${key}}`).join(""));

            expect(keys).toEqual(NAVIGATION_KEYS);
        });

        test("passes other keys on to the item", async () => {
            const { screen, keys } = await renderInItem(richTextProps({ keepNavigationKeys: true }));
            await editor(screen).click();

            await userEvent.keyboard("a{Escape}");

            expect(keys).toEqual(["a", "Escape"]);
        });

        test("passes navigation keys on to the item when read-only", async () => {
            const stringAttribute = new EditableValueBuilder<string>()
                .withValue('<p><a href="https://example.com/">link</a></p>')
                .isReadOnly()
                .build();
            const { screen, keys } = await renderInItem(richTextProps({ stringAttribute, keepNavigationKeys: true }));
            screen.container.querySelector<HTMLElement>(".ProseMirror a")!.focus();

            await userEvent.keyboard("{ArrowDown}");

            expect(keys).toEqual(["ArrowDown"]);
        });
    });
});
