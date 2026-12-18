import { ActionValue } from "mendix";
import { ReactElement, useLayoutEffect, useMemo, useState } from "react";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { article } from "./content";
import type { RichTextContainerProps } from "../typings/RichTextProps";

/** The widget's properties with the values RichText.xml gives them. */
export const defaultProps: Omit<RichTextContainerProps, "stringAttribute"> = {
    name: "richText1",
    id: "richText1",
    preset: "basic",
    toolbarLocation: "top",
    widthUnit: "percentage",
    width: 100,
    heightUnit: "pixels",
    height: 250,
    minHeightUnit: "pixels",
    minHeight: 250,
    maxHeightUnit: "none",
    maxHeight: 250,
    OverflowY: "auto",
    toolbarConfig: "basic",
    history: true,
    fontStyle: true,
    fontScript: true,
    fontColor: true,
    code: true,
    indent: true,
    embed: true,
    align: true,
    list: true,
    remove: true,
    header: true,
    view: true,
    tableBetter: true,
    helpButton: true,
    advancedConfig: [],
    readOnlyStyle: "text",
    onChangeType: "onLeave",
    enableStatusBar: false,
    statusBarContent: "wordCount",
    dialogStyle: "inline",
    spellCheck: false,
    customFonts: [],
    enableDefaultUpload: true,
    linkValidation: true,
    styleDataFormat: "inline"
};

interface Attribute {
    html?: string;
    readOnly?: boolean;
    validation?: string;
}

/**
 * The widget's props, with an attribute that does what a Mendix one does: the widget calls setValue, and the value
 * comes back to it as a new object. `saved` is what the widget has written to it.
 */
export function useRichText(
    overrides: Partial<RichTextContainerProps> = {},
    { html = article, readOnly = false, validation }: Attribute = {}
): { props: RichTextContainerProps; saved: string } {
    const [saved, setSaved] = useState(html);
    // The toolbar labels follow the page language.
    useLayoutEffect(() => {
        document.documentElement.lang ||= "en";
    }, []);
    const stringAttribute = useMemo(() => {
        const builder = new EditableValueBuilder<string>().withValue(saved).withValidation(validation);
        const value = (readOnly ? builder.isReadOnly() : builder).build();
        return { ...value, setValue: (next?: string) => setSaved(next ?? "") };
    }, [saved, readOnly, validation]);
    return { props: { ...defaultProps, ...overrides, stringAttribute }, saved };
}

/** An action the widget runs, and the list of what it ran. */
export function useActionLog(): {
    log: Array<{ id: number; name: string }>;
    action: (name: string) => ActionValue;
} {
    const [log, setLog] = useState<Array<{ id: number; name: string }>>([]);
    return {
        log,
        action: name => ({
            canExecute: true,
            isExecuting: false,
            execute: () => setLog(entries => [...entries, { id: entries.length, name }])
        })
    };
}

export function SavedValue({ html, title = "Saved in the attribute" }: { html: string; title?: string }): ReactElement {
    return (
        <div className="proto-value">
            <h4>{title}</h4>
            <pre>{html}</pre>
        </div>
    );
}
