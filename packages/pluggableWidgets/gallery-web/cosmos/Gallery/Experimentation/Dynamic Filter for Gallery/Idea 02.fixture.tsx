import { ReactElement, useMemo } from "react";
import { useFixtureInput } from "@mendix/component-tests/cosmos";
import { apply, Facets, useFilters } from "./filters";
import { IdeaNote } from "./rules";
import { Gallery } from "../../../../src/Gallery";
import { galleryPaneTitle, galleryTabs, withProposal } from "../../../galleryPane";
import { products } from "../../../products";
import { placementProperty, StudioPro, yesNoProperty } from "../../../StudioPro";
import { useGallery } from "../../../useGallery";

export default function SidePanelIdea(): ReactElement {
    const [showSearch, setShowSearch] = useFixtureInput("show search", true);
    const [showCounts, setShowCounts] = useFixtureInput("show counts", true);
    const [shown, setShown] = useFixtureInput("show facet panel", true);
    const [filters, setFilters] = useFilters();
    const rows = useMemo(() => products.filter(apply(filters)), [filters]);
    const props = useGallery(rows);
    const tabs = withProposal(galleryTabs(props), {
        caption: "Facet panel",
        groups: [
            {
                caption: "Facet panel",
                properties: [
                    placementProperty("panel", "Show facet panel", shown, setShown, "Left of items"),
                    yesNoProperty("search", "Show search", showSearch, setShowSearch),
                    yesNoProperty("counts", "Show counts per value", showCounts, setShowCounts)
                ]
            },
            {
                caption: "Facets",
                properties: [
                    {
                        key: "facets",
                        caption: "Facets",
                        table: {
                            columns: ["Attribute", "Label", "Control"],
                            rows: [
                                ["Category (Enumeration)", "Category", "Checkbox list"],
                                ["InStock (Boolean)", "Availability", "Checkbox"],
                                ["Price (Decimal)", "Max price", "Dropdown"]
                            ]
                        }
                    }
                ]
            }
        ]
    });
    return (
        <StudioPro title={galleryPaneTitle} tabs={tabs} startTab="Facet panel">
            <IdeaNote title="Idea 02 · Side panel with facets.">
                Always-open filters with counts beside the cards. Best for catalogues with many values, but it takes
                horizontal space from the cards.
            </IdeaNote>
            {shown ? (
                <div className="proto-layout">
                    <Facets filters={filters} onChange={setFilters} showSearch={showSearch} showCounts={showCounts} />
                    <Gallery {...props} />
                </div>
            ) : (
                <Gallery {...props} />
            )}
        </StudioPro>
    );
}
