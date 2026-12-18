import { ReactElement, useEffect, useState } from "react";
import { SortDemo, SortTexts } from "../../SortDemo";

function Readout(): ReactElement {
    const [labels, setLabels] = useState<{ input: string | null; button: string | null }>();
    useEffect(() => {
        const timer = setTimeout(() => {
            setLabels({
                input: document.querySelector("input.dropdown-triggerer")?.getAttribute("aria-label") ?? null,
                button: document.querySelector("button.btn-sort")?.getAttribute("aria-label") ?? null
            });
        }, 800);
        return () => clearTimeout(timer);
    }, []);
    const read = (label: string | null | undefined): string => (label ? `“${label}”` : "nothing: no caption is set");
    return (
        <dl className="proto-sort-readout" aria-label="What assistive technology reads">
            <dt>Attribute field</dt>
            <dd>{read(labels?.input)}</dd>
            <dt>Direction button</dt>
            <dd>{read(labels?.button)}</dd>
        </dl>
    );
}

const demo = (texts: SortTexts): ReactElement => <SortDemo texts={texts} below={<Readout />} />;

export default {
    "With captions": () =>
        demo({
            emptyOptionCaption: "Sort by",
            screenReaderInputCaption: "Sort attribute",
            screenReaderButtonCaption: "Sort direction"
        }),
    "Without captions": () => demo({ emptyOptionCaption: "Sort by" })
};
