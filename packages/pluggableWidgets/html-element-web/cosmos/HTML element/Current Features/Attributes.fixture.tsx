import { Demo } from "../../Demo";

export default {
    "Title and data attributes": () => (
        <Demo
            showMarkup
            tagName="span"
            content="Hover for the title"
            attributes={[
                { name: "title", value: "Order 1042 is ready" },
                { name: "data-order-id", value: "1042" },
                { name: "aria-label", value: "Order 1042, ready to ship" }
            ]}
            hint="Each attribute has a name and a value. The value can be a title, a data attribute or an aria attribute."
        />
    ),
    "Value from a text template": () => (
        <Demo
            showMarkup
            tagName="span"
            content="Template value"
            attributes={[{ name: "data-status", value: "Status: shipped", type: "template" }]}
            hint="The value can be an expression or a text template. In the page the attribute is the same text."
        />
    ),
    Link: () => (
        <Demo
            showMarkup
            tagName="a"
            content="Open the Mendix documentation"
            attributes={[
                { name: "href", value: "https://docs.mendix.com/appstore/widgets/htmlelement/" },
                { name: "target", value: "_blank" },
                { name: "rel", value: "noopener noreferrer" }
            ]}
            hint="Attributes make an a element a real link: where it goes, where it opens and its rel."
        />
    ),
    Image: () => (
        <Demo
            showMarkup
            tagName="img"
            attributes={[
                {
                    name: "src",
                    value:
                        "data:image/svg+xml;utf8," +
                        encodeURIComponent(
                            '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><rect width="120" height="60" fill="#d6d8e0"/></svg>'
                        )
                },
                { name: "alt", value: "A grey rectangle" },
                { name: "width", value: "120" }
            ]}
            hint="An img element takes its picture, alternative text and size from attributes."
        />
    ),
    "No value": () => (
        <Demo
            showMarkup
            tagName="span"
            content="Empty attribute"
            attributes={[{ name: "data-empty", value: "" }]}
            hint="An attribute without a value is still written to the element, with an empty value."
        />
    )
};
