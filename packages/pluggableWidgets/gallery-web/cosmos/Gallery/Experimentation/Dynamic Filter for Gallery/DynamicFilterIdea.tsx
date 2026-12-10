import { ReactElement, ReactNode } from "react";
import { useFixtureInput, useFixtureSelect } from "@mendix/component-tests/cosmos";
import {
    ActiveDisplay,
    ActiveFilters,
    dynamicFilteringTab,
    FilterButton,
    FilterPanel,
    IdeaNote,
    PanelKind,
    Trigger,
    useRuleFilter
} from "./rules";
import { Gallery } from "../../../../src/Gallery";
import { galleryPaneTitle, galleryTabs, withProposal } from "../../../galleryPane";
import { products } from "../../../products";
import { StudioPro } from "../../../StudioPro";
import { useGallery } from "../../../useGallery";

const defaults: Record<Trigger, { panel: PanelKind; display: ActiveDisplay }> = {
    bar: { panel: "popover", display: "chips" },
    floating: { panel: "drawer", display: "chips" },
    own: { panel: "dialog", display: "summary line" }
};

function startingWith<T>(first: T, all: T[]): T[] {
    return [first, ...all.filter(value => value !== first)];
}

/** One Gallery with the proposed "Dynamic filtering" properties. Each idea starts from a different trigger. */
export function DynamicFilterIdea({
    trigger: startTrigger,
    title,
    children
}: {
    trigger: Trigger;
    title: string;
    children: ReactNode;
}): ReactElement {
    const enabled = useFixtureInput("enable dynamic filtering", true);
    const [trigger, setTrigger] = useFixtureSelect<Trigger>("show trigger", {
        options: startingWith(startTrigger, ["bar", "floating", "own"])
    });
    const position = useFixtureSelect<"right" | "left">("button position", { options: ["right", "left"] });
    const caption = useFixtureInput("button caption", "Filter");
    const [chosenPanel, setPanel] = useFixtureSelect<PanelKind>("open panel as", {
        options: startingWith(defaults[startTrigger].panel, ["popover", "drawer", "dialog"])
    });
    const display = useFixtureSelect<ActiveDisplay>("show active filters", {
        options: startingWith(defaults[startTrigger].display, ["chips", "summary line", "count on the button only"])
    });
    const filter = useRuleFilter();
    const props = useGallery(enabled[0] ? filter.rows : products);

    // Only the built-in button has something to open a popover next to.
    const panelKinds: PanelKind[] = trigger === "bar" ? ["popover", "drawer", "dialog"] : ["drawer", "dialog"];
    const panel = panelKinds.includes(chosenPanel) ? chosenPanel : defaults[trigger].panel;
    const tabs = withProposal(
        galleryTabs(props),
        dynamicFilteringTab({
            enabled,
            trigger: [trigger, setTrigger],
            filter,
            panel: [panel, setPanel],
            panelKinds,
            display,
            position,
            caption
        })
    );

    const active = <ActiveFilters filter={filter} display={display[0]} />;
    const showsActive = filter.active.length > 0 && display[0] !== "count on the button only";
    let gallery: ReactElement;
    if (!enabled[0]) {
        gallery = <Gallery {...props} />;
    } else if (trigger === "bar") {
        const row = (
            <div className={`proto-filter-row proto-filter-row-${position[0]}`}>
                <div className="proto-anchor">
                    <FilterButton filter={filter} caption={caption[0]} />
                    <FilterPanel filter={filter} kind={panel} />
                </div>
                {active}
            </div>
        );
        gallery = <Gallery {...props} filtersPlaceholder={row} />;
    } else {
        gallery = (
            <>
                {trigger === "own" && (
                    <div className="proto-page-title">
                        <div>
                            <h2>Products</h2>
                            <p>Spring collection</p>
                        </div>
                        <FilterButton filter={filter} caption="Filter products" variant="primary" />
                    </div>
                )}
                <Gallery {...props} filtersPlaceholder={showsActive ? active : undefined} />
                {trigger === "floating" && (
                    <div className="proto-floating">
                        <FilterButton filter={filter} caption={caption[0]} variant="floating" />
                    </div>
                )}
                <FilterPanel filter={filter} kind={panel} />
            </>
        );
    }
    return (
        <StudioPro title={galleryPaneTitle} tabs={tabs} startTab="Dynamic filtering">
            <IdeaNote title={title}>{children}</IdeaNote>
            {gallery}
        </StudioPro>
    );
}
