import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AttributeMetaData, EditableValue } from "mendix";
import { createContext } from "react";
import { CalendarContainer } from "react-datepicker";
import { FilterAPI } from "@mendix/widget-plugin-filtering/context";
import { DateInputFilterStore } from "@mendix/widget-plugin-filtering/stores/input/DateInputFilterStore";
import { ObservableFilterHost } from "@mendix/widget-plugin-filtering/typings/ObservableFilterHost";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import {
    actionValue,
    dynamic,
    EditableValueBuilder,
    ListAttributeValueBuilder
} from "@mendix/widget-plugin-test-utils";
import { DatagridDateFilterContainerProps } from "../../../typings/DatagridDateFilterProps";
import { MXGlobalObject, MXLocaleDates, MXSessionConfig, MXSessionLocale } from "../../../typings/global";
import DatagridDateFilter from "../../DatagridDateFilter";
import { TextsService } from "../../services/Texts.service";
import { dateFilterTextDefaults } from "../../system-texts.defaults";

jest.mock("../../services/Texts.service", () => {
    const actual = jest.requireActual("../../services/Texts.service");
    return { TextsService: jest.fn(gate => new actual.TextsService(gate)) };
});

function createMXObjectMock(
    code: string,
    langTag: string,
    firstDayOfWeek = 0,
    patterns = {
        date: "M/d/yyyy",
        datetime: "M/d/yyyy, h:mm a",
        time: "h:mm a"
    },
    extra: Partial<MXSessionLocale> = {}
): MXGlobalObject {
    return {
        session: {
            getConfig: (): MXSessionConfig => ({
                locale: {
                    code,
                    firstDayOfWeek,
                    languageTag: langTag,
                    patterns,
                    ...extra
                }
            })
        }
    };
}

const arIQMonths = [
    "كانون الثاني",
    "شباط",
    "آذار",
    "نيسان",
    "أيار",
    "حزيران",
    "تموز",
    "آب",
    "أيلول",
    "تشرين الأول",
    "تشرين الثاني",
    "كانون الأول"
];
const arIQWeekdays = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

const arIQDates: MXLocaleDates = {
    months: arIQMonths,
    shortMonths: arIQMonths,
    abbreviatedMonths: arIQMonths,
    abbreviatedShortMonths: arIQMonths,
    weekdays: arIQWeekdays,
    shortWeekdays: ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"],
    eras: ["ق.م", "م"],
    dayPeriods: ["ص", "م"]
};

const numbered = (prefix: string, count: number): string[] =>
    Array.from({ length: count }, (_, index) => `${prefix} ${index + 1}`);

const contextDates: MXLocaleDates = {
    months: numbered("Standalone", 12),
    shortMonths: numbered("Formatting", 12),
    abbreviatedMonths: numbered("Standalone abbr", 12),
    abbreviatedShortMonths: numbered("Formatting abbr", 12),
    weekdays: numbered("Weekday", 7),
    shortWeekdays: numbered("Wd", 7),
    eras: ["Before era", "After era"],
    dayPeriods: ["Before noon", "After noon"]
};

const commonProps: DatagridDateFilterContainerProps = {
    class: "filter-custom-class",
    tabIndex: 0,
    name: "filter-test",
    defaultFilter: "equal" as const,
    adjustable: true,
    attrChoice: "auto",
    attributes: [],
    texts: mockTexts(dateFilterTextDefaults)
};

const mxObject = createMXObjectMock("en_US", "en-US");

describe("Date Filter", () => {
    describe("with single instance", () => {
        afterEach(() => {
            delete (global as any)["com.mendix.widgets.web.UUID"];
        });

        describe("with single attribute", () => {
            beforeEach(() => {
                const dateTimeAttribute = new ListAttributeValueBuilder()
                    .withType("DateTime")
                    .withFilterable(true)
                    .build() as unknown as AttributeMetaData<Date>;

                const dateFilterStore = new DateInputFilterStore([dateTimeAttribute], null);

                const filterAPI: FilterAPI = {
                    version: 3,
                    parentChannelName: "datagrid/1",
                    provider: {
                        hasError: false,
                        value: { type: "direct", store: dateFilterStore }
                    },
                    filterObserver: {} as ObservableFilterHost
                };

                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = createContext<FilterAPI | null>(
                    filterAPI
                );
                (window as any).mx = mxObject;

                jest.spyOn(global.Math, "random").mockReturnValue(0.123456789);
            });

            it("renders correctly", () => {
                const { asFragment } = render(<DatagridDateFilter {...commonProps} />);
                expect(asFragment()).toMatchSnapshot();
            });

            it("triggers attribute and onchange action on change filter value", () => {
                const action = actionValue();
                const attribute = new EditableValueBuilder<Date>().build();
                render(
                    <DatagridDateFilter
                        {...commonProps}
                        onChange={action}
                        valueAttribute={attribute}
                        texts={mockTexts(dateFilterTextDefaults, { placeholder: "Placeholder" })}
                    />
                );

                fireEvent.input(screen.getByPlaceholderText("Placeholder"), { target: { value: "01/12/2020" } });

                expect(action.execute).toHaveBeenCalledTimes(1);
                expect(attribute.setValue).toHaveBeenCalledTimes(1);
            });

            it("builds its texts once and follows the latest texts prop", () => {
                jest.mocked(TextsService).mockClear();
                const { rerender } = render(<DatagridDateFilter {...commonProps} />);

                rerender(
                    <DatagridDateFilter
                        {...commonProps}
                        texts={mockTexts(dateFilterTextDefaults, { screenReaderInputCaption: "Datumfilter" })}
                    />
                );

                expect(TextsService).toHaveBeenCalledTimes(1);
                expect(screen.getByRole("textbox", { name: "Datumfilter" })).toBeInTheDocument();
            });

            it("labels the controls with the system texts", async () => {
                const texts = mockTexts(dateFilterTextDefaults, {
                    screenReaderButtonCaption: "Filtertype selecteren",
                    screenReaderCalendarCaption: "Kalender tonen",
                    screenReaderInputCaption: "Datumfilter",
                    filterTypeEqual: "Gelijk aan",
                    filterTypeBetween: "Tussen"
                });
                render(<DatagridDateFilter {...commonProps} texts={texts} />);

                expect(screen.getByRole("button", { name: "Kalender tonen" })).toBeInTheDocument();
                expect(screen.getByRole("textbox", { name: "Datumfilter" })).toBeInTheDocument();

                await userEvent.click(screen.getByRole("combobox", { name: "Gelijk aan" }));

                expect(screen.getByRole("listbox", { name: "Filtertype selecteren" })).toBeInTheDocument();
                expect(screen.getByRole("option", { name: "Tussen" })).toBeInTheDocument();
            });

            describe("with defaultValue", () => {
                it("initialize with defaultValue", async () => {
                    // 946684800000 = 01.01.2000
                    const date = new Date(946684800000);
                    render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(date)} />);
                    expect(screen.getByRole("textbox")).toHaveValue("01/01/2000");
                });

                it("don't sync value when defaultValue changes from undefined to date", async () => {
                    // 946684800000 = 01.01.2000
                    const date = new Date(946684800000);
                    const { rerender } = render(<DatagridDateFilter {...commonProps} defaultValue={undefined} />);
                    expect(screen.getByRole("textbox")).toHaveValue("");

                    rerender(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(date)} />);
                    expect(screen.getByRole("textbox")).toHaveValue("");
                });

                it("don't sync value when defaultValue changes from date to undefined", async () => {
                    // 946684800000 = 01.01.2000
                    const date = new Date(946684800000);
                    const { rerender } = render(
                        <DatagridDateFilter {...commonProps} defaultValue={dynamic.available(date)} />
                    );
                    expect(screen.getByRole("textbox")).toHaveValue("01/01/2000");

                    rerender(<DatagridDateFilter {...commonProps} defaultValue={undefined} />);
                    expect(screen.getByRole("textbox")).toHaveValue("01/01/2000");
                });
            });

            afterAll(() => {
                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = undefined;
            });
        });

        describe("with double attributes", () => {
            beforeAll(() => {
                const dateTimeAttributes = [
                    new ListAttributeValueBuilder()
                        .withId("attr1")
                        .withType("DateTime")
                        .withFilterable(true)
                        .build() as unknown as AttributeMetaData<Date>,
                    new ListAttributeValueBuilder()
                        .withId("attr2")
                        .withType("DateTime")
                        .withFilterable(true)
                        .build() as unknown as AttributeMetaData<Date>
                ];

                const dateFilterStore = new DateInputFilterStore(dateTimeAttributes, null);

                const filterAPI: FilterAPI = {
                    version: 3,
                    parentChannelName: "datagrid/1",
                    provider: {
                        hasError: false,
                        value: { type: "direct", store: dateFilterStore }
                    },
                    filterObserver: {} as ObservableFilterHost
                };

                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = createContext<FilterAPI | null>(
                    filterAPI
                );
                (window as any).mx = mxObject;

                jest.spyOn(global.Math, "random").mockReturnValue(0.123456789);
            });

            it("renders correctly", () => {
                const { asFragment } = render(<DatagridDateFilter {...commonProps} />);

                expect(asFragment()).toMatchSnapshot();
            });

            afterAll(() => {
                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = undefined;
            });
        });

        describe("with no context", () => {
            beforeAll(() => {
                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = undefined;
                (window as any).mx = mxObject;
            });

            it("renders error message", () => {
                const { container } = render(<DatagridDateFilter {...commonProps} />);

                expect(container.querySelector(".alert")?.textContent).toEqual(
                    "The filter widget must be placed inside the column or header of the Data grid 2.0 or inside header of the Gallery widget."
                );
            });
        });
    });

    describe("with multiple instances", () => {
        beforeAll(() => {
            const dateTimeAttribute = new ListAttributeValueBuilder()
                .withType("DateTime")
                .withFilterable(true)
                .build() as unknown as AttributeMetaData<Date>;

            const dateFilterStore = new DateInputFilterStore([dateTimeAttribute], null);

            const filterAPI: FilterAPI = {
                version: 3,
                parentChannelName: "datagrid/1",
                provider: {
                    hasError: false,
                    value: { type: "direct", store: dateFilterStore }
                },
                filterObserver: {} as ObservableFilterHost
            };

            (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = createContext<FilterAPI | null>(
                filterAPI
            );
            (window as any).mx = mxObject;

            jest.spyOn(global.Math, "random").mockReturnValue(0.123456789);
        });

        it("renders with a unique id", () => {
            const { asFragment: fragment1 } = render(<DatagridDateFilter {...commonProps} />);
            const { asFragment: fragment2 } = render(<DatagridDateFilter {...commonProps} />);

            expect(fragment1().querySelector("span")?.id).not.toBe(fragment2().querySelector("span")?.id);
        });

        afterAll(() => {
            (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = undefined;
            delete (global as any)["com.mendix.widgets.web.UUID"];
        });
    });

    describe("with session config", () => {
        beforeEach(() => {
            const dateTimeAttribute = new ListAttributeValueBuilder()
                .withType("DateTime")
                .withFilterable(true)
                .build() as unknown as AttributeMetaData<Date>;

            const dateFilterStore = new DateInputFilterStore([dateTimeAttribute], null);

            const filterAPI: FilterAPI = {
                version: 3,
                parentChannelName: "datagrid/1",
                provider: {
                    hasError: false,
                    value: { type: "direct", store: dateFilterStore }
                },
                filterObserver: {} as ObservableFilterHost
            };

            (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = createContext<FilterAPI | null>(
                filterAPI
            );
        });

        async function openCalendar(): Promise<void> {
            const input = screen.getByRole("textbox");
            await act(async () => {
                fireEvent.click(input);
            });
        }

        /**
         * Every day name column renders a visually hidden full weekday name next to an
         * `aria-hidden` abbreviation, so read the abbreviations rather than `textContent`.
         */
        function getShortWeekDays(): string[] {
            return screen
                .getAllByRole("columnheader")
                .map(cell => cell.querySelector("[aria-hidden=true]")?.textContent ?? "");
        }

        it("has correct short week days for en-US", async () => {
            window.mx = createMXObjectMock("en_US", "en-US");
            render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date("2021-12-10"))} />);

            await openCalendar();

            expect(screen.getByText(/december 2021/i)).toBeInTheDocument();
            expect(getShortWeekDays()).toEqual(["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]);
        });

        it("exposes accessible full week day names alongside the abbreviations", async () => {
            window.mx = createMXObjectMock("en_US", "en-US");
            render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date("2021-12-10"))} />);

            await openCalendar();

            const columns = screen.getAllByRole("columnheader");
            const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
            names.forEach((name, index) => expect(columns[index]).toHaveAccessibleName(name));
        });

        it("names the input and the calendar button in English by default", () => {
            window.mx = createMXObjectMock("en_US", "en-US");
            render(<DatagridDateFilter {...commonProps} />);

            expect(screen.getByRole("textbox", { name: "date filter" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Show calendar" })).toBeInTheDocument();
        });

        it("names the calendar parts in English by default", async () => {
            window.mx = createMXObjectMock("en_US", "en-US");
            render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date("2021-12-10"))} />);

            await openCalendar();

            expect(screen.getByRole("dialog", { name: "Choose Date" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Previous Month" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Next Month" })).toBeInTheDocument();
            expect(screen.getByRole("rowgroup", { name: "Month December, 2021" })).toBeInTheDocument();
            expect(screen.getByRole("gridcell", { name: "Choose Friday, December 10th, 2021" })).toBeInTheDocument();
        });

        it("names the calendar parts with the translated system texts and the session language", async () => {
            window.mx = createMXObjectMock("nl_NL", "nl-NL", 1, { date: "d-M-yyyy", datetime: "", time: "" });
            const texts = mockTexts(dateFilterTextDefaults, {
                screenReaderCalendarDialogCaption: "Datum kiezen",
                screenReaderPreviousMonthCaption: "Vorige maand",
                screenReaderNextMonthCaption: "Volgende maand",
                screenReaderMonthPrefix: "Maand",
                screenReaderDayPrefix: "Kies"
            });
            render(
                <DatagridDateFilter
                    {...commonProps}
                    texts={texts}
                    defaultValue={dynamic.available(new Date("2021-12-10"))}
                />
            );

            await openCalendar();

            expect(screen.getByRole("dialog", { name: "Datum kiezen" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Vorige maand" })).toHaveTextContent("Vorige maand");
            expect(screen.getByRole("button", { name: "Volgende maand" })).toHaveTextContent("Volgende maand");
            expect(screen.getByRole("rowgroup", { name: "Maand december, 2021" })).toBeInTheDocument();
            expect(screen.getByRole("gridcell", { name: "Kies vrijdag 10 december 2021" })).toBeInTheDocument();
        });

        it("renders the library's calendar container, named by the system text", async () => {
            window.mx = createMXObjectMock("en_US", "en-US");
            render(
                <DatagridDateFilter
                    {...commonProps}
                    texts={mockTexts(dateFilterTextDefaults, { screenReaderCalendarDialogCaption: "Datum kiezen" })}
                    defaultValue={dynamic.available(new Date("2021-12-10"))}
                />
            );

            await openCalendar();

            const dialog = screen.getByRole("dialog", { name: "Datum kiezen" });
            expect(dialog).toHaveAttribute("aria-modal", "true");
            expect(dialog).toHaveClass("react-datepicker");

            const { container } = render(<CalendarContainer className={dialog.className} />);
            const libraryContainer = container.firstElementChild as Element;
            expect(attributesOf(dialog)).toEqual({ ...attributesOf(libraryContainer), "aria-label": "Datum kiezen" });
        });

        it("names the clear button of a range with the system text", async () => {
            window.mx = createMXObjectMock("en_US", "en-US");
            const { rerender } = render(
                <DatagridDateFilter
                    {...commonProps}
                    defaultFilter="between"
                    defaultStartDate={dynamic.available(new Date("2021-12-10"))}
                />
            );

            expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();

            rerender(
                <DatagridDateFilter
                    {...commonProps}
                    defaultFilter="between"
                    defaultStartDate={dynamic.available(new Date("2021-12-10"))}
                    texts={mockTexts(dateFilterTextDefaults, { screenReaderClearButtonCaption: "Wissen" })}
                />
            );

            expect(screen.getByRole("button", { name: "Wissen" })).toBeInTheDocument();
        });

        it("has correct short week days for en-US and starts week at Monday", async () => {
            window.mx = createMXObjectMock("en_US", "en-US", 1);
            render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date("2021-12-10"))} />);

            await openCalendar();

            expect(screen.getByText(/december 2021/i)).toBeInTheDocument();
            expect(getShortWeekDays()).toEqual(["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]);
        });

        it("has correct short week days for pt-Br", async () => {
            window.mx = createMXObjectMock("pt_BR", "pt-BR");
            render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date("2021-12-10"))} />);

            await openCalendar();

            expect(screen.getByText(/dezembro 2021/i)).toBeInTheDocument();
            expect(getShortWeekDays()).toEqual(["dom", "seg", "ter", "qua", "qui", "sex", "sab"]);
        });

        it("has correct short week days for fi-FI and starts on monday", async () => {
            window.mx = createMXObjectMock("fi_FI", "fi-FI", 1);
            render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date("2021-12-10"))} />);

            await openCalendar();

            expect(screen.getByText(/joulukuu 2021/i)).toBeInTheDocument();
            expect(getShortWeekDays()).toEqual(["ma", "ti", "ke", "to", "pe", "la", "su"]);
        });

        it("has correct short week days for fi-FI", async () => {
            window.mx = createMXObjectMock("fi_FI", "fi-FI");
            render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date("2021-12-10"))} />);

            await openCalendar();

            expect(screen.getByText(/joulukuu 2021/i)).toBeInTheDocument();
            expect(getShortWeekDays()).toEqual(["su", "ma", "ti", "ke", "to", "pe", "la"]);
        });

        describe("with date names in the session locale", () => {
            function getMonthOptions(): string[] {
                const monthSelect = document.querySelector(".react-datepicker__month-select") as HTMLSelectElement;
                return Array.from(monthSelect.options).map(option => option.text);
            }

            it("shows the session month names for a language without its own date library locale", async () => {
                window.mx = createMXObjectMock("ar_IQ", "ar-IQ", 6, undefined, { dates: arIQDates });
                render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date(2021, 3, 10))} />);

                await openCalendar();

                expect(screen.getByText("نيسان 2021")).toBeInTheDocument();
                expect(screen.queryByText(/أبريل/)).not.toBeInTheDocument();
                expect(getMonthOptions()).toEqual(arIQDates.months);
            });

            it("names the weekday columns with the session's full names, starting on the session's first day of week", async () => {
                window.mx = createMXObjectMock("xx_XX", "xx-XX", 6, undefined, { dates: contextDates });
                render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date(2021, 3, 10))} />);

                await openCalendar();

                const saturdayFirst = (names: string[]): string[] => [names[6], ...names.slice(0, 6)];
                const columns = screen.getAllByRole("columnheader");
                saturdayFirst(contextDates.weekdays).forEach((name, index) =>
                    expect(columns[index]).toHaveAccessibleName(name)
                );
            });

            it("keeps the date library's short weekday names in the header, which fit the narrow cells", async () => {
                window.mx = createMXObjectMock("xx_XX", "xx-XX", 6, undefined, { dates: contextDates });
                render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date(2021, 3, 10))} />);

                await openCalendar();

                expect(getShortWeekDays()).toEqual(["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"]);
            });

            describe("when typing a date with month names", () => {
                const arJOPatterns = { date: "d MMMM yyyy", datetime: "", time: "" };

                function renderWithAttribute(): EditableValue<Date> {
                    const attribute = new EditableValueBuilder<Date>().build();
                    render(
                        <DatagridDateFilter
                            {...commonProps}
                            valueAttribute={attribute}
                            defaultValue={dynamic.available(new Date(2021, 3, 10))}
                        />
                    );
                    return attribute;
                }

                function typeValue(value: string): void {
                    fireEvent.input(screen.getByRole("textbox"), { target: { value } });
                }

                it("shows the session month name in the input", () => {
                    window.mx = createMXObjectMock("ar_JO", "ar-JO", 6, arJOPatterns, { dates: arIQDates });
                    renderWithAttribute();

                    expect(screen.getByRole("textbox")).toHaveValue("10 نيسان 2021");
                });

                it("accepts the displayed value with the day edited", () => {
                    window.mx = createMXObjectMock("ar_JO", "ar-JO", 6, arJOPatterns, { dates: arIQDates });
                    const attribute = renderWithAttribute();

                    typeValue("11 نيسان 2021");

                    expect(attribute.setValue).toHaveBeenLastCalledWith(new Date(2021, 3, 11));
                });

                it("accepts a month name made of two words", () => {
                    window.mx = createMXObjectMock("ar_JO", "ar-JO", 6, arJOPatterns, { dates: arIQDates });
                    const attribute = renderWithAttribute();

                    typeValue("1 تشرين الثاني 2021");

                    expect(attribute.setValue).toHaveBeenLastCalledWith(new Date(2021, 10, 1));
                });

                it("matches the longest month name when one name starts with another", () => {
                    window.mx = createMXObjectMock("xx_XX", "xx-XX", 0, arJOPatterns, { dates: contextDates });
                    const attribute = renderWithAttribute();

                    typeValue("5 Formatting 12 2021");

                    expect(attribute.setValue).toHaveBeenLastCalledWith(new Date(2021, 11, 5));
                });

                it("does not accept the date library's month name, which the input never shows", () => {
                    window.mx = createMXObjectMock("ar_JO", "ar-JO", 6, arJOPatterns, { dates: arIQDates });
                    const attribute = renderWithAttribute();

                    typeValue("12 أبريل 2021");

                    expect(attribute.setValue).not.toHaveBeenCalledWith(expect.any(Date));
                });
            });

            it("uses formatting-context month names, eras and day periods in the input value", async () => {
                window.mx = createMXObjectMock(
                    "xx_XX",
                    "xx-XX",
                    0,
                    { date: "d MMMM yyyy G a", datetime: "", time: "" },
                    { dates: contextDates }
                );
                render(
                    <DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date(2021, 11, 10, 9))} />
                );

                expect(screen.getByRole("textbox")).toHaveValue("10 Formatting 12 2021 After era Before noon");

                await openCalendar();

                expect(screen.getByText("Standalone 12 2021")).toBeInTheDocument();
            });

            it("falls back to the date library locale when the session has no date names", async () => {
                window.mx = createMXObjectMock("ar_IQ", "ar-IQ", 6);
                render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date(2021, 3, 10))} />);

                await openCalendar();

                expect(screen.getByText("أبريل 2021")).toBeInTheDocument();
            });

            it("falls back to the date library locale of the region when the tag has a Unicode extension", async () => {
                window.mx = createMXObjectMock("zh_CN", "zh-CN-u-nu-latn");
                render(
                    <DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date(2021, 11, 10))} />
                );

                await openCalendar();

                expect(screen.getByText("十二月 2021")).toBeInTheDocument();
            });

            it("keeps the session's first day of week when falling back to the date library locale", async () => {
                window.mx = createMXObjectMock("ar_IQ", "ar-IQ", 1);
                render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date(2021, 3, 10))} />);

                await openCalendar();

                const columns = screen.getAllByRole("columnheader");
                expect(columns[0]).toHaveAccessibleName("الاثنين");
            });

            it("falls back to the date library locale when a session name list has the wrong length", async () => {
                window.mx = createMXObjectMock("ar_IQ", "ar-IQ", 6, undefined, {
                    dates: { ...arIQDates, months: arIQDates.months.slice(0, 11) }
                });
                render(<DatagridDateFilter {...commonProps} defaultValue={dynamic.available(new Date(2021, 3, 10))} />);

                await openCalendar();

                expect(screen.getByText("أبريل 2021")).toBeInTheDocument();
            });
        });
    });

    // Keep this block last: rendering the widget advances React's `useId` counter, which
    // the filter selector snapshots above capture verbatim.
    describe("calendar toggle button", () => {
        beforeEach(() => {
            const dateTimeAttribute = new ListAttributeValueBuilder()
                .withType("DateTime")
                .withFilterable(true)
                .build() as unknown as AttributeMetaData<Date>;

            const dateFilterStore = new DateInputFilterStore([dateTimeAttribute], null);

            const filterAPI: FilterAPI = {
                version: 3,
                parentChannelName: "datagrid/1",
                provider: {
                    hasError: false,
                    value: { type: "direct", store: dateFilterStore }
                },
                filterObserver: {} as ObservableFilterHost
            };

            (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = createContext<FilterAPI | null>(
                filterAPI
            );
            window.mx = mxObject;
        });

        it("tracks the calendar state on aria-expanded", async () => {
            render(<DatagridDateFilter {...commonProps} />);

            const button = screen.getByRole("button", { name: "Show calendar" });
            expect(button).toHaveAttribute("aria-expanded", "false");

            await act(async () => {
                fireEvent.click(screen.getByRole("textbox"));
            });
            expect(button).toHaveAttribute("aria-expanded", "true");

            await act(async () => {
                fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape", code: "Escape" });
            });
            expect(button).toHaveAttribute("aria-expanded", "false");
        });

        it("renders the calendar into the container referenced by aria-controls", async () => {
            render(<DatagridDateFilter {...commonProps} />);

            const portalId = screen.getByRole("button", { name: "Show calendar" }).getAttribute("aria-controls");
            expect(portalId).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByRole("textbox"));
            });

            expect(document.getElementById(portalId!)?.querySelector(".react-datepicker")).toBeInTheDocument();
        });
    });
});

function attributesOf(element: Element): Record<string, string> {
    return Object.fromEntries(Array.from(element.attributes, attribute => [attribute.name, attribute.value]));
}
