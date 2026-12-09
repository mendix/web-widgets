import { enableStaticRendering } from "mobx-react-lite";
enableStaticRendering(true);

import { ReactElement, useMemo, useRef } from "react";
import { InputWithFiltersComponent } from "@mendix/widget-plugin-filtering/controls";
import { InputStore } from "@mendix/widget-plugin-filtering/stores/input/InputStore";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { parseStyle } from "@mendix/widget-plugin-platform/preview/parse-style";
import { textFilterTextDefaults } from "./system-texts.defaults";
import { DatagridTextFilterPreviewProps, Translations } from "../typings/DatagridTextFilterProps";

const texts = new SystemTextsService<Translations>({ props: {} }, textFilterTextDefaults);

function Preview(props: DatagridTextFilterPreviewProps): ReactElement {
    const inputStores = useMemo<[InputStore, InputStore]>(
        () => [new InputStore(props.defaultValue), new InputStore()],
        [props.defaultValue]
    );

    return (
        <InputWithFiltersComponent
            adjustable={props.adjustable}
            className={props.class}
            filterFn={props.defaultFilter}
            filterFnList={[]}
            inputRef={useRef(null)}
            inputStores={inputStores}
            name="TextFilter"
            onFilterChange={() => {
                //
            }}
            placeholder={texts.translate("placeholder")}
            screenReaderButtonCaption={texts.translate("screenReaderButtonCaption")}
            screenReaderInputCaption={texts.translate("screenReaderInputCaption")}
            styles={parseStyle(props.style)}
        />
    );
}

export function preview(props: DatagridTextFilterPreviewProps): ReactElement {
    return <Preview {...props} />;
}
