import classNames from "classnames";
import { CSSProperties, ReactElement } from "react";
import { FilterFnList, FilterSelector } from "@mendix/widget-plugin-filtering/controls";
import { DatePicker, DatePickerProps } from "./DatePicker";
import { FilterTypeEnum } from "../helpers/base-types";

export interface FilterComponentProps extends DatePickerProps {
    id?: string;
    class: string;
    tabIndex?: number;
    style?: CSSProperties;
    placeholder?: string;
    screenReaderButtonCaption: string;
    filterFn?: FilterTypeEnum;
    filterFnList: FilterFnList<FilterTypeEnum>;
    onFilterChange: (fn: FilterTypeEnum) => void;
}

export type FilterComponent = typeof FilterComponent;

export function FilterComponent(props: FilterComponentProps): ReactElement {
    return (
        <div
            className={classNames("filter-container", props.class)}
            data-focusindex={props.tabIndex}
            style={props.style}
        >
            {props.adjustable && (
                <FilterSelector
                    ariaLabel={props.screenReaderButtonCaption}
                    value={props.filterFn ?? "equal"}
                    onSelect={props.onFilterChange}
                    options={props.filterFnList}
                />
            )}
            <DatePicker {...props} />
        </div>
    );
}
