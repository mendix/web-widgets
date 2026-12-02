import { Big } from "big.js";
import { ReactElement, useEffect, useState } from "react";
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

type Options = Partial<Omit<StarRatingContainerProps, "rateAttribute">>;

function ratingProps(attribute: EditableValueBuilder<Big>, options: Options): StarRatingContainerProps {
    return {
        name: "rating1",
        class: "",
        tabIndex: 0,
        rateAttribute: attribute.build(),
        maximumStars: 5,
        animation: true,
        ...options
    };
}

// After setValue the runtime renders the widget again with a new attribute object that holds the new value.
function LiveRating({ attribute, options }: { attribute: EditableValueBuilder<Big>; options: Options }): ReactElement {
    const [props, setProps] = useState(() => ratingProps(attribute, options));
    useEffect(() => {
        const setValue = vi.mocked(attribute.build().setValue);
        const store = setValue.getMockImplementation()!;
        setValue.mockImplementation(value => {
            store(value);
            setProps(ratingProps(attribute, options));
        });
    }, [attribute, options]);
    return <StarRating {...props} />;
}

async function renderRating(attribute: EditableValueBuilder<Big>, options: Options = {}): Promise<RenderResult> {
    const screen = await render(
        <div>
            <LiveRating attribute={attribute} options={options} />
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
        const attribute = rating(1);
        const { setValue } = attribute.build();
        const screen = await renderRating(attribute);
        expect(litIcons(screen)).toBe(1);

        await screen.getByRole("radio", { name: "4" }).hover();
        await expect.poll(() => litIcons(screen)).toBe(4);

        await screen.getByRole("radio", { name: "2" }).hover();
        await expect.poll(() => litIcons(screen)).toBe(2);

        await screen.getByText("Outside").hover();
        await expect.poll(() => litIcons(screen)).toBe(1);
        expect(setValue).not.toHaveBeenCalled();
    });

    test("Tab reaches the current rating, the arrows move between icons and Enter rates", async () => {
        const attribute = rating(3);
        const { setValue } = attribute.build();
        const screen = await renderRating(attribute);

        await userEvent.tab();
        await expect.element(screen.getByRole("radio", { name: "3" })).toHaveFocus();

        await userEvent.keyboard("{ArrowRight}");
        await expect.element(screen.getByRole("radio", { name: "4" })).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
        await expect.element(screen.getByRole("radio", { name: "2" })).toHaveFocus();

        await userEvent.keyboard("{Enter}");
        expect(setValue).toHaveBeenLastCalledWith(new Big(2));
        await expect.element(screen.getByRole("radio", { name: "2" })).toHaveAttribute("aria-checked", "true");
        await expect.poll(() => litIcons(screen)).toBe(2);

        await userEvent.tab({ shift: true });
        await userEvent.tab();
        await expect.element(screen.getByRole("radio", { name: "2" })).toHaveFocus();
    });

    test("shows the configured number of icons side by side at the icon size", async () => {
        const screen = await renderRating(rating(1), { maximumStars: 7 });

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
        const animated = await renderRating(rating(2), { animation: true });
        expect(getComputedStyle(icons(animated)[0]).animationName).toBe("stretch-bounce");
        expect(getComputedStyle(icons(animated)[4]).animationName).toBe("none");
        await animated.unmount();

        const still = await renderRating(rating(2), { animation: false });
        expect(getComputedStyle(icons(still)[0]).animationName).toBe("none");
    });

    test("a read-only rating doesn't preview or change under the pointer", async () => {
        const attribute = rating(1).isReadOnly();
        const { setValue } = attribute.build();
        const screen = await renderRating(attribute);
        const fourth = screen.getByRole("radio", { name: "4" });

        expect(getComputedStyle(fourth.element()).cursor).toBe("not-allowed");
        await fourth.hover();
        await fourth.click();

        expect(litIcons(screen)).toBe(1);
        expect(setValue).not.toHaveBeenCalled();
    });
});
