import { ReactElement, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import type { ArrowPositionEnum, OpenOnEnum, RenderMethodEnum, TooltipPositionEnum } from "../../typings/TooltipProps";
import { Demo, RichContent } from "../Demo";
import { tooltipPaneTitle, tooltipTabs } from "../tooltipPane";
import { tooltipProps } from "../useTooltip";

interface Settings {
    renderMethod: RenderMethodEnum;
    text: string;
    tooltipPosition: TooltipPositionEnum;
    arrowPosition: ArrowPositionEnum;
    openOn: OpenOnEnum;
}

const propsFor = (settings: Settings): ReturnType<typeof tooltipProps> =>
    tooltipProps({ ...settings, content: <RichContent /> });

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        renderMethod: "text",
        text: "Saves your changes",
        tooltipPosition: "top",
        arrowPosition: "none",
        openOn: "hoverFocus"
    });
    const [applied, setApplied] = useState(settings);
    const tabs = tooltipTabs(propsFor(settings), (key, value) => {
        const next = { ...settings, [key === "textMessage" ? "text" : key]: value } as Settings;
        setSettings(next);
        if (errorsIn(tooltipTabs(propsFor(next))).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={tooltipPaneTitle} tabs={tabs} defaultOpen>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Demo
                key={JSON.stringify(applied)}
                props={propsFor(applied)}
                hint={
                    <>
                        <strong>What the Tooltip is for.</strong> It shows a short text, or any widgets, in a small box
                        next to another widget, such as a button, an icon or an input. A Mendix developer places the
                        widget that should trigger it, writes the text with a text template or builds the content from
                        widgets, and chooses the side, where the arrow sits and what opens it: hover, focus or a click.
                        It suits help that people only need now and then. Keep anything important in the page itself.
                    </>
                }
            />
        </StudioPro>
    );
}
