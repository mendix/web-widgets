import { ReactElement, useMemo, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { isVoidElement } from "../../src/utils/props-utils";
import { Demo } from "../Demo";
import { defaultSettings, htmlElementPaneTitle, htmlElementTabs, PaneSettings } from "../htmlElementPane";
import { AttributeSetup, EventSetup } from "../useHtmlElement";

const docs = "https://docs.mendix.com/appstore/widgets/htmlelement/";

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const [applied, setApplied] = useState(settings);
    const attributes = useMemo(
        (): AttributeSetup[] =>
            settings.repeat
                ? [
                      { name: "href", value: row => row.url },
                      { name: "title", value: row => row.note }
                  ]
                : [
                      { name: "href", value: docs },
                      { name: "title", value: "Opens the documentation" }
                  ],
        [settings.repeat]
    );
    // Studio Pro hides the content settings of a void element such as img, because it cannot have content.
    const tag = applied.tagName === "__customTag__" ? applied.tagNameCustom : applied.tagName;
    const noContent = isVoidElement(tag);
    const events: EventSetup[] = useMemo(() => [{ name: "onClick", preventDefault: true }], []);
    const tabs = htmlElementTabs({ ...settings }, attributes, events, (key, value) => {
        const names: Record<string, keyof PaneSettings> = {
            tagName: "tagName",
            tagNameCustom: "tagNameCustom",
            tagUseRepeat: "repeat",
            tagContentMode: "mode",
            html: "html",
            sanitizationConfigFull: "sanitization"
        };
        const name = names[key];
        if (!name) {
            return;
        }
        const next = { ...settings, [name]: value } as PaneSettings;
        setSettings(next);
        if (errorsIn(htmlElementTabs(next, attributes, events)).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={htmlElementPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the HTML element is for.</strong> It draws any HTML element in a page: a heading, a link, a
                list item or any tag a developer types. The developer chooses the tag, fills it with widgets or HTML,
                adds attributes such as a title or an address, and can run an action on events such as a click. It suits
                things the standard widgets cannot draw, such as a link that opens in a new tab or a heading at an exact
                level. HTML text is cleaned before it is shown, so scripts do not run.
            </p>
            <Demo
                key={JSON.stringify(applied)}
                showLog
                showMarkup
                tagName={applied.tagName}
                tagNameCustom={applied.tagNameCustom}
                repeat={applied.repeat}
                mode={noContent ? "container" : applied.mode}
                html={applied.html}
                content={noContent ? undefined : "Open the documentation"}
                rowContent={row => (noContent ? undefined : row.title)}
                rowHtml={row => `<strong>${row.title}</strong> ${row.note}`}
                className={applied.repeat ? "he-card" : ""}
                attributes={attributes}
                events={events}
                sanitization={applied.sanitization}
            />
        </StudioPro>
    );
}
