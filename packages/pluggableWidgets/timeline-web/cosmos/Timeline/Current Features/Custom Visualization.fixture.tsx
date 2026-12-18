import { Demo } from "../../Demo";

const hint = (text: string): string => `${text} The developer designs each region with widgets.`;

export default {
    "Custom content, grouped": () => (
        <Demo custom groupByKey="month" hint={hint("Custom visualization is Yes, grouped by month.")} />
    ),
    "Custom content, not grouped": () => (
        <Demo custom groupEvents={false} hint={hint("Custom visualization is Yes, and Group events is No.")} />
    ),
    "Without a custom icon": () => (
        <Demo
            custom
            customRegions={{ icon: false }}
            groupEvents={false}
            hint={hint("The Icon region is empty, so each event keeps the circle.")}
        />
    ),
    "Without a custom group header": () => (
        <Demo
            custom
            customRegions={{ groupHeader: false }}
            groupByKey="month"
            hint={hint("The Group header region is empty, so the header shows the group text.")}
        />
    )
};
