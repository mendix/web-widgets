import { companies, companiesIn, Demo, dynamicLine, staticLine } from "../../bubbleChart";

export default {
    "One static line": () => (
        <Demo
            hint="A static line has its own list of objects and a name. All ten companies are one line, so all bubbles share a color."
            lines={() => [staticLine("Companies", companies)]}
        />
    ),
    "Two static lines": () => (
        <Demo
            hint="Each static line has its own data source and its own name, so each gets its own color and legend entry. The order matters: the first line is drawn lowest and later lines on top. Each line scales its bubbles to its own biggest one, so sizes are not comparable between lines: Cirrus (520 employees) and Jade (600) are both 23 pixels wide."
            lines={() => [staticLine("Europe", companiesIn("Europe")), staticLine("Asia", companiesIn("Asia"))]}
        />
    ),
    "One dynamic line": () => (
        <Demo
            hint="A dynamic line has one list that the widget splits into lines by the Group by attribute. Here the region is the group, so the widget makes a line for Europe and one for Asia, and takes the names from an expression. Widget behaviour: every group is drawn with the sizes of the first objects in the whole list. The Asia bubbles here have the same sizes as the five Europe ones, not their own 430, 180, 310, 120 and 600 employees."
            lines={() => [dynamicLine(companies)]}
        />
    )
};
