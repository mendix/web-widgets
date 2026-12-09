import { ReactElement, useCallback, useMemo, useState } from "react";
import { useFixtureSelect } from "@mendix/component-tests/cosmos";
import { IdeaNote } from "./rules";
import { Gallery } from "../../../../src/Gallery";
import { galleryPaneTitle, galleryTabs, withProposal } from "../../../galleryPane";
import { Category, Product, products } from "../../../products";
import { choiceProperty, StudioPro } from "../../../StudioPro";
import { useGallery } from "../../../useGallery";

export default function FilterByThis(): ReactElement {
    const [selected, setSelected] = useState<Category[]>([]);
    const rows = useMemo(
        () => (selected.length ? products.filter(p => selected.includes(p.category)) : products),
        [selected]
    );
    const [mode, setMode] = useFixtureSelect<"toggle" | "keep">("when already active", {
        options: ["toggle", "keep"]
    });
    const [display, setDisplay] = useFixtureSelect<"chips" | "none">("show active filters", {
        options: ["chips", "none"]
    });
    const remove = (category: Category): void => setSelected(current => current.filter(c => c !== category));
    const toggle = useCallback(
        (category: Category): void =>
            setSelected(current => {
                if (!current.includes(category)) {
                    return [...current, category];
                }
                return mode === "toggle" ? current.filter(c => c !== category) : current;
            }),
        [mode]
    );

    const card = useCallback(
        (product: Product): ReactElement => (
            <article className="proto-card">
                <div className="proto-card-image" style={{ background: product.color }} />
                <div className="proto-card-body">
                    <h4 className="proto-card-title">{product.name}</h4>
                    <button
                        type="button"
                        className="proto-card-tag"
                        aria-pressed={selected.includes(product.category)}
                        aria-label={`Filter by category ${product.category}`}
                        onClick={() => toggle(product.category)}
                    >
                        {product.category}
                    </button>
                    <div className="proto-card-meta">
                        <span>€ {product.price}</span>
                        <span>★ {product.rating.toFixed(1)}</span>
                    </div>
                </div>
            </article>
        ),
        [selected, toggle]
    );
    const props = useGallery(rows, {}, card);

    const chips = selected.length > 0 && (
        <div className="proto-chips" role="group" aria-label="Active filters">
            {selected.map(category => (
                <span className="proto-chip" key={category}>
                    Category: {category}
                    <button
                        type="button"
                        aria-label={`Remove filter: category ${category}`}
                        onClick={() => remove(category)}
                    >
                        ×
                    </button>
                </span>
            ))}
            <button type="button" className="btn btn-link" onClick={() => setSelected([])}>
                Clear all
            </button>
        </div>
    );
    const tabs = withProposal(galleryTabs(props), {
        caption: "Add filter action",
        groups: [
            {
                caption: "Card tag button · Events",
                properties: [
                    { key: "onClick", caption: "On click", staticText: "Call a nanoflow" },
                    { key: "nanoflow", caption: "Nanoflow", staticText: "ACT_FilterByCategory" }
                ]
            },
            {
                caption: "JavaScript action · Add filter",
                properties: [
                    { key: "target", caption: "Target name", staticText: "gallery1" },
                    { key: "attribute", caption: "Attribute", staticText: "Category" },
                    { key: "value", caption: "Value", staticText: "$currentObject/Category" },
                    choiceProperty(
                        "mode",
                        "When already active",
                        mode,
                        [
                            ["toggle", "Remove the filter (toggle)"],
                            ["keep", "Keep the filter"]
                        ],
                        setMode
                    )
                ]
            },
            {
                caption: "Gallery",
                properties: [
                    choiceProperty(
                        "display",
                        "Show active filters",
                        display,
                        [
                            ["chips", "Chips above items (only while filtering)"],
                            ["none", "None"]
                        ],
                        setDisplay
                    )
                ]
            }
        ]
    });
    return (
        <StudioPro title={galleryPaneTitle} tabs={tabs} startTab="Add filter action">
            <IdeaNote title="Idea 07 · “Filter by this” from inside a card.">
                The developer puts a tag in the card, wired to a new “Add filter” action. Clicking the category tag
                filters the Gallery, and a chip appears above the cards. A secondary entry point, good for discovery.
            </IdeaNote>
            <Gallery {...props} filtersPlaceholder={(display === "chips" && chips) || undefined} />
        </StudioPro>
    );
}
