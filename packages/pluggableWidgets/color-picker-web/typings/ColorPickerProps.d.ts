/**
 * This file was generated from ColorPicker.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { ActionValue, EditableValue } from "mendix";

export type ModeEnum = "popover" | "input" | "inline";

export type TypeEnum =
    | "block"
    | "chrome"
    | "circle"
    | "compact"
    | "github"
    | "hue"
    | "material"
    | "sketch"
    | "slider"
    | "swatches"
    | "twitter";

export type FormatEnum = "hex" | "rgb" | "rgba";

export interface DefaultColorsType {
    color: string;
}

export interface DefaultColorsPreviewType {
    color: string;
}

export interface Translations {
    invalidFormatMessage: [params: [sampleFormat: string]];
}

export interface ColorPickerContainerProps {
    name: string;
    tabIndex?: number;
    id: string;
    texts: {
        translate: <K extends keyof Translations>(key: K, ...params: Translations[K]) => string;
    };
    colorAttribute: EditableValue<string>;
    advanced: boolean;
    mode: ModeEnum;
    type: TypeEnum;
    format: FormatEnum;
    defaultColors: DefaultColorsType[];
    onChange?: ActionValue;
}

export interface ColorPickerPreviewProps {
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    colorAttribute: string;
    advanced: boolean;
    mode: ModeEnum;
    type: TypeEnum;
    format: FormatEnum;
    defaultColors: DefaultColorsPreviewType[];
    onChange: {} | null;
}
