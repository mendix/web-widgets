import { ReactElement, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import type {
    ClickCloseOnEnum,
    ClippingStrategyEnum,
    HoverCloseOnEnum,
    PositionEnum,
    TriggerEnum
} from "../../typings/PopupMenuProps";
import { Demo } from "../Demo";
import { PersonItem } from "../items";
import { popupMenuPaneTitle, popupMenuTabs } from "../popupMenuPane";
import { buildPopupMenuProps, PopupMenuOptions } from "../usePopupMenu";

interface Settings {
    advancedMode: boolean;
    trigger: TriggerEnum;
    clickCloseOn: ClickCloseOnEnum;
    hoverCloseOn: HoverCloseOnEnum;
    position: PositionEnum;
    clippingStrategy: ClippingStrategyEnum;
}

const optionsFor = (settings: Settings): PopupMenuOptions => ({
    ...settings,
    custom: [
        { label: "Ana Ribeiro", content: <PersonItem name="Ana Ribeiro" role="Designer" /> },
        { label: "Leo Costa", content: <PersonItem name="Leo Costa" role="Developer" /> },
        { label: "Mia Jansen", content: <PersonItem name="Mia Jansen" role="Product owner" /> }
    ]
});

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        advancedMode: false,
        trigger: "onclick",
        clickCloseOn: "onClickAnywhere",
        hoverCloseOn: "onHoverLeave",
        position: "bottom",
        clippingStrategy: "absolute"
    });
    const [applied, setApplied] = useState(settings);
    const tabs = popupMenuTabs(buildPopupMenuProps(optionsFor(settings)), (key, value) => {
        const next = { ...settings, [key]: value } as Settings;
        setSettings(next);
        if (errorsIn(popupMenuTabs(buildPopupMenuProps(optionsFor(next)))).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={popupMenuPaneTitle} tabs={tabs} defaultOpen>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Demo
                key={JSON.stringify(applied)}
                options={optionsFor(applied)}
                hint={
                    <>
                        <strong>What the Pop-up menu is for.</strong> It opens a short list of actions from another
                        widget, such as a button, an icon or a row. A Mendix developer places the widget that opens it,
                        then adds buttons and dividers with a caption, a style and an action, or turns on the advanced
                        options to build each item from widgets. It suits actions that belong to one thing on the page
                        and don&apos;t need a place of their own.
                    </>
                }
            />
        </StudioPro>
    );
}
