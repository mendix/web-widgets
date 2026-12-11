// Design prototype: dynamic filtering for Gallery. Not the implementation; a way to agree on the UI first.
import type { AttributeMetaData } from "mendix";
import { ReactElement, useMemo, useState } from "react";
import { useFixtureInput, useFixtureSelect, useInMemoryDatasource } from "@mendix/component-tests/cosmos";
import { listExpression, listWidget, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import { ProductCard } from "./ProductCard";
import { categories, Category, fields, Product, products } from "./products";
import DatagridTextFilter from "../../datagrid-text-filter-web/src/DatagridTextFilter";
import { Gallery } from "../src/Gallery";
import { mockContainerProps } from "../src/utils/mock-container-props";
import type { GalleryContainerProps } from "../typings/GalleryProps";

const key = (p: Product): string => p.id;

function useGallery(
    rows: Product[]
): ReturnType<typeof useInMemoryDatasource<Product>> & { props: GalleryContainerProps } {
    const source = useInMemoryDatasource(rows, { key, fields });
    const { rowOf } = source;
    const content = useMemo(() => listWidget(item => <ProductCard product={rowOf(item)} />), [rowOf]);
    return {
        ...source,
        props: {
            ...mockContainerProps(),
            datasource: source.datasource,
            content,
            ariaLabelItem: listExpression(item => rowOf(item).name),
            desktopItems: 4,
            tabletItems: 3,
            phoneItems: 1,
            pageSize: 12,
            showTotalCount: true,
            showPagingButtons: "auto",
            showEmptyPlaceholder: "custom",
            emptyPlaceholder: <p>No products match these filters.</p>
        }
    };
}

// Today: the Data grid text filter in the Gallery header, filtering through Gallery's filter API.
function Today(): ReactElement {
    const nameAttr = useMemo(
        () =>
            new ListAttributeValueBuilder<string>()
                .withId("name")
                .withType("String")
                .withFormatter(
                    v => v,
                    v => ({ valid: true, value: v })
                )
                .withFilterable(true)
                .build() as AttributeMetaData<string>,
        []
    );
    const { props } = useGallery(products);
    const filters = (
        <DatagridTextFilter
            name="nameFilter"
            class=""
            attrChoice="linked"
            attributes={[{ attribute: nameAttr }]}
            defaultFilter="contains"
            adjustable
            delay={300}
        />
    );
    return <Gallery {...props} filtersPlaceholder={filters} />;
}

interface Filters {
    search: string;
    categories: Category[];
    inStockOnly: boolean;
    maxPrice: number | null;
}

const noFilters: Filters = { search: "", categories: [], inStockOnly: false, maxPrice: null };

function apply(filters: Filters): (p: Product) => boolean {
    return p =>
        (!filters.search || p.name.toLowerCase().includes(filters.search.toLowerCase())) &&
        (filters.categories.length === 0 || filters.categories.includes(p.category)) &&
        (!filters.inStockOnly || p.inStock) &&
        (filters.maxPrice === null || p.price <= filters.maxPrice);
}

// Proposal A: one search box and quick-filter chips above the items.
function FilterBar({
    filters,
    onChange,
    total
}: {
    filters: Filters;
    onChange(f: Filters): void;
    total: number;
}): ReactElement {
    const toggle = (c: Category): void =>
        onChange({
            ...filters,
            categories: filters.categories.includes(c)
                ? filters.categories.filter(x => x !== c)
                : [...filters.categories, c]
        });
    const active = filters.categories.length + (filters.inStockOnly ? 1 : 0) + (filters.search ? 1 : 0);
    return (
        <div className="proto-filterbar" role="group" aria-label="Filters">
            <input
                className="form-control"
                type="search"
                placeholder="Search products"
                value={filters.search}
                onChange={e => onChange({ ...filters, search: e.target.value })}
            />
            {categories.map(c => (
                <button
                    key={c}
                    type="button"
                    className="proto-chip"
                    aria-pressed={filters.categories.includes(c)}
                    onClick={() => toggle(c)}
                >
                    {c}
                    {filters.categories.includes(c) && <span aria-hidden>×</span>}
                </button>
            ))}
            <button
                type="button"
                className="proto-chip"
                aria-pressed={filters.inStockOnly}
                onClick={() => onChange({ ...filters, inStockOnly: !filters.inStockOnly })}
            >
                In stock
            </button>
            {active > 0 && (
                <button type="button" className="btn btn-link" onClick={() => onChange(noFilters)}>
                    Clear all ({active})
                </button>
            )}
            <span className="proto-summary">{total} products</span>
        </div>
    );
}

// Proposal B: facets with counts in a side panel.
function Facets({ filters, onChange }: { filters: Filters; onChange(f: Filters): void }): ReactElement {
    const countIn = (c: Category): number => products.filter(apply({ ...filters, categories: [c] })).length;
    return (
        <aside className="proto-facets" aria-label="Filters">
            <input
                className="form-control"
                type="search"
                placeholder="Search products"
                value={filters.search}
                onChange={e => onChange({ ...filters, search: e.target.value })}
                style={{ marginBottom: 16 }}
            />
            <fieldset>
                <legend>Category</legend>
                {categories.map(c => (
                    <label key={c}>
                        <input
                            type="checkbox"
                            checked={filters.categories.includes(c)}
                            onChange={() =>
                                onChange({
                                    ...filters,
                                    categories: filters.categories.includes(c)
                                        ? filters.categories.filter(x => x !== c)
                                        : [...filters.categories, c]
                                })
                            }
                        />
                        {c}
                        <span className="count">{countIn(c)}</span>
                    </label>
                ))}
            </fieldset>
            <fieldset>
                <legend>Availability</legend>
                <label>
                    <input
                        type="checkbox"
                        checked={filters.inStockOnly}
                        onChange={() => onChange({ ...filters, inStockOnly: !filters.inStockOnly })}
                    />
                    In stock only
                </label>
            </fieldset>
            <fieldset>
                <legend>Max price</legend>
                <select
                    className="form-control"
                    value={filters.maxPrice ?? ""}
                    onChange={e => onChange({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : null })}
                >
                    <option value="">Any</option>
                    {[100, 150, 200, 300].map(p => (
                        <option key={p} value={p}>
                            € {p}
                        </option>
                    ))}
                </select>
            </fieldset>
        </aside>
    );
}

function Proposal(): ReactElement {
    const [layout] = useFixtureSelect("layout", { options: ["filter bar", "side panel"] });
    const [startFiltered] = useFixtureInput("start with filters", false);
    const [filters, setFilters] = useState<Filters>(
        startFiltered ? { ...noFilters, categories: ["Chairs", "Lamps"], inStockOnly: true } : noFilters
    );
    const rows = useMemo(() => products.filter(apply(filters)), [filters]);
    const { props } = useGallery(rows);

    if (layout === "side panel") {
        return (
            <div className="proto-layout">
                <Facets filters={filters} onChange={setFilters} />
                <Gallery {...props} />
            </div>
        );
    }
    return (
        <Gallery
            {...props}
            filtersPlaceholder={<FilterBar filters={filters} onChange={setFilters} total={rows.length} />}
        />
    );
}

export default { "Today (text filter)": Today, Proposal };
