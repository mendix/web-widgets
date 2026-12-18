import { ReactElement, useMemo, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { textFilterPaneTitle, textFilterTabs } from "../textFilterPane";
import { FilterGrid, textFilter, textFilterProps, TextFilterSettings } from "../useTextFilter";

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<TextFilterSettings>({ delay: 300 });
    const [applied, setApplied] = useState(settings);
    const filter = useMemo(() => textFilter(applied), [applied]);
    const tabs = textFilterTabs(textFilterProps(settings), (key, value) => {
        const next = { ...settings, [key]: value } as TextFilterSettings;
        setSettings(next);
        if (errorsIn(textFilterTabs(textFilterProps(next))).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={textFilterPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Text filter is for.</strong> It lets the people using an app narrow a list by typing
                text. A Mendix developer places it in the Filter placeholder of a Data grid 2 column, where it filters
                on that column&apos;s attribute, or in the filters of a Gallery, where the developer chooses the
                attributes. A menu lets the user choose how the text is compared (contains, starts with, equals and so
                on), and the filter applies shortly after typing stops. It can start with a default value, remember the
                last value in an attribute and run an action when it changes.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <FilterGrid key={JSON.stringify(applied)} filter={filter} />
        </StudioPro>
    );
}
