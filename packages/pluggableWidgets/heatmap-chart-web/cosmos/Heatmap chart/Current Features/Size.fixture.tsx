import { chartProps, Demo, tickets } from "../../heatmap";

export default {
    "Height in pixels": () => (
        <Demo
            hint="Height unit pixels with a height of 240: the chart is 240 pixels high, whatever its width."
            props={() => chartProps(tickets, { sorted: true }, { heightUnit: "pixels", height: 240 })}
        />
    ),
    "Height as percentage of the width": () => (
        <Demo
            hint="Height unit percentage of width with 50: the chart is half as high as it is wide."
            props={() => chartProps(tickets, { sorted: true }, { heightUnit: "percentageOfWidth", height: 50 })}
        />
    ),
    "Width in pixels": () => (
        <Demo
            hint="Width unit pixels with 400: the chart is 400 pixels wide."
            props={() =>
                chartProps(tickets, { sorted: true }, { widthUnit: "pixels", width: 400, heightUnit: "pixels" })
            }
        />
    ),
    "Width as percentage": () => (
        <Demo
            hint="Width unit percentage with 60: the chart takes 60% of the width of its container."
            props={() => chartProps(tickets, { sorted: true }, { widthUnit: "percentage", width: 60 })}
        />
    )
};
