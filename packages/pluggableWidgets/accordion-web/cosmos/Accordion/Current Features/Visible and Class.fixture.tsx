import { ReactElement, useMemo, useState } from "react";
import { Accordion } from "../../../src/Accordion";
import { shopGroups, withStart } from "../../Demo";
import { GroupSpec, useAccordion } from "../../useAccordion";

function VisibleGroup(): ReactElement {
    const [visible, setVisible] = useState(true);
    const specs = useMemo(
        (): GroupSpec[] =>
            withStart(shopGroups, ["collapsed", "collapsed", "collapsed"]).map((group, index) =>
                index === 1 ? { ...group, visible } : group
            ),
        [visible]
    );
    const { props } = useAccordion(specs);
    return (
        <div className="accordion-demo">
            <p className="proto-idea">
                Visible is an expression for each group. Here the Returns group is visible when the box below is ticked.
            </p>
            <label className="accordion-actions">
                <input type="checkbox" checked={visible} onChange={event => setVisible(event.target.checked)} /> Show
                the Returns group
            </label>
            <Accordion {...props} />
        </div>
    );
}

const highlighted: GroupSpec[] = withStart(shopGroups, ["collapsed", "collapsed", "collapsed"]).map((group, index) =>
    index === 0 ? { ...group, dynamicClass: "accordion-highlight" } : group
);

function DynamicClass(): ReactElement {
    const { props } = useAccordion(highlighted);
    return (
        <div className="accordion-demo">
            <p className="proto-idea">
                Dynamic class is an expression that adds a CSS class to a group. Here the first group gets a class that
                tints its header.
            </p>
            <Accordion {...props} />
        </div>
    );
}

export default {
    "Visible expression": () => <VisibleGroup />,
    "Dynamic class": () => <DynamicClass />
};
