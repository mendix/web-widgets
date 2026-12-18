import { ReactElement, useMemo } from "react";
import type { DefaultFilterEnum } from "../../../typings/DatagridTextFilterProps";
import { FilterGrid, textFilter } from "../../useTextFilter";

const types: Array<{ caption: string; type: DefaultFilterEnum; text?: string; note: string }> = [
    { caption: "Contains", type: "contains", text: "an", note: "Names that contain the text anywhere." },
    { caption: "Starts with", type: "startsWith", text: "Ana", note: "Names that begin with the text." },
    { caption: "Ends with", type: "endsWith", text: "sen", note: "Names that end with the text." },
    { caption: "Equal", type: "equal", text: "Ana Rossi", note: "Names that are exactly the text." },
    { caption: "Not equal", type: "notEqual", text: "Ana Rossi", note: "Every name except the text." },
    { caption: "Greater than", type: "greater", text: "Hugo", note: "Names that sort after the text." },
    { caption: "Greater than or equal", type: "greaterEqual", text: "Hugo", note: "The text, and names after it." },
    { caption: "Smaller than", type: "smaller", text: "Bruno", note: "Names that sort before the text." },
    { caption: "Smaller than or equal", type: "smallerEqual", text: "Bruno", note: "The text, and names before it." },
    { caption: "Empty", type: "empty", note: "Rows where the attribute has no value. No text is needed." },
    { caption: "Not empty", type: "notEmpty", note: "Rows where the attribute has a value. No text is needed." }
];

function Comparison({ type, text, note }: { type: DefaultFilterEnum; text?: string; note: string }): ReactElement {
    const filter = useMemo(() => textFilter({ defaultFilter: type, defaultValue: text, delay: 100 }), [type, text]);
    return (
        <>
            <p className="proto-idea">
                <strong>Default filter: {types.find(entry => entry.type === type)?.caption}.</strong> {note} The user
                can pick another comparison from the menu next to the text.
            </p>
            <FilterGrid key={type} filter={filter} />
        </>
    );
}

export default Object.fromEntries(types.map(({ caption, ...rest }) => [caption, () => <Comparison {...rest} />]));
