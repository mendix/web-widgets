import { ReactElement } from "react";
import CustomChart from "../../../src/CustomChart";
import { ActionLog, chartProps, EventData, json, linesData, titledLayout, useEvents } from "../../customChart";

function Clicks({
    hint,
    data = linesData,
    withAction,
    withAttribute,
    layout = titledLayout
}: {
    hint: string;
    data?: unknown[];
    withAction?: boolean;
    withAttribute?: boolean;
    layout?: object;
}): ReactElement {
    const { patch, log, eventData } = useEvents({ action: withAction, attribute: withAttribute });
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <CustomChart {...chartProps({ dataStatic: json(data), layoutStatic: json(layout), ...patch })} />
            {withAction ? <ActionLog log={log} /> : null}
            {withAttribute ? <EventData value={eventData} /> : null}
        </div>
    );
}

const pie = [{ type: "pie", labels: ["Chairs", "Lamps", "Sofas", "Tables"], values: [40, 25, 30, 20] }];
const histogram = [
    { type: "histogram", x: [1, 2, 2, 3, 3, 3, 4, 4, 5, 8, 8, 9], xbins: { start: 0, end: 10, size: 5 } }
];

export default {
    "On click action": () => (
        <Clicks
            hint="Click a point of a line. The On click action runs once. Clicking empty space in the plot does not run it."
            withAction
        />
    ),
    "Event data attribute": () => (
        <Clicks
            hint="With an Event data attribute the widget also saves what was clicked, as JSON text: the curve number, the point number and index, and the x and y values."
            withAttribute
        />
    ),
    "Action and attribute": () => (
        <Clicks
            hint="With both set, the attribute is filled first and then the action runs, so the action can read the clicked point from the attribute."
            withAction
            withAttribute
        />
    ),
    "Pie slice": () => (
        <Clicks
            hint="A slice has no x or y, so the saved JSON has none; it keeps the curve number and the point number, which is the place of the slice in the data list (Plotly draws pie slices from the largest down, so that is not always the order you see)."
            data={pie}
            layout={{ title: { text: "Pie" } }}
            withAttribute
        />
    ),
    "Histogram bar": () => (
        <Clicks
            hint="A histogram bar stands for several values, so the saved JSON lists them in pointNumbers."
            data={histogram}
            layout={{ title: { text: "Histogram" } }}
            withAttribute
        />
    )
};
