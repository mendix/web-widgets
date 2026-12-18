import { Demo } from "../../Demo";

const picture =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><rect width="120" height="60" fill="#d6d8e0"/></svg>'
    );

export default {
    "Plain element": () => (
        <Demo
            showMarkup
            className="he-card"
            content="A div has no tab stop"
            events={[{ name: "onClick" }]}
            hint="An element with only a click event is not reached with Tab, so a keyboard user cannot use it."
        />
    ),
    "Span as a button": () => (
        <Demo
            showLog
            tagName="span"
            className="he-card"
            content="Save"
            attributes={[
                { name: "role", value: "button" },
                { name: "tabindex", value: "0" },
                { name: "aria-label", value: "Save the order" }
            ]}
            events={[{ name: "onKeyDown" }]}
            hint="With role button, tabindex 0 and a key event, Tab reaches the element and it announces itself as a button called 'Save the order'."
        />
    ),
    Link: () => (
        <Demo
            showMarkup
            tagName="a"
            content="Documentation"
            attributes={[{ name: "href", value: "https://docs.mendix.com/appstore/widgets/htmlelement/" }]}
            hint="An a element with an href is a link, and Tab reaches it."
        />
    ),
    Heading: () => (
        <Demo
            showMarkup
            tagName="h3"
            content="Order summary"
            hint="A heading element gives screen reader users a landmark to jump to. The tag sets the level, here level three."
        />
    ),
    "Image with alternative text": () => (
        <Demo
            showMarkup
            tagName="img"
            attributes={[
                { name: "src", value: picture },
                { name: "alt", value: "A grey rectangle" }
            ]}
            hint="The alt attribute is what a screen reader reads for the image."
        />
    )
};
