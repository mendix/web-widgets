import { observer } from "mobx-react-lite";
import { ReactElement, useEffect, useRef } from "react";
import { useConst } from "@mendix/widget-plugin-mobx-kit/react/useConst";
import type { DatasourceHarnessContainerProps } from "../typings/DatasourceHarnessProps";
import { ValuesPanel, ValuesSection } from "./components/ValuesPanel";
import { HarnessRecorder } from "./harness/recorder";
import { createHarnessModel } from "./model/createHarnessModel";
import "./ui/HarnessValues.scss";

const prefixed =
    (...prefixes: string[]) =>
    (atom: string): boolean =>
        prefixes.some(prefix => atom.startsWith(prefix));
const named =
    (...atoms: string[]) =>
    (atom: string): boolean =>
        atoms.includes(atom);

const sections: ValuesSection[] = [
    {
        title: "datasource",
        match: atom =>
            prefixed("ds.", "query.")(atom) ||
            named("itemCount", "totalCount", "offset", "limit", "hasMoreItems", "isAllItemsPresent", "emptyState")(atom)
    },
    {
        title: "paging",
        match: atom =>
            prefixed("pagination.", "attr.")(atom) ||
            named("pageSize", "currentPage", "dynamicPage", "dynamicPageSize")(atom)
    },
    {
        title: "selection",
        match: atom =>
            prefixed("selection.", "counter.", "selectAll.")(atom) ||
            named("selectedCount", "isAllItemsSelected", "isCurrentPageSelected", "selectionStatus")(atom)
    }
];

const StatusLine = observer(function StatusLine({ recorder }: { recorder: HarnessRecorder }): ReactElement {
    const status = recorder.read("ds.status");
    const items = recorder.read("itemCount");
    const selected = recorder.read("selectedCount");
    return (
        <div className="widget-datasource-harness__status">{`${recorder.name}: ${status}, ${items} items, ${selected} selected`}</div>
    );
});

export default function DatasourceHarness(props: DatasourceHarnessContainerProps): ReactElement {
    const [model, recorder] = useConst(() => {
        const model = createHarnessModel(props);
        return [model, new HarnessRecorder(props.harnessName, model.atoms, model.actions)] as const;
    });
    const lastPropsRef = useRef<DatasourceHarnessContainerProps | null>(null);

    useEffect(() => {
        const disposeSetup = model.host.setup();
        const stopRecording = recorder.start();
        return () => {
            stopRecording();
            disposeSetup();
        };
    }, [model, recorder]);

    useEffect(() => {
        if (lastPropsRef.current !== props) {
            lastPropsRef.current = props;
            recorder.countProps();
        }
        model.setProps(props);
    });

    return (
        <div className="widget-datasource-harness" data-harness={recorder.name}>
            <StatusLine recorder={recorder} />
            {props.showValues && <ValuesPanel view={recorder.view} sections={sections} />}
        </div>
    );
}
