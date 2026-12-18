import { ReactElement, ReactNode } from "react";
import { markdownProps, ValueStatus } from "./useMarkdown";
import Markdown from "../src/Markdown";

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

/**
 * The real widget next to the Markdown text a developer would store in the attribute. `source` shows a shorter text
 * than the one the widget gets, for a text that holds a long data URL. `width` makes the widget's box narrow.
 */
export function Demo({
    markdown,
    source,
    status = "available",
    hint,
    showSource = true,
    width
}: {
    markdown: string | undefined;
    source?: string;
    status?: ValueStatus;
    hint?: ReactNode;
    showSource?: boolean;
    width?: number;
}): ReactElement {
    return (
        <div className="markdown-demo">
            {hint && <Hint>{hint}</Hint>}
            <div className={showSource ? "markdown-columns" : "markdown-columns markdown-single"}>
                {showSource && (
                    <section className="markdown-box">
                        <h4>Text in the attribute</h4>
                        <pre className="markdown-source">{source ?? markdown ?? "(no value)"}</pre>
                    </section>
                )}
                <section className="markdown-box" style={width ? { width } : undefined}>
                    <h4>What the widget shows</h4>
                    <Markdown {...markdownProps(markdown, status)} />
                </section>
            </div>
        </div>
    );
}
