import { ReactElement, useCallback } from "react";
import { executeAction } from "@mendix/widget-plugin-platform/framework/execute-action";
import { ColorPicker as ColorPickerComponent } from "./components/ColorPicker";
import { ColorPickerContainerProps } from "../typings/ColorPickerProps";
import { useTexts } from "./texts/useTexts";
import "./ui/ColorPicker.scss";

export function ColorPicker(props: ColorPickerContainerProps): ReactElement {
    const { name, mode, tabIndex, type, onChange, colorAttribute, defaultColors, format, id } = props;
    const texts = useTexts(props.texts);
    const getInvalidFormatMessage = useCallback(
        (sampleFormat: string) => texts.translate("invalidFormatMessage", [sampleFormat]),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- the service keeps its identity; props.texts is the new object after a language change
        [texts, props.texts]
    );
    const onChangeFn = useCallback(() => executeAction(onChange), [onChange]);
    const onColorChange = useCallback((value: string) => props.colorAttribute.setValue(value), [props.colorAttribute]);
    return (
        <ColorPickerComponent
            id={id}
            name={name}
            color={colorAttribute.value}
            onChange={onChangeFn}
            onColorChange={onColorChange}
            tabIndex={tabIndex}
            mode={mode}
            type={type}
            defaultColors={defaultColors}
            format={format}
            disabled={colorAttribute.readOnly}
            getInvalidFormatMessage={getInvalidFormatMessage}
        />
    );
}
