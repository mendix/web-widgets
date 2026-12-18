import { Demo } from "../../Demo";

const picture =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="#d6d8e0"/><text x="80" y="52" font-size="16" text-anchor="middle" fill="#252543">Sample</text></svg>'
    );

export default {
    Heading: () => (
        <Demo
            showMarkup
            tagName="h2"
            content="Orders"
            hint="The tag name sets which element the widget draws. Here a level two heading."
        />
    ),
    Paragraph: () => (
        <Demo
            showMarkup
            tagName="p"
            content="A paragraph of text drawn as a p element."
            hint="A p element holds the text of the container."
        />
    ),
    Span: () => (
        <Demo showMarkup tagName="span" content="Inline text" hint="A span stays inline, like text in a sentence." />
    ),
    Link: () => (
        <Demo
            showMarkup
            tagName="a"
            content="Read the documentation"
            attributes={[{ name: "href", value: "https://docs.mendix.com/appstore/widgets/htmlelement/" }]}
            hint="An a element with an href attribute is a link."
        />
    ),
    List: () => (
        <Demo
            showMarkup
            tagName="ul"
            content={
                <>
                    <li>First item</li>
                    <li>Second item</li>
                    <li>Third item</li>
                </>
            }
            hint="A ul element with li items in the container."
        />
    ),
    "Image (no content)": () => (
        <Demo
            showMarkup
            tagName="img"
            attributes={[
                { name: "src", value: picture },
                { name: "alt", value: "A sample picture" }
            ]}
            hint="An img element cannot have content. The source comes from the src attribute."
        />
    ),
    "Custom tag": () => (
        <Demo
            showMarkup
            tagName="__customTag__"
            tagNameCustom="section"
            content="Drawn as a section element, because the tag name is typed in the Custom tag property."
            hint="Use custom name lets a developer type any tag, such as section or article."
        />
    )
};
