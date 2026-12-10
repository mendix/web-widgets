import { ReactElement, useMemo, useState } from "react";
import { useFixtureInput } from "@mendix/component-tests/cosmos";
import { IdeaNote } from "./rules";
import { Gallery } from "../../../../src/Gallery";
import { galleryPaneTitle, galleryTabs, withProposal } from "../../../galleryPane";
import { Product, products } from "../../../products";
import { choiceProperty, placementProperty, StudioPro } from "../../../StudioPro";
import { useGallery } from "../../../useGallery";

const presets: Array<{ label: string; xpath: string; test(product: Product): boolean }> = [
    { label: "All", xpath: "(no filter)", test: () => true },
    { label: "In stock", xpath: "[InStock = true()]", test: p => p.inStock },
    { label: "Under € 100", xpath: "[Price < 100]", test: p => p.price < 100 },
    { label: "Top rated", xpath: "[Rating >= 4.5]", test: p => p.rating >= 4.5 },
    {
        label: "Chairs & sofas",
        xpath: "[Category = 'Chairs' or Category = 'Sofas']",
        test: p => p.category === "Chairs" || p.category === "Sofas"
    }
];

export default function QuickViews(): ReactElement {
    const [shown, setShown] = useFixtureInput("show quick views", true);
    const [defaultView, setDefaultView] = useState(presets[0]);
    const [current, setCurrent] = useState(presets[0]);
    const rows = useMemo(() => (shown ? products.filter(current.test) : products), [shown, current]);
    const props = useGallery(rows);
    const views = (
        <div className="proto-chips" role="group" aria-label="Quick views">
            {presets.map(preset => (
                <button
                    key={preset.label}
                    type="button"
                    className="proto-chip"
                    aria-pressed={preset === current}
                    onClick={() => setCurrent(preset)}
                >
                    {preset.label}
                </button>
            ))}
        </div>
    );
    const tabs = withProposal(galleryTabs(props), {
        caption: "Quick views",
        groups: [
            {
                caption: "Quick views",
                properties: [
                    placementProperty("views", "Show quick views", shown, setShown),
                    choiceProperty(
                        "default",
                        "Default view",
                        defaultView.label,
                        presets.map(preset => [preset.label, preset.label]),
                        label => {
                            const preset = presets.find(candidate => candidate.label === label)!;
                            setDefaultView(preset);
                            setCurrent(preset);
                        }
                    )
                ]
            },
            {
                caption: "Views",
                properties: [
                    {
                        key: "views",
                        caption: "Views",
                        table: { columns: ["Label", "Filter (XPath)"], rows: presets.map(p => [p.label, p.xpath]) }
                    }
                ]
            }
        ]
    });
    return (
        <StudioPro title={galleryPaneTitle} tabs={tabs} startTab="Quick views">
            <IdeaNote title="Idea 08 · Quick views.">
                A row of presets the developer defines, each one a filter with a label. No effort for end users and good
                on mobile, but users can't build their own filter. Pairs well with the Filter button.
            </IdeaNote>
            <Gallery {...props} filtersPlaceholder={shown ? views : undefined} />
        </StudioPro>
    );
}
