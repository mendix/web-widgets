import type { DynamicValue, FileValue } from "mendix";
import { ReactElement, useMemo } from "react";
import { useSampleContentTypes } from "./sampleContentTypes";
import { pdfjsWorkerUrl, SampleKey, samples } from "./samples";
import DocumentViewer from "../src/DocumentViewer";
import type { DocumentViewerContainerProps } from "../typings/DocumentViewerProps";

export type FileState = SampleKey | "loading" | "unavailable";
export type WorkerState = "local" | "empty" | "unavailable" | "loading" | "none";

export type Dimensions = Pick<
    DocumentViewerContainerProps,
    | "widthUnit"
    | "width"
    | "heightUnit"
    | "height"
    | "minHeightUnit"
    | "minHeight"
    | "maxHeightUnit"
    | "maxHeight"
    | "overflowY"
>;

export const defaultDimensions: Dimensions = {
    widthUnit: "percentage",
    width: 100,
    heightUnit: "pixels",
    height: 420,
    minHeightUnit: "none",
    minHeight: 250,
    maxHeightUnit: "none",
    maxHeight: 250,
    overflowY: "auto"
};

function fileValue(state: FileState): DynamicValue<FileValue> {
    if (state === "loading" || state === "unavailable") {
        return { status: state, value: undefined } as unknown as DynamicValue<FileValue>;
    }
    const { uri, name } = samples[state];
    return { status: "available", value: { uri, name } } as unknown as DynamicValue<FileValue>;
}

function workerValue(state: WorkerState): DynamicValue<string> | undefined {
    if (state === "none") {
        return undefined;
    }
    if (state === "local" || state === "empty") {
        return {
            status: "available",
            value: state === "local" ? pdfjsWorkerUrl : ""
        } as unknown as DynamicValue<string>;
    }
    return { status: state, value: undefined } as unknown as DynamicValue<string>;
}

/** The props Mendix gives the widget. The file value keeps its identity until the sample changes, as in an app. */
export function useDocumentViewerProps(
    file: FileState,
    dimensions: Partial<Dimensions> = {},
    worker: WorkerState = "local"
): DocumentViewerContainerProps {
    const dimensionsKey = JSON.stringify(dimensions);
    return useMemo(
        () =>
            ({
                name: "documentViewer1",
                class: "",
                file: fileValue(file),
                pdfjsWorkerUrl: workerValue(worker),
                ...defaultDimensions,
                ...(JSON.parse(dimensionsKey) as Partial<Dimensions>)
            }) as DocumentViewerContainerProps,
        [file, worker, dimensionsKey]
    );
}

export function Viewer({
    file,
    dimensions,
    worker
}: {
    file: FileState;
    dimensions?: Partial<Dimensions>;
    worker?: WorkerState;
}): ReactElement {
    useSampleContentTypes();
    const props = useDocumentViewerProps(file, dimensions, worker);
    return (
        <div className="dv-stage">
            <DocumentViewer key={JSON.stringify(dimensions ?? {})} {...props} />
        </div>
    );
}
