import { companies, companiesIn, Demo, dynamicLine, regionColors, staticLine } from "../../bubbleChart";

export default {
    "Default colors": () => (
        <Demo
            hint="Without a marker color expression the chart library colors each line with the next color of its palette."
            lines={() => [staticLine("Europe", companiesIn("Europe")), staticLine("Asia", companiesIn("Asia"))]}
        />
    ),
    "One color for a line": () => (
        <Demo
            hint="The marker color is an expression, here a fixed color. Every bubble of the line gets it."
            lines={() => [staticLine("Europe", companiesIn("Europe"), { color: "#16aa16" })]}
            patch={{ showLegend: false }}
        />
    ),
    "One color for the whole line": () => (
        <Demo
            hint="The marker color expression gives one color for the whole line, taken from the first object of the list, not a color for each bubble. This expression says red when the margin is under 12 percent. The first company, Atlas, has 12, so all bubbles are green, even Cirrus, Fuji and Jade, which are under 12."
            lines={() => [
                staticLine("Companies", companies, { color: row => (row.margin < 12 ? "#d9302c" : "#16aa16") })
            ]}
            patch={{ showLegend: false }}
        />
    ),
    "Another first object": () => (
        <Demo
            hint="The same expression and the same companies, with Jade (margin 8) first in the list. Now the first object is red, so every bubble is red. To get different colors, use one line for each color."
            lines={() => [
                staticLine("Companies", [...companies].reverse(), {
                    color: row => (row.margin < 12 ? "#d9302c" : "#16aa16")
                })
            ]}
            patch={{ showLegend: false }}
        />
    ),
    "Dynamic line, color by group": () => (
        <Demo
            hint="For a dynamic line the expression also runs for each object, so the color can come from the group. Here Europe is blue and Asia is orange."
            lines={() => [dynamicLine(companies, { color: row => regionColors[row.region] })]}
        />
    )
};
