import { Big } from "big.js";
import { ReactElement, useEffect, useReducer } from "react";
import { describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { StarRating } from "../src/StarRating";
import type { StarRatingContainerProps } from "../typings/StarRatingProps";

// Atlas' colors for the selected and the empty icon.
const FULL = "rgb(255, 166, 17)";
const EMPTY = "rgb(204, 204, 204)";
const ICON_SIZE = 24;

function rating(value: number): EditableValueBuilder<Big> {
    return new EditableValueBuilder<Big>().withValue(new Big(value));
}

function ratingProps(patch: Partial<StarRatingContainerProps> = {}): StarRatingContainerProps {
    return {
        name: "rating1",
        class: "",
        tabIndex: 0,
        rateAttribute: rating(1).build(),
        maximumStars: 5,
        animation: true,
        ...patch
    };
}

// The runtime renders the widget again after setValue; the builder's mock only stores the value.
function LiveRating(props: StarRatingContainerProps): ReactElement {
    const [, rerender] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
        const setValue = vi.mocked(props.rateAttribute.setValue);
        const store = setValue.getMockImplementation()!;
        setValue.mockImplementation(value => {
            store(value);
            rerender();
        });
    }, [props.rateAttribute]);
    return <StarRating {...props} />;
}

async function renderRating(props: StarRatingContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div>
            <LiveRating {...props} />
            <p>Outside</p>
        </div>
    );
    await expect.element(screen.getByRole("radiogroup")).toBeVisible();
    return screen;
}

function icons(screen: RenderResult): HTMLElement[] {
    return screen
        .getByRole("radio")
        .elements()
        .map(item => item.querySelector<HTMLElement>(".rating-icon")!);
}

// How many icons, from the left, are drawn in the selected color.
function litIcons(screen: RenderResult): number {
    const colors = icons(screen).map(icon => getComputedStyle(icon).color);
    expect(colors.every(color => color === FULL || color === EMPTY)).toBe(true);
    const lit = colors.filter(color => color === FULL).length;
    expect(colors.slice(0, lit).every(color => color === FULL)).toBe(true);
    return lit;
}

describe("StarRating", () => {
    test("hovering an icon previews the rating up to it, and leaving shows the rating again", async () => {
        const props = ratingProps({ rateAttribute: rating(1).build() });
        const screen = await renderRating(props);
        expect(litIcons(screen)).toBe(1);

        await screen.getByRole("radio", { name: "4" }).hover();
        await expect.poll(() => litIcons(screen)).toBe(4);

        await screen.getByRole("radio", { name: "2" }).hover();
        await expect.poll(() => litIcons(screen)).toBe(2);

        await screen.getByText("Outside").hover();
        await expect.poll(() => litIcons(screen)).toBe(1);
        expect(props.rateAttribute.setValue).not.toHaveBeenCalled();
    });

    test("Tab reaches the current rating, the arrows move between icons and Enter rates", async () => {
        const props = ratingProps({ rateAttribute: rating(3).build() });
        const screen = await renderRating(props);

        await userEvent.tab();
        await expect.element(screen.getByRole("radio", { name: "3" })).toHaveFocus();

        await userEvent.keyboard("{ArrowRight}");
        await expect.element(screen.getByRole("radio", { name: "4" })).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
        await expect.element(screen.getByRole("radio", { name: "2" })).toHaveFocus();

        await userEvent.keyboard("{Enter}");
        expect(props.rateAttribute.setValue).toHaveBeenLastCalledWith(new Big(2));
        await expect.element(screen.getByRole("radio", { name: "2" })).toHaveAttribute("aria-checked", "true");
        await expect.poll(() => litIcons(screen)).toBe(2);

        await userEvent.tab({ shift: true });
        await userEvent.tab();
        await expect.element(screen.getByRole("radio", { name: "2" })).toHaveFocus();
    });

    test("shows the configured number of icons side by side at the icon size", async () => {
        const screen = await renderRating(ratingProps({ maximumStars: 7 }));

        const rects = icons(screen).map(icon => icon.querySelector("svg")!.getBoundingClientRect());
        expect(rects).toHaveLength(7);
        for (const [i, rect] of rects.entries()) {
            expect(rect.width).toBeCloseTo(ICON_SIZE, 0);
            expect(rect.height).toBeCloseTo(ICON_SIZE, 0);
            expect(rect.top).toBeCloseTo(rects[0].top, 0);
            if (i > 0) {
                expect(rect.left).toBeGreaterThanOrEqual(rects[i - 1].right - 0.5);
            }
        }
    });

    test("the selected icons bounce only when animation is on", async () => {
        const animated = await renderRating(ratingProps({ rateAttribute: rating(2).build(), animation: true }));
        expect(getComputedStyle(icons(animated)[0]).animationName).toBe("stretch-bounce");
        expect(getComputedStyle(icons(animated)[4]).animationName).toBe("none");
        await animated.unmount();

        const still = await renderRating(ratingProps({ rateAttribute: rating(2).build(), animation: false }));
        expect(getComputedStyle(icons(still)[0]).animationName).toBe("none");
    });

    test("a read-only rating doesn't preview or change under the pointer", async () => {
        const props = ratingProps({ rateAttribute: rating(1).isReadOnly().build() });
        const screen = await renderRating(props);
        const fourth = screen.getByRole("radio", { name: "4" });

        expect(getComputedStyle(fourth.element()).cursor).toBe("not-allowed");
        await fourth.hover();
        await fourth.click();

        expect(litIcons(screen)).toBe(1);
        expect(props.rateAttribute.setValue).not.toHaveBeenCalled();
    });
});
