import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { ScrollTo } from "../src/javascriptsource/webactions/actions/ScrollTo.js";
import { mount, scrollEnd } from "./page";

const SECTION_TOP = 1500;
const LONG_PAGE = `
    <div style="height: ${SECTION_TOP}px">Introduction</div>
    <h2 class="mx-name-details" style="margin: 0">Details</h2>
    <div style="height: 2000px"></div>
`;

// Leaves room for the smooth scroll animation on a slow machine; expect.poll gives up after 1 s by default.
const UNTIL_SCROLLED = { timeout: 5_000 };

function top(text: string): number {
    return page.getByText(text).element().getBoundingClientRect().top;
}

test("scrolls the page until the target is at the top of the window", async () => {
    mount(LONG_PAGE);
    expect(top("Details")).toBeCloseTo(SECTION_TOP, 0);

    // Wait for the animation to end, not just the position: a smooth scroll still running would swallow the next.
    const scrolled = scrollEnd();
    await ScrollTo(".mx-name-details");

    await scrolled;
    expect(top("Details")).toBeCloseTo(0, 0);
});

test("scrolls smoothly instead of jumping to the target", async () => {
    mount(LONG_PAGE);
    expect(top("Details")).toBeCloseTo(SECTION_TOP, 0);
    const positions: number[] = [];
    const record = (): number => positions.push(window.scrollY);
    window.addEventListener("scroll", record);

    const scrolled = scrollEnd();
    await ScrollTo(".mx-name-details");

    await scrolled;
    expect(top("Details")).toBeCloseTo(0, 0);
    window.removeEventListener("scroll", record);
    expect(positions.some(y => y > 0 && y < SECTION_TOP - 1)).toBe(true);
});

test("scrolls a scrollable region of the page and the page itself to bring the target to the top", async () => {
    mount(`
        <div style="height: 300px">Header</div>
        <div class="region-content" style="height: 400px; overflow: auto">
            <div style="height: 1200px">Content</div>
            <p class="mx-name-target" style="margin: 0">Target</p>
            <div style="height: 1200px"></div>
        </div>
        <div style="height: 2000px"></div>
    `);

    await ScrollTo(".mx-name-target");

    await expect.poll(() => top("Target"), UNTIL_SCROLLED).toBeCloseTo(0, 0);
    expect(document.querySelector(".region-content")!.getBoundingClientRect().top).toBeCloseTo(0, 0);
});
