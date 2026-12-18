import { Accordion } from "../../../src/Accordion";
import { Readout, shopGroups, withStart } from "../../Demo";
import { useAccordion } from "../../useAccordion";

const groups = withStart(shopGroups, ["expanded", "collapsed", "collapsed"]);

function Screen({ collapsible, hint }: { collapsible: boolean; hint: string }): ReturnType<typeof Readout> {
    const { props } = useAccordion(groups, { collapsible });
    return (
        <div className="accordion-demo">
            <p className="proto-idea">{hint}</p>
            <Readout>
                <Accordion {...props} />
            </Readout>
        </div>
    );
}

export default {
    Collapsible: () => (
        <Screen
            collapsible
            hint="Each header is a button. The table is read from the page and updates as you open and close groups."
        />
    ),
    "Not collapsible": () => (
        <Screen
            collapsible={false}
            hint="With Collapsible set to No the headers are marked disabled and can't be reached with Tab."
        />
    )
};
