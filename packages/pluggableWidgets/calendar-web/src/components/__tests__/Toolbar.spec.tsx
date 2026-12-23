import { render, screen } from "@testing-library/react";
import { ToolbarProps } from "react-big-calendar";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";

import { buildCalendarMessages } from "../../texts/calendar-messages";
import { calendarTextDefaults } from "../../texts/system-texts.defaults";
import { createConfigurableToolbar, CustomToolbar, ResolvedToolbarItem } from "../Toolbar";

const localizer = { messages: buildCalendarMessages(mockTexts(calendarTextDefaults)) } as any;

function baseToolbarProps(overrides: Record<string, unknown> = {}): ToolbarProps {
    return {
        label: "2026",
        localizer,
        onNavigate: jest.fn(),
        onView: jest.fn(),
        view: "month",
        views: ["day", "week", "month"],
        ...overrides
    } as unknown as ToolbarProps;
}

describe("CustomToolbar (Standard mode)", () => {
    it("renders a non-empty caption for the year view button", () => {
        const props = baseToolbarProps({ views: ["day", "week", "month", "year"] as any, view: "year" });
        render(<CustomToolbar {...props} />);

        const yearButton = screen.getByText("Year");
        expect(yearButton).toBeTruthy();
        expect(yearButton.closest("button")?.className).toContain("active");
    });

    it("still renders known views using localizer messages", () => {
        render(<CustomToolbar {...baseToolbarProps()} />);
        expect(screen.getByText("Day")).toBeTruthy();
        expect(screen.getByText("Month").closest("button")?.className).toContain("active");
    });

    it("calls onView('year') when the year button is clicked", () => {
        const onView = jest.fn();
        const props = baseToolbarProps({ views: ["month", "year"] as any, onView });
        render(<CustomToolbar {...props} />);

        screen.getByText("Year").click();

        expect(onView).toHaveBeenCalledWith("year");
    });

    it("names the previous and next icon buttons", () => {
        render(<CustomToolbar {...baseToolbarProps()} />);

        expect(screen.getByRole("button", { name: "Previous" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
    });

    it("names the previous and next icon buttons with the translated system texts", () => {
        const dutch = {
            messages: buildCalendarMessages(
                mockTexts(calendarTextDefaults, { previousButtonLabel: "Vorige", nextButtonLabel: "Volgende" })
            )
        } as any;
        const onNavigate = jest.fn();
        render(<CustomToolbar {...baseToolbarProps({ localizer: dutch, onNavigate })} />);

        screen.getByRole("button", { name: "Vorige" }).click();
        screen.getByRole("button", { name: "Volgende" }).click();

        expect(onNavigate.mock.calls).toEqual([["PREV"], ["NEXT"]]);
    });

    it("renders Atlas icons instead of glyphicons for previous and next buttons", () => {
        const { container } = render(<CustomToolbar {...baseToolbarProps()} />);

        expect(container.querySelector(".mx-icon-filled.mx-icon-controls-backward")).toBeTruthy();
        expect(container.querySelector(".mx-icon-filled.mx-icon-controls-forward")).toBeTruthy();
        expect(container.querySelector(".glyphicon")).toBeNull();
    });
});

describe("toolbar captions", () => {
    const dutch = {
        messages: buildCalendarMessages(
            mockTexts(calendarTextDefaults, {
                todayCaption: "Vandaag",
                dayViewCaption: "Dag",
                monthViewCaption: "Maand",
                yearViewCaption: "Jaar"
            })
        )
    } as any;

    it("uses the translated system texts in the standard toolbar", () => {
        render(<CustomToolbar {...baseToolbarProps({ localizer: dutch, views: ["day", "month", "year"] })} />);

        for (const name of ["Vandaag", "Dag", "Maand", "Jaar"]) {
            expect(screen.getByRole("button", { name })).toBeTruthy();
        }
        expect(screen.queryByRole("button", { name: "Today" })).toBeNull();
    });

    it("uses the translated system texts for custom toolbar items without a caption", () => {
        const Toolbar = createConfigurableToolbar([
            { itemType: "today", position: "left", renderMode: "button" },
            { itemType: "year", position: "right", renderMode: "button" },
            { itemType: "month", position: "right", renderMode: "button", caption: "Overzicht" }
        ]);
        render(<Toolbar {...baseToolbarProps({ localizer: dutch })} />);

        expect(screen.getByRole("button", { name: "Vandaag" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Jaar" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Overzicht" })).toBeTruthy();
    });
});

describe("createConfigurableToolbar (Custom mode)", () => {
    const yearItem: ResolvedToolbarItem = {
        itemType: "year",
        position: "right",
        renderMode: "button"
    };

    it("renders a default 'Year' caption when none is configured", () => {
        const Toolbar = createConfigurableToolbar([yearItem]);
        render(<Toolbar {...baseToolbarProps()} />);

        expect(screen.getByText("Year")).toBeTruthy();
    });

    it("renders a custom caption for the year button when configured", () => {
        const Toolbar = createConfigurableToolbar([{ ...yearItem, caption: "Annual View" }]);
        render(<Toolbar {...baseToolbarProps()} />);

        expect(screen.getByText("Annual View")).toBeTruthy();
    });

    it("marks the year button active when view is 'year'", () => {
        const Toolbar = createConfigurableToolbar([yearItem]);
        render(<Toolbar {...baseToolbarProps({ view: "year" as any })} />);

        expect(screen.getByText("Year").closest("button")?.className).toContain("active");
    });

    it("names the previous and next items with the system texts", () => {
        const Toolbar = createConfigurableToolbar([
            { itemType: "previous", position: "left", renderMode: "button" },
            { itemType: "next", position: "left", renderMode: "link" }
        ]);
        render(<Toolbar {...baseToolbarProps()} />);

        expect(screen.getByRole("button", { name: "Previous" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
    });

    it("names the previous and next items with their tooltip when one is set", () => {
        const Toolbar = createConfigurableToolbar([
            { itemType: "previous", position: "left", renderMode: "button", customButtonTooltip: "Previous week" },
            { itemType: "next", position: "left", renderMode: "button" }
        ]);
        render(<Toolbar {...baseToolbarProps()} />);

        const previous = screen.getByRole("button", { name: "Previous week" });
        expect(previous.getAttribute("title")).toBe("Previous week");
        expect(screen.queryByRole("button", { name: "Previous" })).toBeNull();
        expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
    });

    it("renders Atlas icons instead of glyphicons for previous and next items", () => {
        const Toolbar = createConfigurableToolbar([
            { itemType: "previous", position: "left", renderMode: "button" },
            { itemType: "next", position: "left", renderMode: "button" }
        ]);
        const { container } = render(<Toolbar {...baseToolbarProps()} />);

        expect(container.querySelector(".mx-icon-filled.mx-icon-controls-backward")).toBeTruthy();
        expect(container.querySelector(".mx-icon-filled.mx-icon-controls-forward")).toBeTruthy();
        expect(container.querySelector(".glyphicon")).toBeNull();
    });
});
