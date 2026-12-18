import { Demo, dynamicLine, staticLine, visits, visitsOf } from "../../timeSeries";

export default {
    "One static line": () => (
        <Demo
            hint="A static line has its own data source: one point per object, at the date of the object, with the value of the object."
            lines={() => [staticLine("Web", visitsOf("Web"))]}
            patch={{ showLegend: false }}
        />
    ),
    "Two static lines": () => (
        <Demo
            hint="Each line of the widget is its own series, with its own data source. Here the Web and the App visits have a line each."
            lines={() => [staticLine("Web", visitsOf("Web")), staticLine("App", visitsOf("App"))]}
        />
    ),
    "Dynamic series": () => (
        <Demo
            hint="A dynamic series has one data source for all lines: the widget makes a line for each value of the group-by attribute, here the channel of the visit."
            lines={() => [dynamicLine(visits)]}
        />
    )
};
