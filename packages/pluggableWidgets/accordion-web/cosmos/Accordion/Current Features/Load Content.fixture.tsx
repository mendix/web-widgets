import { ReactElement, useEffect, useMemo, useState } from "react";
import { Accordion } from "../../../src/Accordion";
import type { LoadContentEnum } from "../../../typings/AccordionProps";
import { ActionLog, Sample, shopGroups } from "../../Demo";
import { GroupSpec, LogEntry, useAccordion } from "../../useAccordion";

function Tracked({ name, onLoad }: { name: string; onLoad(name: string): void }): ReactElement {
    useEffect(() => onLoad(name), [name, onLoad]);
    return <Sample>This content was loaded for {name}.</Sample>;
}

function LoadContent({ loadContent, hint }: { loadContent: LoadContentEnum; hint: string }): ReactElement {
    const [log, setLog] = useState<LogEntry[]>([]);
    const specs = useMemo(
        (): GroupSpec[] =>
            shopGroups.map((group, index) => ({
                header: group.header,
                loadContent,
                start: index === 0 ? "expanded" : "collapsed",
                content: (
                    <Tracked
                        name={group.header}
                        onLoad={name =>
                            setLog(entries => [
                                ...entries,
                                { id: entries.length + 1, text: `Loaded the content of ${name}` }
                            ])
                        }
                    />
                )
            })),
        [loadContent]
    );
    const { props } = useAccordion(specs);
    return (
        <div className="accordion-demo">
            <p className="proto-idea">{hint}</p>
            <Accordion {...props} />
            <ActionLog log={log} empty="Nothing loaded yet." />
        </div>
    );
}

export default {
    Always: () => (
        <LoadContent
            loadContent="always"
            hint="Load content is Always: the widgets of every group are rendered, and their data fetched, as soon as the accordion appears."
        />
    ),
    "When expanded": () => (
        <LoadContent
            loadContent="whenExpanded"
            hint="Load content is When expanded: a group's widgets are rendered the first time it opens. Open the other groups to load them."
        />
    )
};
