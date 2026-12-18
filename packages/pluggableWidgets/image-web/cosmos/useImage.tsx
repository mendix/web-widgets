import { ActionValue, DynamicValue, WebIcon, WebImage } from "mendix";
import { CSSProperties, ReactNode, useCallback, useMemo, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import badge from "./images/badge.svg?no-inline";
import defaultImage from "./images/default.svg?no-inline";
import landscape from "./images/landscape.svg?no-inline";
import large from "./images/large.svg?no-inline";
import portrait from "./images/portrait.svg?no-inline";
import small from "./images/small.svg?no-inline";
import type { DatasourceEnum, ImageContainerProps, OnClickTypeEnum } from "../typings/ImageProps";

const files = { landscape, portrait, small, large, default: defaultImage, badge };

export type SampleName = keyof typeof files;

export const sampleCaptions: Record<SampleName, string> = {
    landscape: "Landscape, 800 × 500",
    portrait: "Portrait, 400 × 600",
    small: "Small, 120 × 80",
    large: "Large, 1600 × 1000",
    default: "Default image, 400 × 300",
    badge: "Round icon, 48 × 48"
};

/** The widget turns an address into a URL object when it shows a thumbnail, so the address has to be absolute. */
export function sample(name: SampleName): string {
    return new URL(files[name], document.baseURI).href;
}

/** An address that no file answers, to show a picture that does not load. */
export function brokenAddress(): string {
    return new URL("images/not-there.svg", document.baseURI).href;
}

export interface LogEntry {
    id: number;
    text: string;
}

export type ValueState = "available" | "loading" | "unavailable" | "empty";

export interface ImageOptions {
    source?: DatasourceEnum;
    /** The sample the Image source or the Image URL holds. `broken` is an address that does not load. */
    picture?: SampleName | "broken";
    /** `empty` is an available value without a picture, `unavailable` is a value that is not there. */
    pictureState?: ValueState;
    /** The Default image, shown when the Image source is unavailable. */
    defaultPicture?: SampleName;
    icon?: "glyph" | "image";
    background?: boolean;
    content?: ReactNode;
    onClickType?: OnClickTypeEnum;
    /** `run` gives the widget an On click action that writes to the log, `blocked` one that cannot run. */
    action?: "none" | "run" | "blocked";
    /** `null` leaves the alternative text property without a value. */
    alt?: string | null;
    className?: string;
    style?: CSSProperties;
    tabIndex?: number;
    /** Any other prop of the widget, for example the width and height settings. */
    props?: Partial<ImageContainerProps>;
}

const glyph: WebIcon = { type: "glyph", iconClass: "glyphicon-star" };

function valueOf<T>(state: ValueState, value: T | undefined): DynamicValue<T> {
    if (state === "loading") {
        return dynamic.loading<T>();
    }
    if (state === "unavailable") {
        return dynamic.unavailable<T>();
    }
    return dynamic.available(state === "empty" ? undefined : value) as DynamicValue<T>;
}

/** The widget's props, with an On click action that adds a line to `log` each time the widget runs it. */
export function useImage({
    source = "imageUrl",
    picture = "landscape",
    pictureState = "available",
    defaultPicture,
    icon = "glyph",
    background = false,
    content,
    onClickType = "action",
    action = "none",
    alt = "A drawing of two mountains and a sun",
    className = "",
    style,
    tabIndex,
    props: overrides
}: ImageOptions = {}): { props: ImageContainerProps; log: LogEntry[] } {
    const [log, setLog] = useState<LogEntry[]>([]);
    const run = useCallback(
        () => setLog(entries => [...entries, { id: entries.length + 1, text: `On click ran (${entries.length + 1})` }]),
        []
    );
    const onClick: ActionValue | undefined = useMemo(
        () => (action === "none" ? undefined : { canExecute: action === "run", isExecuting: false, execute: run }),
        [action, run]
    );
    const address = picture === "broken" ? brokenAddress() : sample(picture);
    const imageValue: WebImage = { uri: address };
    const iconValue: WebIcon = icon === "glyph" ? glyph : { type: "image", iconUrl: sample("badge") };

    const props: ImageContainerProps = {
        name: "image1",
        class: className,
        style,
        tabIndex,
        datasource: source,
        imageObject: source === "image" ? valueOf<WebImage>(pictureState, imageValue) : undefined,
        defaultImageDynamic: defaultPicture ? dynamic.available<WebImage>({ uri: sample(defaultPicture) }) : undefined,
        imageUrl: source === "imageUrl" ? valueOf<string>(pictureState, address) : undefined,
        imageIcon: source === "icon" ? dynamic.available(iconValue) : undefined,
        isBackgroundImage: background,
        children: content,
        onClickType,
        onClick,
        alternativeText: alt === null ? undefined : dynamic.available(alt),
        widthUnit: "auto",
        width: 100,
        heightUnit: "auto",
        height: 100,
        minHeightUnit: "none",
        minHeight: 0,
        maxHeightUnit: "none",
        maxHeight: 250,
        iconSize: 14,
        displayAs: "fullImage",
        responsive: true,
        ...overrides
    };
    return { props, log };
}
