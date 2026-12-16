import { NumberFormatter } from "mendix";
import { ReactElement, useMemo, useRef } from "react";
import { getValidationErrorId } from "@mendix/widget-plugin-component-kit/Alert";
import { connectHandleToValidation } from "@mendix/widget-plugin-component-kit/SliderHandleValidation";
import { useScheduleUpdateOnce } from "@mendix/widget-plugin-hooks/useScheduleUpdateOnce";
import { createValueFormatter } from "@mendix/widget-plugin-platform/utils/number-formatter";
import { RangeSlider as RangeComponent } from "./RangeSlider";
import { HandleTooltip } from "./TooltipHandler";
import { RangeSliderContainerProps } from "../../typings/RangeSliderProps";
import { getStyleProp, isVertical, maxProp, minProp, stepProp } from "../utils/prop-utils";
import { useMarks } from "../utils/useMarks";
import { useNumber } from "../utils/useNumber";
import { useOnChangeDebounced } from "../utils/useOnChangeDebounced";

export function Container(props: RangeSliderContainerProps): ReactElement {
    const min = useNumber(minProp(props));
    const max = useNumber(maxProp(props));
    const step = useNumber(stepProp(props));

    if (
        min.loading ||
        max.loading ||
        step.loading ||
        props.lowerBoundAttribute.status === "loading" ||
        props.upperBoundAttribute.status === "loading"
    ) {
        return <RangeComponent disabled />;
    }

    return <InnerContainer min={min.value} max={max.value} step={step.value} {...props} />;
}

interface InnerContainerProps extends RangeSliderContainerProps {
    min: number | undefined;
    max: number | undefined;
    step: number | undefined;
}

function InnerContainer(props: InnerContainerProps): ReactElement {
    const sliderRef = useRef<HTMLDivElement>(null);
    const { lowerBoundAttribute, upperBoundAttribute, min = 0, max = 100 } = props;
    const lowerValue = lowerBoundAttribute?.value?.toNumber() ?? min;
    const upperValue = upperBoundAttribute?.value?.toNumber() ?? max;
    const value = useMemo(() => [lowerValue, upperValue], [lowerValue, upperValue]);

    const { onChange } = useOnChangeDebounced({ lowerBoundAttribute, upperBoundAttribute, onChange: props.onChange });

    const format = useMemo(
        () => createValueFormatter(lowerBoundAttribute.formatter as NumberFormatter, props.decimalPlaces),

        [lowerBoundAttribute.formatter, props.decimalPlaces]
    );

    const marks = useMarks({
        noOfMarkers: props.noOfMarkers,
        decimalPlaces: props.decimalPlaces,
        format,
        min,
        max
    });

    const style = getStyleProp({
        orientation: props.orientation,
        height: props.height,
        heightUnit: props.heightUnit
    });

    const validationMessageId =
        lowerBoundAttribute.validation || upperBoundAttribute.validation ? getValidationErrorId(props.id) : undefined;

    const tooltipTypeCheck = [props.tooltipTypeLower, props.tooltipTypeUpper];
    const tooltipValue = [props.tooltipLower, props.tooltipUpper];

    useScheduleUpdateOnce(() => lowerBoundAttribute.status === "available");

    return (
        <RangeComponent
            allowCross={false}
            disabled={lowerBoundAttribute.readOnly || upperBoundAttribute.readOnly}
            rootStyle={style}
            vertical={isVertical(props)}
            step={props.step}
            onChange={onChange}
            value={value}
            marks={marks}
            min={props.min}
            max={props.max}
            handleRender={(node, handleProps) => {
                const isCustomText = tooltipTypeCheck[handleProps.index] === "customText";
                const displayValue = isCustomText
                    ? (tooltipValue[handleProps.index]?.value ?? "")
                    : format(handleProps.value);
                return (
                    <HandleTooltip
                        value={displayValue}
                        index={handleProps.index}
                        visible={handleProps.dragging && props.showTooltip}
                        sliderRef={sliderRef}
                        {...props}
                    >
                        {connectHandleToValidation(node, validationMessageId)}
                    </HandleTooltip>
                );
            }}
            ref={sliderRef}
        />
    );
}
