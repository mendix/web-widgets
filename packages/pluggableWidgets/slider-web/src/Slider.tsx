import { Fragment, ReactNode } from "react";
import { getValidationErrorId, ValidationAlert } from "@mendix/widget-plugin-component-kit/Alert";
import { SliderContainerProps } from "../typings/SliderProps";
import "./ui/Slider.scss";
import { Container } from "./components/Container";

export default function Slider(props: SliderContainerProps): ReactNode {
    return (
        <Fragment>
            <Container {...props} />
            <ValidationAlert id={getValidationErrorId(props.id)}>{props.valueAttribute.validation}</ValidationAlert>
        </Fragment>
    );
}
