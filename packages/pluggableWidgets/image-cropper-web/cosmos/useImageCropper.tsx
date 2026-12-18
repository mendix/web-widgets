import { Big } from "big.js";
import { ActionValue, DynamicValue, ValueStatus } from "mendix";
import { useCallback, useMemo, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type {
    AspectRatioEnum,
    CropShapeEnum,
    ImageCropperContainerProps,
    OutputFormatEnum,
    OutputSizeEnum,
    WheelZoomModeEnum
} from "../typings/ImageCropperProps";

export type SampleKind = "landscape" | "portrait";
export type SourceStatus = "available" | "loading" | "empty";

/** The settings of the Studio Pro pane. Text and numbers are plain values here, the widget gets them as Mendix values. */
export interface CropperSettings {
    cropShape: CropShapeEnum;
    aspectRatio: AspectRatioEnum;
    customAspectWidth: number;
    customAspectHeight: number;
    initialCropSize: number;
    boundaryWidth: number;
    boundaryHeight: number;
    resizableEnabled: boolean;
    enableRotation: boolean;
    enableGrayscale: boolean;
    showResetButton: boolean;
    zoomEnabled: boolean;
    showZoomSlider: boolean;
    wheelZoomMode: WheelZoomModeEnum;
    minZoom: number;
    maxZoom: number;
    outputFormat: OutputFormatEnum;
    outputQuality: number;
    outputSize: OutputSizeEnum;
    grayscaleCaption: string;
    resetCaption: string;
    zoomCaption: string;
    noImageCaption: string;
    rotateLeftLabel: string;
    rotateRightLabel: string;
    grayscaleAriaLabel: string;
    resetAriaLabel: string;
    zoomAriaLabel: string;
    onCrop: "nothing" | "microflow";
}

/** The values of ImageCropper.xml, except the canvas, which is smaller here so the widget fits beside the pane. */
export const defaultSettings: CropperSettings = {
    cropShape: "rect",
    aspectRatio: "free",
    customAspectWidth: 1,
    customAspectHeight: 1,
    initialCropSize: 80,
    boundaryWidth: 480,
    boundaryHeight: 360,
    resizableEnabled: true,
    enableRotation: true,
    enableGrayscale: false,
    showResetButton: true,
    zoomEnabled: true,
    showZoomSlider: true,
    wheelZoomMode: "onWithCtrl",
    minZoom: 1,
    maxZoom: 4,
    outputFormat: "png",
    outputQuality: 0.92,
    outputSize: "original",
    grayscaleCaption: "",
    resetCaption: "",
    zoomCaption: "",
    noImageCaption: "",
    rotateLeftLabel: "",
    rotateRightLabel: "",
    grayscaleAriaLabel: "",
    resetAriaLabel: "",
    zoomAriaLabel: "",
    onCrop: "nothing"
};

const samples = new Map<SampleKind, string>();

/** A picture drawn in code, so a page works offline. A grid with coordinates shows what a crop or a zoom kept. */
function sampleImage(kind: SampleKind): string {
    const cached = samples.get(kind);
    if (cached) {
        return cached;
    }
    const width = kind === "landscape" ? 1200 : 800;
    const height = kind === "landscape" ? 800 : 1100;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#3a6ea5");
    sky.addColorStop(0.55, "#f2c18d");
    sky.addColorStop(1, "#f7e6c8");
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#ffd25a";
    context.beginPath();
    context.arc(width * 0.72, height * 0.3, Math.min(width, height) * 0.11, 0, Math.PI * 2);
    context.fill();
    const hills = [
        ["#5a7d5a", 0.62, 0.1],
        ["#3f6444", 0.74, 0.14],
        ["#2b4a33", 0.86, 0.08]
    ] as const;
    for (const [color, top, amplitude] of hills) {
        context.fillStyle = color;
        context.beginPath();
        context.moveTo(0, height);
        for (let x = 0; x <= width; x += 20) {
            context.lineTo(x, height * (top + amplitude * Math.sin(x / (width / 5) + top * 9)));
        }
        context.lineTo(width, height);
        context.closePath();
        context.fill();
    }
    context.strokeStyle = "rgba(255,255,255,0.45)";
    context.fillStyle = "rgba(255,255,255,0.9)";
    context.font = "bold 22px sans-serif";
    context.lineWidth = 1;
    for (let x = 0; x <= width; x += 100) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, height);
        context.stroke();
        context.fillText(String(x), x + 6, 26);
    }
    for (let y = 100; y <= height; y += 100) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
        context.fillText(String(y), 6, y - 8);
    }
    context.font = "bold 40px sans-serif";
    context.fillText(`Sample photo ${width} × ${height}`, 24, height - 28);
    const uri = canvas.toDataURL("image/png");
    samples.set(kind, uri);
    return uri;
}

export interface LogEntry {
    id: number;
    text: string;
}

export interface SavedResult {
    file: File;
    count: number;
}

export interface CropperOptions {
    sample?: SampleKind;
    status?: SourceStatus;
    readOnly?: boolean;
    /** Gives the widget a "On crop" action that writes to the log. */
    withAction?: boolean;
}

const dynamicText = (text: string): DynamicValue<string> | undefined => (text ? dynamic.available(text) : undefined);

/**
 * The widget's props. The image works as a Mendix one does: the widget saves its result with setValue, and the bound
 * address stays as it was until the app commits, so `saved` is what the widget asked to save.
 */
export function useImageCropper(
    overrides: Partial<CropperSettings> = {},
    { sample = "landscape", status = "available", readOnly = false, withAction = false }: CropperOptions = {}
): { props: ImageCropperContainerProps; saved: SavedResult | undefined; log: LogEntry[] } {
    const settings = { ...defaultSettings, ...overrides };
    const [saved, setSaved] = useState<SavedResult | undefined>();
    const [log, setLog] = useState<LogEntry[]>([]);
    const uri = status === "available" ? sampleImage(sample) : undefined;
    const setValue = useCallback((file: File | undefined) => {
        if (file) {
            setSaved(previous => ({ file, count: (previous?.count ?? 0) + 1 }));
        }
    }, []);
    const image = useMemo(
        () =>
            ({
                status: status === "loading" ? ValueStatus.Loading : ValueStatus.Available,
                value: uri ? { uri, name: "photo.png" } : undefined,
                readOnly,
                validation: undefined,
                setValidator: () => undefined,
                setValue,
                setThumbnailSize: () => undefined
            }) as unknown as ImageCropperContainerProps["image"],
        [status, uri, readOnly, setValue]
    );
    const run = useCallback(
        () =>
            setLog(entries => [
                ...entries,
                { id: entries.length + 1, text: "On crop ran: the cropped image was saved" }
            ]),
        []
    );
    const onCropAction: ActionValue | undefined = useMemo(
        () =>
            withAction || settings.onCrop === "microflow"
                ? { canExecute: true, isExecuting: false, execute: run }
                : undefined,
        [withAction, settings.onCrop, run]
    );
    const props: ImageCropperContainerProps = {
        name: "imageCropper1",
        class: "",
        image,
        cropShape: settings.cropShape,
        aspectRatio: settings.aspectRatio,
        customAspectWidth: dynamic.available(new Big(settings.customAspectWidth)),
        customAspectHeight: dynamic.available(new Big(settings.customAspectHeight)),
        initialCropSize: settings.initialCropSize,
        onCropAction,
        boundaryWidth: settings.boundaryWidth,
        boundaryHeight: settings.boundaryHeight,
        resizableEnabled: settings.resizableEnabled,
        enableRotation: settings.enableRotation,
        enableGrayscale: settings.enableGrayscale,
        showResetButton: settings.showResetButton,
        zoomEnabled: settings.zoomEnabled,
        showZoomSlider: settings.showZoomSlider,
        wheelZoomMode: settings.wheelZoomMode,
        minZoom: new Big(settings.minZoom),
        maxZoom: new Big(settings.maxZoom),
        grayscaleCaption: dynamicText(settings.grayscaleCaption),
        resetCaption: dynamicText(settings.resetCaption),
        zoomCaption: dynamicText(settings.zoomCaption),
        noImageCaption: dynamicText(settings.noImageCaption),
        rotateLeftLabel: dynamicText(settings.rotateLeftLabel),
        rotateRightLabel: dynamicText(settings.rotateRightLabel),
        grayscaleAriaLabel: dynamicText(settings.grayscaleAriaLabel),
        resetAriaLabel: dynamicText(settings.resetAriaLabel),
        zoomAriaLabel: dynamicText(settings.zoomAriaLabel),
        outputFormat: settings.outputFormat,
        outputQuality: new Big(settings.outputQuality),
        outputSize: settings.outputSize
    };
    return { props, saved, log };
}
