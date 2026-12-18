import { Demo } from "../../Demo";

const hint = (text: string): string => `${text} The events are grouped by the Date attribute.`;

export default {
    "No grouping": () => <Demo groupEvents={false} hint="Group events is No: one line without headers." />,
    "Day name": () => (
        <Demo
            groupByKey="day"
            groupByDayOptions="dayName"
            hint={`${hint("Group by day, shown as the day name.")} A group is the text of its header, so events on the same weekday share one group: Tuesday holds 3 and 10 March.`}
        />
    ),
    "Day and month": () => (
        <Demo
            groupByKey="day"
            groupByDayOptions="dayMonth"
            hint={hint("Group by day, shown as the day and the month.")}
        />
    ),
    "Full date": () => (
        <Demo
            groupByKey="day"
            groupByDayOptions="fullDate"
            hint={hint("Group by day, shown as the day, month and year.")}
        />
    ),
    Month: () => (
        <Demo groupByKey="month" groupByMonthOptions="month" hint={hint("Group by month, shown as the month.")} />
    ),
    "Month and year": () => (
        <Demo
            groupByKey="month"
            groupByMonthOptions="monthYear"
            hint={hint("Group by month, shown as the month and the year.")}
        />
    ),
    Year: () => <Demo groupByKey="year" hint={hint("Group by year.")} />
};
