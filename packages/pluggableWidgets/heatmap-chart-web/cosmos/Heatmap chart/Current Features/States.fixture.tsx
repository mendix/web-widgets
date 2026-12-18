import { chartProps, Demo, tickets } from "../../heatmap";

export default {
    Loading: () => (
        <Demo
            hint="The list has not arrived yet, as while a Mendix app is still loading it. The chart is an empty plot with plain numbers on its axes: no cells and no message."
            props={() => chartProps(tickets, { loading: true })}
        />
    ),
    "Empty list": () => (
        <Demo
            hint="The list has no objects. The chart is the same empty plot, with no cells and no message."
            props={() => chartProps([])}
        />
    ),
    "One object": () => (
        <Demo
            hint="The list has a single object: one cell, with its X and Y value on the axes."
            props={() => chartProps(tickets.slice(0, 1), {}, { showScale: true })}
        />
    )
};
