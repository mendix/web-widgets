import { observer } from "mobx-react-lite";
import { ReactElement } from "react";
import { useDateSync } from "@mendix/widget-plugin-filtering/helpers/useDateSync";
import { Date_InputFilterInterface } from "@mendix/widget-plugin-filtering/typings/InputFilterInterface";
import { FilterComponent } from "./FilterComponent";
import { DatagridDateFilterContainerProps } from "../../typings/DatagridDateFilterProps";
import { useActionEvents } from "../helpers/useActionEvents";
import { useSetup } from "../helpers/useSetup";
import { useTextsService } from "../services/useTextsService";

interface ContainerProps extends DatagridDateFilterContainerProps {
    filterStore: Date_InputFilterInterface;
    parentChannelName?: string;
}

export const DateFilterContainer: (props: ContainerProps) => ReactElement = observer(function Container(props) {
    const texts = useTextsService(props);
    const staticProps = useSetup({
        defaultEndValue: props.defaultEndDate?.value,
        defaultFilter: props.defaultFilter,
        adjustableFilterFunction: props.adjustable,
        defaultStartValue: props.defaultStartDate?.value,
        defaultValue: props.defaultValue?.value,
        filterStore: props.filterStore
    });
    const controller = staticProps.controller;
    const state = controller.pickerState;

    useActionEvents({ name: props.name, parentChannelName: props.parentChannelName, controller });

    useDateSync(props, props.filterStore);

    return (
        <FilterComponent
            adjustable={props.adjustable}
            ariaLabelClose={texts.screenReaderClearButtonCaption}
            calendarDialogCaption={texts.screenReaderCalendarDialogCaption}
            calendarStartDay={staticProps.calendarStartDay}
            chooseDayAriaLabelPrefix={texts.screenReaderDayPrefix}
            class={props.class}
            dateFormat={staticProps.dateFormat}
            disabled={state.disabled}
            endDate={state.endDate}
            expanded={state.expanded}
            filterFn={state.filterFn}
            filterFnList={texts.filterTypeOptions}
            id={staticProps.id}
            locale={staticProps.locale}
            monthAriaLabelPrefix={texts.screenReaderMonthPrefix}
            nextMonthButtonLabel={texts.screenReaderNextMonthCaption}
            onButtonKeyDown={controller.handleButtonKeyDown}
            onButtonMouseDown={controller.handleButtonMouseDown}
            onCalendarClose={controller.handleCalendarClose}
            onCalendarOpen={controller.handleCalendarOpen}
            onChange={controller.handlePickerChange}
            onChangeRaw={controller.UNSAFE_handleChangeRaw}
            onFilterChange={controller.handleFilterChange}
            onKeyDown={controller.handleKeyDown}
            pickerRef={controller.pickerRef}
            placeholder={texts.placeholder}
            previousMonthButtonLabel={texts.screenReaderPreviousMonthCaption}
            screenReaderButtonCaption={texts.screenReaderButtonCaption}
            screenReaderCalendarCaption={texts.screenReaderCalendarCaption}
            screenReaderInputCaption={texts.screenReaderInputCaption}
            selected={state.selected}
            selectsRange={state.selectsRange}
            startDate={state.startDate}
            style={props.style}
            tabIndex={props.tabIndex ?? 0}
        />
    );
});
