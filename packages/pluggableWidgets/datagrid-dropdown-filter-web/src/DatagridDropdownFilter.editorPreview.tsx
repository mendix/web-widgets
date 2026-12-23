import { enableStaticRendering } from "mobx-react-lite";
import { ReactElement } from "react";
import { Select } from "@mendix/widget-plugin-dropdown-filter/controls/select/Select";
import { parseStyle } from "@mendix/widget-plugin-platform/preview/parse-style";
import { DatagridDropdownFilterPreviewProps } from "../typings/DatagridDropdownFilterProps";
import { TextsService } from "./texts/Texts.service";

enableStaticRendering(true);

const texts = new TextsService({ props: {} });

function Preview(props: DatagridDropdownFilterPreviewProps): ReactElement {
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
