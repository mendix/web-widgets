import { observer } from "mobx-react-lite";
import { ReactElement, useEffect, useRef } from "react";
import { useConst } from "@mendix/widget-plugin-mobx-kit/react/useConst";
import type { DatasourceHarnessContainerProps } from "../typings/DatasourceHarnessProps";
import { HarnessRecorder } from "./harness/recorder";
import { createHarnessModel } from "./model/createHarnessModel";

const StatusLine = observer(function StatusLine({ recorder }: { recorder: HarnessRecorder }): ReactElement {
    const status = recorder.read("ds.status");
    const items = recorder.read("itemCount");
    const selected = recorder.read("selectedCount");
    return (
        <div className="widget-datasource-harness" data-harness={recorder.name}>
            {`${recorder.name}: ${status}, ${items} items, ${selected} selected`}
        </div>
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

    return <StatusLine recorder={recorder} />;
}
