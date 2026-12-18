import { ReactElement } from "react";
import { Field } from "../../Field";
import { useCombobox } from "../../useCombobox";

function Association(): ReactElement {
    const props = useCombobox({}, { selected: ["NL"] });
    return <Field label="Country" hint="An association: the value is a Country object." props={props} />;
}

function Enumeration(): ReactElement {
    const props = useCombobox({ optionsSourceType: "enumeration" }, { priority: "high" });
    return (
        <Field label="Priority" hint="An enumeration: the options are its values, with their captions." props={props} />
    );
}

function BooleanSource(): ReactElement {
    const props = useCombobox({ optionsSourceType: "boolean" }, { active: true });
    return (
        <Field label="Active" hint="A Boolean: the options are Yes and No, and it can't be cleared." props={props} />
    );
}

function StaticValues(): ReactElement {
    const props = useCombobox({ source: "static" }, { language: "nl" });
    return (
        <Field
            label="Language"
            hint="Fixed values the developer lists in the widget. The attribute gets the value of the chosen one."
            props={props}
        />
    );
}

function Database(): ReactElement {
    const props = useCombobox({ source: "database" }, { selected: ["FR"] });
    return (
        <Field
            label="Country code"
            hint="A list from the database. The code of the chosen country is stored in a text attribute."
            props={props}
        />
    );
}

export default {
    Association,
    Enumeration,
    Boolean: BooleanSource,
    "Static values": StaticValues,
    Database
};
