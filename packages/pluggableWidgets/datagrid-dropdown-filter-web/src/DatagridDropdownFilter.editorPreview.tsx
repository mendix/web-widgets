import { enableStaticRendering } from "mobx-react-lite";
import { ReactElement } from "react";
import { Select } from "@mendix/widget-plugin-dropdown-filter/controls/select/Select";
import { parseStyle } from "@mendix/widget-plugin-platform/preview/parse-style";
import { DatagridDropdownFilterPreviewProps } from "../typings/DatagridDropdownFilterProps";
import { dropdownFilterTexts } from "./texts/dropdownFilterTexts";

enableStaticRendering(true);

function Preview(props: DatagridDropdownFilterPreviewProps): ReactElement {
    const texts = dropdownFilterTexts(undefined);
    return (
        <Select
            className={props.class}
            ariaLabel={texts.ariaLabel}
            clearButtonLabel={texts.clearSelectionButtonLabel}
            style={parseStyle(props.style)}
            options={[]}
            empty={!props.clearable}
            clearable={props.clearable}
            showCheckboxes={false}
            value={props.defaultValue || texts.emptySelectionCaption}
            onClear={noop}
            useSelectProps={() => ({ items: [] })}
        />
    );
}

const noop = (): void => {};

export function preview(props: DatagridDropdownFilterPreviewProps): ReactElement {
    return <Preview {...props} />;
}
