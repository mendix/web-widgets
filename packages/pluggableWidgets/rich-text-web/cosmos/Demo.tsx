import { ReactElement } from "react";
import { SavedValue, useRichText } from "./useRichText";
import RichText from "../src/RichText";
import type { RichTextContainerProps } from "../typings/RichTextProps";

export function Demo({
    overrides,
    html,
    readOnly,
    validation,
    showSaved = false
}: {
    overrides?: Partial<RichTextContainerProps>;
    html?: string;
    readOnly?: boolean;
    validation?: string;
    showSaved?: boolean;
}): ReactElement {
    const { props, saved } = useRichText(overrides, { html, readOnly, validation });
    return (
        <div style={{ maxWidth: 720 }}>
            <RichText {...props} />
            {showSaved && <SavedValue html={saved} />}
        </div>
    );
}
