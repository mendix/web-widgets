import { Demo } from "../../Demo";

export default {
    "Attributes for each object": () => (
        <Demo
            showMarkup
            repeat
            tagName="a"
            className="he-card"
            attributes={[
                { name: "href", value: row => row.url },
                { name: "title", value: row => row.note, type: "template" },
                { name: "data-id", value: row => row.id }
            ]}
            rowContent={row => row.title}
            hint="The attribute values come from each object: here its address, a note as the title and its id."
        />
    ),
    "Actions for each object": () => (
        <Demo
            showLog
            showMarkup
            repeat
            className="he-card"
            events={[{ name: "onClick", preventDefault: true }]}
            rowContent={row => `${row.title}: ${row.note}`}
            hint="Each element runs the action with its own object. Click the second one and the log names that object."
        />
    ),
    "Elements as list items": () => (
        <Demo
            showMarkup
            repeat
            tagName="li"
            rowContent={row => row.title}
            hint="Repeating an li element draws a list item for each object."
        />
    )
};
