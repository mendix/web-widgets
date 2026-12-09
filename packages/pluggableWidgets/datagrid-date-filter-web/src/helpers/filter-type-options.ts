import { FilterFnList, filterTypeOptions, FilterTypeTextKey } from "@mendix/widget-plugin-filtering/controls";
import { FilterTypeEnum } from "./base-types";

const FILTER_TYPES: readonly FilterTypeEnum[] = [
    "between",
    "greater",
    "greaterEqual",
    "equal",
    "notEqual",
    "smaller",
    "smallerEqual",
    "empty",
    "notEmpty"
];

export function dateFilterTypeOptions(
    translate: (key: FilterTypeTextKey<FilterTypeEnum>) => string
): FilterFnList<FilterTypeEnum> {
    return filterTypeOptions(FILTER_TYPES, translate);
}
