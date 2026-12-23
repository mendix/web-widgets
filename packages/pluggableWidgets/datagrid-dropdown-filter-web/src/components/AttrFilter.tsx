import { observer } from "mobx-react-lite";
import { ReactElement } from "react";
import { EnumFilterContainer } from "@mendix/widget-plugin-dropdown-filter/containers/EnumFilterContainer";
import { withFilterAPI } from "@mendix/widget-plugin-filtering/helpers/withFilterAPI";
import { EnumFilterProps } from "./typings";
import { DatagridDropdownFilterContainerProps } from "../../typings/DatagridDropdownFilterProps";
import { withAttrGuard } from "../hocs/withAttrGuard";
import { withLinkedEnumStore } from "../hocs/withLinkedEnumStore";
import { withParentProvidedEnumStore } from "../hocs/withParentProvidedEnumStore";
import { useTextsService } from "../texts/useTextsService";

export function AttrFilter(props: DatagridDropdownFilterContainerProps): ReactElement {
    if (props.attrChoice === "auto") {
        return <AutoAttrFilter {...props} />;
    }

    return <LinkedAttrFilter {...props} />;
}

const Connector = observer(function Connector(
    props: DatagridDropdownFilterContainerProps & EnumFilterProps
): ReactElement {
    const texts = useTextsService(props);
    return (
        <EnumFilterContainer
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

const AutoAttrFilter = withParentProvidedEnumStore(Connector);

const LinkedAttrFilter = withAttrGuard(withFilterAPI(withLinkedEnumStore(Connector)));
