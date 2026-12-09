import { enableStaticRendering } from "mobx-react-lite";
enableStaticRendering(true);

import { ReactElement, useMemo, useRef } from "react";
import { InputWithFiltersComponent } from "@mendix/widget-plugin-filtering/controls";
import { InputStore } from "@mendix/widget-plugin-filtering/stores/input/InputStore";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { parseStyle } from "@mendix/widget-plugin-platform/preview/parse-style";
import { numberFilterTextDefaults } from "./system-texts.defaults";
import { DatagridNumberFilterPreviewProps, Translations } from "../typings/DatagridNumberFilterProps";

const texts = new SystemTextsService<Translations>({ props: {} }, numberFilterTextDefaults);

function Preview(props: DatagridNumberFilterPreviewProps): ReactElement {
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
            name="NumberFilter"
            onFilterChange={() => {}}
            placeholder={texts.translate("placeholder")}
            screenReaderButtonCaption={texts.translate("screenReaderButtonCaption")}
            screenReaderInputCaption={texts.translate("screenReaderInputCaption")}
            styles={parseStyle(props.style)}
        />
    );
}

export function preview(props: DatagridNumberFilterPreviewProps): ReactElement {
    return <Preview {...props} />;
}
