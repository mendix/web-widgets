import { Demo, Sample, shopGroups } from "../../Demo";
import type { GroupSpec } from "../../useAccordion";

const headings = (
    ["headingOne", "headingTwo", "headingThree", "headingFour", "headingFive", "headingSix"] as const
).map((heading, index): GroupSpec => ({
    header: `Heading ${index + 1}`,
    heading,
    content: <Sample>The header is a level {index + 1} heading.</Sample>
}));

const custom: GroupSpec[] = shopGroups.map((group, index) => ({
    ...group,
    customHeader: (
        <span className="accordion-header-custom">
            <strong>{group.header}</strong>
            <span className="accordion-header-badge">{index + 1}</span>
        </span>
    )
}));

export default {
    "Text header": () => (
        <Demo groups={shopGroups} hint="Header is Text: the widget draws the text you give it as a level 3 heading." />
    ),
    "Heading levels": () => (
        <Demo
            groups={headings}
            hint="Render mode sets the heading level of a text header, from Heading 1 to Heading 6."
        />
    ),
    "Custom header": () => (
        <Demo
            groups={custom}
            hint="Header is Custom: the developer puts any widgets in the header, here a bold text and a count."
        />
    )
};
