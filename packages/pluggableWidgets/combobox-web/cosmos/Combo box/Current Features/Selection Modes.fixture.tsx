import { ReactElement } from "react";
import type { ComboboxContainerProps } from "../../../typings/ComboboxProps";
import { Field } from "../../Field";
import { useCombobox } from "../../useCombobox";

const trio = ["NL", "BR", "JP"];

function Multiple({
    label,
    hint,
    overrides = {}
}: {
    label: string;
    hint: string;
    overrides?: Partial<ComboboxContainerProps>;
}): ReactElement {
    const props = useCombobox(overrides, { multi: true, selected: trio });
    return <Field label={label} hint={hint} props={props} />;
}

function Single(): ReactElement {
    const props = useCombobox({}, { selected: ["NL"] });
    return <Field label="Country" hint="A reference: one value. Picking another replaces it." props={props} />;
}

export default {
    Single,
    "Multiple, as text": () => (
        <Multiple label="Countries" hint="A reference set: the chosen values are listed as text." />
    ),
    "Multiple, as boxes": () => (
        <Multiple
            label="Countries"
            hint="Each chosen value is a box that can be removed on its own."
            overrides={{ selectedItemsStyle: "boxes" }}
        />
    ),
    "Multiple, sorted by caption": () => (
        <Multiple
            label="Countries"
            hint="The chosen values are sorted by caption, not in the order they were picked."
            overrides={{ selectedItemsStyle: "boxes", selectedItemsSorting: "caption" }}
        />
    ),
    "Multiple, click an option": () => (
        <Multiple
            label="Countries"
            hint="The options toggle when clicked, without checkboxes."
            overrides={{ selectionMethod: "rowclick" }}
        />
    ),
    "Multiple, with Select all": () => (
        <Multiple
            label="Countries"
            hint="A button in the menu selects every option."
            overrides={{ selectAllButton: true }}
        />
    ),
    "Multiple, from the database": () => (
        <Multiple
            label="Countries"
            hint="A database list whose selection is bound to the widget's multiple selection."
            overrides={{ source: "database", selectedItemsStyle: "boxes" }}
        />
    )
};
