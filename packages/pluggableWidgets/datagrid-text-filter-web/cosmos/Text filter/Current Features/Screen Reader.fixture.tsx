import { ReactElement, useEffect, useMemo, useRef, useState } from "react";
import { FilterGrid, textFilter, TextFilterSettings } from "../../useTextFilter";

function Labels({ settings, note }: { settings: TextFilterSettings; note: string }): ReactElement {
    const filter = useMemo(() => textFilter(settings), [settings]);
    const hostRef = useRef<HTMLDivElement>(null);
    const [labels, setLabels] = useState<string[]>([]);
    // Reads what assistive technology is given for the filter's controls.
    useEffect(() => {
        const timer = setTimeout(() => {
            const root = hostRef.current;
            const button = root?.querySelector(".filter-selector-button");
            const list = root?.querySelector(".filter-selectors");
            const input = root?.querySelector("input.filter-input");
            setLabels([
                `Comparison button (names the current type): ${button?.getAttribute("aria-label") ?? "(none)"}`,
                `Type list (the button caption): ${list?.getAttribute("aria-label") ?? "(none)"}`,
                `Text input: ${input?.getAttribute("aria-label") ?? "(none)"}`
            ]);
        }, 400);
        return () => clearTimeout(timer);
    }, [settings]);
    return (
        <>
            <p className="proto-idea">{note}</p>
            <div ref={hostRef}>
                <FilterGrid key={JSON.stringify(settings)} filter={filter} />
            </div>
            <ul className="proto-log" aria-label="What a screen reader announces">
                {labels.map(label => (
                    <li key={label}>{label}</li>
                ))}
            </ul>
        </>
    );
}

const custom: TextFilterSettings = {
    screenReaderButtonCaption: "Choose how to compare the name",
    screenReaderInputCaption: "Search employees by name"
};

export default {
    "Default captions": () => (
        <Labels
            note="Without captions the controls get the widget's own labels. Set them so a screen reader says something meaningful in your app."
            settings={{}}
        />
    ),
    "Custom captions": () => (
        <Labels
            note="The comparison button caption labels the list of comparison types the button opens, and the input caption labels the text field. The button itself is named after the comparison that is selected."
            settings={custom}
        />
    )
};
