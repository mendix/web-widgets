import { WebIcon } from "mendix";
import { ReactNode, useCallback, useMemo, useState } from "react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import type {
    AccordionContainerProps,
    ExpandBehaviorEnum,
    GroupsType,
    HeaderHeadingEnum,
    InitialCollapsedStateEnum,
    LoadContentEnum,
    ShowIconEnum
} from "../typings/AccordionProps";

export interface GroupSpec {
    header: string;
    /** Content for the header instead of the text. */
    customHeader?: ReactNode;
    heading?: HeaderHeadingEnum;
    content?: ReactNode;
    start?: InitialCollapsedStateEnum;
    /** What the "Start as collapsed" expression returns when `start` is "dynamic". */
    startCollapsed?: boolean;
    visible?: boolean;
    dynamicClass?: string;
    loadContent?: LoadContentEnum;
    /** Binds the group to a Boolean attribute, which the page can change and the widget writes back to. */
    controlled?: boolean;
}

export interface AccordionSettings {
    collapsible?: boolean;
    expandBehavior?: ExpandBehaviorEnum;
    animate?: boolean;
    showIcon?: ShowIconEnum;
    animateIcon?: boolean;
    icon?: WebIcon;
    expandIcon?: WebIcon;
    collapseIcon?: WebIcon;
    className?: string;
}

export interface LogEntry {
    id: number;
    text: string;
}

function startsCollapsed({ start = "collapsed", startCollapsed = true }: GroupSpec): boolean {
    return start === "dynamic" ? startCollapsed : start === "collapsed";
}

/**
 * The widget's props. A group with `controlled` gets a "Collapsed" attribute that does what a Mendix one does: the
 * page can set it, and the widget calls setValue when a group has finished opening or closing.
 */
export function useAccordion(
    specs: GroupSpec[],
    settings: AccordionSettings = {}
): {
    props: AccordionContainerProps;
    log: LogEntry[];
    collapsed: boolean[];
    setCollapsed(index: number, collapsed: boolean): void;
} {
    const [collapsed, setCollapsed] = useState(() => specs.map(startsCollapsed));
    const [log, setLog] = useState<LogEntry[]>([]);
    const setGroupCollapsed = useCallback((index: number, next: boolean): void => {
        setCollapsed(current => current.map((value, at) => (at === index ? next : value)));
    }, []);
    const write = useCallback(
        (index: number, next?: boolean): void => {
            setGroupCollapsed(index, Boolean(next));
            setLog(entries => [
                ...entries,
                { id: entries.length + 1, text: `Group ${index + 1}: the widget set Collapsed to ${String(next)}` }
            ]);
        },
        [setGroupCollapsed]
    );
    const groups = useMemo(
        (): GroupsType[] =>
            specs.map((spec, index) => ({
                headerRenderMode: spec.customHeader ? "custom" : "text",
                headerText: dynamic.available(spec.header),
                headerHeading: spec.heading ?? "headingThree",
                headerContent: spec.customHeader,
                content: spec.content,
                visible: dynamic.available(spec.visible ?? true),
                dynamicClass: spec.dynamicClass === undefined ? undefined : dynamic.available(spec.dynamicClass),
                loadContent: spec.loadContent ?? "always",
                initialCollapsedState: spec.start ?? "collapsed",
                initiallyCollapsed: dynamic.available(spec.startCollapsed ?? true),
                collapsed: spec.controlled
                    ? {
                          ...new EditableValueBuilder<boolean>().withValue(collapsed[index]).build(),
                          setValue: (next?: boolean) => write(index, next)
                      }
                    : undefined
            })),
        [specs, collapsed, write]
    );
    const props: AccordionContainerProps = {
        name: "accordion1",
        class: settings.className ?? "",
        advancedMode: true,
        groups,
        collapsible: settings.collapsible ?? true,
        expandBehavior: settings.expandBehavior ?? "multipleExpanded",
        animate: settings.animate ?? true,
        showIcon: settings.showIcon ?? "right",
        icon: settings.icon ? dynamic.available(settings.icon) : undefined,
        expandIcon: settings.expandIcon ? dynamic.available(settings.expandIcon) : undefined,
        collapseIcon: settings.collapseIcon ? dynamic.available(settings.collapseIcon) : undefined,
        animateIcon: settings.animateIcon ?? true
    };
    return { props, log, collapsed, setCollapsed: setGroupCollapsed };
}
