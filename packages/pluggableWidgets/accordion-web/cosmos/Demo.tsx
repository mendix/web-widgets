import { ReactElement, ReactNode, useEffect, useRef, useState } from "react";
import { AccordionSettings, GroupSpec, LogEntry, useAccordion } from "./useAccordion";
import { Accordion } from "../src/Accordion";

export function Sample({ children }: { children: ReactNode }): ReactElement {
    return <div className="accordion-sample">{children}</div>;
}

/** Three groups with content a designer would recognise, as the page of a webshop might have. */
export const shopGroups: GroupSpec[] = [
    {
        header: "Delivery",
        content: (
            <Sample>
                <p>
                    Orders ship within two working days. You get a tracking link by email as soon as the parcel leaves.
                </p>
                <ul>
                    <li>Standard delivery: 2 to 4 working days</li>
                    <li>Express delivery: next working day</li>
                </ul>
            </Sample>
        )
    },
    {
        header: "Returns",
        content: (
            <Sample>
                <p>
                    You can return an item within 30 days. Print the label from your order page and drop the parcel at
                    any pick-up point.
                </p>
            </Sample>
        )
    },
    {
        header: "Warranty",
        content: (
            <Sample>
                <p>Every product has a two-year warranty. Keep your invoice: it is the proof of purchase.</p>
            </Sample>
        )
    }
];

export function withStart(groups: GroupSpec[], starts: Array<GroupSpec["start"]>): GroupSpec[] {
    return groups.map((group, index) => ({ ...group, start: starts[index] ?? "collapsed" }));
}

export function ActionLog({ log, empty }: { log: LogEntry[]; empty: string }): ReactElement {
    return (
        <div className="accordion-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>{empty}</p>
            )}
        </div>
    );
}

interface GroupReadout {
    header: string;
    expanded: string;
    disabled: string;
    tabIndex: string;
    controls: string;
    panel: string;
}

function readGroups(root: HTMLElement): GroupReadout[] {
    return Array.from(root.querySelectorAll<HTMLElement>(".widget-accordion-group")).map(group => {
        const button = group.querySelector<HTMLElement>(".widget-accordion-group-header-button")!;
        const controlled = document.getElementById(button.getAttribute("aria-controls") ?? "");
        return {
            header: button.innerText.trim(),
            expanded: String(button.getAttribute("aria-expanded")),
            disabled: String(button.getAttribute("aria-disabled")),
            tabIndex: String(button.getAttribute("tabindex")),
            controls: controlled ? "found" : "missing",
            panel: controlled
                ? `${controlled.getAttribute("role")}, labelled by ${controlled.getAttribute("aria-labelledby") === button.id ? "its header" : "something else"}`
                : ""
        };
    });
}

/** What the page's own markup says about each group, read from the DOM as it changes. */
export function Readout({ children }: { children: ReactNode }): ReactElement {
    const rootRef = useRef<HTMLDivElement>(null);
    const [groups, setGroups] = useState<GroupReadout[]>([]);
    useEffect(() => {
        const root = rootRef.current;
        if (!root) {
            return;
        }
        const update = (): void => setGroups(readGroups(root));
        update();
        const observer = new MutationObserver(update);
        observer.observe(root, { attributes: true, childList: true, subtree: true });
        return () => observer.disconnect();
    }, []);
    return (
        <div ref={rootRef}>
            {children}
            <div className="accordion-box" aria-live="off">
                <h4>What the widget says about each group</h4>
                <table>
                    <thead>
                        <tr>
                            <th>Header</th>
                            <th>aria-expanded</th>
                            <th>aria-disabled</th>
                            <th>tabindex</th>
                            <th>Panel</th>
                        </tr>
                    </thead>
                    <tbody>
                        {groups.map(group => (
                            <tr key={group.header}>
                                <td>{group.header}</td>
                                <td>{group.expanded}</td>
                                <td>{group.disabled}</td>
                                <td>{group.tabIndex}</td>
                                <td>{group.controls === "found" ? group.panel : "no panel"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/** A page with the accordion and the options it needs, for the feature pages that show one configuration. */
export function Demo({
    groups,
    settings,
    hint
}: {
    groups: GroupSpec[];
    settings?: AccordionSettings;
    hint: string;
}): ReactElement {
    const { props } = useAccordion(groups, settings);
    return (
        <div className="accordion-demo">
            <p className="proto-idea">{hint}</p>
            <Accordion {...props} />
        </div>
    );
}
