import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Image } from "../src/Image";
import type { ImageContainerProps } from "../typings/ImageProps";

const VIEWPORT = { width: 1280, height: 800 };
// From Image.scss: the enlarged image fits in 90vw by 85vh.
const LIGHTBOX_MAX = { width: VIEWPORT.width * 0.9, height: VIEWPORT.height * 0.85 };

// A solid image with a known natural size.
function imageOfSize(width: number, height: number): string {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#264ae5"/></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function imageProps(patch: Partial<ImageContainerProps> = {}): ImageContainerProps {
    return {
        name: "image1",
        class: "",
        datasource: "imageUrl",
        imageUrl: dynamic.available(imageOfSize(400, 300)),
        isBackgroundImage: false,
        onClickType: "action",
        alternativeText: dynamic.available("A blue rectangle"),
        widthUnit: "auto",
        width: 100,
        heightUnit: "auto",
        height: 100,
        minHeightUnit: "none",
        minHeight: 0,
        maxHeightUnit: "none",
        maxHeight: 250,
        iconSize: 14,
        displayAs: "fullImage",
        responsive: true,
        ...patch
    };
}

async function renderImage(
    props: ImageContainerProps,
    parent: { width: number; height?: number } = { width: 600 }
): Promise<RenderResult> {
    await page.viewport(VIEWPORT.width, VIEWPORT.height);
    const screen = await render(
        <div style={parent}>
            <Image {...props} />
        </div>
    );
    await expect.poll(() => (screen.container.querySelector("img")?.naturalWidth ?? 0) > 0).toBe(true);
    return screen;
}

async function sizeOnPage(props: ImageContainerProps, parent?: { width: number; height?: number }): Promise<DOMRect> {
    const screen = await renderImage(props, parent);
    const rect = screen.container.querySelector("img")!.getBoundingClientRect();
    await screen.unmount();
    return rect;
}

function expectSize(rect: DOMRect, width: number, height: number): void {
    expect(rect.width, "width").toBeCloseTo(width, 0);
    expect(rect.height, "height").toBeCloseTo(height, 0);
}

function lightboxImage(): HTMLImageElement | null {
    return document.querySelector<HTMLImageElement>(".mx-image-viewer-lightbox img");
}

// The enlarged image gets its size after it loads.
async function expectLightboxSize(width: number, height: number): Promise<void> {
    await expect.poll(() => lightboxImage()!.getBoundingClientRect().width).toBeCloseTo(width, 0);
    expect(lightboxImage()!.getBoundingClientRect().height, "height").toBeCloseTo(height, 0);
}

function closeButton(): HTMLButtonElement {
    return document.querySelector<HTMLButtonElement>(".mx-image-viewer-lightbox-backdrop button")!;
}

async function openLightbox(screen: RenderResult): Promise<void> {
    await screen.getByRole("button", { name: "A blue rectangle" }).click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    await expect.poll(() => lightboxImage()?.naturalWidth ?? 0).toBeGreaterThan(0);
}

describe("Image", () => {
    test("shows the image at its natural size, and scales a responsive image down to a narrower container", async () => {
        expectSize(await sizeOnPage(imageProps(), { width: 600 }), 400, 300);
        expectSize(await sizeOnPage(imageProps(), { width: 200 }), 200, 150);
        expectSize(await sizeOnPage(imageProps({ responsive: false }), { width: 200 }), 400, 300);
    });

    test("sizes the image in pixels, as a percentage of its container or of the viewport height", async () => {
        const fixed = { widthUnit: "pixels", width: 120, heightUnit: "pixels", height: 80 } as const;
        expectSize(await sizeOnPage(imageProps(fixed)), 120, 80);

        const halfWidth = { widthUnit: "percentage", width: 50 } as const;
        expectSize(await sizeOnPage(imageProps(halfWidth), { width: 600 }), 300, 225);

        const halfHeight = { heightUnit: "percentage", height: 50 } as const;
        expectSize(await sizeOnPage(imageProps(halfHeight), { width: 600, height: 300 }), 200, 150);

        const quarterViewport = { heightUnit: "viewport", height: 25 } as const;
        expectSize(await sizeOnPage(imageProps(quarterViewport), { width: 600 }), (VIEWPORT.height / 4) * (4 / 3), 200);
    });

    test("keeps the aspect ratio of an auto height between its minimum and maximum height", async () => {
        const capped = { maxHeightUnit: "pixels", maxHeight: 250 } as const;
        expectSize(await sizeOnPage(imageProps(capped)), 250 * (4 / 3), 250);

        const raised = { minHeightUnit: "pixels", minHeight: 360 } as const;
        expectSize(await sizeOnPage(imageProps(raised)), 360 * (4 / 3), 360);
    });

    test("enlarges the image in a modal dialog in the middle of the viewport, and Escape closes it and returns focus", async () => {
        const screen = await renderImage(imageProps({ onClickType: "enlarge" }));

        await openLightbox(screen);

        const dialog = page.getByRole("dialog").element();
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        expect(dialog.contains(document.activeElement)).toBe(true);
        await expectLightboxSize(400, 300);
        const enlarged = lightboxImage()!.getBoundingClientRect();
        expect(enlarged.left + enlarged.width / 2).toBeCloseTo(VIEWPORT.width / 2, 0);
        expect(enlarged.top + enlarged.height / 2).toBeCloseTo(VIEWPORT.height / 2, 0);

        await userEvent.keyboard("{Escape}");

        await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
        await expect.element(screen.getByRole("button", { name: "A blue rectangle" })).toHaveFocus();
    });

    test("fits a large image in the viewport and shows a small one at least at its size on the page", async () => {
        const large = await renderImage(
            imageProps({ onClickType: "enlarge", imageUrl: dynamic.available(imageOfSize(2000, 1000)) })
        );
        await openLightbox(large);
        // A 2:1 image is limited by the width: 90vw.
        await expectLightboxSize(LIGHTBOX_MAX.width, LIGHTBOX_MAX.width / 2);
        await userEvent.keyboard("{Escape}");
        await large.unmount();

        const small = await renderImage(
            imageProps({
                onClickType: "enlarge",
                imageUrl: dynamic.available(imageOfSize(200, 150)),
                widthUnit: "pixels",
                width: 560,
                heightUnit: "pixels",
                height: 200
            })
        );
        await openLightbox(small);
        // Stretched to 560 × 200 on the page; enlarged, it keeps its own 4:3 ratio and is at least as wide.
        await expectLightboxSize(560, 420);
    });

    test("closes the lightbox from the backdrop and from the close button", async () => {
        const screen = await renderImage(imageProps({ onClickType: "enlarge" }));
        await openLightbox(screen);

        const backdrop = document.querySelector<HTMLElement>(".mx-image-viewer-lightbox-backdrop")!;
        await page.elementLocator(backdrop).click({ position: { x: 10, y: VIEWPORT.height - 10 } });
        await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();

        await openLightbox(screen);
        await page.elementLocator(closeButton()).click();
        await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
        await expect.element(screen.getByRole("button", { name: "A blue rectangle" })).toBeVisible();
    });

    // The close button sits in the backdrop, outside the aria-modal dialog: react-overlays marks the backdrop
    // aria-hidden and moves focus back into the dialog, so neither Tab nor a screen reader reaches the button.
    test.fails("lets keyboard and screen reader users reach the close button", async () => {
        const screen = await renderImage(imageProps({ onClickType: "enlarge" }));
        await openLightbox(screen);

        await userEvent.keyboard("{Shift>}{Tab}{/Shift}");

        await expect.element(page.getByRole("button", { name: /close/i }), { timeout: 1000 }).toHaveFocus();
    });

    test("is accessible on the page and when enlarged", async () => {
        const screen = await renderImage(imageProps({ onClickType: "enlarge" }));
        await expectAccessible(screen.container);

        await openLightbox(screen);

        await expectAccessible(document.body);
    });
});
