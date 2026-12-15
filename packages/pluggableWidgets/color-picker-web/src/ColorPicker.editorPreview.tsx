import { ReactElement } from "react";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { ColorPicker } from "./components/ColorPicker";
import { ColorPickerPreviewProps, Translations } from "../typings/ColorPickerProps";
import { colorPickerTextDefaults } from "./texts/system-texts.defaults";

const texts = new SystemTextsService<Translations>({ props: {} }, colorPickerTextDefaults);

const getInvalidFormatMessage = (sampleFormat: string): string =>
    texts.translate("invalidFormatMessage", [sampleFormat]);

export function preview(props: ColorPickerPreviewProps): ReactElement {
    return (
        <ColorPicker
            format={"hex"}
            onColorChange={() => undefined}
            onChange={() => undefined}
            tabIndex={undefined}
            color={"#3A65E5"}
            disabled={props.readOnly}
            mode={props.mode}
            type={props.type}
            defaultColors={props.defaultColors}
            name={"mx-color-picker"}
            id={"colorPicker"}
            getInvalidFormatMessage={getInvalidFormatMessage}
        />
    );
}

export function getPreviewCss(): string {
    return require("./ui/ColorPicker.scss");
}
