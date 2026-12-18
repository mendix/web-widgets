import { ActionValue, DynamicValue } from "mendix";
import { ReactElement, ReactNode, useCallback, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type {
    BasicItemsType,
    ClickCloseOnEnum,
    ClippingStrategyEnum,
    CustomItemsType,
    HoverCloseOnEnum,
    ItemTypeEnum,
    PopupMenuContainerProps,
    PositionEnum,
    StyleClassEnum,
    TriggerEnum
} from "../typings/PopupMenuProps";

export interface LogEntry {
    id: number;
    text: string;
}

/** `run` gives an item an On click action that writes to the log, `blocked` one that cannot run. */
export type ActionKind = "run" | "none" | "blocked";

export interface BasicSpec {
    type?: ItemTypeEnum;
    caption?: string;
    style?: StyleClassEnum;
    /** `loading` gives the Visible expression no value yet. */
    visible?: boolean | "loading";
    action?: ActionKind;
}

export interface CustomSpec {
    /** The name of the item in the log. */
    label: string;
    content: ReactNode;
    visible?: boolean;
    action?: ActionKind;
}

export interface PopupMenuOptions {
    advancedMode?: boolean;
    basic?: BasicSpec[];
    custom?: CustomSpec[];
    trigger?: TriggerEnum;
    clickCloseOn?: ClickCloseOnEnum;
    hoverCloseOn?: HoverCloseOnEnum;
    position?: PositionEnum;
    clippingStrategy?: ClippingStrategyEnum;
    menuTrigger?: ReactNode;
    menuToggle?: boolean;
}

export const defaultBasic: BasicSpec[] = [
    { caption: "Edit" },
    { caption: "Duplicate" },
    { type: "divider" },
    { caption: "Archive" },
    { caption: "Delete", style: "dangerStyle" }
];

export function defaultTrigger(label = "Actions"): ReactElement {
    return (
        <button type="button" className="btn btn-default">
            {label}
        </button>
    );
}

const visibility = (visible: boolean | "loading" | undefined): DynamicValue<boolean> | undefined =>
    visible === undefined ? undefined : visible === "loading" ? dynamic.loading<boolean>() : dynamic.available(visible);

/** The widget's props for these options. An item action calls `record` with the name of the item. */
export function buildPopupMenuProps(
    {
        advancedMode = false,
        basic = defaultBasic,
        custom = [],
        trigger = "onclick",
        clickCloseOn = "onClickAnywhere",
        hoverCloseOn = "onHoverLeave",
        position = "bottom",
        clippingStrategy = "absolute",
        menuTrigger,
        menuToggle = false
    }: PopupMenuOptions = {},
    record: (text: string) => void = () => undefined
): PopupMenuContainerProps {
    const actionFor = (kind: ActionKind | undefined, label: string): ActionValue | undefined =>
        kind === "none"
            ? undefined
            : { canExecute: kind !== "blocked", isExecuting: false, execute: () => record(`Ran “${label}”`) };

    const basicItems: BasicItemsType[] = basic.map(item => ({
        itemType: item.type ?? "item",
        caption: item.type === "divider" ? undefined : dynamic.available(item.caption ?? "Item"),
        visible: visibility(item.visible),
        action: item.type === "divider" ? undefined : actionFor(item.action, item.caption ?? "Item"),
        styleClass: item.style ?? "defaultStyle"
    }));
    const customItems: CustomItemsType[] = custom.map(item => ({
        content: item.content,
        visible: visibility(item.visible),
        action: actionFor(item.action, item.label)
    }));

    return {
        name: "popupMenu1",
        class: "",
        advancedMode,
        menuTrigger: menuTrigger ?? defaultTrigger(),
        basicItems,
        customItems,
        trigger,
        clickCloseOn,
        hoverCloseOn,
        position,
        clippingStrategy,
        menuToggle
    };
}

/** The widget's props, with On click actions that add a line to `log` each time the widget runs one. */
export function usePopupMenu(options: PopupMenuOptions = {}): {
    props: PopupMenuContainerProps;
    log: LogEntry[];
    clearLog: () => void;
} {
    const [log, setLog] = useState<LogEntry[]>([]);
    const record = useCallback((text: string) => setLog(entries => [...entries, { id: entries.length + 1, text }]), []);
    return { props: buildPopupMenuProps(options, record), log, clearLog: () => setLog([]) };
}
