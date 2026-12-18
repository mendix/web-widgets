export type EventKind = "created" | "progress" | "done" | "waiting";

export interface TimelineEvent {
    id: string;
    title: string;
    description: string;
    /** The text of the Time indication, as the developer's expression gives it. */
    time: string;
    /** The date the events are grouped by. An event without one is an ungrouped event. */
    date?: Date;
    kind: EventKind;
    person: string;
}

/** The history of one support ticket, over two years, three months and five days. */
export const events: TimelineEvent[] = [
    {
        id: "e1",
        title: "Feature requested",
        description: "Anna asked for an export of invoices as a spreadsheet.",
        time: "10:05",
        date: new Date(2025, 11, 18, 10, 5),
        kind: "created",
        person: "Anna Smit"
    },
    {
        id: "e2",
        title: "Ticket opened",
        description: "The export fails for invoices with more than 500 lines.",
        time: "09:14",
        date: new Date(2026, 2, 2, 9, 14),
        kind: "created",
        person: "Anna Smit"
    },
    {
        id: "e3",
        title: "Assigned to Support",
        description: "Sam took the ticket and started to reproduce the failure.",
        time: "11:40",
        date: new Date(2026, 2, 2, 11, 40),
        kind: "progress",
        person: "Sam Okafor"
    },
    {
        id: "e4",
        title: "Customer replied",
        description: "Anna sent the invoice that fails and the browser she uses.",
        time: "10:05",
        date: new Date(2026, 2, 3, 10, 5),
        kind: "waiting",
        person: "Anna Smit"
    },
    {
        id: "e5",
        title: "Fix released",
        description: "Version 2.4.1 splits long exports into pages.",
        time: "15:30",
        date: new Date(2026, 2, 3, 15, 30),
        kind: "done",
        person: "Sam Okafor"
    },
    {
        id: "e6",
        title: "Verified in production",
        description: "Sam exported an invoice with 1,200 lines without errors.",
        time: "08:50",
        date: new Date(2026, 2, 10, 8, 50),
        kind: "done",
        person: "Sam Okafor"
    },
    {
        id: "e7",
        title: "Ticket closed",
        description: "Anna confirmed that the export works.",
        time: "13:20",
        date: new Date(2026, 3, 2, 13, 20),
        kind: "done",
        person: "Anna Smit"
    }
];

/** Events that carry no date, such as notes the system could not date. */
export const undatedEvents: TimelineEvent[] = [
    {
        id: "u1",
        title: "Waiting for the customer",
        description: "No answer yet to the last question.",
        time: "",
        kind: "waiting",
        person: "Sam Okafor"
    },
    {
        id: "u2",
        title: "Note added",
        description: "The invoice is kept for the audit.",
        time: "",
        kind: "progress",
        person: "Sam Okafor"
    }
];

export const kindLabels: Record<EventKind, string> = {
    created: "Opened",
    progress: "In progress",
    done: "Done",
    waiting: "Waiting"
};

export const kindClasses: Record<EventKind, string> = {
    created: "label-info",
    progress: "label-primary",
    done: "label-success",
    waiting: "label-warning"
};
