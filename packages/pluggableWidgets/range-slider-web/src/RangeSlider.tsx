import { Fragment, ReactNode } from "react";
import { getValidationErrorId, ValidationAlert } from "@mendix/widget-plugin-component-kit/Alert";
import { RangeSliderContainerProps } from "../typings/RangeSliderProps";
import { Container } from "./components/Container";
import "./ui/RangeSlider.scss";

export function RangeSlider(props: RangeSliderContainerProps): ReactNode {
    const messages = [
        ...new Set([props.lowerBoundAttribute.validation, props.upperBoundAttribute.validation].filter(Boolean))
    ];
    return (
        <Fragment>
            <Container {...props} />
            <ValidationAlert id={getValidationErrorId(props.id)}>
                {messages.length > 1 ? messages.map(message => <div key={message}>{message}</div>) : messages[0]}
            </ValidationAlert>
        </Fragment>
    );
}
