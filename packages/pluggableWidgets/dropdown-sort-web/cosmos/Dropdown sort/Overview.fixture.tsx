import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { dropdownSortPaneTitle, dropdownSortTabs } from "../dropdownSortPane";
import { defaultTexts, SortDemo, SortTexts } from "../SortDemo";

export default function Overview(): ReactElement {
    const [texts, setTexts] = useState<SortTexts>(defaultTexts);
    const tabs = dropdownSortTabs(texts, (key, value) => setTexts(current => ({ ...current, [key]: value })));
    return (
        <StudioPro title={dropdownSortPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Drop-down sort is for.</strong> It lets the end user choose which attribute a Gallery
                is sorted by, and switch between ascending and descending order. A Mendix developer places it in the
                Gallery's filter area and lists the attributes people may sort by, with a caption for each. The Gallery
                does the sorting on its own data source, so it keeps paging through the sorted result.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <SortDemo key={JSON.stringify(texts)} texts={texts} open />
        </StudioPro>
    );
}
