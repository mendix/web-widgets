import { AllFunctions } from "@mendix/filter-commons/typings/FilterFunctions";
import { FilterFnList } from "../input/typings";

const filterTypeTextKeys = {
    between: "filterTypeBetween",
    contains: "filterTypeContains",
    startsWith: "filterTypeStartsWith",
    endsWith: "filterTypeEndsWith",
    greater: "filterTypeGreaterThan",
    greaterEqual: "filterTypeGreaterThanOrEqual",
    equal: "filterTypeEqual",
    notEqual: "filterTypeNotEqual",
    smaller: "filterTypeSmallerThan",
    smallerEqual: "filterTypeSmallerThanOrEqual",
    empty: "filterTypeEmpty",
    notEmpty: "filterTypeNotEmpty"
} as const satisfies Record<AllFunctions, string>;

/** System text key that labels filter type `Fn` in the filter type selector. */
export type FilterTypeTextKey<Fn extends AllFunctions> = (typeof filterTypeTextKeys)[Fn];

/**
 * Builds the options of the filter type selector, in the order of `filterTypes`.
 * Each widget declares the `filterType*` system texts it needs in its XML, and `translate` reads them.
 */
export function filterTypeOptions<Fn extends AllFunctions>(
    filterTypes: readonly Fn[],
    translate: (key: FilterTypeTextKey<Fn>) => string
): FilterFnList<Fn> {
    return filterTypes.map(value => ({ value, label: translate(filterTypeTextKeys[value]) }));
}
