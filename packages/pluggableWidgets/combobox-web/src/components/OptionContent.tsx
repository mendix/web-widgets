import { ReactElement } from "react";
import { ComboboxOptionSnapshot, ComboboxSettings, ComboboxSnapshot } from "../core/ComboboxSnapshot";
import { CaptionContent } from "../helpers/utils";

interface OptionContentProps {
    option: ComboboxOptionSnapshot;
    optionContent: ComboboxSnapshot["slots"]["optionContent"];
    customContentType: ComboboxSettings["customContentType"];
    /** The menu shows custom content for "yes" and "listItem"; the input area and chips only for "yes". */
    placement: "menu" | "selection";
    htmlFor?: string;
}

export function OptionContent(props: OptionContentProps): ReactElement {
    const { option, optionContent, customContentType, placement, htmlFor } = props;
    const showCustom = placement === "menu" || customContentType === "yes";
    const custom = showCustom ? optionContent?.(option.id) : undefined;
    return custom === undefined ? (
        <CaptionContent htmlFor={htmlFor}>{option.caption}</CaptionContent>
    ) : (
        <div className="widget-combobox-caption-custom">{custom}</div>
    );
}
