import { ReactElement } from "react";
import { parseStyle } from "@mendix/widget-plugin-platform/preview/parse-style";
import { withSortAPI } from "@mendix/widget-plugin-sorting/react/hocs/withSortAPI";
import { DropdownSortPreviewProps } from "../typings/DropdownSortProps";
import { SortComponent } from "./components/SortComponent";
import { TextsService } from "./services/Texts.service";

const DropdownPreview = withSortAPI(SortComponent);

const texts = new TextsService({ props: {} });

export function preview(props: DropdownSortPreviewProps): ReactElement {
    return (
        <DropdownPreview
            value={null}
            direction="asc"
            className={props.className}
            placeholder={texts.emptyOptionCaption}
            options={[{ caption: "optionCaption", value: "option" }]}
            screenReaderButtonCaption={texts.screenReaderButtonCaption}
            screenReaderInputCaption={texts.screenReaderInputCaption}
            styles={parseStyle(props.style)}
            isPreview
        />
    );
}
