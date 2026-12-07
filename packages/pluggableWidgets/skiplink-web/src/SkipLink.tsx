import { DynamicValue, ValueStatus } from "mendix";
import { ReactElement } from "react";
import { SkipLinkContainerProps } from "../typings/SkipLinkProps";
import { SkipLinkComponent, SkipLinkTarget } from "./components/SkipLinkComponent";

function textOf(value: DynamicValue<string>): string {
    return value.status === ValueStatus.Available ? value.value : "";
}

export function SkipLink(props: SkipLinkContainerProps): ReactElement {
    const prefix = textOf(props.skipToPrefix);
    const labelFor = (text: string): string => [prefix, text].filter(Boolean).join(" ");

    const links: SkipLinkTarget[] = [
        { text: labelFor(textOf(props.linkText)), targetId: props.mainContentId },
        ...props.listContentId
            .filter(item => item.contentIdInList.status === ValueStatus.Available && item.contentIdInList.value)
            .map(item => ({ text: labelFor(textOf(item.LinkTextInList)), targetId: item.contentIdInList.value! }))
    ];

    return (
        <SkipLinkComponent
            class={props.class}
            style={props.style}
            tabIndex={props.tabIndex}
            rootElementId={props.rootElementId}
            links={links}
        />
    );
}
