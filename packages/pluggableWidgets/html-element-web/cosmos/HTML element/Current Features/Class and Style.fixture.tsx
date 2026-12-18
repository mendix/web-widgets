import { Demo } from "../../Demo";

export default {
    "Class property": () => (
        <Demo
            showMarkup
            className="label label-info"
            content="Styled with Atlas classes"
            tagName="span"
            hint="The Class property adds Atlas classes to the element. The widget always keeps its own class widget-html-element."
        />
    ),
    "Style property": () => (
        <Demo
            showMarkup
            style={{ color: "rgb(37, 37, 67)", fontWeight: 700, letterSpacing: "0.04em" }}
            content="Styled with the Style property"
            tagName="p"
            hint="The Style property adds inline styles to the element."
        />
    ),
    "Class attribute": () => (
        <Demo
            showMarkup
            className="label label-info"
            attributes={[{ name: "class", value: "label-lg" }]}
            content="Both classes"
            tagName="span"
            hint="A class attribute is added to the Class property, so the element has both."
        />
    ),
    "Style attribute": () => (
        <Demo
            showMarkup
            style={{ color: "rgb(37, 37, 67)", fontWeight: 700 }}
            attributes={[{ name: "style", value: "color: rgb(190, 40, 40); text-decoration: underline;" }]}
            content="The attribute wins"
            tagName="p"
            hint="A style attribute is merged with the Style property. For the same property, here the colour, the attribute wins."
        />
    )
};
