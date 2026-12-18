import { ReactElement } from "react";
import { Accordion } from "../../../src/Accordion";
import { ActionLog, shopGroups } from "../../Demo";
import { GroupSpec, useAccordion } from "../../useAccordion";

const groups: GroupSpec[] = shopGroups.map((group, index) => ({
    ...group,
    controlled: true,
    start: index === 0 ? "expanded" : "collapsed"
}));

function Bound(): ReactElement {
    const { props, log, collapsed, setCollapsed } = useAccordion(groups, { expandBehavior: "multipleExpanded" });
    return (
        <div className="accordion-demo">
            <p className="proto-idea">
                Each group has a Collapsed attribute. The buttons change the attribute, as a microflow would, and the
                group follows. When a group has finished opening or closing, the widget writes the new value back.
            </p>
            <div className="accordion-actions">
                {groups.map((group, index) => (
                    <button
                        key={group.header}
                        type="button"
                        className="btn btn-default"
                        onClick={() => setCollapsed(index, !collapsed[index])}
                    >
                        {collapsed[index] ? "Open" : "Close"} {group.header}
                    </button>
                ))}
            </div>
            <Accordion {...props} />
            <ActionLog log={log} empty="Nothing written yet. Open or close a group." />
        </div>
    );
}

export default function CollapsedAttribute(): ReactElement {
    return <Bound />;
}
