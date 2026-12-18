import { Demo } from "../../Demo";

export default {
    "Inline formula": () => (
        <Demo
            hint="A formula between single dollar signs sits in the sentence. It is drawn with KaTeX."
            markdown="The result is $c = \pm\sqrt{a^2 + b^2}$ for a right triangle."
        />
    ),
    "Formula block": () => (
        <Demo
            hint="Double dollar signs draw a formula on its own line."
            markdown={"$$\\int_0^1 x^2 \\, dx = \\frac{1}{3}$$"}
        />
    ),
    "Subscript and superscript": () => (
        <Demo
            hint="Tildes make a subscript and carets make a superscript."
            markdown="Water is H~2~O, and the area of a square is a^2^."
        />
    ),
    "Typographic replacements": () => (
        <Demo
            hint="Straight quotes become curly quotes, and a few character groups are replaced."
            markdown={"\"Quoted\" and 'single' text -- with dashes --- and an ellipsis... (c) (r) (tm) +-5"}
        />
    )
};
