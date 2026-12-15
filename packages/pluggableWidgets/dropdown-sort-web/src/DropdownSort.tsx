import { observer } from "mobx-react-lite";
import { ReactElement } from "react";
import { useConst } from "@mendix/widget-plugin-mobx-kit/react/useConst";
import { generateUUID } from "@mendix/widget-plugin-platform/framework/generate-uuid";
import { withLinkedSortStore } from "@mendix/widget-plugin-sorting/react/hocs/withLinkedSortStore";
import { withSortAPI } from "@mendix/widget-plugin-sorting/react/hocs/withSortAPI";
import { useSortSelect } from "@mendix/widget-plugin-sorting/react/useSortSelect";
import { BasicSortStore } from "@mendix/widget-plugin-sorting/types/store";
import { DropdownSortContainerProps } from "../typings/DropdownSortProps";
import { SortComponent } from "./components/SortComponent";
import { useTextsService } from "./services/useTextsService";

function Container(props: DropdownSortContainerProps & { sortStore: BasicSortStore }): ReactElement {
    const id = useConst(() => `DropdownSort${generateUUID()}`);
    const texts = useTextsService(props);

    const sortProps = useSortSelect({ texts, sortStore: props.sortStore });

    return (
        <SortComponent
            className={props.class}
            placeholder={texts.emptyOptionCaption}
            id={id}
            screenReaderButtonCaption={texts.screenReaderButtonCaption}
            screenReaderInputCaption={texts.screenReaderInputCaption}
            styles={props.style}
            tabIndex={props.tabIndex}
            {...sortProps}
        />
    );
}

export const DropdownSort = withSortAPI(withLinkedSortStore(observer(Container)));
