/**
 * This file was generated from Calendar.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import {
    ActionValue,
    DynamicValue,
    EditableValue,
    ListActionValue,
    ListAttributeValue,
    ListExpressionValue,
    ListValue,
    Option
} from "mendix";
import { CSSProperties } from "react";

export type TitleTypeEnum = "attribute" | "expression";

export type ViewEnum = "standard" | "custom";

export type DefaultViewStandardEnum = "day" | "week" | "month" | "year";

export type DefaultViewCustomEnum = "day" | "week" | "month" | "work_week" | "agenda" | "year";

export type YearDayClickViewStandardEnum = "day" | "week" | "month";

export type YearDayClickViewCustomEnum = "day" | "week" | "work_week" | "month" | "agenda";

export type ItemTypeEnum =
    "day" | "month" | "agenda" | "week" | "work_week" | "year" | "title" | "previous" | "next" | "today";

export type PositionEnum = "left" | "center" | "right";

export type RenderModeEnum = "button" | "link";

export type ButtonStyleEnum = "default" | "primary" | "success" | "info" | "warning" | "danger";

export interface ToolbarItemsType {
    itemType: ItemTypeEnum;
    position: PositionEnum;
    caption?: DynamicValue<string>;
    renderMode: RenderModeEnum;
    buttonTooltip?: DynamicValue<string>;
    buttonStyle: ButtonStyleEnum;
    customViewHeaderDayFormat?: DynamicValue<string>;
    customViewCellDateFormat?: DynamicValue<string>;
    customViewGutterTimeFormat?: DynamicValue<string>;
    customViewGutterDateFormat?: DynamicValue<string>;
    customViewAllDayText?: DynamicValue<string>;
    customViewTextHeaderDate?: DynamicValue<string>;
    customViewTextHeaderTime?: DynamicValue<string>;
    customViewTextHeaderEvent?: DynamicValue<string>;
}

export type WidthUnitEnum = "pixels" | "percentage";

export type HeightUnitEnum = "percentageOfWidth" | "pixels" | "percentageOfParent" | "percentageOfView";

export type MinHeightUnitEnum = "none" | "pixels" | "percentageOfParent" | "percentageOfView";

export type MaxHeightUnitEnum = "none" | "pixels" | "percentageOfParent" | "percentageOfView";

export type OverflowYEnum = "auto" | "scroll" | "hidden";

export interface ToolbarItemsPreviewType {
    itemType: ItemTypeEnum;
    position: PositionEnum;
    caption: string;
    renderMode: RenderModeEnum;
    buttonTooltip: string;
    buttonStyle: ButtonStyleEnum;
    customViewHeaderDayFormat: string;
    customViewCellDateFormat: string;
    customViewGutterTimeFormat: string;
    customViewGutterDateFormat: string;
    customViewAllDayText: string;
    customViewTextHeaderDate: string;
    customViewTextHeaderTime: string;
    customViewTextHeaderEvent: string;
}

export interface Translations {
    todayCaption: [];
    previousButtonLabel: [];
    nextButtonLabel: [];
    dayViewCaption: [];
    weekViewCaption: [];
    workWeekViewCaption: [];
    monthViewCaption: [];
    agendaViewCaption: [];
    yearViewCaption: [];
    allDayText: [];
    agendaDateHeader: [];
    agendaTimeHeader: [];
    agendaEventHeader: [];
    noEventsInRangeMessage: [];
    showMoreCaption: [params: [numberOfHiddenEvents: string]];
    untitledEventTitle: [];
    yearDayNoEventsLabel: [params: [date: string]];
    yearDaySingleEventLabel: [params: [date: string]];
    yearDayEventsLabel: [params: [date: string, numberOfEvents: string]];
}

export interface CalendarContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    texts: {
        translate: <K extends keyof Translations>(key: K, ...params: Translations[K]) => string;
    };
    databaseDataSource?: ListValue;
    titleType: TitleTypeEnum;
    titleAttribute?: ListAttributeValue<string>;
    titleExpression?: ListExpressionValue<string>;
    allDayAttribute?: ListAttributeValue<boolean>;
    startAttribute?: ListAttributeValue<Date>;
    endAttribute?: ListAttributeValue<Date>;
    eventColor?: ListAttributeValue<string>;
    editable: DynamicValue<boolean>;
    view: ViewEnum;
    defaultViewStandard: DefaultViewStandardEnum;
    defaultViewCustom: DefaultViewCustomEnum;
    yearDayClickViewStandard: YearDayClickViewStandardEnum;
    yearDayClickViewCustom: YearDayClickViewCustomEnum;
    showEventDate: DynamicValue<boolean>;
    timeFormat?: DynamicValue<string>;
    topBarDateFormat?: DynamicValue<string>;
    minHour: number;
    maxHour: number;
    showAllEvents: boolean;
    showMultiDayTimes: boolean;
    step: number;
    timeslots: number;
    startDateAttribute?: EditableValue<Date>;
    toolbarItems: ToolbarItemsType[];
    customViewShowMonday: boolean;
    customViewShowTuesday: boolean;
    customViewShowWednesday: boolean;
    customViewShowThursday: boolean;
    customViewShowFriday: boolean;
    customViewShowSaturday: boolean;
    customViewShowSunday: boolean;
    onEditEvent?: ListActionValue;
    onCreateEvent?: ActionValue<{ startDate: Option<Date>; endDate: Option<Date>; allDay: Option<boolean> }>;
    onDragDropResize?: ListActionValue<{
        oldStart: Option<Date>;
        oldEnd: Option<Date>;
        newStart: Option<Date>;
        newEnd: Option<Date>;
    }>;
    onViewRangeChange?: ActionValue<{ rangeStart: Option<Date>; rangeEnd: Option<Date>; currentView: Option<string> }>;
    widthUnit: WidthUnitEnum;
    width: number;
    heightUnit: HeightUnitEnum;
    height: number;
    minHeightUnit: MinHeightUnitEnum;
    minHeight: number;
    maxHeightUnit: MaxHeightUnitEnum;
    maxHeight: number;
    overflowY: OverflowYEnum;
}

export interface CalendarPreviewProps {
    /**
     * @deprecated Deprecated since version 9.18.0. Please use class property instead.
     */
    className: string;
    class: string;
    style: string;
    styleObject?: CSSProperties;
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    databaseDataSource: {} | { caption: string } | { type: string } | null;
    titleType: TitleTypeEnum;
    titleAttribute: string;
    titleExpression: string;
    allDayAttribute: string;
    startAttribute: string;
    endAttribute: string;
    eventColor: string;
    editable: string;
    view: ViewEnum;
    defaultViewStandard: DefaultViewStandardEnum;
    defaultViewCustom: DefaultViewCustomEnum;
    yearDayClickViewStandard: YearDayClickViewStandardEnum;
    yearDayClickViewCustom: YearDayClickViewCustomEnum;
    showEventDate: string;
    timeFormat: string;
    topBarDateFormat: string;
    minHour: number | null;
    maxHour: number | null;
    showAllEvents: boolean;
    showMultiDayTimes: boolean;
    step: number | null;
    timeslots: number | null;
    startDateAttribute: string;
    toolbarItems: ToolbarItemsPreviewType[];
    customViewShowMonday: boolean;
    customViewShowTuesday: boolean;
    customViewShowWednesday: boolean;
    customViewShowThursday: boolean;
    customViewShowFriday: boolean;
    customViewShowSaturday: boolean;
    customViewShowSunday: boolean;
    onEditEvent: {} | null;
    onCreateEvent: {} | null;
    onDragDropResize: {} | null;
    onViewRangeChange: {} | null;
    widthUnit: WidthUnitEnum;
    width: number | null;
    heightUnit: HeightUnitEnum;
    height: number | null;
    minHeightUnit: MinHeightUnitEnum;
    minHeight: number | null;
    maxHeightUnit: MaxHeightUnitEnum;
    maxHeight: number | null;
    overflowY: OverflowYEnum;
}
