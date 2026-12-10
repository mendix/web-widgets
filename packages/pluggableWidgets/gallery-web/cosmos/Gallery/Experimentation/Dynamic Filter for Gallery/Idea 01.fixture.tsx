import { ReactElement, useMemo } from "react";
import { useFixtureInput } from "@mendix/component-tests/cosmos";
import { apply, FilterBar, useFilters } from "./filters";
import { IdeaNote } from "./rules";
import { Gallery } from "../../../../src/Gallery";
import { galleryPaneTitle, galleryTabs, withProposal } from "../../../galleryPane";
import { products } from "../../../products";
import { placementProperty, StudioPro, yesNoProperty } from "../../../StudioPro";
import { useGallery } from "../../../useGallery";

export default function FilterBarIdea(): ReactElement {
    const [showSearch, setShowSearch] = useFixtureInput("show search", true);
    const [showCount, setShowCount] = useFixtureInput("show result count", true);
    const [shown, setShown] = useFixtureInput("show filter bar", true);
    const [filters, setFilters] = useFilters();
    const rows = useMemo(() => products.filter(apply(filters)), [filters]);
    const props = useGallery(rows);
    const tabs = withProposal(galleryTabs(props), {
        caption: "Filter bar",
        groups: [
            {
                caption: "Filter bar",
                properties: [
                    placementProperty("bar", "Show filter bar", shown, setShown),
                    yesNoProperty("search", "Show search", showSearch, setShowSearch),
                    yesNoProperty("count", "Show result count", showCount, setShowCount)
                ]
            },
            {
                caption: "Quick filters",
                properties: [
                    {
                        key: "quickFilters",
                        caption: "Quick filters",
                        table: {
                            columns: ["Attribute", "Label", "Control"],
                            rows: [
                                ["Category (Enumeration)", "Category", "One chip per value"],
                                ["InStock (Boolean)", "In stock", "Toggle chip"]
                            ]
                        }
                    }
                ]
            }
        ]
    });
    return (
        <StudioPro title={galleryPaneTitle} tabs={tabs} startTab="Filter bar">
            <IdeaNote title="Idea 01 · Filter bar with chips.">
                One search box and quick-filter chips above the cards. Familiar from shops, takes one line and works on
                mobile.
            </IdeaNote>
            <Gallery
                {...props}
                filtersPlaceholder={
                    shown ? (
                        <FilterBar
                            filters={filters}
                            onChange={setFilters}
                            total={rows.length}
                            showSearch={showSearch}
                            showCount={showCount}
                        />
                    ) : undefined
                }
            />
        </StudioPro>
    );
}
