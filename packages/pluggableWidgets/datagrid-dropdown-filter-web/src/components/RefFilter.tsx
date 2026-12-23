import { observer } from "mobx-react-lite";
import { ReactElement } from "react";
import { RefFilterContainer } from "@mendix/widget-plugin-dropdown-filter/containers/RefFilterContainer";
import { RefFilterProps } from "./typings";
import { DatagridDropdownFilterContainerProps } from "../../typings/DatagridDropdownFilterProps";
import { withAttrGuard } from "../hocs/withAttrGuard";
import { withLinkedRefStore } from "../hocs/withLinkedRefStore";
import { useTextsService } from "../texts/useTextsService";

const Connector = observer(function Connector(
    props: DatagridDropdownFilterContainerProps & RefFilterProps
): ReactElement {
    const texts = useTextsService(props);
    return (
        <RefFilterContainer
            {...props}
            ariaLabel={texts.ariaLabel}
            emptyOptionCaption={texts.emptyOptionCaption}
            emptySelectionCaption={texts.emptySelectionCaption}
            placeholder={texts.placeholder}
            clearSelectionButtonLabel={texts.clearSelectionButtonLabel}
            showOptionsButtonLabel={texts.showOptionsButtonLabel}
            currentFilterValuesLabel={texts.currentFilterValuesLabel}
            selectionNotAppliedCaption={texts.selectionNotAppliedCaption}
            multiselect={props.multiSelect}
            className={props.class}
            styles={props.style}
            defaultValue={props.defaultValue?.value}
            parentChannelName={props.parentChannelName}
        />
    );
});

export const RefFilter = withAttrGuard(withLinkedRefStore(Connector));
