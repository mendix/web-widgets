import { ReactElement } from "react";
import { ComboboxOptionSnapshot, ComboboxSnapshot } from "../core/ComboboxSnapshot";
import { CaptionContent } from "../helpers/utils";

interface OptionContentProps {
    snapshot: ComboboxSnapshot;
    option: ComboboxOptionSnapshot;
    /** The menu shows custom content for "yes" and "listItem"; the input area and chips only for "yes". */
    placement: "menu" | "selection";
    htmlFor?: string;
}

export function OptionContent({ snapshot, option, placement, htmlFor }: OptionContentProps): ReactElement {
    const { optionContent } = snapshot.slots;
    const showCustom = placement === "menu" || snapshot.settings.customContentType === "yes";
    const custom = showCustom ? optionContent?.(option.id) : undefined;
    return custom === undefined ? (
        <CaptionContent htmlFor={htmlFor}>{option.caption}</CaptionContent>
    ) : (
        <div className="widget-combobox-caption-custom">{custom}</div>
    );
}
