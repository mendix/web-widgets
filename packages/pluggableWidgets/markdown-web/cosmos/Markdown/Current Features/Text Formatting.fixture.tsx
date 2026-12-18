import { Demo } from "../../Demo";

export default {
    Headings: () => (
        <Demo
            hint="Six heading levels with # signs. A line followed by === or --- also makes a heading."
            markdown={[
                "# Heading 1",
                "## Heading 2",
                "### Heading 3",
                "#### Heading 4",
                "##### Heading 5",
                "###### Heading 6",
                "",
                "Underlined heading",
                "=================="
            ].join("\n")}
        />
    ),
    Emphasis: () => (
        <Demo
            hint="Italic, bold and strikethrough, and both together."
            markdown="Plain, *italic*, _also italic_, **bold**, __also bold__, ***bold and italic*** and ~~struck through~~."
        />
    ),
    Lists: () => (
        <Demo
            hint="Bulleted, numbered and nested lists."
            markdown={[
                "- Apples",
                "- Pears",
                "  - Conference",
                "  - Williams",
                "- Plums",
                "",
                "1. Wash",
                "2. Peel",
                "3. Slice"
            ].join("\n")}
        />
    ),
    Blockquotes: () => (
        <Demo
            hint="A quote starts with >, and a second > nests a quote inside it."
            markdown={["> The best way to predict the future is to build it.", ">", "> > Nested quote."].join("\n")}
        />
    ),
    "Line breaks and rules": () => (
        <Demo
            hint="A single line break is joined into one paragraph. Two spaces at the end of a line, or an empty line, break it. Three dashes draw a rule."
            markdown={[
                "First line, joined",
                "with the next line.",
                "",
                "Hard break after two spaces  ",
                "starts a new line.",
                "",
                "---",
                "",
                "Text after the rule."
            ].join("\n")}
        />
    )
};
