import { ValueStatus } from "mendix";
import { ReactElement } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { ComboboxContainerProps } from "../../../typings/ComboboxProps";
import { Field } from "../../Field";
import { ComboboxSetup, useCombobox } from "../../useCombobox";

function State({
    hint,
    overrides = {},
    setup = {}
}: {
    hint: string;
    overrides?: Partial<ComboboxContainerProps>;
    setup?: ComboboxSetup;
}): ReactElement {
    const props = useCombobox({ lazyLoading: false, ...overrides }, setup);
    return <Field label="Country" hint={hint} props={props} />;
}

export default {
    "Read-only, as text": () => (
        <State
            hint="The value is plain text, as in a read-only form."
            overrides={{ readOnlyStyle: "text" }}
            setup={{ selected: ["NL"], readOnly: true }}
        />
    ),
    "Read-only, bordered": () => (
        <State
            hint="The field keeps its border, but can't be changed."
            overrides={{ readOnlyStyle: "bordered" }}
            setup={{ selected: ["NL"], readOnly: true }}
        />
    ),
    "Never editable": () => (
        <State
            hint="For a database list that stores no value, a setting makes the field read-only."
            overrides={{ source: "database", customEditability: "never", readOnlyStyle: "bordered" }}
            setup={{ selected: ["NL"] }}
        />
    ),
    "Validation message": () => (
        <State
            hint="The message comes from the validation of the attribute."
            setup={{ validation: "Choose a country." }}
        />
    ),
    "Required for screen readers": () => (
        <State
            hint="A screen reader announces the field as required. The widget draws nothing extra."
            overrides={{ ariaRequired: dynamic.available(true) }}
        />
    ),
    "Loading, spinner": () => (
        <State
            hint="The data source is still loading its first items."
            overrides={{ source: "database", lazyLoading: true, loadingType: "spinner" }}
            setup={{ status: ValueStatus.Loading }}
        />
    ),
    "Loading, skeleton": () => (
        <State
            hint="The same wait, shown as a skeleton."
            overrides={{ source: "database", lazyLoading: true, loadingType: "skeleton" }}
            setup={{ status: ValueStatus.Loading }}
        />
    )
};
