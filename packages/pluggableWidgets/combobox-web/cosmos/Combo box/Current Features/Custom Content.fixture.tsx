import { ReactElement } from "react";
import type { ComboboxContainerProps } from "../../../typings/ComboboxProps";
import { Field } from "../../Field";
import { useCombobox } from "../../useCombobox";

function Content({
    hint,
    overrides,
    multi = false
}: {
    hint: string;
    overrides: Partial<ComboboxContainerProps>;
    multi?: boolean;
}): ReactElement {
    const props = useCombobox({ lazyLoading: false, ...overrides }, { selected: ["NL"], multi, language: "en" });
    return <Field label="Country" hint={hint} props={props} />;
}

export default {
    "In the value and the options": () => (
        <Content
            hint="The developer designs the content with widgets, and the widget shows it in the field and in the menu."
            overrides={{ optionsSourceAssociationCustomContentType: "yes" }}
        />
    ),
    "In the options only": () => (
        <Content
            hint="The menu shows the custom content, and the field keeps a plain caption."
            overrides={{ optionsSourceAssociationCustomContentType: "listItem" }}
        />
    ),
    "Multiple selection": () => (
        <Content
            hint="With custom content the chosen items show it as well."
            overrides={{ optionsSourceAssociationCustomContentType: "yes" }}
            multi
        />
    ),
    Database: () => (
        <Content
            hint="A database list takes custom content in the same way."
            overrides={{ source: "database", optionsSourceDatabaseCustomContentType: "yes" }}
        />
    ),
    "Static values": () => (
        <Content
            hint="Each static value has its own content."
            overrides={{ source: "static", staticDataSourceCustomContentType: "yes" }}
        />
    ),
    "Menu footer": () => (
        <Content hint="Content under the options, for a count, a link or a button." overrides={{ showFooter: true }} />
    )
};
