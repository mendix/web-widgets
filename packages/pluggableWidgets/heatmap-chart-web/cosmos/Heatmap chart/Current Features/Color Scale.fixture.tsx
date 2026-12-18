import type { HeatMapContainerProps } from "../../../typings/HeatMapProps";
import { chartProps, Demo, tickets } from "../../heatmap";

const scale = (scaleColors: HeatMapContainerProps["scaleColors"]) => () =>
    chartProps(tickets, { sorted: true }, { showScale: true, scaleColors });

export default {
    "Default colors": () => (
        <Demo
            hint="With no colors the widget uses its own scale: dark blue for the lowest value, light blue in the middle and green for the highest."
            props={scale([])}
        />
    ),
    "Two colors": () => (
        <Demo
            hint="Two colors at 0% and 100%: white for the lowest value and blue for the highest, with a gradient between."
            props={scale([
                { valuePercentage: 0, colour: "#ffffff" },
                { valuePercentage: 100, colour: "#264ae5" }
            ])}
        />
    ),
    "Three colors": () => (
        <Demo
            hint="Three colors at 0%, 50% and 100%: green, yellow and red."
            props={scale([
                { valuePercentage: 0, colour: "#16aa16" },
                { valuePercentage: 50, colour: "#f5d90a" },
                { valuePercentage: 100, colour: "#ea3337" }
            ])}
        />
    ),
    "Uneven percentages": () => (
        <Demo
            hint="The percentages do not have to be even: white at 0%, orange at 20% and purple at 100%, so most of the range is shades of purple."
            props={scale([
                { valuePercentage: 0, colour: "#ffffff" },
                { valuePercentage: 20, colour: "#ff8a00" },
                { valuePercentage: 100, colour: "#8a3ffc" }
            ])}
        />
    ),
    "One color is not a scale": () => (
        <Demo
            hint="A scale needs at least two colors. With a single color in the list the widget falls back to its default scale."
            props={scale([{ valuePercentage: 0, colour: "#ea3337" }])}
        />
    )
};
