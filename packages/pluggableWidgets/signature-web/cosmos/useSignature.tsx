import type { ActionValue, EditableValue } from "mendix";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import type { SignatureContainerProps } from "../typings/SignatureProps";

type ImageSource = SignatureContainerProps["imageSource"];

export interface LogEntry {
    id: number;
    text: string;
}

export interface SavedImage {
    name: string;
    size: number;
    type: string;
    url: string;
}

export type SignatureSettings = Pick<
    SignatureContainerProps,
    | "penType"
    | "penColor"
    | "widthUnit"
    | "width"
    | "heightUnit"
    | "height"
    | "minHeightUnit"
    | "minHeight"
    | "maxHeightUnit"
    | "maxHeight"
    | "overflowY"
    | "showGrid"
    | "gridBorderColor"
    | "gridCellHeight"
    | "gridCellWidth"
    | "gridBorderWidth"
>;

export const defaultSettings: SignatureSettings = {
    penType: "fountain",
    penColor: "#000",
    widthUnit: "percentage",
    width: 100,
    heightUnit: "pixels",
    height: 250,
    minHeightUnit: "pixels",
    minHeight: 250,
    maxHeightUnit: "none",
    maxHeight: 250,
    overflowY: "auto",
    showGrid: false,
    gridBorderColor: "#D7D7D7",
    gridCellHeight: 50,
    gridCellWidth: 50,
    gridBorderWidth: 1
};

export interface SignatureOptions {
    id: string;
    settings?: Partial<SignatureSettings>;
    readOnly?: boolean;
    validation?: string;
    status?: "available" | "loading" | "unavailable";
    /** The text of the File name property. A Mendix app builds a name from the time when it is empty. */
    fileName?: string;
    /** Binds the optional Boolean "Has signature" attribute. */
    withHasSignature?: boolean;
    /** Gives the widget an On sign end action that writes to the log. */
    withAction?: boolean;
    ariaLabel?: string;
    ariaRequired?: boolean;
}

// A blank image: the widget starts its pad when the image attribute has a file to show.
const blankImage =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=";

/**
 * The widget's props with an image attribute that does what a Mendix one does: the widget calls setValue with a file,
 * and the new value comes back as a new object. `saved` is the file the widget stored, `log` lists the actions it ran.
 */
export function useSignature({
    id,
    settings,
    readOnly = false,
    validation,
    status = "available",
    fileName,
    withHasSignature = false,
    withAction = false,
    ariaLabel = "Signature canvas",
    ariaRequired = false
}: SignatureOptions): {
    props: SignatureContainerProps;
    saved: SavedImage | undefined;
    hasSignature: boolean;
    log: LogEntry[];
    clear: () => void;
} {
    const [saved, setSaved] = useState<SavedImage>();
    const [hasSignature, setHasSignature] = useState(false);
    const [log, setLog] = useState<LogEntry[]>([]);
    const urlRef = useRef<string | undefined>(undefined);

    useEffect(
        () => () => {
            if (urlRef.current) {
                URL.revokeObjectURL(urlRef.current);
            }
        },
        []
    );

    const imageSource = useMemo((): ImageSource => {
        const value = status === "available" ? { uri: saved?.url ?? blankImage } : undefined;
        return {
            status,
            readOnly,
            validation,
            value,
            setValue: (file?: File | Blob | null) => {
                if (urlRef.current) {
                    URL.revokeObjectURL(urlRef.current);
                    urlRef.current = undefined;
                }
                if (file instanceof File) {
                    urlRef.current = URL.createObjectURL(file);
                    setSaved({ name: file.name, size: file.size, type: file.type, url: urlRef.current });
                } else {
                    setSaved(undefined);
                }
            },
            setValidator: () => undefined,
            setThumbnailSize: () => undefined
        } as unknown as ImageSource;
    }, [status, readOnly, validation, saved]);

    const hasSignatureAttribute = useMemo((): EditableValue<boolean> | undefined => {
        if (!withHasSignature) {
            return undefined;
        }
        return {
            ...new EditableValueBuilder<boolean>().withValue(hasSignature).build(),
            setValue: (next?: boolean) => setHasSignature(next === true)
        };
    }, [withHasSignature, hasSignature]);

    const onSignEndAction = useMemo(
        (): ActionValue<{ signatureImage: string | undefined }> | undefined =>
            withAction
                ? {
                      canExecute: true,
                      isExecuting: false,
                      execute: args =>
                          setLog(entries => [
                              ...entries,
                              {
                                  id: entries.length + 1,
                                  text: `On sign end ran, with an image of ${args?.signatureImage?.length ?? 0} characters`
                              }
                          ])
                  }
                : undefined,
        [withAction]
    );

    const clear = useCallback(() => setHasSignature(false), []);

    const props: SignatureContainerProps = {
        name: id,
        class: "",
        tabIndex: 0,
        imageSource,
        fileName: fileName ? dynamic.available(fileName) : undefined,
        hasSignatureAttribute,
        ...defaultSettings,
        ...settings,
        onSignEndAction,
        ariaRequired: dynamic.available(ariaRequired),
        ariaLabel: ariaLabel ? dynamic.available(ariaLabel) : undefined
    };
    return { props, saved, hasSignature, log, clear };
}

/**
 * Draws a stroke on the widget's canvas with the same pointer events a mouse produces, so the real pad records it
 * and the widget saves the image.
 */
export async function drawSample(root: ParentNode, shape: "wave" | "line" = "wave"): Promise<void> {
    const canvas = root.querySelector<HTMLCanvasElement>("canvas.widget-signature-canvas");
    if (!canvas) {
        return;
    }
    const box = canvas.getBoundingClientRect();
    const steps = 48;
    const at = (t: number): { clientX: number; clientY: number } => ({
        clientX: box.left + box.width * (0.12 + 0.76 * t),
        clientY: box.top + box.height * (shape === "wave" ? 0.5 + 0.22 * Math.sin(t * Math.PI * 4) : 0.6)
    });
    const fire = (type: string, target: EventTarget, t: number): void => {
        target.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                cancelable: true,
                pointerId: 1,
                pointerType: "mouse",
                isPrimary: true,
                buttons: type === "pointerup" ? 0 : 1,
                ...at(t)
            })
        );
    };
    fire("pointerdown", canvas, 0);
    for (let step = 1; step <= steps; step++) {
        await new Promise(resolve => setTimeout(resolve, 8));
        fire("pointermove", canvas, step / steps);
    }
    fire("pointerup", canvas, 1);
}
