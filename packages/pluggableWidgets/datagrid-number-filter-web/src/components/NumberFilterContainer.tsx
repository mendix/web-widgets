import { observer } from "mobx-react-lite";
import { ReactElement, useRef } from "react";
import { useOnResetValueEvent, useOnSetValueEvent } from "@mendix/widget-plugin-external-events/hooks";
import { NumberFilterController } from "@mendix/widget-plugin-filtering/controllers/input/NumberInputController";
import { filterTypeOptions, InputWithFilters } from "@mendix/widget-plugin-filtering/controls";
import { useBasicSync } from "@mendix/widget-plugin-filtering/helpers/useBasicSync";
import { Number_InputFilterInterface } from "@mendix/widget-plugin-filtering/typings/InputFilterInterface";
import { useSetup } from "@mendix/widget-plugin-mobx-kit/react/useSetup";
import { generateUUID } from "@mendix/widget-plugin-platform/framework/generate-uuid";
import { DatagridNumberFilterContainerProps, DefaultFilterEnum } from "../../typings/DatagridNumberFilterProps";

const FILTER_TYPES: readonly DefaultFilterEnum[] = [
    "greater",
    "greaterEqual",
    "equal",
    "notEqual",
    "smaller",
    "smallerEqual",
    "empty",
    "notEmpty"
];

export interface ContainerProps extends DatagridNumberFilterContainerProps {
    filterStore: Number_InputFilterInterface;
    parentChannelName?: string;
}

function Container(props: ContainerProps): ReactElement {
    const id = (useRef<string>(undefined).current ??= `NumberFilter${generateUUID()}`);

    const controller = useSetup(
        () =>
            new NumberFilterController({
                filter: props.filterStore,
                changeDelay: props.delay,
                defaultFilter: props.defaultFilter,
                adjustableFilterFunction: props.adjustable,
                defaultValue: props.defaultValue?.value,
                disableInputs: fn => fn === "empty" || fn === "notEmpty"
            })
    );

    useBasicSync(props, props.filterStore);

    useOnResetValueEvent({
        widgetName: props.name,
        parentChannelName: props.parentChannelName,
        listener: controller.handleResetValue
    });

    useOnSetValueEvent({ widgetName: props.name, listener: controller.handleSetValue });

    return (
        <InputWithFilters
            adjustable={props.adjustable}
            className={props.class}
            disableInputs={controller.disableInputs}
            filterFn={controller.selectedFn}
            filterFnList={filterTypeOptions(FILTER_TYPES, key => props.texts.translate(key))}
            id={id}
            inputRef={controller.inputRef}
            inputStores={controller.inputs}
            name={props.name}
            onFilterChange={controller.handleFilterFnChange}
            placeholder={props.texts.translate("placeholder")}
            screenReaderButtonCaption={props.texts.translate("screenReaderButtonCaption")}
            screenReaderInputCaption={props.texts.translate("screenReaderInputCaption")}
            styles={props.style}
            tabIndex={props.tabIndex}
        />
    );
}

export const NumberFilterContainer = observer(Container);
