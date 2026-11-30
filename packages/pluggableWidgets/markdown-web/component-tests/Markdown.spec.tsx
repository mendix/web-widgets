import { describe, expect, test } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import Markdown from "../src/Markdown";

const WIDTH = 600;

async function renderMarkdown(markdown: string): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: WIDTH }}>
            <Markdown
                name="markdown1"
                id="markdown1"
                stringAttribute={new EditableValueBuilder<string>().withValue(markdown).build()}
            />
        </div>
    );
    // The widget first shows the raw value, then replaces it with the rendered HTML.
    await expect.poll(() => widget(screen).textContent).not.toBe(markdown);
    return screen;
}

function widget(screen: RenderResult): HTMLElement {
    return screen.container.querySelector<HTMLElement>(".widget-markdown")!;
}

function textRect(element: HTMLElement, text: string): DOMRect {
    const node = element.firstChild!;
    const start = node.textContent!.indexOf(text);
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, start + text.length);
    return range.getBoundingClientRect();
}

function pngDataUrl(width: number, height: number): string {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#264ae5";
    context.fillRect(0, 0, width, height);
    return canvas.toDataURL("image/png");
}

describe("Markdown", () => {
    test.each([
        ["headings and lists", "# Release notes\n\n## Fixes\n\n- First *fix*\n- Second **fix**\n\n1. One\n2. Two"],
        ["a table", "| Name | Price |\n| --- | --- |\n| Apple | 1 |\n| Pear | 2 |"],
        ["code", "Run `pnpm test`:\n\n```\nif (a) {\n    b();\n}\n```"],
        ["math", "Inline $c = \\pm\\sqrt{a^2 + b^2}$\n\n$$\\int_0^1 x^2 dx$$"]
    ])("is accessible with %s", async (_, markdown) => {
        const screen = await renderMarkdown(markdown);
        await expectAccessible(widget(screen));
    });

    // link-in-text-block: links in a paragraph get Atlas' link color (2.81:1 to the text) and no underline.
    test.fails("is accessible with links in a paragraph", async () => {
        const screen = await renderMarkdown(
            "Read the [documentation](https://docs.mendix.com) or visit www.mendix.com."
        );
        await expectAccessible(widget(screen));
    });

    test("headings keep their level, links are real links, and unsafe links and HTML stay text", async () => {
        const screen = await renderMarkdown(
            [
                "# Release notes",
                "## Fixes",
                "[documentation](https://docs.mendix.com)",
                "[run me](javascript:alert(1))",
                "<b onmouseover=alert(1)>bold</b>"
            ].join("\n\n")
        );

        await expect.element(screen.getByRole("heading", { level: 1, name: "Release notes" })).toBeVisible();
        await expect.element(screen.getByRole("heading", { level: 2, name: "Fixes" })).toBeVisible();
        await expect
            .element(screen.getByRole("link", { name: "documentation" }))
            .toHaveAttribute("href", "https://docs.mendix.com");
        await expect.element(screen.getByRole("link", { name: "run me" })).not.toBeInTheDocument();
        await expect.element(screen.getByText("[run me](javascript:alert(1))")).toBeVisible();
        await expect.element(screen.getByText("<b onmouseover=alert(1)>bold</b>")).toBeVisible();
        expect(widget(screen).querySelector("b")).toBeNull();
    });

    test("images get their alt text and are scaled down to a part of the widget's width", async () => {
        const screen = await renderMarkdown(`![Company logo](${pngDataUrl(800, 200)})`);

        const image = screen.getByRole("img", { name: "Company logo" });
        await expect.poll(() => (image.element() as HTMLImageElement).complete).toBe(true);
        const { width } = image.element().getBoundingClientRect();
        expect(width).toBeGreaterThan(0);
        expect(width).toBeLessThan(WIDTH / 2);
    });

    test("code blocks keep their line breaks and indentation, and long lines stay inside the block", async () => {
        const longLine = `const message = "${"a".repeat(200)}";`;
        const screen = await renderMarkdown(`\`\`\`\nif (a) {\n    b();\n}\n${longLine}\n\`\`\``);

        const pre = widget(screen).querySelector("pre")!;
        const code = pre.querySelector("code")!;
        expect(["pre", "pre-wrap"]).toContain(getComputedStyle(code).whiteSpace);

        const first = textRect(code, "if (a) {");
        const second = textRect(code, "b();");
        const charWidth = first.width / "if (a) {".length;
        expect(second.top).toBeGreaterThanOrEqual(first.bottom - 1);
        expect(second.left - first.left).toBeCloseTo(4 * charWidth, 0);

        expect(pre.getBoundingClientRect().right).toBeLessThanOrEqual(widget(screen).getBoundingClientRect().right);
        expect(pre.scrollWidth).toBeLessThanOrEqual(pre.clientWidth);
    });
});
