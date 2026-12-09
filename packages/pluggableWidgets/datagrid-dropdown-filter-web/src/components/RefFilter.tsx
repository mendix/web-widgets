import { ReactElement } from "react";
import { RefFilterContainer } from "@mendix/widget-plugin-dropdown-filter/containers/RefFilterContainer";
import { RefFilterProps } from "./typings";
import { DatagridDropdownFilterContainerProps } from "../../typings/DatagridDropdownFilterProps";
import { withAttrGuard } from "../hocs/withAttrGuard";
import { withLinkedRefStore } from "../hocs/withLinkedRefStore";
import { dropdownFilterTexts } from "../texts/dropdownFilterTexts";

function Connector(props: DatagridDropdownFilterContainerProps & RefFilterProps): ReactElement {
    return (
        <RefFilterContainer
            {...props}
            {...dropdownFilterTexts(props.texts)}
            multiselect={props.multiSelect}
            className={props.class}
            styles={props.style}
            defaultValue={props.defaultValue?.value}
            parentChannelName={props.parentChannelName}
        />
    );
}

export const RefFilter = withAttrGuard(withLinkedRefStore(Connector));
