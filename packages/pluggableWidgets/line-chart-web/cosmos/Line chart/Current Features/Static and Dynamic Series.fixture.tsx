import { Demo, dynamicLine, readings, readingsOf, staticLine } from "../../lineChart";

export default {
    "Static series": () => (
        <Demo
            hint="Each series has its own list of objects and its own name. Use it when you know the lines up front, for example one per region."
            lines={() => [staticLine("North", readingsOf("North")), staticLine("South", readingsOf("South"))]}
        />
    ),
    "Dynamic series, grouped by region": () => (
        <Demo
            hint="One list of objects, and the widget makes a line for each value of the group-by attribute (the region here). The name comes from an expression."
            lines={() => [dynamicLine(readings)]}
        />
    ),
    "Two kinds together": () => (
        <Demo
            hint="A chart can have more than one series setting: a static line for the North beside a dynamic series that holds only the South."
            lines={() => [staticLine("North", readingsOf("North")), dynamicLine(readingsOf("South"))]}
        />
    )
};
