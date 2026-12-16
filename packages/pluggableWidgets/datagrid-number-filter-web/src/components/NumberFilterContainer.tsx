import { observer } from "mobx-react-lite";
import { ReactElement, useRef } from "react";
import { useOnResetValueEvent, useOnSetValueEvent } from "@mendix/widget-plugin-external-events/hooks";
import { NumberFilterController } from "@mendix/widget-plugin-filtering/controllers/input/NumberInputController";
import { InputWithFilters } from "@mendix/widget-plugin-filtering/controls";
import { useBasicSync } from "@mendix/widget-plugin-filtering/helpers/useBasicSync";
import { Number_InputFilterInterface } from "@mendix/widget-plugin-filtering/typings/InputFilterInterface";
import { useSetup } from "@mendix/widget-plugin-mobx-kit/react/useSetup";
import { generateUUID } from "@mendix/widget-plugin-platform/framework/generate-uuid";
import { DatagridNumberFilterContainerProps } from "../../typings/DatagridNumberFilterProps";
import { useTextsService } from "../services/useTextsService";

export interface ContainerProps extends DatagridNumberFilterContainerProps {
    filterStore: Number_InputFilterInterface;
    parentChannelName?: string;
}

function Container(props: ContainerProps): ReactElement {
    const id = (useRef<string>(undefined).current ??= `NumberFilter${generateUUID()}`);

    const texts = useTextsService(props);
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
            filterFnList={texts.filterTypeOptions}
            id={id}
            inputRef={controller.inputRef}
            inputStores={controller.inputs}
            name={props.name}
            onFilterChange={controller.handleFilterFnChange}
            placeholder={texts.placeholder}
            screenReaderButtonCaption={texts.screenReaderButtonCaption}
            screenReaderInputCaption={texts.screenReaderInputCaption}
            styles={props.style}
            tabIndex={props.tabIndex}
        />
    );
}

export const NumberFilterContainer = observer(Container);
