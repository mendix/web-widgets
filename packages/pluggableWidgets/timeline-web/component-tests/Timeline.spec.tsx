import { ListAttributeValue, ObjectItem } from "mendix";
import { describe, expect, test } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { list, listExpression, listWidget, obj } from "@mendix/widget-plugin-test-utils";
import Timeline from "../src/Timeline";
import type { TimelineContainerProps } from "../typings/TimelineProps";

// Mirrors --timeline-icon-size in Atlas Core.
const MARKER_SIZE = 18;
const LARGE_ICON = `data:image/svg+xml,${encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><rect width='40' height='40'/></svg>"
)}`;

// obj("Breakfast") has the id "obj_Breakfast".
const name = (item: ObjectItem): string => item.id.slice(4);

function groupAttribute(groups: Record<string, string>): ListAttributeValue<Date> {
    return {
        get: (item: ObjectItem) => ({
            value: new Date(),
            formatter: { type: "datetime", withConfig: () => ({ format: () => groups[name(item)] ?? "" }) }
        })
    } as unknown as ListAttributeValue<Date>;
}

function timelineProps(
    groups: Record<string, string>,
    overrides: Partial<TimelineContainerProps> = {}
): TimelineContainerProps {
    return {
        name: "timeline",
        class: "",
        data: list(Object.keys(groups).map(key => obj(key))),
        customVisualization: false,
        groupEvents: true,
        groupAttribute: groupAttribute(groups),
        groupByKey: "day",
        groupByDayOptions: "dayName",
        groupByMonthOptions: "month",
        ungroupedEventsPosition: "end",
        title: listExpression(name),
        description: listExpression(item => `About ${name(item)}`),
        timeIndication: listExpression(() => "10:00"),
        ...overrides
    };
}

function customProps(groups: Record<string, string>): TimelineContainerProps {
    return timelineProps(groups, {
        customVisualization: true,
        customIcon: listWidget(() => (
            <div>
                <img src={LARGE_ICON} alt="" />
            </div>
        )),
        customGroupHeader: listWidget(item => <span>{groups[name(item)]}</span>),
        customTitle: listWidget(item => <strong>{name(item)}</strong>),
        customEventDateTime: listWidget(() => <span>10:00</span>),
        customDescription: listWidget(item => <span>About {name(item)}</span>)
    });
}

async function renderTimeline(props: TimelineContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: 600 }}>
            <Timeline {...props} />
        </div>
    );
    await expect.element(screen.getByText(`About ${name(props.data.items![0])}`)).toBeVisible();
    return screen;
}

function rectOf(screen: RenderResult, text: string): DOMRect {
    return screen.getByText(text, { exact: true }).element().getBoundingClientRect();
}

function eventOf(screen: RenderResult, title: string): HTMLElement {
    return screen.getByText(title, { exact: true }).element().closest<HTMLElement>(".widget-timeline-event")!;
}

function markerOf(screen: RenderResult, title: string): DOMRect {
    const wrapper = eventOf(screen, title).querySelector(".widget-timeline-icon-wrapper")!;
    return (wrapper.querySelector("img") ?? wrapper.firstElementChild!).getBoundingClientRect();
}

const centerX = (r: DOMRect): number => r.left + r.width / 2;
const centerY = (r: DOMRect): number => r.top + r.height / 2;

const meals = { Breakfast: "Monday", Lunch: "Monday", Dinner: "Monday", Brunch: "Sunday" };

describe("Timeline layout", () => {
    test.each([
        { mode: "basic", props: () => timelineProps(meals) },
        { mode: "custom", props: () => customProps(meals) }
    ])("puts each $mode marker on the line below its group header, level with the title", async ({ props }) => {
        const screen = await renderTimeline(props());

        for (const [title, group] of Object.entries(meals)) {
            const line = eventOf(screen, title).closest(".widget-timeline-events-wrapper")!;
            const lineX = line.getBoundingClientRect().left + parseFloat(getComputedStyle(line).borderLeftWidth) / 2;
            const marker = markerOf(screen, title);

            // The line is 1px wide.
            expect(Math.abs(centerX(rectOf(screen, group)) - lineX)).toBeLessThanOrEqual(1);
            expect(Math.abs(centerX(marker) - lineX)).toBeLessThanOrEqual(1);
            expect(Math.abs(centerY(marker) - centerY(rectOf(screen, title)))).toBeLessThanOrEqual(1);
        }
    });

    // The last event of a group has no left border, so its marker sits 1px left of the others.
    test.fails("lines up the markers of a group in one column", async () => {
        const screen = await renderTimeline(timelineProps(meals));

        expect(centerX(markerOf(screen, "Dinner"))).toBeCloseTo(centerX(markerOf(screen, "Breakfast")), 0);
    });

    test("shows the time beside the title and the description under it", async () => {
        const screen = await renderTimeline(timelineProps({ Breakfast: "Monday" }));
        const title = rectOf(screen, "Breakfast");
        const time = rectOf(screen, "10:00");
        const description = rectOf(screen, "About Breakfast");

        expect(time.top).toBeCloseTo(title.top, 0);
        expect(time.left >= title.right || time.right <= title.left).toBe(true);
        expect(description.top).toBeGreaterThanOrEqual(title.bottom);
        expect(description.left).toBeCloseTo(title.left, 0);
    });

    test("scales a custom icon larger than the marker down to the marker size", async () => {
        const screen = await renderTimeline(customProps({ Breakfast: "Monday" }));

        await expect.poll(() => markerOf(screen, "Breakfast").width).toBeGreaterThan(0);
        expect(markerOf(screen, "Breakfast").width).toBeLessThanOrEqual(MARKER_SIZE);
        expect(markerOf(screen, "Breakfast").height).toBeLessThanOrEqual(MARKER_SIZE);
    });
});

describe("Timeline grouping", () => {
    const withUngrouped = { Breakfast: "Monday", Snack: "", Dinner: "Tuesday" };

    test.each(["beginning", "end"] as const)("places ungrouped events at the %s", async position => {
        const screen = await renderTimeline(timelineProps(withUngrouped, { ungroupedEventsPosition: position }));
        const tops = ["Monday", "Breakfast", "Tuesday", "Dinner"].map(text => rectOf(screen, text).top);
        const snack = rectOf(screen, "Snack");

        expect(tops).toEqual([...tops].sort((a, b) => a - b));
        if (position === "beginning") {
            expect(snack.bottom).toBeLessThanOrEqual(tops[0]);
        } else {
            expect(snack.top).toBeGreaterThanOrEqual(rectOf(screen, "About Dinner").bottom);
        }
    });
});
