// Design prototype: dynamic filtering for Gallery. Not the implementation; a way to agree on the UI first.
import { ReactElement, useState } from "react";
import { useFixtureInput } from "@mendix/component-tests/cosmos";
import { categories, Category, Product, products } from "../../../products";

export interface Filters {
    search: string;
    categories: Category[];
    inStockOnly: boolean;
    maxPrice: number | null;
}

const noFilters: Filters = { search: "", categories: [], inStockOnly: false, maxPrice: null };

export function apply(filters: Filters): (p: Product) => boolean {
    return p =>
        (!filters.search || p.name.toLowerCase().includes(filters.search.toLowerCase())) &&
        (filters.categories.length === 0 || filters.categories.includes(p.category)) &&
        (!filters.inStockOnly || p.inStock) &&
        (filters.maxPrice === null || p.price <= filters.maxPrice);
}

export function useFilters(): [Filters, (f: Filters) => void] {
    const [startFiltered] = useFixtureInput("start with filters", false);
    return useState<Filters>(
        startFiltered ? { ...noFilters, categories: ["Chairs", "Lamps"], inStockOnly: true } : noFilters
    );
}

function toggleCategory(filters: Filters, c: Category): Filters {
    return {
        ...filters,
        categories: filters.categories.includes(c)
            ? filters.categories.filter(x => x !== c)
            : [...filters.categories, c]
    };
}

interface FilterProps {
    filters: Filters;
    onChange(f: Filters): void;
}

export function FilterBar({
    filters,
    onChange,
    total,
    showSearch = true,
    showCount = true
}: FilterProps & { total: number; showSearch?: boolean; showCount?: boolean }): ReactElement {
    const active = filters.categories.length + (filters.inStockOnly ? 1 : 0) + (filters.search ? 1 : 0);
    return (
        <div className="proto-filterbar" role="group" aria-label="Filters">
            {showSearch && (
                <input
                    className="form-control"
                    type="search"
                    placeholder="Search products"
                    value={filters.search}
                    onChange={e => onChange({ ...filters, search: e.target.value })}
                />
            )}
            {categories.map(c => (
                <button
                    key={c}
                    type="button"
                    className="proto-chip"
                    aria-pressed={filters.categories.includes(c)}
                    onClick={() => onChange(toggleCategory(filters, c))}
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
            {showCount && <span className="proto-summary">{total} products</span>}
        </div>
    );
}

export function Facets({
    filters,
    onChange,
    showSearch = true,
    showCounts = true
}: FilterProps & { showSearch?: boolean; showCounts?: boolean }): ReactElement {
    const countIn = (c: Category): number => products.filter(apply({ ...filters, categories: [c] })).length;
    return (
        <aside className="proto-facets" aria-label="Filters">
            {showSearch && (
                <input
                    className="form-control"
                    type="search"
                    placeholder="Search products"
                    value={filters.search}
                    onChange={e => onChange({ ...filters, search: e.target.value })}
                    style={{ marginBottom: 16 }}
                />
            )}
            <fieldset>
                <legend>Category</legend>
                {categories.map(c => (
                    <label key={c}>
                        <input
                            type="checkbox"
                            checked={filters.categories.includes(c)}
                            onChange={() => onChange(toggleCategory(filters, c))}
                        />
                        {c}
                        {showCounts && <span className="count">{countIn(c)}</span>}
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
