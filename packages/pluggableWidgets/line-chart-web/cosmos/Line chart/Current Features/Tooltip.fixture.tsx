import { HoverOnLoad } from "../../hover";
import { Demo, describe, readings, readingsOf, staticLine } from "../../lineChart";

export default {
    "No tooltip text": () => (
        <Demo
            hint="Without a tooltip text the chart shows no tooltip at all: pointing at a point shows nothing."
            lines={() => [staticLine("North", readingsOf("North"), { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false }}
        />
    ),
    "Tooltip text from an expression": () => (
        <HoverOnLoad>
            <Demo
                hint="The tooltip text is an expression that runs for each object, and each point here is one object. The third point is open; point at the others to see theirs."
                lines={() => [
                    staticLine("North", readingsOf("North"), { lineStyle: "lineWithMarkers", tooltip: describe })
                ]}
                patch={{ showLegend: false }}
            />
        </HoverOnLoad>
    ),
    "Points that add up objects": () => (
        <HoverOnLoad>
            <Demo
                hint="When a point adds up several objects (here the two regions of a month), its tooltip shows the summed value (71 for March), not the text, even though the series has a tooltip text."
                lines={() => [
                    staticLine("All sales", readings, {
                        lineStyle: "lineWithMarkers",
                        aggregation: "sum",
                        x: "text",
                        tooltip: describe
                    })
                ]}
                patch={{ showLegend: false }}
            />
        </HoverOnLoad>
    )
};
