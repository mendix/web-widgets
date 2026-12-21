import { ObjectItem } from "mendix";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dragBy } from "@mendix/component-tests/pointer";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { list, listWidget, obj } from "@mendix/widget-plugin-test-utils";
import { Carousel } from "../src/Carousel";
import { carouselTextDefaults } from "../src/texts/system-texts.defaults";
import type { CarouselContainerProps } from "../typings/CarouselProps";

const WIDTH = 600;

function carouselProps(slideCount: number, patch: Partial<CarouselContainerProps> = {}): CarouselContainerProps {
    const items = Array.from({ length: slideCount }, (_, i) => obj(String(i + 1)));
    return {
        name: "carousel1",
        class: "",
        dataSource: list(items),
        // obj("2") has the id "obj_2"; its slide shows the button "Slide 2".
        content: listWidget((item: ObjectItem) => (
            <div style={{ height: 200 }}>
                <button>Slide {item.id.slice(4)}</button>
            </div>
        )),
        showPagination: true,
        navigation: true,
        autoplay: false,
        delay: 3000,
        loop: false,
        slidesPerView: 1,
        slidesPerGroup: 1,
        animation: false,
        texts: mockTexts(carouselTextDefaults),
        ...patch
    };
}

async function renderCarousel(props: CarouselContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div>
            <button>Before</button>
            <div style={{ width: WIDTH }}>
                <Carousel {...props} />
            </div>
            <button>After</button>
        </div>
    );
    await expect.element(screen.getByRole("button", { name: "Slide 1" })).toBeVisible();
    return screen;
}

function slides(screen: RenderResult): HTMLElement[] {
    return Array.from(screen.container.querySelectorAll<HTMLElement>(".swiper-slide"));
}

// The slides that lie inside the carousel's box, by their number.
function slidesInView(screen: RenderResult): string[] {
    const view = screen.container.querySelector(".swiper")!.getBoundingClientRect();
    return slides(screen)
        .filter(slide => {
            const rect = slide.getBoundingClientRect();
            return rect.left >= view.left - 1 && rect.right <= view.right + 1;
        })
        .map(slide => slide.textContent!.replace("Slide ", ""));
}

function slidesShownToAssistiveTech(screen: RenderResult): string[] {
    return slides(screen)
        .filter(slide => slide.getAttribute("aria-hidden") !== "true")
        .map(slide => slide.textContent!.replace("Slide ", ""));
}

// Tabs from the button before the carousel to the one after it, and lists what got focus on the way.
async function tabThrough(screen: RenderResult): Promise<string[]> {
    const reached: string[] = [];
    (screen.getByRole("button", { name: "Before" }).element() as HTMLElement).focus();
    for (let i = 0; i < 20; i++) {
        await userEvent.tab();
        const focused = document.activeElement!;
        const name = focused.getAttribute("aria-label") ?? focused.textContent!;
        if (name === "After") {
            return reached;
        }
        reached.push(name);
    }
    throw new Error(`Tab never left the carousel: ${reached.join(", ")}`);
}

describe("Carousel", () => {
    test("the next and previous buttons move by a group of slides", async () => {
        const screen = await renderCarousel(carouselProps(6, { slidesPerView: 2, slidesPerGroup: 2 }));
        expect(slidesInView(screen)).toEqual(["1", "2"]);

        await screen.getByRole("button", { name: "Next slide" }).click();
        await expect.poll(() => slidesInView(screen)).toEqual(["3", "4"]);
        await screen.getByRole("button", { name: "Next slide" }).click();
        await expect.poll(() => slidesInView(screen)).toEqual(["5", "6"]);
        await screen.getByRole("button", { name: "Previous slide" }).click();
        await expect.poll(() => slidesInView(screen)).toEqual(["3", "4"]);

        expect(slidesShownToAssistiveTech(screen)).toEqual(["3", "4"]);
    });

    test("clicking a pagination dot shows its slide", async () => {
        const screen = await renderCarousel(carouselProps(4));
        const dots = screen.container.querySelector(".swiper-pagination")!;

        await page.elementLocator(dots).getByRole("button").nth(2).click();

        await expect.poll(() => slidesInView(screen)).toEqual(["3"]);
        expect(slidesShownToAssistiveTech(screen)).toEqual(["3"]);
    });

    // Known bug: the dots are numbered from 0, so "Go to slide 2" shows the slide Swiper announces as "3 / 4".
    test.fails("each pagination dot is named after the slide it shows", async () => {
        const screen = await renderCarousel(carouselProps(4));

        await screen.getByRole("button", { name: "Go to slide 2", exact: true }).click();

        await expect.poll(() => slidesInView(screen), { timeout: 2000 }).toEqual(["2"]);
    });

    test("dragging the slide to the left with the mouse shows the next slide", async () => {
        const screen = await renderCarousel(carouselProps(3));

        await dragBy(page.elementLocator(slides(screen)[0]), -WIDTH / 2, 0);

        await expect.poll(() => slidesInView(screen)).toEqual(["2"]);
        expect(slidesShownToAssistiveTech(screen)).toEqual(["2"]);
    });

    test("autoplay moves on to the next slides by itself", async () => {
        const screen = await renderCarousel(carouselProps(3, { autoplay: true, delay: 200 }));

        await expect.poll(() => slidesInView(screen), { timeout: 5000 }).toEqual(["2"]);
        await expect.poll(() => slidesInView(screen), { timeout: 5000 }).toEqual(["3"]);
    });

    test("Tab only reaches the content of the slides in view", async () => {
        const screen = await renderCarousel(carouselProps(3, { showPagination: false }));

        // The previous button is disabled on the first slide.
        expect(await tabThrough(screen)).toEqual(["Slide 1", "Next slide"]);

        await screen.getByRole("button", { name: "Next slide" }).click();
        await expect.poll(() => slidesInView(screen)).toEqual(["2"]);

        expect(await tabThrough(screen)).toEqual(["Slide 2", "Previous slide", "Next slide"]);
    });
});
