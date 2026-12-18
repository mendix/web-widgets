import { chartProps, Demo, tickets, ticketsWithGap } from "../../heatmap";

export default {
    "Order of the data": () => (
        <Demo
            hint="Without sort attributes the axes follow the order of the data: the X axis starts with the day of the first row (Wednesday) and the Y axis with its team (Platform)."
            props={() => chartProps(tickets)}
        />
    ),
    "Sorted ascending": () => (
        <Demo
            hint="With a sort attribute for each axis, ascending: the days by their number (Monday to Friday) and the teams by their name."
            props={() => chartProps(tickets, { sorted: true })}
        />
    ),
    "Sorted descending": () => (
        <Demo
            hint="The same sort attributes with descending order: Friday to Monday, and the teams from Platform back to Billing."
            props={() => chartProps(tickets, { sorted: true, sortOrder: "desc" })}
        />
    ),
    "A cell without data": () => (
        <Demo
            hint="Mobile has no object for Thursday, so that cell stays empty: it gets no color."
            props={() => chartProps(ticketsWithGap, { sorted: true })}
        />
    )
};
