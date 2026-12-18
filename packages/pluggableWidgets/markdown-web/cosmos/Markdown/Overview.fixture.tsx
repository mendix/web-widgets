import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import Markdown from "../../src/Markdown";
import { markdownPaneTitle, markdownTabs } from "../markdownPane";
import { samples } from "../samples";
import { markdownProps } from "../useMarkdown";

export default function Overview(): ReactElement {
    const [text, setText] = useState(samples["Release notes"]);
    return (
        <StudioPro title={markdownPaneTitle} tabs={markdownTabs()} defaultOpen>
            <p className="proto-idea">
                <strong>What the Markdown viewer is for.</strong> It shows text written in Markdown as formatted text:
                headings, bold and italic, lists, links, tables, code and formulas. A Mendix developer binds it to a
                string attribute, and an unlimited string is the best fit. The widget only displays the text and never
                changes it. Page authors can write the text in a simple way, and the layout comes from the theme. HTML
                tags in the text are shown as text, not run.
            </p>
            <div className="markdown-demo">
                <div className="markdown-editor">
                    <label htmlFor="markdown-sample">Task.Description (the value the widget reads)</label>
                    <select
                        id="markdown-sample"
                        value=""
                        onChange={event => event.target.value && setText(samples[event.target.value])}
                    >
                        <option value="">Load a sample text…</option>
                        {Object.keys(samples).map(name => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </select>
                    <textarea
                        aria-label="Task.Description"
                        rows={12}
                        value={text}
                        onChange={event => setText(event.target.value)}
                    />
                </div>
                <section className="markdown-box">
                    <h4>What the widget shows</h4>
                    <Markdown {...markdownProps(text)} />
                </section>
            </div>
        </StudioPro>
    );
}
