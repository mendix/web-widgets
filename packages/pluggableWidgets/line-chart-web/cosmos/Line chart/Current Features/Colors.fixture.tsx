import { Demo, dynamicLine, readings, readingsOf, staticLine } from "../../lineChart";

export default {
    "Default colors": () => (
        <Demo
            hint="Without a line color the chart uses its own default colors, one per series (blue, then orange)."
            lines={() => [staticLine("North", readingsOf("North")), staticLine("South", readingsOf("South"))]}
        />
    ),
    "Line color per series": () => (
        <Demo
            hint="The line color is an expression. The North is green and the South is purple."
            lines={() => [
                staticLine("North", readingsOf("North"), { lineColor: "#16aa16" }),
                staticLine("South", readingsOf("South"), { lineColor: "#8a3ffc" })
            ]}
        />
    ),
    "Marker color": () => (
        <Demo
            hint="With Line with markers the marker color is its own expression. Here the lines are blue and their dots are red."
            lines={() => [
                staticLine("North", readingsOf("North"), {
                    lineStyle: "lineWithMarkers",
                    lineColor: "#264ae5",
                    markerColor: "#ea3337"
                })
            ]}
        />
    ),
    "Colors of a dynamic series": () => (
        <Demo
            hint="For a dynamic series the expression runs for the objects of each group: the North is blue and the South is orange."
            lines={() => [dynamicLine(readings, { colorByGroup: true, lineStyle: "lineWithMarkers" })]}
        />
    )
};
