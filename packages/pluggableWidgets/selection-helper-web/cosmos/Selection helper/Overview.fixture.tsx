import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import type { RenderStyleEnum } from "../../typings/SelectionHelperProps";
import { GalleryHost, helperProps, Helper } from "../hosts";
import { selectionHelperPaneTitle, selectionHelperTabs } from "../selectionHelperPane";

interface Settings {
    renderStyle: RenderStyleEnum;
    caption: string;
}

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<Settings>({ renderStyle: "checkbox", caption: "Select all on this page" });
    const props = helperProps(settings.renderStyle, settings.caption);
    const tabs = selectionHelperTabs(props, settings.caption, (key, value) =>
        setSettings(current =>
            key === "checkboxCaption"
                ? { ...current, caption: String(value) }
                : { ...current, [key]: value as RenderStyleEnum }
        )
    );
    return (
        <StudioPro title={selectionHelperPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Selection helper is for.</strong> It adds a “select this whole page” control to the
                header of a Gallery or a Data grid 2 that allows selecting several items. A Mendix developer drops it
                into the header (the filters placeholder) of the list, and it selects every item on the current page, or
                clears them, and shows whether none, some or all of the items on the page are selected. It comes as a
                check box with a caption, or as your own widgets for each of the three states.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <GalleryHost key={JSON.stringify(settings)} helper={<Helper props={props} />} initialSelected={2} />
        </StudioPro>
    );
}
