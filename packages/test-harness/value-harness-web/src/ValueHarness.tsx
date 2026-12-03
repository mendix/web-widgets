import { ReactElement, useEffect } from "react";
import { getGlobalFilterContextObject } from "@mendix/widget-plugin-filtering/context";
import { useConst } from "@mendix/widget-plugin-mobx-kit/react/useConst";
import { getGlobalSortContext } from "@mendix/widget-plugin-sorting/react/context";
import { ValueHarnessContainerProps } from "../typings/ValueHarnessProps";
import {
    DateFilterProbe,
    EnumFilterProbe,
    NumberFilterProbe,
    RefFilterProbe,
    TextFilterProbe
} from "./components/FilterProbes";
import { SortProbe } from "./components/SortProbe";
import { ValuesPanel, ValuesSection } from "./components/ValuesPanel";
import { HarnessRoot } from "./model/HarnessRoot";
import "./ui/HarnessValues.scss";

const sections: ValuesSection[] = [
    { title: "values", match: atom => ["stringAttr", "decimalAttr", "enumAttr", "expression"].includes(atom) },
    { title: "actions", match: atom => atom === "action" },
    {
        title: "datasource",
        match: atom => atom === "query" || atom === "categoryOptions" || atom.startsWith("datasource")
    },
    { title: "filters", match: atom => atom.startsWith("filter.") },
    { title: "sort", match: atom => atom.startsWith("sort.") }
];

export function ValueHarness(props: ValueHarnessContainerProps): ReactElement {
    const root = useConst(() => new HarnessRoot(props));
    const FilterContext = getGlobalFilterContextObject();
    const SortContext = getGlobalSortContext();

    useEffect(() => {
        const dispose = root.host.setup();
        const unpublish = root.recorder.publish();
        root.recorder.handle.ready = true;
        return () => {
            unpublish();
            dispose();
        };
    }, [root]);

    useEffect(() => root.receive(props));

    return (
        <div className="widget-value-harness" data-harness={props.harnessName}>
            <span>Value harness: {props.harnessName}</span>
            <FilterContext.Provider value={root.filterAPI}>
                <SortContext.Provider value={root.sortAPI}>
                    <TextFilterProbe root={root} props={props} />
                    <NumberFilterProbe root={root} props={props} />
                    <DateFilterProbe root={root} props={props} />
                    <EnumFilterProbe root={root} props={props} />
                    <RefFilterProbe root={root} props={props} />
                    <SortProbe root={root} props={props} />
                </SortContext.Provider>
            </FilterContext.Provider>
            {props.showValues && <ValuesPanel view={root.recorder.view} sections={sections} />}
        </div>
    );
}
