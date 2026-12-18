import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { defaultSettings, type FilterSettings, SalaryGrid } from "../numberFilter";
import { numberFilterPaneTitle, numberFilterTabs } from "../numberFilterPane";

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<FilterSettings>(defaultSettings);
    const tabs = numberFilterTabs(settings, (key, value) => setSettings(current => ({ ...current, [key]: value })));
    return (
        <StudioPro title={numberFilterPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Number filter is for.</strong> It lets a person narrow a list by a number. A Mendix
                developer puts it in the Filter placeholder of a Data grid 2 column, and it filters by that
                column&apos;s number attribute (Integer, Long, Decimal or AutoNumber). The person picks a comparison,
                such as greater than or equal, and types a number, and the grid applies it after a short delay. It also
                works above a Gallery, linked to an attribute of the Gallery&apos;s items.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <SalaryGrid key={JSON.stringify(settings)} settings={settings} />
        </StudioPro>
    );
}
