import { ReactElement } from "react";
import { Accordion } from "../../../src/Accordion";
import { Readout, shopGroups, withStart } from "../../Demo";
import { useAccordion } from "../../useAccordion";

const groups = withStart(shopGroups, ["expanded", "collapsed", "collapsed"]);

export default function Keyboard(): ReactElement {
    const { props } = useAccordion(groups, { expandBehavior: "multipleExpanded" });
    return (
        <div className="accordion-demo">
            <p className="proto-idea">
                Press Tab to reach the first header. Enter and Space open or close a group. The up and down arrows move
                to the previous and next header, and Home and End go to the first and last header.
            </p>
            <Readout>
                <Accordion {...props} />
            </Readout>
        </div>
    );
}
