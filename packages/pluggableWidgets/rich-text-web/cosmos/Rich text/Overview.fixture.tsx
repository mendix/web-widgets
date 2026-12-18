import { ReactElement, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import RichText from "../../src/RichText";
import type { RichTextContainerProps } from "../../typings/RichTextProps";
import { richTextPaneTitle, richTextTabs } from "../richTextPane";
import { SavedValue, useRichText } from "../useRichText";

type Settings = Partial<RichTextContainerProps>;

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({ preset: "standard" });
    const [applied, setApplied] = useState(settings);
    const { props, saved } = useRichText(applied);
    const tabs = richTextTabs({ ...props, ...settings }, (key, value) => {
        const next = { ...settings, [key]: value };
        setSettings(next);
        if (errorsIn(richTextTabs({ ...props, ...next })).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={richTextPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Rich text widget is for.</strong> It lets people write formatted text, with headings,
                lists, links and images, right in a page. A Mendix developer connects it to a string attribute (an
                unlimited string works best), picks a toolbar preset, and the widget keeps the formatted text in the
                attribute as HTML. It suits comments, descriptions, notes and articles. For plain text, a text box is
                simpler.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <RichText key={JSON.stringify(applied)} {...props} />
            <SavedValue html={saved} />
        </StudioPro>
    );
}
