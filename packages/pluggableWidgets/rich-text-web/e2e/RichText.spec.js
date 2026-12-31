import { expect, test } from "@mendix/run-e2e/fixtures";
import { waitForMendixApp, waitFrames } from "@mendix/run-e2e/mendix-helpers";

/**
 * Empties the editor before a test types its own content.
 *
 * `selectText()` builds a plain DOM range. ProseMirror maps that back to its own selection, and for
 * the generated content — which contains a table — the result is not an `AllSelection`, so Backspace
 * deletes nothing and the document survives untouched. `Ctrl/Cmd+A` goes through ProseMirror's own
 * `selectAll` command instead, which always yields a deletable selection.
 *
 * Leftover content made downstream tests fail for unrelated-looking reasons: a bullet list built over
 * the surviving paragraphs produced five `<li>` instead of one, and a double click landed on text
 * that was not the one just typed.
 *
 * The `.tiptap` DOM keeps a placeholder paragraph when empty, so assert on text, not child count.
 */
async function clearEditor(page, editor) {
    await expect(async () => {
        await editor.click();
        await page.keyboard.press("ControlOrMeta+a");
        await page.keyboard.press("Backspace");
        await expect(editor).toHaveText("", { timeout: 2000 });
    }).toPass({ timeout: 15000 });
}

/**
 * Clicks a toolbar button and waits until the editor has focus again.
 *
 * The click moves focus to the button, and Tiptap's `focus()` hands it back only on the next
 * animation frame. Keys typed before that frame go to the button: the first characters are lost,
 * and `Enter` presses the button again, which turns a list that was just created back off.
 */
async function clickToolbarButton(widget, title) {
    await widget.locator(`.tiptap-toolbar button[title="${title}"]`).click();
    await expect(widget.locator(".tiptap")).toBeFocused();
}

/**
 * Scrolls a widget into view and lays it out from scratch, so its screenshot has one possible result.
 *
 * The widget sits at a fraction of a pixel, and Chromium keeps the rounding from whatever had loaded
 * when it first painted the toolbar. Pages with cached and uncached fonts then draw the ends of the
 * toolbar separators one pixel apart, although every element has the same size and position.
 */
async function scrollIntoViewWithFreshLayout(page, locator) {
    await expect(locator.locator(".tiptap-toolbar").first()).toBeVisible();
    await page.evaluate(() => document.fonts.load('1em "RichTextIconFont"'));
    await locator.evaluate(element => {
        element.style.display = "none";
    });
    await waitFrames(page);
    await locator.evaluate(element => {
        element.style.display = "";
    });
    await locator.scrollIntoViewIfNeeded();
}

test.describe("RichText", () => {
    // "default" (not "serial"): tests still run in order in a single worker, but a
    // failure does not skip the remaining tests, so one CI run reports every
    // screenshot diff instead of stopping at the first one.
    test.describe.configure({ mode: "default" });
    test("compares with a screenshot baseline and checks if inline basic mode are rendered as expected", async ({
        page
    }) => {
        await page.goto("/");
        await waitForMendixApp(page);
        await page.click("text=Generate Data");
        await page.goto("/p/basic");
        await waitForMendixApp(page);
        await page.locator(".mx-name-richText1").scrollIntoViewIfNeeded();
        await expect(page.locator(".mx-name-richText1")).toBeVisible();
        await expect(page.locator(".mx-name-richText1")).toHaveScreenshot(`inlineBasicMode.png`);
    });

    test("compares with a screenshot baseline and checks if toolbar basic mode are rendered as expected", async ({
        page
    }) => {
        await page.goto("/p/basic");
        await waitForMendixApp(page);
        await expect(page.locator(".mx-name-richText4")).toBeVisible();
        await expect(page.locator(".mx-name-richText4")).toHaveScreenshot(`toolbarBasicMode.png`);
    });

    test("compares with a screenshot baseline and checks if bottom toolbar advanced mode are rendered as expected", async ({
        page
    }) => {
        await page.goto("/p/advanced");
        await waitForMendixApp(page);
        await expect(page.locator(".mx-name-richText1")).toBeVisible();
        // Soft: a diff here must not abort the test, otherwise the dialog
        // screenshot below is never compared and its diff never uploaded.
        await expect.soft(page.locator(".mx-name-richText1")).toHaveScreenshot(`bottomToolbarAdvancedMode.png`);

        await page.click('.mx-name-richText1 .tiptap-toolbar button[title="Insert Image"]');
        // Dialogs render in a portal on <body>, so they are not descendants of the widget.
        await expect(page.locator(".toolbar-dialog.image-dialog").first()).toHaveScreenshot(`insertImageDialog.png`);
    });

    test("compares with a screenshot baseline and checks if toolbar advanced mode are rendered as expected", async ({
        page
    }) => {
        await page.goto("/p/advanced");
        await waitForMendixApp(page);
        await page.locator(".mx-name-richText4").scrollIntoViewIfNeeded();
        await expect(page.locator(".mx-name-richText4")).toBeVisible();
        await expect.soft(page.locator(".mx-name-richText4")).toHaveScreenshot(`toolbarAdvancedMode.png`);

        await page.click('.mx-name-richText4 .tiptap-toolbar button[title="View/Edit Code"]');
        await expect(page.locator(".mx-name-richText4 .highlighted-code-editor").first()).toHaveScreenshot(
            `viewCodeDialog.png`
        );
    });

    test("compares with a screenshot baseline and checks if inline custom mode are rendered as expected", async ({
        page
    }) => {
        await page.goto("/p/custom");
        await waitForMendixApp(page);
        await expect(page.locator(".mx-name-richText1")).toBeVisible();
        await expect(page.locator(".mx-name-richText1")).toHaveScreenshot(`inlineCustomMode.png`);
    });

    test("compares with a screenshot baseline and checks if toolbar custom mode are rendered as expected", async ({
        page
    }) => {
        await page.goto("/p/custom");
        await waitForMendixApp(page);
        await expect(page.locator(".mx-name-richText2")).toBeVisible();
        await expect(page.locator(".mx-name-richText2")).toHaveScreenshot(`toolbarCustomMode.png`);
    });

    test("compares with a screenshot baseline and checks if inline custom mode with all options enabled are rendered as expected", async ({
        page
    }) => {
        await page.goto("/p/custom");
        await waitForMendixApp(page);
        await scrollIntoViewWithFreshLayout(page, page.locator(".mx-name-richText3"));
        await expect(page.locator(".mx-name-richText3")).toBeVisible();
        await expect(page.locator(".mx-name-richText3")).toHaveScreenshot(`customModeAllOptions.png`);
    });

    test("compares with a screenshot baseline and checks if toolbar custom mode with none option enabled are rendered as expected", async ({
        page
    }) => {
        await page.goto("/p/custom");
        await waitForMendixApp(page);
        await scrollIntoViewWithFreshLayout(page, page.locator(".mx-name-richText4"));
        await expect(page.locator(".mx-name-richText4")).toBeVisible();
        await expect(page.locator(".mx-name-richText4")).toHaveScreenshot(`customModeNoneOptions.png`);
    });

    test("compares with a screenshot baseline and checks for readonly mode basic styling", async ({ page }) => {
        await page.goto("/p/read-only");
        await waitForMendixApp(page);
        await page.locator(".mx-name-richText3").scrollIntoViewIfNeeded();
        await expect(page.locator(".mx-name-richText3")).toBeVisible();
        await expect(page.locator(".mx-name-richText3")).toHaveScreenshot(`readOnlyModeBasic.png`);
    });

    test("compares with a screenshot baseline and checks for readonly mode bordered styling", async ({ page }) => {
        await page.goto("/p/read-only");
        await waitForMendixApp(page);
        await page.locator(".mx-name-richText2").scrollIntoViewIfNeeded();
        await expect(page.locator(".mx-name-richText2")).toBeVisible();
        await expect(page.locator(".mx-name-richText2")).toHaveScreenshot(`readOnlyModeBordered.png`);
    });

    test("compares with a screenshot baseline and checks for readonly mode read panel styling", async ({ page }) => {
        await page.goto("/p/read-only");
        await waitForMendixApp(page);
        await page.locator(".mx-name-richText6").scrollIntoViewIfNeeded();
        await expect(page.locator(".mx-name-richText6")).toBeVisible();
        await expect(page.locator(".mx-name-richText6")).toHaveScreenshot(`readOnlyModeReadPanel.png`);
    });

    test("compares with a screenshot baseline and checks if class mode editor is rendered as expected", async ({
        page
    }) => {
        await page.goto("/p/classmode");
        await waitForMendixApp(page);
        await expect(page.locator(".mx-name-richText1")).toBeVisible();
        await expect(page.locator(".mx-name-richText1")).toHaveScreenshot(`classModeEditor.png`, { threshold: 0.4 });
    });

    // class mode is under development
    // test("checks that class mode editor output uses CSS classes instead of inline styles", async ({ page }) => {
    //     await page.goto("/p/classmode");
    //     await waitForMendixApp(page);

    //     const editor = page.locator(".mx-name-richText1 .tiptap");
    //     await expect(editor).toBeVisible();

    //     // Apply text color, highlight and indent to the first block so the
    //     // class-based output can be asserted. Re-select before each command
    //     // because clicking a toolbar control collapses the DOM selection.
    //     const firstBlock = editor.locator("h1, h2, h3, p").first();

    //     await firstBlock.click({ clickCount: 3 });
    //     await page.click('.mx-name-richText1 button[title="Text Color"]');
    //     await page.locator(".color-picker-dropdown div[title]").nth(10).click();

    //     await firstBlock.click({ clickCount: 3 });
    //     await page.click('.mx-name-richText1 button[title="Background Color"]');
    //     await page.locator(".color-picker-dropdown div[title]").nth(10).click();

    //     await firstBlock.click({ clickCount: 3 });
    //     await page.click('.mx-name-richText1 button[title="Increase Indent"]');

    //     const html = await editor.innerHTML();

    //     // Class mode emits class + data-* attributes, not inline styles.
    //     expect(html).toMatch(/class="[^"]*has-text-color/);
    //     expect(html).toMatch(/data-text-color="/);
    //     expect(html).toMatch(/class="[^"]*has-text-highlight/);
    //     expect(html).toMatch(/data-text-highlight="/);
    //     expect(html).toMatch(/class="[^"]*indent-\d/);
    //     expect(html).toMatch(/data-indent="/);
    //     expect(html).not.toMatch(/style="[^"]*color:/);
    //     expect(html).not.toMatch(/style="[^"]*background-color:/);
    //     expect(html).not.toMatch(/style="[^"]*padding-left:/);
    // });

    test("compares with a screenshot baseline of the View/Edit Code dialog in class mode", async ({ page }) => {
        await page.goto("/p/classmode");
        await waitForMendixApp(page);
        await page.click('.mx-name-richText1 .tiptap-toolbar button[title="View/Edit Code"]');
        await expect(page.locator(".mx-name-richText1 .highlighted-code-editor").first()).toHaveScreenshot(
            `classModeViewCodeDialog.png`
        );
    });

    test("compares with a screenshot for rich text inside modal popup layout", async ({ page }) => {
        await page.goto("/");
        await waitForMendixApp(page);

        await page.click(".mx-navbar-item [title='Demo']");

        await page.click('.mx-name-customWidget1 .tiptap-toolbar button[title="Insert YouTube Video"]');
        await expect
            .soft(page.locator(".toolbar-dialog.video-dialog").first())
            .toHaveScreenshot(`richTextDialogInsidePopup.png`);

        await page.locator(".toolbar-dialog.video-dialog #video-url").fill("https://www.mendix.com");
        await expect(page.locator(".toolbar-dialog.video-dialog").first()).toHaveScreenshot(
            `richTextDialogInsidePopupEdit.png`
        );
    });

    test("clearing all content leaves the editor empty, not a stray <p></p>", async ({ page }) => {
        await page.goto("/");
        await waitForMendixApp(page);
        await page.click("text=Generate Data");
        await page.goto("/p/basic");
        await waitForMendixApp(page);

        // Find the first editable rich text editor
        const editor = page.locator(".mx-name-richText1 .tiptap");
        await editor.scrollIntoViewIfNeeded();
        await expect(editor).toBeVisible();

        await clearEditor(page, editor);

        // Blur the editor to trigger the save/normalize path. Not with Tab: inside the content,
        // Tab indents the paragraph and keeps focus.
        await editor.blur();
        await expect(editor).not.toBeFocused();

        // The editor should now be empty. Tiptap keeps a placeholder paragraph
        // in the DOM, but the widget normalizes that empty paragraph to an
        // empty string on save (see normalizeEmpty in EditorWrapper).
        await expect(editor).toHaveText("");
        // No text nodes remain — only an empty placeholder paragraph/break.
        const strippedText = (await editor.innerHTML()).replace(/<[^>]*>/g, "").trim();
        expect(strippedText).toBe("");
    });

    test("Tab nests a list inside a table cell instead of jumping cells", async ({ page }) => {
        await page.goto("/p/advanced");
        await waitForMendixApp(page);

        const widget = page.locator(".mx-name-richText1");
        const editor = widget.locator(".tiptap");
        await editor.scrollIntoViewIfNeeded();
        await expect(editor).toBeVisible();

        // Clear any generated content so the assertions target only what we type.
        await clearEditor(page, editor);

        // Insert a 2×2 table via the toolbar grid selector. Cells are laid out
        // row-major (10×10), so row 2 / col 2 is index (2-1)*10 + (2-1) = 11.
        await widget.locator('.tiptap-toolbar button[title="Insert Table"]').click();
        await expect(page.locator(".table-grid-selector")).toBeVisible();
        const tableCell = page.locator(".table-grid-selector .table-grid-cell").nth(11);
        await tableCell.hover();
        await tableCell.click();
        await expect(editor.locator("table")).toBeVisible();

        // Put the cursor in the first body cell and build a two-item bullet list.
        await editor.locator("table td").first().click();
        await clickToolbarButton(widget, "Bullet List");
        await page.keyboard.type("first");
        await page.keyboard.press("Enter");
        await page.keyboard.type("second");

        // Tab on the second item must nest it (create a sublist) rather than move
        // the caret to the next table cell.
        await page.keyboard.press("Tab");

        // A nested list exists inside the table cell: a <ul> descendant of an <li>.
        await expect(editor.locator("table li ul")).toHaveCount(1);
    });

    for (const { label, button, tag } of [
        { label: "bullet", button: "Bullet List", tag: "ul" },
        { label: "numbered", button: "Numbered List", tag: "ol" }
    ]) {
        test(`enlarging a ${label} list item's first run enlarges its marker`, async ({ page }) => {
            await page.goto("/p/advanced");
            await waitForMendixApp(page);

            const widget = page.locator(".mx-name-richText1");
            const editor = widget.locator(".tiptap");
            await editor.scrollIntoViewIfNeeded();
            await expect(editor).toBeVisible();

            await clearEditor(page, editor);

            await clickToolbarButton(widget, button);
            await page.keyboard.type("item");
            await expect(editor.locator(`${tag} li`)).toHaveCount(1);

            // The document holds only this item, so selecting everything selects its first run.
            // `Ctrl/Cmd+A` runs ProseMirror's `selectAll`, which sets the editor's selection at
            // once. A native selection such as `Shift+Home` reaches the editor only on a later
            // `selectionchange`, so the font size could still meet a collapsed selection, be
            // stored as a mark for the next typed text, and write no <span>.
            await page.keyboard.press("ControlOrMeta+a");

            await widget.locator('.tiptap-toolbar button[title="Font Size"]').click();
            await widget.locator('.tiptap-toolbar [data-value="84px"]').click();
            await expect(editor.locator(`${tag} li span`)).toHaveCount(1);

            // `::marker` is a pseudo-element, so `toHaveCSS` cannot reach it. `expect.poll`
            // keeps the retry behaviour that a bare `evaluate` would lose.
            await expect
                .poll(() => editor.locator(`${tag} li`).evaluate(li => getComputedStyle(li, "::marker").fontSize))
                .toBe("84px");

            // The marker grows leftward out of the list's padding, so the gutter has to leave
            // room for it — otherwise the number or bullet is clipped at the editor's edge.
            const gutter = await editor
                .locator(tag)
                .first()
                .evaluate(list => parseFloat(getComputedStyle(list).paddingLeft));
            expect(gutter).toBeGreaterThan(84);
        });
    }

    test("setting a numbered list's start number renumbers it and widens the gutter", async ({ page }) => {
        await page.goto("/p/advanced");
        await waitForMendixApp(page);

        const widget = page.locator(".mx-name-richText1");
        const editor = widget.locator(".tiptap");
        await editor.scrollIntoViewIfNeeded();
        await expect(editor).toBeVisible();

        await clearEditor(page, editor);

        await clickToolbarButton(widget, "Numbered List");
        await page.keyboard.type("one");
        await page.keyboard.press("Enter");
        await page.keyboard.type("two");
        await page.keyboard.press("Enter");
        await page.keyboard.type("three");
        await expect(editor.locator("ol li")).toHaveCount(3);

        await widget.locator('.tiptap-toolbar button[title="Numbered List - Style options"]').click();
        const startInput = widget.getByRole("spinbutton", { name: "Start at" });
        await expect(startInput).toHaveValue("1");
        await startInput.fill("98");
        await startInput.press("Enter");

        await expect(startInput).toBeHidden();
        await expect(editor.locator("ol")).toHaveAttribute("start", "98");

        // The last item renders `100.`, which does not fit the default 1.5em gutter.
        const { gutter, fontSize } = await editor.locator("ol").evaluate(list => ({
            gutter: parseFloat(getComputedStyle(list).paddingLeft),
            fontSize: parseFloat(getComputedStyle(list).fontSize)
        }));
        expect(gutter).toBeGreaterThan(1.5 * fontSize);
    });

    test("inserting a YouTube URL renders a framable embed URL", async ({ page }) => {
        await page.goto("/p/advanced");
        await waitForMendixApp(page);

        const widget = page.locator(".mx-name-richText1");
        const editor = widget.locator(".tiptap");
        await editor.scrollIntoViewIfNeeded();
        await expect(editor).toBeVisible();

        await clearEditor(page, editor);

        await widget.locator('.tiptap-toolbar button[title="Insert YouTube Video"]').click();
        // Portalled to <body>, so scope the dialog to the page rather than the widget.
        const dialog = page.locator(".toolbar-dialog.video-dialog").first();
        await expect(dialog).toBeVisible();

        await dialog.locator("#video-url").fill("https://www.youtube.com/watch?v=3k66DQuU31A");
        await dialog.locator('button[type="submit"]').click();

        // Assert on the iframe attributes only, never on the frame's contents: loading the
        // real player would make this test depend on YouTube being reachable from CI.
        // A /watch URL sets X-Frame-Options: sameorigin, so only /embed/ is playable.
        const iframe = editor.locator(".youtube-container iframe");
        await expect(iframe).toHaveAttribute("src", /^https:\/\/www\.youtube\.com\/embed\/3k66DQuU31A/);
        await expect(iframe).toHaveAttribute("title", /.+/);
        await expect(iframe).toHaveAttribute("allow", /encrypted-media/);
    });

    test("a dialog taller than the viewport scrolls internally and keeps its buttons usable", async ({ page }) => {
        await page.goto("/p/advanced");
        await waitForMendixApp(page);

        // Short viewport so the image dialog cannot fit: the same situation a Media Library tab
        // full of thumbnails creates, without needing that many images.
        await page.setViewportSize({ width: 1024, height: 420 });

        const widget = page.locator(".mx-name-richText1");
        const editor = widget.locator(".tiptap");
        await clearEditor(page, editor);

        await widget.locator('.tiptap-toolbar button[title="Insert Image"]').click();

        // Portalled to <body>, so it is not a descendant of the widget.
        const dialog = page.locator(".toolbar-dialog.image-dialog").first();
        await expect(dialog).toBeVisible();

        // The dialog box stays inside the viewport instead of running off the bottom edge.
        // Geometry is the behaviour under test here, so there is no CSS assertion to use instead.
        const box = await dialog.boundingBox();
        const viewport = page.viewportSize();
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);

        // The overflow moved into the dialog's own scroll region.
        const scrolls = await dialog
            .locator(".dialog-scroll")
            .evaluate(element => element.scrollHeight > element.clientHeight);
        expect(scrolls).toBe(true);

        // The action buttons sit outside that scroll region, so they stay reachable: this is what
        // clipping used to break.
        await dialog.locator("#image-src").fill("https://www.mendix.com/logo.png");
        const insert = dialog.getByRole("button", { name: "Insert", exact: true });
        await expect(insert).toBeVisible();
        await insert.click();

        // ProseMirror injects its own `<img class="ProseMirror-separator">` cursor hack next to the
        // inserted image, so an unfiltered `img` locator matches two elements and violates strict mode.
        await expect(editor.locator("img:not(.ProseMirror-separator)")).toHaveAttribute(
            "src",
            "https://www.mendix.com/logo.png"
        );
    });

    test("a dialog opened inside a popup page is not clipped by the popup", async ({ page }) => {
        await page.goto("/");
        await waitForMendixApp(page);

        await page.click(".mx-navbar-item [title='Demo']");
        await page.click('.mx-name-customWidget1 .tiptap-toolbar button[title="Insert YouTube Video"]');

        // A popup page centres itself with a transform, which makes it the containing block for any
        // fixed-positioned descendant. The dialog escapes it by rendering in a body-level portal.
        const dialog = page.locator(".toolbar-dialog.video-dialog").first();
        await expect(dialog).toBeVisible();
        await expect(page.locator(".mx-name-customWidget1 .toolbar-dialog.video-dialog")).toHaveCount(0);

        const box = await dialog.boundingBox();
        const viewport = page.viewportSize();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
        expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);

        // Still on top of the popup and interactive.
        await dialog.locator("#video-url").fill("https://www.youtube.com/watch?v=3k66DQuU31A");
        await expect(dialog.locator("#video-url")).toHaveValue(/3k66DQuU31A/);
    });
});
