import { chartProps, Demo, describe, tickets, ticketsWithGap } from "../../heatmap";

export default {
    "Hover text": () => (
        <Demo
            hint="Move the pointer over a cell: the tooltip shows the text the developer built for that object, here the team, the day and the tickets."
            props={() => chartProps(tickets, { sorted: true, tooltip: describe })}
        />
    ),
    "No hover text": () => (
        <Demo
            hint="Without a tooltip hover text the chart shows no tooltip when you hover a cell."
            props={() => chartProps(tickets, { sorted: true })}
        />
    ),
    "Empty cell": () => (
        <Demo
            hint="Mobile has no object for Thursday: hovering that empty cell shows no tooltip, because there is no object to build the text from."
            props={() => chartProps(ticketsWithGap, { sorted: true, tooltip: describe })}
        />
    )
};
