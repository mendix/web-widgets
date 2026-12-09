import { ReactElement } from "react";
import { SkipLinkPreviewProps } from "../typings/SkipLinkProps";

export const preview = (props: SkipLinkPreviewProps): ReactElement => {
    const labelFor = (text: string): string => [props.skipToPrefix, text].filter(Boolean).join(" ");
    const links = [
        { text: labelFor(props.linkText), targetId: props.mainContentId },
        ...props.listContentId.map(item => ({
            text: labelFor(item.linkTextInList || item.contentIdInList),
            targetId: item.contentIdInList
        }))
    ];

    return (
        <div
            className={`widget-skip-link-container widget-skip-link-preview ${props.className}`}
            style={props.styleObject}
        >
            {links.map(link => (
                <a key={`${link.targetId}:${link.text}`} className="widget-skip-link" href={`#${link.targetId}`}>
                    {link.text}
                </a>
            ))}
        </div>
    );
};

export function getPreviewCss(): string {
    return require("./ui/SkipLink.scss");
}
