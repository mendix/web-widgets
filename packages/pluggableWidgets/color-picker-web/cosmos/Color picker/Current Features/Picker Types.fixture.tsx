import type { TypeEnum } from "../../../typings/ColorPickerProps";
import { Demo } from "../../Demo";

const types: Array<[string, TypeEnum]> = [
    ["Block", "block"],
    ["Chrome", "chrome"],
    ["Circle", "circle"],
    ["Compact", "compact"],
    ["Github", "github"],
    ["Hue", "hue"],
    ["Material", "material"],
    ["Sketch", "sketch"],
    ["Slider", "slider"],
    ["Swatches", "swatches"],
    ["Twitter", "twitter"]
];

export default Object.fromEntries(types.map(([name, type]) => [name, () => <Demo type={type} />]));
