import { Demo } from "../../Demo";

const narrow = 320;

export default {
    "Long paragraph": () => (
        <Demo
            showSource={false}
            width={narrow}
            hint={`The widget fills the width it is given (here ${narrow} pixels), and the text wraps.`}
            markdown="Markdown viewers are used for help texts, release notes and descriptions that people write once and many people read. The text wraps inside the width of the container, whatever its length, and the page grows downward."
        />
    ),
    "Long word": () => (
        <Demo
            showSource={false}
            width={narrow}
            hint={`A word that is longer than the container (${narrow} pixels) is not broken. It runs past the edge of the container.`}
            markdown="Reference: ThisIsAVeryLongIdentifierWithoutAnySpacesThatIsWiderThanTheBox_0123456789_0123456789_0123456789"
        />
    ),
    "Wide table": () => (
        <Demo
            showSource={false}
            width={narrow}
            hint={`A table with many columns in a container of ${narrow} pixels keeps its width and runs past the edge of the container. The widget adds no scrollbar.`}
            markdown={[
                "| One | Two | Three | Four | Five | Six | Seven | Eight |",
                "| --- | --- | --- | --- | --- | --- | --- | --- |",
                "| alpha | bravo | charlie | delta | echo | foxtrot | golf | hotel |"
            ].join("\n")}
        />
    ),
    "Long code line": () => (
        <Demo
            showSource={false}
            width={narrow}
            hint={`A line of code that is longer than the container (${narrow} pixels) wraps onto several lines inside the code block.`}
            markdown={[
                "```",
                "const message = 'This is a long line of code that does not fit in a narrow container at all';",
                "```"
            ].join("\n")}
        />
    )
};
