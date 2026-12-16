import { enableStaticRendering } from "mobx-react-lite";
enableStaticRendering(true);

import { ReactElement, useMemo, useRef } from "react";
import { InputWithFiltersComponent } from "@mendix/widget-plugin-filtering/controls";
import { InputStore } from "@mendix/widget-plugin-filtering/stores/input/InputStore";
import { parseStyle } from "@mendix/widget-plugin-platform/preview/parse-style";
import { TextsService } from "./services/Texts.service";
import { DatagridNumberFilterPreviewProps } from "../typings/DatagridNumberFilterProps";

const texts = new TextsService({ props: {} });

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
            placeholder={texts.placeholder}
            screenReaderButtonCaption={texts.screenReaderButtonCaption}
            screenReaderInputCaption={texts.screenReaderInputCaption}
            styles={parseStyle(props.style)}
        />
    );
}

export function preview(props: DatagridNumberFilterPreviewProps): ReactElement {
    return <Preview {...props} />;
}
