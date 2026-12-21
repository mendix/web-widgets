import classNames from "classnames";
import { ReactElement, useCallback } from "react";
import { Navigate, ToolbarProps, View } from "react-big-calendar";
import { Button } from "@mendix/widget-plugin-component-kit/Button";
import { IconInternal } from "@mendix/widget-plugin-component-kit/IconInternal";
import { calendarMessages } from "../utils/typings";
import "react-big-calendar/lib/css/react-big-calendar.css";

export function CustomToolbar({ label, localizer, onNavigate, onView, view, views }: ToolbarProps): ReactElement {
    const handlePrev = useCallback(() => onNavigate(Navigate.PREVIOUS), [onNavigate]);
    const handleToday = useCallback(() => onNavigate(Navigate.TODAY), [onNavigate]);
    const handleNext = useCallback(() => onNavigate(Navigate.NEXT), [onNavigate]);
    const handleView = useCallback((name: View) => onView(name), [onView]);

    return (
        <div className="calendar-toolbar">
            <div className="btn-group calendar-toolbar-left">
                <Button
                    className="btn btn-default"
                    onClick={handlePrev}
                    aria-label={calendarMessages(localizer).previous}
                >
                    <IconInternal icon={{ type: "icon", iconClass: "mx-icon-filled mx-icon-controls-backward" }} />
                </Button>
                <Button className="btn btn-default" onClick={handleToday}>
                    {localizer.messages.today}
                </Button>
                <Button className="btn btn-default" onClick={handleNext} aria-label={calendarMessages(localizer).next}>
                    <IconInternal icon={{ type: "icon", iconClass: "mx-icon-filled mx-icon-controls-forward" }} />
                </Button>
            </div>

            <div className="btn-group calendar-toolbar-center">
                <span className="calendar-label">{label}</span>
            </div>

            <div className="btn-group calendar-toolbar-right">
                {Array.isArray(views) &&
                    views.map(name => {
                        const caption = calendarMessages(localizer)[name as View | "year"];
                        return (
                            <Button
                                key={name}
                                onClick={() => handleView(name)}
                                className={classNames("btn", "btn-default", { active: view === name })}
                            >
                                {caption}
                            </Button>
                        );
                    })}
            </div>
        </div>
    );
}

export type ResolvedToolbarItem = {
    itemType: "previous" | "today" | "next" | "title" | "month" | "week" | "work_week" | "day" | "agenda" | "year";
    position: "left" | "center" | "right";
    caption?: string;
    renderMode: "button" | "link";
    // Custom formatting/text options for Custom view
    customViewHeaderDayFormat?: string;
    customViewCellDateFormat?: string;
    customViewGutterTimeFormat?: string;
    customViewGutterDateFormat?: string;
    customViewAllDayText?: string;
    customViewTextHeaderDate?: string;
    customViewTextHeaderTime?: string;
    customViewTextHeaderEvent?: string;
    // Custom button presentation
    customButtonTooltip?: string;
    customButtonStyle?: "default" | "primary" | "success" | "info" | "warning" | "danger";
};

export function createConfigurableToolbar(items: ResolvedToolbarItem[]): (props: ToolbarProps) => ReactElement {
    return function ConfigurableToolbar({ label, localizer, onNavigate, onView, view }: ToolbarProps) {
        const renderButton = (
            key: string,
            content: ReactElement | string,
            onClick: () => void,
            active = false,
            renderMode: "button" | "link" = "button",
            tooltip?: string,
            styleClass?: string,
            iconLabel?: string
        ): ReactElement => (
            <Button
                key={key}
                className={classNames("btn", styleClass ?? (renderMode === "link" ? "btn-link" : "btn-default"), {
                    active
                })}
                onClick={onClick}
                title={tooltip}
                aria-label={tooltip ? undefined : iconLabel}
            >
                {content}
            </Button>
        );

        const resolveStyleClass = (item: ResolvedToolbarItem): string => {
            if (item.renderMode === "link") {
                return "btn-link";
            }
            return `btn-${item.customButtonStyle ?? "default"}`;
        };

        const groups: Record<"left" | "center" | "right", ResolvedToolbarItem[]> = {
            left: [],
            center: [],
            right: []
        };
        items.forEach(item => {
            groups[item.position].push(item);
        });

        const renderItem = (item: ResolvedToolbarItem): ReactElement | null => {
            switch (item.itemType) {
                case "previous":
                    return renderButton(
                        "prev",
                        <IconInternal icon={{ type: "icon", iconClass: "mx-icon-filled mx-icon-controls-backward" }} />,
                        () => onNavigate(Navigate.PREVIOUS),
                        false,
                        item.renderMode,
                        item.customButtonTooltip,
                        resolveStyleClass(item),
                        calendarMessages(localizer).previous
                    );
                case "today":
                    // Always provide a default caption for 'today' button
                    return renderButton(
                        "today",
                        (item.caption || localizer.messages.today) as unknown as ReactElement,
                        () => onNavigate(Navigate.TODAY),
                        false,
                        item.renderMode,
                        item.customButtonTooltip,
                        resolveStyleClass(item)
                    );
                case "next":
                    return renderButton(
                        "next",
                        <IconInternal icon={{ type: "icon", iconClass: "mx-icon-filled mx-icon-controls-forward" }} />,
                        () => onNavigate(Navigate.NEXT),
                        false,
                        item.renderMode,
                        item.customButtonTooltip,
                        resolveStyleClass(item),
                        calendarMessages(localizer).next
                    );
                case "title":
                    // Title always shows the formatted label, regardless of caption
                    return (
                        <span key="title" className="calendar-label" title={item.customButtonTooltip}>
                            {label}
                        </span>
                    );
                case "month":
                case "week":
                case "work_week":
                case "day":
                case "agenda":
                case "year": {
                    const name = item.itemType as View | "year";
                    const caption = item.caption || calendarMessages(localizer)[name];
                    return renderButton(
                        name,
                        caption as unknown as ReactElement,
                        // @ts-expect-error - year view is custom, onView accepts it at runtime
                        () => onView(name),
                        view === name,
                        item.renderMode,
                        item.customButtonTooltip,
                        resolveStyleClass(item)
                    );
                }
                default:
                    return null;
            }
        };

        return (
            <div className="calendar-toolbar">
                <div className="btn-group calendar-toolbar-left">{groups.left.map(renderItem)}</div>
                <div className="btn-group calendar-toolbar-center">{groups.center.map(renderItem)}</div>
                <div className="btn-group calendar-toolbar-right">{groups.right.map(renderItem)}</div>
            </div>
        );
    };
}
