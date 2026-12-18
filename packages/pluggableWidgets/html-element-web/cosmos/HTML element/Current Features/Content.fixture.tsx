import { Demo } from "../../Demo";
import { Row } from "../../useHtmlElement";

const card = (row: Row): string => `<strong>${row.title}</strong> ${row.note}`;

export default {
    "Widgets in the container": () => (
        <Demo
            showMarkup
            content={
                <>
                    <h4>Order 1042</h4>
                    <p>Packed and ready to ship.</p>
                    <button type="button" className="btn btn-primary">
                        Track order
                    </button>
                </>
            }
            hint="In container mode a developer drops widgets into the element: a heading, text and a button here."
        />
    ),
    "HTML text": () => (
        <Demo
            showMarkup
            mode="innerHTML"
            html="<p><strong>Bold</strong> and <em>italic</em> text.</p><ul><li>One</li><li>Two</li></ul>"
            hint="In HTML mode the text is written as HTML into the element, so the tags work and are not shown as text."
        />
    ),
    "One element for each object, with widgets": () => (
        <Demo
            showMarkup
            repeat
            className="he-card"
            rowContent={row => (
                <>
                    <strong>{row.title}</strong> {row.note}
                </>
            )}
            hint="With Repeat element on, the widget draws one element for each object of the data source, with its own widgets."
        />
    ),
    "One element for each object, with HTML": () => (
        <Demo
            showMarkup
            repeat
            mode="innerHTML"
            rowHtml={card}
            className="he-card"
            hint="Repeating also works in HTML mode: the HTML is a text template that can use each object's values."
        />
    ),
    "No content": () => (
        <Demo showMarkup hint="With nothing in the container the element is drawn empty, as a plain div." />
    )
};
