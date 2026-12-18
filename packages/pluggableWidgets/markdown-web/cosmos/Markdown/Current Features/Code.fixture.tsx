import { Demo } from "../../Demo";

export default {
    "Inline code": () => (
        <Demo hint="Backticks mark code inside a sentence." markdown="Run `pnpm install` and then `pnpm start`." />
    ),
    "Fenced block": () => (
        <Demo
            hint="Three backticks open and close a block, and the line breaks stay."
            markdown={["```", "if (ready) {", "    start();", "}", "```"].join("\n")}
        />
    ),
    "Fenced block with a language": () => (
        <Demo
            hint="A language name after the backticks is kept as a class on the block. The widget does not color the code."
            markdown={["```js", "const total = prices.reduce((sum, p) => sum + p, 0);", "```"].join("\n")}
        />
    ),
    "Indented block": () => (
        <Demo
            hint="Four spaces at the start of every line also make a code block."
            markdown={["Example:", "", "    line one", "    line two"].join("\n")}
        />
    )
};
