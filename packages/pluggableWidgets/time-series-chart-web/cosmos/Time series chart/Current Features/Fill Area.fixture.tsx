import { Demo, staticLine, visitsOf } from "../../timeSeries";

const web = visitsOf("Web", 30);
const app = visitsOf("App", 30);

export default {
    "No fill": () => (
        <Demo
            hint="With the fill off, each line is drawn alone."
            lines={() => [staticLine("Web", web), staticLine("App", app)]}
            patch={{ showRangeSlider: false }}
        />
    ),
    "Fill between two lines": () => (
        <Demo
            hint="Enable fill area on a line to color the space between that line and the line before it in the list."
            lines={() => [staticLine("App", app), staticLine("Web", web, { fill: true })]}
            patch={{ showRangeSlider: false }}
        />
    ),
    "Fill color": () => (
        <Demo
            hint="The fill color is a setting of the line. This fill is a light orange."
            lines={() => [
                staticLine("App", app),
                staticLine("Web", web, { fill: true, fillColor: "rgba(255, 138, 0, 0.35)", lineColor: "#ff8a00" })
            ]}
            patch={{ showRangeSlider: false }}
        />
    )
};
